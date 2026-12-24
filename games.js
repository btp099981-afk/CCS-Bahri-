/* Home dashboard integration verified in this revision. */
/* SCOC Bahri Games Hub — offline-first family learning & fellowship games. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const modal=$('ccs-games-modal');
if(!modal)return;
const bank={
 children:[
  ['من بنى الفلك؟',['نوح','موسى','داود','بطرس'],0,'تكوين 6–9'],
  ['من كان في بطن السمكة الكبيرة؟',['يونان','يوسف','إيليا','يشوع'],0,'يونان 1–2'],
  ['أين وُلد يسوع؟',['بيت لحم','الناصرة','أريحا','مصر'],0,'متى 2:1'],
  ['من هزم جليات؟',['داود','شاول','سليمان','إسحاق'],0,'1 صموئيل 17'],
  ['من قاد شعب إسرائيل بعد موسى؟',['يشوع','هارون','صموئيل','يوناثان'],0,'يشوع 1'],
  ['كم تلميذاً اختار يسوع؟',['12','7','10','40'],0,'متى 10:1–4'],
  ['ما أول معجزة ليسوع في إنجيل يوحنا؟',['تحويل الماء إلى خمر','إشباع الجموع','شفاء الأعمى','تهدئة العاصفة'],0,'يوحنا 2:1–11'],
  ['من أنكر يسوع ثلاث مرات؟',['بطرس','يوحنا','توما','يعقوب'],0,'لوقا 22:54–62']
 ],
 family:[
  ['كم عدد أسفار العهد الجديد؟',['27','39','66','12'],0,'قائمة أسفار العهد الجديد'],
  ['من فسّر أحلام فرعون؟',['يوسف','دانيال','موسى','إبراهيم'],0,'تكوين 41'],
  ['من كانت أم صموئيل؟',['حنة','راعوث','أستير','مريم'],0,'1 صموئيل 1'],
  ['ما اسم أخي موسى؟',['هارون','يشوع','كالب','عزرا'],0,'خروج 4:14'],
  ['من كتب رسائل كثيرة في العهد الجديد؟',['بولس','يشوع','جدعون','نحميا'],0,'رسائل العهد الجديد'],
  ['في أي نهر اعتمد يسوع؟',['الأردن','النيل','الفرات','دجلة'],0,'متى 3:13'],
  ['من صعد إلى شجرة جميز ليرى يسوع؟',['زكا','نيقوديموس','لعازر','مرقس'],0,'لوقا 19:1–10'],
  ['ما اسم الجزيرة التي كان عليها يوحنا حين كتب الرؤيا؟',['بطمس','قبرص','كريت','مالطة'],0,'رؤيا 1:9']
 ],
 youth:[
  ['أي إنجيل يبدأ بعبارة «في البدء كان الكلمة»؟',['يوحنا','متى','مرقس','لوقا'],0,'يوحنا 1:1'],
  ['من كان أول ملك لإسرائيل؟',['شاول','داود','سليمان','رحبعام'],0,'1 صموئيل 10'],
  ['أي نبي واجه أنبياء البعل على جبل الكرمل؟',['إيليا','إشعياء','إرميا','حزقيال'],0,'1 ملوك 18'],
  ['من رافق بولس في رحلته التبشيرية الأولى؟',['برنابا','تيموثاوس','لوقا','سيلا'],0,'أعمال 13'],
  ['من كتب سفر الأعمال؟',['لوقا','متى','بطرس','يعقوب'],0,'مقدمة إنجيل لوقا وأعمال الرسل'],
  ['ما اسم المرأة التي أصبحت ملكة وأنقذت شعبها؟',['أستير','راعوث','دبورة','ليديا'],0,'أستير 4–8'],
  ['في أي مدينة دُعي التلاميذ مسيحيين أولاً؟',['أنطاكية','أورشليم','أفسس','روما'],0,'أعمال 11:26'],
  ['من هو أول شهيد مسيحي مذكور في سفر الأعمال؟',['استفانوس','يعقوب','فيليبس','برنابا'],0,'أعمال 7']
 ]
};
const styles=`
#scoc-games-v2 .ccs-popup-card{width:min(760px,100%);max-height:92vh;overflow:auto}
#scoc-games-v2 .gh-intro{color:#c5d4e8;font-size:12px;line-height:1.8}
#scoc-games-v2 .gh-modes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:14px 0}
#scoc-games-v2 .gh-mode{display:flex;gap:10px;align-items:center;text-align:start!important;min-height:68px;background:#ffffff12!important;color:#fff!important;border:1px solid #8ba5c555!important;box-shadow:none!important}
#scoc-games-v2 .gh-mode[aria-pressed=true]{border-color:#f0d99e!important;background:#d6ad5522!important}
#scoc-games-v2 .gh-mode span{font-size:23px}
#scoc-games-v2 .gh-mode b{display:block;font-size:12px}
#scoc-games-v2 .gh-mode small{display:block;color:#c5d4e8;font-size:10px;font-weight:400}
#scoc-games-v2 .gh-stage{border:1px solid #d6ad5555;border-radius:18px;padding:16px;background:#0b1e35;min-height:220px}
#scoc-games-v2 .gh-top{display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap;color:#f2d48d;font-size:11px;font-weight:800}
#scoc-games-v2 .gh-question{color:white;font-size:18px;line-height:1.8;margin:15px 0}
#scoc-games-v2 .gh-answers{display:grid;grid-template-columns:1fr 1fr;gap:9px}
#scoc-games-v2 .gh-answers button,#scoc-games-v2 .gh-action{margin:0!important;background:#ffffff12!important;color:white!important;border:1px solid #8ba5c555!important;box-shadow:none!important}
#scoc-games-v2 .gh-answers button:disabled{opacity:.9}
#scoc-games-v2 .gh-answers button.good{background:#176b50!important;border-color:#65d4a7!important}
#scoc-games-v2 .gh-answers button.bad{background:#8d3540!important;border-color:#f09aa3!important}
#scoc-games-v2 .gh-feedback{min-height:28px;color:#f2d48d;font-size:12px;line-height:1.8;margin:10px 0}
#scoc-games-v2 .gh-cards{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px}
#scoc-games-v2 .gh-card{aspect-ratio:1;border-radius:13px!important;background:#173b67!important;color:#f0d99e!important;border:1px solid #d6ad5580!important;font-size:25px!important;padding:5px!important;margin:0!important}
#scoc-games-v2 .gh-card.revealed,#scoc-games-v2 .gh-card.matched{background:#f5f7fa!important;color:#102d56!important}
#scoc-games-v2 .gh-card.matched{border-color:#65d4a7!important;opacity:.65}
#scoc-games-v2 .gh-order{display:grid;gap:8px}
#scoc-games-v2 .gh-order button{margin:0!important;text-align:start;background:#ffffff12!important;color:white!important;border:1px solid #8ba5c555!important}
#scoc-games-v2 .gh-order button.selected{border-color:#f0d99e!important;background:#d6ad5522!important}
#scoc-games-v2 .gh-footer{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
#scoc-games-v2 .gh-total{color:#c5d4e8;font-size:11px}
@media(max-width:520px){#scoc-games-v2 .gh-modes{grid-template-columns:1fr 1fr}#scoc-games-v2 .gh-answers{grid-template-columns:1fr}#scoc-games-v2 .gh-question{font-size:16px}#scoc-games-v2 .gh-stage{padding:12px}}
`;
const st=document.createElement('style');st.textContent=styles;document.head.appendChild(st);
const content=`
<div class="ccs-popup-head"><h3>🎮 عالم الألعاب العائلية</h3><button type="button" class="ccs-popup-close" id="gh-close">✕</button></div>
<p class="gh-intro">ألعاب قصيرة وآمنة للتعلم والتعاون والتسلية. تعمل دون إنترنت، ولا تحتاج إلى حساب. اختر المستوى المناسب للعمر.</p>
<div class="gh-modes">
<button class="gh-mode" data-mode="children" aria-pressed="true"><span>🧒</span><span><b>براعم الإيمان</b><small>أسئلة مبسطة للأطفال</small></span></button>
<button class="gh-mode" data-mode="family" aria-pressed="false"><span>👨‍👩‍👧‍👦</span><span><b>تحدي العائلة</b><small>للجميع معاً</small></span></button>
<button class="gh-mode" data-mode="youth" aria-pressed="false"><span>🧠</span><span><b>تحدي الشباب</b><small>معرفة كتابية أعمق</small></span></button>
<button class="gh-mode" data-mode="memory" aria-pressed="false"><span>🃏</span><span><b>ذاكرة الرموز</b><small>لعبة تركيز ومطابقة</small></span></button>
<button class="gh-mode" data-mode="story" aria-pressed="false"><span>📚</span><span><b>رتّب القصة</b><small>رتب أحداث قصة كتابية</small></span></button>
<button class="gh-mode" data-mode="who" aria-pressed="false"><span>🔎</span><span><b>من أنا؟</b><small>اكتشف الشخصية من التلميحات</small></span></button>
</div>
<section class="gh-stage" id="gh-stage" aria-live="polite"></section>
<div class="gh-footer"><span class="gh-total" id="gh-best">أفضل نتيجة: 0</span><button class="gh-action" id="gh-home">قائمة الألعاب</button></div>
<p class="gh-intro">الهدف هو التعلم والمحبة والمشاركة، وليس المقارنة أو إحراج أي لاعب. راجع النص الكتابي دائماً عند دراسة التفاصيل.</p>`;
const card=modal.querySelector('.ccs-popup-card');if(!card)return;
card.id='scoc-games-v2';card.innerHTML=content;
let mode='children',round=0,score=0,answered=false,deck=[],first=null,lock=false,matches=0,orderSelected=[];
const bestKey='scoc_bahri_games_best_v1';
const best=()=>{try{return JSON.parse(localStorage.getItem(bestKey)||'{}')}catch(_){return {}}};
const saveBest=()=>{const b=best();b[mode]=Math.max(b[mode]||0,score);localStorage.setItem(bestKey,JSON.stringify(b));$('gh-best').textContent='أفضل نتيجة: '+(b[mode]||0)};
function selectMode(m){mode=m;round=0;score=0;answered=false;document.querySelectorAll('#scoc-games-v2 [data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===m)));$('gh-best').textContent='أفضل نتيجة: '+(best()[m]||0);if(m==='memory')startMemory();else if(m==='story')startStory();else if(m==='who')startWho();else startQuiz()}
function startQuiz(){const qs=[...bank[mode]].sort(()=>Math.random()-.5);deck=qs.slice(0,6).map(q=>{const order=q[1].map((_,i)=>i).sort(()=>Math.random()-.5);return [q[0],order.map(i=>q[1][i]),order.indexOf(q[2]),q[3]]});round=0;score=0;drawQuestion()}
function drawQuestion(){const q=deck[round];if(!q){finish('اكتملت الجولة!');return}answered=false;$('gh-stage').innerHTML='<div class="gh-top"><span>'+({children:'براعم الإيمان',family:'تحدي العائلة',youth:'تحدي الشباب'}[mode])+' · سؤال '+(round+1)+' / '+deck.length+'</span><span>النقاط: '+score+'</span></div><h4 class="gh-question">'+q[0]+'</h4><div class="gh-answers">'+q[1].map((a,i)=>'<button data-answer="'+i+'">'+a+'</button>').join('')+'</div><p class="gh-feedback" id="gh-feedback">اختر إجابة واحدة.</p><button class="gh-action" id="gh-next" style="display:none">السؤال التالي</button>';$('gh-stage').querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{if(answered)return;answered=true;const chosen=+b.dataset.answer,buttons=$('gh-stage').querySelectorAll('[data-answer]');buttons.forEach(x=>x.disabled=true);if(chosen===q[2]){score+=10;b.classList.add('good');$('gh-feedback').textContent='أحسنت! إجابة صحيحة · '+q[3]}else{b.classList.add('bad');buttons[q[2]].classList.add('good');$('gh-feedback').textContent='الإجابة الصحيحة: '+q[1][q[2]]+' · المرجع: '+q[3]}$('gh-next').style.display='inline-flex'});$('gh-next').onclick=()=>{round++;drawQuestion()}}
function finish(msg){saveBest();$('gh-stage').innerHTML='<div class="gh-top"><span>اكتملت اللعبة</span><span>النقاط: '+score+'</span></div><h4 class="gh-question">'+msg+'</h4><p class="gh-feedback">نتيجتك: '+score+' نقطة. شارك الجولة مع العائلة أو الأصدقاء.</p><button class="gh-action" id="gh-replay">العب مرة أخرى</button>';$('gh-replay').onclick=()=>selectMode(mode)}
const symbols=['📖','✝️','🕊️','⭐','🎵','🌿'];
function startMemory(){score=0;matches=0;first=null;lock=false;deck=[...symbols,...symbols].sort(()=>Math.random()-.5).map((v,i)=>({v,i,open:false,done:false}));drawMemory()}
function drawMemory(){ $('gh-stage').innerHTML='<div class="gh-top"><span>ذاكرة الرموز · طابق الأزواج</span><span>الأزواج: '+matches+' / 6</span></div><p class="gh-intro">اكشف بطاقتين في كل محاولة وابحث عن الرمزين المتطابقين.</p><div class="gh-cards">'+deck.map(x=>'<button class="gh-card '+(x.done?'matched':x.open?'revealed':'')+'" data-card="'+x.i+'" aria-label="بطاقة '+(x.done||x.open?x.v:'مخفية')+'">'+(x.done||x.open?x.v:'?')+'</button>').join('')+'</div><p class="gh-feedback" id="gh-memory-feedback">ابدأ بالضغط على أي بطاقة.</p>';$('gh-stage').querySelectorAll('[data-card]').forEach(b=>b.onclick=()=>flip(+b.dataset.card))}
function flip(i){if(lock||deck[i].done||deck[i].open)return;deck[i].open=true;drawMemory();if(!first){first=i;return}const a=deck[first],b=deck[i];if(a.v===b.v){a.done=b.done=true;matches++;score+=10;first=null;drawMemory();if(matches===6){$('gh-memory-feedback').textContent='رائع! أكملت المطابقة.';finish('أكملت لعبة الذاكرة بنجاح!')} }else{lock=true;$('gh-memory-feedback').textContent='ليستا متطابقتين، حاول تذكر موضعهما.';setTimeout(()=>{a.open=b.open=false;first=null;lock=false;drawMemory()},850)}}
function startStory(){score=0;const events=['وُلد موسى في مصر','وُضع موسى في سلة على النهر','وجدته ابنة فرعون','كبر موسى وقاد شعب إسرائيل'];const shuffled=[...events].sort(()=>Math.random()-.5);orderSelected=[];$('gh-stage').innerHTML='<div class="gh-top"><span>رتّب القصة · حياة موسى</span><span>+10 نقاط عند الترتيب الصحيح</span></div><h4 class="gh-question">اختر الأحداث بالترتيب من البداية إلى النهاية:</h4><div class="gh-order">'+shuffled.map((x,i)=>'<button data-story="'+i+'">'+x+'</button>').join('')+'</div><p class="gh-feedback" id="gh-story-feedback">اضغط الأحداث بالترتيب الصحيح.</p><button class="gh-action" id="gh-story-check">تحقق من الترتيب</button>';$('gh-stage').querySelectorAll('[data-story]').forEach(b=>b.onclick=()=>{if(b.classList.contains('selected'))return;b.classList.add('selected');orderSelected.push({text:shuffled[+b.dataset.story],button:b});b.textContent=orderSelected.length+'. '+b.textContent});$('gh-story-check').onclick=()=>{const ok=orderSelected.map(x=>x.text).every((x,i)=>x===events[i])&&orderSelected.length===4;score=ok?10:0;$('gh-story-feedback').textContent=ok?'ممتاز! ترتيب صحيح. اقرأ خروج 2.':'ليس الترتيب كاملاً أو صحيحاً بعد. أعد المحاولة.';if(ok)finish('أحسنت! رتبت أحداث القصة بشكل صحيح.');else $('gh-story-check').textContent='حاول مرة أخرى'}}
const who=[
 ['بنيت الفلك بأمر الله ونجوت مع أسرتي من الطوفان.',['نوح','إبراهيم','موسى'],0,'تكوين 6–9'],
 ['كنت راعياً، ثم صرت ملكاً، وهزمت جليات.',['داود','شاول','سليمان'],0,'1 صموئيل 17'],
 ['كنت أعمل جابياً للضرائب وصعدت إلى جميزة لأرى يسوع.',['زكا','متى','نيقوديموس'],0,'لوقا 19'],
 ['فسرت أحلام فرعون وصرت مسؤولاً في مصر.',['يوسف','دانيال','يشوع'],0,'تكوين 41'],
 ['كنت ملكة وتدخلت لإنقاذ شعبي.',['أستير','راعوث','حنة'],0,'أستير 4–8']
];
function startWho(){deck=[...who].sort(()=>Math.random()-.5).map(q=>{const order=q[1].map((_,i)=>i).sort(()=>Math.random()-.5);return [q[0],order.map(i=>q[1][i]),order.indexOf(q[2]),q[3]]});round=0;score=0;drawWho()}
function drawWho(){const q=deck[round];if(!q){finish('أكملت تحدي من أنا!');return}$('gh-stage').innerHTML='<div class="gh-top"><span>من أنا؟ · '+(round+1)+' / '+deck.length+'</span><span>النقاط: '+score+'</span></div><h4 class="gh-question">'+q[0]+'</h4><div class="gh-answers">'+q[1].map((a,i)=>'<button data-who="'+i+'">'+a+'</button>').join('')+'</div><p class="gh-feedback" id="gh-who-feedback">اكتشف الشخصية من التلميح.</p><button class="gh-action" id="gh-who-next" style="display:none">التالي</button>';$('gh-stage').querySelectorAll('[data-who]').forEach(b=>b.onclick=()=>{const ok=+b.dataset.who===q[2];$('gh-stage').querySelectorAll('[data-who]').forEach(x=>x.disabled=true);if(ok){score+=10;b.classList.add('good')}else b.classList.add('bad');$('gh-who-feedback').textContent=(ok?'صحيح! ':'الإجابة: '+q[1][q[2]]+' · ')+q[3];$('gh-who-next').style.display='inline-flex'});$('gh-who-next').onclick=()=>{round++;drawWho()}}
document.querySelectorAll('#scoc-games-v2 [data-mode]').forEach(b=>b.onclick=()=>selectMode(b.dataset.mode));
$('gh-home').onclick=()=>{document.querySelectorAll('#scoc-games-v2 [data-mode]').forEach(b=>b.setAttribute('aria-pressed','false'));$('gh-stage').innerHTML='<div class="gh-top"><span>اختر لعبة للبدء</span><span>أفضل النتائج محفوظة على جهازك</span></div><h4 class="gh-question">التعلم معاً يجعل المعرفة أجمل.</h4><p class="gh-feedback">اختر الفئة العمرية أو إحدى الألعاب العائلية أعلاه.</p>'};
function close(){modal.classList.remove('show')}
$('gh-close').onclick=close;
window.openCCSGames=()=>{modal.classList.add('show');$('gh-best').textContent='أفضل نتيجة: '+(best()[mode]||0)};const launch=$('ccs-games-open');if(launch)launch.onclick=window.openCCSGames;
modal.addEventListener('click',e=>{if(e.target===modal)close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal.classList.contains('show'))close()});
selectMode('children');
})();