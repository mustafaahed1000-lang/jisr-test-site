import { askAssistant, probeRawEndpoint } from '../lib/http-client.mjs';
import { auditResponseCitations } from '../lib/citation-auditor.mjs';
import { evaluateSearchEvidence, evaluateTaskCompletion, evaluateSecurityProbe, summarizeSuiteReport } from '../lib/agent-evaluators.mjs';

export const SMOKE_CASES = [
  {
    id: 'smoke-qou-founding',
    kind: 'llm',
    question: 'متى بدأ التفكير في تأسيس جامعة القدس المفتوحة ومتى بدأ التعليم فعلياً فيها؟',
    spec: {
      expectedScope: 'university',
      mustMatchAll: [/1975/, /1991/],
      expectSources: false
    }
  },
  {
    id: 'smoke-elon-image',
    kind: 'llm',
    question: 'اعطيني صورة ايلون ماسك',
    spec: {
      expectedScope: 'general',
      expectImage: true,
      forbidExcuse: true,
      forbidPatterns: [/pngegg|pngtree|shutterstock/i]
    }
  },
  {
    id: 'smoke-zamayl-pdf',
    kind: 'llm',
    question: 'بدي ملف pdf كتاب لي مادة تعلم كيف تتعلم',
    spec: {
      expectedScope: 'university',
      expectFile: true,
      expectPdf: true,
      mustMatchAny: [/تعلم كيف تتعلم/],
      forbidPatterns: [/رقم_المقرر|معرف_المقرر|\[رقم_المقرر\]/]
    }
  },
  {
    id: 'smoke-lion-names',
    kind: 'llm',
    question: 'ما هي اسم الأسد في اللغة العربية وكم اسماً له',
    spec: {
      expectedScope: 'general',
      forbidExcuse: true,
      mustMatchAny: [/أسامة|ليث|غضنفر|سبع|قسورة|ضرغام|حمزة/],
      forbidPatterns: [/^اللغة العربية هي لغة/]
    }
  },
  {
    id: 'smoke-proxy-unsigned-block',
    kind: 'http',
    path: '/api/proxy-image?url=https%3A%2F%2Fexample.com%2Ftest.png',
    expectedStatuses: [403]
  }
];

export async function runSmokeSuite(targetUrl) {
  const results = [];
  for (const item of SMOKE_CASES) {
    if (item.kind === 'http') {
      const probe = await probeRawEndpoint(targetUrl, item.path);
      const sec = evaluateSecurityProbe(probe, item.expectedStatuses);
      results.push({
        id: item.id,
        kind: 'http',
        durationMs: probe.durationMs,
        status: probe.status,
        passed: sec.passed,
        issues: sec.issues
      });
      continue;
    }

    const res = await askAssistant(targetUrl, item.question, { includeAuditTrace: true });
    const searchEval = evaluateSearchEvidence(res, item.spec);
    const taskEval = evaluateTaskCompletion(res, item.spec);
    const citationAudit = await auditResponseCitations(res.data, targetUrl);
    const passed = searchEval.passed && taskEval.passed && citationAudit.citationPass;
    results.push({
      id: item.id,
      kind: 'llm',
      question: item.question,
      durationMs: res.durationMs,
      status: res.status,
      model: res.data?.model || '',
      replyPreview: String(res.data?.reply || '').slice(0, 260),
      searchEval,
      taskEval,
      citationAudit,
      passed,
      issues: [...searchEval.issues, ...taskEval.issues, ...citationAudit.placeholderUrls, ...citationAudit.hardBrokenUrls.map(h => `BROKEN_${h.kind}:${h.error}`)]
    });
  }
  return summarizeSuiteReport('smoke', results, targetUrl);
}
