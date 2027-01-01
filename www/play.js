(function(){'use strict';
const el=(t,p,h)=>{const e=document.createElement(t);Object.assign(e,p);if(h!=null)e.innerHTML=h;return e},$=s=>document.querySelector(s);
const sec=el('section',{className:'page',id:'page-play'},'<div class="container"><div class="page-title"><h1>تعلّم والعب</h1></div><div></div></div>');$('main').appendChild(sec);
const box=sec.firstChild.lastChild,best=()=>{try{return JSON.parse(localStorage.getItem('scoc_best'))||{}}catch(_){return{}}};
const mix=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const btn=(t,f,c='btn soft')=>{const b=el('button',{type:'button',className:c,textContent:t});b.onclick=f;return b};
const card=(h,p)=>{box.innerHTML='';const c=el('div',{className:'card pl'});c.append(el('h3',{textContent:h}));if(p)c.append(el('p',{textContent:p}));box.append(c);return c};
const REFS=[[43,3,16],[19,23,1],[50,4,13],[40,11,28],[23,41,10],[45,8,28],[6,1,9],[20,3,5],[43,14,6],[1,1,1],[19,119,105],[49,2,8],[46,13,13],[58,11,1],[60,5,7]];
async function verse([b,c,n]){const B=window.SCOCBibleOffline,cat=await B.getBundledCatalog(),v=(await B.getBundledChapter('AVD',b,c)).find(x=>x.verse_number===n);return{text:v.verse_text,ref:cat.books[b-1].name_ar+' '+c+':'+n}}
const plain=s=>s.replace(/[\u064B-\u065F\u0670]/g,'');
function finish(id,name,score,total){const b=best();b[id]=Math.max(b[id]||0,score);localStorage.setItem('scoc_best',JSON.stringify(b));card(name+' ⭐ '+score+'/'+total,'أفضل نتيجة لك: '+b[id]).append(btn('كل الألعاب',menu,'btn primary'))}
/* order the words */
async function words(round=0,score=0,set=mix(REFS).slice(0,5)){if(round>=set.length)return finish('words','رتّب الآية',score,set.length);
 const v=await verse(set[round]),all=v.text.split(/\s+/).filter(Boolean),part=all.slice(0,8),c=card('رتّب كلمات الآية · '+(round+1)+'/'+set.length,v.ref+(all.length>8?' (أول 8 كلمات)':'')),line=el('p',{className:'pl-line'});c.append(line);let i=0,miss=false;
 for(const w of mix(part.map(w=>w))){const b=btn(w,()=>{if(plain(w)!==plain(part[i])){miss=true;b.classList.add('pl-no');setTimeout(()=>b.classList.remove('pl-no'),500);return}line.textContent+=w+' ';b.hidden=true;if(++i===part.length)c.append(btn('التالي',()=>words(round+1,score+!miss,set),'btn primary'))});c.append(b)}}
/* match the reference */
async function refs(round=0,score=0,set=mix(REFS).slice(0,8)){if(round>=set.length)return finish('refs','أين وردت؟',score,set.length);
 const v=await verse(set[round]),others=await Promise.all(mix(REFS.filter(r=>r!==set[round])).slice(0,2).map(verse)),c=card('أين وردت؟ · '+(round+1)+'/'+set.length,v.text);let done=false;
 for(const o of mix([v,...others]))c.append(btn(o.ref,()=>{if(done)return;done=true;const ok=o===v;c.append(el('p',{textContent:ok?'أحسنت!':'الصحيح: '+v.ref}),btn('التالي',()=>refs(round+1,score+ok,set),'btn primary'))}))}
/* who am I */
const WHO=[['نوح',['بنيت شيئاً كبيراً جداً','دخل معي أزواج من الحيوانات','رأيت قوس قزح']],['موسى',['وُضعت وأنا رضيع في سلة على النهر','رأيت عليقة تشتعل ولا تحترق','قدت شعبي عبر البحر']],['داود',['كنت أرعى الغنم','عزفت للملك','واجهت عملاقاً بمقلاع']],['يونان',['أُرسلت إلى مدينة عظيمة','ركبت سفينة في الاتجاه الآخر','صليت من جوف الحوت']],['أستير',['كنت يتيمة ربّاني قريبي','صرت ملكة','خاطرت بحياتي لأنقذ شعبي']],['دانيال',['أُخذت إلى بابل','فسّرت حلم الملك','نجوت من جب الأسود']],['بطرس',['كنت صياد سمك','مشيت على الماء','أنكرت ثلاث مرات ثم تبت']],['بولس',['اضطهدت الكنيسة','رأيت نوراً في طريق دمشق','كتبت رسائل كثيرة']]];
function who(round=0,score=0,set=mix(WHO).slice(0,5)){if(round>=set.length)return finish('who','من أنا؟',score,set.length*3);
 const [name,h]=set[round],c=card('من أنا؟ · '+(round+1)+'/'+set.length,'• '+h[0]),clue=c.querySelector('p');clue.style.whiteSpace='pre-line';let used=1,done=false;
 const more=btn('تلميح آخر',()=>{clue.textContent+='\n• '+h[used++];if(used===3)more.hidden=true});c.append(more);
 for(const n of mix([name,...mix(WHO.map(x=>x[0]).filter(x=>x!==name)).slice(0,3)]))c.append(btn(n,()=>{if(done)return;done=true;const ok=n===name;c.append(el('p',{textContent:ok?'أحسنت! +'+(4-used):'الإجابة: '+name}),btn('التالي',()=>who(round+1,score+(ok?4-used:0),set),'btn primary'))}))}
/* timeline */
const LINE=[['قصة يوسف',['حلم يوسف','بيعه لقافلة','سجنه في مصر','تفسير حلم فرعون','غفرانه لإخوته']],['الميلاد',['بشارة الملاك لمريم','السفر إلى بيت لحم','مولد يسوع','زيارة الرعاة','الهروب إلى مصر']],['من الخلق إلى الملوك',['الخليقة','الطوفان','دعوة إبراهيم','الخروج من مصر','الملك داود']]];
function timeline(k=0,score=0){if(k>=LINE.length)return finish('line','رتّب الأحداث',score,LINE.length);
 const [t,ev]=LINE[k],c=card('رتّب الأحداث: '+t),line=el('ol');c.append(line);let i=0,miss=false;
 for(const e of mix(ev.map(x=>x))){const b=btn(e,()=>{if(e!==ev[i]){miss=true;b.classList.add('pl-no');setTimeout(()=>b.classList.remove('pl-no'),500);return}line.append(el('li',{textContent:e}));b.hidden=true;if(++i===ev.length)c.append(btn('التالي',()=>timeline(k+1,score+!miss),'btn primary'))});c.append(b)}}
function menu(){box.innerHTML='';const b=best();for(const [id,t,f] of [['words','🧩 رتّب الآية',words],['refs','📖 أين وردت؟',refs],['who','🕵️ من أنا؟',who],['line','⏳ رتّب الأحداث',timeline]]){const x=btn(t+(b[id]!=null?' · أفضل: '+b[id]:''),()=>Promise.resolve(f()).catch(()=>card('تعذر تحميل اللعبة.').append(btn('رجوع',menu))),'card pl-menu');box.append(x)}
 if(window.openCCSGames)box.append(btn('الألعاب السابقة',()=>window.openCCSGames(),'card pl-menu'))}
const sp=window.showPage;window.showPage=function(n,...a){if(n==='play')menu();return sp.call(this,n,...a)};
const add=()=>{const g=$('.scoc-grid');if(!g||$('#plTile'))return;const t=el('button',{type:'button',id:'plTile',className:'v6-cont',textContent:'🎯 تعلّم والعب'});t.dataset.page='play';g.after(t)};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add,{once:true});else add();
document.head.appendChild(el('style',{},'.pl .btn{margin:4px}.pl-menu{display:block;width:100%;margin:10px 0;font:inherit;font-weight:800;color:var(--text);text-align:start}.pl-no{outline:2px solid #d33}.pl-line{min-height:2em;line-height:2.2}'));
})();
