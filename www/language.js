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
  Object.entries({"الكتاب المقدس": "Holy Bible", "الترانيم": "Hymns", "القصص": "Stories", "دفتري": "My Notebook", "كل الأقسام": "All sections", "تابع القراءة": "Continue reading", "ابدأ القراءة": "Start reading", "آية لك": "A verse for you", "مشاركة الآية": "Share verse", "كصورة": "As image", "العظات": "Sermons", "طلب صلاة": "Prayer request", "المكتبة": "Library", "الاجتماعات": "Meetings", "الرسائل": "Messages", "الجديد": "What's new", "خطط القراءة": "Reading plans", "التظليلات": "Highlights", "رحلة اليوم": "Today's journey", "بحث": "Search", "ركن الأطفال": "Kids corner", "الدعم": "Support", "حول": "About", "حول التطبيق": "About the app", "مشغّل الترانيم": "Hymn player", "اقرأ": "Read", "استكشف": "Explore", "مكتبتك": "Your library", "تحدَّ نفسك": "Challenge yourself", "أكمل القراءة": "Resume reading", "آية… آية": "Verse by verse", "الكتاب المسموع": "Audio Bible", "تفسير الكتاب": "Commentary", "قاموس الكتاب": "Bible dictionary", "شخصيات الكتاب": "Bible people", "أطلس الكتاب": "Bible atlas", "آيات مقسّمة": "Verses by topic", "علامات الإصحاحات": "Chapter bookmarks", "علامات الآيات": "Saved verses", "ملاحظات الآيات": "Verse notes", "آيات ملونة": "Colored verses", "تحدي الكتاب": "Bible challenge", "ماراثون الكتاب": "Bible marathon", "رحلتك في الكلمة": "Your journey in the Word", "ابدأ رحلتك": "Start your journey", "ملاحظة": "Note", "حفظ": "Save", "تظليل": "Highlight", "نسخ": "Copy", "مشاركة": "Share", "🔖 علّم الإصحاح": "🔖 Bookmark chapter", "✓ قرأت الإصحاح": "✓ Mark as read", "✓ عُلّم": "✓ Bookmarked", "✓ سُجّل": "✓ Recorded", "✓ حفظ والعودة": "✓ Save and back", "قصص من العهدين": "Stories from both Testaments", "التالي ←": "Next →", "كل القصص": "All stories", "حاول مرة أخرى": "Try again", "أحسنت!": "Well done!", "ترانيم الكنيسة": "Church hymns", "لم تنشر الإدارة تسجيلات بعد.": "No recordings published yet.", "فتح": "Open", "حذف": "Delete", "→ السابقة": "← Previous", "التالية ←": "Next →", "السؤال التالي": "Next question", "خطة القراءة": "Reading plan", "✓ أنهيت قراءة اليوم": "✓ Finished today's reading", "ابدأ من جديد": "Start over", "تظليلاتي وملاحظاتي": "My highlights and notes", "ملاحظاتي": "My notes", "➕ قائمة جديدة": "➕ New playlist", "كل الترانيم": "All hymns", "⭐ المفضلة": "⭐ Favorites", "كلمات متزامنة LRC": "Synced lyrics (LRC)", "➕ إضافة ملفات صوتية (اختر كل ملفات المجلد)": "➕ Add audio files", "▶ ابحث في يوتيوب": "▶ Search YouTube", "ابحث عن ترنيمة": "Search hymns", "أضف ترانيمك لتظهر هنا وتعمل دون إنترنت.": "Add your hymns to play them offline.", "ابحث": "Search", "العنوان": "Title", "ابحث في ملاحظاتك": "Search your notes", "اضغط ＋ لكتابة أول ملاحظة.": "Tap ＋ to write your first note.", "بلا عنوان": "Untitled", "بحث في التطبيق": "Search the app", "لا توجد نتائج.": "No results.", "مساعدة استخدام التطبيق": "How to use the app", "بلاغ أو اقتراح": "Report or suggestion", "مشكلة تقنية": "Technical problem", "اقتراح": "Suggestion", "تواصل مع الإدارة": "Contact the admins", "إرسال عبر تطبيق تختاره": "Send with an app you choose", "ادعم الخدمة": "Support the ministry", "فرص التطوع": "Volunteer opportunities", "تواصل معنا": "Contact us", "الأسئلة الشائعة": "FAQ", "وصف التطبيق ونبذة عنه": "About this app", "رسالة الترحيب": "Welcome", "الرؤية": "Vision", "الرسالة والأهداف": "Mission and goals", "الملكية والإشراف": "Ownership and oversight", "الجهة أو الكنيسة": "Organization or church", "ملاحظات الإصدار": "Release notes", "حقوق النشر": "Copyright", "سياسة الخصوصية": "Privacy policy", "شروط الاستخدام": "Terms of use", "✏️ تحرير حول التطبيق والتواصل": "✏️ Edit About and contacts", "معاينة": "Preview", "نشر": "Publish", "إلغاء": "Cancel", "البريد": "Email", "اتصال": "Call", "الموقع": "Website", "لا يوجد شيء بعد. حدّد آية في القارئ.": "Nothing yet. Select a verse in the reader.", "حدّد آية ثم اضغط «حفظ».": "Select a verse, then tap Save.", "افتح إصحاحاً واضغط «علّم الإصحاح».": "Open a chapter and tap Bookmark chapter.", "دراسة الكتاب": "Bible study"}).forEach(([a,e])=>{if(!arToEn[a])arToEn[a]=e});
  Object.entries({"إضافة ترنيمة من الهاتف": "Add a hymn from your phone", "اسم الترنيمة": "Hymn name", "اختيار ملف صوتي من ذاكرة الهاتف": "Choose an audio file from your phone", "معاينة الملف قبل الحفظ": "Preview before saving", "أؤكد أن التسجيل ترنيمة كنسية أو ترنيمة عبادة، وليس أغنية عادية، وأن لدي الحق في حفظه.": "I confirm this is a church or worship hymn, not an ordinary song, and that I have the right to save it.", "سيُحفظ الملف محلياً بعد معاينته وتأكيد طبيعته. لا يستطيع التطبيق التعرّف تلقائياً على مضمون كل تسجيل صوتي؛ لذلك لا يُنشر هذا الملف للآخرين بمجرد حفظه.": "The file is saved on this device after you preview and confirm it. The app cannot detect what a recording contains, so saving it does not publish it to others.", "مشاركة ملف من الهاتف": "Share a file from your phone", "اختر ملفاً لمشاركته": "Choose a file to share", "مشاركة الملف": "Share file", "ستظهر قائمة المشاركة في الهاتف، ومنها يمكنك اختيار تطبيقات التواصل أو Bluetooth إذا كان متاحاً.": "Your phone’s share menu will open. Pick a messaging app, or Bluetooth if available.", "سجّل ترنيمة جديدة": "Record a new hymn", "اسم التسجيل": "Recording name", "● بدء التسجيل": "● Start recording", "إيقاف وحفظ التسجيل": "Stop and save recording", "يتطلب إذن الميكروفون.": "Microphone permission is required.", "مكتبتي الصوتية": "My audio library", "لم تضف ترانيم بعد. يمكنك اختيار ملف أو تسجيل صوتك.": "No hymns yet. Choose a file or record your voice.", "طرق المساندة تختلف حسب البلد والاحتياج؛ ليس الدعم مالياً فقط.": "Ways to help differ by country and need; support is not only financial.", "كيف أقرأ دون إنترنت؟": "How do I read offline?", "الكتاب المقدس بالعربية والإنجليزية محفوظ داخل التطبيق.": "The Bible in Arabic and English is stored inside the app.", "كيف أضيف ترانيمي؟": "How do I add my hymns?", "من «مشغّل الترانيم» اضغط إضافة ملفات صوتية واختر الملفات.": "In the Hymn player, tap Add audio files and choose them.", "كيف أشارك آية؟": "How do I share a verse?", "اضغط مطولاً على الآية، أو اضغط 🖼 لمشاركتها كصورة.": "Press and hold the verse, or select it and tap Share.", "أين تُحفظ ملاحظاتي؟": "Where are my notes stored?", "على هاتفك فقط. خذ نسخة احتياطية من صفحة «ملاحظاتي» قبل حذف التطبيق.": "Only on your phone. Back them up from My notes before removing the app.", "حذف الحساب والبيانات": "Delete account and data", "صلِّ، أو تطوّع بوقتك، لخدمة الأطفال والطلاب وكبار السن وخدمات الكنيسة.": "Pray, or volunteer your time, for children, students, the elderly and church services.", "المساعدة في الأنشطة والزيارات وتنظيم الاجتماعات.": "Help with activities, visits and organizing meetings.", "مشاركة الرسائل والأنشطة والمحتوى الكنسي الموثوق.": "Share messages, activities and trusted church content.", "ترجمة المواد ومراجعة النصوص والمساعدة اللغوية.": "Translate materials, proofread and help with languages.", "المساعدة في التطبيق والصوت والملفات والتجهيزات.": "Help with the app, sound, files and equipment.", "المشاركة في التعليم والتدريب والمساندة.": "Take part in teaching, training and support.", "المشاركة في الصلاة والتشجيع والرعاية.": "Join in prayer, encouragement and care.", "آخر نسخة محفوظة. اضغط «تحديث الطرق المتاحة» لجلب أي تغييرات جديدة.": "Last saved copy. Tap refresh to get new changes.", "لا توجد فرص مساندة منشورة لهذه المنطقة حالياً. يمكن للإدارة إضافة فرص تطوع أو ترجمة أو نشر أو مساندة أخرى.": "No support opportunities are published for this region yet.", "لم تضف الإدارة وسائل دعم مالي موثقة لهذه المنطقة بعد. لن نعرض أرقام حسابات أو وسائل دفع غير معتمدة.": "No verified financial support methods have been added for this region. Unapproved account numbers are never shown.", "حول تطبيق SCOC Bahri": "About SCOC Bahri", "معلومات التطبيق والملكية وحقوق الاستخدام.": "App information, ownership and terms of use.", "كنيسة المسيح السودانية – محلية بحري": "Sudanese Church of Christ – Bahri", "تطبيق رقمي للتواصل الكنسي، والقراءة الروحية، والترانيم، والصلاة، والخدمة، والأنشطة التعليمية والترفيهية.": "A digital app for church communication, spiritual reading, hymns, prayer, service, learning and recreation.", "صاحب المشروع والحقوق": "Project owner and rights", "المالك الشخصي للمشروع والحقوق البرمجية والتصميمية الأصلية التي أنشأها أو يملكها قانوناً، مع احتفاظه بالتحكم في تطوير التطبيق وإدارته.": "The personal owner of the project and of the original software and design rights they created or lawfully own, who keeps control of the app’s development and management.", "بيانات الإصدار": "Release information", "الإصدار 1.0.0": "Version 6.2", "اسم التطبيق: SCOC Bahri": "App name: SCOC Bahri", "المنصة: Android": "Platform: Android", "اللغة: العربية والإنجليزية": "Languages: Arabic and English", "التحديث: ديسمبر 2026": "Updated: December 2026", "حقوق الاستخدام": "Terms of use", "جميع الحقوق محفوظة للمالك في الأجزاء الأصلية التي يملكها.": "All rights in the original parts are reserved by their owner.", "بيان الملكية وحقوق الاستخدام": "Ownership and usage statement", "لا يُعد إتاحة التطبيق للاستخدام الكنسي أو المجتمعي تنازلاً عن ملكية الحقوق البرمجية والتصميمية الأصلية التي يملكها المطور. لا يجوز نسخ الأجزاء المملوكة أو إعادة بيعها أو إعادة توزيعها أو إنشاء نسخة مشتقة منها دون إذن كتابي من صاحب الحقوق، مع مراعاة حقوق الأطراف الثالثة والتراخيص المفتوحة وأي مواد كنسية أو كتابية لا يملكها مطور التطبيق.": "Making the app available for church or community use does not transfer ownership of the developer’s original software and design rights. Owned parts may not be copied, resold, redistributed or adapted without written permission, while respecting third-party rights, open licenses and any church or biblical material the developer does not own.", "هذا البيان يوضح مطالبة المالك بحقوقه داخل التطبيق، لكنه لا يُعد بديلاً عن التسجيل القانوني أو إثبات الملكية لدى الجهات المختصة، ولا يدّعي تسجيل علامة تجارية باسم SCOC Bahri.": "This statement sets out the owner’s claim within the app. It does not replace legal registration or proof of ownership, and claims no registered SCOC Bahri trademark.", "رحلة اليوم": "Today's journey", "اليوم": "Today"}).forEach(([a,e])=>{if(!arToEn[a])arToEn[a]=e});
  const enToAr = Object.fromEntries(Object.entries(arToEn).map(([a,e])=>[e,a]));
  const attrs=['placeholder','title','aria-label'];
  const protectedSelectors='script,style,noscript,textarea,input,select,option,[contenteditable="true"],.bible-verse,#publicBiblePassage,.scripture-text,[data-no-translate],.user-generated-content';
  let current='ar';
  const originalText=new WeakMap(),originalAttrs=new WeakMap();
  function shouldProtect(node){
    const el=node?.nodeType===1?node:node?.parentElement;
    return !!el?.closest?.(protectedSelectors);
  }
  function translateValue(raw,map){
    const value=String(raw??''),trimmed=value.trim();
    if(!trimmed)return value;
    const lead=value.match(/^\\s*/)?.[0]||'',trail=value.match(/\\s*$/)?.[0]||'';
    if(map[trimmed])return lead+map[trimmed]+trail;
    let result=value;
    const keys=Object.keys(map).filter(k=>k.length>1).sort((x,y)=>y.length-x.length);
    for(const key of keys){
      const escaped=key.replace(/[.*+?^${}()|[\\]\\\\]/g,'\\\\    let result=value;
    const keys=Object.keys(map).filter(k=>k.length>1).sort((x,y)=>y.length-x.length);
    for(const key of keys)if(result.includes(key))result=result.split(key).join(map[key]);
    return result;
');
      result=result.replace(new RegExp(escaped,'g'),(match,offset,whole)=>{
        const before=whole[offset-1]||'',after=whole[offset+match.length]||'';
        const startsArabic=/[\\u0600-\\u06ff]/.test(key[0]),endsArabic=/[\\u0600-\\u06ff]/.test(key[key.length-1]);
        if(startsArabic&&/[\\u0600-\\u06ff]/.test(before))return match;
        if(endsArabic&&/[\\u0600-\\u06ff]/.test(after))return match;
        return map[key];
      });
    }
    return result;
  }
  function replaceText(node,map){
    if(!node||shouldProtect(node))return;
    if(!originalText.has(node))originalText.set(node,node.nodeValue||'');
    const next=translateValue(originalText.get(node),map);
    if(node.nodeValue!==next)node.nodeValue=next;
  }
  function translate(root,lang){
    if(!root)return;
    const map=lang==='en'?arToEn:enToAr;
    if(root.nodeType===3){replaceText(root,map);return;}
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    let node;while((node=walker.nextNode()))replaceText(node,map);
    const elements=root.nodeType===1?[root,...root.querySelectorAll('*')]:root.querySelectorAll('*');
    elements.forEach(el=>{
      if(el.matches?.(protectedSelectors))return;
      attrs.forEach(attr=>{
        const value=el.getAttribute(attr);if(value==null)return;
        let saved=originalAttrs.get(el);if(!saved){saved={};originalAttrs.set(el,saved)}
        if(!(attr in saved))saved[attr]=value;
        const next=translateValue(saved[attr],map);
        if(value!==next)el.setAttribute(attr,next);
      });
    });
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
  window.addEventListener('scoc:language-change',e=>apply(e.detail?.language||'ar'));
  const observer=new MutationObserver(records=>{
    if(current!=='en')return;
    for(const record of records){
      if(record.type==='characterData'){
        const node=record.target;
        if(!originalText.has(node))originalText.set(node,record.oldValue??node.nodeValue??'');
        const expected=translateValue(originalText.get(node),arToEn);
        if(node.nodeValue!==expected){originalText.set(node,node.nodeValue||'');replaceText(node,arToEn)}
        continue;
      }
      if(record.type==='attributes'){
        const el=record.target,attr=record.attributeName;
        if(!el.matches?.(protectedSelectors)&&attrs.includes(attr)){
          let saved=originalAttrs.get(el);if(!saved){saved={};originalAttrs.set(el,saved)}
          if(!(attr in saved))saved[attr]=record.oldValue??el.getAttribute(attr)??'';
          const expected=translateValue(saved[attr],arToEn);
          if(el.getAttribute(attr)!==expected){saved[attr]=el.getAttribute(attr)||'';const next=translateValue(saved[attr],arToEn);if(el.getAttribute(attr)!==next)el.setAttribute(attr,next)}
        }
        continue;
      }
      record.addedNodes.forEach(node=>{if(node.nodeType===1||node.nodeType===3)translate(node,'en')});
    }
  });
  function start(){
    observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeOldValue:true,attributeFilter:attrs});
    fetch('./locales/en.json').then(r=>{if(!r.ok)throw new Error('locale unavailable');return r.json()}).then(data=>{Object.assign(arToEn,data.translations||{});Object.assign(enToAr,Object.fromEntries(Object.entries(data.translations||{}).map(([a,e])=>[e,a])));if(current==='en')translate(document.body,'en')}).catch(()=>{});
    const saved=localStorage.getItem('scoc_language')||'ar';
    if(saved==='en')apply('en');
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
  window.SCOCLanguage={set:apply,get:()=>current,translateText:(value,lang=current)=>(lang==='en'?arToEn:enToAr)[value]||value};
})();