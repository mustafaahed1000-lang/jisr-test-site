export type Language = "ar" | "en";
export type MatchState = "matched" | "partial" | "missing";

export interface MatchItem {
  id: string;
  label: string;
  state: MatchState;
  evidence?: string;
}

export interface MatchCategory {
  id: "skills" | "keywords" | "requirements" | "profile";
  score: number | null;
  weight: number;
  count: number;
}

export interface RequirementMatch {
  id: string;
  text: string;
  state: MatchState;
  evidence?: string;
  coverage: number;
}

export interface ProfileSignal {
  id: string;
  label: string;
  state: MatchState;
  detail: string;
}

export interface MatchReport {
  score: number;
  band: "strong" | "moderate" | "low";
  categories: MatchCategory[];
  skills: MatchItem[];
  keywords: MatchItem[];
  requirements: RequirementMatch[];
  profileSignals: ProfileSignal[];
  strengths: string[];
  gaps: string[];
  recommendations: string[];
  resumeWordCount: number;
  jobWordCount: number;
}

const SKILLS: Array<{ id: string; en: string; ar: string; aliases: string[] }> = [
  { id: "data-analysis", en: "Data analysis", ar: "تحليل البيانات", aliases: ["data analysis", "data analytics", "تحليل البيانات", "تحليلات البيانات"] },
  { id: "data-visualization", en: "Data visualization", ar: "تصوّر البيانات", aliases: ["data visualization", "data viz", "تصور البيانات", "تصوير البيانات"] },
  { id: "project-management", en: "Project management", ar: "إدارة المشاريع", aliases: ["project management", "إدارة المشاريع", "ادارة المشاريع"] },
  { id: "stakeholder-management", en: "Stakeholder management", ar: "إدارة أصحاب المصلحة", aliases: ["stakeholder management", "stakeholders", "إدارة أصحاب المصلحة", "اصحاب المصلحة"] },
  { id: "communication", en: "Communication", ar: "التواصل", aliases: ["communication", "communications", "التواصل", "مهارات التواصل"] },
  { id: "leadership", en: "Leadership", ar: "القيادة", aliases: ["leadership", "team leadership", "القيادة", "قيادة الفرق"] },
  { id: "teamwork", en: "Teamwork", ar: "العمل الجماعي", aliases: ["teamwork", "collaboration", "العمل الجماعي", "التعاون"] },
  { id: "problem-solving", en: "Problem solving", ar: "حل المشكلات", aliases: ["problem solving", "حل المشكلات", "حل المشاكل"] },
  { id: "python", en: "Python", ar: "Python", aliases: ["python", "بايثون"] },
  { id: "sql", en: "SQL", ar: "SQL", aliases: ["sql", "لغة الاستعلامات sql"] },
  { id: "excel", en: "Excel", ar: "Excel", aliases: ["excel", "microsoft excel", "اكسل", "إكسل"] },
  { id: "power-bi", en: "Power BI", ar: "Power BI", aliases: ["power bi", "powerbi", "باور بي آي", "باور بي"] },
  { id: "tableau", en: "Tableau", ar: "Tableau", aliases: ["tableau", "تابلو"] },
  { id: "javascript", en: "JavaScript", ar: "JavaScript", aliases: ["javascript", "java script", "جافاسكريبت"] },
  { id: "typescript", en: "TypeScript", ar: "TypeScript", aliases: ["typescript", "تايب سكريبت"] },
  { id: "react", en: "React", ar: "React", aliases: ["react", "رياكت"] },
  { id: "nodejs", en: "Node.js", ar: "Node.js", aliases: ["node.js", "nodejs", "node js"] },
  { id: "aws", en: "AWS", ar: "AWS", aliases: ["aws", "amazon web services"] },
  { id: "azure", en: "Microsoft Azure", ar: "Microsoft Azure", aliases: ["azure", "microsoft azure"] },
  { id: "cloud", en: "Cloud computing", ar: "الحوسبة السحابية", aliases: ["cloud computing", "cloud services", "الحوسبة السحابية", "الخدمات السحابية"] },
  { id: "machine-learning", en: "Machine learning", ar: "تعلّم الآلة", aliases: ["machine learning", "ml", "تعلم الآلة", "التعلم الآلي"] },
  { id: "ai", en: "Artificial intelligence", ar: "الذكاء الاصطناعي", aliases: ["artificial intelligence", " ai ", "الذكاء الاصطناعي"] },
  { id: "statistics", en: "Statistics", ar: "الإحصاء", aliases: ["statistics", "statistical analysis", "الإحصاء", "التحليل الإحصائي"] },
  { id: "financial-modeling", en: "Financial modeling", ar: "النمذجة المالية", aliases: ["financial modeling", "financial modelling", "النمذجة المالية"] },
  { id: "budgeting", en: "Budgeting", ar: "إعداد الميزانيات", aliases: ["budgeting", "budget management", "إعداد الميزانيات", "إعداد الميزانية"] },
  { id: "sales", en: "Sales", ar: "المبيعات", aliases: ["sales", "sales strategy", "المبيعات"] },
  { id: "marketing", en: "Marketing", ar: "التسويق", aliases: ["marketing", "digital marketing", "التسويق", "التسويق الرقمي"] },
  { id: "customer-service", en: "Customer service", ar: "خدمة العملاء", aliases: ["customer service", "customer support", "خدمة العملاء", "دعم العملاء"] },
  { id: "negotiation", en: "Negotiation", ar: "التفاوض", aliases: ["negotiation", "negotiating", "التفاوض"] },
  { id: "strategic-planning", en: "Strategic planning", ar: "التخطيط الاستراتيجي", aliases: ["strategic planning", "التخطيط الاستراتيجي"] },
  { id: "content-writing", en: "Content writing", ar: "كتابة المحتوى", aliases: ["content writing", "copywriting", "كتابة المحتوى", "تحرير المحتوى"] },
  { id: "seo", en: "SEO", ar: "تحسين محركات البحث", aliases: ["seo", "search engine optimization", "تحسين محركات البحث"] },
  { id: "crm", en: "CRM", ar: "إدارة علاقات العملاء", aliases: ["crm", "customer relationship management", "إدارة علاقات العملاء"] },
  { id: "salesforce", en: "Salesforce", ar: "Salesforce", aliases: ["salesforce"] },
  { id: "sap", en: "SAP", ar: "SAP", aliases: ["sap"] },
  { id: "powerpoint", en: "PowerPoint", ar: "PowerPoint", aliases: ["powerpoint", "power point", "باوربوينت"] },
  { id: "accounting", en: "Accounting", ar: "المحاسبة", aliases: ["accounting", "bookkeeping", "المحاسبة", "مسك الدفاتر"] },
  { id: "procurement", en: "Procurement", ar: "المشتريات", aliases: ["procurement", "purchasing", "المشتريات", "التوريد"] },
  { id: "risk-management", en: "Risk management", ar: "إدارة المخاطر", aliases: ["risk management", "إدارة المخاطر", "ادارة المخاطر"] },
  { id: "quality-assurance", en: "Quality assurance", ar: "ضمان الجودة", aliases: ["quality assurance", "qa", "ضمان الجودة"] },
  { id: "cybersecurity", en: "Cybersecurity", ar: "الأمن السيبراني", aliases: ["cybersecurity", "cyber security", "أمن المعلومات", "الأمن السيبراني"] },
  { id: "linux", en: "Linux", ar: "Linux", aliases: ["linux", "لينكس"] },
  { id: "agile", en: "Agile", ar: "Agile", aliases: ["agile", "أجايل", "منهجية أجايل"] },
  { id: "scrum", en: "Scrum", ar: "Scrum", aliases: ["scrum", "سكرم"] },
  { id: "arabic", en: "Arabic", ar: "اللغة العربية", aliases: ["arabic", "اللغة العربية", "العربية"] },
  { id: "english", en: "English", ar: "اللغة الإنجليزية", aliases: ["english", "اللغة الإنجليزية", "الانجليزية", "الإنجليزية"] },
];

const STOP_WORDS = new Set((
  "the a an and or but for to of in on at by with from as is are was were be been being this that these those it its we you they their our your who what which will can may must should have has had not no all any each both about into over under between within across also more most such than then while during including required requirements responsibilities role position candidate experience years year degree bachelor bachelors masters master phd preferred minimum strong excellent ability knowledge skills skill work working team company based related using use manage managing develop development support ensure provide build deliver make" +
  "من في على الى إلى عن مع او أو أن إن هو هي كان كانت يكون يتم كما هذا هذه ذلك تلك لدى خلال بين حسب ضمن معايير متطلبات مسؤوليات الوظيفة المرشح خبرة سنوات سنة عام أعوام درجة بكالوريوس ماجستير دكتوراه يفضل مطلوب يشترط إجادة مهارات مهارة العمل فريق الشركة القدرة المعرفة تطوير ادارة إدارة تنفيذ تقديم بناء تحسين دعم خبرات مسؤول قادر القدرة على مستوى جيدة ممتازة خبرات"
).split(/\s+/));

const EDUCATION_LEVELS = [
  { id: "phd", rank: 4, label: { ar: "دكتوراه", en: "PhD" }, aliases: ["phd", "doctorate", "doctoral", "دكتوراه"] },
  { id: "masters", rank: 3, label: { ar: "ماجستير", en: "Master’s degree" }, aliases: ["master's degree", "masters degree", "master degree", "msc", "mba", "ماجستير"] },
  { id: "bachelors", rank: 2, label: { ar: "بكالوريوس", en: "Bachelor’s degree" }, aliases: ["bachelor's degree", "bachelors degree", "bachelor degree", "bachelor", "bsc", "ba degree", "بكالوريوس"] },
  { id: "diploma", rank: 1, label: { ar: "دبلوم", en: "Diploma" }, aliases: ["diploma", "associate degree", "دبلوم"] },
] as const;

export function normalizeText(value: string): string {
  return value
    .normalize("NFKC")
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .toLocaleLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[^\p{L}\p{N}+#.\-\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsPhrase(text: string, phrase: string): boolean {
  const haystack = normalizeText(text);
  const needle = normalizeText(phrase.trim());
  if (!needle) return false;
  const linkedArabicPrefix = "(?:[وفبكل])?";
  const expression = new RegExp(
    `(^|[^\\p{L}\\p{N}])${linkedArabicPrefix}${escapeRegExp(needle).replace(/\\ /g, "\\s+")}(?=$|[^\\p{L}\\p{N}])`,
    "u",
  );
  return expression.test(haystack);
}

function findSentence(text: string, aliases: string[]): string | undefined {
  const segments = text
    .split(/[\n\r•●▪]+|(?<=[.!?؟])\s+/u)
    .map((part) => part.replace(/^\s*[-*\d.)]+\s*/, "").trim())
    .filter(Boolean);
  const match = segments.find((segment) => aliases.some((alias) => containsPhrase(segment, alias)));
  if (!match) return undefined;
  return match.length > 165 ? `${match.slice(0, 162).trim()}…` : match;
}

function countWords(text: string): number {
  return normalizeText(text).split(/\s+/u).filter(Boolean).length;
}

function getTokens(text: string): string[] {
  return normalizeText(text)
    .split(/\s+/u)
    .map((token) => token.replace(/^[+#.\-]+|[+#.\-]+$/g, ""))
    .filter((token) => token.length > 2 && !STOP_WORDS.has(token));
}

function extractRequirements(text: string): string[] {
  const segments = text
    .split(/[\n\r•●▪]+|(?<=[.!?؟])\s+/u)
    .map((item) => item.replace(/^\s*[-*\d.)]+\s*/, "").trim())
    .filter((item) => item.length >= 28);
  const signals = /\b(?:must|required|minimum|at least|experience|proficient|degree|ability|knowledge|responsible|responsibilities|preferred|familiar|including|strong)\b|(?:يجب|يشترط|مطلوب|خبرة|سنوات|إجادة|معرفة|مهارات|مهارة|بكالوريوس|ماجستير|مسؤولية|قدرة|يفضل|على الأقل)/iu;
  const selected = segments.filter((segment) => signals.test(segment));
  return (selected.length ? selected : segments).slice(0, 8);
}

function requirementCoverage(requirement: string, resume: string): number {
  const tokens = [...new Set(getTokens(requirement))];
  if (!tokens.length) return 0;
  const normalizedResume = normalizeText(resume);
  const matched = tokens.filter((token) => containsPhrase(normalizedResume, token)).length;
  return Math.round((matched / tokens.length) * 100);
}

function stateForCoverage(coverage: number): MatchState {
  if (coverage >= 72) return "matched";
  if (coverage >= 38) return "partial";
  return "missing";
}

function safeAverage(values: number[]): number | null {
  return values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null;
}

function extractYears(text: string): number | null {
  const normalized = normalizeText(text);
  const patterns = [
    /(?:at least|minimum of|minimum|min\.?|more than|over)?\s*(\d{1,2})\s*\+?\s*(?:years?|yrs?)(?:\s+of\s+experience)?/iu,
    /(?:خبرة\s*)?(\d{1,2})\s*\+?\s*(?:سنوات|سنة|عام|أعوام)/u,
  ];
  for (const pattern of patterns) {
    const match = normalized.match(pattern);
    if (match) return Number(match[1]);
  }
  return null;
}

function educationLevel(text: string) {
  return EDUCATION_LEVELS.find((level) => level.aliases.some((alias) => containsPhrase(text, alias))) ?? null;
}

function topKeywords(jobText: string, resumeText: string): MatchItem[] {
  const skillAliasTokens = new Set(
    SKILLS.flatMap((skill) => skill.aliases)
      .flatMap((alias) => getTokens(alias)),
  );
  const counts = new Map<string, number>();
  for (const token of getTokens(jobText)) {
    if (skillAliasTokens.has(token)) continue;
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }
  const candidates = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, 12);
  const normalizedResume = normalizeText(resumeText);
  return candidates.map(([token]) => ({
    id: token,
    label: token,
    state: containsPhrase(normalizedResume, token) ? "matched" : "missing",
    evidence: findSentence(resumeText, [token]),
  }));
}

export function analyzeMatch(resumeText: string, jobText: string, language: Language): MatchReport {
  const skills = SKILLS.filter((skill) => skill.aliases.some((alias) => containsPhrase(jobText, alias)))
    .map((skill): MatchItem => {
      const present = skill.aliases.some((alias) => containsPhrase(resumeText, alias));
      return {
        id: skill.id,
        label: skill[language],
        state: present ? "matched" : "missing",
        evidence: present ? findSentence(resumeText, skill.aliases) : undefined,
      };
    });

  const keywords = topKeywords(jobText, resumeText);
  const requirementTexts = extractRequirements(jobText);
  const requirements = requirementTexts.map((text, index): RequirementMatch => {
    const coverage = requirementCoverage(text, resumeText);
    const aliases = SKILLS.filter((skill) => skill.aliases.some((alias) => containsPhrase(text, alias)))
      .flatMap((skill) => skill.aliases);
    const evidence = aliases.length
      ? findSentence(resumeText, aliases)
      : findSentence(resumeText, getTokens(text).filter((token) => containsPhrase(resumeText, token)).slice(0, 3));
    return { id: `requirement-${index + 1}`, text, state: stateForCoverage(coverage), coverage, evidence };
  });

  const profileSignals: ProfileSignal[] = [];
  const requestedYears = extractYears(jobText);
  if (requestedYears !== null) {
    const candidateYears = extractYears(resumeText);
    profileSignals.push({
      id: "years",
      label: language === "ar" ? "سنوات الخبرة" : "Years of experience",
      state: candidateYears === null ? "missing" : candidateYears >= requestedYears ? "matched" : "partial",
      detail: candidateYears === null
        ? (language === "ar" ? `المطلوب ${requestedYears}+ سنوات؛ لم يُعثر على عدد سنوات صريح في السيرة.` : `${requestedYears}+ years requested; no explicit duration found in the resume.`)
        : (language === "ar" ? `المطلوب ${requestedYears}+ سنوات؛ المذكور في السيرة ${candidateYears} سنة.` : `${requestedYears}+ years requested; ${candidateYears} year(s) stated in the resume.`),
    });
  }

  const requestedEducation = educationLevel(jobText);
  if (requestedEducation) {
    const candidateEducation = educationLevel(resumeText);
    const state: MatchState = !candidateEducation
      ? "missing"
      : candidateEducation.rank >= requestedEducation.rank
        ? "matched"
        : "partial";
    profileSignals.push({
      id: "education",
      label: language === "ar" ? "المؤهل العلمي" : "Education",
      state,
      detail: !candidateEducation
        ? (language === "ar" ? `يشير الوصف إلى ${requestedEducation.label.ar}؛ لم يُعثر على مؤهل صريح في السيرة.` : `The job description mentions ${requestedEducation.label.en}; no explicit degree was found in the resume.`)
        : (language === "ar" ? `المطلوب ${requestedEducation.label.ar}؛ المذكور في السيرة ${candidateEducation.label.ar}.` : `${requestedEducation.label.en} requested; ${candidateEducation.label.en} stated in the resume.`),
    });
  }

  const skillScore = safeAverage(skills.map((skill) => skill.state === "matched" ? 100 : 0));
  const keywordScore = safeAverage(keywords.map((keyword) => keyword.state === "matched" ? 100 : 0));
  const requirementScore = safeAverage(requirements.map((requirement) => requirement.state === "matched" ? 100 : requirement.state === "partial" ? 55 : 0));
  const profileScore = safeAverage(profileSignals.map((signal) => signal.state === "matched" ? 100 : signal.state === "partial" ? 55 : 0));
  const categories: MatchCategory[] = [
    { id: "skills", score: skillScore, weight: 35, count: skills.length },
    { id: "keywords", score: keywordScore, weight: 25, count: keywords.length },
    { id: "requirements", score: requirementScore, weight: 25, count: requirements.length },
    { id: "profile", score: profileScore, weight: 15, count: profileSignals.length },
  ];
  const activeCategories = categories.filter((category) => category.score !== null);
  const availableWeight = activeCategories.reduce((sum, category) => sum + category.weight, 0);
  const score = availableWeight
    ? Math.round(activeCategories.reduce((sum, category) => sum + (category.score ?? 0) * category.weight, 0) / availableWeight)
    : 0;

  const matchedSkills = skills.filter((skill) => skill.state === "matched");
  const missingSkills = skills.filter((skill) => skill.state === "missing");
  const strengths = [
    ...matchedSkills.slice(0, 3).map((skill) => skill.label),
    ...requirements.filter((item) => item.state === "matched").slice(0, 2).map((item) => item.text),
  ].slice(0, 4);
  const gaps = [
    ...missingSkills.slice(0, 4).map((skill) => skill.label),
    ...profileSignals.filter((signal) => signal.state !== "matched").map((signal) => signal.label),
  ].slice(0, 5);
  const recommendations: string[] = [];
  if (missingSkills.length) {
    const names = missingSkills.slice(0, 3).map((item) => item.label).join(language === "ar" ? "، " : ", ");
    recommendations.push(language === "ar"
      ? `تحقق مما إذا كانت لديك خبرة فعلية بـ ${names}. إن وُجدت، أضف مثالاً أو نتيجة قابلة للقياس بدلاً من إدراج كلمات مجردة.`
      : `If you have genuine experience with ${names}, add a concrete example or outcome rather than a keyword-only list.`);
  }
  const missingKeywords = keywords.filter((item) => item.state === "missing").slice(0, 3);
  if (missingKeywords.length) {
    const names = missingKeywords.map((item) => item.label).join(language === "ar" ? "، " : ", ");
    recommendations.push(language === "ar"
      ? `راجع الكلمات الناقصة (${names}) وأضف ما تدعمه خبرتك فقط، باستخدام صياغة الوصف الوظيفي عند تطابق المعنى.`
      : `Review missing terms (${names}); include only those supported by your experience, using the job description’s wording when accurate.`);
  }
  const weakRequirement = requirements.find((item) => item.state !== "matched");
  if (weakRequirement) {
    recommendations.push(language === "ar"
      ? "اربط المتطلبات غير المكتملة بإنجازاتك أو بمثال واضح في السيرة. لا تضف مؤهلات أو سنوات خبرة غير موثّقة."
      : "Connect partially covered requirements to a specific achievement or example. Do not add unverified qualifications or years of experience.");
  }
  if (!recommendations.length) {
    recommendations.push(language === "ar"
      ? "حافظ على أمثلة موجزة مدعومة بالأرقام، وراجع تنسيق العناوين وتواريخ الخبرة قبل الإرسال."
      : "Keep concise, evidence-backed examples and review section headings and employment dates before applying.");
  }

  return {
    score,
    band: score >= 75 ? "strong" : score >= 50 ? "moderate" : "low",
    categories,
    skills,
    keywords,
    requirements,
    profileSignals,
    strengths,
    gaps,
    recommendations,
    resumeWordCount: countWords(resumeText),
    jobWordCount: countWords(jobText),
  };
}
