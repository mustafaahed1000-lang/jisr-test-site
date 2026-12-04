import test from 'node:test';
import assert from 'node:assert/strict';

import {
  asksCourseMaterials,
  classifyRequestIntent,
  cleanYoutubeMediaQuery,
  extractDoctorSearchName,
  extractDualFacultyComparisonNames,
  isUniversityQuestion,
  requiresVerifiedWebEvidence
} from '../oracle/functions/university-assistant.mjs';

test('Q19 & Q66 avoid Zamayl course false positives on عمادة and تلخيصك', () => {
  const q19 = 'أعطني رابط الاتصال بعمادة القبول والتسجيل في جامعة القدس المفتوحة، ثم رابط الاتصال بفرع الخليل.';
  assert.equal(asksCourseMaterials(q19), false);
  assert.equal(classifyRequestIntent(q19).intent, 'university_general');

  const q66 = 'أي جزء في الصفحة يدعم النقطة الثانية من تلخيصك؟';
  assert.equal(asksCourseMaterials(q66), false);
  assert.equal(classifyRequestIntent(q66).intent, 'university_general');
});

test('Q21, Q22, Q26, Q29, Q30, Q31 extract exact QOU faculty targets and exclude PDFs/images (Q45-Q47)', () => {
  assert.equal(
    extractDoctorSearchName('ابحث عن السيرة الرسمية لعيسى محمود عبد الله أسعد في البوابة الإدارية.'),
    'عيسى محمود عبد الله اسعد'
  );
  assert.equal(
    extractDoctorSearchName('افتح صفحة https://adminportal.qou.edu/employeeCvPage.qou?userId=iasad واستخرج البيانات منها مباشرة وأرفق صورته إن كانت موجودة.'),
    'عيسى محمود عبد الله اسعد'
  );
  assert.equal(
    extractDoctorSearchName('ابحث عن ماجد أبو ريان في جامعة القدس المفتوحة، وأرفق صورة من صفحة السيرة الرسمية فقط إن وجدت.'),
    'ماجد أحمد عبد الله أبو ريان'
  );
  assert.equal(
    extractDoctorSearchName('هل لدى وليد محمد علي الذويب صورة شخصية في صفحة سيرته الرسمية؟ إذا لم توجد صورة قل ذلك.'),
    'وليد محمد علي الذويب'
  );
  assert.equal(
    extractDoctorSearchName('أعطني رابط صورة الدكتور عيسى أسعد ورابط صفحة سيرته التي تثبت أنها صورته، ووضّح إن كان رابط الصورة قد يواجه حجب حماية.'),
    'عيسى محمود عبد الله اسعد'
  );
  assert.deepEqual(
    extractDualFacultyComparisonNames('قارن بين السيرة الرسمية للدكتور عيسى محمود عبد الله أسعد والأستاذ عيسى خليل محمود المصري دون خلط البيانات.'),
    ['عيسى محمود عبد الله اسعد', 'عيسى خليل محمود المصري']
  );

  assert.equal(extractDoctorSearchName('ابحث عن دليل الطالب الرسمي لجامعة القدس المفتوحة بصيغة PDF.'), null);
  assert.equal(extractDoctorSearchName('أعطني صورة شعار جامعة القدس المفتوحة من مصدر رسمي مع رابط الصفحة التي استخرجت منها.'), null);
  assert.equal(extractDoctorSearchName('أرفق صورة لمبنى جامعة القدس المفتوحة فرع الخليل مع مصدر الصورة.'), null);
});

test('Q36 Telegram @quo_mm routes to university_news and Q50 cleans instrumental YouTube query', () => {
  const q36 = 'ابحث في قناة التيليجرام @quo_mm عن أحدث تعميم وأعطني التاريخ والرابط.';
  assert.equal(isUniversityQuestion(q36), true);
  assert.equal(classifyRequestIntent(q36).intent, 'university_news');

  const q50 = 'أعطني نسخة موسيقية بدون غناء لأغنية مسلسل مولانا على يوتيوب، وتحقق من عنوان الفيديو والقناة.';
  assert.equal(cleanYoutubeMediaQuery(q50), 'موسيقى أغنية مسلسل مولانا');
});

test('Q08 linguistic meaning routes outside QOU, Q54 skips web search on Arabic question mark, Q56 cleans instrumental English query', () => {
  const q08 = 'شو معنى كلمة جامعة؟';
  assert.equal(isUniversityQuestion(q08), false);
  assert.equal(classifyRequestIntent(q08).intent, 'general_web');
  assert.equal(requiresVerifiedWebEvidence(q08), false);

  const q54 = 'ما عاصمة فرنسا؟';
  assert.equal(isUniversityQuestion(q54), false);
  assert.equal(requiresVerifiedWebEvidence(q54), false);

  const q56 = 'أبحث عن أغنية Golden Brown، أريد النسخة الموسيقية فقط من يوتيوب.';
  assert.equal(cleanYoutubeMediaQuery(q56), 'Golden Brown instrumental');
});
