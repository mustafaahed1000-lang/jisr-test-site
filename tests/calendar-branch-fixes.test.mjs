import test from 'node:test';
import assert from 'node:assert/strict';

import {
  fetchQouBranchEvidence,
  fetchQouOfficialDocuments,
  matchQouBranchesInQuery,
  readOfficialBranchesData,
  readOfficialCalendarData,
  stripNegatedQouBranchClauses
} from '../oracle/functions/lib/qou-directory.mjs';
import {
  filterRelevantSearchSources,
  resolveContextualSearchQuery,
  supplementOfficialQouSources
} from '../oracle/functions/university-assistant.mjs';

test('branch negation matcher ignores excluded branches across phrasings while matching multiple target branches', () => {
  const negated1 = 'أعطني رقم هاتف وعنوان فرع جنين مش مركز رام الله';
  assert.deepEqual(matchQouBranchesInQuery(negated1).map(b => b.key), ['jenin']);
  assert.doesNotMatch(stripNegatedQouBranchClauses(negated1), /رام\s*الله/);

  const negated2 = 'أريد التواصل مع فرع طولكرم بدون فرع الخليل ولا بيت لحم';
  assert.deepEqual(matchQouBranchesInQuery(negated2).map(b => b.key), ['tulkarm']);

  const multi = 'ما أرقام هواتف وعناوين فروع طوباس وبيت لحم؟';
  assert.deepEqual(matchQouBranchesInQuery(multi).map(b => b.key), ['tubas', 'bethlehem']);
});

test('fetchQouBranchEvidence extracts contactUs block and late branchIndex contact sections from live fixtures', async () => {
  const longPreamble = 'محتوى تعريفي وتخصصات الفرع الأكاديمية '.repeat(90); // > 2800 chars before contact section
  const contactDirectoryFixture = `
العمادات
عمادة القبول والتسجيل
هاتف: 02-2964571

فروع الجامعة
فرع جنين:
هاتف: 04-2436060 , 04-2503351
الفاكس: 04-2505010
البريد الإلكتروني: jenin@qou.edu

فرع طولكرم:
هاتف: 09-2672051
الفاكس: 09-2672052
البريد الإلكتروني: tulkarm@qou.edu

فرع طوباس:
هاتف: 09-2574077
الفاكس: 09-2574078
البريد الإلكتروني: tubas@qou.edu

مراكز الجامعة
`;
  const fakeFetchPage = async url => {
    if (url.includes('contactUs/index.jsp')) {
      return { url, text: contactDirectoryFixture };
    }
    if (url.includes('center=01400')) {
      // Bethlehem is omitted from contactUs/index.jsp and has its "للاتصال بنا" block late (>2800 chars) on branchIndex.do
      return {
        url,
        text: `${longPreamble}\n\n## للاتصال بنا\nالعنوان: بيت جالا - الشارع الرئيسي - السهل — بيت لحم\nهاتف: 02-2747808\nفاكس: 02-2747388\nالبريد الإلكتروني: bethlehem@qou.edu\n© 2026 جامعة القدس المفتوحة`
      };
    }
    if (url.includes('center=01700')) {
      // Jenin branchIndex.do lacks "للاتصال بنا", so it must pull Jenin contact cleanly from contactUs/index.jsp
      return { url, text: 'نبذة عن فرع جنين وتخصصاته الأكاديمية في جامعة القدس المفتوحة.' };
    }
    if (url.includes('center=01800')) {
      return {
        url,
        text: `${longPreamble}\n\nللاتصال بنا:\nالعنوان: طولكرم - الشارع الغربي\nهاتف: 09-2672051`
      };
    }
    return null;
  };

  const jeninAndBethlehem = await fetchQouBranchEvidence('ما أرقام هواتف فرع جنين وفرع بيت لحم؟', {
    fetchPage: fakeFetchPage,
    wantsContact: true
  });
  assert.equal(jeninAndBethlehem.length, 2);
  const jenin = jeninAndBethlehem.find(s => s.url.includes('center=01700'));
  const bethlehem = jeninAndBethlehem.find(s => s.url.includes('center=01400'));
  assert.ok(jenin && bethlehem);
  assert.equal(jenin._officialQouCurated, true);
  assert.equal(jenin._authoritativeForQuery, true);
  assert.match(jenin.content, /04-2436060/);
  assert.match(jenin.content, /jenin@qou\.edu/);
  assert.match(bethlehem.content, /02-2747808/);
  assert.match(bethlehem.content, /bethlehem@qou\.edu/);
});

test('fetchQouBranchEvidence falls back cleanly to verified data/branches.json when live pages fail', async () => {
  const snapshot = readOfficialBranchesData();
  assert.ok(snapshot && Array.isArray(snapshot.branches) && snapshot.branches.length >= 18);
  assert.ok(snapshot.lastVerified);

  const tubasRes = await fetchQouBranchEvidence('أعطني رقم هاتف وعنوان فرع طوباس', {
    fetchPage: async () => null,
    wantsContact: true,
    branchesData: snapshot
  });
  assert.equal(tubasRes.length, 1);
  assert.equal(tubasRes[0]._officialQouCurated, true);
  assert.equal(tubasRes[0]._authoritativeForQuery, true);
  assert.match(tubasRes[0].content, /09-257/);
  assert.match(tubasRes[0].content, new RegExp(snapshot.lastVerified));
  assert.match(tubasRes[0].content, /qou\.edu/);
});

test('fetchQouOfficialDocuments retains full 1261-1271 calendar, holidays, and standalone droped.jsp rules + snapshot fallback', async () => {
  const calendarFixture = `
التقويم الأكاديمي للعام الجامعي 2026 - 2027
الفصل الأول (1261)
| الموضوع | الاسبوع | اليوم | من | الى |
| --- | --- | --- | --- | --- |
| السحب والاضافة | | السبت - الجمعة | 05/09/2026 | 11/09/2026 |
| بدء الفصل الدراسي الاول 1261 | | السبت | 12/09/2026 | 12/09/2026 |
| السحب و الاضافة بدون استرداد رسوم | | السبت - الجمعة | 12/09/2026 | 18/09/2026 |
${Array.from({ length: 28 }, (_, i) => `| بند أكاديمي رقم ${i + 1} | | الاثنين | 01/10/2026 | 02/10/2026 |`).join('\n')}
الفصل الصيفي (1263)
| بدء الفصل الصيفي 1263 | | السبت | 12/06/2027 | 12/06/2027 |
عطلة عيد الفطر وعيد الأضحى المبارك (عطلة رسمية)
`;
  const dropedFixture = `
عمادة القبول والتسجيل
السحب والإضافة
1. يجوز للطالب سحب أو إضافة مقرر خلال الأسبوع المخصص وفق التقويم الأكاديمي.
2. يسمح للطالب بعد موافقة مدير الفرع الانسحاب من دراسة أي مقرر قبل تاريخ عقد الامتحانات النهائية بأسبوع واحد على الأقل ويُسجل له التقدير منسحب.
* سياسة القبول والتسجيل
`;

  const docs = await fetchQouOfficialDocuments('متى السحب والإضافة للفصل 1261، وما شروط الانسحاب من مقرر، ومتى يبدأ الفصل الصيفي 1263؟', {
    fetchPage: async url => {
      if (url.includes('calendarProposed.do')) return { url, text: calendarFixture };
      if (url.includes('droped.jsp')) return { url, text: dropedFixture };
      return null;
    }
  });
  const calSrc = docs.find(d => d.url.includes('calendarProposed.do'));
  const dropSrc = docs.find(d => d.url.includes('droped.jsp'));
  assert.ok(calSrc && dropSrc);
  assert.equal(calSrc._officialQouCurated, true);
  assert.equal(calSrc._authoritativeForQuery, true);
  assert.equal(dropSrc._authoritativeForQuery, true);
  assert.match(calSrc.content, /05\/09\/2026/);
  assert.match(calSrc.content, /11\/09\/2026/);
  assert.match(calSrc.content, /1263/);
  assert.match(calSrc.content, /12\/06\/2027/);
  assert.match(dropSrc.content, /منسحب/);
  assert.match(dropSrc.content, /مدير الفرع/);

  // Fallback to data/academic_calendar.json when live fetches return null
  const snapCal = readOfficialCalendarData();
  assert.ok(snapCal?.calendarText && snapCal?.dropedRulesText);
  const offlineDocs = await fetchQouOfficialDocuments('متى يبدأ الفصل الصيفي وما الفرق بين السحب والإضافة والانسحاب من مقرر؟', {
    fetchPage: async () => null,
    calendarData: snapCal
  });
  assert.ok(offlineDocs.some(d => d.url.includes('calendarProposed.do') && /05\/09\/2026/.test(d.content)));
  assert.ok(offlineDocs.some(d => d.url.includes('droped.jsp') && /الانسحاب/.test(d.content)));
});

test('filterRelevantSearchSources filters Master/historical calendars and wrong-branch pages while keeping curated sources', () => {
  const curatedCal = {
    url: 'https://portal.qou.edu/calendarProposed.do',
    title: 'التقويم الأكاديمي الرسمي للبكالوريوس والفصول الدراسية — جامعة القدس المفتوحة',
    sourceType: 'البوابة الأكاديمية — التقويم الأكاديمي الرسمي',
    content: 'الفصل الأول (1261): السحب والإضافة من 05/09/2026 إلى 11/09/2026، وبداية الفصل 12/09/2026.',
    _officialQouCurated: true,
    _authoritativeForQuery: true
  };
  const masterCal = {
    url: 'https://portal.qou.edu/calendarProposedMaster.do',
    title: 'التقويم الأكاديمي للدراسات العليا',
    sourceType: 'البوابة الأكاديمية',
    content: 'الفصل الأول للدراسات العليا والماجستير يبدأ في أيلول 2027/2026.'
  };
  const oldPdfCal = {
    url: 'https://www.qou.edu/ar/admission_Reg/academic-calendar-1241.pdf',
    title: 'التقويم الأكاديمي 1241 للعام 2024',
    sourceType: 'PDF',
    content: 'مواعيد السحب والإضافة للفصل 1241 لعام 2024.'
  };
  const filteredCal = filterRelevantSearchSources(
    [masterCal, oldPdfCal, curatedCal],
    'ما آخر مواعيد السحب والإضافة للفصل الأول وفق التقويم الأكاديمي؟'
  );
  assert.deepEqual(filteredCal.map(s => s.url), ['https://portal.qou.edu/calendarProposed.do']);

  // Wrong branch (Ramallah) rejected when Jenin requested and Ramallah negated
  const ramallahSrc = {
    url: 'https://www.qou.edu/ar/branchIndex.do?center=01300&pSecId=27',
    title: 'فرع رام الله والبيرة',
    sourceType: 'الموقع الرسمي',
    content: 'هاتف فرع رام الله والبيرة وعنوانه في جامعة القدس المفتوحة.',
    _officialQouCurated: true
  };
  const jeninSrc = {
    url: 'https://www.qou.edu/ar/branchIndex.do?center=01700&pSecId=2',
    title: 'فرع جنين',
    sourceType: 'الموقع الرسمي',
    content: 'الهاتف الرسمي لفرع جنين في جامعة القدس المفتوحة: 04-2436060 — البريد jenin@qou.edu.',
    _officialQouCurated: true
  };
  const filteredBranch = filterRelevantSearchSources(
    [ramallahSrc, jeninSrc],
    'أعطني رقم هاتف وعنوان فرع جنين مش مركز رام الله'
  );
  assert.deepEqual(filteredBranch.map(s => s.url), ['https://www.qou.edu/ar/branchIndex.do?center=01700&pSecId=2']);
});

test('resolveContextualSearchQuery preserves compared old branch only when comparing and drops negated branches', () => {
  const prior = [
    { role: 'user', content: 'أعطني رقم هاتف وعنوان فرع الخليل' },
    { role: 'assistant', content: 'بيانات فرع الخليل الرسمية...' }
  ];
  const compareFollowUp = resolveContextualSearchQuery('ونفس المطلوب لفرع جنين بدل الخليل وقارنه به، مش مركز رام الله', prior);
  const compareKeys = matchQouBranchesInQuery(compareFollowUp).map(b => b.key);
  assert.ok(compareKeys.includes('jenin'));
  assert.ok(compareKeys.includes('hebron'));
  assert.equal(compareKeys.includes('ramallah'), false);

  const priorTulkarm = [{ role: 'user', content: 'ما رقم هاتف فرع طولكرم وعنوانه؟' }];
  const swapOnly = resolveContextualSearchQuery('نفس المعلومات لفرع نابلس بدل طولكرم', priorTulkarm);
  assert.deepEqual(matchQouBranchesInQuery(swapOnly).map(b => b.key), ['nablus']);
});

test('supplementOfficialQouSources passes wantsContact and avoids hardcoded Hebron overrides on non-Hebron queries', async () => {
  let seenOptions = null;
  const srcs = await supplementOfficialQouSources('أعطني هاتف فرع نابلس', () => {}, [], {
    fetchBranchEvidence: async (_query, opts) => {
      seenOptions = opts;
      return [{
        url: 'https://www.qou.edu/ar/branchIndex.do?center=00200&pSecId=20',
        title: 'فرع نابلس — جامعة القدس المفتوحة',
        sourceType: 'الموقع الرسمي — جامعة القدس المفتوحة',
        content: 'الهاتف الرسمي: 09-2387941',
        _officialQouCurated: true,
        _authoritativeForQuery: true
      }];
    },
    fetchOfficialDocuments: async () => []
  });
  assert.equal(seenOptions?.wantsContact, true);
  assert.equal(srcs.some(s => s.url.includes('center=01500')), false);
  assert.equal(srcs.some(s => /09-2387941/.test(s.content)), true);
});
