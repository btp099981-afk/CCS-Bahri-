/* SCOC Bahri member inbox, admin broadcast and app feedback.
   Requires the secure SQL migration SCOC_Bahri_Messaging_Feedback.sql. */
(() => {
  'use strict';
  const PROJECT_URL = 'https://nlppdubxifkoniucbdkw.supabase.co';
  const PUBLIC_KEY = 'sb_publishable_ub2QRb5QWDodPjeJQz4_Mg_6xKN-ULZ';
  const $ = (id) => document.getElementById(id);
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  })[c]);
  let db = null, user = null, profile = null, busy = false, inboxChannel = null;

  function style() {
    if ($('scoc-member-center-style')) return;
    const s = document.createElement('style');
    s.id = 'scoc-member-center-style';
    s.textContent = `
      body.scoc-easy-mode p,body.scoc-easy-mode li,body.scoc-easy-mode label,body.scoc-easy-mode .card p{font-size:16px!important;line-height:2!important}body.scoc-easy-mode button,body.scoc-easy-mode a{min-height:44px}body.scoc-easy-mode *{letter-spacing:normal!important}body.scoc-easy-mode .hero-art{display:none!important}body.scoc-easy-mode .hero-grid{grid-template-columns:1fr!important}body.scoc-easy-mode .grid{grid-template-columns:1fr!important}body.scoc-easy-mode .stats{grid-template-columns:1fr 1fr!important}body.scoc-easy-mode .card{padding:22px!important}body.scoc-easy-mode .navlinks button{font-size:15px!important}body.scoc-easy-mode .reveal{opacity:1!important;transform:none!important}#scoc-inbox-launch{position:fixed;z-index:75;right:16px;bottom:88px;border:0;border-radius:24px;padding:11px 15px;background:#102d56;color:#fff;font:700 12px Cairo,sans-serif;box-shadow:0 8px 25px #102d5650}
      #scoc-inbox-launch b{display:inline-grid;place-items:center;min-width:19px;height:19px;border-radius:20px;background:#d6ad55;color:#102d56;margin-inline-start:5px}
      #scoc-inbox-panel{position:fixed;z-index:100010;right:12px;bottom:140px;width:min(440px,calc(100vw - 24px));max-height:72vh;overflow:auto;background:#fff;color:#17233c;border:1px solid #d9e1ed;border-radius:18px;padding:16px;box-shadow:0 18px 60px #07132955;direction:rtl;font:13px Cairo,sans-serif}
      #scoc-inbox-panel[hidden]{display:none}
      #scoc-inbox-panel h3{margin:5px 0 10px;color:#102d56;font-size:16px}
      #scoc-inbox-panel input,#scoc-inbox-panel textarea,#scoc-inbox-panel select{width:100%;padding:10px;border:1px solid #d9e1ed;border-radius:10px;margin:5px 0;background:#f7f9fc;color:#17233c;font:inherit}
      #scoc-inbox-panel textarea{min-height:78px}
      #scoc-inbox-panel button{border:0;border-radius:10px;padding:9px 12px;background:#246bb5;color:white;font:700 12px Cairo,sans-serif;margin:4px 0}
      #scoc-inbox-panel button.secondary{background:#edf1f8;color:#102d56}
      #scoc-inbox-panel .scoc-msg{border-bottom:1px solid #e4e9f1;padding:10px 0}
      #scoc-inbox-panel .scoc-muted{color:#68758d;font-size:11px}
      #scoc-inbox-panel .scoc-actions{display:flex;gap:7px;flex-wrap:wrap;align-items:center}
      #scoc-feedback{margin-top:18px}
      #scoc-feedback .scoc-feedback-card{background:var(--surface,#fff);border:1px solid var(--line,#d9e1ed);border-radius:18px;padding:18px;margin:12px 0}
      #scoc-feedback .scoc-stars{display:flex;gap:6px;direction:ltr;justify-content:flex-end}
      #scoc-feedback .scoc-stars button{font-size:26px;padding:2px 5px;border:0;background:transparent;color:#d6ad55}
      #scoc-feedback textarea{width:100%;min-height:90px;padding:12px;border:1px solid var(--line,#d9e1ed);border-radius:12px;background:var(--surface,#fff);color:var(--text,#17233c)}
      @media(max-width:620px){#scoc-inbox-launch{right:12px;bottom:calc(108px + env(safe-area-inset-bottom))}#scoc-inbox-panel{bottom:calc(158px + env(safe-area-inset-bottom));max-height:65vh}}
    `;
    document.head.appendChild(s);
  }

  function buildUI() {
    if (!$('scoc-easy-mode')) {
      const easy = document.createElement('button');
      easy.id='scoc-easy-mode'; easy.type='button';
      easy.textContent='Aa وضع القراءة السهلة';
      easy.setAttribute('aria-pressed',localStorage.getItem('scoc_easy_mode')==='1'?'true':'false');
      easy.style.cssText='position:fixed;z-index:74;left:14px;top:calc(90px + env(safe-area-inset-top));border:1px solid #d6ad55;border-radius:22px;padding:9px 12px;background:#fff;color:#102d56;font:700 11px Cairo,sans-serif;box-shadow:0 5px 18px #102d5625';
      document.body.appendChild(easy);
      if(localStorage.getItem('scoc_easy_mode')==='1') document.body.classList.add('scoc-easy-mode');
      easy.onclick=()=>{const on=document.body.classList.toggle('scoc-easy-mode');localStorage.setItem('scoc_easy_mode',on?'1':'0');easy.setAttribute('aria-pressed',String(on));easy.textContent=on?'Aa إيقاف القراءة السهلة':'Aa وضع القراءة السهلة';};
      if(localStorage.getItem('scoc_easy_mode')==='1')easy.textContent='Aa إيقاف القراءة السهلة';
    }
    if (!$('scoc-inbox-launch')) {
      const btn = document.createElement('button');
      btn.id = 'scoc-inbox-launch'; btn.type = 'button';
      btn.innerHTML = '📬 رسائلي <b id="scoc-unread-count">0</b>';
      const panel = document.createElement('section');
      panel.id = 'scoc-inbox-panel'; panel.hidden = true;
      panel.setAttribute('aria-label','صندوق رسائل الكنيسة');
      panel.innerHTML = `
        <div class="scoc-actions" style="justify-content:space-between"><h3>رسائل SCOC Bahri</h3><button class="secondary" id="scoc-inbox-close" type="button">إغلاق</button></div>
        <p class="scoc-muted" id="scoc-inbox-state">جارٍ التحقق من الحساب...</p><div class="scoc-actions"><button class="secondary" id="scoc-notification-permission" type="button">تفعيل تنبيهات هذا الجهاز</button></div>
        <div id="scoc-inbox-list"></div>
        <div id="scoc-broadcast-area" hidden>
          <hr><h3>إرسال رسالة للأعضاء</h3>
          <form id="scoc-broadcast-form">
            <input id="scoc-broadcast-title" maxlength="160" required placeholder="عنوان الرسالة">
            <textarea id="scoc-broadcast-body" maxlength="5000" required placeholder="اكتب رسالة واضحة ومختصرة..."></textarea>
            <select id="scoc-broadcast-audience">
              <option value="all">كل الأعضاء المسجلين</option><option value="member">الأعضاء</option>
              <option value="daily_leader">قادة اليوم</option><option value="ministry_leader">قادة الخدمة</option>
              <option value="pastor">الرعاة</option><option value="publisher">الناشرون</option><option value="admin">الإدارة</option>
            </select>
            <button id="scoc-broadcast-submit" type="submit">إرسال وحفظ في صندوق الرسائل</button>
          </form>
          <p class="scoc-muted" id="scoc-broadcast-status" aria-live="polite"></p><div id="scoc-broadcast-log"></div>
        </div>`;
      document.body.append(btn,panel);
      btn.onclick = async () => { panel.hidden = !panel.hidden; if (!panel.hidden) await refreshInbox(); };
      $('scoc-inbox-close').onclick = () => { panel.hidden = true; };
      $('scoc-notification-permission').onclick = async()=>{
        if(!('Notification' in window)){ $('scoc-inbox-state').textContent='إشعارات النظام غير متاحة في هذه النسخة. ستجد الرسائل داخل صندوق رسائلي عند فتح التطبيق.';return; }
        try{const permission=await Notification.requestPermission();$('scoc-inbox-state').textContent=permission==='granted'?'تم السماح بتنبيهات هذا الجهاز أثناء اتصال التطبيق.':'لم يتم السماح بالتنبيهات؛ ستبقى الرسائل محفوظة في صندوقك.';}
        catch(error){$('scoc-inbox-state').textContent='تعذر طلب الإذن: '+(error.message||error);}
      };
      $('scoc-broadcast-form').onsubmit = sendBroadcast;
    }

    const community = $('page-community');
    if (community && !$('scoc-feedback')) {
      const box = document.createElement('section');
      box.id = 'scoc-feedback';
      box.innerHTML = `
        <div class="scoc-feedback-card">
          <h2 style="margin:0 0 6px">⭐ قيّم تطبيق SCOC Bahri</h2>
          <p class="scoc-muted">رأيك يساعدنا على جعل التطبيق أسهل وأنفع لكل الأعمار. لا تكتب معلومات شخصية أو حساسة.</p>
          <div class="scoc-stars" role="group" aria-label="التقييم من نجمة إلى خمس نجوم">
            ${[1,2,3,4,5].map(n=>`<button type="button" data-rating="${n}" aria-label="${n} من 5">★</button>`).join('')}
          </div>
          <textarea id="scoc-feedback-comment" maxlength="1500" placeholder="اكتب تعليقك أو اقتراحك (اختياري)"></textarea>
          <button type="button" id="scoc-feedback-submit">إرسال التقييم</button>
          <p class="scoc-muted" id="scoc-feedback-status" aria-live="polite"></p>
        </div>
        <div class="scoc-feedback-card"><h3>آراء الأعضاء المنشورة</h3><div id="scoc-feedback-list" class="scoc-muted">جارٍ تحميل التقييمات...</div></div>
        <div class="scoc-feedback-card" id="scoc-feedback-moderation" hidden><h3>مراجعة تعليقات الأعضاء</h3><div id="scoc-feedback-pending"></div></div>`;
      community.querySelector('.container')?.appendChild(box);
      box.querySelectorAll('[data-rating]').forEach(b => b.onclick = () => {
        box.dataset.rating = b.dataset.rating;
        box.querySelectorAll('[data-rating]').forEach(x => x.style.opacity = Number(x.dataset.rating) <= Number(box.dataset.rating) ? '1' : '.35');
      });
      $('scoc-feedback-submit').onclick = submitFeedback;
    }
  }

  function parseCsv(text) {
    const firstLine=String(text).split(/\r?\n/,1)[0]||'';
    const delimiter=(firstLine.split(';').length>firstLine.split(',').length)?';':',';
    const rows=[]; let row=[],cell='',quoted=false;
    for(let i=0;i<text.length;i++){
      const ch=text[i];
      if(quoted){if(ch==='"'&&text[i+1]==='"'){cell+='"';i++;}else if(ch==='"')quoted=false;else cell+=ch;}
      else if(ch==='"')quoted=true;
      else if(ch===delimiter){row.push(cell.trim());cell='';}
      else if(ch==='\n'){row.push(cell.trim());rows.push(row);row=[];cell='';}
      else if(ch!=='\r')cell+=ch;
    }
    if(cell.length||row.length){row.push(cell.trim());rows.push(row);}
    return rows.filter(r=>r.some(v=>v!==''));
  }

  async function enhanceHymnsOffline() {
    const root=document;
    if(!root || !window.SCOCOffline)return;
    const players=root.querySelectorAll('#ccs-content article.ccs-item audio[src], #page-sermons audio[src]');
    for(const audio of players){
      const url=audio.getAttribute('src');
      if(!url || audio.dataset.scocOfflineReady)continue;
      audio.dataset.scocOfflineReady='1';
      const card=audio.closest('article.ccs-item')||audio.parentElement;
      const title=card?.querySelector('b')?.textContent?.trim()||'ترنيمة SCOC Bahri';
      const actions=document.createElement('div');
      actions.className='scoc-actions';
      const download=document.createElement('button');
      download.type='button';download.textContent='تنزيل للاستماع دون إنترنت';
      const play=document.createElement('button');
      play.type='button';play.className='secondary';play.textContent='تشغيل النسخة المحفوظة';
      actions.append(download,play);
      audio.parentElement?.appendChild(actions);
      download.onclick=async()=>{
        download.disabled=true;
        try{
          await window.SCOCOffline.download(url,title);
          download.textContent='تم الحفظ على الجهاز ✓';
          play.disabled=false;
        }catch(error){alert('تعذر تنزيل الترنيمة: '+(error.message||error));}
        finally{download.disabled=false;}
      };
      play.onclick=async()=>{
        try{
          const items=await window.SCOCOffline.listDownloads();
          const saved=items.find(x=>x.url===url);
          if(!saved){alert('لم تُنزّل هذه الترنيمة بعد. اتصل بالإنترنت واضغط تنزيل أولاً.');return;}
          if(audio.dataset.scocBlobUrl)URL.revokeObjectURL(audio.dataset.scocBlobUrl);
          const localUrl=URL.createObjectURL(saved.blob);
          audio.dataset.scocBlobUrl=localUrl;audio.src=localUrl;await audio.play();
        }catch(error){alert('تعذر تشغيل النسخة المحفوظة: '+(error.message||error));}
      };
      try{
        const items=await window.SCOCOffline.listDownloads();
        if(items.some(x=>x.url===url)){download.textContent='الترنيمة محفوظة ✓';play.disabled=false;}
        else play.disabled=true;
      }catch(_){play.disabled=true;}
    }
  }

  function attachMemberRegistry() {
    const root=$('ccs-content');
    if(!root || $('scoc-member-registry') || !root.textContent.includes('إدارة الأعضاء والأدوار')) return;
    if(profile?.role!=='admin') return;
    const card=document.createElement('section');
    card.id='scoc-member-registry';
    card.className='ccs-panel';
    card.innerHTML=`
      <h3>سجل عضوية الكنيسة</h3>
      <p class="muted">استورد قائمة الأعضاء من Excel بعد حفظها بصيغة CSV. الحقول المطلوبة: الاسم الرباعي، رقم الهاتف الدولي، رقم العضوية. لا تظهر هذه البيانات للأعضاء الآخرين.</p>
      <div class="scoc-actions"><button type="button" id="scoc-member-template">تنزيل نموذج CSV</button><button type="button" id="scoc-member-export" class="secondary">تصدير سجل الأعضاء</button><label style="display:inline-flex;align-items:center;gap:8px">اختر ملف CSV <input id="scoc-member-csv" type="file" accept=".csv,text/csv"></label></div>
      <p id="scoc-member-import-status" class="muted" aria-live="polite"></p>
      <input id="scoc-member-search" placeholder="ابحث بالاسم أو رقم العضوية أو الهاتف" aria-label="بحث في سجل الأعضاء">
      <div id="scoc-member-registry-list" class="muted">جارٍ تحميل السجل...</div>`;
    root.appendChild(card);
    $('scoc-member-export').onclick=async()=>{
      const {data,error}=await db.from('ccs_member_registry').select('full_name,phone_e164,membership_number,is_active,user_id').order('full_name');
      if(error){$('scoc-member-import-status').textContent='تعذر التصدير: '+error.message;return;}
      const rows=[['full_name','phone_e164','membership_number','is_active','account_linked'],...(data||[]).map(x=>[x.full_name,x.phone_e164,x.membership_number,x.is_active?'true':'false',x.user_id?'true':'false'])];
      const csv=rows.map(row=>row.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\r\n');
      const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='scoc-member-registry-export.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    };
    $('scoc-member-template').onclick=()=>{
      const csv='full_name,phone_e164,membership_number\nمحمد أحمد علي حسن,+249900000000,SC-0001\n';
      const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='scoc-member-registry-template.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    };
    $('scoc-member-csv').onchange=async e=>{
      const file=e.target.files?.[0]; if(!file)return;
      const status=$('scoc-member-import-status'); status.textContent='جارٍ قراءة الملف والتحقق من البيانات...';
      try{
        const matrix=parseCsv(await file.text());
        if(matrix.length<2)throw new Error('الملف لا يحتوي على سجلات.');
        const header=matrix.shift().map(x=>x.toLowerCase().replace(/[\s_-]/g,''));
        const find=aliases=>header.findIndex(h=>aliases.includes(h));
        const ni=find(['fullname','name','الاسم','الاسم الرباعي','الاسم الرباعي'.replace(/ /g,'')]);
        const pi=find(['phonee164','phone','mobile','الهاتف','رقمالهاتف','رقم الهاتف'.replace(/ /g,'')]);
        const mi=find(['membershipnumber','membernumber','membershipid','رقمالعضوية','رقم العضوية'.replace(/ /g,'')]);
        if(ni<0||pi<0||mi<0)throw new Error('عناوين الأعمدة المطلوبة: full_name, phone_e164, membership_number.');
        const records=matrix.map((r,i)=>{
          const full_name=(r[ni]||'').trim(),phone_e164=(r[pi]||'').replace(/[\s()\-]/g,'').replace(/^00/,'+'),membership_number=(r[mi]||'').trim();
          if(full_name.split(/\s+/).filter(Boolean).length<4||!/^\+[1-9][0-9]{7,14}$/.test(phone_e164)||membership_number.length<2)throw new Error('بيانات غير صالحة في الصف '+(i+2)+'. تحقق من الاسم والهاتف الدولي ورقم العضوية.');
          return {full_name,phone_e164,membership_number,is_active:true};
        });
        if(new Set(records.map(x=>x.membership_number)).size!==records.length)throw new Error('يوجد رقم عضوية مكرر داخل الملف.');
        if(new Set(records.map(x=>x.phone_e164)).size!==records.length)throw new Error('يوجد رقم هاتف مكرر داخل الملف.');
        const {error}=await db.from('ccs_member_registry').upsert(records,{onConflict:'membership_number'});
        if(error)throw error;
        status.textContent='تم استيراد/تحديث '+records.length+' سجل عضوية. لم تُرسل أي رسالة إلى الأعضاء بعد.';
        await renderMemberRegistry();
      }catch(error){status.textContent='لم يتم الاستيراد: '+(error.message||error);}
      finally{e.target.value='';}
    };
    $('scoc-member-search').oninput=renderMemberRegistry;
    renderMemberRegistry();
  }

  async function renderMemberRegistry() {
    const box=$('scoc-member-registry-list'); if(!box||!db||profile?.role!=='admin')return;
    const {data,error}=await db.from('ccs_member_registry').select('id,full_name,phone_e164,membership_number,is_active,user_id').order('full_name').limit(500);
    if(error){box.textContent='تعذر تحميل سجل العضوية. تأكد من تطبيق ملف SCOC_Bahri_Member_Registry.sql.';return;}
    const q=($('scoc-member-search')?.value||'').trim().toLowerCase();
    const rows=(data||[]).filter(x=>(x.full_name+' '+x.phone_e164+' '+x.membership_number).toLowerCase().includes(q));
    box.innerHTML=rows.length?rows.map(x=>`
      <div class="ccs-item"><b>${esc(x.full_name)}</b><p class="muted">${esc(x.membership_number)} · ${esc(x.phone_e164)} · ${x.user_id?'مرتبط بحساب':'لم يُربط بعد'} · ${x.is_active?'نشط':'موقوف'}</p>
      <button type="button" class="secondary" data-member-registry-toggle="${esc(x.id)}" data-active="${x.is_active}">${x.is_active?'إيقاف العضوية':'تفعيل العضوية'}</button></div>`).join(''):'<p>لا توجد سجلات مطابقة.</p>';
    box.querySelectorAll('[data-member-registry-toggle]').forEach(b=>b.onclick=async()=>{
      const {error:err}=await db.from('ccs_member_registry').update({is_active:b.dataset.active!=='true'}).eq('id',b.dataset.memberRegistryToggle);
      if(err)alert('تعذر تحديث العضوية: '+err.message);else renderMemberRegistry();
    });
  }

  async function initClient() {
    if (!window.supabase?.createClient) return;
    db = (typeof supabaseClient !== 'undefined' && supabaseClient) || window.supabase.createClient(PROJECT_URL,PUBLIC_KEY);
    const {data} = await db.auth.getSession();
    user = data?.session?.user || null;
    await loadProfile();
    const memberRoot=$('ccs-content');
    if(memberRoot && !memberRoot.dataset.registryObserver){
      memberRoot.dataset.registryObserver='1';
      new MutationObserver(()=>{attachMemberRegistry();enhanceHymnsOffline();}).observe(memberRoot,{childList:true,subtree:true});
      new MutationObserver(()=>enhanceHymnsOffline()).observe(document.body,{childList:true,subtree:true});
      attachMemberRegistry(); enhanceHymnsOffline();
    }
    db.auth.onAuthStateChange((_event,session) => {
      user = session?.user || null;
      setTimeout(async()=>{await loadProfile(); await refreshInbox(); await loadFeedback(); subscribeInbox();},0);
    });
    subscribeInbox();
    await refreshInbox();
    await loadFeedback();
  }

  async function loadProfile() {
    profile = null;
    if (db && user) {
      const {data} = await db.from('ccs_profiles').select('id,display_name,role,is_active').eq('id',user.id).maybeSingle();
      profile = data || null;
    }
    const admin = profile?.role === 'admin';
    if ($('scoc-broadcast-area')) $('scoc-broadcast-area').hidden = !admin;
    if ($('scoc-feedback-moderation')) $('scoc-feedback-moderation').hidden = !admin;
    if(admin) loadBroadcastLog();
    if(admin && typeof updateAdminCounts==='function') updateAdminCounts();
    if ($('scoc-inbox-state')) $('scoc-inbox-state').textContent = user ? 'صندوق الرسائل المرتبط بحسابك' : 'للاستلام وحفظ الرسائل على حسابك، سجّل الدخول أولاً.';
  }

  function subscribeInbox() {
    if (!db || !user) {
      if (inboxChannel) db?.removeChannel(inboxChannel);
      inboxChannel = null;
      return;
    }
    if (inboxChannel) db.removeChannel(inboxChannel);
    inboxChannel = db.channel('scoc-inbox-' + user.id)
      .on('postgres_changes', {event:'INSERT',schema:'public',table:'ccs_notifications',filter:'user_id=eq.'+user.id}, payload => {
        refreshInbox();
        const notice = payload?.new;
        if (notice && $('scoc-inbox-state')) $('scoc-inbox-state').textContent = 'وصلتك رسالة جديدة: ' + String(notice.title || 'رسالة من الكنيسة').slice(0,100);
        if (notice && 'Notification' in window && Notification.permission === 'granted' && document.hidden) {
          try { new Notification('SCOC Bahri', {body:String(notice.title || 'رسالة جديدة') + ' — افتح صندوق رسائلك'}); } catch (_) {}
        }
      }).subscribe();
  }

  async function refreshInbox() {
    if (!db || !user) {
      if ($('scoc-inbox-list')) $('scoc-inbox-list').innerHTML = '<p class="scoc-muted">سجّل الدخول لعرض رسائل حسابك. تبقى الرسائل محفوظة على الخادم حتى تعود للاتصال.</p>';
      if ($('scoc-unread-count')) $('scoc-unread-count').textContent = '0';
      return;
    }
    const {data,error} = await db.from('ccs_notifications').select('id,title,body,created_at,read_at').eq('user_id',user.id).order('created_at',{ascending:false}).limit(60);
    if (error) { $('scoc-inbox-list').innerHTML = '<p class="scoc-muted">تعذر تحميل الرسائل. تأكد من تطبيق ترحيل قاعدة البيانات.</p>'; return; }
    const items = data || [], unread = items.filter(x=>!x.read_at).length;
    $('scoc-unread-count').textContent = String(unread);
    $('scoc-inbox-list').innerHTML = items.length ? items.map(x=>`
      <article class="scoc-msg"><b>${esc(x.title)}</b><p>${esc(x.body).replace(/\n/g,'<br>')}</p>
      <small class="scoc-muted">${new Date(x.created_at).toLocaleString()}</small>
      ${x.read_at ? '<span class="scoc-muted"> · تمت القراءة</span>' : `<button class="secondary" type="button" data-read-notice="${esc(x.id)}">تحديد كمقروءة</button>`}<button class="secondary" type="button" data-share-notice="${esc(x.id)}">مشاركة</button></article>`).join('') : '<p class="scoc-muted">لا توجد رسائل حتى الآن.</p>';
    $('scoc-inbox-list').querySelectorAll('[data-share-notice]').forEach(b=>b.onclick=async()=>{
      const item=items.find(x=>x.id===b.dataset.shareNotice);if(!item)return;
      try{
        const share=window.Capacitor?.Plugins?.Share;
        if(share?.share) await share.share({title:item.title,text:item.title+'\n'+item.body,dialogTitle:'مشاركة رسالة الكنيسة — اختر Bluetooth إن كان متاحاً'});
        else if(navigator.share) await navigator.share({title:item.title,text:item.body});
        else {await navigator.clipboard.writeText(item.title+'\n'+item.body);$('scoc-inbox-state').textContent='نُسخت الرسالة؛ يمكنك مشاركتها من أي تطبيق.';}
      }catch(error){$('scoc-inbox-state').textContent='تعذرت المشاركة: '+(error.message||error);}
    });
    $('scoc-inbox-list').querySelectorAll('[data-read-notice]').forEach(b=>b.onclick=async()=>{
      const {error:err}=await db.from('ccs_notifications').update({read_at:new Date().toISOString()}).eq('id',b.dataset.readNotice).eq('user_id',user.id);
      if (err) alert('تعذر تحديث حالة الرسالة: '+err.message); else refreshInbox();
    });
  }

  async function loadBroadcastLog() {
    const box=$('scoc-broadcast-log');
    if(!box||!db||profile?.role!=='admin')return;
    const {data,error}=await db.rpc('ccs_list_broadcasts');
    if(error){box.innerHTML='<p class="scoc-muted">سجل الإرسال سيظهر بعد تطبيق ترحيل الرسائل.</p>';return;}
    box.innerHTML='<h3>سجل الرسائل وقراءات الأعضاء</h3>'+((data||[]).length?(data||[]).map(x=>{
      const audience={all:'كل الأعضاء المسجلين',member:'الأعضاء',daily_leader:'قادة اليوم',ministry_leader:'قادة الخدمة',pastor:'الرعاة',publisher:'الناشرون',admin:'الإدارة'}[x.audience]||x.audience;
      return '<article class="scoc-msg"><b>'+esc(x.title)+'</b><p class="scoc-muted">'+esc(audience)+' · '+new Date(x.created_at).toLocaleString()+'</p><p>استلمها في الصندوق: '+Number(x.recipient_count||0)+' · قرأها: '+Number(x.read_count||0)+' · لم يقرأها: '+(Number(x.recipient_count||0)-Number(x.read_count||0))+'</p></article>';
    }).join(''):'<p class="scoc-muted">لا توجد رسائل جماعية مرسلة بعد.</p>');
  }

  async function sendBroadcast(event) {
    event.preventDefault();
    if (!user || profile?.role !== 'admin' || busy) return;
    busy = true; const button=$('scoc-broadcast-submit'); button.disabled=true;
    $('scoc-broadcast-status').textContent='جارٍ إرسال الرسالة وحفظ نسخة لكل حساب مستهدف...';
    try {
      const {data,error}=await db.rpc('ccs_send_broadcast',{
        p_title:$('scoc-broadcast-title').value.trim(),
        p_body:$('scoc-broadcast-body').value.trim(),
        p_audience:$('scoc-broadcast-audience').value
      });
      if(error) throw error;
      $('scoc-broadcast-status').textContent='تم حفظ الرسالة في صناديق '+data+' حساباً. الإشعار الفوري للهاتف يتطلب إعداد خدمة Push مستقلة.';
      $('scoc-broadcast-form').reset();
      await loadBroadcastLog();
    } catch(error) { $('scoc-broadcast-status').textContent='لم يتم الإرسال: '+(error.message||error); }
    finally {busy=false;button.disabled=false;}
  }

  async function submitFeedback() {
    if (!db || !user) { $('scoc-feedback-status').textContent='سجّل الدخول أولاً لإرسال تقييم موثوق.'; return; }
    const rating=Number($('scoc-feedback').dataset.rating||0);
    if(rating<1||rating>5){$('scoc-feedback-status').textContent='اختر عدد النجوم أولاً.';return;}
    const displayName=profile?.display_name||user.user_metadata?.display_name||'عضو';
    const feedback={rating,comment:$('scoc-feedback-comment').value.trim(),moderation_status:'pending'};
    const existing=await db.from('ccs_app_feedback').select('id').eq('user_id',user.id).maybeSingle();
    let error=existing.error;
    if(!error){
      const result=existing.data
        ? await db.from('ccs_app_feedback').update(feedback).eq('user_id',user.id)
        : await db.from('ccs_app_feedback').insert({...feedback,user_id:user.id,display_name:displayName});
      error=result.error;
    }
    $('scoc-feedback-status').textContent=error?'تعذر حفظ التقييم: '+error.message:'وصل تقييمك للإدارة للمراجعة قبل النشر. شكراً لك.';
    if(!error){$('scoc-feedback-comment').value='';await loadFeedback();}
  }

  async function loadFeedback() {
    if(!db || !$('scoc-feedback-list')) return;
    const {data,error}=await db.from('ccs_app_feedback').select('id,rating,comment,display_name,created_at,moderation_status').eq('moderation_status','approved').order('created_at',{ascending:false}).limit(30);
    $('scoc-feedback-list').innerHTML=error?'<p>تعذر تحميل التقييمات.</p>':(data||[]).length?(data||[]).map(x=>`
      <article class="scoc-msg"><b>${'★'.repeat(x.rating)}${'☆'.repeat(5-x.rating)}</b> · ${esc(x.display_name)}
      ${x.comment?'<p>'+esc(x.comment)+'</p>':''}<small class="scoc-muted">${new Date(x.created_at).toLocaleDateString()}</small></article>`).join(''):'<p>لا توجد تقييمات منشورة بعد.</p>';
    if(profile?.role==='admin') await loadPendingFeedback();
  }

  async function loadPendingFeedback() {
    const {data,error}=await db.from('ccs_app_feedback').select('id,rating,comment,display_name,created_at').eq('moderation_status','pending').order('created_at',{ascending:false}).limit(80);
    const box=$('scoc-feedback-pending'); if(!box)return;
    box.innerHTML=error?'<p>تعذر تحميل قائمة المراجعة.</p>':(data||[]).map(x=>`
      <article class="scoc-msg"><b>${'★'.repeat(x.rating)}</b> · ${esc(x.display_name)}<p>${esc(x.comment)}</p>
      <div class="scoc-actions"><button type="button" data-feedback-approve="${esc(x.id)}">نشر</button><button type="button" class="secondary" data-feedback-reject="${esc(x.id)}">رفض</button></div></article>`).join('')||'<p>لا توجد تعليقات بانتظار المراجعة.</p>';
    box.querySelectorAll('[data-feedback-approve],[data-feedback-reject]').forEach(b=>b.onclick=async()=>{
      const status=b.hasAttribute('data-feedback-approve')?'approved':'rejected';
      const id=b.dataset.feedbackApprove||b.dataset.feedbackReject;
      const {error:err}=await db.from('ccs_app_feedback').update({moderation_status:status}).eq('id',id);
      if(err)alert('تعذر تحديث التقييم: '+err.message);else loadFeedback();
    });
  }

  function start() {
    style(); buildUI();
    initClient().catch(error=>console.warn('SCOC member center:',error));
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start,{once:true}); else start();
  window.addEventListener('online',()=>{if($('scoc-inbox-panel')&&!$('scoc-inbox-panel').hidden)refreshInbox();});
  window.addEventListener('pageshow',()=>{if(db)refreshInbox();});
})();