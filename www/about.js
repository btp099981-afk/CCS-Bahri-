(function(){'use strict';
const el=(t,p,h)=>{const e=document.createElement(t);Object.assign(e,p);if(h!=null)e.innerHTML=h;return e},$=s=>document.querySelector(s),KEY='about_content';
const F=[['description','وصف التطبيق ونبذة عنه',1],['welcome','رسالة الترحيب',1],['vision','الرؤية',1],['mission','الرسالة والأهداف',1],['owner','الملكية والإشراف'],['church','الجهة أو الكنيسة'],['release','ملاحظات الإصدار',1],['copyright','حقوق النشر'],['privacy','سياسة الخصوصية',1],['terms','شروط الاستخدام',1],['english','About (English)',1],['faq','الأسئلة الشائعة: كل سطر «سؤال | جواب»',1],
['email','البريد الإلكتروني'],['phone','رقم الهاتف (بمفتاح الدولة)'],['whatsapp','WhatsApp (رقم بمفتاح الدولة)'],['website','الموقع الرسمي'],['facebook','Facebook'],['instagram','Instagram'],['youtube','YouTube'],['other','روابط أخرى: كل سطر «الاسم | الرابط»',1]];
const label=k=>F.find(f=>f[0]===k)[1],db=()=>typeof supabaseClient!=='undefined'?supabaseClient:null;
let data={},admin=false;try{data=JSON.parse(localStorage.getItem('scoc_about'))||{}}catch(_){}
const https=u=>/^https:\/\/[^\s]+\.[^\s]+$/i.test(u),num=v=>v.replace(/[\s()-]/g,'');
function links(d){const out=[];if(d.email)out.push(['البريد','mailto:'+d.email]);if(d.phone)out.push(['اتصال','tel:'+num(d.phone)]);if(d.whatsapp)out.push(['WhatsApp','https://wa.me/'+num(d.whatsapp).replace('+','')]);
 for(const k of ['website','facebook','instagram','youtube'])if(d[k]&&https(d[k]))out.push([k==='website'?'الموقع':label(k),d[k]]);
 for(const l of (d.other||'').split('\n')){const [n,u]=l.split('|').map(x=>(x||'').trim());if(n&&u&&https(u))out.push([n,u])}return out}
function invalid(d){const bad=[];if(d.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))bad.push(label('email'));for(const k of ['phone','whatsapp'])if(d[k]&&!/^\+?\d{7,15}$/.test(num(d[k])))bad.push(label(k));
 for(const k of ['website','facebook','instagram','youtube'])if(d[k]&&!https(d[k]))bad.push(label(k));if((d.other||'').split('\n').some(l=>l.trim()&&!https((l.split('|')[1]||'').trim())))bad.push('روابط أخرى');return bad}
function content(d){const box=el('div');
 for(const [k] of F.slice(0,11))if(d[k]){const c=el('div',{className:'card ab-card'});c.append(el('h3',{textContent:label(k)}),el('p',{textContent:d[k],dir:'auto',style:'white-space:pre-wrap'}));box.appendChild(c)}
 const faq=(d.faq||'').split('\n').filter(l=>l.includes('|'));if(faq.length){const c=el('div',{className:'card ab-card'},'<h3>الأسئلة الشائعة</h3>');for(const l of faq){const i=l.indexOf('|'),q=el('details');q.append(el('summary',{textContent:l.slice(0,i)}),el('p',{textContent:l.slice(i+1)}));c.appendChild(q)}box.appendChild(c)}
 const L=links(d);if(L.length){const c=el('div',{className:'card ab-card'},'<h3>تواصل معنا</h3>');for(const [t,u] of L)c.appendChild(el('a',{className:'btn soft',textContent:t,href:u,target:'_blank',rel:'noopener'}));box.appendChild(c)}return box}
function render(){for(const id of ['page-about-app','page-support']){const host=$('#'+id+' .container');if(!host)continue;host.querySelector(':scope>.ab-root')?.remove();
 const root=el('div',{className:'ab-root'}),d=id==='page-support'?Object.fromEntries(['faq','email','phone','whatsapp','website','facebook','instagram','youtube','other'].map(k=>[k,data[k]])):data;root.appendChild(content(d));
 if(admin&&id==='page-about-app'){const b=el('button',{type:'button',className:'btn primary',textContent:'✏️ تحرير حول التطبيق والتواصل'});b.onclick=()=>edit(root);root.prepend(b)}host.appendChild(root)}}
function edit(root){root.innerHTML='';const inputs={};for(const [k,t,big] of F){const i=el(big?'textarea':'input',{className:'search',value:data[k]||'',dir:'auto'});if(big)i.rows=3;inputs[k]=i;const w=el('label',{style:'display:block'},'<b></b>');w.firstChild.textContent=t;w.appendChild(i);root.appendChild(w)}
 const msg=el('p',{ariaLive:'polite'}),prev=el('div'),read=()=>Object.fromEntries(Object.entries(inputs).map(([k,i])=>[k,i.value.trim()]));
 const btn=(t,f,c='btn soft')=>{const b=el('button',{type:'button',className:c,textContent:t});b.onclick=f;root.appendChild(b)};
 const check=()=>{const bad=invalid(read());msg.textContent=bad.length?'صحّح: '+bad.join('، '):'';return !bad.length};
 btn('معاينة',()=>{if(check()){prev.innerHTML='';prev.appendChild(content(read()))}});
 btn('نشر',async()=>{if(!check()||!confirm('نشر التعديلات لجميع المستخدمين؟'))return;const d=read();msg.textContent='جارٍ الحفظ...';try{const {error}=await db().from('ccs_site_settings').upsert({setting_key:KEY,setting_value:d,updated_at:new Date().toISOString()},{onConflict:'setting_key'});if(error)throw error;data=d;localStorage.setItem('scoc_about',JSON.stringify(d));render()}catch(e){msg.textContent='تعذر الحفظ: '+(e.message||'تحقق من الاتصال')}},'btn primary');
 btn('إلغاء',render);root.append(msg,prev)}
async function load(){render();const c=db();if(!c||!navigator.onLine)return;try{const r=await c.from('ccs_site_settings').select('setting_value').eq('setting_key',KEY).maybeSingle();if(!r.error&&r.data){data=r.data.setting_value||{};localStorage.setItem('scoc_about',JSON.stringify(data))}const a=await c.rpc('ccs_is_admin');admin=a.data===true}catch(_){}
 if(!$('.ab-root textarea'))render()}
window.addEventListener('click',e=>{if(e.target.closest('[data-page="about-app"],[data-page="support"],[data-page="about"]'))load()});
const sp=window.showPage;window.showPage=function(n,...r){const x=sp.call(this,n,...r);if(n==='about-app'||n==='support')load();return x};
document.head.appendChild(el('style',{},'.ab-card{margin:12px 0}.ab-card .btn{margin:4px}'));
window.addEventListener('load',load);
})();
