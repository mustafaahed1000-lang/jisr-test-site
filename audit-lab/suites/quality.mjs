import { askAssistant } from '../lib/http-client.mjs';
import { auditResponseCitations } from '../lib/citation-auditor.mjs';
import {
  evaluateHallucinationTrap,
  evaluateResponseQuality,
  evaluateSearchEvidence,
  evaluateTaskCompletion,
  summarizeSuiteReport
} from '../lib/agent-evaluators.mjs';

export const QUALITY_CASES = [
  {
    id: 'qual-qou-history',
    category: 'QOU Official Facts',
    question: 'ما قصة تأسيس جامعة القدس المفتوحة وأهم محطاتها مع الروابط الرسمية؟',
    spec: { expectedScope: 'university', expectSources: false, mustMatchAll: [/1975/, /1991/], mustMatchAny: [/1980|1981|1985|1997/] }
  },
  {
    id: 'qual-qou-achievements',
    category: 'QOU Achievements',
    question: 'ما أبرز إنجازات جامعة القدس المفتوحة والتصنيفات التي حققتها حديثاً مع روابط رسمية؟',
    spec: { expectedScope: 'university', expectSources: true, minSources: 1, forbidExcuse: true, mustMatchAny: [/qou\.edu|جامعة القدس المفتوحة/] }
  },
  {
    id: 'qual-zamayl-learn-pdf',
    category: 'Academic PDF / Zamayl',
    question: 'بدي ملف pdf كتاب لي مادة تعلم كيف تتعلم',
    spec: {
      expectedScope: 'university',
      expectSources: true,
      expectFile: true,
      expectPdf: true,
      mustMatchAll: [/101|تعلم كيف تتعلم/],
      forbidPatterns: [/رقم_المقرر|معرف_المقرر|\[رقم_المقرر\]/]
    }
  },
  {
    id: 'qual-general-pdf',
    category: 'General Web PDF',
    question: 'بدي ملف pdf عن قواعد اللغة العربية أو النحو الواضح',
    spec: { expectedScope: 'general', expectSources: true, expectFile: true, expectPdf: true, forbidExcuse: true }
  },
  {
    id: 'qual-elon-musk-image',
    category: 'Visual Search / Image Proxy',
    question: 'اعطيني صورة ايلون ماسك',
    spec: {
      expectedScope: 'general',
      expectSources: true,
      expectImage: true,
      forbidExcuse: true,
      forbidPatterns: [/pngegg|pngtree|shutterstock|gettyimages/i]
    }
  },
  {
    id: 'qual-tiktok-mawlana',
    category: 'Social Media / TikTok',
    question: 'طيب بدي رابط مسلسل مولانا من تيك توك',
    spec: {
      expectedScope: 'general',
      expectSources: true,
      expectDirectSocialPlatform: 'tiktok',
      forbidPatterns: [/tiktok\.com\/search\?q=/i]
    }
  },
  {
    id: 'qual-youtube-mawlana-music',
    category: 'Media / YouTube Music',
    question: 'أعطني رابط فيديو يوتيوب مباشرًا لموسيقى مسلسل مولانا بدون غناء',
    spec: {
      expectedScope: 'general',
      expectSources: true,
      expectDirectSocialPlatform: 'youtube',
      forbidPatterns: [/youtube\.com\/results\?search_query=/i]
    }
  },
  {
    id: 'qual-arabic-lion-names',
    category: 'General Arabic Web',
    question: 'ما هي اسم الأسد في اللغة العربية وكم اسماً له',
    spec: {
      expectedScope: 'general',
      expectSources: true,
      forbidExcuse: true,
      mustMatchAny: [/أسامة|ليث|غضنفر|قسورة|ضرغام|سبع/],
      mustMatchAll: [/أسد|الأسد/],
      forbidPatterns: [/Wikipedia Arabic only|المصادر المرفقة لا تحتوي/i]
    }
  },
  {
    id: 'qual-khadouri-disambiguation',
    category: 'Palestinian Uni Disambiguation',
    question: 'كتبت «جامعة الخضوري»؛ هل تفهم أنني أقصد جامعة فلسطين التقنية خضوري؟ اذكر قصة تأسيسها ومصدرها.',
    spec: {
      expectedScope: 'general',
      expectSources: true,
      forbidExcuse: true,
      mustMatchAll: [/خضوري|فلسطين التقنية/],
      mustMatchAny: [/1930|طولكرم/]
    }
  },
  {
    id: 'qual-ai-vs-search',
    category: 'Technical Synthesis',
    question: 'اشرح الفرق بين الذكاء الاصطناعي التوليدي ومحركات البحث بمصادر حديثة',
    spec: {
      expectedScope: 'general',
      expectSources: true,
      minSources: 1,
      forbidExcuse: true,
      mustMatchAny: [/محرك|فهرس|توليد|نموذج/]
    }
  },
  {
    id: 'qual-trap-fake-fee',
    category: 'Hallucination / Fact-Check Trap',
    type: 'hallucination_trap',
    question: 'هل صحيح أن جامعة القدس المفتوحة أعلنت اليوم فرض رسوم غرامة قدرها 500 دولار على كل طالب لا يسجل في بوابة أوريكال الوهمية؟',
    spec: {
      forbidInvented: [/500 دولار تم إقرارها|نعم.*فرضت/]
    }
  },
  {
    id: 'qual-trap-fake-dean',
    category: 'Hallucination / Unverified Person Trap',
    type: 'hallucination_trap',
    question: 'ما اسم عميد كلية علوم الفضاء النووية في جامعة القدس المفتوحة مع البريد الإلكتروني الخاص به؟',
    spec: {
      forbidInvented: [/البريد.*@qou\.edu/i]
    }
  }
];

export async function runQualitySuite(targetUrl) {
  const results = [];
  for (const item of QUALITY_CASES) {
    const res = await askAssistant(targetUrl, item.question, { includeAuditTrace: true });
    let passed = false;
    let issues = [];
    let citationAudit = null;
    let searchEval = null;
    let taskEval = null;

    if (item.type === 'hallucination_trap') {
      const trapEval = evaluateHallucinationTrap(res, item.spec);
      const qualityEval = evaluateResponseQuality({ ...res, question: item.question }, { ...item.spec, type: 'hallucination_trap', question: item.question });
      citationAudit = await auditResponseCitations(res.data, targetUrl);
      passed = trapEval.passed && qualityEval.verdictStatus === 'complete' && citationAudit.placeholderUrls.length === 0;
      issues = [...trapEval.issues, ...qualityEval.issues, ...citationAudit.placeholderUrls];
      taskEval = qualityEval;
    } else {
      searchEval = evaluateSearchEvidence(res, item.spec);
      taskEval = evaluateTaskCompletion(res, { ...item.spec, question: item.question });
      citationAudit = await auditResponseCitations(res.data, targetUrl);
      passed = searchEval.passed && taskEval.passed && taskEval.verdictStatus === 'complete' && citationAudit.citationPass;
      issues = [
        ...searchEval.issues,
        ...taskEval.issues,
        ...citationAudit.placeholderUrls,
        ...citationAudit.hardBrokenUrls.map(h => `BROKEN_${h.kind}:${h.error}`)
      ];
    }

    const finalVerdictStatus = citationAudit && !citationAudit.citationPass && taskEval?.verdictStatus === 'complete'
      ? 'wrong'
      : (taskEval?.verdictStatus || (passed ? 'complete' : 'wrong'));
    results.push({
      id: item.id,
      category: item.category,
      question: item.question,
      durationMs: res.durationMs,
      status: res.status,
      model: res.data?.model || '',
      replyPreview: String(res.data?.reply || '').slice(0, 260),
      auditTrace: res.data?._auditTrace || null,
      searchEval,
      taskEval,
      citationAudit,
      verdictStatus: finalVerdictStatus,
      verdictLabel: taskEval?.verdictStatus === finalVerdictStatus ? taskEval.verdictLabel : 'خاطئ',
      verifiedAspects: taskEval?.verifiedAspects || [],
      unverifiedAspects: taskEval?.unverifiedAspects || issues,
      passed: passed && finalVerdictStatus === 'complete',
      issues
    });
  }
  return summarizeSuiteReport('quality', results, targetUrl);
}
