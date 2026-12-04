export type AuditLanguage = "ar" | "en";
export type AuditStatus = "good" | "attention" | "neutral";

export interface DocumentHints {
  format?: "pdf" | "docx" | "txt" | "pasted";
  pages?: number;
  hasTables?: boolean;
  suspectedColumns?: boolean;
}

export interface ATSCheck {
  id: string;
  title: string;
  status: AuditStatus;
  detail: string;
  recommendation: string;
  evidence: string;
}

export interface GeneralATSAudit {
  kind: "general-ats";
  language: AuditLanguage;
  checks: ATSCheck[];
  goodCount: number;
  attentionCount: number;
  unassessedCount: number;
  score: number;
  assessedCount: number;
  wordCount: number;
  characterCount: number;
  sourceFormat: DocumentHints["format"];
  pages?: number;
  limitations: string[];
}

function normalize(value: string): string {
  return value.normalize("NFKC")
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .toLocaleLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
    .replace(/\s+/g, " ").trim();
}

function wordCountOf(text: string): number {
  return text.trim().split(/[\s\u00a0]+/u).filter(Boolean).length;
}

function lineFor(text: string, pattern: RegExp): string {
  return text.split(/[\r\n]+/u).map((line) => line.trim()).find((line) => pattern.test(normalize(line)))?.slice(0, 220) ?? "";
}

function hasHeading(text: string, pattern: RegExp): boolean {
  return text.split(/[\r\n]+/u).some((line) => pattern.test(normalize(line.trim())));
}

const HEADINGS = [
  /(?:professional\s+)?(?:summary|profile|objective)|نبذة|ملخص|الملخص المهني|الهدف المهني/u,
  /(?:work\s+)?experience|employment|career\s+history|الخبرة المهنية|الخبرة العملية|الخبرة|التاريخ الوظيفي/u,
  /education|academic|التعليم|المؤهلات|المؤهل العلمي/u,
  /(?:technical\s+)?skills|competencies|المهارات|الكفاءات/u,
  /certifications|projects|courses|الشهادات|الدورات|المشاريع|الإنجازات/u,
];
const EXPERIENCE_HEADING = /(?:work\s+)?experience|employment|career\s+history|الخبرة المهنية|الخبرة العملية|الخبرة|التاريخ الوظيفي/u;
const EDUCATION_HEADING = /education|academic|التعليم|المؤهلات|المؤهل العلمي/u;
const DATE_PATTERN = /(?:\b(?:19|20)\d{2}\b|\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(?:19|20)\d{2}\b|\b\d{1,2}[/-](?:19|20)?\d{2}\b|(?:يناير|فبراير|مارس|أبريل|ابريل|مايو|يونيو|يوليو|أغسطس|اغسطس|سبتمبر|أكتوبر|اكتوبر|نوفمبر|ديسمبر)\s+(?:19|20)\d{2})/iu;

export function buildGeneralATSAudit(text: string, language: AuditLanguage, hints: DocumentHints = {}): GeneralATSAudit {
  const normalized = normalize(text);
  const lines = text.split(/[\r\n]+/u).map((line) => line.trim()).filter(Boolean);
  const words = wordCountOf(text);
  const email = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/iu)?.[0] ?? "";
  const phone = text.match(/(?:\+?[\d٠-٩][\d٠-٩\s().-]{6,}[\d٠-٩])/u)?.[0]?.trim() ?? "";
  const foundHeadings = HEADINGS.filter((pattern) => hasHeading(text, pattern)).length;
  const experienceIndex = lines.findIndex((line) => EXPERIENCE_HEADING.test(normalize(line)));
  const educationIndex = lines.findIndex((line) => EDUCATION_HEADING.test(normalize(line)));
  const endOfExperience = educationIndex > experienceIndex && experienceIndex >= 0 ? educationIndex : lines.length;
  const experienceLines = experienceIndex >= 0
    ? lines.slice(experienceIndex, endOfExperience)
    : educationIndex >= 0 ? lines.slice(0, educationIndex) : lines;
  const workDateLines = experienceLines.filter((line) => DATE_PATTERN.test(normalize(line)));
  const numberMarkers = (normalized.match(/(?:\b\d+(?:[.,]\d+)?\s*%|\b\d[\d,.]*\b|[$€£]\s?\d)/gu) ?? []).length;
  const checks: ATSCheck[] = [];

  checks.push({
    id: "text-volume",
    title: language === "ar" ? "كمية النص القابل للاستخراج" : "Extractable text volume",
    status: words >= 120 ? "good" : words >= 45 ? "neutral" : "attention",
    detail: language === "ar" ? `استُخرج نحو ${words} كلمة و${text.length} حرفاً. هذا يقيس النص المتاح للفحص، لا جودة السيرة أو نجاحها في نظام توظيف.` : `About ${words} words and ${text.length} characters were extracted. This measures available text, not resume quality or success in an ATS.`,
    recommendation: language === "ar" ? "راجع اكتمال النص المستخرج مقارنةً بالملف الأصلي، خصوصاً إذا كانت السيرة أطول من صفحة." : "Compare the extracted text with the original file, especially if the resume spans more than one page.",
    evidence: text.trim().slice(0, 150),
  });

  checks.push({
    id: "contact",
    title: language === "ar" ? "معلومات التواصل" : "Contact information",
    status: email && phone ? "good" : "attention",
    detail: language === "ar" ? `البريد الإلكتروني ${email ? "ظاهر" : "غير ظاهر بوضوح"}، ورقم الهاتف ${phone ? "ظاهر" : "غير ظاهر بوضوح"}. لا يلزم إدراج عنوان المنزل.` : `Email ${email ? "found" : "not clearly found"}; phone ${phone ? "found" : "not clearly found"}. A home address is not required.`,
    recommendation: language === "ar" ? "تأكد من ظهور بريد إلكتروني مهني ورقم هاتف صحيحين في النص المستخرج." : "Make sure a professional email address and reachable phone number appear in the extracted text.",
    evidence: [email, phone].filter(Boolean).join(" · "),
  });

  checks.push({
    id: "sections",
    title: language === "ar" ? "وضوح عناوين الأقسام" : "Section-heading clarity",
    status: foundHeadings >= 3 ? "good" : foundHeadings >= 2 ? "neutral" : "attention",
    detail: language === "ar" ? `تم التعرف على ${foundHeadings} من 5 مجموعات عناوين شائعة؛ قد تختلف البنية المناسبة حسب المجال.` : `${foundHeadings} of 5 common heading groups were detected; suitable structure varies by field.`,
    recommendation: language === "ar" ? "استخدم عناوين مباشرة مثل الخبرة والتعليم والمهارات بدلاً من عناوين مبتكرة غير مألوفة." : "Use direct headings such as Experience, Education, and Skills rather than unusual labels.",
    evidence: lines.filter((line) => HEADINGS.some((pattern) => pattern.test(normalize(line)))).slice(0, 4).join(" · "),
  });

  checks.push({
    id: "experience-dates",
    title: language === "ar" ? "تواريخ الخبرة المهنية" : "Employment dates",
    status: workDateLines.length ? "good" : "attention",
    detail: workDateLines.length ? (language === "ar" ? `ظهر تاريخ قابل للتعرّف في ${workDateLines.length} سطر/أسطر ضمن قسم الخبرة. لم تُحتسب سنوات الدراسة.` : `Recognizable dates appeared on ${workDateLines.length} line(s) in the experience section. Education years were excluded.`) : (language === "ar" ? "لم يُعثر على تاريخ واضح قرب قسم الخبرة المهنية؛ قد يكون ترتيب الأقسام أو استخراج النص سبباً لذلك." : "No clear date was found near the experience section; section order or text extraction may affect this check."),
    recommendation: language === "ar" ? "أظهر شهراً وسنة أو سنة واضحة لكل دور، وحافظ على نمط زمني متسق." : "Show a clear month/year or year for each role and use a consistent date format.",
    evidence: workDateLines.slice(0, 3).join(" · ").slice(0, 220),
  });

  const educationLine = lineFor(text, EDUCATION_HEADING);
  checks.push({
    id: "education-section",
    title: language === "ar" ? "قسم التعليم" : "Education section",
    status: educationLine ? "good" : "attention",
    detail: educationLine ? (language === "ar" ? "عُثر على عنوان تعليم أو مؤهلات في النص." : "An education or academic-credentials heading was found in the text.") : (language === "ar" ? "لم يظهر عنوان تعليم واضح في النص؛ قد يكون غير مطلوب أو خارج الجزء المستخرج." : "No clear education heading appeared; it may be unnecessary or outside the extracted section."),
    recommendation: language === "ar" ? "أضف التعليم والمؤهلات ذات الصلة فقط، مع اسم المؤهل والجهة عند الاقتضاء." : "Include relevant education and credentials, with the qualification and institution where appropriate.",
    evidence: educationLine,
  });

  checks.push({
    id: "impact",
    title: language === "ar" ? "نتائج وإنجازات قابلة للتحقق" : "Evidence of measurable outcomes",
    status: numberMarkers >= 3 ? "good" : numberMarkers > 0 ? "neutral" : "neutral",
    detail: language === "ar" ? `عُثر على ${numberMarkers} إشارة رقمية تقريباً؛ الفحص لا يميز أرقام الإنجاز من التواريخ أو أرقام الاتصال.` : `About ${numberMarkers} numeric markers were found; this check cannot distinguish outcomes from dates or contact details.`,
    recommendation: language === "ar" ? "عند توفرها، اذكر أثر العمل بأرقام صادقة، مثل الوقت أو الجودة أو التكلفة؛ لا تضف رقماً غير موثق." : "When accurate, quantify impact such as time, quality, or cost; never add an unsupported figure.",
    evidence: lines.filter((line) => /(?:\b\d+(?:[.,]\d+)?\s*%|\b\d[\d,.]*\b|[$€£]\s?\d)/u.test(normalize(line))).slice(0, 2).join(" · ").slice(0, 220),
  });

  const layoutKnown = typeof hints.hasTables === "boolean" || typeof hints.suspectedColumns === "boolean";
  const layoutRisk = hints.hasTables === true || hints.suspectedColumns === true;
  const headingSequence = lines.filter((line) => HEADINGS.some((pattern) => pattern.test(normalize(line)))).slice(0, 6).join(" ← ");
  checks.push({
    id: "reading-order",
    title: language === "ar" ? "تسلسل القراءة المستخرج" : "Extracted reading order",
    status: layoutRisk ? "attention" : "neutral",
    detail: layoutRisk
      ? (language === "ar" ? `ظهرت علامة جدول/أعمدة محتملة؛ راجع ترتيب القراءة في النص أدناه مقابل الملف الأصلي.${headingSequence ? ` تسلسل العناوين المستخرج: ${headingSequence}.` : " لم تظهر عناوين أقسام معروفة."}` : `A table/column signal appeared; compare the extracted order below with the original file.${headingSequence ? ` Extracted heading sequence: ${headingSequence}.` : " No recognized section headings appeared."}`)
      : (language === "ar" ? `لا يمكن إثبات ترتيب القراءة من النص وحده؛ العناوين التي التقطها الفاحص: ${headingSequence || "لم تُلتقط عناوين معروفة"}. راجع ترتيب النص المعروض مع الملف الأصلي.` : `Reading order cannot be proven from text alone; recognized headings: ${headingSequence || "none"}. Compare the displayed text with the original file.`),
    recommendation: language === "ar" ? "انسخ النص من الملف الأصلي إلى محرر نصي وقارن تسلسل الاسم والعناوين والتواريخ قبل التقديم." : "Copy text from the original into a plain-text editor and compare the name, headings, and dates before applying.",
    evidence: headingSequence.slice(0, 220),
  });
  checks.push({
    id: "layout",
    title: language === "ar" ? "مؤشرات الجداول أو الأعمدة" : "Table or column signals",
    status: layoutRisk ? "attention" : "neutral",
    detail: layoutRisk
      ? (language === "ar" ? `ظهرت إشارة تنسيق تستحق مراجعة الملف الأصلي${hints.hasTables ? " (جدول)" : ""}${hints.suspectedColumns ? " (أعمدة محتملة)" : ""}. لا يعني ذلك أن ATS معيناً سيفشل.` : `A layout signal deserves review in the original file${hints.hasTables ? " (table)" : ""}${hints.suspectedColumns ? " (possible columns)" : ""}. It does not prove a specific ATS will fail.`)
      : !layoutKnown
        ? (language === "ar" ? "لا يمكن استنتاج الجداول أو الأعمدة من نص ملصوق وحده؛ التخطيط المرئي غير مقاس." : "Tables or columns cannot be inferred from pasted text alone; visual layout was not assessed.")
        : (language === "ar" ? "لم يكتشف الفاحص علامة واضحة على جدول أو أعمدة، لكن ذلك لا يضمن طريقة قراءة أي ATS." : "No clear table/column signal was detected, but this does not guarantee how any ATS will parse the file."),
    recommendation: language === "ar" ? "افتح الملف الأصلي وتأكد أن ترتيب القراءة يبقى منطقياً عند تحديد النص أو نسخه إلى محرر نص عادي." : "Open the original file and confirm reading order remains logical when selecting or copying text into a plain-text editor.",
    evidence: hints.format ? `${hints.format.toUpperCase()}${hints.pages ? ` · ${hints.pages} ${language === "ar" ? "صفحة" : "page(s)"}` : ""}` : (language === "ar" ? "نص مُلصق" : "Pasted text"),
  });

  const checksIn = (status: AuditStatus) => checks.filter((item) => item.status === status).length;
  const goodCount = checksIn("good");
  const attentionCount = checksIn("attention");
  const unassessedCount = checksIn("neutral");
  const assessedCount = goodCount + attentionCount;
  const score = assessedCount ? Math.round((goodCount / assessedCount) * 100) : 0;
  const limitations = language === "ar"
    ? ["المؤشر من 100 يساوي عدد الفحوص الواضحة ÷ الفحوص القابلة للحسم × 100؛ الفحوص غير الحاسمة مستبعدة، وكل فحص محسوم له الوزن نفسه.", "هذه مؤشرات عامة على النص والبنية؛ تختلف المحللات وقواعد الفرز باختلاف المنصة وصاحب العمل، لذلك لا تمثل درجة ATS عالمية.", "لا يوجد وصف وظيفة في هذا النمط؛ لذلك لم تُحسب مطابقة مهارات أو درجة ملاءمة لوظيفة.", "قد لا تعكس معاينة النص التخطيط البصري بالكامل، ولا تضمن قبول الملف أو قرار التوظيف."]
    : ["The /100 indicator is clear checks ÷ determinable checks × 100; inconclusive checks are excluded and each determinable check has equal weight.", "These are general text and structure signals; parsers and screening rules vary by platform and employer, so this is not a universal ATS score.", "No job description is used in this mode, so role-specific skill matching and fit scoring are not calculated.", "Extracted text may not fully represent visual layout and cannot guarantee file acceptance or a hiring decision."];

  return {
    kind: "general-ats",
    language,
    checks,
    goodCount,
    attentionCount,
    unassessedCount,
    score,
    assessedCount,
    wordCount: words,
    characterCount: text.length,
    sourceFormat: hints.format,
    pages: hints.pages,
    limitations,
  };
}
