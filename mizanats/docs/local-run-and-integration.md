# تشغيل ميزان محلياً ودمجه بموقعك

## 1. المتطلبات

- Node.js 22 LTS.
- Corepack وpnpm 11.25.0 (تُفعّلهما الأوامر أدناه).
- Docker اختياري إذا أردت تشغيله في حاوية.

## 2. التشغيل المحلي للتجربة

نزّل أرشيف المصدر، فك ضغطه، وافتح الطرفية داخل مجلد `mizanats`:

```bash
corepack enable
corepack prepare pnpm@11.25.0 --activate
pnpm install --frozen-lockfile
pnpm dev
```

افتح `http://localhost:3000`. يعمل فحص ATS العام والمطابقة المحلية دون مفتاح خارجي، وتتم معالجة الملفات والنصوص في المتصفح في هذين النمطين. لإيقاف الخادم اضغط `Ctrl+C`.

لاختبار API الخارجي محلياً، يلزم تعريف `MIZAN_API_KEY` في بيئة خادم ميزان قبل تشغيله. في Bash على Linux/macOS يمكن طلب القيمة مخفية عن الشاشة في الطرفية الحالية:

```bash
read -rsp 'MIZAN_API_KEY: ' MIZAN_API_KEY
export MIZAN_API_KEY
printf '\n'
pnpm dev
```

لا تكتب القيمة في ملف مصدر أو في واجهة المتصفح. في Windows PowerShell، عرّف متغير البيئة في نافذة طرفية محلية خاصة ولا تحفظه في ملف المشروع؛ أو استخدم Docker مع ملف أسرار محلي كما في القسم أدناه.

للتأكد من الفحوص أو التشغيل الإنتاجي:

```bash
pnpm typecheck
pnpm test
pnpm build
pnpm start
```

## 3. تكامل الموقع: الطريقة الموصى بها عبر API

يجب أن يستدعي **خادم موقعك** ميزان، لا كود JavaScript الظاهر للزوار؛ مفتاح API إذا وُضع في المتصفح يصبح مكشوفاً. أثناء التطوير، عنوان الأساس هو `http://localhost:3000`. في الإنتاج تحتاج إلى نشر خادم ميزان على HTTPS وتضع عنوانه العام في متغير `MIZAN_API_URL` في خادم موقعك.

المسارات الأساسية:

- `GET /api/v1/health` لفحص الجاهزية، دون مصادقة.
- `GET /api/v1/openapi.json` لوثيقة OpenAPI، دون مصادقة.
- `POST /api/v1/ats` لفحص ATS عام بلا وصف وظيفة. في النتيجة `data.score` مؤشر وضوح من 100، و`data.assessedCount` عدد الفحوص المحسومة؛ ليس درجة نجاح عالمية.
- `POST /api/v1/match` لمقارنة السيرة بوصف وظيفة. ابدأ بـ`analysisMode: "local"`؛ هذا لا يرسل النص إلى نموذج ذكاء اصطناعي.

في إعدادات بيئة خادم ميزان، أنشئ سرّاً جديداً باسم `MIZAN_API_KEY`. وفي خادم موقعك خزّن السر نفسه باسم `MIZAN_API_KEY` وعنوان ميزان باسم `MIZAN_API_URL`. لا تضع السر في صفحة HTML أو JavaScript العميل ولا في Git. المفتاح المخزّن ضمن مشروع Manus لا ينتقل تلقائياً مع نسخة المصدر المحلية.

مثال في خادم Node.js لموقعك:

```js
export async function reviewResume(resumeText) {
  const response = await fetch(`${process.env.MIZAN_API_URL}/api/v1/ats`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.MIZAN_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ resumeText, language: "ar" }),
  });

  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.message ?? "Mizan API error");
  return result.data; // score, assessedCount, checks, recommendations...
}
```

لمطابقة وظيفة، أرسل إلى `/api/v1/match` جسمًا مثل:

```json
{
  "resumeText": "نص السيرة بعد مراجعته",
  "jobDescription": "وصف الوظيفة المنشور",
  "language": "ar",
  "analysisMode": "local"
}
```

إذا اخترت `analysisMode: "ai"`، اجمع موافقة صريحة من صاحب السيرة لهذه العملية قبل الإرسال فقط، ثم أرسل `"consent": true`. موافقة سابقة لا تكفي. خدمة التحليل الذكي تستخدم إعدادات Manus المهيأة في الخادم؛ متغيرا `MANUS_API_URL` و`MANUS_API_KEY` المتوفران في مشروع Manus لا يُضمّنان في الأرشيف المحلي. أما الفحص العام والمطابقة المحلية فلا يحتاجان خدمة LLM.

## 4. تضمين الواجهة كاملة داخل موقعك

إذا أردت عرض تجربة ميزان كاملة دون برمجة واجهة جديدة، انشر الموقع على HTTPS ثم ضمّنه داخل صفحة موقعك عبر `iframe`:

```html
<iframe
  src="https://YOUR-MIZAN-HOST"
  title="ميزان — فحص السيرة الذاتية"
  loading="lazy"
  style="width:100%; min-height:900px; border:0; border-radius:12px"
></iframe>
```

لا تستخدم `http://localhost:3000` في موقع عام؛ هذا العنوان يعمل على جهاز الزائر نفسه فقط. الـiframe يعرض الموقع المنشور؛ لا تضع أي مفتاح API داخل الصفحة الأم.

## 5. تشغيل حاوية إنتاجية

يوجد `Dockerfile` جاهز ويبني الواجهة والخادم. أنشئ ملف أسرار محلياً غير مضاف إلى Git (مثل `.env.local`) يحتوي فقط على `MIZAN_API_KEY` الذي أنشأته، ثم مرّره إلى Docker وقت التشغيل:

```bash
docker build -t mizanats .
docker run --rm --env-file .env.local -p 3000:3000 mizanats
```

انشر صورة الحاوية لدى مزودك على HTTPS، واضبط `MIZAN_API_KEY` في إعدادات أسرار الخدمة الإنتاجية. استخدم نفس العنوان العام في `MIZAN_API_URL` لدى موقعك المستدعي. لا ترفع `.env.local` أو تضفه إلى Git.

## 6. اختبار API المحلي

بعد تشغيل الخادم وتعيين المفتاح في بيئته، يمكن اختبار الجاهزية:

```bash
curl http://localhost:3000/api/v1/health
```

لاختبار الفحص، استخدم نصاً تجريبياً غير حساس وأرسل الطلب من الطرفية التي تملك المفتاح:

```bash
curl -X POST http://localhost:3000/api/v1/ats \
  -H "Authorization: Bearer $MIZAN_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"resumeText":"هذه سيرة تجريبية تحتوي أكثر من ثلاثين حرفاً للاختبار فقط.","language":"ar"}'
```

لا ترسل بيانات سير حقيقية في اختبارات التكامل. حدود النص والموافقة والأخطاء موضحة في [دليل API](api.md).
