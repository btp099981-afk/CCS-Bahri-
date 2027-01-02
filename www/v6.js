(function(){'use strict';
const el=(t,p,h)=>{const e=document.createElement(t);Object.assign(e,p);if(h!=null)e.innerHTML=h;return e},$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],main=$('main');
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(_){return d}},put=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const ic=d=>'<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
function page(id,title){const s=el('section',{className:'page',id:'page-'+id},'<div class="container"><div class="page-title"><h1>'+title+'</h1></div><div></div></div>');main.appendChild(s);return s.firstChild.lastChild}
const nav=(p,h,c)=>{const b=el('button',{type:'button',className:c||''},h);b.dataset.page=p;return b};
const share=async text=>{try{const s=window.Capacitor?.Plugins?.Share;if(s)await s.share({text});else if(navigator.share)await navigator.share({text});else await navigator.clipboard.writeText(text)}catch(_){}};
/* ---- simple home ---- */
function home(){const g=$('.scoc-grid');if(!g||g.dataset.v6)return;g.dataset.v6=1;
 const last=get('scoc_lastread'),cont=el('button',{type:'button',className:'v6-cont'},'<small>'+(last?'تابع القراءة':'ابدأ القراءة')+'</small><b>'+(last?last.label:'الكتاب المقدس')+'</b>');
 cont.onclick=()=>openAt(get('scoc_lastread'));g.before(cont);
 g.replaceChildren(...[['bible','M4 5c3-1 5-1 8 1 3-2 5-2 8-1v14c-3-1-5-1-8 1-3-2-5-2-8-1zM12 6v14','الكتاب المقدس'],['music','M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zm11-2a3 3 0 11-6 0 3 3 0 016 0z','الترانيم'],['tales','M5 4h11l3 3v13H5zM8 9h8M8 13h8M8 17h5','القصص'],['book','M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3','دفتري']].map(([p,d,t])=>nav(p,ic(d)+'<b>'+t+'</b>')));
 const more=el('details',{className:'v6-more'},'<summary>كل الأقسام</summary>');
 for(const [p,t] of [['sermons','العظات'],['prayer','طلب صلاة'],['library','المكتبة'],['events','الاجتماعات'],['messages','الرسائل'],['latest','الجديد'],['plan','خطط القراءة'],['notes','التظليلات'],['journey','رحلة اليوم'],['find','بحث'],['kids','ركن الأطفال'],['support','الدعم'],['about-app','حول التطبيق']])more.appendChild(nav(p,t));
 g.after(more)}
/* ---- reader ---- */
async function openAt(r){window.showPage('bible');if(!r)return;for(let i=0;i<60&&!$('#publicBiblePassage .bible-verse');i++)await new Promise(z=>setTimeout(z,200));const b=$('#publicBibleBook'),c=$('#publicBibleChapter');if(!b.onchange)return;b.selectedIndex=r.b;b.onchange();c.value=r.c;c.onchange()}
const sel=new Set(),bar=el('div',{id:'v6Bar',hidden:true},'<b></b><div>'+[['note','ملاحظة'],['mark','حفظ'],['hi','تظليل'],['copy','نسخ'],['share','مشاركة'],['x','✕']].map(([a,t])=>'<button type="button" data-v="'+a+'">'+t+'</button>').join('')+'</div>');document.body.appendChild(bar);
const passage=$('#publicBiblePassage'),data=p=>p.querySelector('[data-save-bible-verse]')?.dataset,head=()=>$('#publicBiblePassage h2')?.textContent||'';
function refresh(){bar.hidden=!sel.size||!$('#page-bible.active');bar.firstChild.textContent=sel.size+' آية محددة'}
const clear=()=>{sel.forEach(p=>p.classList.remove('v6-sel'));sel.clear();refresh()};
let down=0;document.addEventListener('pointerdown',()=>down=Date.now(),true);
passage?.addEventListener('click',e=>{const p=e.target.closest('.bible-verse');if(!p||e.target.closest('button,input,a')||Date.now()-down>500)return;sel.has(p)?sel.delete(p):sel.add(p);p.classList.toggle('v6-sel');refresh()});
if(passage)new MutationObserver(()=>{sel.forEach(p=>p.isConnected||sel.delete(p));refresh();const b=$('#publicBibleBook'),c=$('#publicBibleChapter');if($('#publicBiblePassage .bible-verse')&&$('#page-bible.active'))put('scoc_lastread',{b:b.selectedIndex,c:c.value,label:head()})}).observe(passage,{childList:true});
let hi=0;bar.onclick=async e=>{const a=e.target.dataset.v;if(!a)return;const v=[...sel].map(p=>({p,d:data(p)})).filter(x=>x.d).sort((x,y)=>x.d.number-y.d.number),ref=x=>head()+':'+x.d.number,text=v.map(x=>x.d.text+' ('+ref(x)+')').join('\n');
 if(a==='copy')await navigator.clipboard.writeText(text).catch(()=>{});
 if(a==='share')await share(text);
 if(a==='mark')v.forEach(x=>{const s=x.p.querySelector('[data-save-bible-verse]');if(s.textContent.trim()!=='★')s.click()});
 if(a==='hi'){const m=get('scoc_marks',{}),color=['rgba(214,173,85,.35)','rgba(36,107,181,.3)','rgba(24,132,93,.3)',''][hi++%4];v.forEach(x=>{const k=[x.d.saveBibleVerse,x.d.chapter,x.d.number].join(':');m[k]={...m[k],color,ref:ref(x),text:x.d.text};x.p.style.background=color;if(!color&&!m[k].note)delete m[k]});put('scoc_marks',m);return}
 if(a==='note'){clear();window.showPage('book');edit({title:ref(v[0]),html:esc(text).replace(/\n/g,'<br>')+'<br><br>'});return}
 clear()};
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
/* ---- notebook ---- */
let db;const open=()=>db||(db=new Promise((ok,no)=>{const r=indexedDB.open('scoc-notes',1);r.onupgradeneeded=()=>r.result.createObjectStore('n',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}));
const tx=async(m,f)=>{const d=await open();return new Promise((ok,no)=>{const t=d.transaction('n',m),r=f(t.objectStore('n'));t.oncomplete=()=>ok(r.result);t.onerror=()=>no(t.error)})};
const book=page('book','دفتري');
async function list(q=''){const all=(await tx('readonly',s=>s.getAll())).sort((a,b)=>(b.pin|0)-(a.pin|0)||b.at-a.at);book.innerHTML='';
 const s=el('input',{className:'search',placeholder:'ابحث في ملاحظاتك',value:q}),g=el('div',{className:'v6-notes'}),add=el('button',{type:'button',className:'v6-fab',ariaLabel:'ملاحظة جديدة'},'＋');
 const fill=()=>{g.innerHTML=all.length?'':'<p class="empty">اضغط ＋ لكتابة أول ملاحظة.</p>';for(const n of all){const plain=el('div',{},n.html).textContent;if(!(n.title+plain).includes(s.value))continue;const c=el('button',{type:'button',style:'background:'+(n.color||'#fff8dc')});c.append(el('b',{textContent:(n.pin?'📌 ':'')+(n.title||'بلا عنوان')}),el('span',{textContent:plain.slice(0,90)}));if(n.draw)c.append(el('img',{src:n.draw,alt:'رسم'}));c.onclick=()=>edit(n);g.appendChild(c)}};
 s.oninput=fill;add.onclick=()=>edit({});book.append(s,g,add);fill()}
function edit(n){n={id:Date.now(),title:'',html:'',color:'#fff8dc',...n};let gone=false,timer,tool=null,undo=[],ink=!!n.draw;book.innerHTML='';
 const title=el('input',{className:'search',placeholder:'العنوان',value:n.title}),tools=el('div',{className:'v6-tools'}),paper=el('div',{className:'v6-paper',style:'background:'+n.color}),text=el('div',{contentEditable:'true',dir:'auto'},n.html),cv=el('canvas',{width:700,height:900}),g=cv.getContext('2d');paper.append(text,cv);
 const save=async()=>{if(gone)return;Object.assign(n,{title:title.value,html:text.innerHTML,draw:ink?cv.toDataURL():'',at:Date.now()});if(n.title||text.textContent||ink)await tx('readwrite',s=>s.put(n))};
 const later=()=>{clearTimeout(timer);timer=setTimeout(save,600)};title.oninput=text.oninput=later;
 if(n.draw){const i=new Image();i.onload=()=>g.drawImage(i,0,0);i.src=n.draw}
 const btn=(t,label,f)=>{const b=el('button',{type:'button',ariaLabel:label,title:label},t);b.onmousedown=e=>e.preventDefault();b.onclick=()=>f(b);tools.appendChild(b);return b};
 const pick=(t,b)=>{tool=t;cv.style.pointerEvents=t?'auto':'none';[...tools.children].forEach(x=>x.classList.toggle('on',x===b))};
 btn('⌨','كتابة',b=>pick(null,b));btn('✒️','قلم',b=>pick(['#111',4],b));btn('🔴','قلم أحمر',b=>pick(['#d33',4],b));btn('🔵','قلم أزرق',b=>pick(['#246BB5',4],b));btn('🖍','قلم تظليل',b=>pick(['rgba(255,214,0,.35)',26],b));btn('🧽','ممحاة',b=>pick(['erase',34],b));
 btn('↶','تراجع عن الرسم',()=>{const s=undo.pop();if(s){g.putImageData(s,0,0);later()}else document.execCommand('undo')});
 for(const [t,c,l] of [['<b>B</b>','bold','عريض'],['<u>U</u>','underline','تسطير'],['•','insertUnorderedList','قائمة']])btn(t,l,()=>document.execCommand(c));
 btn('🎨','لون الورقة',()=>{const c=['#fff8dc','#ffffff','#e7f3ff','#eaf8ea','#fdeaf0'];n.color=c[(c.indexOf(n.color)+1)%5];paper.style.background=n.color;later()});
 btn('📌','تثبيت',b=>{n.pin=!n.pin;b.classList.toggle('on',n.pin);later()});btn('📤','مشاركة النص',()=>share(title.value+'\n'+text.innerText));
 btn('🗑','حذف',async()=>{if(!confirm('حذف الملاحظة؟'))return;gone=true;clearTimeout(timer);await tx('readwrite',s=>s.delete(n.id));list()});
 let at;const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
 cv.onpointerdown=e=>{if(!tool)return;cv.setPointerCapture(e.pointerId);undo.push(g.getImageData(0,0,700,900));if(undo.length>10)undo.shift();at=pos(e)};
 cv.onpointermove=e=>{if(!at||!tool)return;const p=pos(e);g.globalCompositeOperation=tool[0]==='erase'?'destination-out':'source-over';g.strokeStyle=tool[0]==='erase'?'#000':tool[0];g.lineWidth=tool[1];g.lineCap='round';g.beginPath();g.moveTo(...at);g.lineTo(...p);g.stroke();at=p;ink=true};
 cv.onpointerup=cv.onpointercancel=()=>{at=null;later()};
 const done=el('button',{type:'button',className:'btn primary'},'✓ حفظ والعودة');done.onclick=async()=>{clearTimeout(timer);await save();list()};book.append(done,title,tools,paper);pick(null,tools.firstChild)}
/* ---- illustrated stories ---- */
const tales=page('tales','قصص من العهدين');
const man=(x,c,s=1)=>'<g transform="translate('+x+' 62) scale('+s+')"><circle r="8" fill="#b07b52"/><path d="M-11 38L-6 8h12l5 30z" fill="'+c+'"/></g>';
const scene=(sky,x)=>'<svg viewBox="0 0 200 120" style="width:100%;border-radius:16px"><rect width="200" height="120" fill="'+sky+'"/><path d="M0 95q50-18 100 0t100 0v25H0z" fill="#c9a25e"/>'+x+'</svg>';
const star='<path d="M100 8l4 11h11l-9 7 4 11-10-7-10 7 4-11-9-7h11z" fill="#ffd34d"/>';
const T=[['يوسف: من البئر إلى القصر','العهد القديم · التكوين 37–50',[
['القميص الملوّن','أحبّ يعقوب ابنه يوسف كثيراً وصنع له قميصاً ملوّناً. ثم حلم يوسف أن حزم إخوته تنحني لحزمته، وأن الشمس والقمر وأحد عشر كوكباً تسجد له. فازداد حسد إخوته وأبغضوه.',scene('#bfe3ff',man(100,'#e5484d',1.1)+man(45,'#666')+man(155,'#666')),'ماذا صنع يعقوب ليوسف؟',['قميصاً ملوّناً','سيفاً','قارباً']],
['البئر والقافلة','أرسله أبوه ليطمئن على إخوته في المرعى. فلما رأوه تآمروا عليه، ونزعوا قميصه وألقوه في بئر فارغة. ثم باعوه لقافلة ذاهبة إلى مصر بعشرين من الفضة، وغمسوا القميص في دم ماعز، فظن أبوه أن وحشاً افترسه وبكاه أياماً طويلة.',scene('#f7d9a8','<ellipse cx="100" cy="98" rx="30" ry="10" fill="#333"/>'+man(45,'#666')+man(155,'#666')),'بكم بيع يوسف؟',['بعشرين من الفضة','بمئة من الذهب','بجمل']],
['الأمانة والسجن','عمل يوسف في بيت فوطيفار وكان الرب معه فنجح. وطلبت منه امرأة سيده أن يخطئ فرفض وهرب، فاتهمته ظلماً وسُجن. وفي السجن فسّر حلمي ساقي الملك وخبّازه، لكن الساقي نسيه سنتين.',scene('#8a93a6',man(100,'#246BB5')+'<path d="M55 20v85M75 20v85M125 20v85M145 20v85" stroke="#333" stroke-width="4"/>'),'ما الذي حفظه يوسف رغم الظلم؟',['أمانته لله','غضبه','ماله']],
['أحلام فرعون','رأى فرعون سبع بقرات سمينة تأكلها سبع هزيلة، فتذكّر الساقي يوسف. قال يوسف إن الله يخبر بسبع سنين شبع تليها سبع سنين جوع. فجعله فرعون مسؤولاً عن أرض مصر كلها، فخزّن القمح.',scene('#ffe9b8',man(55,'#7b3fa0',1.2)+man(140,'#e0b020',1.3)),'كم سنة دام كل من الشبع والجوع؟',['سبع','ثلاث','عشر']],
['اللقاء والغفران','اشتد الجوع فجاء إخوته يشترون قمحاً وسجدوا له ولم يعرفوه. اختبرهم، فلما رأى يهوذا يعرض نفسه بدل أخيه بنيامين بكى وقال: أنا يوسف. لم ينتقم، بل قال إن الله أرسله ليحفظ حياة كثيرين، وأحضر أباه يعقوب إلى مصر.',scene('#cfeedd',man(85,'#e0b020',1.2)+man(115,'#666')+man(150,'#666')+man(45,'#666')),'ماذا فعل يوسف بإخوته؟',['غفر لهم','سجنهم','طردهم']]],'فكّر في شخص أساء إليك، وصلِّ من أجله هذا الأسبوع.'],
['ميلاد المخلّص','العهد الجديد · متى 1–2 ولوقا 1–2',[
['بشارة الملاك','أرسل الله الملاك جبرائيل إلى العذراء مريم في الناصرة، وبشّرها بأنها ستلد ابناً بقوة الروح القدس وتسميه يسوع. تعجبت ثم قالت بإيمان: ليكن لي كقولك. وظهر الملاك ليوسف في حلم ليطمئنه فأخذها إلى بيته.',scene('#d9d2ff',man(75,'#246BB5')+man(140,'#fff',1.3)),'من بشّر مريم؟',['الملاك جبرائيل','الملك هيرودس','راعٍ']],
['في بيت لحم','أمر القيصر أغسطس بإحصاء السكان، فسافر يوسف ومريم إلى بيت لحم مدينة داود. وهناك وُلد يسوع، فقمّطته أمه وأضجعته في مذود، إذ لم يكن لهما موضع في المنزل.',scene('#1c2f57',star+'<path d="M55 55l45-25 45 25v45H55z" fill="#8a5a2b"/><rect x="84" y="80" width="32" height="14" fill="#e0b020"/><circle cx="100" cy="76" r="7" fill="#b07b52"/>'),'أين أُضجع الطفل يسوع؟',['في مذود','في قصر','في قارب']],
['الرعاة','كان رعاة يحرسون غنمهم ليلاً، فوقف بهم ملاك الرب وبشّرهم بفرح عظيم: وُلد لكم مخلّص. وسبّح جمهور من الملائكة الله. أسرع الرعاة فوجدوا الطفل في المذود، ثم عادوا يمجدون الله ويخبرون بما رأوا.',scene('#14284b',star+man(60,'#8a5a2b')+'<g fill="#fff"><ellipse cx="125" cy="94" rx="16" ry="10"/><ellipse cx="165" cy="97" rx="14" ry="9"/></g>'),'من سمع البشارة ليلاً؟',['الرعاة','التجار','الجنود']],
['المجوس والنجم','جاء مجوس من المشرق يتبعون نجمه. اضطرب هيرودس الملك وطلب أن يعرف مكانه ليقتله. وجد المجوس الصبي مع أمه فسجدوا له وقدموا ذهباً ولباناً ومُرّاً، ثم رجعوا من طريق آخر. وهربت العائلة إلى مصر حتى مات هيرودس، ثم عادت إلى الناصرة.',scene('#2b2352',star+man(50,'#a33')+man(100,'#2a7')+man(150,'#a70')),'ماذا قدّم المجوس؟',['ذهباً ولباناً ومُرّاً','خبزاً وسمكاً','قمحاً وزيتاً']]],'شارك خبر الميلاد المفرح مع شخص واحد هذا الأسبوع.']];
function shelf(){const done=get('scoc_tales',{});tales.innerHTML='';T.forEach(([t,sub,s],k)=>{const c=el('button',{type:'button',className:'card v6-tale'},s[0][2]+'<h3>'+t+'</h3><small>'+sub+' · '+s.length+' مشاهد'+(done[k]!=null?' · ⭐ '+done[k]+'/'+s.length:'')+'</small>');c.onclick=()=>read(k,0,0);tales.appendChild(c)})}
function read(k,i,score){const [t,,s,challenge]=T[k];tales.innerHTML='';if(i>=s.length){const d=get('scoc_tales',{});d[k]=score;put('scoc_tales',d);const c=el('div',{className:'card'},'<h3>أتممت القصة ⭐ '+score+'/'+s.length+'</h3><p><b>تحدي الأسبوع: </b>'+challenge+'</p>'),b=el('button',{type:'button',className:'btn primary'},'كل القصص');b.onclick=shelf;c.appendChild(b);tales.appendChild(c);return}
 const [h,body,art,q,a]=s[i],c=el('div',{className:'card'},'<progress style="width:100%" max="'+s.length+'" value="'+(i+1)+'"></progress>'+art+'<h3>'+t+' — '+h+'</h3><p style="line-height:2.1;font-size:1.1em">'+body+'</p><p><b>'+q+'</b></p>');
 let tried=false;const next=el('button',{type:'button',className:'btn primary',hidden:true},'التالي ←'),msg=el('p',{ariaLive:'polite'});
 [0,1,2].map(x=>(x+i)%3).forEach(x=>{const b=el('button',{type:'button',className:'btn soft',textContent:a[x]});b.onclick=()=>{if(x){tried=true;msg.textContent='حاول مرة أخرى'}else{if(next.hidden)score+=tried?0:1;msg.textContent='أحسنت!';next.hidden=false}};c.appendChild(b)});
 next.onclick=()=>{read(k,i+1,score);scrollTo(0,0)};c.append(msg,next);tales.appendChild(c)}
/* ---- one hymns section ---- */
function merge(){const from=$('#page-hymns .container'),to=$('#page-music .container');if(!from||!to)return;[...from.children].forEach(c=>{if(!c.matches('.page-title')&&!/رجوع/.test(c.tagName==='BUTTON'?c.textContent:''))to.appendChild(c)})}
const prev=window.showPage;window.showPage=function(n,...r){if(n==='hymns'){merge();n='music'}clear();return prev.call(this,n,...r)};
document.addEventListener('click',e=>{const p=e.target.closest('[data-page]')?.dataset.page;if(p==='book')list();if(p==='tales')shelf()});
document.head.appendChild(el('style',{},`.v6-cont{display:block;width:100%;text-align:start;font:inherit;background:var(--surface);color:var(--text);border:1px solid var(--line);border-inline-start:5px solid #D6AD55;border-radius:16px;padding:14px}.v6-cont small,.v6-cont b{display:block}.scoc-home2 .scoc-grid button{min-height:104px;color:var(--text)}.scoc-grid svg{color:#D6AD55}.scoc-home2 .scoc-row{display:none}.v6-more summary{padding:14px;font-weight:800;text-align:center}.v6-more button{width:50%;font:inherit;background:none;color:var(--text);border:0;border-bottom:1px solid var(--line);padding:14px}
#publicBiblePassage .bible-verse>button,#publicBiblePassage .bible-verse label,#publicBiblePassage .bible-verse input{display:none}#publicBiblePassage .bible-verse sup,#publicBiblePassage .bible-verse>b:first-child{color:#D6AD55}#publicBiblePassage .bible-verse{padding:8px;border-radius:10px;line-height:2.1}.bible-verse.v6-sel{outline:2px solid #D6AD55}
#v6Bar{position:fixed;left:8px;right:8px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:90;background:#102D56;color:#fff;border-radius:18px;padding:10px;text-align:center}#v6Bar[hidden]{display:none}#v6Bar button{background:none;border:0;color:#fff;font:inherit;padding:8px}
.v6-notes{display:grid;grid-template-columns:1fr 1fr;gap:10px}.v6-notes button{font:inherit;color:#1b2333;border:0;border-radius:16px;padding:12px;text-align:start;min-height:120px;overflow:hidden}.v6-notes b,.v6-notes span{display:block}.v6-notes img{width:100%;max-height:70px;object-fit:contain}.v6-fab{position:fixed;inset-inline-end:18px;bottom:100px;width:60px;height:60px;border-radius:50%;border:0;background:#D6AD55;font-size:30px;z-index:70}
.v6-tools{display:flex;overflow-x:auto;gap:4px;padding:6px 0}.v6-tools button{min-width:44px;height:44px;border:1px solid var(--line);background:var(--surface);color:var(--text);border-radius:12px}.v6-tools button.on{background:#D6AD55}.v6-paper{position:relative;color:#1b2333;border-radius:16px;aspect-ratio:7/9;overflow:hidden}.v6-paper>div{position:absolute;inset:0;padding:14px;outline:0;overflow:auto;line-height:2}.v6-paper canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}.v6-tale{display:block;width:100%;font:inherit;color:var(--text);text-align:start;margin-bottom:14px}`));
const init=()=>{home();merge()};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();window.addEventListener('load',merge);
})();
