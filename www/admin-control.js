/* SCOC Bahri — owner control centre additions.
 * Depends on the existing Supabase client and existing ccs_* tables.
 */
(function () {
  'use strict';
  let installPrompt = null;
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    installPrompt = event;
  });

  const $ = (id) => document.getElementById(id);
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));

  async function ownerClient() {
    if (!window.SCOCAdminClient) throw new Error('خدمة الاتصال غير جاهزة.');
    const { data: auth, error: authError } = await window.SCOCAdminClient.auth.getUser();
    if (authError || !auth.user) throw new Error('سجّل الدخول بحساب الإدارة أولاً.');
    const { data: profile, error } = await window.SCOCAdminClient
      .from('ccs_profiles').select('id,display_name,role,is_active')
      .eq('id', auth.user.id).maybeSingle();
    if (error) throw error;
    if (!profile || profile.role !== 'admin' || profile.is_active === false ||
        String(auth.user.email || '').toLowerCase() !== 'btp099981@gmail.com') {
      throw new Error('هذه الصفحة مخصصة لحساب مالك المنصة المعتمد.');
    }
    return { client: window.SCOCAdminClient, user: auth.user };
  }

  function installUrl() {
    const u = new URL(window.location.href);
    u.search = '?install=1';
    u.hash = '';
    return u.toString();
  }

  async function renderPrayerReview() {
    const host = $('ccs-content');
    if (!host) return;
    host.innerHTML = '<p>جارٍ تحميل طلبات الصلاة...</p>';
    try {
      if (typeof window.SCOCAdminClient === 'undefined' || !window.SCOCAdminClient) throw new Error('خدمة الاتصال غير جاهزة.');
      const { data: auth, error: authError } = await window.SCOCAdminClient.auth.getUser();
      if (authError || !auth.user) throw new Error('سجّل الدخول أولاً.');
      const { data: profile } = await window.SCOCAdminClient.from('ccs_profiles')
        .select('role,is_active').eq('id', auth.user.id).maybeSingle();
      const owner = profile?.role === 'admin' && profile.is_active !== false &&
        String(auth.user.email || '').toLowerCase() === 'btp099981@gmail.com';
      const { data: mod, error: modError } = await window.SCOCAdminClient.from('ccs_prayer_moderators')
        .select('user_id,is_active').eq('user_id', auth.user.id).eq('is_active', true).maybeSingle();
      if (!owner && (modError || !mod)) throw new Error('هذه الصفحة للسكرتير المعيّن من الإدارة فقط.');
      const { data: prayers, error } = await window.SCOCAdminClient.from('ccs_prayer_requests')
        .select('id,requester_name,request_text,status,created_at,is_approved')
        .eq('is_approved', false).order('created_at', { ascending:false }).limit(100);
      if (error) throw error;
      host.innerHTML = '<h3>مراجعة طلبات الصلاة</h3><p class="muted">هذه الطلبات خاصة. راجع النص قبل اعتماد أي مشاركة؛ لا توجد بيانات اتصال شخصية في هذه الصفحة.</p>' +
        ((prayers || []).map(p => '<article class="ccs-prayer-review"><div><b>' +
          esc(p.requester_name || 'بدون اسم') + '</b><small>' +
          esc(new Date(p.created_at).toLocaleString('ar')) + '</small></div><p>' +
          esc(p.request_text || '') + '</p><div class="ccs-control-actions">' +
          '<button data-secretary-approve="' + esc(p.id) + '">اعتماد المراجعة</button>' +
          '<button class="ccs-danger" data-secretary-reject="' + esc(p.id) + '">رفض / إغلاق</button>' +
          '</div></article>').join('') || '<p class="muted">لا توجد طلبات تنتظر المراجعة.</p>');
      host.querySelectorAll('[data-secretary-approve]').forEach(b => b.addEventListener('click', async () => {
        const { error: e } = await window.SCOCAdminClient.from('ccs_prayer_requests').update({
          is_approved:true, reviewed_at:new Date().toISOString(), reviewed_by:auth.user.id
        }).eq('id', b.getAttribute('data-secretary-approve'));
        if (e) alert('تعذر اعتماد الطلب: ' + e.message); else await renderPrayerReview();
      }));
      host.querySelectorAll('[data-secretary-reject]').forEach(b => b.addEventListener('click', async () => {
        const { error: e } = await window.SCOCAdminClient.from('ccs_prayer_requests').update({
          is_approved:false, status:'closed', reviewed_at:new Date().toISOString(), reviewed_by:auth.user.id
        }).eq('id', b.getAttribute('data-secretary-reject'));
        if (e) alert('تعذر إغلاق الطلب: ' + e.message); else await renderPrayerReview();
      }));
    } catch (error) {
      host.innerHTML = '<div class="ccs-panel"><h3>تعذر فتح مراجعة الطلبات</h3><p class="ccs-error">' +
        esc(error.message || error) + '</p></div>';
    }
  }

  async function render() {
    const host = $('ccs-content');
    if (!host) return;
    host.innerHTML = '<p>جارٍ تحميل مركز التحكم...</p>';
    try {
      const { client, user } = await ownerClient();
      const tableNames = [
        ['الأعضاء','ccs_profiles'], ['الأنشطة','ccs_activities'],
        ['الإعلانات','ccs_announcements'], ['طلبات الصلاة','ccs_prayer_requests'],
        ['الترانيم','ccs_hymns'], ['العظات','ccs_sermons']
      ];
      const counts = await Promise.all(tableNames.map(async ([label, table]) => {
        const { count, error } = await client.from(table).select('id', { count:'exact', head:true });
        return { label, count, error };
      }));
      const { data: profiles, error: profileError } = await client
        .from('ccs_profiles').select('id,display_name,role,is_active')
        .order('display_name').limit(500);
      const { data: moderators, error: moderatorError } = await client
        .from('ccs_prayer_moderators').select('user_id,is_active,assigned_at');
      const { data: prayers, error: prayerError } = await client
        .from('ccs_prayer_requests')
        .select('id,requester_name,request_text,status,created_at,is_approved')
        .eq('is_approved', false).order('created_at', { ascending:false }).limit(60);

      const url = installUrl();
      const profileOptions = (profiles || []).filter(p => p.role !== 'admin' && p.is_active !== false)
        .map(p => '<option value="' + esc(p.id) + '">' + esc(p.display_name || 'عضو') +
          ' · ' + esc(p.role || 'عضو') + '</option>').join('');
      const activeMods = new Set((moderators || []).filter(m => m.is_active).map(m => m.user_id));

      host.innerHTML = `
        <div class="ccs-admin-control">
          <header class="ccs-admin-control-head">
            <div><span class="ccs-kicker">SCOC BAHRI · OWNER CONTROL</span>
              <h2>مركز التحكم الكامل</h2>
              <p class="muted">إدارة منصة كنيسة المسيح السودانية — محلية بحري، مع فصل صلاحيات الإدارة والسكرتير وقائد اليوم.</p>
            </div><span class="ccs-open-badge">مالك المنصة</span>
          </header>
          <div class="ccs-control-stats">${counts.map(x => `
            <div class="ccs-panel"><small class="muted">${esc(x.label)}</small>
              <strong>${x.error ? 'غير متاح' : (x.count ?? 0)}</strong></div>`).join('')}</div>

          <section class="ccs-panel">
            <h3>إدارة الكنيسة والمحتوى</h3>
            <p class="muted">الإعلانات الأسبوعية والأنشطة والمواد المنشورة تبقى تحت اعتماد الإدارة. استخدم الأقسام الحالية لإضافة المحتوى وتعديله وحذفه.</p>
            <div class="ccs-control-actions">
              <button data-go="bulletins">النشرة الأسبوعية</button>
              <button data-go="activities">الأنشطة وإعلانات الأسبوع القادم</button>
              <button data-go="announcements">الإعلانات المعتمدة</button>
              <button data-go="content-manager">إدارة المحتوى والملفات</button>
              <button data-go="bible-admin">إدارة الكتاب المقدس</button>
              <button data-go="hymns">إدارة الترانيم</button>
              <button data-go="leader-channel">قناة السكرتير وقائد اليوم</button>
              <button data-go="members">الأعضاء والصلاحيات</button>
            </div>
          </section>

          <section class="ccs-panel">
            <h3>رسائل الأعضاء والإشعارات</h3>
            <p class="muted">ترسل الرسالة إلى صندوق الحسابات المستهدفة داخل التطبيق. لا تُرسل إشعارات هاتفية خارج التطبيق؛ يتطلب ذلك إعداد خدمة Push آمنة مستقلة.</p>
            <form id="scoc-broadcast-form">
              <input id="scoc-broadcast-title" maxlength="160" placeholder="عنوان الرسالة" required>
              <textarea id="scoc-broadcast-body" maxlength="5000" rows="4" placeholder="نص الرسالة" required></textarea>
              <div class="ccs-control-row">
                <select id="scoc-broadcast-audience">
                  <option value="all">كل الحسابات النشطة</option>
                  <option value="member">الأعضاء</option>
                  <option value="pastor">الرعاة</option>
                  <option value="ministry_leader">قادة الخدمة</option>
                  <option value="daily_leader">قادة اليوم</option>
                  <option value="publisher">الناشرون</option>
                  <option value="admin">الإدارة</option>
                </select>
                <button type="submit" id="scoc-broadcast-send">إرسال الرسالة</button>
              </div>
            </form>
            <p id="scoc-broadcast-status" class="muted" role="status"></p>
            <div id="scoc-broadcast-log" class="ccs-control-list"><p class="muted">جارٍ تحميل سجل الإرسال...</p></div>
          </section>

          <section class="ccs-panel">
            <h3>تعيين سكرتير لمراجعة طلبات الصلاة</h3>
            <p class="muted">السكرتير المعيّن يستطيع مراجعة الطلبات الخاصة واعتمادها أو رفضها. لا يستطيع إدارة بقية المنصة. لا تظهر بيانات اتصال؛ الطلب يحتوي على اسم اختياري ونص الصلاة فقط.</p>
            ${profileError ? '<p class="ccs-error">تعذر تحميل الأعضاء: '+esc(profileError.message)+'</p>' : ''}
            ${moderatorError ? '<p class="ccs-error">تعذر تحميل صلاحيات السكرتير: '+esc(moderatorError.message)+'</p>' : ''}
            <div class="ccs-control-row">
              <select id="scoc-prayer-secretary"><option value="">اختر عضواً</option>${profileOptions}</select>
              <button id="scoc-appoint-secretary">تعيين سكرتير مراجعة</button>
            </div>
            <div class="ccs-control-list">
              ${(profiles || []).filter(p => activeMods.has(p.id)).map(p => `
                <div class="ccs-control-person"><span>${esc(p.display_name || 'عضو')} — سكرتير مراجعة</span>
                  <button class="ccs-danger" data-remove-secretary="${esc(p.id)}">إلغاء التعيين</button></div>`).join('') || '<p class="muted">لم يتم تعيين سكرتير مراجعة بعد.</p>'}
            </div>
          </section>

          <section class="ccs-panel">
            <h3>طلبات الصلاة — بانتظار المراجعة</h3>
            <p class="muted">لا يُنشر أي طلب تلقائياً. راجعه الإدارة أو السكرتير المعيّن قبل اعتماد أي مشاركة.</p>
            ${prayerError ? '<p class="ccs-error">تعذر تحميل الطلبات. تحقق من تطبيق ترحيل الصلاحيات: '+esc(prayerError.message)+'</p>' :
              ((prayers || []).map(p => `
                <article class="ccs-prayer-review">
                  <div><b>${esc(p.requester_name || 'بدون اسم')}</b><small>${esc(new Date(p.created_at).toLocaleString('ar'))}</small></div>
                  <p>${esc(p.request_text || '')}</p>
                  <div class="ccs-control-actions">
                    <button data-approve-prayer="${esc(p.id)}">اعتماد المراجعة</button>
                    <button class="ccs-danger" data-reject-prayer="${esc(p.id)}">رفض / إغلاق</button>
                  </div>
                </article>`).join('') || '<p class="muted">لا توجد طلبات تنتظر المراجعة.</p>')}
          </section>

          <section class="ccs-panel">
            <h3>رمز QR للدخول إلى المنصة وتثبيتها</h3>
            <p class="muted">يمسح الزائر الرمز بكاميرا الهاتف لفتح نسخة الويب، ثم يثبتها من المتصفح إذا كان الجهاز يدعم التثبيت. عند توفر رابط APK رسمي يمكن توجيه الرمز إلى صفحة تنزيله أيضاً.</p>
            <div class="ccs-qr-layout">
              <img id="scoc-platform-qr" alt="رمز QR لمنصة SCOC Bahri"
                src="https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=12&data=${encodeURIComponent(url)}">
              <div><b>رابط المنصة</b><p dir="ltr" class="ccs-qr-url">${esc(url)}</p>
                <button id="scoc-copy-platform-url">نسخ الرابط</button>
                <button id="scoc-print-platform-qr">طباعة الرمز</button>
                <button id="scoc-install-platform">تثبيت نسخة الويب</button>
                <small class="muted" id="scoc-install-status">رمز QR يحتاج اتصالاً بالإنترنت عند إنشائه أول مرة؛ بعد حفظ صورته يمكن طباعته واستخدامه لاحقاً.</small>
              </div>
            </div>
          </section>
          <section class="ccs-panel">
            <h3>قواعد التشغيل</h3>
            <ul class="ccs-control-rules">
              <li>لا يستطيع أي زائر نشر إعلان أو طلب صلاة على لوحة عامة.</li>
              <li>طلبات الصلاة خاصة، ولا تعرض للعامة؛ المراجعة محصورة بالإدارة والسكرتير المعيّن.</li>
              <li>السكرتير لا يحصل على صلاحيات الإدارة أو التحكم في الأعضاء والمحتوى.</li>
              <li>قناة قائد اليوم محصورة بالسكرتير والقائد المعينين، وتبقى تحت إدارة المالك من حيث إنشاء القناة وتحديد طرفيها وإيقافها.</li>
              <li>المحتوى الثابت والكتاب والترانيم المحفوظة محلياً يعمل دون إنترنت؛ التحديثات والإرسال والمزامنة تحتاج اتصالاً.</li>
            </ul>
          </section>
        </div>`;

      const broadcastForm = host.querySelector('#scoc-broadcast-form');
      const broadcastStatus = host.querySelector('#scoc-broadcast-status');
      const broadcastLog = host.querySelector('#scoc-broadcast-log');
      async function refreshBroadcastLog(){
        if(!broadcastLog)return;
        const {data,error}=await client.rpc('ccs_list_broadcasts');
        if(error){broadcastLog.innerHTML='<p class="ccs-error">تعذر تحميل السجل. تأكد من تطبيق ترحيل الرسائل: '+esc(error.message)+'</p>';return;}
        broadcastLog.innerHTML=(data||[]).length?(data||[]).map(x=>'<article class="ccs-control-person"><span><b>'+esc(x.title)+'</b><small>'+esc(x.audience)+' · '+esc(new Date(x.created_at).toLocaleString('ar'))+'</small></span><span>'+Number(x.read_count||0)+' / '+Number(x.recipient_count||0)+' مقروءة</span></article>').join(''):'<p class="muted">لا توجد رسائل جماعية مرسلة بعد.</p>';
      }
      broadcastForm?.addEventListener('submit',async event=>{
        event.preventDefault();
        const button=host.querySelector('#scoc-broadcast-send');
        const title=host.querySelector('#scoc-broadcast-title').value.trim();
        const body=host.querySelector('#scoc-broadcast-body').value.trim();
        const audience=host.querySelector('#scoc-broadcast-audience').value;
        if(!title||!body)return;
        button.disabled=true;broadcastStatus.textContent='جارٍ إرسال الرسالة وإنشاء صناديق الاستلام...';
        try{
          const {data,error}=await client.rpc('ccs_send_broadcast',{p_title:title,p_body:body,p_audience:audience});
          if(error)throw error;
          broadcastStatus.textContent='تم إنشاء '+Number(data||0)+' إشعاراً داخل صناديق الحسابات المستهدفة.';
          broadcastForm.reset();await refreshBroadcastLog();
        }catch(error){broadcastStatus.textContent='تعذر الإرسال: '+(error.message||error);}
        finally{button.disabled=false;}
      });
      refreshBroadcastLog();

      host.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
        const target = b.getAttribute('data-go');
        const tabButton = document.querySelector('#ccs-cloud [data-tab="' + target + '"]');
        if (tabButton) tabButton.click();
      }));
      $('scoc-appoint-secretary')?.addEventListener('click', async () => {
        const userId = $('scoc-prayer-secretary')?.value;
        if (!userId) return alert('اختر عضواً أولاً.');
        const { error } = await client.from('ccs_prayer_moderators').upsert({
          user_id:userId, assigned_by:user.id, is_active:true, assigned_at:new Date().toISOString()
        }, { onConflict:'user_id' });
        if (error) alert('تعذر التعيين: ' + error.message);
        else await render();
      });
      host.querySelectorAll('[data-remove-secretary]').forEach(b => b.addEventListener('click', async () => {
        if (!confirm('إلغاء صلاحية مراجعة طلبات الصلاة لهذا السكرتير؟')) return;
        const { error } = await client.from('ccs_prayer_moderators')
          .update({ is_active:false }).eq('user_id', b.getAttribute('data-remove-secretary'));
        if (error) alert('تعذر إلغاء الصلاحية: ' + error.message);
        else await render();
      }));
      host.querySelectorAll('[data-approve-prayer]').forEach(b => b.addEventListener('click', async () => {
        const { error } = await client.from('ccs_prayer_requests').update({
          is_approved:true, reviewed_at:new Date().toISOString(), reviewed_by:user.id
        }).eq('id', b.getAttribute('data-approve-prayer'));
        if (error) alert('تعذر اعتماد الطلب: ' + error.message);
        else await render();
      }));
      host.querySelectorAll('[data-reject-prayer]').forEach(b => b.addEventListener('click', async () => {
        const { error } = await client.from('ccs_prayer_requests').update({
          is_approved:false, status:'closed', reviewed_at:new Date().toISOString(), reviewed_by:user.id
        }).eq('id', b.getAttribute('data-reject-prayer'));
        if (error) alert('تعذر إغلاق الطلب: ' + error.message);
        else await render();
      }));
      $('scoc-copy-platform-url')?.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(url); alert('تم نسخ رابط المنصة.'); }
        catch (_) { alert(url); }
      });
      $('scoc-print-platform-qr')?.addEventListener('click', () => {
        const img = $('scoc-platform-qr');
        if (!img || !img.complete || !img.naturalWidth) return alert('اتصل بالإنترنت أولاً لتحميل رمز QR.');
        const w = window.open('', '_blank');
        if (!w) return alert('اسمح بفتح نافذة الطباعة.');
        w.document.write('<html lang="ar" dir="rtl"><title>SCOC Bahri QR</title><body style="font-family:Arial;text-align:center;padding:30px"><h2>SCOC Bahri</h2><p>امسح الرمز لفتح منصة كنيسة المسيح السودانية — محلية بحري</p><img style="width:320px" src="'+img.src+'"><p>'+esc(url)+'</p></body></html>');
        w.document.close(); w.focus(); w.print();
      });
      $('scoc-install-platform')?.addEventListener('click', async () => {
        if (!installPrompt) {
          $('scoc-install-status').textContent = 'افتح الرابط في Chrome ثم اختر القائمة ⋮ وبعدها تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية.';
          return;
        }
        installPrompt.prompt();
        await installPrompt.userChoice;
        installPrompt = null;
      });
    } catch (error) {
      host.innerHTML = '<div class="ccs-panel"><h3>تعذر فتح مركز التحكم</h3><p class="ccs-error">' +
        esc(error.message || error) + '</p></div>';
    }
  }

  const style = document.createElement('style');
  style.textContent = `
    .ccs-admin-control{color:#f4f7fc}.ccs-admin-control h2{margin:5px 0 8px;color:#f2d48d}
    .ccs-admin-control h3{margin:0 0 12px;color:#f2d48d}.ccs-admin-control-head{display:flex;justify-content:space-between;gap:14px;align-items:center;margin-bottom:18px}
    .ccs-control-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:12px 0}
    .ccs-control-stats strong{display:block;font-size:25px;color:#f2d48d;margin-top:8px}
    .ccs-control-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
    .ccs-control-actions button,.ccs-control-row button,.ccs-qr-layout button{border:1px solid #d6ad5580;border-radius:10px;padding:10px 13px;background:linear-gradient(135deg,#d6ad55,#f0d99e);color:#102d56;font-weight:800}
    .ccs-control-row{display:flex;gap:9px;flex-wrap:wrap}.ccs-control-row select{flex:1;min-width:180px}
    .ccs-control-row select{padding:11px;border-radius:10px;background:#0b1c30;color:#fff;border:1px solid #45627d}
    .ccs-control-person{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #ffffff18}
    .ccs-control-person button,.ccs-danger{border:1px solid #f09aa366!important;background:#8d3540!important;color:#fff!important;border-radius:9px;padding:8px 11px}
    .ccs-prayer-review{border:1px solid #45627d;border-radius:13px;padding:13px;margin:10px 0;background:#0b1c30}
    .ccs-prayer-review>div:first-child{display:flex;justify-content:space-between;gap:12px}.ccs-prayer-review small{color:#aabbd0}
    .ccs-prayer-review p{white-space:pre-wrap;line-height:1.9;color:#fff}
    .ccs-qr-layout{display:flex;align-items:center;gap:18px;flex-wrap:wrap}.ccs-qr-layout img{width:220px;height:220px;background:#fff;padding:8px;border-radius:12px;object-fit:contain}
    .ccs-qr-url{overflow-wrap:anywhere;color:#f2d48d;max-width:420px}.ccs-control-rules{line-height:2.1;color:#d5e1f1}
    .ccs-error{color:#ffb7bd;white-space:pre-wrap}
    @media(max-width:560px){.ccs-control-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.ccs-admin-control-head{align-items:flex-start;flex-direction:column}.ccs-qr-layout img{width:190px;height:190px}}
  `;
  document.head.appendChild(style);
  window.SCOCBahriAdminControl = { render, renderPrayerReview };
  if (new URLSearchParams(location.search).get('install') === '1') {
    window.addEventListener('load', () => {
      const promptInstall = () => {
        if (installPrompt) {
          const banner = document.createElement('div');
          banner.style.cssText = 'position:fixed;z-index:999999;bottom:18px;left:12px;right:12px;background:#102d56;color:white;padding:14px;border-radius:14px;text-align:center';
          banner.innerHTML = 'لتثبيت SCOC Bahri على هاتفك <button id="scoc-entry-install" style="margin-inline-start:10px;padding:8px 12px">تثبيت</button>';
          document.body.appendChild(banner);
          $('scoc-entry-install')?.addEventListener('click', async () => {
            installPrompt.prompt(); await installPrompt.userChoice; installPrompt = null; banner.remove();
          });
        }
      };
      setTimeout(promptInstall, 900);
    }, { once:true });
  }
})();