(function(){'use strict';
const el=(t,p,h)=>{const e=document.createElement(t);Object.assign(e,p);if(h!=null)e.innerHTML=h;return e},$=s=>document.querySelector(s),main=$('main');
function page(id,title){const s=el('section',{className:'page',id:'page-'+id},'<div class="container"><div class="page-title"><h1>'+title+'</h1></div><div></div></div>');main.appendChild(s);return s.firstChild.lastChild}
let lib;const library=()=>lib||(lib=fetch('./content/starter-library-ar.json').then(r=>r.json()));
/* daily journey from bundled devotions */
const day=page('journey','رحلة اليوم');
async function journey(){const d=(await library()).devotions,n=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5),x=d[n%d.length];
 day.innerHTML='';const c=el('div',{className:'card'});c.append(el('h3',{textContent:x.title}),el('p',{textContent:x.body,style:'white-space:pre-wrap;line-height:2'}));
 const note=el('textarea',{className:'search',placeholder:'تأملي اليوم (يبقى على هاتفك)',value:localStorage.getItem('scoc_j'+n)||''});note.oninput=()=>localStorage.setItem('scoc_j'+n,note.value);
 const go=el('button',{type:'button',className:'btn primary'},'📖 خطة القراءة');go.dataset.page='plan';c.append(note,go);day.appendChild(c)}
/* unified search */
const find=page('find','بحث في التطبيق');find.innerHTML='<input id="vQ" class="search" type="search" placeholder="اكتب كلمة أو اسماً"><button type="button" class="btn primary" id="vGo">بحث</button><div id="vR" aria-live="polite"></div>';
$('#vGo').onclick=async()=>{const q=$('#vQ').value.trim(),R=$('#vR');if(q.length<2){R.textContent='اكتب حرفين على الأقل.';return}R.textContent='جارٍ البحث...';
 const out=[];try{const l=await library();for(const [k,label] of [['devotions','تأمل'],['stories','قصة'],['sermons','عظة'],['guides','دليل'],['dictionary','قاموس'],['hymns','ترنيمة']])for(const x of l[k]||[]){const title=x.title||x.term||'',body=x.body||x.definition||x.lyrics||x.summary||'';if((title+body).includes(q))out.push([label+': '+title,body])}
 const cat=await window.SCOCBibleOffline.getBundledCatalog();for(const v of await window.SCOCBibleOffline.searchBundled('AVD',q,cat.books,30))out.push([cat.books.find(b=>b.id===v.book_id).name_ar+' '+v.chapter_number+':'+v.verse_number,v.verse_text])}catch(_){}
 R.innerHTML=out.length?'':'<p class="empty">لا توجد نتائج.</p>';for(const [t,b] of out.slice(0,60)){const d=el('details',{className:'card'});d.append(el('summary',{textContent:t}),el('p',{textContent:b,style:'white-space:pre-wrap'}));R.appendChild(d)}};
/* kids: topics and quiz */
const Q=[['الخليقة','من خلق العالم؟',['الله','الإنسان','الحيوانات']],['الطاعة','ماذا بنى نوح؟',['سفينة','برجاً','بيتاً']],['الشجاعة','بمن وثق داود؟',['بالله','بسيفه','بطوله']],['الطاعة','من ابتلع يونان؟',['حوت','أسد','تمساح']],['الثقة','ماذا هدّأ يسوع؟',['العاصفة','الجمل','النار']],['المحبة','ماذا فعل السامري؟',['ساعد الجريح','مضى في طريقه','نام']]];
const cards=[...document.querySelectorAll('#page-kids .x-card')];
if(cards.length){const sel=el('select',{className:'search',ariaLabel:'الموضوع'});sel.append(new Option('كل المواضيع',''),...[...new Set(Q.map(q=>q[0]))].map(t=>new Option(t,t)));cards[0].before(sel);
 sel.onchange=()=>cards.forEach((c,i)=>c.hidden=!!sel.value&&Q[i][0]!==sel.value);
 cards.forEach((c,i)=>{const [,q,a]=Q[i],box=el('div',{},'<p><b>اختبر نفسك: </b>'+q+'</p>'),msg=el('p',{ariaLive:'polite'});const order=[0,1,2].map(k=>(k+i)%3);for(const k of order){const b=el('button',{type:'button',className:'btn soft',textContent:a[k]});b.onclick=()=>msg.textContent=k?'حاول مرة أخرى 🙂':'أحسنت! ⭐';box.appendChild(b)}box.appendChild(msg);c.appendChild(box)})}
/* support help */
function help(){const sup=$('#page-support .container');if(!sup||$('#sS'))return;const box=el('div',{className:'card'},'<h3>مساعدة استخدام التطبيق</h3>'+[['كيف أقرأ دون إنترنت؟','الكتاب المقدس بالعربية والإنجليزية محفوظ داخل التطبيق.'],['كيف أضيف ترانيمي؟','من «مشغّل الترانيم» اضغط إضافة ملفات صوتية واختر الملفات.'],['كيف أشارك آية؟','اضغط مطولاً على الآية، أو اضغط 🖼 لمشاركتها كصورة.'],['أين تُحفظ ملاحظاتي؟','على هاتفك فقط. خذ نسخة احتياطية من صفحة «ملاحظاتي» قبل حذف التطبيق.']].map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+
 '<h3>بلاغ أو اقتراح</h3><select id="sT" class="search"><option>مشكلة تقنية</option><option>اقتراح</option><option>تواصل مع الإدارة</option></select><textarea id="sM" class="search" maxlength="1500" placeholder="اكتب رسالتك دون معلومات حساسة"></textarea><button type="button" class="btn primary" id="sS">إرسال عبر تطبيق تختاره</button><p id="sR" aria-live="polite"></p><p><a href="./privacy.html">سياسة الخصوصية</a> · <a href="./delete-account.html">حذف الحساب والبيانات</a></p><h3>ادعم الخدمة</h3><p>صلِّ، أو تطوّع بوقتك، لخدمة الأطفال والطلاب وكبار السن وخدمات الكنيسة.</p><button type="button" class="btn soft" data-page="service">فرص التطوع</button>');
 (sup.querySelector('.page-title')||sup.firstChild).after(box);
 $('#sS').onclick=async()=>{const m=$('#sM').value.trim(),R=$('#sR');if(!m){R.textContent='اكتب الرسالة أولاً.';return}const d={title:'SCOC Bahri',text:'SCOC Bahri 5.0 — '+$('#sT').value+'\n'+m};try{const s=window.Capacitor?.Plugins?.Share;if(s)await s.share(d);else if(navigator.share)await navigator.share(d);else await navigator.clipboard.writeText(d.text);R.textContent='جُهّزت الرسالة. أرسلها إلى أحد مسؤولي الكنيسة.'}catch(_){R.textContent='لم تُرسل الرسالة.'}}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',help,{once:true});else help();window.addEventListener('load',help);document.addEventListener('click',e=>{if(e.target.closest('[data-page="support"]'))help()});
const grid=$('.scoc-grid');if(grid)for(const [p,i,t] of [['journey','🌅','رحلة اليوم'],['find','🔎','بحث'],['support','🤝','الدعم'],['about-app','ℹ️','حول']])grid.appendChild(el('button',{type:'button'},'<i>'+i+'</i><b>'+t+'</b>')).dataset.page=p;
document.addEventListener('click',e=>{if(e.target.closest('[data-page="journey"]'))journey().catch(()=>day.textContent='تعذر تحميل رحلة اليوم.')});
})();
