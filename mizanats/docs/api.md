# Mizan API — تكامل الموقع الخارجي

واجهة REST مخصصة لاستدعائها من **الخادم** في موقعك، لا من JavaScript العام في المتصفح. لا تضع مفتاح API في الواجهة الأمامية. عنوان الأساس بعد النشر هو `https://YOUR-MIZAN-HOST`، ومواصفة OpenAPI متاحة من `/api/v1/openapi.json`.

## التهيئة والحماية

- عيّن قيمة سرية باسم `MIZAN_API_KEY` من إعدادات أسرار المشروع قبل تفعيل تكامل خارجي. عند غيابها، يظل موقع ميزان الداخلي متاحاً، لكن مسارات `/api/v1` التي تحمل بيانات تُرجع `503`.
- إن كان متصفح موقعك سيستدعي API مباشرة (غير موصى به لأن ذلك يكشف المفتاح)، اضبط `MIZAN_ALLOWED_ORIGINS` على قائمة مفصولة بفواصل من أصول HTTPS الدقيقة. افتراضياً لا يُسمح بمصادر متصفح خارجية.
- الأفضل تمرير الطلب من خادم موقعك إلى ميزان. خزّن المفتاح في بيئة الخادم، واجمع موافقة صريحة لكل عملية ذكاء اصطناعي من صاحب السيرة قبل إرسال النص.
- الطلبات JSON فقط؛ الحد الأقصى 256 KiB. حدّ النص 30,000 حرف للسيرة و20,000 لوصف الوظيفة. حد الخدمة الافتراضي 60 طلباً/ساعة للفحص العام/المحلي و10 طلبات/ساعة للتحليل الذكي لكل مفتاح ومصدر، مع حد منفصل قدره 8 تحليلات AI/ساعة لواجهة موقع ميزان الداخلية.
- لا تُحفظ نصوص السير أو الوظائف في قاعدة بيانات، ولا تُسجل أجسام الطلبات. الفحص العام والتحليل المحلي حتميان ولا يرسلان النص إلى الذكاء الاصطناعي. التحليل الذكي يرسل النصين إلى مزود AI المهيأ للمشروع بعد `consent: true`.

## المسارات

### فحص ATS عام بلا وصف وظيفة

`POST /api/v1/ats`

```json
{
  "resumeText": "نص السيرة بعد استخراجه ومراجعته",
  "language": "ar",
  "documentHints": {
    "format": "pdf",
    "pages": 2,
    "suspectedColumns": true
  }
}
```

`documentHints` اختياري. القيم المعروفة لـ`format`: `pdf`, `docx`, `txt`, `pasted`. الحقول الوصفية تساعد تفسير التخطيط، ولا تستبدل تحليل الملف الأصلي. يعيد المسار فحوصاً بعناوين وشواهد وتوصيات، وعدّادات، وحدود المنهجية؛ لا يعيد درجة توافق عالمية.

### مطابقة سيرة بوصف وظيفة

`POST /api/v1/match`

الفحص المحلي الافتراضي لا يحتاج موافقة AI:

```json
{
  "resumeText": "Resume text",
  "jobDescription": "Job description",
  "language": "en",
  "analysisMode": "local"
}
```

التحليل الدلالي بالذكاء الاصطناعي يتطلب جمع موافقة صاحب السيرة لهذه العملية تحديداً، وعدم إعادة استخدام موافقة سابقة:

```json
{
  "resumeText": "Resume text",
  "jobDescription": "Job description",
  "language": "en",
  "analysisMode": "ai",
  "consent": true
}
```

القيمة `consent: true` إقرار من موقعك بأن الموافقة جُمعت فعلاً؛ لا يستطيع API استنتاج الموافقة من مجرد استدعائه. يعيد التقرير الشواهد المقبولة فقط بعد التحقق النصي، ويعيد احتساب الدرجات من النتائج المتحققة. النتائج تقديرية وليست وعداً بقرار ATS أو توظيف.

## التوثيق والمصادقة

```http
Authorization: Bearer <MIZAN_API_KEY>
Content-Type: application/json
```

فحص الصحة والتوثيق العام:

- `GET /api/v1/health` — جاهزية الخدمة، لا يحتاج مفتاحاً.
- `GET /api/v1/openapi.json` — مواصفة OpenAPI، لا تحتاج مفتاحاً.

## مثال خادم Node.js

```js
const response = await fetch(`${process.env.MIZAN_API_URL}/api/v1/ats`, {
  method: "POST",
  headers: {
    "Authorization": `Bearer ${process.env.MIZAN_API_KEY}`,
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    resumeText: extractedResumeText,
    language: "ar",
    documentHints: { format: "docx", hasTables: false }
  })
});

const result = await response.json();
if (!response.ok) throw new Error(result.error?.code ?? "mizan_api_error");
return result.data;
```

احفظ `MIZAN_API_URL` و`MIZAN_API_KEY` في أسرار خادم موقعك، لا في كود المتصفح أو HTML. لا تمرر الملفات الثنائية عبر هذا API؛ استخرج النص محلياً/على خادمك، واعرضه لصاحب السيرة للمراجعة قبل الإرسال.

## أخطاء متوقعة

| HTTP | `error.code` | المعنى |
| --- | --- | --- |
| 400 | `invalid_request` | JSON غير صالح أو تعذر تحليل الطلب. |
| 500 | `internal_error` | تعذر إكمال الطلب بسبب خطأ خادم؛ لا تحفظ الخدمة النص. |
| 401 | `unauthorized` | مفتاح API غير صحيح؛ المفتاح المفقود من إعدادات الخدمة نفسها ينتج `503`. |
| 403 | `consent_required` / `origin_not_allowed` | موافقة AI غير ممررة أو مصدر متصفح غير مسموح. إذا أُرسل `consent: false` فسيُرفض الطلب كـ`422 invalid_request`. |
| 413 | `request_too_large` | حجم JSON تجاوز 256 KiB. |
| 422 | `invalid_request` | حقل غير صالح أو نص أقصر/أطول من الحدود. |
| 429 | `rate_limited` | حد الطلبات؛ راجع `Retry-After`. |
| 502 | `analysis_unavailable` | تعذر إكمال خدمة AI؛ لم يُسجل النص. |
| 503 | `api_key_required` / `docs_unavailable` | إعداد مفتاح التكامل الخارجي غير مكتمل، أو تعذر تحميل وثيقة OpenAPI مؤقتاً. |

تعيد `data` في الوضع المحلي `score`, `band`, `categories`, `skills`, `keywords`, `requirements`, `profileSignals`, `strengths`, `gaps`, `recommendations` وعدّادات الكلمات. وفي الوضع الذكي تتضمن `engine: "ai"`, `overallScore`, `scoreBreakdown`, `hardSkills`, `softSkills`, `keywords`, `requirements`, `searchability`, `recruiterTips`, `strengths`, `gaps`, `recommendations`, و`confidenceNotes`. المخططات التفصيلية والحقول والأنواع موجودة في مواصفة OpenAPI.
الاستجابة الناجحة هي `{ "ok": true, "data": ... }`. تحتوي `data` على `kind: "general-ats"` و`language` و`checks`، مع `goodCount` و`attentionCount` و`unassessedCount` و`score` و`assessedCount` و`wordCount` و`characterCount` و`limitations`. `score` هو مؤشر مبسط من 100 محسوب من الفحوص الواضحة ÷ الفحوص القابلة للحسم؛ الفحوص غير الحاسمة مستبعدة، وليس درجة نجاح عالمية في ATS. كل عنصر فحص يعيد `id`, `title`, `status`, `detail`, `recommendation`, و`evidence`.
