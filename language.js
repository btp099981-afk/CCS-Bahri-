/* SCOC Bahri core interface translations: Arabic / English. User-generated scripture, hymns and posts remain in their original language. */
(() => {
  'use strict';
  const arToEn = {
    'الرئيسية':'Home','عن الكنيسة':'About the Church','العظات والدروس':'Sermons & Studies',
    'المكتبة الرقمية':'Digital Library','الاجتماعات والأنشطة':'Meetings & Activities',
    'طلبات الصلاة':'Prayer Requests','مجتمع SCOC Bahri':'SCOC Bahri Community',
    'الكتاب المقدس':'The Bible','الخدمة والتطوع':'Service & Volunteering',
    'مركز الإدارة':'Administration','دخول الأعضاء':'Member Login','دخول الأعضاء والمسؤولين':'Member & Admin Login',
    'تسجيل الدخول':'Sign In','تسجيل الخروج':'Sign Out','إغلاق':'Close','حفظ':'Save','إرسال':'Send',
    'بحث':'Search','تحديث':'Refresh','التالي':'Next','السابق':'Previous','نسخ':'Copy',
    'إضافة محتوى':'Add Content','إدارة الاجتماعات':'Manage Events','طلبات الصلاة':'Prayer Requests',
    'الأعضاء':'Members','الإعدادات':'Settings','إدارة الأعضاء والأدوار':'Manage Members & Roles',
    'إدارة الأعضاء':'Manage Members','اعتماد الناشرين':'Approve Publishers',
    'قناة الإدارة وقائد اليوم':'Administration & Daily Leader Channel',
    'آياتي المحفوظة':'Saved Verses','ابحث في نص الكتاب المقدس':'Search the Bible',
    'ابحث في المكتبة...':'Search the library...','ابحث عن عظة أو موضوع...':'Search sermons or topics...',
    'اختر الترجمة':'Choose Translation','اختر السفر':'Choose Book','اختر الإصحاح':'Choose Chapter',
    'مشاركة طلب الصلاة':'Share a Prayer Request','شارك طلب الصلاة':'Share a Prayer Request',
    'الاسم (اختياري)':'Name (optional)','وسيلة تواصل (اختياري)':'Contact method (optional)',
    'طلب الصلاة':'Prayer request','إرسال طلب الصلاة بأمان':'Send Prayer Request Securely',
    'تذكير الصلاة اليومي على Android':'Daily Prayer Reminder on Android',
    'وقت التذكير':'Reminder time','تفعيل التذكير':'Enable Reminder','إيقاف':'Disable',
    'شارك المجتمع':'Share with the Community','اسم العرض':'Display name','نوع المشاركة':'Post type',
    'مشاركتك':'Your post','إرسال للمراجعة':'Submit for review','آخر المشاركات':'Latest Posts',
    'إضافة فرصة خدمة':'Add a Service Opportunity','طلب الانضمام إلى فريق خدمة':'Join a Service Team',
    'إرسال طلب التطوع':'Submit Volunteer Request','العنوان':'Title','التفاصيل':'Details',
    'المكان':'Location','التاريخ':'Date','الوقت':'Time','نوع الملف':'File type',
    'رابط الملف':'File link','إضافة للمكتبة':'Add to Library','نشر المحتوى':'Publish Content',
    'نشر الإعلان':'Publish Announcement','إدارة المحتوى والنشر':'Content & Publishing',
    'نظرة عامة':'Overview','إضافة محتوى':'Add Content','إدارة الأعضاء':'Members',
    'إعدادات الاتصال':'Connection Settings','اختبار الاتصال':'Test Connection',
    'كلمة المرور':'Password','البريد الإلكتروني':'Email','نسيت كلمة المرور؟ أرسل رابط الاستعادة':'Forgot password? Send a reset link',
    'الترانيم':'Hymns','العظات':'Sermons','النشرة الأسبوعية':'Weekly Bulletin',
    'الأنشطة والإعلانات':'Activities & Announcements','الإعلانات':'Announcements',
    'فرص الخدمة والتطوع':'Service & Volunteer Opportunities','الدعم':'Support',
    'حفظ الآية':'Save Verse','تشغيل':'Play','تنزيل':'Download','تنزيل للاستماع دون إنترنت':'Download for Offline Listening',
    'تشغيل النسخة المحفوظة':'Play Saved Copy','تم الحفظ على الجهاز':'Saved on this device',
    'تقييم تطبيق SCOC Bahri':'Rate SCOC Bahri','آراء الأعضاء المنشورة':'Published Member Reviews',
    'إرسال التقييم':'Submit Rating','إرسال التقييم':'Submit Rating','نشر':'Publish','رفض':'Reject',
    'تصدير سجل الأعضاء':'Export Member Registry','تنزيل نموذج CSV':'Download CSV Template',
    'سجل عضوية الكنيسة':'Church Member Registry','إدارة الأعضاء والأدوار':'Manage Members & Roles',
    'وضع القراءة السهلة':'Easy Reading Mode','إيقاف القراءة السهلة':'Disable Easy Reading Mode',
    'رسائلي':'My Messages','رسائل SCOC Bahri':'SCOC Bahri Messages',
    'إرسال رسالة للأعضاء':'Send a Message to Members','كل الأعضاء المسجلين':'All Registered Members',
    'الأعضاء':'Members','قادة اليوم':'Daily Leaders','قادة الخدمة':'Ministry Leaders',
    'الرعاة':'Pastors','الناشرون':'Publishers','المسؤول':'Administrator',
    'العنوان أو نص الرسالة':'Message title or text','إرسال وحفظ في صندوق الرسائل':'Send and Save to Inboxes',
    'لا توجد رسائل حتى الآن.':'No messages yet.','تحديد كمقروءة':'Mark as Read',
    'وضع العرض المحلي':'Local preview mode',
    'إعدادات التطبيق':'App Settings','المظهر':'Appearance','حسب نظام الهاتف':'Follow device','نوع الخط':'Font family','نسخ واضح':'Readable Naskh','أميري':'Amiri','خط الجهاز':'Device font','المسافة بين السطور':'Line spacing','متقاربة':'Compact','مريحة':'Comfortable','واسعة':'Wide','حجم خط الكتاب المقدس.':'Bible text size.',
    'فاتح':'Light','داكن':'Dark','لغة التطبيق':'App language','سهولة القراءة':'Reading comfort',
    'العمل دون إنترنت':'Offline use','الحركة وإمكانية الوصول':'Motion and accessibility',
    'الخصوصية والبيانات':'Privacy and data','تقليل الحركات والانتقالات':'Reduce motion and transitions',
    'فتح التنزيلات والملاحظات':'Open downloads and notes','تصدير إعداداتي':'Export my settings',
    'كل الجديد':'What’s New','الدعم والمشاركة':'Support and Participation','الرسائل':'Messages',
    'تحديث المحتوى':'Refresh content','تحديث المحتوى ↻':'Refresh content ↻',
    'تحديث الطرق المتاحة ↻':'Refresh available options ↻','بلدك أو المنطقة':'Your country or region',
    'السودان':'Sudan','مصر':'Egypt','أوغندا':'Uganda','رواندا':'Rwanda',
    'بوركينا فاسو':'Burkina Faso','المملكة المتحدة':'United Kingdom','دولي / غير محدد':'International / Other',
    'فرص المساندة المنشورة في منطقتك':'Published support opportunities in your region',
    'وسائل الدعم المالي المتاحة':'Available financial support methods',
    'التطوع والخدمة':'Volunteering and Service','النشر والتسويق':'Publishing and Outreach',
    'الترجمة':'Translation','الدعم التقني':'Technical Support','التعليم والإرشاد':'Education and Mentoring',
    'الصلاة والمساندة':'Prayer and Care','التكليف':'Assignment','تكليف الشخص':'Assign person',
    'تكليف مترجم أو مراجع':'Assign a translator or reviewer','المحررون المكلفون':'Assigned Editors',
    'إدارة شروح الكتاب المقدس':'Bible Explanations Management','شرح الآيات':'Verse Explanations',
    'معنى الكلمات':'Word Meanings','أكمل القراءة':'Continue Reading','استمع للإصحاح':'Listen to Chapter',
    'إيقاف الصوت':'Stop Audio','تنزيل الكتاب المقدس للعمل دون إنترنت':'Download Bible for Offline Use',
    'إرسال للمراجعة':'Submit for Review','اعتماد ونشر':'Approve and Publish',
    'إعادة للمحرر':'Return to Editor','لا توجد شروح معتمدة لهذا الإصحاح بهذه اللغة بعد.':'No approved explanations for this chapter in this language yet.',
    'أضف ترنيمة من الهاتف':'Add a Hymn from This Device','حفظ على هذا الجهاز':'Save on This Device',
    'ملف من الهاتف • خاص بهذا الجهاز':'Device file • Private to this device',
    'محفوظ محلياً • لم يعتمد للنشر':'Saved locally • Not approved for publication',
    'أؤكد أن الملف ترنيمة كنسية أو تسجيل عبادة، وليس أغنية عادية.':'I confirm this is a church hymn or worship recording, not an ordinary song.',
    'تسجيل الدخول لحسابك':'Sign in to your account','تحديد كمقروءة':'Mark as Read',
    'رسائل الكنيسة والإشعارات الشخصية الخاصة بحسابك.':'Church messages and personal notifications for your account.',
    'محتوى جديد':'New content','خبر أو رسالة':'News or Message','ترنيمة':'Hymn',
    'عظة أو درس':'Sermon or Study','نشاط كنسي':'Church Activity','نشرة':'Bulletin',
    'فتح المحتوى ↗':'Open Content ↗','الكل':'All','الأخبار والرسائل':'News and Messages',
    'العظات والدروس':'Sermons and Studies','الأنشطة':'Activities','النشرات':'Bulletins',
    'لا توجد فرص مساندة منشورة لهذه المنطقة حالياً.':'No support opportunities have been published for this region yet.',
    'لم تضف الإدارة وسائل دعم مالي موثقة لهذه المنطقة بعد.':'The administration has not added verified financial support methods for this region yet.',
    'لا توجد رسائل شخصية بعد.':'No personal messages yet.',
    'المحتوى الذي سبق تنزيله يبقى متاحاً دون اتصال.':'Previously downloaded content remains available offline.',
    'إعدادات الاتصال':'Connection Settings','Supabase Project URL':'Supabase Project URL',
    'قصص كتابية كاملة':'Complete Bible Stories',
    'قصص مع النص الكامل والمراجع وأسئلة للتأمل والنقاش.':'Stories with full text, references and discussion questions.',
    'قصة كتابية':'Bible Story','قراءة القصة كاملة ←':'Read the full story ←',
    'مشاركة القصة':'Share Story','مشاركة العظة':'Share Sermon','رجوع':'Back',
    'رسائل الأعضاء والإشعارات':'Member Messages & Notifications',
    'ترسل الرسالة إلى صندوق الحسابات المستهدفة داخل التطبيق. لا تُرسل إشعارات هاتفية خارج التطبيق؛ يتطلب ذلك إعداد خدمة Push آمنة مستقلة.':'Messages are delivered to the selected accounts’ in-app inbox. External phone push requires a separately secured push service.',
    'عنوان الرسالة':'Message title','نص الرسالة':'Message body','كل الحسابات النشطة':'All active accounts',
    'الأعضاء':'Members','الرعاة':'Pastors','قادة الخدمة':'Ministry leaders',
    'قادة اليوم':'Daily leaders','الناشرون':'Publishers','الإدارة':'Administrators',
    'إرسال الرسالة':'Send message','جارٍ إرسال الرسالة وإنشاء صناديق الاستلام...':'Sending message and creating inbox items...',
    'لا توجد رسائل جماعية مرسلة بعد.':'No broadcast messages have been sent yet.',
    'تعذر تحميل السجل. تأكد من تطبيق ترحيل الرسائل: ':'Unable to load the log. Confirm the messaging migration is applied: ',
    'تم إنشاء ':'Created ',' إشعاراً داخل صناديق الحسابات المستهدفة.':' notifications in the selected accounts’ inboxes.',
    'لا توجد قصص مطابقة للبحث.':'No stories match your search.',
    'مشاركة':'Share'
  };
  const enToAr = Object.fromEntries(Object.entries(arToEn).map(([a,e])=>[e,a]));
  const attrs=['placeholder','title','aria-label'];
  let current='ar';
  function replaceText(node,map){
    const raw=node.nodeValue||'',trimmed=raw.trim();
    if(!trimmed||!map[trimmed])return;
    const lead=raw.match(/^\s*/)?.[0]||'',trail=raw.match(/\s*$/)?.[0]||'';
    node.nodeValue=lead+map[trimmed]+trail;
  }
  function translate(root,lang){
    if(!root)return;
    const map=lang==='en'?arToEn:enToAr;
    if(root.nodeType===3){replaceText(root,map);return;}
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    let node;while((node=walker.nextNode()))replaceText(node,map);
    const elements=root.nodeType===1?[root,...root.querySelectorAll('*')]:root.querySelectorAll('*');
    elements.forEach(el=>attrs.forEach(attr=>{
      const value=el.getAttribute(attr);if(value&&map[value.trim()])el.setAttribute(attr,map[value.trim()]);
    }));
  }
  function apply(lang){
    current=lang==='en'?'en':'ar';
    document.documentElement.lang=current;
    document.documentElement.dir=current==='en'?'ltr':'rtl';
    document.body.classList.toggle('en',current==='en');
    const langButton=document.getElementById('langBtn');if(langButton)langButton.textContent=current==='en'?'AR':'EN';
    translate(document.body,current);
    localStorage.setItem('scoc_language',current);
  }
  document.addEventListener('scoc:language-change',e=>apply(e.detail?.language||'ar'));
  const observer=new MutationObserver(records=>{
    if(current!=='en')return;
    for(const record of records)record.addedNodes.forEach(node=>{
      if(node.nodeType===1||node.nodeType===3)translate(node,'en');
    });
  });
  function start(){
    observer.observe(document.body,{childList:true,subtree:true});
    const saved=localStorage.getItem('scoc_language')||'ar';
    if(saved==='en')apply('en');
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
  window.SCOCLanguage={set:apply,get:()=>current};
})();