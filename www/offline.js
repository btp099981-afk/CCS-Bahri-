/* SCOC Bahri Offline Core v1 - IndexedDB storage, downloads, notes and retry queue. */
(function(){
'use strict';
const DB='scoc-bahri-offline', VERSION=3;
const stores=['downloads','notes','outbox','meta'];
let dbPromise;
function openDB(){
 if(dbPromise)return dbPromise;
 dbPromise=new Promise((resolve,reject)=>{
  if(!('indexedDB' in window)){reject(new Error('التخزين المحلي غير مدعوم في هذا المتصفح'));return;}
  const req=indexedDB.open(DB,VERSION);
  req.onupgradeneeded=()=>{const d=req.result;
   if(!d.objectStoreNames.contains('downloads')){const s=d.createObjectStore('downloads',{keyPath:'id'});s.createIndex('savedAt','savedAt');}
   if(!d.objectStoreNames.contains('notes')){const s=d.createObjectStore('notes',{keyPath:'id'});s.createIndex('updatedAt','updatedAt');}
   if(!d.objectStoreNames.contains('outbox')){const s=d.createObjectStore('outbox',{keyPath:'id'});s.createIndex('createdAt','createdAt');}
   if(!d.objectStoreNames.contains('meta'))d.createObjectStore('meta',{keyPath:'key'});
   if(!d.objectStoreNames.contains('syncLog')){const log=d.createObjectStore('syncLog',{keyPath:'id'});log.createIndex('syncedAt','syncedAt');}
   if(!d.objectStoreNames.contains('content'))d.createObjectStore('content',{keyPath:'id'});
  };
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error||new Error('تعذر فتح التخزين المحلي'));
 });
 return dbPromise;
}
async function tx(store,mode,fn){const d=await openDB();return new Promise((resolve,reject)=>{const t=d.transaction(store,mode),s=t.objectStore(store);let result;try{result=fn(s)}catch(e){reject(e);return}t.oncomplete=()=>resolve(result&&result.result!==undefined?result.result:result);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error||new Error('تم إلغاء العملية'))})}
function all(store){return tx(store,'readonly',s=>{const r=s.getAll();return new Promise((res,rej)=>{r.onsuccess=()=>res(r.result||[]);r.onerror=()=>rej(r.error)})})}
function id(){return (crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2))}
async function saveNote(title,body){const item={id:id(),title:(title||'ملاحظة').slice(0,120),body:String(body||''),updatedAt:Date.now()};await tx('notes','readwrite',s=>s.put(item));emit();return item}
async function deleteNote(key){await tx('notes','readwrite',s=>s.delete(key));emit()}
async function download(url,label){
 const u=new URL(url,location.href);if(!/^https?:$/.test(u.protocol))throw new Error('الرابط غير صالح');
 const response=await fetch(u.href,{mode:'cors',credentials:u.origin===location.origin?'same-origin':'omit'});
 if(!response.ok)throw new Error('فشل التنزيل: '+response.status);
 const blob=await response.blob();if(!blob.size)throw new Error('الملف فارغ');
 const item={id:id(),url:u.href,label:(label||u.pathname.split('/').pop()||'محتوى').slice(0,180),type:blob.type||'application/octet-stream',size:blob.size,blob,savedAt:Date.now()};
 await tx('downloads','readwrite',s=>s.put(item));emit();return item;
}
async function removeDownload(key){await tx('downloads','readwrite',s=>s.delete(key));emit()}
async function saveContent(key,data){if(!key)throw new Error('مفتاح المحتوى مطلوب');await tx('content','readwrite',s=>s.put({id:String(key),data,updatedAt:Date.now()}));return true}
async function clearPersonalData(){
 const d=await openDB();
 await new Promise((resolve,reject)=>{const t=d.transaction(['notes','outbox'],'readwrite');t.objectStore('notes').clear();t.objectStore('outbox').clear();t.oncomplete=resolve;t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error||new Error('تعذر مسح البيانات المحلية'))});
 try{for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(k&&k.startsWith('scoc_member_access:'))localStorage.removeItem(k)}}catch(_){}
 emit();return true;
}
async function getContent(key){return tx('content','readonly',s=>{const r=s.get(String(key));return new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result?.data??null);r.onerror=()=>reject(r.error)})})}
async function deleteContent(key){await tx('content','readwrite',s=>s.delete(String(key)));emit();return true}

async function listContent(prefix){
 const rows=await all('content');
 return rows.filter(x=>String(x.id).startsWith(String(prefix||''))).sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0)).map(x=>({id:x.id,data:x.data,updatedAt:x.updatedAt}));
}
async function saveDraft(type,key,data){
 const idKey='draft:'+String(type||'general')+':'+String(key||'default');
 await saveContent(idKey,{type:String(type||'general'),key:String(key||'default'),data,updatedAt:Date.now()});
 emit();return idKey;
}
async function getDraft(type,key){return getContent('draft:'+String(type||'general')+':'+String(key||'default'))}
async function listDrafts(type){return listContent('draft:'+(type?String(type)+':':''))}
async function deleteDraft(type,key){const idKey='draft:'+String(type||'general')+':'+String(key||'default');await tx('content','readwrite',s=>s.delete(idKey));emit()}
async function saveRecord(collection,key,data){
 const idKey='record:'+String(collection||'saved')+':'+String(key||id());
 await saveContent(idKey,{collection:String(collection||'saved'),key:String(key||''),data,updatedAt:Date.now()});
 emit();return idKey;
}
async function listRecords(collection){return listContent('record:'+(collection?String(collection)+':':''))}
async function deleteRecord(collection,key){const idKey='record:'+String(collection||'saved')+':'+String(key||'');await tx('content','readwrite',s=>s.delete(idKey));emit()}
async function savePreference(key,value){await saveContent('preference:'+String(key),value);emit();return value}
async function getPreference(key){return getContent('preference:'+String(key))}
async function importAudioFile(file,title){
 if(!file||typeof file.size!=='number'||file.size<=0)throw new Error('اختر ملفاً صوتياً صالحاً.');
 if(file.size>50*1024*1024)throw new Error('حجم الملف يتجاوز الحد المسموح (50 MB).');
 const ext=(file.name.split('.').pop()||'').toLowerCase();
 const allowed=['mp3','m4a','aac','wav','ogg','oga','opus','flac'];
 if(!(String(file.type||'').startsWith('audio/')||allowed.includes(ext)))throw new Error('نوع الملف ليس ملفاً صوتياً مدعوماً.');
 const url=URL.createObjectURL(file);
 let duration=0;
 try{duration=await new Promise((resolve,reject)=>{const a=new Audio();a.preload='metadata';a.onloadedmetadata=()=>{const d=a.duration;URL.revokeObjectURL(url);if(!Number.isFinite(d)||d<=0)reject(new Error('تعذر قراءة مدة الملف الصوتي.'));else resolve(d)};a.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('تعذر قراءة الملف الصوتي.'))};a.src=url})}catch(e){throw e}
 const key=id(),item={id:key,url:'local:'+key,label:(title||file.name||'ترنيمة محلية').slice(0,180),type:file.type||'audio/'+ext,size:file.size,blob:file,duration,status:'pending-review',category:'hymn',source:'device',savedAt:Date.now()};
 await tx('downloads','readwrite',s=>s.put(item));emit();return item;
}
async function getDownload(key){return tx('downloads','readonly',s=>{const r=s.get(key);return new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>reject(r.error)})})}
async function listLocalHymns(){return (await all('downloads')).filter(x=>x.category==='hymn'&&x.source==='device')}
async function downloadBibleAudio(url,title){
 const item=await download(url,title||'صوت الكتاب المقدس');
 if(!String(item.type||'').startsWith('audio/')){await removeDownload(item.id);throw new Error('الرابط لم ينتج ملفاً صوتياً.')}
 item.category='bible-audio';item.source='cloud';item.originalUrl=url;
 await tx('downloads','readwrite',s=>s.put(item));emit();return item;
}
async function downloadHymn(url,title){
 const item=await download(url,title||'ترنيمة');
 if(!String(item.type||'').startsWith('audio/')){await removeDownload(item.id);throw new Error('الرابط لم ينتج ملفاً صوتياً.')}
 item.category='hymn';item.source='cloud';item.originalUrl=url;
 await tx('downloads','readwrite',s=>s.put(item));emit();return item;
}
async function listHymnDownloads(){return (await all('downloads')).filter(x=>x.category==='hymn')}
async function shareDownload(item){
 if(!item)throw new Error('الملف غير موجود');
 const safe=(item.label||'scoc-content').replace(/[^a-zA-Z0-9._-]+/g,'_').slice(0,90)||'scoc-content';
 const cap=window.Capacitor, plugins=cap&&cap.Plugins;
 if(plugins&&plugins.Filesystem&&plugins.Share){
  const reader=new FileReader(),base64=await new Promise((resolve,reject)=>{reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(item.blob)});
  const file=await plugins.Filesystem.writeFile({path:'scoc-offline/'+safe,data:base64,directory:plugins.Filesystem.Directory.Cache,recursive:true});
  return plugins.Share.share({title:item.label,text:'محتوى من منصة SCOC Bahri',files:[file.uri],dialogTitle:'مشاركة المحتوى — اختر Bluetooth إن كان متاحاً'});
 }
 if(navigator.share&&typeof File!=='undefined'){
  const f=new File([item.blob],safe,{type:item.type});
  if(!navigator.canShare||navigator.canShare({files:[f]}))return navigator.share({files:[f],title:item.label});
 }
 const u=URL.createObjectURL(item.blob),a=document.createElement('a');a.href=u;a.download=safe;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);
 return {downloaded:true};
}
async function queue(type,payload,operationId){
 if(!type||typeof type!=='string')throw new Error('نوع العملية مطلوب');
 const opId=operationId||id(),item={id:opId,clientOperationId:opId,type,payload,createdAt:Date.now(),attempts:0,status:'pending',nextAttemptAt:0};
 await tx('outbox','readwrite',s=>s.put(item));emit();
 try{if('serviceWorker'in navigator){const reg=await navigator.serviceWorker.ready;if(reg.sync)await reg.sync.register('scoc-outbox');}}catch(_){}
 if(navigator.onLine)processQueue();
 return item;
}
async function retryOperation(key){
 const item=await tx('outbox','readonly',s=>{const r=s.get(key);return new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>reject(r.error)})});
 if(!item)return false;item.status='pending';item.nextAttemptAt=0;item.lastError=null;
 await tx('outbox','readwrite',s=>s.put(item));emit();if(navigator.onLine)processQueue();return true;
}
let processingQueue=null;
async function processQueue(){
 if(processingQueue)return processingQueue;
 processingQueue=(async()=>{
  const queued=await all('outbox');
  if(!navigator.onLine)return {sent:0,failed:0,pending:queued.length};
  const items=queued.filter(x=>(x.status==='pending'||x.status==='failed')&&(!x.nextAttemptAt||x.nextAttemptAt<=Date.now())).sort((a,b)=>a.createdAt-b.createdAt);
  let sent=0,failed=0,skipped=0;
  for(const item of items){
   const handler=window.SCOC_OFFLINE_HANDLERS&&window.SCOC_OFFLINE_HANDLERS[item.type];
   if(typeof handler!=='function'){skipped++;continue;}
   item.status='syncing';item.lastAttemptAt=Date.now();await tx('outbox','readwrite',s=>s.put(item));emit();
   try{
    const ok=await handler(item.payload,item);
    if(ok===true){
     await tx('outbox','readwrite',s=>s.delete(item.id));
     await tx('syncLog','readwrite',s=>s.put({...item,status:'synced',syncedAt:Date.now(),lastError:null}));
     sent++;
    }else{
     item.status='failed';item.attempts=(item.attempts||0)+1;item.lastError='لم يؤكد الخادم نجاح العملية';item.nextAttemptAt=Date.now()+Math.min(3600000,30000*Math.pow(2,Math.min(item.attempts,7)));
     await tx('outbox','readwrite',s=>s.put(item));failed++;
    }
   }catch(e){
    item.status='failed';item.attempts=(item.attempts||0)+1;item.lastError=String(e&&e.message||e).slice(0,300);item.nextAttemptAt=Date.now()+Math.min(3600000,30000*Math.pow(2,Math.min(item.attempts,7)));
    await tx('outbox','readwrite',s=>s.put(item));failed++;
   }
   emit();
  }
  return {sent,failed,skipped,pending:(await all('outbox')).length};
 })();
 try{return await processingQueue}finally{processingQueue=null}
}
async function syncHistory(){return (await all('syncLog')).sort((a,b)=>(b.syncedAt||0)-(a.syncedAt||0)).slice(0,30)}
async function stats(){const [d,n,o]=await Promise.all([all('downloads'),all('notes'),all('outbox')]);return {downloads:d.length,notes:n.length,pending:o.length,failed:o.filter(x=>x.status==='failed').length,bytes:d.reduce((a,x)=>a+(x.size||0),0)}}
function emit(){window.dispatchEvent(new CustomEvent('scoc-offline-change'))}
async function render(){
 const panel=document.getElementById('scocOfflinePanel');if(!panel)return;
 const [d,n,o,st,history]=await Promise.all([all('downloads'),all('notes'),all('outbox'),stats(),syncHistory()]);
 const fmt=b=>b<1048576?(b/1024).toFixed(0)+' KB':(b/1048576).toFixed(1)+' MB';
 panel.innerHTML='<div class="scoc-offline-head"><b>مركز العمل دون إنترنت</b><button type="button" id="scocOfflineClose" aria-label="إغلاق">×</button></div>'+
 '<p class="scoc-offline-state"><span class="'+(navigator.onLine?'online':'offline')+'"></span>'+(navigator.onLine?'متصل بالإنترنت':'غير متصل — تعمل المواد المحفوظة محلياً')+'</p>'+
 '<div class="scoc-offline-stats"><span>التنزيلات: <b>'+st.downloads+'</b></span><span>الملاحظات: <b>'+st.notes+'</b></span><span>بانتظار المزامنة: <b>'+st.pending+'</b></span><span>المساحة: <b>'+fmt(st.bytes)+'</b></span></div>'+
 '<h4>حفظ محتوى للاستخدام دون إنترنت</h4><form id="scocDownloadForm"><input id="scocDownloadUrl" type="url" placeholder="رابط ملف صوتي أو PDF أو صورة" required><input id="scocDownloadLabel" placeholder="اسم المحتوى (اختياري)"><button>تنزيل وحفظ</button></form><small>قد تمنع بعض المواقع الخارجية التنزيل بسبب إعدادات CORS. استخدم روابط الملفات المباشرة المصرح بها.</small>'+
 '<h4>حالة المزامنة</h4><div class="scoc-offline-list">'+o.map(x=>'<div class="scoc-offline-item"><b>'+esc(x.type)+'</b><span>'+esc(x.status==='syncing'?'جارٍ الإرسال':x.status==='failed'?'تعذر الإرسال':'بانتظار الإرسال')+'</span><small>'+esc(x.lastError||'')+'</small><button data-retry-operation="'+x.id+'">إعادة المحاولة</button></div>').join('')+(o.length?'':'<p>لا توجد عمليات معلقة.</p>')+'</div><h4>آخر العمليات المتزامنة</h4><div class="scoc-offline-list">'+history.slice(0,8).map(x=>'<div class="scoc-offline-item"><b>'+esc(x.type)+'</b><small>تمت المزامنة '+new Date(x.syncedAt).toLocaleString()+'</small></div>').join('')+(history.length?'':'<p>لا يوجد سجل مزامنة بعد.</p>')+'</div>'+'<h4>ملاحظات محلية</h4><form id="scocNoteForm"><input id="scocNoteTitle" placeholder="عنوان الملاحظة"><textarea id="scocNoteBody" placeholder="اكتب ملاحظة أو طلباً للاحتفاظ به على هذا الجهاز" required></textarea><button>حفظ على الجهاز</button></form>'+
 '<h4>المحتوى المحفوظ</h4><div class="scoc-offline-list">'+d.map(x=>'<div class="scoc-offline-item"><a href="#" data-open-download="'+x.id+'">'+esc(x.label)+'</a> <small>'+fmt(x.size)+'</small><button data-share-download="'+x.id+'">مشاركة</button><button data-delete-download="'+x.id+'">حذف</button></div>').join('')+(d.length?'':'<p>لا توجد تنزيلات بعد.</p>')+'</div>'+
 '<h4>الملاحظات</h4><div class="scoc-offline-list">'+n.map(x=>'<div class="scoc-offline-item"><b>'+esc(x.title)+'</b><p>'+esc(x.body).replace(/\n/g,'<br>')+'</p><button data-delete-note="'+x.id+'">حذف</button></div>').join('')+(n.length?'':'<p>لا توجد ملاحظات بعد.</p>')+'</div>'+
 '<div class="scoc-offline-actions"><button type="button" id="scocSyncNow">محاولة مزامنة العمليات المدعومة</button><button type="button" id="scocExport">تصدير الملاحظات</button><label class="scoc-import">استيراد ملاحظات<input type="file" id="scocImportFile" accept="application/json,.json"></label></div>'+
 '<p class="scoc-offline-foot">الملاحظات والتنزيلات تبقى على هذا الجهاز. لا تُرسل العمليات المعلقة تلقائياً ما لم تُسجّل المنصة معالج مزامنة آمن لنوع العملية.</p>';
 document.getElementById('scocOfflineClose').onclick=()=>panel.hidden=true;
 document.getElementById('scocDownloadForm').onsubmit=async e=>{e.preventDefault();const b=e.currentTarget.querySelector('button');b.disabled=true;try{await download(document.getElementById('scocDownloadUrl').value,document.getElementById('scocDownloadLabel').value);await render()}catch(err){alert(err.message)}finally{b.disabled=false}};
 document.getElementById('scocNoteForm').onsubmit=async e=>{e.preventDefault();await saveNote(document.getElementById('scocNoteTitle').value,document.getElementById('scocNoteBody').value);await render()};
 panel.querySelectorAll('[data-retry-operation]').forEach(b=>b.onclick=async()=>{await retryOperation(b.dataset.retryOperation);await render()});
 panel.querySelectorAll('[data-delete-download]').forEach(b=>b.onclick=async()=>{await removeDownload(b.dataset.deleteDownload);render()});
 panel.querySelectorAll('[data-share-download]').forEach(b=>b.onclick=async()=>{const item=d.find(x=>x.id===b.dataset.shareDownload);try{await shareDownload(item)}catch(err){alert('تعذرت المشاركة: '+err.message)}});
 panel.querySelectorAll('[data-delete-note]').forEach(b=>b.onclick=async()=>{await deleteNote(b.dataset.deleteNote);render()});
 panel.querySelectorAll('[data-open-download]').forEach(a=>a.onclick=async e=>{e.preventDefault();const item=d.find(x=>x.id===a.dataset.openDownload);if(!item)return;const u=URL.createObjectURL(item.blob);const w=window.open(u,'_blank');if(!w){const link=document.createElement('a');link.href=u;link.download=item.label;link.click()}setTimeout(()=>URL.revokeObjectURL(u),60000)});
 document.getElementById('scocSyncNow').onclick=async()=>{const r=await processQueue();alert('تمت مزامنة '+r.sent+' عملية. المتبقي: '+r.pending);render()};
 document.getElementById('scocExport').onclick=async()=>{const data=JSON.stringify(await all('notes'),null,2);const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download='scoc-notes-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
 document.getElementById('scocImportFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const arr=JSON.parse(await f.text());if(!Array.isArray(arr))throw Error('ملف غير صالح');for(const x of arr)if(x&&typeof x.body==='string')await tx('notes','readwrite',s=>s.put({id:x.id||id(),title:String(x.title||'ملاحظة'),body:x.body,updatedAt:Date.now()}));await render()}catch(err){alert('تعذر الاستيراد: '+err.message)}};
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function setup(){
 if(document.getElementById('scocOfflineLauncher'))return;
 const style=document.createElement('style');style.textContent='.scoc-offline-launcher{position:fixed;z-index:70;bottom:18px;left:16px;border:0;border-radius:30px;background:#102D56;color:#fff;padding:11px 16px;font:700 12px Cairo, sans-serif;box-shadow:0 8px 24px #102d5650}.scoc-offline-panel{position:fixed;z-index:90;left:12px;bottom:72px;width:min(440px,calc(100vw - 24px));max-height:78vh;overflow:auto;background:var(--surface,#fff);color:var(--text,#17233c);border:1px solid var(--line,#ddd);border-radius:18px;padding:16px;box-shadow:0 18px 60px #07132955;direction:rtl;font:13px Cairo,sans-serif}.scoc-offline-panel[hidden]{display:none}.scoc-offline-head,.scoc-offline-item,.scoc-offline-actions{display:flex;align-items:center;justify-content:space-between;gap:8px}.scoc-offline-head{font-size:16px}.scoc-offline-head button,.scoc-offline-item button{border:0;border-radius:8px;padding:5px 9px;background:#e9eef7;color:#102d56}.scoc-offline-state{padding:9px;background:#edf2fa;border-radius:10px}.scoc-offline-state span{display:inline-block;width:8px;height:8px;border-radius:50%;margin-left:7px;background:#c44}.scoc-offline-state .online{background:#18845d}.scoc-offline-stats{display:grid;grid-template-columns:1fr 1fr;gap:7px;font-size:11px}.scoc-offline-panel h4{margin:16px 0 7px}.scoc-offline-panel form{display:grid;gap:7px;margin-bottom:6px}.scoc-offline-panel input,.scoc-offline-panel textarea{width:100%;padding:10px;border:1px solid #ccd5e3;border-radius:9px;box-sizing:border-box;background:transparent;color:inherit}.scoc-offline-panel textarea{min-height:70px}.scoc-offline-panel form button,.scoc-offline-actions button,.scoc-import{border:0;border-radius:9px;padding:9px;background:#246bb5;color:white;font-weight:700}.scoc-offline-panel small,.scoc-offline-foot{font-size:10px;color:#77849a}.scoc-offline-list{display:grid;gap:8px}.scoc-offline-item{border-bottom:1px solid #ddd;padding:7px 0;flex-wrap:wrap}.scoc-offline-item p{width:100%;margin:0;font-size:11px}.scoc-import input{display:none}.scoc-offline-actions{flex-wrap:wrap;margin-top:12px}.scoc-offline-actions button,.scoc-import{font-size:10px}';
 document.head.appendChild(style);
 const launch=document.createElement('button');launch.id='scocOfflineLauncher';launch.className='scoc-offline-launcher';launch.type='button';launch.textContent='☁ العمل دون إنترنت';
 const panel=document.createElement('section');panel.id='scocOfflinePanel';panel.className='scoc-offline-panel';panel.hidden=true;panel.setAttribute('aria-label','مركز العمل دون إنترنت');
 document.body.append(launch,panel);launch.onclick=()=>{panel.hidden=!panel.hidden;if(!panel.hidden)render()};
 window.addEventListener('online',()=>{if(!panel.hidden)render();processQueue()});window.addEventListener('focus',()=>{if(navigator.onLine)processQueue()});window.addEventListener('pageshow',()=>{if(navigator.onLine)processQueue()});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&navigator.onLine)processQueue()});window.addEventListener('offline',()=>{if(!panel.hidden)render()});window.addEventListener('scoc-offline-change',()=>{if(!panel.hidden)render()});
 if(navigator.onLine)processQueue();
}
window.SCOCOffline={saveNote,deleteNote,download,removeDownload,queue,retryOperation,processQueue,syncHistory,stats,saveContent,getContent,listContent,saveDraft,getDraft,listDrafts,deleteDraft,saveRecord,listRecords,deleteRecord,savePreference,getPreference,clearPersonalData,deleteContent,importAudioFile,getDownload,listLocalHymns,downloadHymn,downloadBibleAudio,listHymnDownloads,listDownloads:()=>all('downloads'),listNotes:()=>all('notes'),listOutbox:()=>all('outbox')};
if('serviceWorker'in navigator)navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.type==='SCOC_SYNC_REQUEST')processQueue()});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
})();