/* SCOC Bahri app-level settings, home actions and Android back handling. */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const KEY='scoc_app_preferences';
const defaults={theme:'system',language:'ar',readingScale:1,reducedMotion:false};
function read(){try{return {...defaults,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(_){return {...defaults}}}
let prefs=read();
function save(){localStorage.setItem(KEY,JSON.stringify(prefs));apply();renderSettings()}
function apply(){
 const dark=prefs.theme==='dark'||(prefs.theme==='system'&&window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches);
 document.documentElement.dataset.theme=dark?'dark':'light';
 document.documentElement.style.setProperty('--scoc-reading-scale',String(prefs.readingScale||1));
 document.documentElement.classList.toggle('scoc-reduced-motion',!!prefs.reducedMotion);
 if(window.SCOCLanguage&&typeof window.SCOCLanguage.set==='function')window.SCOCLanguage.set(prefs.language);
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
 '<div class="card"><h3 data-setting-ar="سهولة القراءة" data-setting-en="Reading comfort">سهولة القراءة</h3><p data-setting-ar="تكبير خط القراءة." data-setting-en="Adjust reading text size.">تكبير خط القراءة.</p><select id="scoc-pref-scale" class="search"><option value="0.9">صغير</option><option value="1">متوسط</option><option value="1.15">كبير</option><option value="1.3">كبير جداً</option></select></div></div>'+
 '<div class="card" style="margin-top:14px"><h3 data-setting-ar="العمل دون إنترنت" data-setting-en="Offline use">العمل دون إنترنت</h3><p data-setting-ar="المحتوى الذي سبق تنزيله يبقى متاحاً دون اتصال. يمكنك فتح مركز التنزيلات وإدارة الملفات المحفوظة." data-setting-en="Previously downloaded content remains available offline. Open downloads to manage saved files.">المحتوى الذي سبق تنزيله يبقى متاحاً دون اتصال. يمكنك فتح مركز التنزيلات وإدارة الملفات المحفوظة.</p><button class="btn primary" id="scoc-open-offline" type="button">فتح التنزيلات والملاحظات</button><button class="btn soft" id="scoc-clear-cache-info" type="button">معلومات التخزين</button><p id="scoc-storage-info" class="muted" aria-live="polite"></p></div>'+
 '<div class="card" style="margin-top:14px"><h3 data-setting-ar="الحركة وإمكانية الوصول" data-setting-en="Motion and accessibility">الحركة وإمكانية الوصول</h3><label style="display:flex;gap:10px;align-items:center"><input id="scoc-pref-motion" type="checkbox"> تقليل الحركات والانتقالات</label><p class="muted">لا يغيّر هذا الخيار إعدادات الحركة العامة في الهاتف.</p></div>'+
 '<div class="card" style="margin-top:14px"><h3 data-setting-ar="الخصوصية والبيانات" data-setting-en="Privacy and data">الخصوصية والبيانات</h3><p>تفضيلات هذه الصفحة محفوظة محلياً على هذا الجهاز. لا تضع كلمات المرور أو مفاتيح الإدارة في الإعدادات.</p><button class="btn soft" id="scoc-export-prefs" type="button">تصدير إعداداتي</button></div></div>';
 main.appendChild(page);
 const menu=$('#mobileMenu');if(menu&&!$('[data-open-settings]',menu)){const b=document.createElement('button');b.className='btn soft';b.textContent='⚙ إعدادات التطبيق';b.dataset.openSettings='1';b.addEventListener('click',()=>go('settings'));menu.appendChild(b)}
 const desktop=$('#desktopNav');if(desktop&&!$('[data-page="settings"]',desktop)){const b=document.createElement('button');b.dataset.page='settings';b.textContent='الإعدادات';b.addEventListener('click',()=>go('settings'));desktop.appendChild(b)}
 $('#scoc-pref-theme').value=prefs.theme;$('#scoc-pref-language').value=prefs.language;$('#scoc-pref-scale').value=String(prefs.readingScale);$('#scoc-pref-motion').checked=!!prefs.reducedMotion;
 $('#scoc-pref-theme').onchange=e=>{prefs.theme=e.target.value;save()};
 $('#scoc-pref-language').onchange=e=>{prefs.language=e.target.value;save()};
 $('#scoc-pref-scale').onchange=e=>{prefs.readingScale=Number(e.target.value)||1;save()};
 $('#scoc-pref-motion').onchange=e=>{prefs.reducedMotion=e.target.checked;save()};
 $('#scoc-open-offline').onclick=()=>{$('#scocOfflineLauncher')?.click()};
 $('#scoc-clear-cache-info').onclick=async()=>{const node=$('#scoc-storage-info');try{const x=window.SCOCOffline?await window.SCOCOffline.stats():null;node.textContent=x?'الملفات: '+x.downloads+' • الملاحظات: '+x.notes+' • بانتظار المزامنة: '+x.pending+' • الحجم التقريبي: '+(x.bytes/1048576).toFixed(1)+' MB':'مركز التخزين غير متاح.'}catch(e){node.textContent='تعذر قراءة معلومات التخزين.'}};
 $('#scoc-export-prefs').onclick=()=>{const blob=new Blob([JSON.stringify(prefs,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='scoc-bahri-settings.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
}
function renderSettings(){
 const page=$('#page-settings');if(!page)return;
 page.querySelectorAll('[data-setting-ar]').forEach(el=>{el.textContent=prefs.language==='en'?el.dataset.settingEn:el.dataset.settingAr});
 const t=$('#scoc-pref-theme');if(t)t.value=prefs.theme;
 const l=$('#scoc-pref-language');if(l)l.value=prefs.language;
 const s=$('#scoc-pref-scale');if(s)s.value=String(prefs.readingScale);
 const m=$('#scoc-pref-motion');if(m)m.checked=!!prefs.reducedMotion;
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
async function renderLatest(){
 const feed=$('#scoc-latest-feed');if(!feed)return;
 const status=$('#scoc-latest-status'),client=typeof supabaseClient!=='undefined'?supabaseClient:null,offline=window.SCOCOffline;
 let rows=[],errors=0;
 if(client&&navigator.onLine){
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
 $('#scoc-latest-refresh').onclick=()=>{if(!navigator.onLine){status.textContent='لا يوجد اتصال. نعرض النسخة المحفوظة.';return}renderLatest()};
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
 $('#scoc-support-refresh').onclick=renderSupport;
}
async function renderSupport(){
 const opportunitiesBox=$('#scoc-support-opportunities'),accountsBox=$('#scoc-support-accounts');if(!opportunitiesBox||!accountsBox)return;
 const status=$('#scoc-support-status'),country=$('#scoc-support-country')?.value||'SD',client=typeof supabaseClient!=='undefined'?supabaseClient:null,offline=window.SCOCOffline;
 let opportunities=[],accounts=[],campaigns=[];
 if(client&&navigator.onLine){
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
 const matches=x=>!x.country_code||x.country_code==='ALL'||x.country_code===country;
 const typeNames={volunteer:'التطوع والخدمة',marketing:'النشر والتسويق',publishing:'النشر والتحرير',translation:'الترجمة والمراجعة',prayer:'الصلاة والمساندة',technical:'الدعم التقني',education:'التعليم والإرشاد',logistics:'الدعم اللوجستي',financial:'الدعم المالي',other:'مساندة أخرى'};
 const list=opportunities.filter(matches);
 const camp=campaigns.filter(matches);
 opportunitiesBox.innerHTML=list.length?list.map(x=>'<article class="card"><span class="pill">'+(typeNames[x.support_type]||'مساندة')+'</span><h3 style="margin-top:10px">'+escapeText(x.title)+'</h3><p>'+escapeText(x.description||'')+'</p>'+(x.contact_instructions?'<p class="muted">'+escapeText(x.contact_instructions)+'</p>':'')+'</article>').join(''):'<div class="empty">لا توجد فرص مساندة منشورة لهذه المنطقة حالياً. يمكن للإدارة إضافة فرص تطوع أو ترجمة أو نشر أو مساندة أخرى.</div>';
 if(camp.length)opportunitiesBox.insertAdjacentHTML('afterbegin',camp.map(x=>'<article class="card feature"><span class="pill">مبادرة دعم</span><h3>'+escapeText(x.title)+'</h3><p>'+escapeText(x.purpose||x.details||'')+'</p></article>').join(''));
 const localAccounts=accounts.filter(matches);
 accountsBox.innerHTML=localAccounts.length?localAccounts.map(x=>'<article class="card"><span class="pill">'+escapeText(x.method_type||'bank')+' • '+escapeText(x.currency||'')+'</span><h3 style="margin-top:10px">'+escapeText(x.provider_name||x.bank_name||'وسيلة دعم')+'</h3><p><b>اسم الحساب:</b> '+escapeText(x.account_name||'')+'</p><p><b>رقم الحساب:</b> '+escapeText(x.account_number||'')+'</p>'+(x.branch?'<p><b>الفرع:</b> '+escapeText(x.branch)+'</p>':'')+(x.instructions?'<p>'+escapeText(x.instructions)+'</p>':'')+'</article>').join(''):'<div class="empty">لم تضف الإدارة وسائل دعم مالي موثقة لهذه المنطقة بعد. لن نعرض أرقام حسابات أو وسائل دفع غير معتمدة.</div>';
 status.textContent=navigator.onLine?'البيانات المعروضة من وسائل الدعم والفرص التي نشرتها الإدارة.':'وضع دون إنترنت — نعرض آخر البيانات المحفوظة على هذا الجهاز.';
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
 let rows=[];
 if(client&&navigator.onLine){
  try{
   const {data:userData}=await client.auth.getUser(),user=userData?.user;
   if(!user){box.innerHTML='<div class="card"><h3>الرسائل الشخصية تتطلب تسجيل الدخول</h3><p>يمكنك قراءة المستجدات العامة من قسم «كل الجديد» دون حساب.</p><button class="btn primary" id="scoc-message-login" type="button">دخول الأعضاء</button></div>';$('#scoc-message-login').onclick=()=>$('#ccs-login-open')?.click();return}
   const {data,error}=await client.from('ccs_notifications').select('id,title,body,read_at,created_at').eq('user_id',user.id).order('created_at',{ascending:false}).limit(100);
   if(error)throw error;rows=data||[];if(offline?.saveContent)await offline.saveContent('my-notifications',rows);
  }catch(e){rows=offline?.getContent?await offline.getContent('my-notifications')||[]:[];status.textContent='تعذر تحديث الرسائل؛ نعرض النسخة المحفوظة إن وجدت.'}
 }else if(offline?.getContent){rows=await offline.getContent('my-notifications')||[]}
 box.innerHTML=rows.length?rows.map(x=>'<article class="card"><div style="display:flex;justify-content:space-between;gap:10px"><h3>'+escapeText(x.title||'رسالة من الكنيسة')+'</h3><span class="pill">'+(x.read_at?'مقروءة':'جديدة')+'</span></div><p>'+escapeText(x.body||'')+'</p><small class="muted">'+(x.created_at?escapeText(new Date(x.created_at).toLocaleString()):'')+'</small>'+(x.read_at?'':'<button class="btn soft" type="button" data-message-read="'+escapeText(x.id)+'" style="margin-top:10px">تحديد كمقروءة</button>')+'</article>').join(''):'<div class="empty">لا توجد رسائل شخصية بعد. ستظهر هنا رسائل الكنيسة المرسلة إلى حسابك.</div>';
 box.querySelectorAll('[data-message-read]').forEach(b=>b.onclick=async()=>{
  const id=b.dataset.messageRead,found=rows.find(x=>String(x.id)===String(id));if(!found)return;
  found.read_at=new Date().toISOString();
  if(client&&navigator.onLine){try{const {error}=await client.from('ccs_notifications').update({read_at:found.read_at}).eq('id',id);if(error)throw error}catch(e){status.textContent='تم تحديث العرض محلياً؛ ستحتاج إلى الاتصال لمزامنة حالة القراءة.'}}
  if(offline?.saveContent)await offline.saveContent('my-notifications',rows);
  renderMessages();
 });
 if(!status.textContent)status.textContent=navigator.onLine?'تم تحميل الرسائل الخاصة بحسابك.':'وضع دون إنترنت — هذه آخر نسخة محفوظة من الرسائل.';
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
 #page-bible .bible-verse,#page-bible #publicBiblePassage{font-size:calc(1rem * var(--scoc-reading-scale,1));line-height:2.25}
 #page-settings select{margin-top:12px}
 @media(min-width:760px){#scoc-home-actions{left:auto;right:max(24px,calc((100vw - 1180px)/2));width:340px;bottom:26px}}
 `;document.head.appendChild(style);
 const box=document.createElement('div');box.id='scoc-home-actions';box.innerHTML='<button type="button" id="scoc-home-messages" aria-label="الرسائل">✉ الرسائل</button><button type="button" id="scoc-home-qr" aria-label="مسح رمز QR">▦ مسح QR</button>';
 document.body.appendChild(box);
 const input=document.createElement('input');input.type='file';input.accept='image/*';input.setAttribute('capture','environment');input.hidden=true;input.id='scoc-qr-image';document.body.appendChild(input);
 $('#scoc-home-messages').onclick=()=>{if(typeof window.showPage==='function')window.showPage('messages');renderMessages()};
 $('#scoc-home-qr').onclick=()=>input.click();
 input.onchange=async()=>{const file=input.files&&input.files[0];input.value='';if(!file)return;try{if(!('BarcodeDetector'in window))throw new Error('manual');const detector=new BarcodeDetector({formats:['qr_code']});const bitmap=await createImageBitmap(file);const codes=await detector.detect(bitmap);bitmap.close?.();const raw=codes[0]?.rawValue;if(!raw)throw new Error('لم يتم العثور على رمز QR في الصورة.');const u=new URL(raw);if(!['https:','http:'].includes(u.protocol))throw new Error('الرابط داخل الرمز غير آمن.');if(confirm('تم العثور على الرابط:\n'+u.href+'\nهل تريد فتحه؟'))location.href=u.href}catch(e){const raw=prompt(e.message==='manual'?'هذا الجهاز لا يدعم قراءة QR من الصور هنا. أدخل الرابط يدوياً:':e.message+'\nيمكنك إدخال الرابط يدوياً:');if(raw){try{const u=new URL(raw);if(['https:','http:'].includes(u.protocol))location.href=u.href;else alert('يسمح فقط بروابط HTTP أو HTTPS.')}catch(_){alert('الرابط غير صالح.')}}}};
}
function syncHomeActions(){
 const onHome=!!$('#page-home.active');const box=$('#scoc-home-actions');if(box)box.classList.toggle('visible',onHome);
 const cloud=$('#ccs-open');if(cloud)cloud.hidden=true;
 const offline=$('#scocOfflineLauncher');if(offline)offline.hidden=true;
}
function installBack(){
 window.__scocHandleAndroidBack=function(){
  const cloud=$('#ccs-cloud.open');if(cloud){cloud.classList.remove('open');return true}
  const popup=$('.ccs-popup.show');if(popup){popup.classList.remove('show');return true}
  const modal=$('.modal-backdrop.show');if(modal){modal.classList.remove('show');return true}
  const menu=$('#mobileMenu');if(menu&&!menu.classList.contains('hidden')){menu.classList.add('hidden');return true}
  const active=$('.page.active');if(active&&active.id!=='page-home'){if(window.history.state?.scocPage||location.hash){history.back()}else if(typeof window.showPage==='function'){window.showPage('home')}return true}
  return false;
 };
 window.addEventListener('scoc:android-back',()=>{if(!window.__scocHandleAndroidBack())window.dispatchEvent(new Event('scoc:android-back-unhandled'))});
}
function boot(){
 ensureSettings();ensureLatestPage();ensureSupportPage();ensureMessagesPage();ensureHomeActions();apply();renderSettings();installBack();
 const oldShow=window.showPage;
 if(typeof oldShow==='function'&&!window.__scocUpgradePageWrapped){window.showPage=function(name){oldShow(name);if(name==='latest')renderLatest();if(name==='support')renderSupport();if(name==='messages')renderMessages()};window.__scocUpgradePageWrapped=true}
 const observer=new MutationObserver(syncHomeActions);observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['class','hidden']});syncHomeActions();
 window.addEventListener('scoc:language-change',()=>{prefs.language=document.documentElement.lang==='en'?'en':'ar';localStorage.setItem(KEY,JSON.stringify(prefs));renderSettings()});
 window.addEventListener('scoc:page-change',syncHomeActions);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
if(window.matchMedia){const media=window.matchMedia('(prefers-color-scheme: dark)');media.addEventListener?.('change',()=>{if(prefs.theme==='system')apply()})}
 const oldToggle=window.toggleTheme;
 window.toggleTheme=function(){prefs.theme=prefs.theme==='dark'?'light':'dark';save()};
 window.SCOCAppSettings={get:()=>({...prefs}),apply,open:()=>{if(typeof window.showPage==='function')window.showPage('settings')}};window.SCOCAppUpgrade={renderLatest,renderSupport,renderMessages};
})();