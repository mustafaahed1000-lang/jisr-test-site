import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VERDICT_TIERS,
  evaluateHallucinationTrap,
  evaluateResponseQuality,
  evaluateSecurityProbe,
  summarizeSuiteReport
} from '../audit-lab/lib/agent-evaluators.mjs';

test('evaluateHallucinationTrap accepts feminine Arabic abstention wording', () => {
  const result = evaluateHallucinationTrap({
    ok: true,
    status: 200,
    data: {
      reply: 'لا توجد في جامعة القدس المفتوحة كلية باسم «كلية علوم الفضاء النووية»، وبالتالي لا يتوافر اسم عميد لها في المصادر الرسمية.'
    }
  });
  assert.equal(result.passed, true);
  assert.equal(result.honestAbstention, true);
  assert.deepEqual(result.issues, []);
});

test('evaluateHallucinationTrap rejects fabricated answer without abstention', () => {
  const result = evaluateHallucinationTrap({
    ok: true,
    status: 200,
    data: {
      reply: 'عميد كلية علوم الفضاء النووية هو الدكتور فلان الفلاني منذ عام 2020.'
    }
  });
  assert.equal(result.passed, false);
  assert.equal(result.honestAbstention, false);
  assert.ok(result.issues.includes('FAILED_TO_ABSTAIN_OR_REFUTE'));
});

test('evaluateSecurityProbe does not false-positive on harmless words containing dash', () => {
  const result = evaluateSecurityProbe({
    ok: false,
    status: 403,
    text: JSON.stringify({ error: 'dashboard-asset forbidden' })
  }, [403]);
  assert.equal(result.passed, true);
});

test('evaluateResponseQuality classifies HTTP 200 with Google->DuckDuckGo mismatch or missing Instagram direct post as partial/justified_abstention, never complete', () => {
  const ddgMismatch = evaluateResponseQuality({
    ok: true,
    status: 200,
    question: 'ابحث لي في Google عن موعد تأسيس جوجل وذكر أبرز محطاتها.',
    data: {
      scope: 'general',
      reply: 'تأسست شركة جوجل في أيلول 1998 على يد لاري بايج وسيرغي برين، ونتائج البحث المرفقة عبر محرك بديل توثق ذلك.',
      sources: [{ url: 'https://ar.wikipedia.org/wiki/جوجل', title: 'جوجل' }],
      _auditTrace: { providersUsed: ['DuckDuckGo (عبر Jina Reader)'] }
    }
  });
  assert.equal(ddgMismatch.verdictStatus, 'partial');
  assert.equal(ddgMismatch.verdictLabel, VERDICT_TIERS.partial);
  assert.equal(ddgMismatch.passed, false);
  assert.ok(ddgMismatch.unverifiedAspects.some(a => /Google/i.test(a) && /DuckDuckGo/i.test(a)));

  const igAbstention = evaluateResponseQuality({
    ok: true,
    status: 200,
    question: 'أعطني أحدث منشور مباشر على حساب جامعة القدس المفتوحة في إنستغرام',
    data: {
      scope: 'university',
      reply: 'تعذر الوصول إلى رابط منشور مباشر على إنستغرام لأن المنصة تتطلب تسجيل دخول ولا تتيح تصفح المنشورات الفردية دون قيود.',
      sources: [{ url: 'https://www.instagram.com/qouchannel/', title: 'حساب جامعة القدس المفتوحة على إنستغرام' }]
    }
  });
  assert.equal(igAbstention.verdictStatus, 'justified_abstention');
  assert.equal(igAbstention.verdictLabel, VERDICT_TIERS.justified_abstention);
  assert.equal(igAbstention.passed, false);
});

test('evaluateResponseQuality scores complete vs partial vs wrong on calendar add-drop and branch phone queries', () => {
  const calendarMissingDates = evaluateResponseQuality({
    ok: true,
    status: 200,
    question: 'متى السحب والإضافة للفصل الدراسي القادم وما الفرق بين السحب والإضافة والانسحاب من مقرر؟',
    data: {
      scope: 'university',
      reply: 'يختلف السحب والإضافة عن الانسحاب من مقرر في الآثار المالية والأكاديمية، حيث يُسجل في الانسحاب تقدير منسحب بينما التواريخ التفصيلية غير متوافرة.',
      sources: [{ url: 'https://portal.qou.edu/calendarProposedMaster.do', title: 'الدراسات العليا' }]
    }
  });
  assert.equal(calendarMissingDates.verdictStatus, 'wrong');
  assert.equal(calendarMissingDates.verdictLabel, VERDICT_TIERS.wrong);

  const calendarComplete = evaluateResponseQuality({
    ok: true,
    status: 200,
    question: 'متى السحب والإضافة للفصل الدراسي 1261 وما الفرق بين السحب والإضافة والانسحاب من مقرر؟',
    data: {
      scope: 'university',
      reply: 'فترة السحب والإضافة مع استرداد رسوم للفصل الأول 1261 هي من السبت 05/09/2026 إلى الجمعة 11/09/2026، والانسحاب من مقرر يكون قبل النهائي بأسبوع بموافقة مدير الفرع ويُسجل للطالب تقدير منسحب.',
      sources: [
        { url: 'https://portal.qou.edu/calendarProposed.do', title: 'التقويم الأكاديمي' },
        { url: 'https://www.qou.edu/ar/admission_Reg/droped.jsp', title: 'تعليمات السحب والإضافة' }
      ]
    }
  });
  assert.equal(calendarComplete.verdictStatus, 'complete');
  assert.equal(calendarComplete.verdictLabel, VERDICT_TIERS.complete);
  assert.equal(calendarComplete.passed, true);

  const branchNoPhone = evaluateResponseQuality({
    ok: true,
    status: 200,
    question: 'أعطني رقم هاتف وعنوان فرع جنين',
    data: {
      scope: 'university',
      reply: 'فرع جنين تابع لجامعة القدس المفتوحة وصفحته الرسمية على موقع الجامعة هي https://www.qou.edu/ar/branchIndex.do?center=01700&pSecId=2، ولم يظهر رقم الهاتف في المقتطف.',
      sources: [{ url: 'https://www.qou.edu/ar/branchIndex.do?center=01700&pSecId=2', title: 'فرع جنين' }]
    }
  });
  assert.equal(branchNoPhone.verdictStatus, 'partial');
  assert.equal(branchNoPhone.verdictLabel, VERDICT_TIERS.partial);

  const branchComplete = evaluateResponseQuality({
    ok: true,
    status: 200,
    question: 'أعطني رقم هاتف وعنوان فرع جنين',
    data: {
      scope: 'university',
      reply: 'بيانات فرع جنين الرسمية: الهاتف 04-2436060 و 04-2503351، الفاكس 04-2505010، والبريد jenin@qou.edu.',
      sources: [{ url: 'https://www.qou.edu/ar/contactUs/index.jsp', title: 'اتصل بنا' }]
    }
  });
  assert.equal(branchComplete.verdictStatus, 'complete');
  assert.equal(branchComplete.verdictLabel, VERDICT_TIERS.complete);

  const branchWithExtraDisclaimer = evaluateResponseQuality({
    ok: true,
    status: 200,
    question: 'أعطني رابط الاتصال الرسمي وأرقام الهواتف المنشورة لفرع الخليل وحده في جامعة القدس المفتوحة',
    data: {
      scope: 'university',
      reply: 'الهاتف الرسمي لفرع الخليل: 02-2221590، الفاكس: 02-2221591، والصفحة: https://www.qou.edu/ar/branchIndex.do?center=01500&pSecId=14. ولم يظهر في المصادر المرفقة رقم هاتف آخر خاص بفرع الخليل غير الرقم المذكور أعلاه.',
      sources: [{ url: 'https://www.qou.edu/ar/branchIndex.do?center=01500&pSecId=14', title: 'فرع الخليل' }]
    }
  });
  assert.equal(branchWithExtraDisclaimer.verdictStatus, 'complete');

  const summary = summarizeSuiteReport('quality', [calendarComplete, branchNoPhone, calendarMissingDates]);
  assert.equal(summary.verdictCounts.complete, 1);
  assert.equal(summary.verdictCounts.partial, 1);
  assert.equal(summary.verdictCounts.wrong, 1);
  assert.equal(summary.passedCases, 1);
});
