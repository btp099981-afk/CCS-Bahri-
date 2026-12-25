/* SCOC Bahri: clear mobile home, music library, in-app back navigation */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const tiles=[
 ['latest','📰','كل الجديد','أخبار ورسائل وترانيم ومسرحيات'],
 ['support','🤝','الدعم والمشاركة','مساندة حسب المنطقة والاحتياج'],
 ['bible','📖','الكتاب المقدس','قراءة وبحث دون إنترنت'],
 ['hymns','🎵','المكتبة الصوتية','مساحة لإضافة الترانيم والتسجيلات من الإدارة'],
 ['prayer','🙏','الصلاة','طلبات وتذكيرات'],
 ['visual-library','🗺️','المكتبة البصرية','خرائط وإنفوجرافيك ودراسات كتابية'],
 ['service','🤝','الخدمة','الفرق وفرص التطوع'],
 ['events','📅','الاجتماعات والأنشطة','المواعيد والإعلانات'],
 ['sermons','🎬','مكتبة الفيديو والدروس','مواد مرئية وتعليمية تنشرها الإدارة'],
 ['games','🎮','الألعاب العائلية','مسابقات وذاكرة وتحديات'],
 ['offline','☁️','دون إنترنت','التنزيلات والملاحظات']
];
function makeDashboard(){
 const hero=$('#page-home .hero .hero-grid');
 const minimal=$('#page-home .scoc-home-minimal');
 if((!hero&&!minimal)||$('.scoc-dashboard'))return;
 const root=document.createElement('div');root.className='scoc-dashboard';
 root.innerHTML='<div class="scoc-welcome"><small>كنيسة المسيح السودانية • محلية بحري</small><h1>أهلاً بك في عائلة SCOC Bahri</h1><p>كل ما تحتاجه للنمو الروحي والتواصل والخدمة، في مكان واحد.</p></div><div class="scoc-home-grid">'+tiles.map((t,i)=>'<button type="button" class="scoc-home-tile '+(i===1?'scoc-tile-feature':'')+'" data-scoc-go="'+t[0]+'"><span class="tile-icon">'+t[1]+'</span><b>'+t[2]+'</b><small>'+t[3]+'</small></button>').join('')+'</div><div class="scoc-home-section-title">الوصول السريع</div><div class="scoc-home-shortcuts"><button class="scoc-shortcut" data-scoc-go="leader-channel"><span>📣</span>قائد اليوم</button><button class="scoc-shortcut" data-scoc-go="bulletins"><span>📰</span>النشرة</button><button class="scoc-shortcut" data-scoc-go="admin"><span>⚙️</span>الإدارة</button></div>';
 if(hero)hero.replaceWith(root);else minimal.insertAdjacentElement('afterend',root);
 root.addEventListener('click',e=>{const b=e.target.closest('[data-scoc-go]');if(!b)return;go(b.dataset.scocGo)});
}
function addHymnsPage(){
 if($('#page-hymns'))return;
 const main=$('main');if(!main)return;
 const page=document.createElement('section');page.className='page';page.id='page-hymns';
 page.innerHTML='<div class="container"><div class="page-title"><h1>الترانيم والموسيقى</h1><p>مكتبة الترانيم والتسابيح الصوتية الخاصة بالكنيسة.</p></div><div class="card" style="margin-bottom:14px"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><input id="scoc-hymn-search" class="search" placeholder="ابحث باسم الترنيمة أو المؤلف"><button class="btn soft" id="scoc-hymn-refresh" type="button">تحديث ↻</button></div><div id="scoc-hymn-list"><p class="empty">جارٍ تحميل مكتبة الترانيم...</p></div></div><div class="card" style="margin-top:14px"><h3>إضافة ترنيمة من الهاتف</h3><p class="muted">الملف يُحفظ على هذا الجهاز فقط، ويظل غير منشور حتى تراجعه الإدارة وتعتمده.</p><form id="scoc-hymn-import"><input id="scoc-hymn-file" type="file" accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg,.opus" required><input id="scoc-hymn-local-title" class="search" maxlength="160" placeholder="اسم الترنيمة (اختياري)"><label style="display:flex;gap:8px;align-items:center;font-size:12px"><input id="scoc-hymn-confirm" type="checkbox" required> أؤكد أن الملف ترنيمة كنسية أو تسجيل عبادة، وليس أغنية عادية.</label><button class="btn primary" type="submit">حفظ على هذا الجهاز</button></form><p class="muted">التأكيد لا يغني عن مراجعة الإدارة قبل النشر العام.</p></div><p class="muted" id="scoc-hymn-status" aria-live="polite"></p></div>';
 const admin=$('#page-admin');if(admin)main.insertBefore(page,admin);else main.appendChild(page);
 const nav=$('#desktopNav');if(nav&&!$('[data-page="hymns"]',nav)){const b=document.createElement('button');b.dataset.page='hymns';b.textContent='الترانيم';b.onclick=()=>go('hymns');nav.insertBefore(b,nav.children[3]||null)}
 const mobile=$('.mobile-nav');if(mobile){const b=mobile.querySelector('[data-page="sermons"]');if(b){b.dataset.page='hymns';b.innerHTML='<span>🎵</span>الترانيم';b.onclick=()=>go('hymns');} }
}
let activeAudio=null, activeTitle='';
function ensurePlayer(){
 if($('#scoc-player'))return;
 const p=document.createElement('div');p.className='scoc-player';p.id='scoc-player';
 p.innerHTML='<button type="button" id="scoc-player-toggle" aria-label="تشغيل أو إيقاف">▶</button><div class="scoc-player-meta"><b id="scoc-player-title">SCOC Bahri</b><small>مشغل الترانيم</small></div><button type="button" id="scoc-player-close" aria-label="إغلاق المشغل">×</button>';
 document.body.appendChild(p);
 $('#scoc-player-toggle').onclick=()=>{if(!activeAudio)return;if(activeAudio.paused)activeAudio.play().catch(()=>{});else activeAudio.pause()};
 $('#scoc-player-close').onclick=()=>{if(activeAudio){activeAudio.pause();activeAudio.currentTime=0}p.classList.remove('visible');activeAudio=null};
}
function attachAudio(audio,title){
 ensurePlayer();activeAudio=audio;activeTitle=title||'ترنيمة';$('#scoc-player-title').textContent=activeTitle;$('#scoc-player').classList.add('visible');
 audio.addEventListener('play',()=>{$('#scoc-player-toggle').textContent='Ⅱ';$('#scoc-player').classList.add('visible')});
 audio.addEventListener('pause',()=>$('#scoc-player-toggle').textContent='▶');
 audio.addEventListener('ended',()=>{$('#scoc-player-toggle').textContent='▶'});
 if('mediaSession' in navigator){try{navigator.mediaSession.metadata=new MediaMetadata({title:activeTitle,artist:'SCOC Bahri',album:'الترانيم والموسيقى'});navigator.mediaSession.setActionHandler('play',()=>audio.play());navigator.mediaSession.setActionHandler('pause',()=>audio.pause())}catch(e){}}
}
async function renderHymns(){
 const box=$('#scoc-hymn-list');if(!box)return;
 const client=typeof supabaseClient!=='undefined'?supabaseClient:null;
 const offline=window.SCOCOffline;
 box.innerHTML='<p class="empty">جارٍ تحميل الترانيم...</p>';
 let remoteRows=[];
 if(client&&navigator.onLine){
  try{
   const {data,error}=await client.from('ccs_hymns').select('id,title,author_name,audio_url,video_url,lyrics,category').eq('status','published').order('created_at',{ascending:false}).limit(150);
   if(error)throw error;
   remoteRows=data||[];
   if(offline?.saveContent)await offline.saveContent('hymns',remoteRows);
  }catch(e){
   if(offline?.getContent)remoteRows=await offline.getContent('hymns')||[];
   $('#scoc-hymn-status').textContent='تعذر تحديث المكتبة الآن؛ نعرض آخر نسخة محفوظة إن وجدت.';
  }
 }else if(offline?.getContent){remoteRows=await offline.getContent('hymns')||[]}
 let localRows=[],savedRows=[];
 try{if(offline?.listLocalHymns)localRows=await offline.listLocalHymns();if(offline?.listHymnDownloads)savedRows=await offline.listHymnDownloads()}catch(e){}
 const cloudSaved=savedRows.filter(x=>x.source==='cloud').map(x=>({...x,title:x.label,audio_url:x.originalUrl||x.url,_local:false,_downloaded:true}));
 const savedUrls=new Set(cloudSaved.map(x=>x.audio_url));
 const rows=[...remoteRows.filter(x=>!savedUrls.has(x.audio_url)).map(x=>({...x,_local:false})),...cloudSaved,...localRows.map(x=>({...x,_local:true}))];
 window.__scocHymns=rows;
 const localUrls=[];let shown=[];
 const draw=()=>{
  localUrls.splice(0).forEach(u=>URL.revokeObjectURL(u));
  const q=($('#scoc-hymn-search')?.value||'').trim().toLowerCase();
  const list=rows.filter(x=>((x.title||x.label||'')+' '+(x.author_name||'')+' '+(x.category||'')).toLowerCase().includes(q));shown=list;
  box.innerHTML=list.length?list.map((x,i)=>{
   const title=esc(x.title||x.label||'ترنيمة');
   const src=(x._local||x._downloaded)?URL.createObjectURL(x.blob):safeUrl(x.audio_url||'');
   if(x._local||x._downloaded)localUrls.push(src);
   return '<article class="scoc-hymn-row"><div style="display:flex;align-items:center;gap:10px"><span style="font-size:24px">🎵</span><div style="flex:1;min-width:0"><b>'+title+'</b><div class="muted" style="font-size:11px">'+esc(x._local?'ملف من الهاتف • خاص بهذا الجهاز':x.author_name||x.category||'SCOC Bahri')+'</div></div>'+(x.audio_url||x._local||x._downloaded?'<button type="button" data-hymn-play="'+i+'">▶ تشغيل</button>':'<span class="pill">لا يوجد تسجيل</span>')+'</div>'+(x.audio_url||x._local||x._downloaded?'<audio controls preload="none" playsinline style="width:100%;margin-top:10px" data-hymn-audio="'+i+'" src="'+esc(src)+'"></audio>':'')+(x._local?'<small class="pill" style="display:inline-block;margin-top:8px">محفوظ محلياً • لم يعتمد للنشر</small>':x._downloaded?'<small class="pill" style="display:inline-block;margin-top:8px">محفوظ للاستماع دون إنترنت</small>':'')+(x.lyrics?'<details style="margin-top:9px"><summary>كلمات الترنيمة</summary><p style="white-space:pre-wrap;line-height:2">'+esc(x.lyrics)+'</p></details>':'')+(x.video_url?'<p><a href="'+safeUrl(x.video_url)+'" target="_blank" rel="noopener">مشاهدة الفيديو ↗</a></p>':'')+((x._local||x._downloaded)?'<button type="button" data-hymn-delete="'+esc(x.id)+'" class="soft" style="margin-top:8px">حذف من هذا الجهاز</button>':x.audio_url?'<button type="button" data-hymn-download="'+i+'" class="soft" style="margin-top:8px">تنزيل للاستماع دون إنترنت</button>':'')+'</article>';
  }).join(''):'<p class="empty">لا توجد ترانيم محفوظة أو منشورة تطابق بحثك.</p>';
  $$('[data-hymn-play]',box).forEach(b=>b.onclick=()=>{const a=$('[data-hymn-audio="'+b.dataset.hymnPlay+'"]',box);if(!a)return;$$('audio',box).forEach(other=>{if(other!==a)other.pause()});attachAudio(a,shown[Number(b.dataset.hymnPlay)]?.title||shown[Number(b.dataset.hymnPlay)]?.label);a.play().catch(()=>{$('#scoc-hymn-status').textContent='تعذر تشغيل هذا الملف على الجهاز.'})});
  $$('[data-hymn-delete]',box).forEach(b=>b.onclick=async()=>{if(!offline?.removeDownload)return;await offline.removeDownload(b.dataset.hymnDelete);await renderHymns()});
  $$('[data-hymn-download]',box).forEach(b=>b.onclick=async()=>{const x=shown[Number(b.dataset.hymnDownload)],status=$('#scoc-hymn-status');if(!navigator.onLine){status.textContent='اتصل بالإنترنت لتنزيل الترنيمة.';return}if(!offline?.downloadHymn)return;const button=b;button.disabled=true;status.textContent='جارٍ تنزيل الترنيمة...';try{await offline.downloadHymn(x.audio_url,x.title||'ترنيمة');status.textContent='تم حفظ الترنيمة للاستماع دون إنترنت.';await renderHymns()}catch(e){status.textContent='تعذر التنزيل: '+(e.message||e);button.disabled=false}});
  $$('audio',box).forEach(a=>a.addEventListener('play',()=>attachAudio(a,shown[Number(a.dataset.hymnAudio)]?.title||shown[Number(a.dataset.hymnAudio)]?.label),{once:true}));
 };
 draw();
 $('#scoc-hymn-search').oninput=draw;
 const form=$('#scoc-hymn-import');
 if(form&&!form.dataset.bound){
  form.dataset.bound='1';
  form.onsubmit=async e=>{
   e.preventDefault();
   const file=$('#scoc-hymn-file').files?.[0],title=$('#scoc-hymn-local-title').value.trim();
   const status=$('#scoc-hymn-status'),button=form.querySelector('button[type="submit"]');
   if(!file||!$('#scoc-hymn-confirm').checked){status.textContent='اختر ملفاً وأكد أنه ترنيمة قبل الحفظ.';return}
   if(!offline?.importAudioFile){status.textContent='ميزة التخزين المحلي غير متاحة.';return}
   button.disabled=true;status.textContent='جارٍ فحص الملف وحفظه على الجهاز...';
   try{const item=await offline.importAudioFile(file,title);status.textContent='حُفظت الترنيمة محلياً باسم '+item.label+'. لم تُرفع إلى الخادم ولن تظهر للآخرين قبل اعتماد الإدارة.';form.reset();await renderHymns()}
   catch(err){status.textContent=err.message||'تعذر حفظ الملف.'}
   finally{button.disabled=false}
  };
 }
}function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function safeUrl(v){try{const u=new URL(v,location.href);return ['https:','http:'].includes(u.protocol)?u.href:'#'}catch(e){return '#'}}
let originalShow=null, current='home', changing=false;
function go(name,historyPush=true){
 if(name==='games'){if(typeof window.openCCSGames==='function')window.openCCSGames();return}
 if(name==='offline'){const b=$('#scocOfflineLauncher');if(b){b.click();return}}
 if(name==='leader-channel'||name==='bulletins'){if(typeof load==='function'){load(name);return}}
 if(typeof originalShow==='function')originalShow(name);
 current=name;
 if(historyPush&&!changing){history.pushState({scocPage:name},'', '#'+name)}
 const nav=$('.mobile-nav');if(nav)$('[data-scoc-bottom]',nav).forEach(b=>b.classList.toggle('active',b.dataset.scocBottom===name));
 if(name==='hymns')renderHymns();if(name==='latest'&&window.SCOCAppUpgrade?.renderLatest)window.SCOCAppUpgrade.renderLatest();if(name==='support'&&window.SCOCAppUpgrade?.renderSupport)window.SCOCAppUpgrade.renderSupport();if(name==='bible'&&window.SCOCAppUpgrade?.refreshBibleEditorTools)window.SCOCAppUpgrade.refreshBibleEditorTools();
}
function installNavigation(){
 if(typeof window.showPage==='function'&&!window.__scocNavWrapped){
  originalShow=window.showPage;
  window.showPage=function(name){go(name,true)};
  window.__scocNavWrapped=true;
  const initial=location.hash.replace('#','');if(initial&&($('#page-'+initial)))go(initial,false);else history.replaceState({scocPage:'home'},'','#home');
  window.addEventListener('popstate',e=>{const modal=$('.modal-backdrop.show');if(modal){modal.classList.remove('show');history.pushState({scocPage:current},'', '#'+current);return}const name=e.state?.scocPage||location.hash.replace('#','')||'home';changing=true;go(name,false);changing=false});
 }
}
function improveBottomNav(){
 const nav=$('.mobile-nav');if(!nav)return;
 const items=[['home','⌂','الرئيسية'],['bible','📖','الكتاب'],['hymns','🎵','الترانيم'],['community','👥','المجتمع'],['more','☰','المزيد']];
 nav.innerHTML=items.map(x=>'<button type="button" data-scoc-bottom="'+x[0]+'"><span>'+x[1]+'</span>'+x[2]+'</button>').join('');
 nav.addEventListener('click',e=>{const b=e.target.closest('[data-scoc-bottom]');if(!b)return;const k=b.dataset.scocBottom;if(k==='more'){$('#mobileMenu')?.classList.toggle('hidden');return}go(k)});
}
window.__scocHandleSystemBack=function(){
 const modal=$('.modal-backdrop.show');
 if(modal){modal.classList.remove('show');return true;}
 const menu=$('#mobileMenu');
 if(menu&&!menu.classList.contains('hidden')){menu.classList.add('hidden');return true;}
 return false;
};
function boot(){
 makeDashboard();addHymnsPage();ensurePlayer();improveBottomNav();installNavigation();
 const refresh=$('#scoc-hymn-refresh');if(refresh)refresh.onclick=renderHymns;
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){const modal=$('.modal-backdrop.show');if(modal)modal.classList.remove('show')}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
window.SCOCBahriUI={go,renderHymns};
})();