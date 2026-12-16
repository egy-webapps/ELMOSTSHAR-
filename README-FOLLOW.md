# نظام المتابعة والإشعارات – المستشار AL MOSTASHAR

كل الملفات دي **جديدة**، ومفيش ولا ملف قديم في موقعك اتعدّل.

## الملفات
- follow.html — صفحة "تابعنا الآن" (رابطها: /follow.html)
- follow-config.js — إعدادات Firebase بتاعتك (هتملاها)
- follow-sw.js — الخدمة اللي بتستقبل الإشعارات والموقع مقفول
- follow-manifest.json + follow-icon-192.png + follow-icon-512.png — تثبيت الموقع كتطبيق
- notify-admin.html — لوحة "إدارة المتابعين والإشعارات" (رابطها: /notify-admin.html)
- firestore.rules — قواعد الأمان (هتنسخها في Firebase)
- notify-sender/ (send.js + package.json) — السيرفر الآمن اللي بيبعت الإشعارات
- .github/workflows/send-notifications.yml — بيشغّل السيرفر ده تلقائيًا كل 5 دقايق (مجانًا)

## الخطوة 1: ارفع الملفات على GitHub
1. افتح الريبو ELMOSTSHAR- من المتصفح (وضع Desktop site أسهل).
2. Add file → Upload files، وارفع الملفات اللي في الجذر: follow.html, follow-config.js, follow-sw.js, follow-manifest.json, follow-icon-192.png, follow-icon-512.png, notify-admin.html
3. فولدر notify-sender: Add file → Create new file، اكتب في الاسم `notify-sender/send.js` والصق الكود، ثم Commit. كرر لـ `notify-sender/package.json`.
4. ملف الـ workflow: Create new file باسم `.github/workflows/send-notifications.yml` والصق محتواه، ثم Commit.

## الخطوة 2: أنشئ مشروع Firebase (مجاني)
1. ادخل console.firebase.google.com بحساب جوجل → Add project → اسمه مثلًا almostashar → كمّل (ممكن تقفل Analytics).
2. من الشاشة الرئيسية اضغط أيقونة الويب `</>` → سمّي التطبيق → Register app.
3. هيظهرلك كود فيه firebaseConfig. انسخ القيم (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId) وحطها في follow-config.js مكان "ضع_..._هنا" (تعدّل الملف من GitHub بالقلم).
4. من ⚙️ Project settings → Cloud Messaging → Web Push certificates → Generate key pair. انسخ المفتاح وحطه في vapidKey.
5. من القائمة: Build → Firestore Database → Create database → اختار Production mode وأي منطقة قريبة.
6. (مفيش حاجة تانية في Firebase: لوحة الإشعارات بتدخل بنفس مفتاح GitHub بتاع لوحة المنتجات، من غير إيميل ولا باسورد.)

## الخطوة 3: قواعد الأمان
1. Firestore Database → تبويب Rules.
2. امسح اللي فيه والصق محتوى firestore.rules كما هو (مفيش حاجة تغيّرها). اضغط Publish.

## الخطوة 4: مفتاح السيرفر (سري)
1. Project settings → Service accounts → Generate new private key → هينزل ملف JSON. **متحطوش في الموقع ولا تبعته لأي حد.**
2. في GitHub: الريبو → Settings → Secrets and variables → Actions → New repository secret
   - Name: `FIREBASE_SERVICE_ACCOUNT`
   - Secret: افتح ملف JSON وانسخ **كل** محتواه والصقه.
3. تبويب Actions → لو طلب تفعيل اضغط "I understand..." لتفعيل الـ workflows.

## الخطوة 5: التجربة
1. افتح `https://egy-webapps.github.io/ELMOSTSHAR-/follow.html` من موبايلك (Chrome على أندرويد) → اضغط "تابعنا الآن" → وافق على الإذن.
2. افتح `/notify-admin.html` → الصق نفس مفتاح GitHub → الأرقام بتتحدث كل 5 دقايق تقريبًا.
3. اكتب إشعار واضغط إرسال، وبعدين من Actions → "Send MOSTASHAR notifications" → Run workflow (لو مش عاوز تستنى الـ 5 دقايق).
4. اقفل الموقع وانتظر الإشعار، واضغط عليه يفتح الرابط.

## iPhone
لازم iOS 16.4 أو أحدث: افتح follow.html في Safari → زر المشاركة → "إضافة إلى الشاشة الرئيسية" → افتحه من الأيقونة → "تابعنا الآن".

## ملاحظات صريحة
- الإرسال بيتم خلال دقائق (مش لحظي) لأن GitHub بيشغّل المهمة كل 5 دقايق تقريبًا، وممكن يتأخر أحيانًا.
- الإشعار التلقائي عند إضافة منتج من لوحة الأدمن القديمة محتاج تعديل في اللوحة القديمة، وإنت طلبت متعدلش حاجة. دلوقتي الإرسال من notify-admin.html (فيه قوالب: منتج جديد/ساعة/نظارة/إكسسوار/عرض).
- لو عاوز زر المتابعة يظهر في الصفحة الرئيسية، كفاية تضيف رابط `follow.html` في أي مكان (ده تعديل اختياري لاحقًا).
- مفيش أرقام وهمية: كل الإحصائيات من Firestore.

## إضافات الربط بموقعك (بدون تعديل كودك)
- **الصفحة الرئيسية:** في index.html قبل `</body>` أضف سطر: `<script src="follow-inject.js" defer></script>`
- **لوحة الأدمن:** في admin.html قبل `</body>` أضف سطر: `<script src="follow-admin-addon.js"></script>`
  - بعد حفظ أي منتج جديد هتسألك اللوحة: "تبعت إشعار للمتابعين؟"
  - وهيظهر أسفل اللوحة زر "إدارة المتابعين والإشعارات".
- الإشعار من اللوحة بيتجهز في فولدر `notify-queue` (بيتعمل تلقائيًا) وبيتبعت خلال دقيقة أو اتنين.
- مهم: مفتاح GitHub اللي بتدخل بيه الأدمن لازم يكون له صلاحية كتابة على الريبو (زي ما بيعدل products.json).
- ملف send-notifications.yml اتحدّث (تشغيل فوري عند الإشعار الجديد)، استبدل القديم بالجديد.
