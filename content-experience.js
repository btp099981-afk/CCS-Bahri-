/* SCOC Bahri — Phase 3 content reader + Phase 4 private notification sync. */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=v=>{try{const u=new URL(v,location.href);return ['https:','http:'].includes(u.protocol)?u.href:''}catch(_){return ''}};
let contentPage, contentRows=[], activeKind='stories', notificationChannel=null, subscribedUser=null;

function ensureDetailPage(){
 if($('#page-content-detail'))return;
 const main=$('main');if(!main)return;
 contentPage=document.createElement('section');contentPage.className='page';contentPage.id='page-content-detail';
 contentPage.innerHTML='<div class="container"><div class="toolbar"><button class="btn soft" id="scoc-detail-back" type="button">← رجوع</button></div><article class="card" id="scoc-detail-body"></article></div>';
 main.appendChild(contentPage);
 $('#scoc-detail-back').onclick=()=>window.showPage?.(activeKind==='sermons'?'sermons':'library');
}
async function loadStarter(language='ar'){
 const lang=language==='en'?'en':'ar';
 try{const response=await fetch('./content/starter-library-'+lang+'.json');if(!response.ok)throw new Error('starter content unavailable');return await response.json()}catch(_){
  if(lang==='en')return loadStarter('ar');
  return {};
 }
}
async function loadStories(){
 const offline=window.SCOCOffline,lang=document.documentElement.lang==='en'?'en':'ar';
 const cacheKey='phase3-stories:'+lang;
 let rows=null;
 if(typeof supabaseClient!=='undefined'&&supabaseClient&&navigator.onLine){
  try{
   const {data,error}=await supabaseClient.from('ccs_bible_stories').select('*').eq('is_published',true).order('created_at',{ascending:false}).limit(100);
   if(error)throw error;
   const published=data||[];
   const localized=lang==='en'?published.filter(x=>String(x.language_code||x.locale||'').toLowerCase().startsWith('en')):published;
   if(localized.length){rows=localized;await offline?.saveContent?.(cacheKey,rows)}
  }catch(_){}
 }
 if(!rows&&offline?.getContent)rows=await offline.getContent(cacheKey);
 if(!rows?.length){const starter=await loadStarter(lang);rows=starter.stories||[]}
 return rows||[];
}
function ensureStoriesSection(){
 const grid=$('#libraryGrid');if(!grid||$('#scoc-stories-section'))return;
 const section=document.createElement('section');section.id='scoc-stories-section';section.style.marginTop='24px';
 section.innerHTML='<div class="page-title"><h2>قصص كتابية كاملة</h2><p>قصص مع النص الكامل والمراجع وأسئلة للتأمل والنقاش.</p></div><div class="grid grid-3" id="scoc-stories-grid"><p class="empty">جارٍ تحميل القصص...</p></div>';
 grid.insertAdjacentElement('afterend',section);
}
async function renderStories(){
 ensureStoriesSection();const grid=$('#scoc-stories-grid');if(!grid)return;
 contentRows=await loadStories();
 const q=($('#librarySearch')?.value||'').trim().toLowerCase();
 const rows=contentRows.filter(x=>(String(x.title||'')+' '+String(x.scripture_reference||'')+' '+String(x.body||'')).toLowerCase().includes(q));
 grid.innerHTML=rows.length?rows.map((x,i)=>'<button type="button" class="card" data-scoc-story="'+i+'" style="text-align:start"><span class="pill">قصة كتابية</span><h3 style="margin-top:10px">'+esc(x.title)+'</h3><p>'+esc(x.scripture_reference||'')+'</p><p>'+esc(x.body||'').slice(0,180)+'…</p><span class="textlink">قراءة القصة كاملة ←</span></button>').join(''):'<div class="empty">لا توجد قصص مطابقة للبحث.</div>';
 grid.querySelectorAll('[data-scoc-story]').forEach(b=>b.onclick=()=>openStory(rows[Number(b.dataset.scocStory)]));
}
function openStory(item){
 if(!item)return;activeKind='stories';ensureDetailPage();
 const body=$('#scoc-detail-body');
 body.innerHTML='<span class="pill">قصة كتابية</span><h1>'+esc(item.title)+'</h1><p class="muted">'+esc(item.scripture_reference||'')+'</p><div style="white-space:pre-wrap;line-height:2.15;font-size:1.06em;margin-top:18px">'+esc(item.body||'')+'</div><div class="toolbar" style="margin-top:20px"><button class="btn primary" id="scoc-share-detail" type="button">مشاركة القصة</button></div>';
 $('#scoc-share-detail').onclick=()=>shareItem(item.title,item.body||'',item.scripture_reference||'');
 window.showPage?.('content-detail');
}
async function openSermonCard(card){
 const title=card.querySelector('h3')?.textContent?.trim()||'عظة أو درس';
 const desc=card.querySelector('p')?.textContent||'';
 const media=card.querySelector('audio,video');
 const link=card.querySelector('a[href]');
 const url=safeUrl(media?.src||link?.href||'');
 activeKind='sermons';ensureDetailPage();
 const body=$('#scoc-detail-body');
 const mediaHtml=url&&/\.(mp3|m4a|ogg|oga|wav|aac|opus)(?:[?#].*)?$/i.test(url)?'<audio controls preload="metadata" style="width:100%;margin-top:16px" src="'+esc(url)+'"></audio>':url&&/\.(mp4|webm|mov)(?:[?#].*)?$/i.test(url)?'<video controls playsinline preload="metadata" style="width:100%;margin-top:16px" src="'+esc(url)+'"></video>':url?'<a class="btn soft" href="'+esc(url)+'" target="_blank" rel="noopener">فتح المادة الأصلية ↗</a>':'';
 body.innerHTML='<span class="pill">عظة أو درس</span><h1>'+esc(title)+'</h1><div style="white-space:pre-wrap;line-height:2.1;margin-top:16px">'+esc(desc)+'</div>'+mediaHtml+'<div class="toolbar" style="margin-top:20px"><button class="btn primary" id="scoc-share-detail" type="button">مشاركة العظة</button></div>';
 $('#scoc-share-detail').onclick=()=>shareItem(title,desc,url);
 window.showPage?.('content-detail');
}
async function shareItem(title,text,url){
 const payload={title:'SCOC Bahri — '+title,text:[text,url].filter(Boolean).join('\n\n'),url:url||location.href};
 try{if(navigator.share)await navigator.share(payload);else if(navigator.clipboard){await navigator.clipboard.writeText(payload.title+'\n'+payload.text);alert('تم نسخ المحتوى للمشاركة.')}else alert(payload.title+'\n'+payload.text)}catch(e){if(e?.name!=='AbortError')alert('تعذرت المشاركة على هذا الجهاز.')}
}
function bindSermonCards(){
 const grid=$('#sermonGrid');if(!grid||grid.dataset.scocDetailBound)return;grid.dataset.scocDetailBound='1';
 grid.addEventListener('click',e=>{
  if(e.target.closest('button,a,audio,video,input,select,summary'))return;
  const card=e.target.closest('article.card');if(card)openSermonCard(card);
 });
 grid.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('article.card')){e.preventDefault();openSermonCard(e.target.closest('article.card'))}});
 const observer=new MutationObserver(()=>grid.querySelectorAll('article.card').forEach(c=>{c.tabIndex=0;c.setAttribute('role','button');c.setAttribute('aria-label','فتح تفاصيل '+(c.querySelector('h3')?.textContent||'العظة'))}));
 observer.observe(grid,{childList:true,subtree:true});
}
function bindHymnShare(){
 const list=$('#scoc-hymn-list');if(!list||list.dataset.scocShareBound)return;list.dataset.scocShareBound='1';
 const observer=new MutationObserver(()=>list.querySelectorAll('.scoc-hymn-row').forEach(row=>{
  if(row.querySelector('[data-scoc-hymn-share]'))return;
  const title=row.querySelector('b')?.textContent||'ترنيمة';
  const lyrics=row.querySelector('details p')?.textContent||'';
  const b=document.createElement('button');b.type='button';b.className='soft';b.dataset.scocHymnShare='1';b.textContent='مشاركة';
  b.onclick=()=>shareItem(title,lyrics,'');
  row.appendChild(b);
 }));
 observer.observe(list,{childList:true,subtree:true});
}
function hostBadge(){const node=$('[data-scoc-inbox-count]');if(node){node.textContent='';node.style.display='none'}return true;}
function subscribePrivateNotifications(){
 const client=typeof supabaseClient!=='undefined'?supabaseClient:null;
 if(!client?.auth?.getUser)return;
 const sync=async()=>{
  let user=null;try{const result=await client.auth.getUser();user=result.data?.user||null}catch(_){}
  if(user?.id===subscribedUser)return;
  const previousUser=subscribedUser;
  if(notificationChannel){try{await client.removeChannel(notificationChannel)}catch(_){}notificationChannel=null}
  if(previousUser)await window.SCOCOffline?.deleteContent?.('my-notifications:'+previousUser);
  subscribedUser=user?.id||null;
  if(!user){await window.SCOCOffline?.deleteContent?.('my-notifications');if(hostBadge()){}return;}
  if(!client.channel)return;
  notificationChannel=client.channel('scoc-private-inbox-'+user.id)
   .on('postgres_changes',{event:'INSERT',schema:'public',table:'ccs_notifications',filter:'user_id=eq.'+user.id},()=>{
    window.SCOCAppUpgrade?.renderMessages?.();
    updateInboxBadge();
    document.dispatchEvent(new CustomEvent('scoc:private-notification'));
   }).subscribe();
 };
 sync();
 client.auth.onAuthStateChange(()=>setTimeout(sync,0));
}
async function updateInboxBadge(){
 const client=typeof supabaseClient!=='undefined'?supabaseClient:null;
 const host=$('[data-open-messages]')||$('[data-scoc-open-messages]');
 if(!host)return;
 let count=0;
 if(client&&navigator.onLine){
  try{const {data:userData}=await client.auth.getUser();const user=userData?.user;if(user){const {count:n,error}=await client.from('ccs_notifications').select('id',{count:'exact',head:true}).eq('user_id',user.id).is('read_at',null);if(!error)count=n||0}}catch(_){}
 }
 let badge=host.querySelector('[data-scoc-inbox-count]');
 if(!badge){badge=document.createElement('span');badge.dataset.scocInboxCount='1';badge.style.cssText='display:inline-grid;place-items:center;min-width:20px;height:20px;padding:0 5px;border-radius:99px;background:#c64b55;color:#fff;font-size:10px;margin-inline-start:6px';host.appendChild(badge)}
 badge.textContent=count?String(count):'';badge.style.display=count?'inline-grid':'none';
}
function boot(){
 ensureDetailPage();bindSermonCards();bindHymnShare();subscribePrivateNotifications();updateInboxBadge();
 const old=window.showPage;
 if(typeof old==='function'&&!window.__scocPhase3PageHook){
  window.showPage=function(name){const result=old.apply(this,arguments);if(name==='library')renderStories();if(name==='sermons')bindSermonCards();if(name==='messages')updateInboxBadge();return result};
  window.__scocPhase3PageHook=true;
 }
 window.addEventListener('scoc:language-change',()=>{
  if($('#page-library')?.classList.contains('active')||$('#page-library')?.classList.contains('show'))renderStories();
 });
 $('#librarySearch')?.addEventListener('input',()=>renderStories());
 window.addEventListener('online',()=>{updateInboxBadge();if($('#page-messages')?.classList.contains('active'))window.SCOCAppUpgrade?.renderMessages?.()});
 document.addEventListener('scoc:private-notification',updateInboxBadge);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
window.SCOCPhase34={renderStories,shareItem,updateInboxBadge};
})();