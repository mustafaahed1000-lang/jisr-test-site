const STOP = new Set(`في من على إلى عن مع هذا هذه ذلك التي الذي و أو ثم عند لدى the and for with from into our your their are was were has have will you job role team ability required requiring preferred experience years work candidate must should plus including`.split(/\s+/u));

export function tokens(text = '') {
  return [...new Set(String(text).toLocaleLowerCase().normalize('NFKC')
    .replace(/[\u064B-\u065F\u0670]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه')
    .match(/[\p{L}\p{N}+#.-]{2,}/gu) || [])].map(token => token.replace(/^[+#.-]+|[+#.-]+$/g, '')).filter(token => token.length > 1 && !STOP.has(token));
}

const allText = value => {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map(allText).join(' ');
  if (value && typeof value === 'object') return Object.entries(value).filter(([key]) => key !== 'sourceMetadata').map(([, item]) => allText(item)).join(' ');
  return '';
};
const pct = (part, whole) => whole ? Math.round(part / whole * 100) : 0;
const TERM_ALIASES = {
  degree: ['degree', 'bachelor', 'bachelors', 'master', 'masters', 'diploma', 'phd', 'doctorate'],
  bachelor: ['bachelor', 'bachelors', 'degree'],
  bachelors: ['bachelors', 'bachelor', 'degree'],
  master: ['master', 'masters', 'degree'],
  masters: ['masters', 'master', 'degree'],
  collaboration: ['collaboration', 'collaborate', 'collaborated', 'teamwork'],
  collaborate: ['collaborate', 'collaborated', 'collaboration', 'teamwork'],
  developer: ['developer', 'development'],
  development: ['development', 'developer']
};
const includesTerm = (wordSet, term) => (TERM_ALIASES[term] || [term]).some(alias => wordSet.has(alias));
const monthIndex = value => {
  const match = String(value || '').match(/\b((?:19|20)\d{2})(?:[-/](0?[1-9]|1[0-2]))?\b/);
  return match ? Number(match[1]) * 12 + Number(match[2] || 1) - 1 : null;
};
function estimateExperienceMonths(rows) {
  const ranges = [];
  for (const row of rows) {
    const start = monthIndex(row?.startDate || row?.start_date);
    const rawEnd = row?.endDate || row?.end_date || '';
    const end = /present|current|حتى الآن|حاليًا/iu.test(rawEnd) ? new Date().getFullYear() * 12 + new Date().getMonth() : monthIndex(rawEnd);
    if (start !== null && end !== null && end >= start) ranges.push([start, end + 1]);
  }
  ranges.sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const range of ranges) {
    const previous = merged.at(-1);
    if (previous && range[0] <= previous[1]) previous[1] = Math.max(previous[1], range[1]);
    else merged.push([...range]);
  }
  return merged.reduce((sum, [start, end]) => sum + end - start, 0);
}
function statedExperienceYears(text) {
  const matches = [
    ...String(text).matchAll(/\b(\d{1,2})\s*\+?\s*(?:years?|yrs?)\s*(?:of\s*)?experience\b/giu),
    ...String(text).matchAll(/خبرة\s*(?:لا\s*تقل\s*عن\s*|لمدة\s*)?(\d{1,2})\s*(?:سنة|سنوات|عام|أعوام)/gu),
    ...String(text).matchAll(/(\d{1,2})\s*(?:سنة|سنوات|عام|أعوام)\s*(?:من\s*)?الخبرة/gu)
  ];
  return matches.reduce((max, match) => Math.max(max, Number(match[1])), 0);
}
function requiredYears(text) {
  const matches = [
    ...String(text).matchAll(/\b(?:at\s+least\s+|minimum\s+of\s+)?(\d{1,2})\s*\+?\s*(?:years?|yrs?)\b/giu),
    ...String(text).matchAll(/(?:خبرة|خبره)\s*(?:لا\s*تقل\s*عن\s*)?(\d{1,2})\s*(?:سنة|سنوات|عام|أعوام)/gu)
  ];
  return matches.reduce((max, match) => Math.max(max, Number(match[1])), 0) || null;
}

export function analyzeAts(resume = {}, jobDescription = '', sourceMetadata = {}) {
  const text = allText(resume);
  const job = String(jobDescription || '');
  const lowerText = text.toLocaleLowerCase();
  const has = key => Boolean(String(resume?.[key] || '').trim());
  const rows = value => Array.isArray(value) ? value : (value ? [value] : []);
  const sections = {
    contact: Boolean(resume.email || resume.phone),
    summary: has('summary') || has('professionalSummary'),
    education: rows(resume.education).some(Boolean),
    experience: rows(resume.experiences || resume.experience).some(Boolean),
    projects: rows(resume.projects).some(Boolean),
    skills: Array.isArray(resume.skills) ? resume.skills.length > 0 : has('skills'),
    certificates: rows(resume.certificates).some(Boolean),
    languages: rows(resume.languages).some(Boolean),
    links: Boolean(resume.socialLinks && Object.values(resume.socialLinks).some(Boolean))
  };
  const sectionNames = { contact:'معلومات الاتصال',summary:'الملخص المهني',education:'التعليم',experience:'الخبرات',projects:'المشاريع',skills:'المهارات',certificates:'الشهادات',languages:'اللغات',links:'الروابط' };
  const missingSections = Object.entries(sections).filter(([, present]) => !present).map(([key]) => sectionNames[key]);
  const formattingIssues = [];
  const recommendations = [];
  if (/\|\s*[^|\n]+\s*\||[│┃]|\t{2,}/u.test(text)) formattingIssues.push('قد تكون هناك جداول أو أعمدة؛ استخدم تخطيطًا أحادي العمود ونصًا متتابعًا.');
  if ((text.match(/[\p{Extended_Pictographic}]/gu) || []).length > 2) formattingIssues.push('قلّل الرموز والأيقونات في نسخة ATS النصية.');
  if (sourceMetadata.hasImages) formattingIssues.push('الملف يحتوي صورًا؛ تأكد أن المعلومات المهمة مكتوبة كنص وليست داخل صورة.');
  if (sourceMetadata.hasTables) formattingIssues.push('اكتُشف جدول في الملف؛ راجع ترتيب النص بعد الاستخراج وتجنّب الجداول في نسخة ATS.');
  if (sourceMetadata.possibleColumns) formattingIssues.push('قد يتضمن الملف أعمدة؛ تأكد من تسلسل الأقسام عند قراءة النص المستخرج.');
  if (sourceMetadata.extractable === false || (sourceMetadata.textLength && sourceMetadata.textLength < 80)) formattingIssues.push('لم يُستخرج نص كافٍ من الملف؛ قد يكون ممسوحًا كصورة ويحتاج OCR.');
  const words = tokens(text);
  if (words.length < 120) recommendations.push('السيرة قصيرة؛ أضف التفاصيل المهنية الحقيقية ذات الصلة إن توفرت.');
  if (words.length > 1100) recommendations.push('السيرة طويلة؛ اختصر التكرار والتفاصيل غير المرتبطة بالوظيفة.');
  const yearDates = (text.match(/\b(?:19|20)\d{2}\b/g) || []).length;
  if (yearDates && /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/i.test(text) && /\d{1,2}[/-]\d{1,2}[/-]\d{2,4}/.test(text)) {
    recommendations.push('وحّد تنسيق التواريخ، مثل شهر وسنة أو سنة فقط، في جميع الأقسام.');
  }
  if (!sections.contact) recommendations.push('أضف بريدًا إلكترونيًا أو رقم هاتف واضحًا.');
  if (!sections.summary) recommendations.push('أضف ملخصًا مهنيًا موجزًا ومحددًا.');
  if (!sections.education) recommendations.push('أضف قسم التعليم والمؤهل.');
  if (!sections.skills) recommendations.push('أضف قسم مهارات واضحًا مع المهارات التي تمتلكها فعلًا.');

  const layoutScore = Math.max(0, 100 - formattingIssues.length * 18);
  const structureScore = pct(Object.values(sections).filter(Boolean).length, Object.keys(sections).length);
  const arabicChars = (text.match(/[\u0600-\u06FF]/g) || []).length;
  const latinChars = (text.match(/[A-Za-z]/g) || []).length;
  const resumeLanguage = arabicChars > latinChars ? 'ar' : 'en';
  const jobArabicChars = (job.match(/[\u0600-\u06FF]/g) || []).length;
  const jobLatinChars = (job.match(/[A-Za-z]/g) || []).length;
  const jobLanguage = jobArabicChars > jobLatinChars ? 'ar' : 'en';
  const languageCompatibility = job ? (resumeLanguage === jobLanguage ? 100 : 45) : null;
  if (job && languageCompatibility < 70) recommendations.push('لغة السيرة تختلف عن لغة وصف الوظيفة؛ جهّز نسخة باللغة المستخدمة في الإعلان إذا كنت تجيدها.');

  const jobTokens = job ? tokens(job).filter(token => token.length > 2).slice(0, 80) : [];
  const resumeWordSet = new Set(tokens(lowerText));
  const presentKeywords = jobTokens.filter(token => includesTerm(resumeWordSet, token));
  const missingKeywords = jobTokens.filter(token => !includesTerm(resumeWordSet, token));
  const keywordScore = jobTokens.length ? pct(presentKeywords.length, jobTokens.length) : null;
  const skillItems = Array.isArray(resume.skills) ? resume.skills : String(resume.skills || '').split(/[,،;]/);
  const skillTokens = tokens(skillItems.join(' '));
  const jobTokenSet = new Set(jobTokens);
  const matchedSkills = skillTokens.filter(token => jobTokenSet.has(token));
  const skillsScore = job ? pct(matchedSkills.length, Math.max(1, skillTokens.length)) : null;
  const targetTitle = resume.targetTitle || resume.title || '';
  const titleTokens = tokens(targetTitle);
  const titleScore = job ? (titleTokens.length ? pct(titleTokens.filter(token => jobTokenSet.has(token)).length, titleTokens.length) : 0) : null;
  const experienceText = allText(resume.experiences || resume.experience);
  const experienceTokens = new Set(tokens(experienceText));
  const requiredExperienceYears = job ? requiredYears(job) : null;
  const explicitYears = statedExperienceYears(experienceText);
  const estimatedMonths = estimateExperienceMonths(rows(resume.experiences || resume.experience));
  const experienceYears = Math.max(explicitYears, Math.floor(estimatedMonths / 12));
  const experienceYearsScore = requiredExperienceYears ? Math.min(100, pct(experienceYears, requiredExperienceYears)) : null;
  const matchedExperienceTerms = jobTokens.filter(token => includesTerm(experienceTokens, token)).length;
  const experienceKeywordScore = job ? pct(matchedExperienceTerms, Math.max(1, jobTokens.length)) : null;
  const relevantExperienceScore = job ? (requiredExperienceYears ? Math.round(experienceKeywordScore * 2 / 3 + experienceYearsScore / 3) : experienceKeywordScore) : null;
  const educationTokens = new Set(['bachelor', 'bachelors', 'master', 'masters', 'degree', 'diploma', 'phd', 'doctorate', 'computer', 'engineering', 'science', 'business', 'education', 'بكالوريوس', 'ماجستير', 'دبلوم', 'دكتوراه', 'هندسة', 'حاسوب', 'علوم']);
  const requiredEducationTokens = jobTokens.filter(token => educationTokens.has(token));
  const resumeEducationTokens = new Set(tokens(allText(resume.education || [])));
  const educationScore = job ? (requiredEducationTokens.length
    ? pct(requiredEducationTokens.filter(token => includesTerm(resumeEducationTokens, token)).length, requiredEducationTokens.length)
    : (sections.education ? 100 : 0)) : null;
  const rawJobMatch = job ? keywordScore * 0.30 + skillsScore * 0.20 + titleScore * 0.15 + relevantExperienceScore * 0.15 + educationScore * 0.10 : null;
  const jobMatchScore = job ? Math.round(rawJobMatch / 0.90) : null;
  const score = job ? Math.round(rawJobMatch + layoutScore * 0.10) : Math.round(structureScore * 0.75 + layoutScore * 0.25);
  if (job && !sections.experience) recommendations.push('أضف خبرة أو تدريبًا أو مشروعًا عمليًا ذا صلة إن وجد؛ لا تضف خبرة غير موجودة.');
  if (job && requiredExperienceYears && experienceYears < requiredExperienceYears) recommendations.push(experienceYears ? `الإعلان يطلب ${requiredExperienceYears} سنوات خبرة؛ السيرة توثّق نحو ${experienceYears} سنة من التواريخ أو النص الصريح.` : `الإعلان يطلب ${requiredExperienceYears} سنوات خبرة؛ أضف تواريخ الخبرات الحقيقية لتوضيح المدة إن توفرت.`);
  if (job && !titleTokens.length) recommendations.push('حدّد المسمى المستهدف بما يطابق خبرتك الفعلية.');
  if (job && missingKeywords.length) recommendations.push('راجع الكلمات الناقصة واحدةً واحدة؛ أضف فقط ما تدعمه خبرتك أو تعليمك فعلًا.');

  return {
    score, jobMatchScore, structureScore, readabilityScore: layoutScore,
    dimensions: job ? { keywords:keywordScore, skills:skillsScore, title:titleScore, experience:relevantExperienceScore, experienceYears:experienceYearsScore, education:educationScore, structure:structureScore, readability:layoutScore, language:languageCompatibility }
      : { structure:structureScore, readability:layoutScore },
    experience: { requiredYears:requiredExperienceYears, evidencedYears:experienceYears || null, yearsScore:experienceYearsScore, keywordRelevance:experienceKeywordScore },
    education: { requiredTerms:requiredEducationTokens, matchedTerms:requiredEducationTokens.filter(token => includesTerm(resumeEducationTokens, token)) },
    sections, missingSections, presentKeywords, missingKeywords, matchedSkills, formattingIssues, recommendations,
    language: { resume:resumeLanguage, job:job ? jobLanguage : null, compatible:languageCompatibility },
    source: { extractable:sourceMetadata.extractable !== false, textLength:sourceMetadata.textLength ?? text.length, pageCount:sourceMetadata.pageCount ?? null },
    tailored: Boolean(job.trim()),
    scoring: job ? { keywords:0.30, skills:0.20, title:0.15, experience:0.15, education:0.10, readability:0.10 } : { structure:0.75, readability:0.25 },
    disclaimer: 'هذه درجة تقديرية مبنية على قواعد معلنة، وليست ضمانًا للقبول؛ تختلف أنظمة ATS ومعايير الشركات.'
  };
}
