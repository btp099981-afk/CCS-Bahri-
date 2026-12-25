/* SCOC Bahri — offline visual library, Bible studies and reading guides. */
(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let data=null,active='visuals';
function page(){
 if($('#page-visual-library'))return $('#page-visual-library');
 const main=$('main');if(!main)return null;
 const el=document.createElement('section');el.className='page';el.id='page-visual-library';
 el.innerHTML='<div class="container"><div class="page-title"><h1>المكتبة البصرية والدراسات</h1><p>خرائط وإنفوجرافيك ودراسات كتابية وقراءات تعليمية تعمل دون اتصال.</p></div><div class="toolbar"><input class="search" id="scoc-learning-search" placeholder="ابحث في الخرائط والدراسات والقراءات"><button class="btn soft" data-learning-tab="visuals">الخرائط والإنفوجرافيك</button><button class="btn soft" data-learning-tab="studies">الدراسات والتأملات</button><button class="btn soft" data-learning-tab="readings">القراءات التعليمية</button></div><div id="scoc-learning-list" class="grid grid-3"><p>جارٍ تجهيز المكتبة...</p></div><p id="scoc-learning-status" class="muted" aria-live="polite"></p></div><div id="scoc-learning-modal" class="scoc-learning-modal" hidden><div class="scoc-learning-dialog" role="dialog" aria-modal="true"><button class="btn soft" id="scoc-learning-close">إغلاق ✕</button><div id="scoc-learning-detail"></div></div></div>';
 main.appendChild(el);
 const style=document.createElement('style');style.textContent='#scoc-learning-list .card img{width:100%;height:190px;object-fit:contain;background:#edf1f8;border-radius:14px;margin-bottom:12px}#scoc-learning-list .card{cursor:pointer}#scoc-learning-list .card button{margin-top:14px}.scoc-learning-modal{position:fixed;inset:0;z-index:9999;background:#071426d9;display:grid;place-items:center;padding:16px}.scoc-learning-modal[hidden]{display:none}.scoc-learning-dialog{width:min(900px,100%);max-height:92vh;overflow:auto;background:var(--surface,#fff);color:var(--text,#17233c);border-radius:22px;padding:22px;box-shadow:0 24px 80px #0006}.scoc-learning-dialog img{width:100%;max-height:65vh;object-fit:contain;background:#edf1f8;border-radius:14px}.scoc-learning-dialog p{white-space:pre-line;line-height:2}';
 document.head.appendChild(style);
 el.querySelectorAll('[data-learning-tab]').forEach(b=>b.addEventListener('click',()=>{active=b.dataset.learningTab;render()}));
 $('#scoc-learning-search',el).addEventListener('input',render);
 $('#scoc-learning-close',el).onclick=()=>$('#scoc-learning-modal',el).hidden=true;
 $('#scoc-learning-list',el).addEventListener('click',e=>{const b=e.target.closest('[data-learning-id]');if(b)open(b.dataset.learningId)});
 return el;
}
function all(){return data?.[active]||[]}
function render(){
 const host=$('#scoc-learning-list');if(!host||!data)return;
 const q=($('#scoc-learning-search')?.value||'').trim().toLowerCase();
 const rows=all().filter(x=>(x.title+' '+x.summary+' '+(x.reference||'')).toLowerCase().includes(q));
 host.innerHTML=rows.length?rows.map(x=>'<article class="card" data-learning-id="'+esc(x.id)+'">'+(x.file?'<img loading="lazy" src="./content/'+esc(x.file)+'" alt="'+esc(x.title)+'">':'<div class="card-icon">'+(active==='studies'?'📖':'📝')+'</div>')+'<h3>'+esc(x.title)+'</h3><p>'+esc(x.summary)+'</p><div class="meta"><span>'+esc(x.reference||'مورد تعليمي')+'</span></div><button class="btn soft" type="button" data-learning-id="'+esc(x.id)+'">فتح المورد</button></article>').join(''):'<div class="card"><p>لا توجد نتائج مطابقة.</p></div>';
}
function open(id){
 const item=all().find(x=>x.id===id);if(!item)return;
 const host=$('#scoc-learning-detail');
 host.innerHTML='<h2>'+esc(item.title)+'</h2><p>'+esc(item.summary||'')+'</p>'+(item.file?'<img src="./content/'+esc(item.file)+'" alt="'+esc(item.title)+'">':'<p>'+esc(item.body||'')+'</p>')+(item.reference?'<p><b>المرجع الكتابي:</b> '+esc(item.reference)+'</p>':'');
 $('#scoc-learning-modal').hidden=false;
}
async function load(){
 try{
  const response=await fetch('./content/learning-library-ar.json');
  if(!response.ok)throw new Error('تعذر تحميل فهرس المكتبة');
  data=await response.json();
  try{localStorage.setItem('scoc-learning-library-cache',JSON.stringify(data))}catch(_){}
 }catch(e){
  try{data=JSON.parse(localStorage.getItem('scoc-learning-library-cache')||'null')}catch(_){}
 }
 if(!data){const status=$('#scoc-learning-status');if(status)status.textContent='المكتبة غير متاحة حالياً؛ اتصل بالإنترنت مرة واحدة لتخزين مواردها.';return}
 render();
}
function navigate(){
 const el=page();if(!el)return;
 const nav=$('#desktopNav');
 if(nav&&!nav.querySelector('[data-page="visual-library"]')){const b=document.createElement('button');b.type='button';b.dataset.page='visual-library';b.textContent='المكتبة البصرية';b.addEventListener('click',()=>window.showPage?.('visual-library'));nav.appendChild(b)}
 const mobile=$('.mobile-nav');
 if(mobile&&!mobile.querySelector('[data-page="visual-library"]')){const b=document.createElement('button');b.type='button';b.dataset.page='visual-library';b.innerHTML='<span>🗺️</span>المكتبة';b.addEventListener('click',()=>window.showPage?.('visual-library'));mobile.appendChild(b)}
 el.addEventListener('scoc:page-open',load);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',navigate,{once:true});else navigate();
window.addEventListener('scoc:open-visual-library',()=>{window.showPage?.('visual-library');load()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-scoc-go="visual-library"]');if(b){window.showPage?.('visual-library');load()}});
const original=window.showPage;
if(typeof original==='function'&&!original.__scocLearningWrapped){const wrapped=function(name){const result=original.apply(this,arguments);if(name==='visual-library')load();return result};wrapped.__scocLearningWrapped=true;window.showPage=wrapped}
})();