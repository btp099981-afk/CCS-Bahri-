(()=> {
 'use strict';
 const client=()=>window.SCOCAdminClient;
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const hash=async value=>{const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));return Array.from(new Uint8Array(d)).map(x=>x.toString(16).padStart(2,'0')).join('')};
 const code=()=>String(crypto.getRandomValues(new Uint32Array(1))[0]%10000000000).padStart(10,'0');
 const memberNumber=()=> 'BH-'+Date.now().toString(36).toUpperCase()+'-'+code().slice(-4);
 async function render(){
  const host=document.getElementById('ccs-content'),db=client();
  if(!host||!db)return;
  host.innerHTML='<p>جارٍ تحميل سجل عضوية الكنيسة...</p>';
  const authResult=await db.auth.getUser(),auth=authResult.data;
  const profileResult=auth?.user?await db.from('ccs_profiles').select('role,is_active').eq('id',auth.user.id).maybeSingle():{data:null};
  if(profileResult.data?.role!=='admin'||profileResult.data.is_active===false){host.innerHTML='<p>هذه الصفحة للمسؤول المعتمد فقط.</p>';return;}
  const result=await db.from('ccs_church_members').select('id,member_number,full_name,google_email,linked_user_id,status,created_at').order('created_at',{ascending:false}).limit(1000);
  if(result.error){host.innerHTML='<p>تعذر تحميل سجل العضوية: '+esc(result.error.message)+'</p>';return;}
  host.innerHTML='<section class="ccs-panel"><h3>سجل أعضاء كنيسة المسيح – محلية بحري</h3><p class="muted">هذا السجل خاص بالإدارة. رقم العضوية فريد ولا يعتمد النظام على تشابه الأسماء. إذا أدخلت بريد Google الصحيح المعتمد للعضو فسيُربط حسابه تلقائياً عند تسجيل الدخول. وإذا لم يتوفر البريد، أنشئ رمز ربط لمرة واحدة وسلّمه للعضو مباشرة.</p><form id="scoc-member-add" class="ccs-grid"><input id="scoc-member-no" maxlength="40" placeholder="رقم عضوية (اختياري – يُنشأ تلقائياً إن تركته فارغاً)"><input id="scoc-member-name" required maxlength="160" placeholder="الاسم الكامل كما في سجل الكنيسة"><input id="scoc-member-google" type="email" placeholder="بريد Google المعتمد (اختياري)"><button type="submit">إضافة عضو واحد</button></form><hr><p class="muted">أو ارفع ملف CSV بالأعمدة: member_number, full_name, google_email. البريد اختياري، ويمكن تركه فارغاً.</p><input id="scoc-member-csv" type="file" accept=".csv,text/csv"><button type="button" id="scoc-import-csv">استيراد قائمة الأعضاء</button><p id="scoc-import-result" class="muted" role="status"></p><p id="scoc-member-result" role="status" class="muted"></p><div id="scoc-member-claim-code" hidden class="ccs-item"></div></section><section class="ccs-panel"><h3>الأعضاء المسجلون ('+(result.data?.length||0)+')</h3><p class="muted">الحالة توضح إن كان الحساب مرتبطاً. لا تظهر هذه القائمة إلا للإدارة.</p><div class="ccs-list">'+(result.data||[]).map(renderRow).join('')+'</div></section>';
  const form=host.querySelector('#scoc-member-add');
  form.onsubmit=async ev=>{
   ev.preventDefault();
   const number=host.querySelector('#scoc-member-no').value.trim()||memberNumber(),name=host.querySelector('#scoc-member-name').value.trim(),email=host.querySelector('#scoc-member-google').value.trim().toLowerCase()||null;
   if(!number||!name)return;
   const oneTime=code(),claimHash=await hash(oneTime);
   const {error}=await db.from('ccs_church_members').insert({member_number:number,full_name:name,google_email:email,claim_code_hash:claimHash,claim_expires_at:new Date(Date.now()+7*86400000).toISOString(),created_by:auth.user.id});
   const message=host.querySelector('#scoc-member-result');
   if(error){message.textContent='تعذرت الإضافة: '+error.message;return;}
   const box=host.querySelector('#scoc-member-claim-code');box.hidden=false;
   box.innerHTML='<b>رمز الربط لمرة واحدة</b><p>سلّم هذا الرمز للعضو مباشرة. لا يُحفظ الرمز بصورته الأصلية، وينتهي بعد 7 أيام أو بعد استخدامه.</p><strong dir="ltr" style="font-size:1.5rem;letter-spacing:.15em">'+esc(oneTime)+'</strong><button type="button" id="scoc-copy-member-code">نسخ الرمز</button>';
   box.querySelector('#scoc-copy-member-code').onclick=async()=>{try{await navigator.clipboard.writeText(oneTime);message.textContent='تم نسخ رمز الربط.'}catch(_){message.textContent='انسخ الرمز يدوياً.'}};
   message.textContent='رقم العضوية: '+number+' · '+(email?'سيرتبط الحساب تلقائياً إذا كان بريد Google مطابقاً ومؤكداً. ':'')+'أعطِ رمز الربط للعضو شخصياً كخيار تحقق بديل.';
   form.reset();await refreshRows();
  };
  const importButton=host.querySelector('#scoc-import-csv');
  importButton.onclick=async()=>{
   const file=host.querySelector('#scoc-member-csv').files?.[0],status=host.querySelector('#scoc-import-result');
   if(!file){status.textContent='اختر ملف CSV أولاً.';return;}
   status.textContent='جارٍ قراءة القائمة...';
   const matrix=parseCSV(await file.text());
   if(!matrix.length){status.textContent='الملف فارغ أو غير صالح.';return;}
   const header=matrix[0].map(x=>String(x||'').trim().toLowerCase());
   const hasHeader=header.some(x=>/member_number|full_name|google_email|رقم العضوية|الاسم|بريد/i.test(x));
   const colNumber=hasHeader?header.findIndex(x=>/member_number|رقم العضوية/i.test(x)):0;
   const colName=hasHeader?header.findIndex(x=>/full_name|الاسم/i.test(x)):(matrix[0].length===1?0:1);
   const colEmail=hasHeader?header.findIndex(x=>/google_email|email|بريد/i.test(x)):2;
   const rowsToImport=matrix.slice(hasHeader?1:0);
   const issued=[],errors=[];let added=0;
   for(const row of rowsToImport){
    let number=colNumber>=0?String(row[colNumber]||'').trim():'';
    let name=colName>=0?String(row[colName]||'').trim():'';
    let email=colEmail>=0?String(row[colEmail]||'').trim().toLowerCase()||null:null;
    if(!name)continue;
    if(!number)number=memberNumber();
    const oneTime=code(),claimHash=await hash(oneTime);
    const {error}=await db.from('ccs_church_members').insert({member_number:number,full_name:name,google_email:email,claim_code_hash:claimHash,claim_expires_at:new Date(Date.now()+7*86400000).toISOString(),created_by:auth.user.id});
    if(error){errors.push(number+': '+error.message);continue;}
    added++;issued.push([number,name,oneTime,email||'']);
   }
   if(issued.length){
    const csv=['member_number,full_name,one_time_claim_code,google_email',...issued.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(','))].join('\n');
    const blob=new Blob(['\\ufeff'+csv],{type:'text/csv;charset=utf-8'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='SCOC-Bahri-private-member-claim-codes.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
   }
   status.textContent='تمت إضافة '+added+' عضواً. تم تنزيل ملف رموز الربط؛ احتفظ به سرياً وسلّم كل رمز لصاحبه فقط.'+(errors.length?' تعذّر استيراد '+errors.length+' سجل: '+errors.slice(0,4).join(' | '):'');
   await refreshRows();
  };
  function parseCSV(input){
   const rows=[];let row=[],cell='',quoted=false;
   for(let i=0;i<input.length;i++){
    const ch=input[i],next=input[i+1];
    if(ch==='"'&&quoted&&next==='"'){cell+='"';i++}
    else if(ch==='"')quoted=!quoted;
    else if((ch===','||ch==='\t')&&!quoted){row.push(cell.trim());cell=''}
    else if((ch==='\n'||ch==='\r')&&!quoted){if(ch==='\r'&&next==='\n')i++;row.push(cell.trim());if(row.some(x=>x!==''))rows.push(row);row=[];cell=''}
    else cell+=ch;
   }
   row.push(cell.trim());if(row.some(x=>x!==''))rows.push(row);return rows;
  }
  async function refreshRows(){
   const q=await db.from('ccs_church_members').select('id,member_number,full_name,google_email,linked_user_id,status,created_at').order('created_at',{ascending:false}).limit(1000);
   if(q.error)return;
   const list=host.querySelector('.ccs-list');if(list)list.innerHTML=(q.data||[]).map(renderRow).join('')||'<p class="muted">لم تتم إضافة أعضاء بعد.</p>';
   const heading=host.querySelectorAll('.ccs-panel h3')[1];if(heading)heading.textContent='الأعضاء المسجلون ('+q.data.length+')';
   bindActions();
  }
  function renderRow(m){
   return '<article class="ccs-item"><b>'+esc(m.full_name)+'</b><p class="muted">رقم العضوية: '+esc(m.member_number)+' · '+(m.linked_user_id?'مرتبط بحساب Google':'لم يُربط بعد')+' · '+esc(m.google_email||'لم يُسجل بريد Google')+'</p><div class="ccs-control-actions"><span>'+(m.status==='active'?'عضوية فعالة':'عضوية موقوفة')+'</span><button type="button" data-member-toggle="'+esc(m.id)+'" data-next-status="'+(m.status==='active'?'inactive':'active')+'">'+(m.status==='active'?'إيقاف العضوية':'إعادة التفعيل')+'</button>'+(m.linked_user_id?'<button type="button" class="ccs-danger" data-member-unlink="'+esc(m.id)+'">فصل الحساب المرتبط</button>':'')+'</div></article>';
  }
  function bindActions(){
   host.querySelectorAll('[data-member-toggle]').forEach(b=>b.onclick=async()=>{const {error}=await db.from('ccs_church_members').update({status:b.dataset.nextStatus,updated_at:new Date().toISOString()}).eq('id',b.dataset.memberToggle);if(error)alert('تعذر تحديث العضوية: '+error.message);else await refreshRows()});
   host.querySelectorAll('[data-member-unlink]').forEach(b=>b.onclick=async()=>{if(!confirm('هل تريد فصل حساب Google المرتبط؟ سيحتاج العضو إلى إعادة التحقق من هويته.'))return;const {error}=await db.from('ccs_church_members').update({linked_user_id:null,linked_at:null,updated_at:new Date().toISOString()}).eq('id',b.dataset.memberUnlink);if(error)alert('تعذر فصل الحساب: '+error.message);else await refreshRows()});
  }
  bindActions();
 }
 window.SCOCChurchMembership={render};
})();