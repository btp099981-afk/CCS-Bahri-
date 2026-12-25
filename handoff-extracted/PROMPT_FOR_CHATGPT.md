# المهمة: بناء AAB موقّع لتطبيق SCOC Bahri

ارفع مع هذا الملف: **المشروع المصدري كاملاً** (فيه مجلد android/) وهذه الحزمة. لا ترفع ملف المفتاح أو كلمات المرور في المحادثة.

## معلومات من ملف APK
- applicationId: org.scocbahri.church.mobile (لا تغيّره)
- versionCode 881، versionName 1.0.881
- minSdk 24، targetSdk/compileSdk 36، AGP 8.13.0، Java 21
- Capacitor مع @capacitor/filesystem و @capacitor/share
- كود أصلي خاص يجب أن يبقى: MainActivity، وScocQrScannerPlugin، وScocWidgetsPlugin، وأدوات الشاشة الرئيسية (widgets)، ومستقبلات تذكير الصلاة
- SHA-256 لشهادة توقيع الـ APK:
  88:C2:C7:D5:BD:A3:92:FC:D2:A2:BE:05:70:EC:D0:D6:20:F6:F1:EC:51:47:1F:E1:A6:79:19:6B:9D:09:9E:3D

## الخطوات
1. طبّق fixes.patch على www/ في المصدر. إن فشل، انقل التعديلات يدوياً ولا تستبدل ملفاً أحدث بملف أقدم.
2. إن وُجد index.html في جذر المشروع، طبّق عليه التعديلات نفسها.
3. لا تُعد إنشاء مشروع Android من الصفر: ستضيع الإضافات الأصلية.
4. شغّل npx cap sync android ثم bundleRelease ووقّع الناتج. ملف .github/workflows/aab.yml يفعل ذلك على GitHub Actions باستخدام Secrets (عدّله إن اختلف هيكل المشروع).
5. إن لم تستطع تشغيل البناء بنفسك فقل ذلك، ولا تدّعِ النجاح.

## إصلاحات مفتوحة
- دخول Google: يحتاج إضافة أصلية أو متصفحاً خارجياً مع deep link (الزر مخفي الآن داخل التطبيق).
- استعادة كلمة المرور: redirectTo يشير إلى https://localhost داخل التطبيق، ويحتاج رابط ويب حقيقياً.
- راجع سياسات RLS في Supabase؛ التحقق من المسؤول في الواجهة لا يكفي.
