(function(){'use strict';
const $=s=>document.querySelector(s),get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(_){return d}},set=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const el=(t,p,h)=>{const e=document.createElement(t);Object.assign(e,p);if(h!=null)e.innerHTML=h;return e};
const range=(b,n)=>Array.from({length:n},(_,i)=>[b,i+1]);
const nt=[28,16,24,21,28,16,16,13,6,6,4,4,5,3,6,4,3,1,13,5,5,3,5,1,1,1,22].flatMap((n,i)=>range(40+i,n));
const PLANS={john:['إنجيل يوحنا','21 يوماً',21,range(43,21)],prov:['سفر الأمثال','31 يوماً',31,range(20,31)],nt:['العهد الجديد','90 يوماً',90,nt]};
const day=(p,d)=>{const [, ,n,c]=PLANS[p];return c.slice(Math.floor(d*c.length/n),Math.floor((d+1)*c.length/n))};
const main=$('main');
function page(id,title){const s=el('section',{className:'page',id:'page-'+id},'<div class="container"><div class="page-title"><h1>'+title+'</h1></div><div class="f-body"></div></div>');main.appendChild(s);return s.querySelector('.f-body')}
const planBox=page('plan','خطة القراءة'),noteBox=page('notes','تظليلاتي وملاحظاتي');
async function openChapter(b,c){
 window.showPage('bible');
 for(let i=0;i<60&&!$('#publicBiblePassage .bible-verse');i++)await new Promise(r=>setTimeout(r,200));
 const bs=$('#publicBibleBook'),cs=$('#publicBibleChapter');if(!bs.onchange||!bs.options[b-1])return;
 bs.selectedIndex=b-1;bs.onchange();cs.value=String(c);cs.onchange();
}
fetch('./bible-data/catalog.json').then(r=>r.json()).then(c=>{const all=c.books.flatMap(b=>range(b.id,b.chapter_count));
PLANS.d30=['العهد الجديد','30 يوماً',30,nt];PLANS.year=['الكتاب المقدس كاملاً','سنة',365,all];drawPlan()}).catch(()=>{});
function drawPlan(){
 const books=$('#publicBibleBook'),done=get('scoc_plan',{});planBox.innerHTML='';
 for(const [id,[name,len,n]] of Object.entries(PLANS)){
  const d=done[id]||0,card=el('div',{className:'card f-card'},'<h3>'+name+' · '+len+'</h3><progress max="'+n+'" value="'+d+'"></progress><p>'+(d<n?'اليوم '+(d+1)+' من '+n:'أتممت الخطة 🎉')+'</p>');
  if(d<n)for(const [b,c] of day(id,d)){const name2=books?.options[b-1]?.textContent.split(' (')[0]||(id==='john'?'يوحنا':id==='prov'?'الأمثال':'سفر '+b);const x=el('button',{type:'button',className:'btn soft'},'📖 '+name2+' '+c);x.onclick=()=>openChapter(b,c);card.appendChild(x)}
  const ok=el('button',{type:'button',className:'btn primary'},d<n?'✓ أنهيت قراءة اليوم':'ابدأ من جديد');
  ok.onclick=()=>{done[id]=d<n?d+1:0;set('scoc_plan',done);drawPlan()};card.appendChild(ok);planBox.appendChild(card);
 }
}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function drawNotes(){
 const m=get('scoc_marks',{}),keys=Object.keys(m);
 noteBox.innerHTML=keys.length?'':'<p class="empty">ظلّل آية أو أضف ملاحظة من صفحة الكتاب المقدس.</p>';
 for(const k of keys){const v=m[k],c=el('div',{className:'card f-card',style:'border-inline-start:6px solid '+(v.color||'transparent')},'<b>'+esc(v.ref)+'</b><p>'+esc(v.text)+'</p>'+(v.note?'<p>📝 '+esc(v.note)+'</p>':''));
  const x=el('button',{type:'button',className:'btn soft'},'حذف');x.onclick=()=>{delete m[k];set('scoc_marks',m);drawNotes()};c.appendChild(x);noteBox.appendChild(c)}
 if(keys.length){const x=el('button',{type:'button',className:'btn primary'},'نسخة احتياطية (مشاركة)');x.onclick=()=>share({title:'ملاحظاتي',text:keys.map(k=>m[k].ref+'\n'+m[k].text+(m[k].note?'\n📝 '+m[k].note:'')).join('\n\n')});noteBox.appendChild(x)}
}
async function share(d){const s=window.Capacitor?.Plugins?.Share;try{if(s)await s.share(d);else if(navigator.share)await navigator.share(d);else await navigator.clipboard.writeText(d.text)}catch(_){}}
async function image(text,ref){
 const c=el('canvas',{width:1080,height:1080}),g=c.getContext('2d'),bg=g.createLinearGradient(0,0,1080,1080);
 bg.addColorStop(0,'#246BB5');bg.addColorStop(1,'#0b1f3d');g.fillStyle=bg;g.fillRect(0,0,1080,1080);
 g.strokeStyle='#D6AD55';g.lineWidth=6;g.strokeRect(40,40,1000,1000);g.textAlign='center';g.direction='rtl';g.fillStyle='#fff';
 let size=64,lines;
 do{g.font=size+'px "Noto Naskh Arabic",serif';lines=[''];for(const w of text.split(/\s+/)){const t=(lines.at(-1)+' '+w).trim();if(g.measureText(t).width>880&&lines.at(-1))lines.push(w);else lines[lines.length-1]=t}size-=4}while(lines.length*size*1.9>700&&size>24);
 const h=(size+4)*1.9,y=510-(lines.length-1)*h/2;lines.forEach((l,i)=>g.fillText(l,540,y+i*h));
 g.fillStyle='#f0d99e';g.font='44px serif';g.fillText(ref,540,930);g.font='30px sans-serif';g.fillText('SCOC Bahri',540,995);
 const url=c.toDataURL('image/png'),fs=window.Capacitor?.Plugins?.Filesystem;
 try{if(fs){const r=await fs.writeFile({path:'verse.png',data:url.split(',')[1],directory:'CACHE'});await window.Capacitor.Plugins.Share.share({files:[r.uri]})}else el('a',{href:url,download:'verse.png'}).click()}catch(_){}
}
function decorate(){
 const m=get('scoc_marks',{});
 document.querySelectorAll('#publicBiblePassage .bible-verse:not([data-f])').forEach(p=>{
  const s=p.querySelector('[data-save-bible-verse]');if(!s)return;p.dataset.f='1';
  const k=[s.dataset.saveBibleVerse,s.dataset.chapter,s.dataset.number].join(':'),text=s.dataset.text,ref=($('#publicBiblePassage h2')?.textContent||'')+':'+s.dataset.number;
  const paint=()=>p.style.background=m[k]?.color||'';
  const save=patch=>{const all=get('scoc_marks',{});const v={...all[k],ref,text,...patch};if(!v.color&&!v.note)delete all[k];else all[k]=v;m[k]=all[k];set('scoc_marks',all);paint()};
  const add=(label,aria,fn)=>{const b=el('button',{type:'button',className:'textlink',ariaLabel:aria,title:aria},label);b.onclick=fn;p.append(' ',b)};
  const colors=['','rgba(214,173,85,.35)','rgba(36,107,181,.25)','rgba(24,132,93,.25)'];
  add('🖍','تظليل الآية',()=>save({color:colors[(colors.indexOf(get('scoc_marks',{})[k]?.color||'')+1)%4]}));
  add('📝','ملاحظة',()=>{const n=prompt('ملاحظتك على الآية',get('scoc_marks',{})[k]?.note||'');if(n!==null)save({note:n.trim()})});
  add('🖼','مشاركة كصورة',()=>image(text,ref));
  paint();
 });
}
const passage=$('#publicBiblePassage');if(passage){new MutationObserver(decorate).observe(passage,{childList:true});decorate()}
const grid=$('.scoc-grid');
if(grid)for(const [p,i,t] of [['plan','🗓️','خطة القراءة'],['notes','🖍','ملاحظاتي']])grid.appendChild(el('button',{type:'button'},'<i>'+i+'</i><b>'+t+'</b>')).dataset.page=p;
document.addEventListener('click',e=>{const b=e.target.closest('[data-page]');if(b?.dataset.page==='plan')drawPlan();if(b?.dataset.page==='notes')drawNotes()});
const card=$('.scoc-verse-card');
if(card){const b=el('button',{type:'button',style:'margin-inline-start:8px'},'كصورة');b.onclick=()=>image($('#ccs-welcome-verse').textContent,$('#ccs-welcome-reference').textContent);card.appendChild(b)}
document.head.appendChild(el('style',{},'.f-card{margin-bottom:14px}.f-card progress{width:100%}.f-card .btn{margin:4px}'));
})();
