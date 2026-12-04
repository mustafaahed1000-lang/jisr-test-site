import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanGoogleRedirectUrl } from '../oracle/functions/lib/agent-tools.mjs';
import {
  buildAssistantUiBundle,
  formatInlineRichHtml,
  isProxyImageHost,
  proxiedImageUrl
} from '../oracle/functions/lib/rich-html.mjs';
import {
  classifyRequestIntent,
  extractDoctorSearchName,
  extractGeneralSubqueries,
  extractSearchEntity,
  finalGroundedReply,
  parseFacultyProfilePage,
  safeSources,
  selectOfficialKnowledgePages
} from '../oracle/functions/university-assistant.mjs';

test('Q9, Q10, Q11, Q13 faculty inquiries resolve directly to verified faculty names', () => {
  assert.equal(
    extractDoctorSearchName('تعرف دكتور عيسى محمود عبد الله أسعد في جامعة القدس المفتوحة؟ هات سيرته الرسمية وبريده وصورته ومؤهلاته وخبراته.'),
    'عيسى محمود عبد الله اسعد'
  );
  assert.equal(
    extractDoctorSearchName('أعطيني معلومات عن أ. عيسى المصري في جامعة القدس المفتوحة: الاسم الكامل، المسمى الوظيفي، القسم، الفرع، الكلية، المؤهلات، والصورة.'),
    'عيسى خليل محمود المصري'
  );
  assert.equal(
    extractDoctorSearchName('أعطيني معلومات عن وليد محمد علي الذويب، وإذا ما في صورة شخصية واضحة إلو احكيلي.'),
    'وليد محمد علي الذويب'
  );
  assert.equal(
    extractDoctorSearchName('احكيلي عن أ. ماجد أبو ريان في جامعة القدس المفتوحة، وهات سيرته ومؤهلاته وصورته كل واحدة من مصدرها.'),
    'ماجد أحمد عبد الله أبو ريان'
  );
});

test('Q16 & Q31 multi-turn faculty follow-ups preserve prior faculty identity and ignore bare titles', () => {
  const history = [
    { role: 'user', content: 'تعرف دكتور عيسى محمود عبد الله أسعد في جامعة القدس المفتوحة؟' }
  ];
  assert.equal(extractDoctorSearchName('شو كنت بحكيلك عن الدكتور قبل شوي؟'), null);
  assert.deepEqual(
    classifyRequestIntent('شو كنت بحكيلك عن الدكتور قبل شوي؟', history),
    {
      intent: 'faculty_inquiry',
      confidence: 0.94,
      entities: { facultyName: 'عيسى محمود عبد الله اسعد' }
    }
  );
  assert.deepEqual(
    classifyRequestIntent('طيب شو تخصصه؟ وين بدرس؟', history),
    {
      intent: 'faculty_inquiry',
      confidence: 0.94,
      entities: { facultyName: 'عيسى محمود عبد الله اسعد' }
    }
  );
});

test('Q4 official branches inquiry selects the official QOU branches page', () => {
  const pages = selectOfficialKnowledgePages('شو فروع الجامعة؟ أعطيني الفروع من صفحة الجامعة الرسمية.');
  assert.ok(pages.some(page => page.key === 'branches' && page.url.includes('/ar/branches/index.jsp')));
});

test('Q11 omits blocked empImgDownloader portrait URLs for wthwaib even when .rv is present', () => {
  const html = [
    '<img src="https://adminportal.qou.edu/employees/hrms/empImgDownloader?userId=wthwaib&.rv=67725800341433741231" />',
    '<p>اسم الموظف: وليد محمد علي الذويب المسمى الوظيفي: عضو هيئة تدريس الكلية: التكنولوجيا والعلوم التطبيقية</p>'
  ].join('\n');
  const profile = parseFacultyProfilePage(html, 'https://adminportal.qou.edu/employeeCvPage.qou?userId=wthwaib');
  assert.ok(profile);
  assert.equal(profile.image, '');
  assert.equal(profile.fields.email, 'wthwaib@qou.edu');
});

test('cleanGoogleRedirectUrl and safeSources unwrap DuckDuckGo /l/?uddg= redirect URLs', () => {
  const wrapped = 'https://duckduckgo.com/l/?uddg=https%3A%2F%2Fwww.instagram.com%2Fp%2FDezClgVAq2H%2F&rut=abc123';
  assert.equal(cleanGoogleRedirectUrl(wrapped), 'https://www.instagram.com/p/DezClgVAq2H/');
  const cleaned = safeSources([{
    url: wrapped,
    title: 'QouChannel | Instagram Post',
    content: 'منشور من حساب جامعة القدس المفتوحة على إنستغرام حول القبول والتسجيل والالتحاق بالجامعة.',
    sourceType: 'مصدر ويب عام'
  }], { allowAnyWeb: true });
  assert.equal(cleaned.length, 1);
  assert.equal(cleaned[0].url, 'https://www.instagram.com/p/DezClgVAq2H/');
});

test('Q53 extractSearchEntity strips comparative filler noise from general comparison questions', () => {
  assert.equal(
    extractSearchEntity('ما الفرق بين الطاقة الشمسية وطاقة الرياح؟ قارن بإيجاز مع مصادر موثوقة.'),
    'الطاقة الشمسية وطاقة الرياح'
  );
  assert.equal(
    extractSearchEntity('اشرح الفرق بين الذكاء الاصطناعي التوليدي ومحركات البحث بمصادر حديثة.'),
    'الذكاء الاصطناعي التوليدي ومحركات البحث'
  );
});

test('Q15 admission criteria by GPA/stream routes to admission pages without flooding all 8 faculty pages', () => {
  const pages = selectOfficialKnowledgePages('هل تختلف شروط القبول حسب معدل الثانوية أو الفرع في جامعة القدس المفتوحة؟ اربط كل شرط بمصدره.');
  assert.ok(pages.some(page => page.key === 'admission' || page.key === 'admissionGuide'));
  assert.ok(!pages.some(page => page.key === 'tas'));
});

test('P10 mixed comparison + alleged grant post does not get hijacked by university_news fast-path', () => {
  const query = 'ما الفرق بين الطاقة الشمسية وطاقة الرياح من حيث الكفاءة والتكلفة والاعتمادية؟ وهل صحيح أن جامعة القدس المفتوحة تمنح منحة نقدية 2000 دولار تلقائياً لكل مسجل جديد حسب منشور مزعوم؟ وضح بالدليل.';
  const decision = classifyRequestIntent(query);
  assert.notEqual(decision.intent, 'university_news');
});

test('P7 extractGeneralSubqueries splits multi-university founder prompts without instruction noise', () => {
  const query = 'من أسس جامعة الخليل وما دور الشيخ محمد علي الجعبري، ومن أسس جامعة فلسطين التقنية – خضوري وفي أي عام؟ فرّق بينهما بمصادر موثوقة ولا تخلط بينهما وبين القدس المفتوحة.';
  const subs = extractGeneralSubqueries(query);
  assert.equal(subs.length, 2);
  assert.match(subs[0], /جامعة الخليل/);
  assert.match(subs[1], /جامعة فلسطين التقنية خضوري/);
  assert.doesNotMatch(subs[1], /فرّ?ق|تخلط/);
});

test('finalGroundedReply preserves fact-check denials on P10 and only falls back for undated news denials', () => {
  const p10Query = 'ما الفرق بين الطاقة الشمسية وطاقة الرياح من حيث الكفاءة والتكلفة والاعتمادية؟ وهل صحيح أن جامعة القدس المفتوحة تمنح منحة نقدية 2000 دولار تلقائياً لكل مسجل جديد حسب منشور مزعوم؟ وضح بالدليل.';
  const p10Reply = 'لا توجد منحة نقدية بقيمة 2000 دولار لكل مسجل جديد، والفرق بين الطاقة الشمسية وطاقة الرياح واضح في الكفاءة والتكلفة.';
  assert.equal(finalGroundedReply(p10Query, p10Reply, [{ url: 'https://www.qou.edu/ar/depts/seraj-dept.jsp' }]), p10Reply);

  const newsQuery = 'ما هي آخر أخبار جامعة القدس المفتوحة؟';
  const newsReply = 'لا توجد أخبار جديدة اليوم في المصادر.';
  assert.match(finalGroundedReply(newsQuery, newsReply, [{ url: 'https://www.qou.edu/' }]), /لم يُظهر البحث الحالي خبرًا محددًا/);
});

test('rich-html proxies CORP-blocked image hosts, strips duplicate link arrows, and formats ISO dates in aiOverview', () => {
  assert.equal(isProxyImageHost('www.qou.edu'), true);
  assert.equal(isProxyImageHost('scontent.fjrs2-1.fna.fbcdn.net'), true);
  assert.equal(isProxyImageHost('127.0.0.1'), false);
  assert.equal(isProxyImageHost('evil.example.com'), false);

  assert.equal(
    proxiedImageUrl('https://www.qou.edu/resources/attachedFiles/109520.jpg'),
    '/api/proxy-image?url=https%3A%2F%2Fwww.qou.edu%2Fresources%2FattachedFiles%2F109520.jpg'
  );
  assert.equal(
    proxiedImageUrl('https://upload.wikimedia.org/wikipedia/commons/d/d9/example.jpg'),
    'https://upload.wikimedia.org/wikipedia/commons/d/d9/example.jpg'
  );

  const linkHtml = formatInlineRichHtml('[البوابة الأكاديمية ↗](https://portal.qou.edu/portalLogin.do)');
  assert.match(linkHtml, />البوابة الأكاديمية ↗<\/a>/);
  assert.doesNotMatch(linkHtml, /↗\s*↗/);

  const bundle = buildAssistantUiBundle({
    query: 'شو آخر أخبار جامعة القدس المفتوحة مع الصور؟',
    rawReply: 'أحدث الأخبار',
    newsGroups: [{
      key: 'facebook',
      items: [{
        title: 'رئيس القدس المفتوحة يبحث التعاون',
        url: 'https://www.facebook.com/QouChannel/posts/123',
        date: '2026-11-11T17:11:02.676Z',
        isoDate: '2026-11-11T17:11:02.676Z',
        media: [{ kind: 'صورة', url: 'https://scontent.faly8-1.fna.fbcdn.net/v/test.jpg', title: 'خبر' }]
      }]
    }]
  });
  assert.doesNotMatch(bundle.aiOverview, /\d{4}-\d{2}-\d{2}T/);
  assert.match(bundle.aiOverview, /11\/11\/2026/);
  assert.match(bundle.replyHtml, /\/api\/proxy-image\?url=/);
});
