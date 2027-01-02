/* SCOC Bahri app-level settings, home actions and Android back handling. */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const KEY='scoc_app_preferences';
const defaults={theme:'system',language:'ar',readingScale:1,readingFont:'naskh',readingLine:2.25,reducedMotion:false,dataSaver:false,prayerReminderEnabled:false,prayerReminderTime:'18:00'};
function read(){try{return {...defaults,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(_){return {...defaults}}}
let prefs=read();
function applyDataSaver(root=document){
 const nodes=[];
 if(root.nodeType===1&&root.matches?.('img,audio,video'))nodes.push(root);
 if(root.querySelectorAll)nodes.push(...root.querySelectorAll('img,audio,video'));
 nodes.forEach(node=>{
  if(node.tagName==='IMG'){
   if(prefs.dataSaver){if(!node.dataset.scocPreloadSaved)node.dataset.scocPreloadSaved=node.loading||'eager';node.loading='lazy'}
   else if(node.dataset.scocPreloadSaved){node.loading=node.dataset.scocPreloadSaved;delete node.dataset.scocPreloadSaved}
  }else{
   if(prefs.dataSaver){if(!node.dataset.scocPreloadSaved)node.dataset.scocPreloadSaved=node.preload||'metadata';node.preload='none'}
   else if(node.dataset.scocPreloadSaved){node.preload=node.dataset.scocPreloadSaved;delete node.dataset.scocPreloadSaved}
  }
 });
}
function save(){localStorage.setItem(KEY,JSON.stringify(prefs));apply();renderSettings()}
function apply(){
 const dark=prefs.theme==='dark'||(prefs.theme==='system'&&window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches);
 document.documentElement.dataset.theme=dark?'dark':'light';
 document.documentElement.style.setProperty('--scoc-reading-scale',String(prefs.readingScale||1));
 const fonts={naskh:"'Noto Naskh Arabic','Amiri',serif",amiri:"'Amiri','Noto Naskh Arabic',serif",system:"system-ui,sans-serif"};
 document.documentElement.style.setProperty('--scoc-reading-font',fonts[prefs.readingFont]||fonts.naskh);
 document.documentElement.style.setProperty('--scoc-reading-line',String(prefs.readingLine||2.25));
 document.documentElement.classList.toggle('scoc-reduced-motion',!!prefs.reducedMotion);
 document.documentElement.classList.toggle('scoc-data-saver',!!prefs.dataSaver);
 applyDataSaver();
 if(window.SCOCLanguage&&typeof window.SCOCLanguage.set==='function'){if(window.SCOCLanguage.get()!==prefs.language)window.SCOCLanguage.set(prefs.language)}
 else window.dispatchEvent(new CustomEvent('scoc:language-change',{detail:{language:prefs.language}}));
 const lang=$('#langBtn');if(lang)lang.textContent=prefs.language==='en'?'AR':'EN';
}
function ensureSettings(){
 if($('#page-settings'))return;
 const main=$('main');if(!main)return;
 const page=document.createElement('section');page.className='page';page.id='page-settings';
 page.innerHTML='<div class="container"><div class="page-title"><h1 data-setting-ar="إعدادات التطبيق" data-setting-en="App settings">إعدادات التطبيق</h1><p data-setting-ar="تحكم في طريقة استخدام SCOC Bahri على جهازك." data-setting-en="Customize how SCOC Bahri works on this device.">تحكم في طريقة استخدام SCOC Bahri على جهازك.</p></div>'+
 '<div class="grid grid-3"><div class="card"><h3 data-setting-ar="المظهر" data-setting-en="Appearance">المظهر</h3><p data-setting-ar="اختر مظهر التطبيق أو اتبع إعداد النظام." data-setting-en="Choose a theme or follow your device.">اختر مظهر التطبيق أو اتبع إعداد النظام.</p><select id="scoc-pref-theme" class="search"><option value="system">حسب نظام الهاتف</option><option value="light">فاتح</option><option value="dark">داكن</option></select></div>'+
 '<div class="card"><h3 data-setting-ar="لغة التطبيق" data-setting-en="App language">لغة التطبيق</h3><p data-setting-ar="لغة واجهة التطبيق." data-setting-en="Interface language.">لغة واجهة التطبيق.</p><select id="scoc-pref-language" class="search"><option value="ar">العربية</option><option value="en">English</option></select></div>'+
 '<div class="card"><h3 data-setting-ar="سهولة القراءة" data-setting-en="Reading comfort">سهولة القراءة</h3><p data-setting-ar="حجم خط الكتاب المقدس." data-setting-en="Bible text size.">حجم خط الكتاب المقدس.</p><select id="scoc-pref-scale" class="search"><option value="0.9">صغير</option><option value="1">متوسط</option><option value="1.15">كبير</option><option value="1.3">كبير جداً</option></select><label for="scoc-pref-font">نوع الخط</label><select id="scoc-pref-font" class="search"><option value="naskh">نسخ واضح</option><option value="amiri">أميري</option><option value="system">خط الجهاز</option></select><label for="scoc-pref-line">المسافة بين السطور</label><select id="scoc-pref-line" class="search"><option value="1.9">متقاربة</option><option value="2.25">مريحة</option><option value="2.6">واسعة</option></select></div></div>'+
 '<div class="card" style="margin-top:14px"><h3 data-setting-ar="العمل دون إنترنت" data-setting-en="Offline use">العمل دون إنترنت</h3><p data-setting-ar="المحتوى الذي سبق تنزيله يبقى متاحاً دون اتصال. يمكنك فتح مركز التنزيلات وإدارة الملفات المحفوظة." data-setting-en="Previously downloaded content remains available offline. Open downloads to manage saved files.">المحتوى الذي سبق تنزيله يبقى متاحاً دون اتصال. يمكنك فتح مركز التنزيلات وإدارة الملفات المحفوظة.</p><button class="btn primary" id="scoc-open-offline" type="button">فتح التنزيلات والملاحظات</button><button class="btn soft" id="scoc-clear-cache-info" type="button">معلومات التخزين</button><p id="scoc-storage-info" class="muted" aria-live="polite"></p></div>'+
 '<div class="card" style="margin-top:14px"><h3 data-setting-ar="الإشعارات والتذكيرات" data-setting-en="Notifications and reminders">الإشعارات والتذكيرات</h3><p data-setting-ar="اضبط تذكير الصلاة اليومي على Android. يحتاج إلى السماح بإشعارات التطبيق." data-setting-en="Set a daily prayer reminder on Android. App notification permission is required.">اضبط تذكير الصلاة اليومي على Android. يحتاج إلى السماح بإشعارات التطبيق.</p><label for="scoc-pref-prayer-time">وقت التذكير</label><input id="scoc-pref-prayer-time" type="time" value="18:00"><label style="display:flex;gap:10px;align-items:center"><input id="scoc-pref-prayer-enabled" type="checkbox"> تفعيل تذكير الصلاة اليومي</label><p class="muted" id="scoc-pref-prayer-status" aria-live="polite"></p></div>'+
 '<div class="card" style="margin-top:14px"><h3 data-setting-ar="توفير البيانات" data-setting-en="Data saver">توفير البيانات</h3><p data-setting-ar="يؤخر تحميل الصور والوسائط حتى تحتاج إليها، ويمنع التحميل المسبق للصوت والفيديو." data-setting-en="Lazy-loads images and disables audio and video preloading.">يؤخر تحميل الصور والوسائط حتى تحتاج إليها، ويمنع التحميل المسبق للصوت والفيديو.</p><label style="display:flex;gap:10px;align-items:center"><input id="scoc-pref-data-saver" type="checkbox"> تفعيل توفير البيانات</label></div>'+
 '<div class="card" style="margin-top:14px"><h3 data-setting-ar="الحركة وإمكانية الوصول" data-setting-en="Motion and accessibility">الحركة وإمكانية الوصول</h3><label style="display:flex;gap:10px;align-items:center"><input id="scoc-pref-motion" type="checkbox"> تقليل الحركات والانتقالات</label><p class="muted">لا يغيّر هذا الخيار إعدادات الحركة العامة في الهاتف.</p></div>'+
 '<div class="card" style="margin-top:14px"><h3>مساعد الترجمة الصوتية</h3><p>افتح Google Translate لاستخدام الميكروفون والترجمة الصوتية. هذه الخدمة تحتاج اتصالاً بالإنترنت وقد تفتح تطبيق Google Translate المثبت أو المتصفح.</p><button class="btn soft" id="scoc-google-translate" type="button">فتح Google Translate للصوت</button></div><div class="card" style="margin-top:14px"><h3 data-setting-ar="الخصوصية والبيانات" data-setting-en="Privacy and data">الخصوصية والبيانات</h3><p>تفضيلات هذه الصفحة محفوظة محلياً على هذا الجهاز. لا تضع كلمات المرور أو مفاتيح الإدارة في الإعدادات.</p><button class="btn soft" id="scoc-export-prefs" type="button">تصدير إعداداتي</button></div></div>';
 const backup=document.createElement('div');backup.className='card';backup.style.marginTop='14px';
 backup.innerHTML='<h3>النسخ الاحتياطي والاستعادة</h3><p>أنشئ نسخة من إعداداتك وملاحظاتك ومسوداتك وسجلاتك المحلية، أو استعدها على هذا الجهاز. لا تشمل النسخة الملفات الصوتية والتنزيلات الكبيرة أو بيانات الحساب السحابية.</p><button class="btn primary" id="scoc-backup-export" type="button">إنشاء نسخة احتياطية</button> <button class="btn soft" id="scoc-backup-import" type="button">استعادة نسخة</button><input id="scoc-backup-file" type="file" accept="application/json,.json" hidden><p id="scoc-backup-status" class="muted" aria-live="polite"></p>';
 page.querySelector('.container').appendChild(backup);
 $('#scoc-backup-export').onclick=async()=>{const status=$('#scoc-backup-status'),api=window.SCOCOffline;if(!api){status.textContent='مركز التخزين المحلي غير متاح.';return}const b=$('#scoc-backup-export');b.disabled=true;status.textContent='جارٍ تجهيز النسخة...';try{const [notes,drafts,records]=await Promise.all([api.listNotes(),api.listDrafts(),api.listRecords()]);const payload={format:'scoc-bahri-backup',version:1,createdAt:new Date().toISOString(),preferences:prefs,notes,drafts,records};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='scoc-bahri-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);status.textContent='اكتملت النسخة: '+notes.length+' ملاحظة، '+drafts.length+' مسودة، '+records.length+' سجل.'}catch(e){status.textContent='تعذر إنشاء النسخة: '+(e.message||e)}finally{b.disabled=false}};
 $('#scoc-backup-import').onclick=()=>$('#scoc-backup-file').click();
 $('#scoc-backup-file').onchange=async e=>{const file=e.target.files?.[0],status=$('#scoc-backup-status');if(!file)return;if(file.size>5*1024*1024){status.textContent='حجم النسخة يتجاوز 5 MB.';e.target.value='';return}try{const payload=JSON.parse(await file.text());if(payload.format!=='scoc-bahri-backup'||payload.version!==1||!Array.isArray(payload.notes)||!Array.isArray(payload.drafts)||!Array.isArray(payload.records))throw new Error('ملف النسخة غير صالح أو غير مدعوم.');if(!confirm('سيتم دمج الملاحظات والمسودات والسجلات الموجودة في النسخة مع البيانات الحالية دون حذفها. هل تريد المتابعة؟'))return;const api=window.SCOCOffline;if(!api)throw new Error('مركز التخزين المحلي غير متاح.');let n=0,d=0,r=0;const current=await api.listNotes();for(const item of payload.notes.slice(0,2000)){if(!item||typeof item.title!=='string'||typeof item.body!=='string')continue;if(current.some(x=>x.title===item.title&&x.body===item.body))continue;await api.saveNote(item.title,item.body);n++}for(const item of payload.drafts.slice(0,2000)){const x=item?.data;if(!x||typeof x.type!=='string'||typeof x.key!=='string')continue;await api.saveDraft(x.type,x.key,x.data);d++}for(const item of payload.records.slice(0,2000)){const x=item?.data;if(!x||typeof x.collection!=='string'||typeof x.key!=='string')continue;await api.saveRecord(x.collection,x.key,x.data);r++}if(payload.preferences&&typeof payload.preferences==='object'){const p=payload.preferences;if(['system','light','dark'].includes(p.theme))prefs.theme=p.theme;if(['ar','en'].includes(p.language))prefs.language=p.language;if(Number.isFinite(p.readingScale))prefs.readingScale=Math.min(1.5,Math.max(.8,p.readingScale));if(['naskh','amiri','system'].includes(p.readingFont))prefs.readingFont=p.readingFont;if(Number.isFinite(p.readingLine))prefs.readingLine=Math.min(3,Math.max(1.5,p.readingLine));prefs.reducedMotion=!!p.reducedMotion;localStorage.setItem(KEY,JSON.stringify(prefs));apply();renderSettings()}status.textContent='تم الدمج: '+n+' ملاحظة، '+d+' مسودة، '+r+' سجل. لم تُحذف البيانات الحالية.'}catch(err){status.textContent='تعذرت الاستعادة: '+(err.message||err)}finally{e.target.value=''}};
 const about=document.createElement('div');
 about.className='card';about.style.marginTop='14px';
 about.innerHTML='<h3 data-setting-ar="حول التطبيق" data-setting-en="About the app">حول التطبيق</h3><p data-setting-ar="معلومات التطبيق والملكية وحقوق الاستخدام." data-setting-en="App information, ownership and usage rights.">معلومات التطبيق والملكية وحقوق الاستخدام.</p><button class="btn soft" id="scoc-open-about" type="button">حول SCOC Bahri ↗</button>';
 page.querySelector('.container').appendChild(about);
 main.appendChild(page);
 $('#scoc-open-about').addEventListener('click',()=>{if(typeof window.showPage==='function')window.showPage('about-app')});
 const menu=$('#mobileMenu');if(menu&&!$('[data-open-settings]',menu)){const b=document.createElement('button');b.className='btn soft';b.textContent='⚙ إعدادات التطبيق';b.dataset.openSettings='1';b.addEventListener('click',()=>go('settings'));menu.appendChild(b)}
 const desktop=$('#desktopNav');if(desktop&&!$('[data-page="settings"]',desktop)){const b=document.createElement('button');b.dataset.page='settings';b.textContent='الإعدادات';b.addEventListener('click',()=>go('settings'));desktop.appendChild(b)}
 $('#scoc-pref-theme').value=prefs.theme;$('#scoc-pref-language').value=prefs.language;$('#scoc-pref-scale').value=String(prefs.readingScale);$('#scoc-pref-motion').checked=!!prefs.reducedMotion;
 $('#scoc-pref-theme').onchange=e=>{prefs.theme=e.target.value;save()};
 $('#scoc-pref-language').onchange=e=>{prefs.language=e.target.value;save()};
 $('#scoc-pref-scale').onchange=e=>{prefs.readingScale=Number(e.target.value)||1;save()};
 $('#scoc-pref-font').value=prefs.readingFont||'naskh';$('#scoc-pref-line').value=String(prefs.readingLine||2.25);
 $('#scoc-pref-font').onchange=e=>{prefs.readingFont=e.target.value;save()};$('#scoc-pref-line').onchange=e=>{prefs.readingLine=Number(e.target.value)||2.25;save()};
 $('#scoc-pref-motion').onchange=e=>{prefs.reducedMotion=e.target.checked;save()};
 $('#scoc-pref-data-saver').checked=!!prefs.dataSaver;
 $('#scoc-pref-data-saver').onchange=e=>{prefs.dataSaver=e.target.checked;save()};
 $('#scoc-pref-prayer-time').value=prefs.prayerReminderTime||'18:00';
 $('#scoc-pref-prayer-enabled').checked=!!prefs.prayerReminderEnabled;
 $('#scoc-pref-prayer-enabled').onchange=async e=>{
  const status=$('#scoc-pref-prayer-status'),native=window.Capacitor?.Plugins?.ScocWidgets,enabled=e.target.checked;
  if(!native){status.textContent='تذكير الصلاة اليومي متاح في تطبيق Android المثبت فقط.';e.target.checked=!!prefs.prayerReminderEnabled;return}
  const [hour,minute]=($('#scoc-pref-prayer-time').value||'18:00').split(':').map(Number);
  e.target.disabled=true;
  try{
   if(enabled){if(!native.schedulePrayerReminder)throw new Error('خدمة التذكير غير متاحة.');await native.schedulePrayerReminder({hour,minute});prefs.prayerReminderEnabled=true;prefs.prayerReminderTime=$('#scoc-pref-prayer-time').value;status.textContent='تم تفعيل التذكير اليومي.'}
   else{if(native.cancelPrayerReminder)await native.cancelPrayerReminder();prefs.prayerReminderEnabled=false;status.textContent='تم إيقاف التذكير اليومي.'}
   localStorage.setItem(KEY,JSON.stringify(prefs));
  }catch(err){e.target.checked=!!prefs.prayerReminderEnabled;status.textContent='تعذر تحديث التذكير: '+(err.message||err)}
  finally{e.target.disabled=false}
 };
 $('#scoc-pref-prayer-time').onchange=async()=>{
  prefs.prayerReminderTime=$('#scoc-pref-prayer-time').value||'18:00';
  if(prefs.prayerReminderEnabled){
   const native=window.Capacitor?.Plugins?.ScocWidgets,[hour,minute]=prefs.prayerReminderTime.split(':').map(Number);
   try{if(!native?.schedulePrayerReminder)throw new Error('خدمة التذكير غير متاحة.');await native.schedulePrayerReminder({hour,minute});$('#scoc-pref-prayer-status').textContent='تم تحديث وقت التذكير.'}
   catch(err){$('#scoc-pref-prayer-status').textContent='تعذر تحديث الوقت: '+(err.message||err)}
  }
  localStorage.setItem(KEY,JSON.stringify(prefs));
 };
 $('#scoc-open-offline').onclick=()=>{$('#scocOfflineLauncher')?.click()};
 $('#scoc-clear-cache-info').onclick=async()=>{const node=$('#scoc-storage-info');try{const x=window.SCOCOffline?await window.SCOCOffline.stats():null;node.textContent=x?'الملفات: '+x.downloads+' • الملاحظات: '+x.notes+' • بانتظار المزامنة: '+x.pending+' • الحجم التقريبي: '+(x.bytes/1048576).toFixed(1)+' MB':'مركز التخزين غير متاح.'}catch(e){node.textContent='تعذر قراءة معلومات التخزين.'}};
 $('#scoc-google-translate').onclick=()=>location.href='https://translate.google.com/?sl=auto&tl=ar&op=translate';
 $('#scoc-export-prefs').onclick=()=>{const blob=new Blob([JSON.stringify(prefs,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='scoc-bahri-settings.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
 const privacy=document.createElement('div');privacy.className='card';privacy.style.marginTop='14px';privacy.innerHTML='<h3>الخصوصية وحذف الحساب</h3><p>راجع سياسة الخصوصية أو اطلب حذف حسابك والبيانات المرتبطة به بعد التحقق من بريدك الإلكتروني.</p><a class="btn soft" href="./privacy.html">قراءة سياسة الخصوصية</a> <a class="btn soft" href="./delete-account.html">حذف الحساب عبر الويب</a><button class="btn danger" id="scoc-delete-account" type="button" style="margin-top:10px">حذف حسابي من التطبيق</button><p class="muted" id="scoc-delete-status" aria-live="polite"></p>';page.appendChild(privacy);
 $('#scoc-delete-account').onclick=async()=>{const client=typeof supabaseClient!=='undefined'?supabaseClient:null;if(!client){$('#scoc-delete-status').textContent='خدمة الحساب غير متاحة حالياً.';return}if(!confirm('سيتم حذف حساب الدخول والطلبات والرسائل المرتبطة به. قد يحتفظ سجل العضوية الرسمي بسجل غير مرتبط بالحساب. هل تريد المتابعة؟'))return;const b=$('#scoc-delete-account');b.disabled=true;$('#scoc-delete-status').textContent='جارٍ تنفيذ طلب الحذف...';try{const {data,error}=await client.functions.invoke('delete-account',{body:{}});if(error||data?.error){$('#scoc-delete-status').textContent=data?.error||error?.message||'تعذر إكمال الحذف.';b.disabled=false;return}if(window.SCOCOffline?.clearPersonalData)await window.SCOCOffline.clearPersonalData();await client.auth.signOut();$('#scoc-delete-status').textContent='تم حذف الحساب. سيتم تحديث التطبيق.';setTimeout(()=>location.reload(),800)}catch(e){$('#scoc-delete-status').textContent='تعذر إكمال الحذف: '+(e.message||e);b.disabled=false}};

}
function renderSettings(){
 const page=$('#page-settings');if(!page)return;
 page.querySelectorAll('[data-setting-ar]').forEach(el=>{el.textContent=prefs.language==='en'?el.dataset.settingEn:el.dataset.settingAr});
 const t=$('#scoc-pref-theme');if(t)t.value=prefs.theme;
 const l=$('#scoc-pref-language');if(l)l.value=prefs.language;
 const s=$('#scoc-pref-scale');if(s)s.value=String(prefs.readingScale);
 const f=$('#scoc-pref-font');if(f)f.value=prefs.readingFont||'naskh';
 const line=$('#scoc-pref-line');if(line)line.value=String(prefs.readingLine||2.25);
 const m=$('#scoc-pref-motion');if(m)m.checked=!!prefs.reducedMotion;
 const ds=$('#scoc-pref-data-saver');if(ds)ds.checked=!!prefs.dataSaver;
 const pe=$('#scoc-pref-prayer-enabled');if(pe)pe.checked=!!prefs.prayerReminderEnabled;
 const pt=$('#scoc-pref-prayer-time');if(pt)pt.value=prefs.prayerReminderTime||'18:00';
}

function safeLink(value){try{const u=new URL(value,location.href);return ['https:','http:'].includes(u.protocol)?u.href:''}catch(_){return ''}}
function ensureLatestPage(){
 if($('#page-latest'))return;
 const main=$('main');if(!main)return;
 const page=document.createElement('section');page.className='page';page.id='page-latest';
 page.innerHTML='<div class="container"><div class="page-title"><h1>كل الجديد</h1><p>آخر ما يخدم المؤمنين: أخبار الكنيسة، الترانيم، الرسائل، المسرحيات، العظات والأنشطة.</p></div><div class="toolbar"><input id="scoc-latest-search" class="search" placeholder="ابحث في المستجدات"><button class="btn soft" id="scoc-latest-refresh" type="button">تحديث المحتوى ↻</button></div><div class="toolbar" id="scoc-latest-filters"><button class="btn soft" data-latest-filter="all">الكل</button><button class="btn soft" data-latest-filter="news">الأخبار والرسائل</button><button class="btn soft" data-latest-filter="hymn">الترانيم</button><button class="btn soft" data-latest-filter="sermon">العظات والدروس</button><button class="btn soft" data-latest-filter="event">الأنشطة</button><button class="btn soft" data-latest-filter="bulletin">النشرات</button></div><p id="scoc-latest-status" class="muted" aria-live="polite">يعرض آخر محتوى متاح على الجهاز أو من المنصة عند الاتصال.</p><div id="scoc-latest-feed" class="grid grid-3"><p class="empty">جارٍ تجهيز المستجدات...</p></div></div>';
 main.appendChild(page);
 const menu=$('#mobileMenu');if(menu&&!$('[data-open-latest]',menu)){const b=document.createElement('button');b.className='btn soft';b.textContent='📰 كل الجديد';b.dataset.openLatest='1';b.onclick=()=>{if(window.showPage)window.showPage('latest')};menu.appendChild(b)}
 const nav=$('.navlinks');if(nav&&!$('[data-page="latest"]',nav)){const b=document.createElement('button');b.dataset.page='latest';b.textContent='كل الجديد';b.onclick=()=>{if(window.showPage)window.showPage('latest')};nav.appendChild(b)}
}
async function renderLatest(forceUpdate=false){
 const feed=$('#scoc-latest-feed');if(!feed)return;
 const status=$('#scoc-latest-status'),client=typeof supabaseClient!=='undefined'?supabaseClient:null,offline=window.SCOCOffline;
 let rows=[],errors=0;
 if(client&&navigator.onLine&&forceUpdate){
  const specs=[
   ['ccs_announcements','id,title,body,created_at,published_at,attachment_url','published_at','news'],
   ['ccs_hymns','id,title,lyrics,audio_url,video_url,category,created_at','created_at','hymn'],
   ['ccs_sermons','id,title,description,media_url,published_at,category','published_at','sermon'],
   ['ccs_activities','id,title,description,starts_at,venue,created_at','starts_at','event'],
   ['ccs_bulletins','id,title,intro,pdf_url,issue_date,created_at','issue_date','bulletin']
  ];
  const results=await Promise.all(specs.map(async spec=>{
   const [table,fields,order,kind]=spec;
   const {data,error}=await client.from(table).select(fields).eq('status','published').order(order,{ascending:false}).limit(40);
   if(error){errors++;return []}
   return (data||[]).map(x=>({id:table+':'+x.id,kind,title:x.title||'محتوى جديد',body:x.body||x.description||x.intro||x.lyrics||'',date:x.published_at||x.starts_at||x.issue_date||x.created_at||'',url:x.audio_url||x.video_url||x.media_url||x.pdf_url||x.attachment_url||'',venue:x.venue||''}));
  }));
  rows=results.flat();
  if(rows.length&&offline?.saveContent)await offline.saveContent('latest-feed',rows);
 }
 if(!rows.length&&offline?.getContent)rows=await offline.getContent('latest-feed')||[];
 if(!rows.length){feed.innerHTML='<div class="empty">لا توجد مستجدات محفوظة بعد. اتصل بالإنترنت عند توفره لتنزيل آخر المحتوى.</div>';status.textContent=navigator.onLine?'لم يتم نشر محتوى جديد بعد.':'لا توجد نسخة محفوظة للمستجدات على هذا الجهاز.';return}
 rows.sort((a,b)=>new Date(b.date||0)-new Date(a.date||0));
 status.textContent=navigator.onLine?(errors?'تم تحميل المتاح؛ بعض الأقسام لم تستجب.':'تم تحديث المحتوى وحفظ نسخة محلية.'):'وضع دون إنترنت — هذه آخر نسخة محفوظة على الجهاز.';
 let activeFilter='all';
 const draw=()=>{
  const q=($('#scoc-latest-search')?.value||'').trim().toLowerCase();
  const list=rows.filter(x=>(activeFilter==='all'||x.kind===activeFilter)&&((x.title+' '+x.body+' '+x.venue).toLowerCase().includes(q)));
  feed.innerHTML=list.length?list.map(x=>{
   const label={news:'خبر أو رسالة',hymn:'ترنيمة',sermon:'عظة أو درس',event:'نشاط كنسي',bulletin:'نشرة'}[x.kind]||'محتوى';
   const url=safeLink(x.url);
   const media=x.kind==='hymn'&&url&&/\.(mp3|m4a|ogg|oga|wav|aac|opus)(?:[?#].*)?$/i.test(url)?'<audio controls preload="none" style="width:100%;margin-top:10px" src="'+url+'"></audio>':url?'<a class="btn soft" style="margin-top:10px" href="'+url+'" target="_blank" rel="noopener">فتح المحتوى ↗</a>':'';
   return '<article class="card"><span class="pill">'+label+'</span><h3 style="margin-top:10px">'+escapeText(x.title)+'</h3><p>'+escapeText(x.body).slice(0,600)+'</p>'+(x.venue?'<p class="muted">المكان: '+escapeText(x.venue)+'</p>':'')+'<small class="muted">'+(x.date?escapeText(new Date(x.date).toLocaleDateString()):'')+'</small>'+media+'</article>';
  }).join(''):'<div class="empty">لا توجد نتائج لهذا البحث أو التصنيف.</div>';
 };
 $('#scoc-latest-search').oninput=draw;
 $('#scoc-latest-filters').querySelectorAll('[data-latest-filter]').forEach(b=>b.onclick=()=>{activeFilter=b.dataset.latestFilter;draw()});
 $('#scoc-latest-refresh').onclick=()=>{if(!navigator.onLine){status.textContent='لا يوجد اتصال. نعرض النسخة المحفوظة.';return}renderLatest(true)};
 draw();
}
function escapeText(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}

function ensureSupportPage(){
 if($('#page-support'))return;
 const main=$('main');if(!main)return;
 const page=document.createElement('section');page.className='page';page.id='page-support';
 page.innerHTML='<div class="container"><div class="page-title"><h1>الدعم والمشاركة</h1><p>طرق المساندة تختلف حسب البلد والاحتياج؛ ليس الدعم مالياً فقط.</p></div><div class="card" style="margin-bottom:14px"><label for="scoc-support-country">بلدك أو المنطقة</label><select id="scoc-support-country" class="search"><option value="SD">السودان</option><option value="EG">مصر</option><option value="UG">أوغندا</option><option value="RW">رواندا</option><option value="BF">بوركينا فاسو</option><option value="GB">المملكة المتحدة</option><option value="ALL">دولي / غير محدد</option></select><button id="scoc-support-refresh" class="btn soft" type="button">تحديث الطرق المتاحة ↻</button></div><div class="grid grid-3" id="scoc-support-types"><article class="card"><h3>التطوع والخدمة</h3><p>المساعدة في الأنشطة والزيارات وتنظيم الاجتماعات.</p></article><article class="card"><h3>النشر والتسويق</h3><p>مشاركة الرسائل والأنشطة والمحتوى الكنسي الموثوق.</p></article><article class="card"><h3>الترجمة</h3><p>ترجمة المواد ومراجعة النصوص والمساعدة اللغوية.</p></article><article class="card"><h3>الدعم التقني</h3><p>المساعدة في التطبيق والصوت والملفات والتجهيزات.</p></article><article class="card"><h3>التعليم والإرشاد</h3><p>المشاركة في التعليم والتدريب والمساندة.</p></article><article class="card"><h3>الصلاة والمساندة</h3><p>المشاركة في الصلاة والتشجيع والرعاية.</p></article></div><h2 style="margin-top:22px">فرص المساندة المنشورة في منطقتك</h2><p id="scoc-support-status" class="muted" aria-live="polite">جارٍ تحميل الفرص...</p><div id="scoc-support-opportunities" class="grid grid-3"></div><h2 style="margin-top:22px">وسائل الدعم المالي المتاحة</h2><div id="scoc-support-accounts" class="grid grid-3"><p class="empty">جارٍ تحميل وسائل الدعم...</p></div></div>';
 main.appendChild(page);
 const menu=$('#mobileMenu');if(menu&&!$('[data-open-support]',menu)){const b=document.createElement('button');b.className='btn soft';b.textContent='🤝 الدعم والمشاركة';b.dataset.openSupport='1';b.onclick=()=>{if(window.showPage)window.showPage('support')};menu.appendChild(b)}
 const nav=$('.navlinks');if(nav&&!$('[data-page="support"]',nav)){const b=document.createElement('button');b.dataset.page='support';b.textContent='الدعم';b.onclick=()=>{if(window.showPage)window.showPage('support')};nav.appendChild(b)}
 $('#scoc-support-country').onchange=renderSupport;
 $('#scoc-support-refresh').onclick=()=>{if(!navigator.onLine){renderSupport(false);return}renderSupport(true)};
}
async function renderSupport(forceUpdate=false){
 const opportunitiesBox=$('#scoc-support-opportunities'),accountsBox=$('#scoc-support-accounts');if(!opportunitiesBox||!accountsBox)return;
 const status=$('#scoc-support-status'),country=$('#scoc-support-country')?.value||'SD',client=typeof supabaseClient!=='undefined'?supabaseClient:null,offline=window.SCOCOffline;
 let opportunities=[],accounts=[],campaigns=[];
 if(client&&navigator.onLine&&forceUpdate){
  const results=await Promise.all([
   client.from('ccs_support_opportunities').select('id,title,country_code,support_type,description,contact_instructions,display_order').eq('is_active',true).order('display_order'),
   client.from('ccs_support_accounts').select('id,bank_name,account_name,account_number,branch,currency,instructions,is_active,display_order,country_code,method_type,provider_name').eq('is_active',true).order('display_order'),
   client.from('ccs_support_campaigns').select('id,title,purpose,details,country_code,support_types,status,created_at').eq('status','active').order('created_at',{ascending:false})
  ]);
  if(!results[0].error)opportunities=results[0].data||[];
  if(!results[1].error)accounts=results[1].data||[];
  if(!results[2].error)campaigns=results[2].data||[];
  if(offline?.saveContent){await offline.saveContent('support-opportunities',opportunities);await offline.saveContent('support-accounts',accounts);await offline.saveContent('support-campaigns',campaigns)}
 }else if(offline?.getContent){
  opportunities=await offline.getContent('support-opportunities')||[];
  accounts=await offline.getContent('support-accounts')||[];
  campaigns=await offline.getContent('support-campaigns')||[];
 }
 if(!forceUpdate&&offline?.getContent){opportunities=await offline.getContent('support-opportunities')||[];accounts=await offline.getContent('support-accounts')||[];campaigns=await offline.getContent('support-campaigns')||[]}
 const matches=x=>!x.country_code||x.country_code==='ALL'||x.country_code===country;
 const typeNames={volunteer:'التطوع والخدمة',marketing:'النشر والتسويق',publishing:'النشر والتحرير',translation:'الترجمة والمراجعة',prayer:'الصلاة والمساندة',technical:'الدعم التقني',education:'التعليم والإرشاد',logistics:'الدعم اللوجستي',financial:'الدعم المالي',other:'مساندة أخرى'};
 const list=opportunities.filter(matches);
 const camp=campaigns.filter(matches);
 opportunitiesBox.innerHTML=list.length?list.map(x=>'<article class="card"><span class="pill">'+(typeNames[x.support_type]||'مساندة')+'</span><h3 style="margin-top:10px">'+escapeText(x.title)+'</h3><p>'+escapeText(x.description||'')+'</p>'+(x.contact_instructions?'<p class="muted">'+escapeText(x.contact_instructions)+'</p>':'')+'</article>').join(''):'<div class="empty">لا توجد فرص مساندة منشورة لهذه المنطقة حالياً. يمكن للإدارة إضافة فرص تطوع أو ترجمة أو نشر أو مساندة أخرى.</div>';
 if(camp.length)opportunitiesBox.insertAdjacentHTML('afterbegin',camp.map(x=>'<article class="card feature"><span class="pill">مبادرة دعم</span><h3>'+escapeText(x.title)+'</h3><p>'+escapeText(x.purpose||x.details||'')+'</p></article>').join(''));
 const localAccounts=accounts.filter(matches);
 accountsBox.innerHTML=localAccounts.length?localAccounts.map(x=>'<article class="card"><span class="pill">'+escapeText(x.method_type||'bank')+' • '+escapeText(x.currency||'')+'</span><h3 style="margin-top:10px">'+escapeText(x.provider_name||x.bank_name||'وسيلة دعم')+'</h3><p><b>اسم الحساب:</b> '+escapeText(x.account_name||'')+'</p><p><b>رقم الحساب:</b> '+escapeText(x.account_number||'')+'</p>'+(x.branch?'<p><b>الفرع:</b> '+escapeText(x.branch)+'</p>':'')+(x.instructions?'<p>'+escapeText(x.instructions)+'</p>':'')+'</article>').join(''):'<div class="empty">لم تضف الإدارة وسائل دعم مالي موثقة لهذه المنطقة بعد. لن نعرض أرقام حسابات أو وسائل دفع غير معتمدة.</div>';
 status.textContent=forceUpdate&&navigator.onLine?'تم تحديث بيانات المنطقة بإذن منك.':navigator.onLine?'آخر نسخة محفوظة. اضغط «تحديث الطرق المتاحة» لجلب أي تغييرات جديدة.':'وضع دون إنترنت — نعرض آخر البيانات المحفوظة على هذا الجهاز.';
}

function ensureMessagesPage(){
 if($('#page-messages'))return;
 const main=$('main');if(!main)return;
 const page=document.createElement('section');page.className='page';page.id='page-messages';
 page.innerHTML='<div class="container"><div class="page-title"><h1>الرسائل</h1><p>رسائل الكنيسة والإشعارات الشخصية الخاصة بحسابك.</p></div><div class="toolbar"><button class="btn soft" id="scoc-messages-refresh" type="button">تحديث ↻</button></div><p id="scoc-messages-status" class="muted" aria-live="polite"></p><div id="scoc-messages-list" class="grid"><p class="empty">جارٍ تحميل الرسائل...</p></div></div>';
 main.appendChild(page);
 const menu=$('#mobileMenu');if(menu&&!$('[data-open-messages]',menu)){const b=document.createElement('button');b.className='btn soft';b.textContent='✉ الرسائل';b.dataset.openMessages='1';b.onclick=()=>{if(window.showPage)window.showPage('messages')};menu.appendChild(b)}
 $('#scoc-messages-refresh').onclick=renderMessages;
}
async function renderMessages(){
 const box=$('#scoc-messages-list');if(!box)return;
 const status=$('#scoc-messages-status'),client=typeof supabaseClient!=='undefined'?supabaseClient:null,offline=window.SCOCOffline;
 let rows=[],user=null,cacheKey=null;
 if(client){try{const {data:userData}=await client.auth.getUser();user=userData?.user||null}catch(_){}}
 if(!user){
  if(offline?.deleteContent)await offline.deleteContent('my-notifications');
  box.innerHTML='<div class="card"><h3>الرسائل الشخصية تتطلب تسجيل الدخول</h3><p>يمكنك قراءة المستجدات العامة من قسم «كل الجديد» دون حساب.</p><button class="btn primary" id="scoc-message-login" type="button">دخول الأعضاء</button></div>';
  $('#scoc-message-login').onclick=()=>$('#ccs-login-open')?.click();status.textContent='';return;
 }
 cacheKey='my-notifications:'+user.id;
 if(client&&navigator.onLine){
  try{
   const {data,error}=await client.from('ccs_notifications').select('id,title,body,read_at,created_at').eq('user_id',user.id).order('created_at',{ascending:false}).limit(100);
   if(error)throw error;rows=data||[];if(offline?.saveContent)await offline.saveContent(cacheKey,rows);
  }catch(e){rows=offline?.getContent?await offline.getContent(cacheKey)||[]:[];status.textContent='تعذر تحديث الرسائل؛ نعرض النسخة المحفوظة لهذا الحساب فقط.'}
 }else if(offline?.getContent){rows=await offline.getContent(cacheKey)||[]}
 box.innerHTML=rows.length?rows.map(x=>'<article class="card"><div style="display:flex;justify-content:space-between;gap:10px"><h3>'+escapeText(x.title||'رسالة من الكنيسة')+'</h3><span class="pill">'+(x.read_at?'مقروءة':'جديدة')+'</span></div><p>'+escapeText(x.body||'')+'</p><small class="muted">'+(x.created_at?escapeText(new Date(x.created_at).toLocaleString()):'')+'</small>'+(x.read_at?'':'<button class="btn soft" type="button" data-message-read="'+escapeText(x.id)+'" style="margin-top:10px">تحديد كمقروءة</button>')+'</article>').join(''):'<div class="empty">لا توجد رسائل شخصية بعد. ستظهر هنا رسائل الكنيسة المرسلة إلى حسابك.</div>';
 box.querySelectorAll('[data-message-read]').forEach(b=>b.onclick=async()=>{
  const id=b.dataset.messageRead,found=rows.find(x=>String(x.id)===String(id));if(!found)return;
  found.read_at=new Date().toISOString();
  if(client&&navigator.onLine){try{const {error}=await client.from('ccs_notifications').update({read_at:found.read_at}).eq('id',id);if(error)throw error}catch(e){status.textContent='تعذر مزامنة حالة القراءة؛ ستُحفظ عند عودة الاتصال.'}}
  if(offline?.saveContent)await offline.saveContent(cacheKey,rows);
  await renderMessages();
 });
}
function ensureBibleEditorPanel(){
 const container=$('#page-bible .container');if(!container||$('#scoc-bible-editor-panel'))return;
 const panel=document.createElement('div');panel.className='card';panel.id='scoc-bible-editor-panel';panel.hidden=true;panel.style.marginTop='16px';
 panel.innerHTML='<h3>مساحة محرري شروح الكتاب المقدس</h3><p class="muted">المحررون المكلفون فقط يمكنهم إرسال مسودات الشرح. لا يظهر أي شرح للقراء قبل اعتماده.</p><form id="scoc-bible-explain-form"><div class="form-grid"><div class="field"><label>رقم الآية</label><input id="scoc-bible-explain-verse" type="number" min="1" required></div><div class="field"><label>لغة الشرح</label><select id="scoc-bible-explain-language"><option value="ar">العربية</option><option value="en">English</option></select></div></div><div class="field"><label>عنوان الشرح</label><input id="scoc-bible-explain-title" maxlength="180" required></div><div class="field"><label>الشرح والتوضيح</label><textarea id="scoc-bible-explain-body" rows="6" maxlength="12000" required></textarea></div><button class="btn primary" type="submit">إرسال للمراجعة</button></form><p id="scoc-bible-editor-status" class="muted" aria-live="polite"></p><div id="scoc-bible-review-queue"></div>';
 const tools=$('#publicBibleStudyTools');if(tools)tools.insertAdjacentElement('afterend',panel);else container.appendChild(panel);
 const form=$('#scoc-bible-explain-form');form.onsubmit=async e=>{
  e.preventDefault();const status=$('#scoc-bible-editor-status'),client=typeof supabaseClient!=='undefined'?supabaseClient:null;
  if(!client){status.textContent='الاتصال غير متاح.';return}
  const {data:userData}=await client.auth.getUser(),user=userData?.user;
  const translation=$('#publicBibleTranslationSelect')?.value,book=$('#publicBibleBook')?.value,chapter=$('#publicBibleChapter')?.value;
  if(!user||!translation||!book||!chapter){status.textContent='سجّل الدخول واختر الترجمة والسفر والإصحاح أولاً.';return}
  const row={translation_id:translation,book_id:Number(book),chapter_number:Number(chapter),verse_number:Number($('#scoc-bible-explain-verse').value),language_code:$('#scoc-bible-explain-language').value,title:$('#scoc-bible-explain-title').value.trim(),body:$('#scoc-bible-explain-body').value.trim(),status:'review',created_by:user.id};
  const {error}=await client.from('ccs_bible_explanations').insert(row);
  if(error){status.textContent='تعذر إرسال الشرح: '+error.message;return}
  status.textContent='تم إرسال الشرح للمراجعة. لن يظهر للعامة قبل اعتماد المالك.';form.reset();refreshBibleEditorTools();
 };
}
async function refreshBibleEditorTools(){
 const panel=$('#scoc-bible-editor-panel');if(!panel)return;
 const client=typeof supabaseClient!=='undefined'?supabaseClient:null;if(!client){panel.hidden=true;return}
 try{
  const {data:userData}=await client.auth.getUser(),user=userData?.user;if(!user){panel.hidden=true;return}
  const [translate,review,owner]=await Promise.all([client.rpc('ccs_bible_can_translate'),client.rpc('ccs_bible_can_review'),client.rpc('ccs_is_admin')]);
  const canTranslate=translate.data===true,canReview=review.data===true,isOwner=owner.data===true;
  if(!canTranslate&&!canReview&&!isOwner){panel.hidden=true;return}
  panel.hidden=false;
  const form=$('#scoc-bible-explain-form');if(form)form.hidden=!canTranslate&&!isOwner;
  const queue=$('#scoc-bible-review-queue');
  if(canReview||isOwner){
   const {data,error}=await client.from('ccs_bible_explanations').select('id,book_id,chapter_number,verse_number,title,body,language_code,status,created_at').in('status',['draft','review']).order('created_at',{ascending:false}).limit(60);
   if(error)throw error;
   queue.innerHTML='<h4>شروح تنتظر المراجعة أو الاعتماد</h4>'+(data?.length?data.map(x=>'<article class="ccs-item"><b>السفر '+x.book_id+' — '+x.chapter_number+':'+x.verse_number+' • '+escapeText(x.title)+'</b><p>'+escapeText(x.body).slice(0,700)+'</p><small class="muted">'+escapeText(x.language_code)+' • '+escapeText(x.status)+'</small>'+(isOwner?'<button type="button" data-bible-publish="'+x.id+'" class="btn primary" style="margin:8px 6px 0 0">اعتماد ونشر</button>':'<button type="button" data-bible-return="'+x.id+'" class="btn soft" style="margin:8px 6px 0 0">إعادة للمحرر</button>')+'</article>').join(''):'<p class="muted">لا توجد شروح معلقة.</p>');
   queue.querySelectorAll('[data-bible-publish]').forEach(b=>b.onclick=async()=>{const {error}=await client.from('ccs_bible_explanations').update({status:'published',published_by:user.id,published_at:new Date().toISOString(),reviewed_by:user.id}).eq('id',b.dataset.biblePublish);if(error)alert('تعذر النشر: '+error.message);else refreshBibleEditorTools()});
   queue.querySelectorAll('[data-bible-return]').forEach(b=>b.onclick=async()=>{const note=prompt('اكتب ملاحظة للمحرر لتصحيح الشرح:');if(!note)return;const {error}=await client.from('ccs_bible_explanations').update({status:'draft',editor_notes:note,reviewed_by:user.id}).eq('id',b.dataset.bibleReturn);if(error)alert('تعذر إرجاع الشرح: '+error.message);else refreshBibleEditorTools()});
  }else queue.innerHTML='<p class="muted">يمكنك إرسال مسودات الشرح. الاعتماد النهائي من المالك فقط.</p>';
 }catch(e){panel.hidden=true;console.warn('Bible editor tools:',e.message)}
}
function ensureBibleAdminPanel(){
 const side=$('#page-admin .admin-side'),main=$('#page-admin .admin-main');if(!side||!main)return;if($('#admin-bible')){loadBibleEditors();return}
 const nav=document.createElement('button');nav.type='button';nav.dataset.admin='bible';nav.textContent='📖 إدارة شروح الكتاب المقدس';nav.onclick=()=>{if(typeof window.adminTab==='function')window.adminTab('bible',nav)};side.insertBefore(nav,side.querySelector('[data-admin="settings"]')||null);
 const panel=document.createElement('div');panel.className='admin-panel';panel.id='admin-bible';
 panel.innerHTML='<div class="card"><h3>تكليف مترجم أو مراجع</h3><form id="scoc-bible-assign-form"><div class="field"><label>البريد الإلكتروني لحساب الشخص</label><input id="scoc-bible-editor-email" type="email" required></div><label><input id="scoc-bible-can-translate" type="checkbox" checked> يمكنه كتابة وترجمة الشروح</label><label><input id="scoc-bible-can-review" type="checkbox"> يمكنه مراجعة الشروح وإعادتها للمحرر</label><button class="btn primary" type="submit">تكليف الشخص</button></form><p id="scoc-bible-assign-status" class="muted"></p><div id="scoc-bible-editors-list"></div></div><div class="card" style="margin-top:14px"><h3>سير مراجعة الشروح</h3><p>المحرر يرسل مسودة، والمراجع يعيدها للتصحيح عند الحاجة، والمالك وحده يعتمد النشر العام.</p><button class="btn soft" id="scoc-bible-refresh-queue" type="button">تحديث قائمة الشروح</button></div>';
 main.appendChild(panel);
 const form=$('#scoc-bible-assign-form');form.onsubmit=async e=>{e.preventDefault();const status=$('#scoc-bible-assign-status');const client=typeof supabaseClient!=='undefined'?supabaseClient:null;if(!client)return;const {error}=await client.rpc('ccs_assign_bible_editor',{p_email:$('#scoc-bible-editor-email').value.trim(),p_can_translate:$('#scoc-bible-can-translate').checked,p_can_review:$('#scoc-bible-can-review').checked});status.textContent=error?'تعذر التكليف: '+error.message:'تم تكليف الحساب بنجاح.';loadBibleEditors()};
 $('#scoc-bible-refresh-queue').onclick=()=>loadBibleEditors();
 loadBibleEditors();
}
async function loadBibleEditors(){
 const box=$('#scoc-bible-editors-list');if(!box)return;const client=typeof supabaseClient!=='undefined'?supabaseClient:null;if(!client)return;
 const {data,error}=await client.rpc('ccs_list_bible_editors');if(error){box.textContent='تعذر تحميل قائمة المحررين.';return}
 box.innerHTML='<h4>المحررون المكلفون</h4>'+(data?.length?data.map(x=>'<div class="ccs-item"><b>'+escapeText(x.display_name||'عضو')+'</b><p class="muted">'+(x.can_translate?'ترجمة وكتابة':'')+(x.can_review?' • مراجعة':'')+(x.is_active?' • نشط':' • موقوف')+'</p><button type="button" class="btn soft" data-editor-toggle="'+x.user_id+'" data-active="'+x.is_active+'" data-can-translate="'+x.can_translate+'" data-can-review="'+x.can_review+'">'+(x.is_active?'إيقاف التكليف':'إعادة التفعيل')+'</button></div>').join(''):'<p class="muted">لم يتم تكليف محررين بعد.</p>');
 box.querySelectorAll('[data-editor-toggle]').forEach(b=>b.onclick=async()=>{const {error}=await client.rpc('ccs_update_bible_editor',{p_user_id:b.dataset.editorToggle,p_can_translate:b.dataset.canTranslate==='true',p_can_review:b.dataset.canReview==='true',p_is_active:b.dataset.active!=='true'});if(error)alert(error.message);else loadBibleEditors()});
}
function ensureHomeActions(){
 if($('#scoc-home-actions'))return;
 const style=document.createElement('style');style.textContent=`
 #scoc-home-actions{display:none;position:fixed;z-index:75;left:12px;right:12px;bottom:calc(96px + env(safe-area-inset-bottom,0px));justify-content:space-between;gap:10px;pointer-events:none}
 #scoc-home-actions.visible{display:flex}
 #scoc-home-actions button{pointer-events:auto;border:1px solid #d6ad55;border-radius:16px;padding:12px 16px;background:linear-gradient(135deg,#102d56,#246bb5);color:#fff;font:700 13px system-ui,Arial,sans-serif;box-shadow:0 8px 24px #102d5650}
 #scoc-home-actions button:last-child{background:linear-gradient(135deg,#d6ad55,#f0d99e);color:#102d56}
 #scoc-home-actions button:focus-visible{outline:3px solid #e6c778;outline-offset:3px}
 .scoc-reduced-motion *,html.scoc-reduced-motion{scroll-behavior:auto!important;animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}
 #page-bible .bible-verse,#page-bible #publicBiblePassage{font-family:'Noto Naskh Arabic','Amiri',serif;font-size:calc(1rem * var(--scoc-reading-scale,1));line-height:2.25}
 #page-settings select{margin-top:12px}
 @media(min-width:760px){#scoc-home-actions{left:auto;right:max(24px,calc((100vw - 1180px)/2));width:340px;bottom:26px}}
 `;document.head.appendChild(style);
 const box=document.createElement('div');box.id='scoc-home-actions';box.innerHTML='<button type="button" id="scoc-home-messages" aria-label="الرسائل">✉ الرسائل</button><button type="button" id="scoc-home-qr" aria-label="مسح رمز QR">▦ مسح QR</button>';
 document.body.appendChild(box);
 const input=document.createElement('input');input.type='file';input.accept='image/*';input.setAttribute('capture','environment');input.hidden=true;input.id='scoc-qr-image';document.body.appendChild(input);
 $('#scoc-home-messages').onclick=()=>{if(typeof window.showPage==='function')window.showPage('messages');renderMessages()};
 $('#scoc-home-qr').onclick=async()=>{
  const nativeScanner=window.Capacitor?.registerPlugin?.('ScocQrScanner')||window.Capacitor?.Plugins?.ScocQrScanner;
  if(nativeScanner?.scan){
   try{
    const result=await nativeScanner.scan();
    const u=new URL(result.content);
    const allowedOrigins=new Set([location.origin,'https://scoc-bahri-complete.onrender.com']);
    if(u.protocol!=='https:'||!allowedOrigins.has(u.origin)||u.username||u.password)throw new Error('هذا ليس رمز SCOC Bahri الرسمي.');
    if(confirm('تم التعرف على رابط SCOC Bahri الرسمي.\nسيظل تسجيل الدخول والتحقق من العضوية مطلوبَين. هل تريد المتابعة؟'))location.href=u.href;
   }catch(e){if(!String(e?.message||e).toLowerCase().includes('cancel'))alert(e?.message||'تعذر مسح رمز QR.');}
   return;
  }
  input.click();
 };
 input.onchange=async()=>{const file=input.files&&input.files[0];input.value='';if(!file)return;try{if(!('BarcodeDetector'in window))throw new Error('manual');const detector=new BarcodeDetector({formats:['qr_code']});const bitmap=await createImageBitmap(file);const codes=await detector.detect(bitmap);bitmap.close?.();const raw=codes[0]?.rawValue;if(!raw)throw new Error('لم يتم العثور على رمز QR في الصورة.');const u=new URL(raw);if(u.protocol!=='https:'||![location.origin,'https://scoc-bahri-complete.onrender.com'].includes(u.origin)||u.username||u.password)throw new Error('هذا ليس رمز SCOC Bahri الرسمي.');if(confirm('تم العثور على الرابط:\n'+u.href+'\nهل تريد فتحه؟'))location.href=u.href}catch(e){const raw=prompt(e.message==='manual'?'هذا الجهاز لا يدعم قراءة QR من الصور هنا. أدخل الرابط يدوياً:':e.message+'\nيمكنك إدخال الرابط يدوياً:');if(raw){try{const u=new URL(raw);if(['https:','http:'].includes(u.protocol))location.href=u.href;else alert('يسمح فقط بروابط HTTP أو HTTPS.')}catch(_){alert('الرابط غير صالح.')}}}};
}
function syncHomeActions(){
 const onHome=!!$('#page-home.active');const box=$('#scoc-home-actions');if(box)box.classList.toggle('visible',onHome);
 const cloud=$('#ccs-open');if(cloud&&!cloud.hidden)cloud.hidden=true;
 const offline=$('#scocOfflineLauncher');if(offline&&!offline.hidden)offline.hidden=true;
}
function installBack(){
 window.__scocHandleAndroidBack=function(){
  const cloud=$('#ccs-cloud.open');if(cloud){cloud.classList.remove('open');return true}
  const popup=$('.ccs-popup.show');if(popup){popup.classList.remove('show');return true}
  const modal=$('.modal-backdrop.show');if(modal){modal.classList.remove('show');return true}
  const menu=$('#mobileMenu');if(menu&&!menu.classList.contains('hidden')){menu.classList.add('hidden');return true}
  const active=$('.page.active');
  if(!active||active.id==='page-home')return false;
  if(window.history.state?.scocPage){history.back();return true}
  if(typeof window.showPage==='function'){window.showPage('home');return true}
  return false;
 };
 window.__scocHandleSystemBack=window.__scocHandleAndroidBack;
 window.addEventListener('scoc:android-back',()=>{if(!window.__scocHandleAndroidBack())window.dispatchEvent(new Event('scoc:android-back-unhandled'))});
}
const verseStyle=document.createElement('style');verseStyle.textContent='#page-bible #publicBiblePassage .bible-verse{font-family:var(--scoc-reading-font,\'Noto Naskh Arabic\',serif)!important;font-size:calc(1rem * var(--scoc-reading-scale,1))!important;line-height:var(--scoc-reading-line,2.25)!important;touch-action:pan-y;user-select:none;-webkit-user-select:none;border-radius:12px;transition:background .18s,outline .18s}#publicBiblePassage .bible-verse.scoc-verse-selected{background:#d6ad5526!important;outline:2px solid #d6ad55}#scoc-verse-actions[hidden]{display:none!important}';document.head.appendChild(verseStyle);
function installPageBackButtons(){
 document.querySelectorAll('main .page').forEach(page=>{
  if(page.id==='page-home'||page.querySelector('[data-scoc-page-back]'))return;
  const container=page.querySelector('.container')||page;
  const back=document.createElement('button');
  back.type='button';back.className='btn soft';back.dataset.scocPageBack='1';
  back.textContent=prefs.language==='en'?'← Back':'→ رجوع';
  back.style.cssText='margin:0 0 14px;min-height:42px';
  back.addEventListener('click',()=>{
   if(window.history.state?.scocPage&&window.history.state.scocPage!=='home')window.history.back();
   else if(typeof window.showPage==='function')window.showPage('home');
  });
  container.insertBefore(back,container.firstChild);
 });
}
function installBibleLongPress(){
 const passage=$('#publicBiblePassage');if(!passage||passage.dataset.longPressReady)return;
 passage.dataset.longPressReady='1';
 let timer=null,target=null;
 const clear=()=>{if(timer)clearTimeout(timer);timer=null;target=null};
 const toolbar=document.createElement('div');toolbar.id='scoc-verse-actions';toolbar.className='card';toolbar.hidden=true;toolbar.style.cssText='position:sticky;top:76px;z-index:12;margin:8px 0;padding:10px;display:flex;gap:8px;flex-wrap:wrap';
 toolbar.innerHTML='<strong style="align-self:center">الآية المحددة</strong><button type="button" class="btn soft" data-verse-action="copy">نسخ</button><button type="button" class="btn primary" data-verse-action="share">مشاركة</button><button type="button" class="btn soft" data-verse-action="close">إغلاق</button>';
 passage.before(toolbar);
 const verseText=el=>{const clone=el.cloneNode(true);clone.querySelectorAll('button').forEach(b=>b.remove());return clone.textContent.replace(/^\s*\d+\s*/,'').trim()};
 passage.addEventListener('pointerdown',e=>{
  const verse=e.target.closest('.bible-verse');if(!verse||e.target.closest('button'))return;
  clear();target=verse;
  timer=setTimeout(()=>{
   if(!target)return;
   passage.querySelectorAll('.bible-verse').forEach(v=>v.classList.remove('scoc-verse-selected'));
   target.classList.add('scoc-verse-selected');
   toolbar.hidden=false;toolbar.dataset.text=verseText(target);
   if(navigator.vibrate)navigator.vibrate(25);
  },520);
 });
 ['pointerup','pointercancel','pointerleave'].forEach(name=>passage.addEventListener(name,clear));
 toolbar.addEventListener('click',async e=>{
  const action=e.target.closest('[data-verse-action]')?.dataset.verseAction;if(!action)return;
  const value=toolbar.dataset.text||'';
  if(action==='close'){toolbar.hidden=true;passage.querySelectorAll('.scoc-verse-selected').forEach(v=>v.classList.remove('scoc-verse-selected'));return}
  const ref=passage.querySelector('h2')?.textContent||'SCOC Bahri';
  if(action==='copy'){try{await navigator.clipboard.writeText(value+' — '+ref);toast('تم نسخ الآية')}catch(_){toast('تعذر النسخ على هذا الجهاز')}return}
  if(action==='share'){try{if(navigator.share)await navigator.share({title:ref,text:value+' — '+ref});else{await navigator.clipboard.writeText(value+' — '+ref);toast('تم نسخ الآية للمشاركة')}}catch(err){if(err.name!=='AbortError')toast('تعذرت المشاركة حالياً')}}
 });
}
function boot(){
 const dataObserver=new MutationObserver(records=>{if(!prefs.dataSaver)return;records.forEach(record=>record.addedNodes.forEach(node=>{if(node.nodeType===1)applyDataSaver(node)}))});
 dataObserver.observe(document.body,{childList:true,subtree:true});
 ensureSettings();ensureLatestPage();ensureSupportPage();ensureMessagesPage();ensureBibleEditorPanel();ensureBibleAdminPanel();ensureHomeActions();apply();renderSettings();installPageBackButtons();installBibleLongPress();installBack();
 const oldShow=window.showPage;
 if(typeof oldShow==='function'&&!window.__scocUpgradePageWrapped){window.showPage=function(name){oldShow(name);if(name==='latest')renderLatest();if(name==='support')renderSupport();if(name==='messages')renderMessages();if(name==='bible')refreshBibleEditorTools();if(name==='admin')ensureBibleAdminPanel()};window.__scocUpgradePageWrapped=true}
 const observer=new MutationObserver(syncHomeActions);observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['class','hidden']});syncHomeActions();
 window.addEventListener('scoc:language-change',()=>{prefs.language=document.documentElement.lang==='en'?'en':'ar';localStorage.setItem(KEY,JSON.stringify(prefs));renderSettings();document.querySelectorAll('[data-scoc-page-back]').forEach(b=>b.textContent=prefs.language==='en'?'← Back':'→ رجوع')});
 window.addEventListener('scoc:page-change',syncHomeActions);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
if(window.matchMedia){const media=window.matchMedia('(prefers-color-scheme: dark)');media.addEventListener?.('change',()=>{if(prefs.theme==='system')apply()})}
 window.toggleTheme=function(){prefs.theme=prefs.theme==='dark'?'light':'dark';save()};
 window.SCOCAppSettings={get:()=>({...prefs}),apply,open:()=>{if(typeof window.showPage==='function')window.showPage('settings')}};window.SCOCAppUpgrade={renderLatest,renderSupport,renderMessages,refreshBibleEditorTools};
})();