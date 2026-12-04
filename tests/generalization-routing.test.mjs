import test from 'node:test';
import assert from 'node:assert/strict';
import {
  asksCourseMaterials,
  classifyRequestIntent,
  detectExplicitSocialPlatform,
  isAdministrativeOrAcademicPolicyQuery,
  isConceptualKnowledgeQuery,
  isExplicitSocialPlatformSearch,
  isOtherUniversityQuestion,
  isUniversityQuestion,
  resolveContextualSearchQuery,
  searchZamayl,
  selectOfficialKnowledgePages,
  wantsIndependentExternalSources
} from '../oracle/functions/university-assistant.mjs';
import { buildAssistantUiBundle } from '../oracle/functions/lib/rich-html.mjs';
import { createTelemetryTracker, extractModelUsage } from '../oracle/functions/lib/portal.mjs';
import { decodeCloudflareEmails, matchQouBranchesInQuery, stripQouReaderChrome } from '../oracle/functions/lib/qou-directory.mjs';

test('branch disambiguation: QOU branches stay QOU while named external universities route out', () => {
  assert.equal(isOtherUniversityQuestion('فرع بيت لحم في جامعة القدس المفتوحة'), false);
  assert.equal(isOtherUniversityQuestion('أين يقع مبنى فرع نابلس وما رقم هاتفه؟'), false);
  assert.equal(isUniversityQuestion('ما رقم هاتف فرع طولكرم وعنوانه؟'), true);

  assert.equal(isOtherUniversityQuestion('ما شروط القبول في جامعة بيت لحم؟'), true);
  assert.equal(isOtherUniversityQuestion('ما عنوان جامعة النجاح الوطنية في نابلس؟'), true);
  assert.equal(isOtherUniversityQuestion('ترتيب جامعة الخليل لعام 2026'), true);
  assert.equal(isUniversityQuestion('ما شروط القبول في جامعة بيرزيت؟'), false);
});

test('branch-swap follow-ups strip superseded branch city instead of concatenating both', () => {
  const prior = [
    { role: 'user', content: 'أعطني هاتف فرع نابلس وعنوانه' },
    { role: 'assistant', content: 'هذا فرع نابلس في جامعة القدس المفتوحة...' }
  ];
  const resolved = resolveContextualSearchQuery('أقصد عن فرع رام الله والبيرة بدل نابلس', prior);
  assert.match(resolved, /رام الله/);
  assert.doesNotMatch(resolved, /نابلس/);
  assert.deepEqual(matchQouBranchesInQuery(resolved).map(b => b.key), ['ramallah']);

  const prior2 = [{ role: 'user', content: 'ما عنوان فرع جنين؟' }];
  const resolved2 = resolveContextualSearchQuery('لـ الخليل بدل جنين', prior2);
  assert.deepEqual(matchQouBranchesInQuery(resolved2).map(b => b.key), ['hebron']);
  assert.doesNotMatch(resolved2, /جنين/);
});

test('social platform follow-ups take precedence and never leak prior platform tokens', () => {
  const prior = [
    { role: 'user', content: 'ابحث لي عن فيديو جامعة القدس المفتوحة في X تويتر' },
    { role: 'assistant', content: 'لم أجد مقطعًا على X' }
  ];
  const resolved = resolveContextualSearchQuery('ونفس الموضوع على تيك توك', prior);
  assert.equal(detectExplicitSocialPlatform('ونفس الموضوع على تيك توك'), 'tiktok');
  assert.doesNotMatch(resolved, /تويتر|\bX\b/i);
  assert.equal(isExplicitSocialPlatformSearch('ونفس الموضوع على تيك توك'), true);
  assert.equal(isUniversityQuestion('ونفس الموضوع على تيك توك', prior), false);
});

test('administrative & academic policy queries stay separated from Zamayl course suggestions', async () => {
  const policyPrompts = [
    'متى يبدأ السحب والإضافة للفصل الصيفي؟',
    'كيف أستخرج كشف علامات رسمي أو إثبات قيد؟',
    'ما صحة إشاعة إلغاء جميع الامتحانات النصفية؟',
    'أعطني خطة تخصص نظم المعلومات الحاسوبية وبطاقة الإرشاد'
  ];
  for (const prompt of policyPrompts) {
    assert.equal(isAdministrativeOrAcademicPolicyQuery(prompt), true, prompt);
    assert.equal(asksCourseMaterials(prompt), false, prompt);
    const intent = classifyRequestIntent(prompt);
    assert.notEqual(intent.intent, 'course_material_exam', prompt);
    const zamaylHits = await searchZamayl(prompt);
    assert.deepEqual(zamaylHits, [], `Zamayl must stay silent on policy prompt: ${prompt}`);
  }
  const pages = selectOfficialKnowledgePages('أعطني خطة تخصص نظم المعلومات الحاسوبية وبطاقة الإرشاد والدليل');
  assert.ok(pages.some(p => p.url.includes('cardsAndPlans')));
});

test('rich-html classifies .docx / .xlsx / Word titles cleanly as DOCX/XLSX rather than PDF', () => {
  const bundle = buildAssistantUiBundle({
    query: 'ملخص مهارات الحاسوب',
    rawReply: 'تم إرفاق الملفات المتاحة أدناه.',
    sources: [{
      url: 'https://www.zamayl.com/courses/?id=102',
      title: 'مقرر الحاسوب',
      sourceType: 'منصة زمايل الجامعية',
      content: 'ملخص الحاسوب المرفق بصيغة Word',
      media: [
        { kind: 'ملف Word', title: 'ملخصات الحاسوب microsoft word', url: 'https://www.zamayl.com/uploads/cs102-summary.docx' },
        { kind: 'كتاب جامعي', title: 'كتاب المقرر الرسمي PDF', url: 'https://www.zamayl.com/uploads/cs102-book.pdf' }
      ]
    }]
  });
  const docxFile = bundle.files.find(f => f.url.endsWith('.docx'));
  const pdfFile = bundle.files.find(f => f.url.endsWith('.pdf'));
  assert.equal(docxFile?.type, 'DOCX');
  assert.equal(docxFile?.isPdf, false);
  assert.equal(pdfFile?.type, 'PDF');
  assert.equal(pdfFile?.isPdf, true);
});

test('conceptual knowledge queries skip QOU/live web hijack while live questions keep search evidence required', () => {
  assert.equal(isConceptualKnowledgeQuery('اشرح قانون أوم والعلاقة بين الجهد وشدة التيار بدون استخدام روابط خارجية'), true);
  assert.equal(isConceptualKnowledgeQuery('قارن لي بين REST و GraphQL باختصار بدون استخدام روابط خارجية'), true);
  assert.equal(isConceptualKnowledgeQuery('ما الفرق بين REST و GraphQL في تصميم واجهات البرمجة؟'), true);
  assert.equal(isUniversityQuestion('ما الفرق بين REST و GraphQL؟'), false);
  assert.equal(asksCourseMaterials('أرسل لي ملفات مادة تعلم كيف تتعلم'), true);
  assert.equal(isConceptualKnowledgeQuery('آخر أخبار جامعة القدس المفتوحة اليوم 2026'), false);
  assert.equal(wantsIndependentExternalSources('أعطني مصدرين صحفيين مستقلين غير تابعين للجامعة حول ترتيبها'), true);
  assert.equal(wantsIndependentExternalSources('اعطيني معلومات من موقع الجامعة الرسمي فقط'), false);
});

test('qou-directory Cloudflare email decoder, chrome stripper & portal telemetry tracker compute accurate counts', () => {
  // CF email encoding key=0x25: 'a'@ -> simple test with verified hex '25444340' etc.
  const encoded = '/cdn-cgi/l/email-protection#4f272a2d3d20210f3e203a612a2b3a';
  assert.equal(decodeCloudflareEmails(`Email: ${encoded}`), 'Email: hebron@qou.edu');

  const sampleMd = 'Markdown Content:\nالقائمة\n* [عن الجامعة](https://www.qou.edu/)\n* [إدارة الجامعة](https://www.qou.edu/m)\n'
    + '* [البحث](https://www.qou.edu/s)\n* [دوائر](https://www.qou.edu/d)\n\nفرع رام الله والبيرة\nتأسس فرع رام الله والبيرة لخدمة المحافظة والتخصصات المطروحة متعددة وتشمل البكالوريوس والدبلوم.\nجميع حقوق النشر محفوظة لجامعة القدس المفتوحة';
  const cleaned = stripQouReaderChrome(sampleMd, { isMarkdown: true });
  assert.match(cleaned, /^فرع رام الله والبيرة/);
  assert.doesNotMatch(cleaned, /عن الجامعة/);

  const tracker = createTelemetryTracker();
  const u1 = extractModelUsage({ prompt_tokens: 1200, completion_tokens: 350, reasoning_tokens: 150, total_tokens: 1550 });
  tracker.recordLlm({ llmCalls: 1, model: 'deepseek-ai/DeepSeek-V4.1-Flash', usage: u1 });
  tracker.recordSearch(4);
  const snap = tracker.snapshot();
  assert.equal(snap.llmCalls, 1);
  assert.equal(snap.searchCalls, 4);
  assert.equal(snap.inputTokens, 1200);
  assert.equal(snap.outputTokens, 350);
  assert.equal(snap.reasoningTokens, 150);
  assert.equal(snap.totalTokens, 1550);
  assert.deepEqual(snap.models, ['deepseek-ai/DeepSeek-V4.1-Flash']);
});
