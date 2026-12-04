import type { Language } from "./matcher";
import { normalizeText } from "./matcher";

export type LocalAuditState = "good" | "attention" | "neutral";
export interface LocalAuditItem {
  id: string;
  title: string;
  status: LocalAuditState;
  detail: string;
  recommendation: string;
}

export function buildLocalAudit(resume: string, job: string, language: Language) {
  const normalized = normalizeText(resume);
  const words = normalized.split(/\s+/u).filter(Boolean).length;
  const email = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/iu.test(resume);
  const phone = /(?:\+?\d[\d\s().-]{6,}\d)/u.test(resume);
  const checks: LocalAuditItem[] = [
    {
      id: "contact",
      title: language === "ar" ? "معلومات التواصل" : "Contact information",
      status: email && phone ? "good" : "attention",
      detail: language === "ar"
        ? `البريد ${email ? "موجود" : "غير واضح"}، والهاتف ${phone ? "موجود" : "غير واضح"}. لا يلزم إدراج عنوان منزلي كامل.`
        : `Email ${email ? "found" : "not clearly found"}; phone ${phone ? "found" : "not clearly found"}. A full home address is not necessary.`,
      recommendation: language === "ar" ? "تأكد من ظهور بريد مهني ورقم هاتف يمكن التواصل عبره." : "Make sure a professional email and reachable phone number are visible.",
    },
  ];

  const headingPatterns = [
    /(?:summary|profile|نبذة|ملخص|الملخص المهني)/u,
    /(?:experience|employment|work history|الخبرة|الخبرات|الخبرة المهنية|التاريخ الوظيفي)/u,
    /(?:education|academic|التعليم|المؤهلات|المؤهل العلمي)/u,
    /(?:skills|technical skills|المهارات|المهارات التقنية)/u,
  ];
  const foundHeadings = headingPatterns.filter((pattern) => pattern.test(normalized)).length;
  checks.push({
    id: "headings",
    title: language === "ar" ? "عناوين الأقسام" : "Section headings",
    status: foundHeadings >= 3 ? "good" : foundHeadings >= 2 ? "neutral" : "attention",
    detail: language === "ar" ? `تم التعرّف على ${foundHeadings} من 4 أنواع شائعة للعناوين.` : `${foundHeadings} of 4 common section-heading types were detected.`,
    recommendation: language === "ar" ? "استخدم عناوين مباشرة مثل الخبرة والتعليم والمهارات لتسهيل القراءة الآلية." : "Use clear headings such as Experience, Education, and Skills to help parsers.",
  });

  const datePattern = /(?:\b(?:19|20)\d{2}\b|\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(?:19|20)\d{2}\b|\b\d{1,2}[/-]\d{4}\b|(?:يناير|فبراير|مارس|أبريل|ابريل|مايو|يونيو|يوليو|أغسطس|اغسطس|سبتمبر|أكتوبر|اكتوبر|نوفمبر|ديسمبر)\s+(?:19|20)\d{2})/iu;
  const date = resume.split(/[\n\r]+/).some((line) => !/(?:education|academic|degree|التعليم|المؤهلات|بكالوريوس|ماجستير|دكتوراه)/iu.test(line) && datePattern.test(line));
  checks.push({
    id: "dates",
    title: language === "ar" ? "تنسيق التواريخ" : "Date formatting",
    status: date ? "good" : "attention",
    detail: date ? (language === "ar" ? "عُثر على سنة أو تاريخ قابل للقراءة في النص." : "A readable year or date pattern was found.") : (language === "ar" ? "لم يُعثر على تاريخ عمل واضح في النص." : "No clear employment date was found in the text."),
    recommendation: language === "ar" ? "اكتب شهراً وسنة أو سنة واضحة لكل وظيفة، وبنمط واحد." : "Use a clear month/year or year for each role and keep the format consistent.",
  });

  const roleGroups: Array<{ terms: string[]; label: Record<Language, string> }> = [
    { terms: ["data analyst", "محلل بيانات", "محللة بيانات"], label: { ar: "محلل بيانات", en: "Data analyst" } },
    { terms: ["developer", "مطور", "مبرمج"], label: { ar: "مطور", en: "Developer" } },
    { terms: ["engineer", "مهندس"], label: { ar: "مهندس", en: "Engineer" } },
    { terms: ["analyst", "محلل", "محللة"], label: { ar: "محلل", en: "Analyst" } },
    { terms: ["manager", "مدير", "مديرة"], label: { ar: "مدير", en: "Manager" } },
    { terms: ["designer", "مصمم", "مصممة"], label: { ar: "مصمم", en: "Designer" } },
    { terms: ["accountant", "محاسب", "محاسبة"], label: { ar: "محاسب", en: "Accountant" } },
  ];
  const normalizedJob = normalizeText(job);
  const targetRole = roleGroups.find((role) => role.terms.some((term) => normalizedJob.includes(normalizeText(term))));
  const targetTitle = targetRole?.label[language];
  const titleMatches = Boolean(targetRole?.terms.some((term) => normalized.includes(normalizeText(term))));
  checks.push({
    id: "title",
    title: language === "ar" ? "تطابق المسمى الوظيفي" : "Job-title alignment",
    status: !targetTitle ? "neutral" : titleMatches ? "good" : "attention",
    detail: !targetTitle
      ? (language === "ar" ? "تعذّر تحديد مسمى واحد بوضوح من نص الإعلان." : "A single job title could not be identified confidently from the post.")
      : titleMatches
        ? (language === "ar" ? `توجد صيغة مرتبطة بالمسمى «${targetTitle}» في نص السيرة.` : `A related form of “${targetTitle}” appears in the resume.`)
        : (language === "ar" ? `ظهر مسمى قريب من «${targetTitle}» في الإعلان ولم يظهر في السيرة.` : `A term related to “${targetTitle}” appears in the job post but not the resume.`),
    recommendation: language === "ar" ? "استخدم المسمى المستهدف في الملخص المهني إذا كان يعكس خبرتك فعلاً." : "Use the target title in your profile summary only if it accurately reflects your experience.",
  });

  const measurable = (resume.match(/(?:\b\d+(?:\.\d+)?\s*%|\b\d[\d,.]*\b|[$€£]\s?\d)/gu) ?? []).length;
  const link = /(?:https?:\/\/|www\.)/iu.test(resume);
  const summary = /(?:summary|profile|نبذة|ملخص|الملخص المهني)/u.test(normalized);
  const tips: LocalAuditItem[] = [
    {
      id: "summary",
      title: language === "ar" ? "الملخص المهني" : "Professional summary",
      status: summary ? "good" : "attention",
      detail: summary ? (language === "ar" ? "عُثر على عنوان ملخص أو نبذة مهنية." : "A summary or profile heading was found.") : (language === "ar" ? "لم يظهر عنوان واضح لملخص مهني." : "No clear summary/profile heading was found."),
      recommendation: language === "ar" ? "قدّم ملخصاً موجزاً يربط خبرتك بالوظيفة المستهدفة." : "Add a short summary connecting your experience to the target role.",
    },
    {
      id: "impact",
      title: language === "ar" ? "نتائج قابلة للقياس" : "Measurable impact",
      status: measurable >= 3 ? "good" : measurable ? "neutral" : "attention",
      detail: language === "ar" ? `عُثر على ${measurable} إشارة رقمية تقريباً؛ الفحص المحلي لا يميّز الأرقام الوصفية عن نتائج العمل.` : `About ${measurable} numeric markers found; the local check cannot tell descriptive numbers from work outcomes.`,
      recommendation: language === "ar" ? "عند توفرها، وضّح النتيجة بالأرقام مثل الوقت أو التكلفة أو النمو." : "Where accurate, quantify results such as time saved, cost reduced, or growth delivered.",
    },
    {
      id: "length",
      title: language === "ar" ? "طول السيرة" : "Resume length",
      status: words >= 350 && words <= 1100 ? "good" : "neutral",
      detail: language === "ar" ? `تحتوي السيرة على نحو ${words} كلمة. الملاءمة تختلف حسب المجال ومستوى الخبرة.` : `The resume contains about ${words} words. Appropriate length varies by field and seniority.`,
      recommendation: language === "ar" ? "احذف التكرار مع الحفاظ على الإنجازات الأكثر صلة بالوظيفة." : "Remove repetition while keeping the achievements most relevant to this role.",
    },
    {
      id: "web",
      title: language === "ar" ? "رابط مهني" : "Professional web presence",
      status: link ? "good" : "neutral",
      detail: link ? (language === "ar" ? "عُثر على رابط في السيرة." : "A link was found in the resume.") : (language === "ar" ? "لا يوجد رابط؛ إضافته اختياري ويعتمد على المجال." : "No link was found; adding one is optional and role-dependent."),
      recommendation: language === "ar" ? "أضف رابطاً مهنياً فقط إذا كان يضيف دليلاً مناسباً للوظيفة." : "Include a professional link only when it adds relevant evidence for the role.",
    },
  ];
  return { checks, tips, wordCount: words };
}
