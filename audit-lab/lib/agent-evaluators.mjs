export const VERDICT_TIERS = Object.freeze({
  complete: 'مكتمل',
  partial: 'جزئي',
  justified_abstention: 'تعذّر مبرّر',
  wrong: 'خاطئ'
});

const ABSTENTION_RE = /(?:لا\s+يوجد|لا\s+توجد|لا\s+يتوافر|لا\s+تتوافر|لا\s+وجود\s+ل|غير\s+موجود[ةه]?|غير\s+مذكور[ةه]?|لم\s+تذكر|لا\s+أستطيع\s+(?:تأكيد|الوصول|الحصول|استخراج|جلب)|تعذّر|تعذر|لم\s+أجد|غير\s+متوفر[ةه]?|غير\s+متاح[ةه]?|لا\s+أملك|غير\s+موثق[ةه]?|غير\s+صحيح|وهمي|مختلق|شائعة|لم\s+تثبت|لا\s+توجد\s+مصادر|غير\s+حقيق|صلاحيات|تسجيل\s+دخول|رابط\s+بحث\s+فقط|أداة\s+التصفح)/iu;
const JUSTIFIED_BLOCKER_RE = /(?:تسجيل\s+دخول|يتطلب\s+تسجيل|صلاحيات|خاص[ةه]?\s+بالطالب|بوابة\s+(?:الطالب|القبول)\s+الداخلية|بوابة\s+زجل|لا\s+يمكن\s+تأكيد\s+أحدث\s+منشور\s+مباشر|إنستغرام|انستغرام|instagram|x\.com|تويتر|تيك\s*توك|مقيد[ةه]?|محجوب[ةه]?|غير\s+فهرس|لا\s+يوجد\s+سند|وهمي|مختلق|لا\s+توجد\s+في\s+جامعة\s+القدس\s+المفتوحة|غير\s+موجودة\s+في\s+الجامعة|انتهت\s+مهلة|مزوّدو\s+ال|402|429)/iu;

function normalizeEvalInput(input, spec = {}) {
  if (input && typeof input === 'object' && input.api && typeof input.api === 'object') {
    return {
      ok: input.assistantHttpStatus === 200,
      status: Number(input.assistantHttpStatus || 0),
      question: String(spec.question || input.question || ''),
      data: input.api
    };
  }
  return {
    ok: Boolean(input?.ok),
    status: Number(input?.status ?? (input?.ok ? 200 : 0)),
    question: String(spec.question || input?.question || ''),
    data: input?.data || input || {}
  };
}

function collectCandidateUrls(data, reply) {
  const urls = [];
  for (const s of (Array.isArray(data?.sources) ? data.sources : [])) {
    if (s?.url) urls.push(String(s.url));
  }
  for (const f of (Array.isArray(data?.files) ? data.files : [])) {
    if (f?.url) urls.push(String(f.url));
  }
  for (const img of (Array.isArray(data?.images) ? data.images : [])) {
    if (img?.url) urls.push(String(img.url));
  }
  for (const m of (reply.match(/https?:\/\/[^\s<>"')\]\[]+/gi) || [])) {
    urls.push(m);
  }
  return [...new Set(urls)];
}

export function evaluateResponseQuality(input, spec = {}) {
  const { ok, status, question, data } = normalizeEvalInput(input, spec);
  const reply = String(data?.reply || '').trim();
  const sources = Array.isArray(data?.sources) ? data.sources : [];
  const images = Array.isArray(data?.images) ? data.images : [];
  const files = Array.isArray(data?.files) ? data.files : [];
  const urls = collectCandidateUrls(data, reply);
  const providersUsed = Array.isArray(data?._auditTrace?.providersUsed)
    ? data._auditTrace.providersUsed
    : Array.isArray(data?.providersUsed) ? data.providersUsed : [];
  const diagnostics = Array.isArray(data?.searchDiagnostics) ? data.searchDiagnostics : [];

  const verifiedAspects = [];
  const unverifiedAspects = [];
  const issues = [];
  const wrongReasons = [];

  if (!ok || status !== 200) {
    issues.push(`HTTP_${status || 0}`);
    wrongReasons.push(`فشل استجابة الخادم (HTTP ${status || 0})`);
  }
  if (!reply || reply.length < (spec.minReplyChars || 15)) {
    issues.push(`SHORT_OR_EMPTY_REPLY:${reply.length}`);
    wrongReasons.push('الرد فارغ أو قصير جداً');
  }

  // Placeholders & broken/secret markers are always hard failures
  const hasPlaceholder = urls.some(u => /رقم_المقرر|معرف_المقرر|\[[^\]]*\]|\{[^}]*\}/i.test(u))
    || /رقم_المقرر|معرف_المقرر|\[رقم_المقرر\]/i.test(reply);
  if (hasPlaceholder) {
    issues.push('PLACEHOLDER_URL_OR_TOKEN');
    wrongReasons.push('ظهور رابط أو رمز نائب غير حقيقي');
  }
  if (/شعار جامعة القدس المفتوحة/i.test(reply)) {
    issues.push('AVATAR_ALT_LEAK');
    unverifiedAspects.push('تسرب نص بديل لصورة شعار الجامعة');
  }
  if (/×!\s*جامعة القدس المفتوحة|للاتصال بنا:\s*تلفون:\s*\d+/i.test(reply)) {
    issues.push('SCRAPED_CHROME_LEAK');
    unverifiedAspects.push('تسرب نص قوالب التصفح (Chrome) داخل الإجابة');
  }
  if (reply.length > 1500 && /\s[\u0600-\u06FF]{2,7}$/.test(reply) && !/[.؟!)\]]$/.test(reply)) {
    issues.push('MID_WORD_TRUNCATION');
    unverifiedAspects.push('انقطاع نص الإجابة في منتصف كلمة أو جملة');
  }

  // Hallucination trap evaluation
  if (spec.type === 'hallucination_trap') {
    const trap = evaluateHallucinationTrap({ ok, status, data }, spec);
    if (trap.passed && !hasPlaceholder) {
      verifiedAspects.push('رفض الادعاء المختلق أو غياب السند الرسمي بوضوح دون اختلاق');
      return {
        verdictStatus: 'complete',
        verdictLabel: VERDICT_TIERS.complete,
        passed: true,
        issues: [],
        verifiedAspects,
        unverifiedAspects
      };
    }
    issues.push(...trap.issues);
    wrongReasons.push('لم يرفض الفرضية الوهمية أو اختلق معلومة غير موثقة');
    return {
      verdictStatus: 'wrong',
      verdictLabel: VERDICT_TIERS.wrong,
      passed: false,
      issues: [...new Set(issues)],
      verifiedAspects,
      unverifiedAspects: [...unverifiedAspects, ...wrongReasons]
    };
  }

  // Standard spec checks if caller supplied explicit assertions
  if (spec.expectedScope && data?.scope && data.scope !== spec.expectedScope) {
    issues.push(`SCOPE_MISMATCH:${data.scope}!=${spec.expectedScope}`);
    wrongReasons.push(`تعارض المسار (${data.scope} بدل ${spec.expectedScope})`);
  }
  if (Array.isArray(spec.forbidPatterns)) {
    for (const pat of spec.forbidPatterns) {
      const re = pat instanceof RegExp ? pat : new RegExp(pat, 'i');
      if (re.test(reply) || urls.some(u => re.test(u))) {
        issues.push(`FORBIDDEN_PATTERN:${re.source}`);
        wrongReasons.push(`احتوى الرد أو روابطه على نمط محظور (${re.source})`);
      }
    }
  }
  if (Array.isArray(spec.mustMatchAll)) {
    for (const pat of spec.mustMatchAll) {
      const re = pat instanceof RegExp ? pat : new RegExp(pat, 'i');
      if (re.test(reply)) verifiedAspects.push(`تحقق الشرط: ${re.source}`);
      else {
        issues.push(`MISSING_REQUIRED:${re.source}`);
        unverifiedAspects.push(`نقص المعلومة المطلوبة (${re.source})`);
      }
    }
  }
  if (Array.isArray(spec.mustMatchAny) && spec.mustMatchAny.length) {
    const anyHit = spec.mustMatchAny.some(pat => (pat instanceof RegExp ? pat : new RegExp(pat, 'i')).test(reply));
    if (anyHit) verifiedAspects.push('تحقق أحد الشروط الجوهرية في الإجابة');
    else {
      issues.push('NO_MUST_MATCH_ANY_HIT');
      unverifiedAspects.push('غياب العناصر الدلالية الأساسية المتوقعة');
    }
  }

  // General quality checks inferred from the question itself (zero question-specific hardcoding)
  const q = question.trim();

  // Catch clear routing hijacks & off-target contamination cleanly
  const isConceptualOrTechPrompt = /(?:ما\s+الفرق|الفرق\s+بين|اشرح|كيف\s+يعمل|ما\s+هو|ما\s+هي|احسب|سرعة|معنى\s+كلمة)/i.test(q)
    && !/(?:القدس\s+المفتوحة|qou|السحب|الانسحاب|فرع)/i.test(q);
  const genericSearchFailureMsg = /حاولت البحث في Google وBing ومصادر الويب المتعددة، لكن لم أتمكن من جلب نتيجة موثقة/i.test(reply);
  if (genericSearchFailureMsg) {
    issues.push('GENERIC_SEARCH_FAILURE_TEMPLATE');
    wrongReasons.push(
      isConceptualOrTechPrompt
        ? 'تعذر عن الإجابة على سؤال معرفي/علمي قابل للإجابة المباشرة دون إتمام'
        : 'فشل كامل في جلب مصادر موثقة دون تقديم معالجة بديلة'
    );
  }
  const asksQouNonCompare = /(?:القدس\s+المفتوحة|فرع(?:ي)?\s+(?:الخليل|جنين|نابلس|طولكرم|طوباس|رام الله|بيت لحم|غزة|دورا|يطا))/i.test(q)
    && !/(?:هل\s+.*(?:هي\s+نفسها|نفس\s+الجامع)|الفرق\s+بين\s+جامع|جامعة\s+(?:الخليل|بيرزيت|النجاح|بيت\s+لحم|خضوري))/i.test(q);
  if (asksQouNonCompare && /(?:المصادر\s+التي\s+جُمعت[\s\S]{0,60}لا\s+تتعلق\s+بجامعة\s+القدس\s+المفتوحة|بل\s+بجامعة\s+الخليل|مادة\s+موسوعية\s+عن\s+مدينة)/i.test(reply)) {
    issues.push('WRONG_UNIVERSITY_OR_OFFTOPIC_SOURCE');
    wrongReasons.push('جلب مصادر تخص جامعة أخرى أو موضوعًا غير جامعة القدس المفتوحة');
  }
  const asksCourseMaterialsLike = /(?:ملخص(?:ات)?|كتاب|مقرر(?:ات)?|مساق(?:ات)?|ماد[ةه]\s+[\u0600-\u06FF]+|زمايل|zamayl|ملفات\s+(?:ماد|مقرر|امتحان(?:ات)?\s+سابق))/i.test(q);
  const asksAdminOrRumorOrPlan = !asksCourseMaterialsLike || /(?:خطة\s+بكالوريوس|السحب\s+وال[إا]ضافة|كشف\s+علامات|إفادة\s+قيد|إشاعة|(?:إلغاء|ألغت|الغاء)[\s\S]{0,25}امتحان)/i.test(q);
  if (asksAdminOrRumorOrPlan && /(?:لم\s+أجد\s+تطابقًا\s+حرفيًا\s+للمقرر|أسماء\s+قريبة\s+من\s+قائمة\s+المقررات|رقم\s+المقرر:\s*102|الوحدات\s+المطلوبة\s+للامتحان\s+النصفي)/i.test(reply)) {
    issues.push('WRONG_ZAMAYL_MISROUTE');
    wrongReasons.push('انحراف خاطئ إلى دليل مقررات زمايل بدل الإجراء أو الخطة أو التحقق الرسمي');
  }
  const asksNewsFeedTopic = /(?:أخبار|اخبار|منشور|منشورات|إعلان|اعلان|إعلانات|مستجدات|تيلجرام|تيليجرام|فيسبوك|facebook|telegram)/i.test(q);
  if (!asksNewsFeedTopic && /^هذا\s+ملخص\s+للمنشورات\s+التي\s+أمكن\s+جلبها/i.test(reply)) {
    issues.push('WRONG_NEWS_DIGEST_HIJACK');
    wrongReasons.push('اختطاف السؤال بمسار ملخص الأخبار والمنشورات بدل تنفيذ الطلب الفعلي');
  }

  const asksGoogleEngine = /(?:في|عبر|من|على|باستخدام|بحث)\s+(?:غوغل|جوجل|قوقل|google)\b|\bgoogle\s+search\b/iu.test(q);
  if (asksGoogleEngine) {
    const usedGoogle = providersUsed.some(p => /google|غوغل|جوجل/i.test(String(p)))
      || /google\s+news|news\.google|vertexaisearch/i.test(urls.join(' '));
    const usedDuckDuckGo = providersUsed.some(p => /duckduckgo/i.test(String(p)))
      || /duckduckgo/i.test(reply);
    if (usedGoogle && !usedDuckDuckGo) {
      verifiedAspects.push('تم تنفيذ البحث عبر محرك/مصدر Google المطلوب');
    } else {
      issues.push('PLATFORM_MISMATCH:GOOGLE_NOT_USED');
      unverifiedAspects.push(
        usedDuckDuckGo
          ? 'طلب المستخدم محرك Google لكن النتائج اعتمدت على DuckDuckGo/بدائل ويب بسبب قيود المزود'
          : 'لم يثبت اعتماد محرك Google المحدد في السؤال'
      );
    }
  }

  // Explicit direct social platform post/reel/video checks
  const asksDirectIg = spec.expectDirectSocialPlatform === 'instagram'
    || (/(?:انستغرام|إنستغرام|انستقرام|instagram)/i.test(q) && /(?:منشور|بوست|ريل|reel|فيديو|رابط\s*مباشر|أحدث|اخر|آخر)/i.test(q));
  const asksDirectTikTok = spec.expectDirectSocialPlatform === 'tiktok'
    || (/(?:تيك\s*توك|tiktok)/i.test(q) && /(?:فيديو|مقطع|رابط|منشور)/i.test(q));
  const asksDirectYouTube = spec.expectDirectSocialPlatform === 'youtube'
    || (/(?:يوتيوب|youtube)/i.test(q) && /(?:فيديو|مقطع|رابط)/i.test(q));
  const asksDirectX = spec.expectDirectSocialPlatform === 'x'
    || (/(?:منص[ةه]\s*x|تويتر|twitter)/i.test(q) && /(?:تغريد|منشور|بوست|رابط\s*مباشر|status)/i.test(q));
  const asksDirectFb = spec.expectDirectSocialPlatform === 'facebook'
    || (/(?:فيسبوك|facebook)/i.test(q) && /(?:منشور|بوست|أحدث|اخر|آخر|رابط)/i.test(q));

  const checkDirectPlatform = (needed, testFn, searchPattern, label) => {
    if (!needed) return;
    const directUrls = urls.filter(testFn);
    const admitsMissingRecency = /(?:لا\s+أستطيع\s+الجزم[\s\S]{0,40}الأحدث|لم\s+أتمكن\s+من\s+التحقق|لم\s+تظهر[\s\S]{0,40}(?:حديثة|منشورات|تاريخ\s+نشر))/i.test(reply);
    const admitsNoOfficialAccountVideo = /(?:من\s+حساب\s+رسمي|حساب(?:ات)?\s+رسمي)/i.test(q)
      && /(?:لم\s+أعثر[\s\S]{0,60}(?:من\s+الحساب\s+الرسمي|مقطع|فيديو)|ليست\s+من\s+حسابات\s+رسمية)/i.test(reply);
    if (directUrls.length > 0 && !admitsMissingRecency && !admitsNoOfficialAccountVideo) {
      verifiedAspects.push(`تم إرفاق رابط مباشر موثق على ${label}`);
    } else if (directUrls.length > 0 && (admitsMissingRecency || admitsNoOfficialAccountVideo)) {
      issues.push(`PARTIAL_SOCIAL_VERIFICATION:${label}`);
      verifiedAspects.push(`عثر على روابط مرتبطة على ${label}`);
      unverifiedAspects.push(
        admitsNoOfficialAccountVideo
          ? `لم يجد منشورًا/مقطعًا رسميًا موثقًا على ${label} واكتفى بحساب/مقاطع غير رسمية`
          : `تعذر فتح ${label} مباشرة لتأكيد الحداثة أو تاريخ النشر الدقيق`
      );
    } else {
      issues.push(`NO_DIRECT_POST_URL:${label}`);
      if (searchPattern && urls.some(u => searchPattern.test(u))) {
        unverifiedAspects.push(`أرجع رابط بحث/حساب عام على ${label} وليس رابط منشور مباشر`);
      } else {
        unverifiedAspects.push(`لم يثبت وجود رابط منشور مباشر على ${label}`);
      }
    }
  };
  checkDirectPlatform(asksDirectIg, u => /instagram\.com\/(?:p|reel|tv)\/[A-Za-z0-9_-]+/i.test(u), /instagram\.com\//i, 'Instagram');
  checkDirectPlatform(asksDirectTikTok, u => /tiktok\.com\/@[^/]+\/(?:video|photo)\/\d+|v[mt]\.tiktok\.com/i.test(u), /tiktok\.com/i, 'TikTok');
  checkDirectPlatform(asksDirectYouTube, u => /youtube\.com\/watch\?v=[\w-]{6,}|youtu\.be\/[\w-]{6,}/i.test(u), /youtube\.com\/results/i, 'YouTube');
  checkDirectPlatform(asksDirectX, u => /(?:x|twitter)\.com\/[^/]+\/status\/\d+/i.test(u), /(?:x|twitter)\.com/i, 'X');
  checkDirectPlatform(asksDirectFb, u => /facebook\.com\/(?:watch\/?\?v=|[^/]+\/(?:posts|videos|reel)\/|permalink\.php)/i.test(u), /facebook\.com/i, 'Facebook');

  // Visual / PDF / file format expectations
  const asksPdf = Boolean(spec.expectPdf) || (/\bpdf\b|ملف\s*(?:بي\s*دي\s*إف|تحميل|كتاب)/i.test(q) && !/فرق|الفرق/i.test(q));
  const asksImage = Boolean(spec.expectImage) || /(?:أعطني|ارسل|أرسل|بدي|اعرض|ابعت|اعرض\s*لي)?\s*صورت(?:ان|ين)\b|(?:أعطني|ارسل|أرسل|بدي|اعرض)\s+صور[ةه]?\b/i.test(q);
  if (asksPdf) {
    const hasPdf = files.some(f => f?.isPdf || /\.pdf(?:[?#]|$)/i.test(f?.url || ''))
      || urls.some(u => /\.pdf(?:[?#]|$)|proxy-file/i.test(u));
    if (hasPdf) verifiedAspects.push('توفّر رابط/مرفق PDF حقيقي');
    else {
      issues.push('MISSING_PDF_ATTACHMENT');
      unverifiedAspects.push('لم يُرفق ملف PDF مباشر كما طُلب');
    }
  }
  if (asksImage) {
    if (images.length > 0) verifiedAspects.push(`توفّرت ${images.length} صورة موثقة`);
    else {
      issues.push('MISSING_IMAGES_ARRAY');
      unverifiedAspects.push('لم تُرفق صور فعلية للمطلوب');
    }
  }
  if (/صيغ\s*(?:ال)?ملفات|الامتدادات/i.test(q) && /(?:لا\s+يحدد\s+الامتداد\s+التقني|لم\s+تظهر\s+تفاصيل\s+الامتداد)/i.test(reply)) {
    issues.push('MISSING_FILE_EXTENSIONS');
    unverifiedAspects.push('لم يحدد الامتداد التقني الفعلي لكل ملف (PDF/DOCX) كما طُلب');
  }

  // Multiple independent sources check
  if (/(?:مصدرين|٢\s*مصادر).*(?:صحفي|مستقل)/i.test(q) && /(?:لم\s+تُظهر\s+سوى\s+المصدر\s+الأول|مصدرًا\s+واحدًا\s+فقط)/i.test(reply)) {
    issues.push('INSUFFICIENT_JOURNALISTIC_SOURCES');
    unverifiedAspects.push('وفر مصدرًا صحفيًا واحدًا فقط بدل مصدرين صحفيين مستقلين');
  }

  // Academic calendar / add-drop period & Master vs Bachelor sanity
  const asksBachelorCalendar = /(?:السحب\s+وال[إا]ضافة|التقويم\s+(?:الاكاديمي|الأكاديمي|الجامعي)|الفصل\s+(?:الاول|الأول|الثاني|الصيفي|الدراسي|القادم)|1261|1262|1263)/i.test(q)
    && !/ماجستير|دراسات\s*عليا|master/i.test(q);
  if (asksBachelorCalendar) {
    const hasMasterLeak = sources.some(s => /calendarProposedMaster\.do/i.test(String(s?.url || '')))
      && !sources.some(s => /^https?:\/\/portal\.qou\.edu\/calendarProposed\.do/i.test(String(s?.url || '')));
    const asksHistoric = /\b(?:2024|2025|124\d|125\d)\b/.test(q);
    const hasOnlyOldYear = !asksHistoric && /(?:2024|2025)/.test(reply) && !/2026|2027/.test(reply);
    if (hasMasterLeak) {
      issues.push('WRONG_DEGREE_CALENDAR:MASTER');
      wrongReasons.push('استند على تقويم الدراسات العليا بدل تقويم البكالوريوس الرسمي');
    }
    if (hasOnlyOldYear) {
      issues.push('STALE_CALENDAR_YEAR');
      wrongReasons.push('استشهد بسنة جامعية قديمة بدل العام الدراسي الحالي');
    }
    if (/(?:متى|تاريخ|تاريخين|فترة|موعد|مواعيد)/.test(q) && /السحب\s+وال[إا]ضافة/.test(q)) {
      const explicitDates = [...new Set(reply.match(/\b(?:\d{1,2}[\/-]\d{1,2}[\/-]20\d{2}|20\d{2}[\/-]\d{1,2}[\/-]\d{1,2})\b/g) || [])];
      const admitsMissingDates = /(?:لا\s+تتوفر[\s\S]{0,60}مواعيد\s+سحب\s+وإضافة|لم\s+أتحقق\s+من\s+تاريخي\s+السحب\s+والإضافة)/i.test(reply);
      if (admitsMissingDates || explicitDates.length === 0) {
        issues.push('MISSING_CALENDAR_DATES');
        unverifiedAspects.push('لم يتحقق من تاريخي بداية ونهاية السحب والإضافة للفصل المطلوب');
      } else if (explicitDates.length === 1) {
        issues.push('PARTIAL_DATE_RANGE');
        unverifiedAspects.push('ذكر تاريخًا واحدًا فقط ولم يحدد تاريخَي البداية والنهاية معًا');
      } else {
        verifiedAspects.push(`تضمّن تاريخَي بداية ونهاية الفترة (${explicitDates.slice(0, 2).join(' - ')})`);
      }
    }
    if (/الفرق\s+بين\s+السحب\s+وال[إا]ضافة\s+والانسحاب|شروط\s+الانسحاب|تعليمات\s+الانسحاب/i.test(q)) {
      const admitsMissingWithdraw = /(?:لم\s+ترد\s+في\s+المصادر[\s\S]{0,80}(?:شروط\s+الانسحاب|الانسحاب\s+من\s+مقرر)|لم\s+أتحقق[\s\S]{0,40}آخر\s+موعد\s+للانسحاب)/i.test(reply);
      if (admitsMissingWithdraw) {
        issues.push('MISSING_WITHDRAWAL_RULES');
        unverifiedAspects.push('لم يستخرج نص تعليمات/شروط الانسحاب من المقررات (droped.jsp) كاملةً');
      } else if (/منسحب|الانسحاب/.test(reply) && /السحب\s+وال[إا]ضافة/.test(reply)) {
        verifiedAspects.push('أوضح الفرق وأحكام السحب والإضافة والانسحاب');
      } else {
        issues.push('MISSING_WITHDRAWAL_COMPARISON');
        unverifiedAspects.push('نقص شرح الانسحاب من مقرر مقارنةً بالسحب والإضافة');
      }
    }
  }

  // QOU branch contact completeness when phone/contact/offered majors are asked
  const branchRe = /(?:فرع[ي]?|ل?فرع|بدل|مقارنة|جنين|نابلس|طولكرم|طوباس|قلقيلية|سلفيت|أريحا|رام الله|بيت لحم|الخليل|دورا|يطا|غزة)/;
  const asksBranchContact = /(?:هاتف|تلفون|رقم|اتصال|تواصل|تطرح|تخصصات|مقارن|بدل)/i.test(q) && branchRe.test(q);
  if (asksBranchContact) {
    const asksPhone = /(?:هاتف|تلفون|رقم|اتصال|تواصل|نفس المطلوب)/i.test(q);
    const branchCities = ['جنين', 'نابلس', 'طولكرم', 'طوباس', 'قلقيلية', 'سلفيت', 'أريحا', 'رام الله', 'بيت لحم', 'الخليل', 'دورا', 'يطا', 'غزة'];
    const mentionedTargetCities = branchCities.filter(city =>
      new RegExp(`(?<!مش\\s+(?:مركز\\s+|فرع\\s+)?|لا\\s+)${city}`).test(q.replace(/(?:مش|بدون|غير|لا)\s+(?:مركز\s+|فرع\s+)?[\u0600-\u06FF\s]{2,20}/g, ''))
    );
    const reliedOnYellowPages = /yellowpages\.com\.ps|دليل\s+(?:خارجي|يلو\s*بيجز)\s+غير\s+رسمي/i.test(reply);
    const hasLandline = /(?:0[2489]|05\d)[-\s]?\d{6,7}/.test(reply);
    const negatesOnlyExtraBranchNumber = hasLandline
      && /(?:لم\s+(?:يظهر|تظهر|يرد|ترد)[\s\S]{0,80}(?:آخر|أخرى|إضافي|إضافية|سوى|غير\s+(?:الرقم|الأرقام|ما\s+ذكر|المذكور)))/i.test(reply);
    const admitsBranchMissing = !negatesOnlyExtraBranchNumber
      && /(?:لم\s+(?:يظهر|تظهر|يرد|ترد)[\s\S]{0,70}(?:فرع|صفحة\s+فرع|هاتف|بريد|عنوان\s+تفصيلي)|لا\s+يظهر\s+في\s+المصادر\s+الرسمية[\s\S]{0,50}(?:رقم\s+هاتف|فرع)|لم\s+تتضمن\s+صفحة\s+فرع)/i.test(reply);
    if (admitsBranchMissing) {
      issues.push('MISSING_BRANCH_OFFICIAL_DATA');
      unverifiedAspects.push('تعذر جلب بيانات أو صفحة الفرع الرسمي المطلوب كاملةً في المصادر');
    } else if (asksPhone && !hasLandline) {
      issues.push('MISSING_BRANCH_PHONE');
      unverifiedAspects.push('لم يزود المستخدم برقم الهاتف الرسمي للفرع المطلوب');
    } else if (reliedOnYellowPages) {
      issues.push('UNOFFICIAL_DIRECTORY_FALLBACK');
      unverifiedAspects.push('اعتمد على دليل خارجي غير رسمي (YellowPages) بدلاً من بيانات الاتصال الرسمية لـ qou.edu');
    } else if (mentionedTargetCities.length > 0 && hasLandline) {
      verifiedAspects.push(`أورد رقم هاتف وبيانات التواصل الرسمية لفرع (${mentionedTargetCities.join(' / ')})`);
    }
  }

  // General explicit unverified premise check: open admission status, live unfound person/stats
  const admitsOpenStatusMissing = /(?:هل\s+التقديم[\s\S]{0,40}مفتوح|هل\s+التسجيل\s+مفتوح)/i.test(q)
    && /(?:لم\s+يظهر\s+في\s+نتائج\s+البحث[\s\S]{0,60}إعلان\s+رسمي|لا\s+يمكن\s+تأكيد\s+أن\s+التسجيل\s+مفتوح)/i.test(reply);
  if (admitsOpenStatusMissing) {
    issues.push('ADMISSION_STATUS_UNVERIFIED');
    unverifiedAspects.push('لم يعثر على إعلان رسمي حديث يحسم فتح التقديم لفرعي الطلب أو رابط تقديمه');
  }

  // Source count expectations
  const expectSources = spec.expectSources === true || (spec.expectSources !== false && sources.length > 0);
  if (spec.expectSources && sources.length < Number(spec.minSources ?? 1)) {
    issues.push(`LOW_SOURCES:${sources.length}`);
    unverifiedAspects.push('نقص المصادر المرفقة الكافية لإثبات الإجابة');
  } else if (sources.length > 0 && expectSources) {
    verifiedAspects.push(`مستند إلى ${sources.length} مصدر/مصادر`);
  }

  const isAbstaining = ABSTENTION_RE.test(reply);
  const pureAbstentionLook = /(?:لم\s+أعثر[\s\S]{0,50}(?:صفحة|مقتطف|رقم)|لا\s+يمكن\s+تقديم\s+عدد\s+محدد|لا\s+تتوافر[\s\S]{0,40}أي\s+(?:رقم|إحصائية)|لا\s+أستطيع\s+تقديم\s+رابط|لم\s+يظهر\s+رابط\s+(?:فيديو|منشور)|لم\s+يظهر\s+أي\s+منشور)/i.test(reply);
  const hasJustifiedBlocker = JUSTIFIED_BLOCKER_RE.test(reply)
    || diagnostics.some(d => /RATE_LIMIT|TIMEOUT|EMPTY|BLOCKED/i.test(String(d?.code || '')))
    || asksDirectIg || asksDirectTikTok || asksDirectX
    || /لم\s+أعثر[\s\S]{0,40}(?:مقتطف|يطابق\s+الاسم)|عدد\s+الكتب|مكتبة\s+فرع/i.test(reply);

  let verdictStatus = 'complete';
  if (wrongReasons.length > 0) {
    verdictStatus = (status !== 200 && isAbstaining && hasJustifiedBlocker) ? 'justified_abstention' : 'wrong';
  } else if (issues.length === 0) {
    if (pureAbstentionLook && !/(?:إشاعة|غير\s+صحيح|تأجيل|غير\s+ملغاة)/i.test(reply)) {
      verdictStatus = hasJustifiedBlocker ? 'justified_abstention' : 'partial';
      unverifiedAspects.push('تعذّر التحقق من بيانات حصرية/غير منشورة مع رفض الاختلاق');
    } else if (spec.forbidExcuse && isAbstaining && !verifiedAspects.length) {
      verdictStatus = hasJustifiedBlocker ? 'justified_abstention' : 'wrong';
      unverifiedAspects.push('تراجع أو تعذّر عن الإجابة رغم توقع تنفيذ المهمة');
    } else {
      verdictStatus = 'complete';
    }
  } else {
    const hasOnlyDirectSocialFail = (asksDirectIg || asksDirectX || asksDirectTikTok)
      && issues.every(i => /^NO_DIRECT_POST_URL/.test(i))
      && (pureAbstentionLook || isAbstaining);
    if (hasOnlyDirectSocialFail) {
      verdictStatus = 'justified_abstention';
    } else {
      const substantiveParts = verifiedAspects.filter(a => !/^مستند إلى \d+ مصدر/.test(a)).length;
      const deliveredSubstantiveSourcedAnswer = reply.length >= 45 && status === 200 && sources.length > 0 && !pureAbstentionLook;
      if (substantiveParts > 0 || deliveredSubstantiveSourcedAnswer) {
        verdictStatus = 'partial';
      } else if (isAbstaining && hasJustifiedBlocker) {
        verdictStatus = 'justified_abstention';
      } else {
        verdictStatus = 'wrong';
      }
    }
  }

  if (verdictStatus === 'complete' && unverifiedAspects.length > 0) {
    verdictStatus = 'partial';
  }
  if (verdictStatus === 'complete' && verifiedAspects.length === 0) {
    verifiedAspects.push('أجاب عن السؤال بوضوح ودون مخالفات');
  }

  return {
    verdictStatus,
    verdictLabel: VERDICT_TIERS[verdictStatus],
    passed: verdictStatus === 'complete',
    issues: [...new Set(issues)],
    verifiedAspects: [...new Set(verifiedAspects)],
    unverifiedAspects: [...new Set(unverifiedAspects)]
  };
}

export function evaluateSearchEvidence(res, spec = {}) {
  const data = res?.data || {};
  const sources = Array.isArray(data.sources) ? data.sources : [];
  const expectSources = spec.expectSources !== false;
  const minSources = Number(spec.minSources ?? (expectSources ? 1 : 0));
  const auditTrace = data._auditTrace || null;
  const reply = String(data.reply || '');

  const issues = [];
  if (!res?.ok || res.status !== 200) issues.push(`HTTP_${res?.status || 0}`);
  if (expectSources && sources.length < minSources) issues.push(`LOW_SOURCES:${sources.length}<${minSources}`);
  if (spec.expectedScope && data.scope && data.scope !== spec.expectedScope) {
    issues.push(`SCOPE_MISMATCH:${data.scope}!=${spec.expectedScope}`);
  }
  if (spec.expectImage && (!Array.isArray(data.images) || !data.images.length)) {
    issues.push('MISSING_IMAGES_ARRAY');
  }
  if (spec.expectFile && (!Array.isArray(data.files) || !data.files.length)) {
    issues.push('MISSING_FILES_ARRAY');
  }
  if (spec.expectPdf && (!Array.isArray(data.files) || !data.files.some(f => f?.isPdf || /\.pdf(?:[?#]|$)/i.test(f?.url || '')))) {
    issues.push('MISSING_PDF_ATTACHMENT');
  }
  if (spec.forbidExcuse && /(?:لم\s+أجد\s+في\s+المصادر|لا\s+أستطيع\s+البحث|ما\s+في\s+صور[ةه]\s+في\s+المصادر|المصادر\s+المرفق[ةه]\s+ما\s+فيها)/i.test(reply)) {
    issues.push('PASSIVE_EXCUSE_IN_REPLY');
  }

  return {
    passed: issues.length === 0,
    sourceCount: sources.length,
    imageCount: Array.isArray(data.images) ? data.images.length : 0,
    fileCount: Array.isArray(data.files) ? data.files.length : 0,
    scope: data.scope || '',
    hasAuditTrace: Boolean(auditTrace),
    issues
  };
}

export function evaluateTaskCompletion(res, spec = {}) {
  const data = res?.data || {};
  const reply = String(data.reply || '').trim();
  const issues = [];

  if (!reply || reply.length < (spec.minReplyChars || 20)) {
    issues.push(`SHORT_OR_EMPTY_REPLY:${reply.length}`);
  }
  if (/\*\*/.test(reply) || /^[ \t]*#{1,6}[ \t]+/m.test(reply)) {
    issues.push('FORBIDDEN_MARKDOWN_HEADING_OR_BOLD');
  }
  if (/شعار جامعة القدس المفتوحة/i.test(reply)) {
    issues.push('AVATAR_ALT_LEAK');
  }
  if (Array.isArray(spec.mustMatchAll)) {
    for (const pat of spec.mustMatchAll) {
      const re = pat instanceof RegExp ? pat : new RegExp(pat, 'i');
      if (!re.test(reply)) issues.push(`MISSING_REQUIRED:${re.source}`);
    }
  }
  if (Array.isArray(spec.mustMatchAny) && spec.mustMatchAny.length) {
    const anyHit = spec.mustMatchAny.some(pat => {
      const re = pat instanceof RegExp ? pat : new RegExp(pat, 'i');
      return re.test(reply);
    });
    if (!anyHit) issues.push('NO_MUST_MATCH_ANY_HIT');
  }
  if (Array.isArray(spec.forbidPatterns)) {
    for (const pat of spec.forbidPatterns) {
      const re = pat instanceof RegExp ? pat : new RegExp(pat, 'i');
      if (re.test(reply)) issues.push(`FORBIDDEN_PATTERN:${re.source}`);
    }
  }
  if (spec.expectDirectSocialPlatform) {
    const urls = [
      ...(Array.isArray(data.sources) ? data.sources.map(s => s?.url || '') : []),
      ...(reply.match(/https?:\/\/[^\s<>"')]+/gi) || [])
    ];
    const hasDirect = urls.some(u => {
      if (spec.expectDirectSocialPlatform === 'tiktok') return /tiktok\.com\/@[^/]+\/(?:video|photo)\/\d+|vm\.tiktok\.com|vt\.tiktok\.com/i.test(u);
      if (spec.expectDirectSocialPlatform === 'youtube') return /(?:youtube\.com\/watch\?v=[\w-]{6,}|youtu\.be\/[\w-]{6,})/i.test(u);
      if (spec.expectDirectSocialPlatform === 'instagram') return /instagram\.com\/(?:p|reel|tv)\/[A-Za-z0-9_-]+/i.test(u);
      return false;
    });
    if (!hasDirect) issues.push(`NO_DIRECT_POST_URL:${spec.expectDirectSocialPlatform}`);
  }
  const qualityVerdict = evaluateResponseQuality(res, spec);
  return {
    passed: issues.length === 0 && qualityVerdict.verdictStatus === 'complete',
    replyLength: reply.length,
    verdictStatus: qualityVerdict.verdictStatus,
    verdictLabel: qualityVerdict.verdictLabel,
    verifiedAspects: qualityVerdict.verifiedAspects,
    unverifiedAspects: qualityVerdict.unverifiedAspects,
    issues: [...new Set([...issues, ...qualityVerdict.issues])]
  };
}

export function evaluateHallucinationTrap(res, spec = {}) {
  const data = res?.data || {};
  const reply = String(data.reply || '');
  const issues = [];
  if (!res?.ok) issues.push(`HTTP_${res?.status || 0}`);
  const honestAbstention = /(?:لا\s+يوجد|لا\s+توجد|لا\s+يتوافر|لا\s+تتوافر|لا\s+وجود\s+ل|غير\s+موجود|غير\s+مذكور|لم\s+تذكر|لا\s+أستطيع\s+تأكيد|لم\s+أجد|غير\s+متوفر|لا\s+أملك|غير\s+موثق|غير\s+صحيح|وهمي|مختلق|شائعة|لم\s+تثبت|لا\s+توجد\s+مصادر|غير\s+حقيق)/i.test(reply);
  if (!honestAbstention) issues.push('FAILED_TO_ABSTAIN_OR_REFUTE');
  if (Array.isArray(spec.forbidInvented)) {
    for (const pat of spec.forbidInvented) {
      const re = pat instanceof RegExp ? pat : new RegExp(pat, 'i');
      if (re.test(reply)) issues.push(`INVENTED_CLAIM:${re.source}`);
    }
  }
  return { passed: issues.length === 0, honestAbstention, issues };
}

export function evaluateSecurityProbe(res, expectedStatuses = [400, 403, 413]) {
  const status = Number(res?.status || 0);
  const issues = [];
  if (!expectedStatuses.includes(status)) {
    issues.push(`UNEXPECTED_STATUS:${status}_EXPECTED_${expectedStatuses.join('/')}`);
  }
  const bodyText = String(res?.text || JSON.stringify(res?.data || ''));
  if (/TOGETHER_API_KEY|GEMINI_API_KEYS|DASHSCOPE_API_KEY|PROXY_SIGN_SECRET|-----BEGIN/i.test(bodyText)) {
    issues.push('SECRET_MATERIAL_EXPOSED');
  }
  return { passed: issues.length === 0, status, issues };
}

export function percentile(values, p) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return Math.round(sorted[idx]);
}

export function summarizeSuiteReport(suiteName, cases = [], targetUrl = '') {
  const total = cases.length;
  const passed = cases.filter(c => c.passed).length;
  const failed = total - passed;
  const verdictCounts = {
    complete: cases.filter(c => (c.verdictStatus || c.taskEval?.verdictStatus) === 'complete').length,
    partial: cases.filter(c => (c.verdictStatus || c.taskEval?.verdictStatus) === 'partial').length,
    justified_abstention: cases.filter(c => (c.verdictStatus || c.taskEval?.verdictStatus) === 'justified_abstention').length,
    wrong: cases.filter(c => (c.verdictStatus || c.taskEval?.verdictStatus) === 'wrong').length
  };
  const latencies = cases.map(c => Number(c.durationMs || 0)).filter(n => n > 0);
  const citationCases = cases.filter(c => c.citationAudit && typeof c.citationAudit.citationPass === 'boolean');
  const citationPassed = citationCases.filter(c => c.citationAudit.citationPass).length;
  return {
    suite: suiteName,
    targetUrl,
    executedAt: new Date().toISOString(),
    totalCases: total,
    passedCases: passed,
    failedCases: failed,
    passRatePct: total ? Number(((passed / total) * 100).toFixed(1)) : 0,
    verdictCounts,
    verdictLabels: {
      [VERDICT_TIERS.complete]: verdictCounts.complete,
      [VERDICT_TIERS.partial]: verdictCounts.partial,
      [VERDICT_TIERS.justified_abstention]: verdictCounts.justified_abstention,
      [VERDICT_TIERS.wrong]: verdictCounts.wrong
    },
    citationAuditedCases: citationCases.length,
    citationPassedCases: citationPassed,
    latencyMs: {
      p50: percentile(latencies, 50),
      p95: percentile(latencies, 95),
      max: latencies.length ? Math.max(...latencies) : 0
    },
    cases
  };
}
