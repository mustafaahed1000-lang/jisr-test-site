# جسر — شبكة خريجي جامعة القدس المفتوحة

الموقع يخدمه خادم Node.js واحد على المنفذ `8888`. صفحات الواجهة في جذر المشروع و`T2/`، وواجهات API في `oracle/functions/`. لا يعتمد التشغيل الحالي على Netlify.

## التشغيل المحلي

1. انسخ `.env.example` إلى `.env` وأضف مفاتيح الخدمات التي تريد تشغيلها. لا تضع المفاتيح في ملفات الواجهة.
2. شغّل `npm install` مرة واحدة، ثم `npm run dev`.
3. افتح `http://localhost:8888/T2/index.html`.

إذا كان الخادم يعمل بالفعل على المنفذ 8888، لا تبدأ نسخة ثانية عليه. فتح ملف HTML عبر `file://` لا يشغّل API.

## النشر على Oracle Cloud

دليل النشر على Oracle وإعداد البيئة في [DEPLOYMENT_SETUP.md](DEPLOYMENT_SETUP.md). يعمل Node API محليًا على loopback خلف Nginx؛ ملفات الوظائف موجودة في `oracle/functions/`.

لا تنشر منافذ CDP أو Neko للجمهور، ولا تضع `.env` في صورة Docker أو Git. أعد ضبط أي مفاتيح ظهرت سابقًا في محادثة أو لقطات شاشة.

## واجهات المشروع

- `GET /api/health` — فحص تكوين الخدمات.
- `POST /api/university-assistant` — مساعد الجامعة والبحث العام.
- `POST /api/research/live` و`GET /api/research/frame` — بث صور شاشة Chromium الحقيقية أثناء البحث.
- `POST /api/ai/create-resume`, `/api/ai/improve-resume`, `/api/ai/analyze-ats`, `/api/jobs/search` — خدمات بوابة الخريجين.
- `GET/PUT /api/profile` و`GET/POST /api/resumes` — خدمات ملف الطالب، حسب إعداد Supabase.

## الاختبار

`npm test` يشغّل اختبارات المنطق والتوجيه والمصادر والمحتوى المحلي بمزودات وهمية. لا يثبت وحده أن Google أو Facebook أو بوابة خارجية تستجيب حيًا، ولا يضمن الوصول إلى كل سيرة أو خبر. ذلك يتأثر بوصول الشبكة، تحقق الموقع، صلاحيات API وتحديث الفهارس. نتائج البحث التي لا تتوفر لها أدلة لا ينبغي أن تتحول إلى روابط أو بيانات مخترعة.

بوابة الخريجين المهنية في `career-portal/` تعتمد على Supabase Auth/Postgres/Storage. ابدأ إعدادها من [DEPLOYMENT_SETUP.md](DEPLOYMENT_SETUP.md)، وراجع سياسات RLS قبل استعمال بيانات حقيقية.

فيديو خلفية النهر محفوظ عبر Git LFS. بعد استنساخ المستودع، شغّل `git lfs pull` من مجلد المشروع لتنزيل الفيديو قبل التشغيل.
