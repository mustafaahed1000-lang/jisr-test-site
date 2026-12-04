// Shared Arabic display labels for the candidate engine (veriworkly/ats-engine).
// Deterministic map, meaning preserved from the engine's published rule text.
// Used by ats-preview.html and the studio audit modal.
window.ATS_ENGINE_LABELS = (function () {
const RULE_AR = {
  'ats-v2.parse.text': ['الملف غير قابل للقراءة النصية', 'احفظ السيرة كملف PDF نصّي وليس كصورة ممسوحة ضوئيًا.'],
  'ats-v2.contact.email': ['البريد الإلكتروني غير موجود', 'أضف بريدًا إلكترونيًا أعلى الصفحة الأولى كنص عادي داخل المتن.'],
  'ats-v2.contact.position': ['موضع معلومات الاتصال', 'ضع البريد والهاتف أعلى الصفحة الأولى داخل متن المستند لا في الترويسة.'],
  'ats-v2.structure.experience': ['قسم الخبرة غير واضح', 'أضف عنوانًا واضحًا مثل «الخبرة العملية» فوق تاريخك المهني.'],
  'ats-v2.structure.education': ['قسم التعليم غير واضح', 'أضف عنوان «التعليم» فوق المؤهلات.'],
  'ats-v2.structure.skills': ['قسم المهارات غير واضح', 'أضف عنوان «المهارات» فوق قائمة المهارات.'],
  'ats-v2.format.length': ['السيرة قصيرة', 'أضف لكل دور حديث نقاطًا توضح ما أنجزته وما نتج عنه.'],
  'ats-v2.format.letterSpacing': ['تباعد أحرف في العناوين', 'أزل تباعد الأحرف من عناوين الأقسام لتُستخرج ككلمات.'],
  'ats-v2.content.metrics': ['إنجازات غير مكمّأة', 'إن توفرت لديك أرقام حقيقية قابلة للتحقق (نسبة تحسّن فعلية، عدد مستخدمين حقيقي، مدة فعلية) فاذكرها؛ وإلا صِف النتيجة وصفاً نوعياً صادقاً (ماذا أنجزت ولمن). لا تخترع أي رقم إطلاقاً.'],
  'ats-v2.content.verbs': ['أفعال إنجاز ضعيفة', 'استبدل العبارات العامة بفعل محدد قمت به.'],
  'ats-v2.content.buzzwords': ['عبارات حشو', 'استبدل العبارات العامة بإنجاز محدد.'],
  'ats-v2.format.columns': ['تخطيط متعدد الأعمدة', 'استخدم عمودًا واحدًا؛ الأعمدة تُستخرج بترتيب مشوّش.'],
  'ats-v2.format.tables': ['جداول في السيرة', 'استبدل الجداول بفقرات ونقاط عادية.'],
  'ats-v2.content.timeline': ['تعارض في التواريخ', 'راجع التواريخ: لا يبدأ دور بعد اليوم، وحذف تاريخ النهاية يجعل الأدوار متداخلة.'],
  'ats-v2.content.skillEvidence': ['مهارات بلا سياق', 'اذكر كل مهارة أساسية ضمن الدور أو المشروع الذي استخدمتها فيه، لا في القائمة فقط.'],
  'ats-v2.parse.imageOnly': ['السيرة صورة فقط', 'صدّر السيرة كملف PDF نصّي بدل مسحها أو حفظها كصورة.'],
  'ats-v2.integrity.promptInjection': ['تعليمات موجهة لأنظمة الفحص', 'أزلها؛ يُنظر إلى التعليمات الموجهة للذكاء الاصطناعي كتلاعب وقد ترفضها أنظمة الفرز.'],
  'ats-v2.integrity.hiddenText': ['نص مخفي', 'أزل النص المخفي؛ يُقرأ ويُعامل كحشو كلمات مفتاحية.'],
  'ats-v2.integrity.copiedPosting': ['نص منسوخ من إعلان وظيفة', 'صِف خبرتك أنت؛ النص المنسوخ من الإعلان يُكتشف فور قراءته.'],
  'ats-v2.integrity.invisibleCharacters': ['محارف غير مرئية', 'أزل المحارف عديمة العرض، وأعد كتابة أي كلمة قسّمتها.'],
  'ats-v2.integrity.homoglyphs': ['أحرف متشابهة شكليًا', 'أعد كتابة تلك الكلمات؛ تبدو صحيحة لكن البحث لا يطابقها.'],
  'ats-v2.integrity.keywordStuffing': ['حشو كلمات مفتاحية', 'اذكر كل مهارة حيث استخدمتها؛ التكرار لا يرفع درجة المطابقة.'],
  'ats-v2.format.photo': ['صورة شخصية', 'اترك الصورة إلا إذا كانت متوقعة في بلد التقديم.'],
  'ats-v2.parse.roles': ['تعذر استخراج الأدوار الوظيفية', 'امنح كل وظيفة سطرًا يتضمن المسمى وجهة العمل ومدة التواريخ.'],
  'ats-v2.parse.roleCompleteness': ['بيانات أدوار ناقصة', 'تأكد أن كل وظيفة تذكر المسمى وجهة العمل ومدة التواريخ.'],
  'ats-v2.parse.contact': ['بيانات اتصال ناقصة', 'اذكر الاسم والبريد الإلكتروني ورقم الهاتف كنص عادي.'],
  'ats-v2.privacy.dateOfBirth': ['تاريخ الميلاد', 'احذف تاريخ الميلاد إلا إذا كان متوقعًا في بلد التقديم.'],
  'ats-v2.writing.firstPerson': ['ضمير المتكلم', 'اكتب النقاط دون ضمير متكلم صريح.'],
  'ats-v2.writing.passiveVoice': ['صيغة مبني للمجهول', 'فضّل صيغة واضحة الفاعل.'],
  'ats-v2.writing.weakOpeners': ['بدايات نقاط ضعيفة', 'ابدأ كل نقطة بفعل إنجاز محدد.'],
  'ats-v2.writing.tense': ['زمن الأفعال', 'وحّد زمن الأفعال: ماضٍ للأدوار السابقة وحاضر للدور الحالي.'],
  'ats-v2.writing.bulletLength': ['نقاط طويلة', 'اجعل كل نقطة بسطر أو سطرين: فعل واحد ونتيجته؛ قسّم الطويلة إلى نقطتين.'],
  'ats-v2.writing.bulletsPerRole': ['عدد النقاط لكل دور', 'اجعل لكل دور نقطتين إلى ثمانية: كافية لإظهار الإنجاز ومقروءة.'],
  'ats-v2.writing.repeatedOpeners': ['بدايات متكررة', 'نوّع الأفعال الافتتاحية لتقرأ كل نقطة كإنجاز مستقل.'],
  'ats-v2.writing.dateFormats': ['تنسيق التواريخ', 'وحّد تنسيق التواريخ في كامل السيرة.']
};
const TEXT_AR = [
  [/Recovered (\d+) words of text\.?/i, 'استُخرج $1 كلمة من النص.'],
  [/(\d+) roles? (?:was|were) recovered from the work history\.?/i, 'استُخرج $1 من الأدوار الوظيفية.'],
  [/An email address was found\.?/i, 'عُثر على بريد إلكتروني.'],
  [/An experience section heading was found\.?/i, 'عُثر على عنوان قسم خبرة.'],
  [/(\d+)% of content lines carry a number\.?/i, '$1٪ من أسطر المحتوى تحمل رقمًا.'],
  [/Only (\d+) words of text could be recovered\.?/i, 'تم استخراج $1 كلمة فقط من النص.'],
  [/No roles could be recovered from the work history\.?/i, 'تعذر استخراج أي دور من تاريخ العمل.'],
  [/Only (\d+)% of recovered roles are complete\.?/i, '$1٪ فقط من الأدوار المستخرجة مكتملة البيانات.'],
  [/Only (\d+)% of the expected contact fields were recovered\.?/i, '$1٪ فقط من حقول الاتصال المتوقعة عُثر عليها.']
];

  function arText(en) {
    for (const [re, ar] of TEXT_AR) { const m = String(en).match(re); if (m) return ar.replace('$1', m[1]); }
    return null;
  }
  return { RULE_AR, arText };
})();
