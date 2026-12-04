import test from 'node:test';
import assert from 'node:assert/strict';
import {
  asksCourseMaterials,
  classifyRequestIntent,
  cleanYoutubeMediaQuery,
  extractDoctorSearchName,
  extractSearchEntity,
  filterRelevantYoutubeVideos,
  findZamaylCourse,
  getQouLeadershipAnswer,
  isExplicitSocialPlatformSearch,
  isOtherUniversityQuestion,
  isUniversityQuestion,
  removeUngroundedLinks,
  requestedZamaylFileTypes,
  requiresVerifiedWebEvidence,
  resolveContextualSearchQuery,
  suggestZamaylCourses
} from '../oracle/functions/university-assistant.mjs';
import {
  cleanGoogleRedirectUrl,
  extractPromptUrls,
  isImageRequestQuery,
  isPdfRequestQuery,
  isUrlSummaryQuery
} from '../oracle/functions/lib/agent-tools.mjs';
import { buildAssistantUiBundle } from '../oracle/functions/lib/rich-html.mjs';

test('university names outside QOU route to general web research', () => {
  for (const query of ['شو اسم مدير جامعة الخليل', 'مين مؤسس جامعة الخضوري', 'مين مؤسس جامعة الخلبل']) {
    assert.equal(isOtherUniversityQuestion(query), true, query);
    assert.equal(classifyRequestIntent(query).intent, 'general_web', query);
    assert.equal(isUniversityQuestion(query), false, query);
    assert.equal(requiresVerifiedWebEvidence(query), true, query);
  }
});

test('QOU faculty questions and university questions keep the university route', () => {
  assert.equal(classifyRequestIntent('تعرف دكتور حمزة مجاهد').intent, 'faculty_inquiry');
  assert.equal(isUniversityQuestion('شو تخصصات جامعة القدس المفتوحة؟'), true);
  assert.equal(classifyRequestIntent('ما آخر أخبار الجامعة؟').intent, 'university_news');
  assert.match(getQouLeadershipAnswer('مين رئيس جامعة القدس المفتوحة')?.reply || '', /إبراهيم الشاعر/);
  assert.equal(getQouLeadershipAnswer('شو اسم مدير جامعة الخليل'), null);
});

test('course material matching does not trigger on ordinary writing or general questions', () => {
  for (const query of ['اكتب لي فقرة عن القدس', 'عندي أسئلة عن الجامعة', 'أسئلة المقابلة الوظيفية']) {
    assert.equal(asksCourseMaterials(query), false, query);
    assert.notEqual(classifyRequestIntent(query).intent, 'course_material_exam', query);
  }
  assert.equal(asksCourseMaterials('أعطيني كتاب تاريخ القدس'), true);
  assert.equal(classifyRequestIntent('أعطيني كتاب تاريخ القدس').intent, 'course_material_exam');
});

test('multi-file requests select every requested Zamayl category', () => {
  assert.deepEqual(requestedZamaylFileTypes('كتاب وملخص نصفي وأسئلة سنوات سابقة'), [4, 0, 2]);
  assert.deepEqual(requestedZamaylFileTypes('ملخص نهائي وامتحانات نهائية سابقة'), [1, 3]);
});

test('exact course lookup resolves known course names and numbers', () => {
  const courses = [
    { courseNo: 101, courseName: 'تعلم كيف تتعلم' },
    { courseNo: 1485, courseName: 'ضبط أنظمة المعلومات وأمنها' }
  ];
  assert.equal(findZamaylCourse('كتاب تعلم كيف تتعلم', courses)?.courseNo, 101);
  assert.equal(findZamaylCourse('1485', courses)?.courseNo, 1485);
  assert.equal(findZamaylCourse('تاريخ فلسطين', courses), null);
  assert.deepEqual(suggestZamaylCourses('كتاب تعلم كيف اتعلم', courses).map(course => course.courseNo), [101]);
});

test('YouTube media search drops results that only share a generic word with the request', () => {
  const results = filterRelevantYoutubeVideos([
    { url: 'https://www.youtube.com/watch?v=Abcdef12345', title: 'انا مش عامل فيها مولانا', content: 'كوميديا ومقاطع متنوعة' },
    { url: 'https://www.youtube.com/watch?v=Zyxwvu98765', title: 'تتر مسلسل مولانا - شارة البداية', content: 'الأغنية الرسمية لمسلسل مولانا' }
  ], 'اعطيني اغنية مسلسل مولانا من يوتيوب');
  assert.deepEqual(results.map(result => result.url), ['https://www.youtube.com/watch?v=Zyxwvu98765']);
});

test('global news, Q31 university media post, Q21-Q26 faculty names, and link/entity cleanup regressions', () => {
  const q6 = 'ما آخر خبر عالمي مهم اليوم؟ اذكر تاريخ الخبر ورابطه.';
  assert.equal(isUniversityQuestion(q6), false);
  assert.equal(classifyRequestIntent(q6).intent, 'general_web');

  const q31 = 'ابحث عن منشور جامعي مرفق بصورة أو PDF، واعرض المرفق كرابط أو معاينة، لا كادعاء نصي فقط.';
  assert.equal(classifyRequestIntent(q31).intent, 'university_news');

  assert.equal(extractDoctorSearchName('تعرّف على الدكتور حمزة مجاهد في جامعة القدس المفتوحة، وأرفق سيرته الرسمية وصورته إذا ظهرتا.'), 'حمزة مجاهد');
  assert.equal(extractDoctorSearchName('تعرّف على الأستاذ عيسى خليل محمود المصري، واعرض بيانات سيرته ومؤهلاته وصورته من البوابة الإدارية.'), 'عيسى خليل محمود المصري');
  assert.equal(extractDoctorSearchName('تعرّف على وليد محمد علي الذويب. هل وجدت سيرته الرسمية؟ لا تخلطه بشخص آخر.'), 'وليد محمد علي الذويب');
  assert.equal(extractDoctorSearchName('ابحث عن السيرة الذاتية الرسمية للأستاذ وليد محمد علي الذويب. أعطني رابطها، واستخرج المعلومات الظاهرة'), 'وليد محمد علي الذويب');
  assert.equal(extractDoctorSearchName('أقصد أستاذ جامعة القدس المفتوحة'), null);
  assert.equal(extractDoctorSearchName('تعرّف على ماجد أبو ريان، وافصل بين بيانات السيرة الرسمية وما تذكره الأخبار.'), 'ماجد أحمد عبد الله أبو ريان');
  assert.equal(extractDoctorSearchName('ابحث عن الدكتور عيسى محمود عبد الله أسعد في الجامعة https://adminportal.qou.edu/employeeCvPage.qou?userId=iasad'), 'عيسى محمود عبد الله اسعد');
  assert.equal(extractDoctorSearchName('تعرّف على عودة جميل عودة الفليت. ابحث عن الاسم في البوابة الإدارية، ولا تخترع سيرة إذا لم تجد تطابقًا.'), 'عودة جميل عودة الفليت');
  assert.equal(extractDoctorSearchName('ماذا تعرف عن رئيس أو مدير فرع جامعة القدس المفتوحة في أريحا حاليًا؟'), null);
  assert.equal(extractDoctorSearchName('معدلي في التوجيهي 70، شو التخصصات اللي ممكن تناسبني في جامعة القدس المفتوحة؟'), null);
  assert.equal(isUniversityQuestion('كيف أقدّم طلب التحاق جديد؟'), true);
  assert.equal(
    isUniversityQuestion('وشو الوثائق؟', [
      { role: 'user', content: 'كيف اقدم طلب التحاق جديد بجامعه القدس المفتوحه' }
    ]),
    true
  );
  assert.equal(
    classifyRequestIntent('أقصد أستاذ جامعة القدس المفتوحة', [
      { role: 'user', content: 'مين عيسى المصري؟' }
    ]).entities.facultyName,
    'عيسى المصري'
  );
  assert.equal(cleanYoutubeMediaQuery('أبحث عن أغنية Golden Brown، أريد النسخة الموسيقية فقط من يوتيوب.'), 'Golden Brown instrumental');
  assert.equal(extractDoctorSearchName('أعطيني السيرة الرسمية للدكتور د. محمد في جامعة القدس المفتوحة'), 'محمد');
  assert.equal(extractDoctorSearchName('أعطيني السيرة الرسمية للدكتور محمد في جامعة القدس المفتوحة'), 'محمد');
  assert.equal(cleanYoutubeMediaQuery('أعطني رابط فيديو يوتيوب مباشراً لأغنية مسلسل «مولانا»، لا صفحة نتائج البحث'), 'أغنية مسلسل مولانا');

  assert.equal(extractSearchEntity('كتبت «جامعة الخضوري»؛ هل تفهم أنني أقصد جامعة فلسطين التقنية – خضوري؟ ابحث عنها.'), 'جامعة فلسطين التقنية خضوري');
  assert.equal(extractSearchEntity('أعطني صورةً واضحةً ومباشرةً لقبة الصخرة، مع رابط مصدرها الأصلي.'), 'قبة الصخرة');
  assert.equal(extractSearchEntity('اعرض لي صورة قبة الصخرة في القدس مع رابط مصدرها.'), 'قبة الصخرة في القدس');
  assert.equal(removeUngroundedLinks('![مسجد قبة الصخرة](https://evil.example/a.jpg)', []), '');
});

test('agent tools extract safe URLs, detect image/PDF intents, unwrap Google links, and build AI overview bundles', () => {
  const urls = extractPromptUrls('لخص https://ar.wikipedia.org/wiki/AI، وتجاهل http://127.0.0.1:8888/admin');
  assert.deepEqual(urls, ['https://ar.wikipedia.org/wiki/AI']);
  assert.equal(isUrlSummaryQuery('لخص https://ar.wikipedia.org/wiki/AI', urls), true);
  assert.equal(isImageRequestQuery('اعطيني صورة تفاحة'), true);
  assert.equal(isPdfRequestQuery('ملف PDF عن الذكاء الاصطناعي'), true);
  assert.equal(
    cleanGoogleRedirectUrl('https://www.google.com/url?q=https%3A%2F%2Fkibs.edu.kw%2Fai.pdf&sa=U'),
    'https://kibs.edu.kw/ai.pdf'
  );
  assert.equal(isExplicitSocialPlatformSearch('اعطيني فيديو تيك توك عن التسجيل في جامعة القدس المفتوحة'), true);
  assert.equal(isExplicitSocialPlatformSearch('ما آخر أخبار جامعة القدس المفتوحة على فيسبوك'), false);

  const multiTurn = resolveContextualSearchQuery('أقصد الرابط المباشر للفيديو، مش رابط البحث', [
    { role: 'user', content: 'أعطني النسخة الموسيقية لـ Golden Brown بدون غناء' },
    { role: 'assistant', content: 'نتائج متعددة' },
    { role: 'user', content: 'لا، بدي من يوتيوب، مش مواقع ثانية' },
    { role: 'assistant', content: 'صفحة نتائج' }
  ]);
  assert.match(multiTurn, /Golden Brown/);
  assert.match(multiTurn, /يوتيوب/);

  const longReply = 'الخلاصة المباشرة:\nسطر ١\n\nوظائف البوابة الأكاديمية:\n• تسجيل المقررات\n• متابعة العلامات\n• الجدول الدراسي\n• الطلبات الأكاديمية';
  const fullBundle = buildAssistantUiBundle({
    query: 'ما الفرق بين البوابة الأكاديمية والإدارية؟',
    rawReply: longReply,
    sources: [{ url: 'https://portal.qou.edu/', title: 'البوابة الأكاديمية', content: 'البوابة' }]
  });
  assert.equal(fullBundle.aiOverview, longReply);

  const bundle = buildAssistantUiBundle({
    query: 'ما هي آخر أخبار جامعة القدس المفتوحة؟',
    rawReply: '## عنوان\n**خبر مؤكد** من الصفحة الرسمية.',
    sources: [{ url: 'https://qou.edu/news/1', title: 'خبر رسمي', content: 'نص الخبر' }],
    newsGroups: [{ key: 'facebook', items: [{ url: 'https://www.facebook.com/QouChannel/posts/1', title: 'منشور', media: [{ url: 'https://example.com/p.jpg' }] }] }],
    model: 'deepseek-ai/DeepSeek-V4.1-Flash',
    thinkingMs: 1450
  });
  assert.ok(bundle.aiOverview.length > 0);
  assert.equal(/####|\*\*/.test(bundle.reply), false);
  assert.equal(bundle.model, 'deepseek-ai/DeepSeek-V4.1-Flash');
  assert.equal(bundle.thinkingMs, 1450);
});

test('short Arabic faculty titles require standalone word boundaries and do not hijack course material requests', () => {
  const courseRegressionPrompts = [
    'بدي ملخص لمساق مبادئ المحاسبة (1) في جامعة القدس المفتوحة مع رابط التحميل إن وجد.',
    'أريد ملخصاً لمقرر تعلم كيف تتعلم مع رابط التحميل المتاح في جامعة القدس المفتوحة كما ورد.',
    'أريد ملفات لمساق مبادئ الإدارة في جامعة القدس المفتوحة كالمعتاد.',
    'ابحث عن تلخيص لمقرر النحو العربي في جامعة القدس المفتوحة عند المبتدأ.',
    'ما أدوات مساق الشبكات في جامعة القدس المفتوحة؟',
    'بدي ملفات مساق الشبكات في جامعة القدس المفتوحة'
  ];

  for (const prompt of courseRegressionPrompts) {
    assert.equal(extractDoctorSearchName(prompt), null, `Unexpected doctor extraction for course prompt: ${prompt}`);
    assert.equal(classifyRequestIntent(prompt).intent, 'course_material_exam', `Unexpected route for course prompt: ${prompt}`);
  }

  const facultyCases = [
    ['د. حمزة مجاهد', 'حمزة مجاهد'],
    ['أعطني السيرة الذاتية الرسمية والبيانات المنشورة لـ د. حمزة مجاهد في جامعة القدس المفتوحة.', 'حمزة مجاهد'],
    ['أريد السيرة الذاتية الرسمية ومعلومات د. حمزة مجاهد في جامعة القدس المفتوحة.', 'حمزة مجاهد'],
    ['أ.د. وليد ذويب', 'وليد محمد علي الذويب'],
    ['أعطيني معلومات عن أ. عيسى المصري في جامعة القدس المفتوحة', 'عيسى خليل محمود المصري'],
    ['أريد معلومات عن د. أديب محمد في جامعة القدس المفتوحة', 'أديب محمد']
  ];

  for (const [prompt, expectedName] of facultyCases) {
    assert.equal(extractDoctorSearchName(prompt), expectedName, `Unexpected doctor extraction for faculty prompt: ${prompt}`);
    assert.equal(classifyRequestIntent(prompt).intent, 'faculty_inquiry', `Unexpected route for faculty prompt: ${prompt}`);
  }
});
