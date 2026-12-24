/* SCOC Bahri: clear mobile home, music library, in-app back navigation */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const tiles=[
 ['bible','📖','الكتاب المقدس','قراءة وبحث دون إنترنت'],
 ['hymns','🎵','الترانيم والموسيقى','استماع ومكتبة صوتية'],
 ['prayer','🙏','الصلاة','طلبات وتذكيرات'],
 ['community','👥','المجتمع','مشاركة وتواصل'],
 ['service','🤝','الخدمة','الفرق وفرص التطوع'],
 ['events','📅','الاجتماعات والأنشطة','المواعيد والإعلانات'],
 ['sermons','🎧','العظات والدروس','استمع وتعلّم'],
 ['games','🎮','الألعاب العائلية','مسابقات وذاكرة وتحديات'],
 ['offline','☁️','دون إنترنت','التنزيلات والملاحظات']
];
function makeDashboard(){
 const hero=$('#page-home .hero .hero-grid'); if(!hero||$('.scoc-dashboard'))return;
 const root=document.createElement('div');root.className='scoc-dashboard';
 root.innerHTML='<div class="scoc-welcome"><small>كنيسة المسيح السودانية • محلية بحري</small><h1>أهلاً بك في عائلة SCOC Bahri</h1><p>كل ما تحتاجه للنمو الروحي والتواصل والخدمة، في مكان واحد.</p></div><div class="scoc-home-grid">'+tiles.map((t,i)=>'<button type="button" class="scoc-home-tile '+(i===1?'scoc-tile-feature':'')+'" data-scoc-go="'+t[0]+'"><span class="tile-icon">'+t[1]+'</span><b>'+t[2]+'</b><small>'+t[3]+'</small></button>').join('')+'</div><div class="scoc-home-section-title">الوصول السريع</div><div class="scoc-home-shortcuts"><button class="scoc-shortcut" data-scoc-go="leader-channel"><span>📣</span>قائد اليوم</button><button class="scoc-shortcut" data-scoc-go="bulletins"><span>📰</span>النشرة</button><button class="scoc-shortcut" data-scoc-go="admin"><span>⚙️</span>الإدارة</button></div>';
 hero.replaceWith(root);
 root.addEventListener('click',e=>{const b=e.target.closest('[data-scoc-go]');if(!b)return;go(b.dataset.scocGo)});
}
function addHymnsPage(){
 if($('#page-hymns'))return;
 const main=$('main');if(!main)return;
 const page=document.createElement('section');page.className='page';page.id='page-hymns';
 page.innerHTML='<div class="container"><div class="page-title"><h1>الترانيم والموسيقى</h1><p>مكتبة الترانيم والتسابيح الصوتية الخاصة بالكنيسة.</p></div><div class="card" style="margin-bottom:14px"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><input id="scoc-hymn-search" class="search" placeholder="ابحث باسم الترنيمة أو المؤلف"><button class="btn soft" id="scoc-hymn-refresh" type="button">تحديث ↻</button></div><div id="scoc-hymn-list"><p class="empty">جارٍ تحميل مكتبة الترانيم...</p></div></div><p class="muted" id="scoc-hymn-status" aria-live="polite"></p></div>';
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
 if(!client){box.innerHTML='<p class="empty">تعذر الاتصال بالمكتبة حالياً. تحقق من اتصال الإنترنت ثم أعد المحاولة.</p>';return}
 box.innerHTML='<p class="empty">جارٍ تحميل الترانيم...</p>';
 try{
  const {data,error}=await client.from('ccs_hymns').select('id,title,author_name,audio_url,video_url,lyrics,category').eq('status','published').order('created_at',{ascending:false}).limit(150);
  if(error)throw error;
  const rows=data||[];window.__scocHymns=rows;
  const draw=()=>{const q=($('#scoc-hymn-search')?.value||'').trim().toLowerCase();const list=rows.filter(x=>((x.title||'')+' '+(x.author_name||'')+' '+(x.category||'')).toLowerCase().includes(q));
   box.innerHTML=list.length?list.map((x,i)=>'<article class="scoc-hymn-row"><div style="display:flex;align-items:center;gap:10px"><span style="font-size:24px">🎵</span><div style="flex:1;min-width:0"><b>'+esc(x.title||'ترنيمة')+'</b><div class="muted" style="font-size:11px">'+esc(x.author_name||x.category||'SCOC Bahri')+'</div></div>'+(x.audio_url?'<button type="button" data-hymn-play="'+i+'">▶ تشغيل</button>':'<span class="pill">لا يوجد تسجيل</span>')+'</div>'+(x.audio_url?'<audio controls preload="none" playsinline style="width:100%;margin-top:10px" data-hymn-audio="'+i+'" src="'+safeUrl(x.audio_url)+'"></audio>':'')+(x.lyrics?'<details style="margin-top:9px"><summary>كلمات الترنيمة</summary><p style="white-space:pre-wrap;line-height:2">'+esc(x.lyrics)+'</p></details>':'')+(x.video_url?'<p><a href="'+safeUrl(x.video_url)+'" target="_blank" rel="noopener">مشاهدة الفيديو ↗</a></p>':'')+'</article>').join(''):'<p class="empty">لا توجد ترانيم منشورة تطابق بحثك.</p>';
   $$('[data-hymn-play]',box).forEach(b=>b.onclick=()=>{const a=$('[data-hymn-audio="'+b.dataset.hymnPlay+'"]',box);if(!a)return;$$('audio',box).forEach(other=>{if(other!==a)other.pause()});attachAudio(a,rows[Number(b.dataset.hymnPlay)]?.title);a.play().catch(()=>{$('#scoc-hymn-status').textContent='اضغط تشغيل داخل مشغل الصوت واسمح بتشغيل الوسائط.'})});
   $$('audio',box).forEach(a=>a.addEventListener('play',()=>attachAudio(a,rows[Number(a.dataset.hymnAudio)]?.title),{once:true}));
  };draw();$('#scoc-hymn-search').oninput=draw;
 }catch(e){box.innerHTML='<p class="empty">تعذر تحميل الترانيم: '+esc(e.message||'خطأ غير معروف')+'</p>'}
}
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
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
 if(name==='hymns')renderHymns();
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
function boot(){
 makeDashboard();addHymnsPage();ensurePlayer();improveBottomNav();installNavigation();
 const refresh=$('#scoc-hymn-refresh');if(refresh)refresh.onclick=renderHymns;
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){const modal=$('.modal-backdrop.show');if(modal)modal.classList.remove('show')}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
window.SCOCBahriUI={go,renderHymns};
})();