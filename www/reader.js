(function(){'use strict';
const el=(t,p,h)=>{const e=document.createElement(t);Object.assign(e,p);if(h!=null)e.innerHTML=h;return e},$=s=>document.querySelector(s),main=$('main');
function page(id,title){const s=el('section',{className:'page',id:'page-'+id},'<div class="container"><div class="page-title"><h1>'+title+'</h1></div></div>');main.appendChild(s);const c=s.firstChild,b=el('button',{type:'button',className:'btn soft',textContent:'→ رجوع'});b.onclick=()=>window.showPage('hub');c.prepend(b);return c}
function build(){const root=$('#page-bible'),passage=$('#publicBiblePassage'),book=$('#publicBibleBook'),ch=$('#publicBibleChapter');if(!root||!passage||root.dataset.reader)return;root.dataset.reader=1;
 /* separate windows */
 const searchCard=$('#publicBibleSearch')?.closest('.card');if(searchCard)page('bsearch','البحث في الكتاب').appendChild(searchCard);
 const study=$('#publicBibleStudyTools'),word=page('bword','قاموس الكتاب'),comm=page('bcomm','تفسير الكتاب'),where=el('p',{className:'muted',id:'rdWhere'});
 if(study){const [w,x]=study.children;if(w)word.appendChild(w);comm.appendChild(where);if(x)comm.appendChild(x)}
 const ed=$('#scoc-bible-editor-panel');if(ed)comm.appendChild(ed);
 /* reader bar */
 const bar=el('div',{id:'rdBar'}),hubB=el('button',{type:'button',ariaLabel:'أدوات الكتاب',textContent:'☰'}),aa=el('button',{type:'button',ariaLabel:'إعدادات القراءة',textContent:'Aa'});
 hubB.onclick=()=>window.showPage('hub');bar.append(hubB,book,ch,aa);passage.before(bar);
 /* settings sheet */
 const sheet=el('div',{id:'rdSheet',hidden:true}),panel=el('div'),close=el('button',{type:'button',className:'btn primary',textContent:'تم'});
 for(const id of ['publicBibleTranslationSelect','scocBibleSettings','publicBibleListen','publicBibleStop','scocShareWholeChapter','publicBibleDownloadAll','publicBibleOfflineStatus','publicBibleTranslation']){const n=$('#'+id);if(n)panel.appendChild(n)}
 panel.appendChild(close);sheet.appendChild(panel);document.body.appendChild(sheet);
 aa.onclick=()=>{const n=$('#page-bible #scocBibleSettings');if(n){panel.querySelector('#scocBibleSettings')?.remove();panel.insertBefore(n,close)}sheet.hidden=false};sheet.onclick=e=>{if(e.target===sheet||e.target===close||e.target.id==='publicBibleListen')sheet.hidden=true};
 /* side navigation and swipe */
 const turn=d=>{const b=$(d>0?'#publicBibleNext':'#publicBiblePrev');if(b){b.click();scrollTo({top:0})}};
 for(const [id,t,d,label] of [['rdNext','‹',1,'الإصحاح التالي'],['rdPrev','›',-1,'الإصحاح السابق']]){const b=el('button',{type:'button',id,textContent:t,ariaLabel:label});b.onclick=()=>turn(d);root.appendChild(b)}
 let x,y;passage.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
 passage.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.8)turn(dx>0?1:-1)},{passive:true});
 document.head.appendChild(el('style',{},`#page-bible .page-title,#page-bible .toolbar,#page-bible #scoc-verse-actions,#page-bible #scocBibleShareTools,#page-bible #publicBibleStudyTools,#page-bible #scocBibleSettings,#page-bible .container>.grid,#page-bible #publicBibleAudio:empty{display:none!important}
#page-bible .container{padding-inline:6px}#page-bible .card{border:0;box-shadow:none;background:none;padding:0 8px}#page-bible .container>.btn:first-child{display:none}
#rdBar{position:sticky;top:0;z-index:40;display:flex;gap:6px;padding:8px 0;background:var(--surface)}#rdBar button{min-width:44px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--text);font:inherit;font-weight:800}#rdBar select{flex:1;min-width:0;margin:0;padding:8px}
#publicBiblePassage{min-height:70vh;padding:0 22px 40px}#publicBibleBook{flex:1.5!important}#publicBiblePassage .bible-verse{border:0!important;box-shadow:none}
#rdPrev,#rdNext{position:fixed;top:52%;z-index:35;width:24px;height:60px;border:0;background:#102d5655;color:#fff;font-size:26px}#rdPrev{right:0;border-radius:14px 0 0 14px}#rdNext{left:0;border-radius:0 14px 14px 0}
#rdSheet{position:fixed;inset:0;z-index:200;background:#0008;display:flex;align-items:flex-end}#rdSheet[hidden]{display:none}#rdSheet>div{width:100%;max-height:75vh;overflow:auto;background:var(--surface);color:var(--text);border-radius:22px 22px 0 0;padding:16px 16px calc(24px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px}`));
 const sp=window.showPage;window.showPage=function(n,...a){sheet.hidden=true;if(n==='bcomm')where.textContent='شروح: '+($('#publicBiblePassage h2')?.textContent||'افتح إصحاحاً من القارئ أولاً');
  if((n==='bsearch'||n==='bword'||n==='bcomm')&&!passage.querySelector('.bible-verse'))sp.call(this,'bible');return sp.call(this,n,...a)}}
/* platform gate: e-mail sign in and a way out */
function gate(){const g=$('#ccs-member-gate'),cardEl=g?.querySelector('.ccs-gate-card');if(!cardEl||$('#gtEmail'))return;
 const inp=(id,type,ph)=>el('input',{id,type,placeholder:ph,className:'search',autocomplete:type}),email=inp('gtEmail','email','البريد الإلكتروني'),pass=inp('gtPass','password','كلمة المرور');
 const msg=el('p',{ariaLive:'polite'}),go=el('button',{type:'button',className:'btn gold',textContent:'دخول'}),close=el('button',{type:'button',className:'btn soft',textContent:'✕ العودة للتطبيق'});
 go.onclick=async()=>{if(!email.value||!pass.value)return msg.textContent='أدخل البريد وكلمة المرور.';go.disabled=true;msg.textContent='جارٍ التحقق...';
  try{const r=await supabaseClient.auth.signInWithPassword({email:email.value.trim(),password:pass.value});if(r.error)throw r.error;location.reload()}catch(_){msg.textContent='تعذر الدخول. تحقق من البيانات والاتصال.';go.disabled=false}};
 close.onclick=()=>g.style.display='none';
 $('#ccs-gate-google')?.remove();$('#ccs-google-login')?.remove();
 $('#ccs-gate-message').textContent='منصة الأعضاء: سجّل الدخول بحسابك. بقية التطبيق مفتوح دون حساب.';
 $('#ccs-gate-message').after(email,pass,go,msg);cardEl.prepend(close);
 const back=window.__scocHandleAndroidBack;window.__scocHandleAndroidBack=()=>{if(getComputedStyle(g).display!=='none'){g.style.display='none';return true}const s=$('#rdSheet');if(s&&!s.hidden){s.hidden=true;return true}return back?back():false}}
const init=()=>{build();gate()};window.addEventListener('load',init);
})();
