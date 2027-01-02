(function(){'use strict';
const el=(t,p,h)=>{const e=document.createElement(t);Object.assign(e,p);if(h!=null)e.innerHTML=h;return e},$=s=>document.querySelector(s);
const sec=el('section',{className:'page',id:'page-rooms'},'<div class="container"><div class="page-title"><h1>غرف المجتمع</h1></div><div></div></div>');$('main').appendChild(sec);
const box=sec.firstChild.lastChild,db=()=>supabaseClient,T=t=>db().from('ccs_room'+t);let me,msg;
const say=t=>{if(msg)msg.textContent=t};
const btn=(t,f,c='btn soft')=>{const b=el('button',{type:'button',className:c,textContent:t});b.onclick=async()=>{b.disabled=true;try{await f()}catch(e){say('تعذر التنفيذ: '+(e.message||'تحقق من الاتصال'))}b.disabled=false};return b};
const ok=async q=>{const r=await q;if(r.error)throw r.error;return r.data};
const card=(...n)=>{const c=el('div',{className:'card rm'});c.append(...n);box.appendChild(c);return c};
const inp=(ph,type='text')=>el('input',{className:'search',placeholder:ph,type,dir:'auto'}),txt=(t,tag='p')=>el(tag,{textContent:t,dir:'auto'});
const reset=()=>{box.innerHTML='';msg=el('p',{ariaLive:'polite'});box.appendChild(msg)};
async function home(){reset();if(typeof supabaseClient==='undefined'||!navigator.onLine)return say('الغرف تحتاج إلى الإنترنت.');
 me=(await db().auth.getSession()).data.session?.user;if(!me)return login();
 const name=inp('اسمك الذي يظهر للأعضاء');name.value=localStorage.getItem('scoc_roomname')||'';name.oninput=()=>localStorage.setItem('scoc_roomname',name.value.slice(0,60));
 const mine=await ok(T('_members').select('room_id,role,status').eq('user_id',me.id)),rooms=mine.length?await ok(T('s').select('*').in('id',mine.map(m=>m.room_id))):[];
 card(name);for(const m of mine){const r=rooms.find(x=>x.id===m.room_id);if(r&&m.status==='active')card(txt(r.name,'h3'),btn('دخول الغرفة',()=>open(r,m.role),'btn primary'));else card(txt(m.status==='banned'?'تم حظرك من إحدى الغرف.':'طلب انضمام بانتظار موافقة المشرف.'))}
 const n=inp('اسم الغرفة الجديدة');card(txt('إنشاء غرفة','h3'),n,btn('إنشاء',async()=>{if(n.value.trim().length<2)return say('اكتب اسماً.');await ok(T('s').insert({name:n.value.trim()}));home()},'btn primary'));
 const code=inp('رمز الدعوة');card(txt('الانضمام إلى غرفة','h3'),code,btn('إرسال طلب',async()=>{if(!name.value.trim())return say('اكتب اسمك أولاً.');await ok(T('_members').insert({room_id:code.value.trim(),display_name:name.value.trim().slice(0,60)}));home()}));
 card(btn('حذف حسابي نهائياً',async()=>{if(!confirm('سيُحذف حسابك، وكل غرفة تملكها بما فيها من رسائل. لا يمكن التراجع. متابعة؟'))return;const x=await db().functions.invoke('delete-account',{body:{}});if(x.error)return say('تعذر حذف الحساب (حسابات الإدارة لا تُحذف من هنا). تواصل مع الإدارة.');await db().auth.signOut({scope:'local'});localStorage.removeItem('scoc_roomname');await home();say('حُذف حسابك.')}));
 const bl=(await db().from('ccs_user_blocks').select('blocked_id')).data||[];if(bl.length)card(btn('إلغاء حظر الجميع ('+bl.length+')',async()=>{await ok(db().from('ccs_user_blocks').delete().eq('blocker_id',me.id));home()}));
 card(btn('تسجيل الخروج',async()=>{await db().auth.signOut();home()}))}
function login(){const email=inp('البريد الإلكتروني','email'),pass=inp('كلمة المرور (8 أحرف على الأقل)','password');
 const cred=()=>{if(!email.value.includes('@')||pass.value.length<8)throw new Error('أدخل بريداً صحيحاً وكلمة مرور من 8 أحرف.');return{email:email.value.trim(),password:pass.value}};
 card(txt('سجّل الدخول للوصول إلى الغرف','h3'),email,pass,btn('دخول',async()=>{await ok(db().auth.signInWithPassword(cred()));home()},'btn primary'),btn('إنشاء حساب جديد',async()=>{const d=await ok(db().auth.signUp(cred()));if(d.session)home();else say('أرسلنا رسالة تأكيد إلى بريدك. اضغط الرابط فيها ثم عد وسجّل الدخول.')}))}
async function open(r,role){reset();const boss=role==='owner'||role==='admin';
 const members=await ok(T('_members').select('user_id,role,status,display_name').eq('room_id',r.id)),posts=await ok(T('_posts').select('*').eq('room_id',r.id).order('created_at',{ascending:false}).limit(60));
 const hidden=new Set(((await db().from('ccs_user_blocks').select('blocked_id')).data||[]).map(x=>x.blocked_id));
 const who=id=>members.find(m=>m.user_id===id)?.display_name||'عضو';
 card(btn('→ كل الغرف',home),txt(r.name,'h2'),btn('تحديث',()=>open(r,role)),btn('مشاركة رمز الدعوة',async()=>{const t='انضم إلى غرفة «'+r.name+'» في SCOC Bahri. رمز الدعوة:\n'+r.id;const s=window.Capacitor?.Plugins?.Share;if(s)await s.share({text:t}).catch(()=>{});else{await navigator.clipboard.writeText(t);say('نُسخ الرمز.')}}));
 const canPost=boss||r.posting==='all'||(r.posting==='secretary'&&role==='secretary');
 if(canPost){const b=el('textarea',{className:'search',rows:3,maxLength:4000,placeholder:'اكتب رسالتك',dir:'auto'}),k=el('select',{className:'search'});k.append(new Option('منشور','post'));if(role!=='member')k.append(new Option('إعلان','announcement'),new Option('تذكير','reminder'));const at=inp('','datetime-local');
  card(b,k,at,btn('نشر',async()=>{if(!b.value.trim())return;await ok(T('_posts').insert({room_id:r.id,body:b.value.trim(),kind:k.value,remind_at:at.value?new Date(at.value).toISOString():null}));open(r,role)},'btn primary'))}
 if(role==='owner'){const s=el('select',{className:'search'});for(const [v,t] of [['admins','النشر للإدارة فقط'],['secretary','الإدارة والسكرتير'],['all','جميع الأعضاء']])s.append(new Option(t,v));s.value=r.posting;s.onchange=async()=>{const x=await T('s').update({posting:s.value}).eq('id',r.id);if(x.error)say('تعذر الحفظ.');else{r.posting=s.value;say('حُفظ.')}};card(s)}
 for(const p of posts.filter(x=>!hidden.has(x.author_id))){const c=card(el('small',{textContent:({announcement:'📢 ',reminder:'⏰ '}[p.kind]||'')+who(p.author_id)+' · '+new Date(p.remind_at||p.created_at).toLocaleString()}),txt(p.body));c.lastChild.style.whiteSpace='pre-wrap';
  if(boss||p.author_id===me.id)c.append(btn('حذف',async()=>{if(confirm('حذف المنشور؟')){await ok(T('_posts').delete().eq('id',p.id));open(r,role)}}));
  if(p.author_id!==me.id)c.append(btn('إبلاغ',async()=>{const why=prompt('سبب البلاغ');if(why){await ok(T('_reports').insert({room_id:r.id,post_id:p.id,reason:why.slice(0,1000)}));say('أُرسل البلاغ إلى المشرفين.');scrollTo(0,0)}}),btn('حظر الكاتب',async()=>{if(confirm('لن ترى منشوراته بعد الآن. متابعة؟')){await ok(db().from('ccs_user_blocks').insert({blocked_id:p.author_id}));open(r,role)}}))}
 if(boss){const rep=await ok(T('_reports').select('reason,created_at').eq('room_id',r.id).limit(20));if(rep.length)card(txt('البلاغات','h3'),...rep.map(x=>txt(x.reason)))}
 const set=(u,v)=>async()=>{await ok(T('_members').update(v).eq('room_id',r.id).eq('user_id',u));open(r,role)};
 const list=card(txt('الأعضاء ('+members.filter(m=>m.status==='active').length+')','h3'));
 for(const m of members){const row=el('div',{className:'rm-row'});row.append(txt((m.display_name||'عضو')+' · '+({owner:'المالك',admin:'مشرف',secretary:'سكرتير',member:'عضو'}[m.role])+(m.status==='pending'?' · ينتظر':m.status==='banned'?' · محظور':''),'span'));
  if(boss&&m.user_id!==me.id&&m.role!=='owner'&&(role==='owner'||m.role!=='admin')){row.append(m.status==='active'?btn('حظر',set(m.user_id,{status:'banned'})):btn('قبول',set(m.user_id,{status:'active'})));if(role==='owner'&&m.status==='active')for(const [v,t] of [['admin','مشرف'],['secretary','سكرتير'],['member','عضو']])if(v!==m.role)row.append(btn(t,set(m.user_id,{role:v})))}
  list.appendChild(row)}
 if(role!=='owner')card(btn('مغادرة الغرفة',async()=>{await ok(T('_members').delete().eq('room_id',r.id).eq('user_id',me.id));home()}))}
const sp=window.showPage;window.showPage=function(n,...a){const x=sp.call(this,n,...a);if(n==='rooms')home().catch(e=>say('تعذر التحميل: '+e.message));return x};
const add=()=>{const g=$('.scoc-grid');if(!g||$('#rmTile'))return;const b=el('button',{type:'button',id:'rmTile',className:'v6-cont',textContent:'👥 غرف المجتمع'});b.dataset.page='rooms';g.after(b)};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add,{once:true});else add();
document.head.appendChild(el('style',{},'.rm{margin:10px 0}.rm .btn{margin:4px}.rm-row{display:flex;flex-wrap:wrap;align-items:center;gap:4px;border-bottom:1px solid var(--line);padding:6px 0}.rm-row span{flex:1}'));
})();
