const equivalentTerms: string[][] = [
  ["python", "بايثون"],
  ["sql", "لغة الاستعلامات sql", "لغة الاستعلامات"],
  ["data analysis", "data analytics", "تحليل البيانات", "تحليلات البيانات", "تحليل بيانات"],
  ["data visualization", "data viz", "تصور البيانات", "تصوير البيانات", "عرض البيانات"],
  ["project management", "إدارة المشاريع", "ادارة المشاريع"],
  ["stakeholder management", "stakeholders", "إدارة أصحاب المصلحة", "اصحاب المصلحة"],
  ["communication", "presentation skills", "presented findings", "presented results", "التواصل", "مهارات التواصل", "عرض النتائج", "قدمت النتائج"],
  ["leadership", "team leadership", "القيادة", "قيادة الفرق"],
  ["teamwork", "collaboration", "العمل الجماعي", "التعاون"],
  ["problem solving", "حل المشكلات", "حل المشاكل"],
  ["excel", "microsoft excel", "اكسل", "إكسل"],
  ["power bi", "powerbi", "باور بي آي", "باور بي"],
  ["statistics", "statistical analysis", "الإحصاء", "التحليل الإحصائي"],
  ["machine learning", "ml", "تعلم الآلة", "التعلم الآلي"],
  ["artificial intelligence", "الذكاء الاصطناعي"],
  ["customer service", "customer support", "خدمة العملاء", "دعم العملاء"],
  ["bachelor", "bachelor's degree", "bachelors degree", "bsc", "ba degree", "بكالوريوس"],
  ["master", "master's degree", "masters degree", "msc", "mba", "ماجستير"],
  ["phd", "doctorate", "doctoral", "دكتوراه"],
  ["diploma", "associate degree", "دبلوم"],
];

const stopWords = new Set((
  "the a an and or but for to of in on at by with from as is are was were be been being this that these those it its we you they their our who what which will can may must should have has had not no all any each both about into over under between within across also more most such than then while during including required requirements responsibilities role position candidate strong excellent ability knowledge skills skill work using use manage managing develop development support ensure provide build deliver make" +
  "من في على الى إلى عن مع او أو أن إن هو هي كان كانت يكون يتم كما هذا هذه ذلك تلك لدى خلال بين حسب ضمن متطلبات مسؤوليات الوظيفة المرشح مطلوب يشترط يفضل مهارات مهارة القدرة المعرفة العمل فريق الشركة جيد جيدة قوي قوية ضروري"
).split(/\s+/u));

export function normalizeEvidence(value: string): string {
  return value.normalize("NFKC").toLocaleLowerCase()
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
    .replace(/[^\p{L}\p{N}]+/gu, " ").replace(/\s+/g, " ").trim();
}

export function hasVerifiableQuote(source: string, quote: string): boolean {
  const expected = normalizeEvidence(quote);
  return expected.length >= 3 && normalizeEvidence(source).includes(expected);
}

function containsTerm(text: string, term: string): boolean {
  const normalizedText = ` ${normalizeEvidence(text)} `;
  const normalizedTerm = normalizeEvidence(term);
  return Boolean(normalizedTerm) && normalizedText.includes(` ${normalizedTerm} `);
}

function meaningfulTokens(value: string): string[] {
  return normalizeEvidence(value).split(/\s+/u)
    .filter((token) => !stopWords.has(token) && (token.length > 2 || /^(?:ai|bi|it|qa|hr|ml)$/u.test(token)));
}

export type EvidenceRelation = "strong" | "partial" | "none";

export function evidenceRelation(claim: string, evidence: string): EvidenceRelation {
  const normalizedClaim = normalizeEvidence(claim);
  const normalizedEvidence = normalizeEvidence(evidence);
  if (!normalizedClaim || !normalizedEvidence) return "none";
  if (normalizedClaim.length <= 100 && ` ${normalizedEvidence} `.includes(` ${normalizedClaim} `)) return "strong";

  const equivalenceGroup = equivalentTerms.find((group) => group.some((term) => containsTerm(claim, term)));
  if (equivalenceGroup?.some((term) => containsTerm(evidence, term))) return "strong";

  const claimTokens = [...new Set(meaningfulTokens(claim))];
  const evidenceTokens = new Set(meaningfulTokens(evidence));
  const overlap = claimTokens.filter((token) => evidenceTokens.has(token)).length;
  if (!overlap) return "none";
  if (claimTokens.length === 1 || (overlap >= 2 && overlap / claimTokens.length >= 0.4)) return "strong";
  return "partial";
}
