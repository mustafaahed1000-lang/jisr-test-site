import fs from 'node:fs';
import path from 'node:path';

// Mirror exact logic from T2/resume-studio.js downloadWordDocx()
function generateResumeDocx({ isAr, data, headingSize = '16px', bodySize = '11px' }) {
  const lbl = isAr ? {
    summary: 'الملخص المهني',
    education: 'التعليم والمؤهلات الأكاديمية',
    experience: 'الخبرات العملية والمهنية',
    projects: 'المشاريع التطبيقية ومشاريع التخرج',
    skills: 'المهارات والكفاءات',
    techSkills: 'المهارات التقنية',
    tools: 'الأدوات والبرمجيات',
    softSkills: 'المهارات الشخصية والتنظيمية',
    languages: 'اللغات',
    certs: 'الشهادات المهنية والدورات التدريبية',
    gpa: 'المعدل التراكمي',
    courses: 'أبرز المقررات التخصصية',
    tech: 'التقنيات المستخدمة'
  } : {
    summary: 'PROFESSIONAL SUMMARY',
    education: 'EDUCATION',
    experience: 'WORK EXPERIENCE',
    projects: 'KEY PROJECTS',
    skills: 'CORE COMPETENCIES & SKILLS',
    techSkills: 'Technical Skills',
    tools: 'Tools & Platforms',
    softSkills: 'Professional Skills',
    languages: 'Languages',
    certs: 'CERTIFICATIONS & TRAINING',
    gpa: 'GPA',
    courses: 'Key Courses',
    tech: 'Core Technologies'
  };

  const encoder = new TextEncoder();

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (const b of bytes) {
      crc ^= b;
      for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }
  function u16(view, offset, val) { view.setUint16(offset, val, true); }
  function u32(view, offset, val) { view.setUint32(offset, val >>> 0, true); }

  function zipStored(files) {
    const local = [], central = [];
    let offset = 0;
    for (const [name, str] of Object.entries(files)) {
      const nb = encoder.encode(name), data = encoder.encode(str), crc = crc32(data);
      const loc = new Uint8Array(30 + nb.length), lv = new DataView(loc.buffer);
      u32(lv, 0, 0x04034b50); u16(lv, 4, 20); u16(lv, 6, 0x0800); u16(lv, 8, 0);
      u16(lv, 10, 0); u16(lv, 12, 0); u32(lv, 14, crc); u32(lv, 18, data.length); u32(lv, 22, data.length);
      u16(lv, 26, nb.length); u16(lv, 28, 0); loc.set(nb, 30);
      local.push(loc, data);
      const cen = new Uint8Array(46 + nb.length), cv = new DataView(cen.buffer);
      u32(cv, 0, 0x02014b50); u16(cv, 4, 20); u16(cv, 6, 20); u16(cv, 8, 0x0800); u16(cv, 10, 0);
      u16(cv, 12, 0); u16(cv, 14, 0); u32(cv, 16, crc); u32(cv, 20, data.length); u32(cv, 24, data.length);
      u16(cv, 28, nb.length); u16(cv, 30, 0); u16(cv, 32, 0); u16(cv, 34, 0); u16(cv, 36, 0);
      u32(cv, 38, 0); u32(cv, 42, offset); cen.set(nb, 46); central.push(cen);
      offset += loc.length + data.length;
    }
    const cSize = central.reduce((s, p) => s + p.length, 0);
    const end = new Uint8Array(22), ev = new DataView(end.buffer);
    u32(ev, 0, 0x06054b50); u16(ev, 4, 0); u16(ev, 6, 0); u16(ev, 8, central.length);
    u16(ev, 10, central.length); u32(ev, 12, cSize); u32(ev, 16, offset); u16(ev, 20, 0);
    const out = new Uint8Array(offset + cSize + end.length);
    let cursor = 0;
    for (const p of [...local, ...central, end]) { out.set(p, cursor); cursor += p.length; }
    return out;
  }

  const esc = v => String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

  const fontName = isAr ? 'Arial' : 'Calibri';

  const headingSzMap = { '14px': '22', '16px': '26', '18px': '30', '20px': '34' };
  const bodySzMap = { '9.5px': '19', '11px': '21', '12px': '23', '13px': '25' };
  const hSz = headingSzMap[headingSize] || '26';
  const bSz = bodySzMap[bodySize] || '21';
  const subSz = String(Math.max(16, parseInt(bSz, 10) - 2));

  function makePPr(spaceBefore = '0', spaceAfter = '80', hasBorder = false) {
    let xml = '<w:pPr>';
    if (hasBorder) {
      xml += '<w:pBdr><w:bottom w:val="single" w:sz="12" w:space="4" w:color="15803D"/></w:pBdr>';
    }
    if (isAr) {
      xml += '<w:bidi/>';
    }
    xml += `<w:spacing w:before="${spaceBefore}" w:after="${spaceAfter}"/>`;
    xml += `<w:jc w:val="${isAr ? 'start' : 'left'}"/>`;
    xml += '</w:pPr>';
    return xml;
  }

  function makeR(text, sz = bSz, isBold = false, color = '000000', isLtrItem = false) {
    let rPr = '<w:rPr>';
    rPr += `<w:rFonts w:ascii="${fontName}" w:hAnsi="${fontName}" w:cs="${fontName}"/>`;
    if (isBold) rPr += '<w:b/>';
    if (isAr && !isLtrItem) {
      rPr += '<w:rtl/>';
    }
    rPr += `<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/><w:color w:val="${color}"/>`;
    if (isAr) {
      rPr += isLtrItem ? '<w:lang w:val="en-US"/>' : '<w:lang w:val="ar-SA" w:bidi="ar-SA"/>';
    } else {
      rPr += '<w:lang w:val="en-US"/>';
    }
    rPr += '</w:rPr>';
    return `<w:r>${rPr}<w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
  }

  function makeSmartRuns(text, sz = bSz, isBold = false, color = '000000') {
    if (!text) return '';
    if (!isAr) return makeR(text, sz, isBold, color, false);

    // Rule 7.5: Only match pure LTR alphanumeric tokens, never brackets or neutral punctuation
    const pattern = /([A-Za-z0-9](?:[A-Za-z0-9@._\-/:+%,#–\u2013\u2014&]|[ ](?=[A-Za-z0-9@._\-/:+%,#–\u2013\u2014&]))*)/g;
    let lastIdx = 0;
    let match;
    let out = '';
    while ((match = pattern.exec(text)) !== null) {
      let token = match[0];
      const trailingPunct = token.match(/[.,;:،؛]+$/);
      if (trailingPunct && !/[a-zA-Z0-9]/.test(trailingPunct[0])) {
        token = token.slice(0, -trailingPunct[0].length);
        pattern.lastIndex = match.index + token.length;
      }
      if (match.index > lastIdx) {
        const arPart = text.substring(lastIdx, match.index);
        if (arPart) out += makeR(arPart, sz, isBold, color, false);
      }
      const hasLatin = /[a-zA-Z]/.test(token);
      const hasNumDate = /^[0-9+\-–—\u2013\u2014\/%,#\s.]+$/.test(token);
      const isLtr = hasLatin || hasNumDate;
      out += makeR(token, sz, isBold, color, isLtr);
      lastIdx = match.index + token.length;
    }
    if (lastIdx < text.length) {
      const arPart = text.substring(lastIdx);
      if (arPart) out += makeR(arPart, sz, isBold, color, false);
    }
    return out;
  }

  const secHeading = (title) => `
    <w:p>
      ${makePPr('220', '80', true)}
      ${makeR(title, hSz, true, '15803D', false)}
    </w:p>
  `;

  const bodyParts = [];

  // Name
  bodyParts.push(`<w:p>${makePPr('0', '40', false)}${makeSmartRuns(data.name || '', '34', true, '15231B')}</w:p>`);

  // Title
  if (data.title) {
    bodyParts.push(`<w:p>${makePPr('0', '60', false)}${makeSmartRuns(data.title, '24', true, '15803D')}</w:p>`);
  }

  // Location
  const locText = data.city ? (data.country ? `${data.city}، ${data.country}` : data.city) : '';
  if (locText) {
    bodyParts.push(`<w:p>${makePPr('0', '30', false)}${makeSmartRuns(`📍 ${locText}`, '20', false, '555555')}</w:p>`);
  }

  // Email
  if (data.email) {
    bodyParts.push(`<w:p>${makePPr('0', '30', false)}${makeSmartRuns(`📧 ${data.email}`, '20', false, '2563EB')}</w:p>`);
  }

  // Phone
  if (data.phone) {
    bodyParts.push(`<w:p>${makePPr('0', '30', false)}${makeSmartRuns(`📱 ${data.phone}`, '20', false, '333333')}</w:p>`);
  }

  // LinkedIn
  if (data.linkedin) {
    bodyParts.push(`<w:p>${makePPr('0', '30', false)}${makeSmartRuns(`💼 ${data.linkedin}`, '20', false, '0284C7')}</w:p>`);
  }

  // GitHub
  if (data.github) {
    bodyParts.push(`<w:p>${makePPr('0', '120', false)}${makeSmartRuns(`💻 ${data.github}`, '20', false, '0284C7')}</w:p>`);
  }

  // Summary
  if (data.summary) {
    bodyParts.push(secHeading(lbl.summary));
    data.summary.split('\n').filter(Boolean).forEach(p => {
      bodyParts.push(`<w:p>${makePPr('0', '60', false)}${makeSmartRuns(p, bSz, false, '333333')}</w:p>`);
    });
  }

  // Education
  if (data.education && data.education.length) {
    bodyParts.push(secHeading(lbl.education));
    data.education.forEach(ed => {
      const defaultSchool = isAr ? 'جامعة القدس المفتوحة' : 'Al-Quds Open University';
      const defaultDegree = isAr ? 'بكالوريوس' : 'Bachelor';
      const degMajor = [ed.degree || defaultDegree, ed.major].filter(Boolean).join(' ');
      const yr = ed.year ? `(${ed.year})` : '';
      const eduHead = [degMajor, ed.school || defaultSchool, yr].filter(Boolean).join(' — ');
      bodyParts.push(`<w:p>${makePPr('0', '30', false)}${makeSmartRuns(eduHead, bSz, true, '111111')}</w:p>`);
      if (ed.gpa) {
        bodyParts.push(`<w:p>${makePPr('0', '30', false)}${makeSmartRuns(`${lbl.gpa}: ${ed.gpa}`, subSz, false, '15803D')}</w:p>`);
      }
      if (ed.courses) {
        bodyParts.push(`<w:p>${makePPr('0', '60', false)}${makeSmartRuns(`${lbl.courses}: ${ed.courses}`, subSz, false, '666666')}</w:p>`);
      }
    });
  }

  // Experience
  if (data.experience && data.experience.length) {
    bodyParts.push(secHeading(lbl.experience));
    data.experience.forEach(exp => {
      const roleComp = [exp.role, exp.company].filter(Boolean).join(' | ');
      const dateStr = exp.date ? `(${exp.date})` : '';
      const head = [roleComp, exp.city, dateStr].filter(Boolean).join(' — ');
      bodyParts.push(`<w:p>${makePPr('0', '30', false)}${makeSmartRuns(head, bSz, true, '111111')}</w:p>`);
      (exp.details || '').split('\n').filter(Boolean).forEach(line => {
        const cleanLine = line.replace(/^[\s•\-\*\u2022\u2023\u25E6\u2043\u2219]+/, '').trim();
        if (cleanLine) {
          bodyParts.push(`<w:p>${makePPr('0', '35', false)}${makeSmartRuns(`• ${cleanLine}`, bSz, false, '444444')}</w:p>`);
        }
      });
    });
  }

  // Projects
  if (data.projects && data.projects.length) {
    bodyParts.push(secHeading(lbl.projects));
    data.projects.forEach(proj => {
      const head = [proj.name, proj.role].filter(Boolean).join(' — ');
      bodyParts.push(`<w:p>${makePPr('0', '30', false)}${makeSmartRuns(head, bSz, true, '111111')}</w:p>`);
      if (proj.tech) {
        bodyParts.push(`<w:p>${makePPr('0', '30', false)}${makeSmartRuns(`${lbl.tech}: ${proj.tech}`, subSz, false, '0284C7')}</w:p>`);
      }
      (proj.details || '').split('\n').filter(Boolean).forEach(line => {
        const cleanLine = line.replace(/^[\s•\-\*\u2022\u2023\u25E6\u2043\u2219]+/, '').trim();
        if (cleanLine) {
          bodyParts.push(`<w:p>${makePPr('0', '35', false)}${makeSmartRuns(`• ${cleanLine}`, bSz, false, '444444')}</w:p>`);
        }
      });
    });
  }

  // Skills
  bodyParts.push(secHeading(lbl.skills));
  if (data.skills?.technical) bodyParts.push(`<w:p>${makePPr('0', '40', false)}${makeSmartRuns(`${lbl.techSkills}: ${data.skills.technical}`, bSz, false, '333333')}</w:p>`);
  if (data.skills?.tools) bodyParts.push(`<w:p>${makePPr('0', '40', false)}${makeSmartRuns(`${lbl.tools}: ${data.skills.tools}`, bSz, false, '333333')}</w:p>`);
  if (data.skills?.soft) bodyParts.push(`<w:p>${makePPr('0', '40', false)}${makeSmartRuns(`${lbl.softSkills}: ${data.skills.soft}`, bSz, false, '333333')}</w:p>`);
  if (data.skills?.languages) bodyParts.push(`<w:p>${makePPr('0', '40', false)}${makeSmartRuns(`${lbl.languages}: ${data.skills.languages}`, bSz, false, '333333')}</w:p>`);

  // Certifications
  if (data.certifications && data.certifications.length) {
    bodyParts.push(secHeading(lbl.certs));
    data.certifications.forEach(cert => {
      const yr = cert.year ? `(${cert.year})` : '';
      const cHead = [cert.name, cert.issuer, yr].filter(Boolean).join(' — ');
      bodyParts.push(`<w:p>${makePPr('0', '30', false)}${makeSmartRuns(cHead, bSz, false, '333333')}</w:p>`);
    });
  }

  const bodyXml = bodyParts.join('');

  const sectPrXml = isAr
    ? `<w:sectPr><w:bidi/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr>`
    : `<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr>`;

  const stylesXml = isAr ? `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
        <w:rtl/>
        <w:sz w:val="22"/>
        <w:szCs w:val="22"/>
        <w:lang w:val="ar-SA" w:bidi="ar-SA"/>
      </w:rPr>
    </w:rPrDefault>
    <w:pPrDefault>
      <w:pPr>
        <w:bidi/>
        <w:spacing w:after="100" w:line="260" w:lineRule="auto"/>
        <w:jc w:val="start"/>
      </w:pPr>
    </w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:pPr>
      <w:bidi/>
      <w:jc w:val="start"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
      <w:rtl/>
      <w:lang w:val="ar-SA" w:bidi="ar-SA"/>
    </w:rPr>
  </w:style>
</w:styles>` : `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>
        <w:sz w:val="22"/>
        <w:lang w:val="en-US"/>
      </w:rPr>
    </w:rPrDefault>
    <w:pPrDefault>
      <w:pPr>
        <w:spacing w:after="100" w:line="260" w:lineRule="auto"/>
        <w:jc w:val="left"/>
      </w:pPr>
    </w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:pPr>
      <w:jc w:val="left"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>
    </w:rPr>
  </w:style>
</w:styles>`;

  const settingsXml = isAr ? `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:themeFontLang w:val="ar-SA" w:bidi="ar-SA"/>
  <w:characterSpacingControl w:val="doNotCompress"/>
</w:settings>` : `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:characterSpacingControl w:val="doNotCompress"/>
</w:settings>`;

  const files = {
    '[Content_Types].xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/></Types>',
    '_rels/.rels': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
    'word/_rels/document.xml.rels': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/></Relationships>',
    'word/document.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${bodyXml}${sectPrXml}</w:body></w:document>`,
    'word/styles.xml': stylesXml,
    'word/settings.xml': settingsXml
  };

  return zipStored(files);
}

// 1. Arabic Data with comprehensive details
const dataAr = {
  name: 'مصطفى عاهد عزات امريش',
  title: 'مطور برمجيات ونظم معلومات | Full-Stack Developer',
  email: 'graduate@qou.edu',
  phone: '0594643895',
  city: 'الخليل',
  country: 'فلسطين',
  linkedin: 'linkedin.com/in/mustafa-amreish',
  github: 'github.com/mustafa-amreish',
  summary: `خريج متميز في تخصص أنظمة المعلومات الحاسوبية من جامعة القدس المفتوحة، أمتلك أساساً أكاديمياً متيناً ومعرفة تطبيقية متقدمة في تحليل وتصميم النظم وهندسة البرمجيات وإدارة قواعد البيانات.
أمتلك كفاءة مثبتة في تحويل متطلبات الأعمال والعمليات التشغيلية المعقدة إلى أنظمة رقمية مستقرة وسريعة الاستجابة وفق أعلى معايير الجودة والأداء.
قمت بقيادة وتطوير مشروع تخرج تطبيقي نوعي (منصة جسر للربط المهني والتحول الرقمي) يشتمل على محرك فحص ذكي للسير الذاتية ومعالجة النصوص ثنائية الاتجاه.
أتقن بناء وهيكلة قواعد البيانات العلائقية SQL، وتحسين كفاءة الاستعلامات، وتطوير واجهات المستخدم التفاعلية المتوافقة مع مختلف الشاشات والأجهزة الحديثة.
أمتلك مهارات تواصل مهني عالية وقدرة مثبتة على العمل التشاركي الفاعل ضمن فرق العمل البرمجية باتباع أحدث منهجيات التطوير السريع Agile وScrum.
أتطلع للانضمام إلى فريق عمل هندسي طموح للمساهمة في ابتكار حلول تقنية ذات أثر تطبيقي ملموس وتحقيق التميز المؤسسي المستدام.`,
  education: [
    {
      school: 'جامعة القدس المفتوحة — فرع الخليل',
      degree: 'بكالوريوس',
      major: 'أنظمة المعلومات الحاسوبية',
      year: '2022 – 2026',
      gpa: '86.4% (جيد جداً)',
      courses: 'قواعد البيانات المتقدمة، هندسة البرمجيات، شبكات الحاسوب، أمن المعلومات، تحليل النظم'
    }
  ],
  experience: [
    {
      company: 'شركة حلول تقنية رائدة',
      role: 'متدرب تطوير نظم وبرمجيات',
      city: 'الخليل، فلسطين',
      date: '06/2025 – 09/2025',
      details: `تصميم وتطوير وحدات برمجية تفاعلية للأنظمة والتطبيقات بالاعتماد على أفضل الممارسات الهندسية، مما ساهم في رفع سرعة معالجة البيانات بنسبة 35%.
تحليل وهيكلة جداول وقواعد البيانات العلائقية SQL وتحسين الاستعلامات المعقدة لتقليص زمن الاستجابة وضمان تكامل البيانات بنسبة 99.8%.
أتمتة الإجراءات والعمليات التشغيلية اليدوية وتطوير نماذج تدقيق البيانات، مما وفر أكثر من 10 ساعات عمل أسبوعية من الإدخال اليدوي المتكرر.
التنسيق والتكامل الفاعل مع أعضاء الفريق التقني ضمن بيئة عمل سريعة (Agile Sprints) وتوثيق كافة التعديلات عبر نظام إدارة النسخ Git.
تنفيذ اختبارات الوحدات البرمجية والتحقق الوظيفي من استقرار الواجهات وسلاسة تجربة المستخدم على أكثر من 1,200 سجل بيانات.
إعداد وكتابة التوثيق الفني ومخططات تدفق البيانات (Data Flow Diagrams) للمساعدة في سرعة تدريب وتأهيل المستخدمين الجدد.`
    }
  ],
  projects: [
    {
      name: 'مشروع التخرج: منصة جسر للربط المهني والتحول الرقمي',
      role: 'مطور رئيسي ومحلل نظم',
      tech: 'JavaScript, Node.js, SQL, REST APIs, HTML5, CSS3',
      details: `قيادة التصميم المعماري والتنفيذ البرمجي المتكامل لمنصة جسر للربط المهني لخدمة طلبة وخريجي جامعة القدس المفتوحة ومواءمتهم مع سوق العمل.
بناء وتطوير بنية البيانات العلائقية وتصميم استعلامات SQL مفهرسة لضمان أمان العمليات والسرعة العالية في استرجاع ومعالجة السجلات.
تطوير وتأمين واجهات برمجة التطبيقات (REST APIs) مع تطبيق آليات التحقق الصارم من صحة المدخلات والتشفير القياسي للجلسات.
بناء محرك حساب وتدقيق توافق السير الذاتية مع أنظمة الفرز الآلي (ATS) للتحقق من سلامة البنية التخطيطية وخلوها من الجداول المعقدة.
هندسة خوارزميات معالجة النصوص ثنائية الاتجاه لضمان صحة إخراج وتصدير ملفات Word وPDF باللغتين العربية والإنجليزية.
إجراء اختبارات شاملة للتوافقية وسرعة التحميل، مع تحسين الأداء التشغيلي للمنصة لتوفير تجربة استخدام تفاعلية فائقة السلاسة.`
    }
  ],
  skills: {
    technical: 'تحليل وتصميم النظم (Systems Analysis & Design)، إدارة وهندسة قواعد البيانات (SQL Database Architecture)، تطوير تطبيقات الويب الحديثة (Web Development)، جافاسكريبت المتقدمة (JavaScript ES6+)، بايثون (Python Programming)، واجهات REST البرمجية (RESTful APIs)',
    tools: 'إدارة النسخ والتحكم في الإصدارات (Git & GitHub)، بيئات التطوير (VS Code)، نظم إدارة قواعد البيانات (MySQL & PostgreSQL)، اختبار وفحص الواجهات (Postman)',
    soft: 'منهجيات التطوير السريع (Agile & Scrum)، حل المشكلات البرمجية المعقدة (Problem Solving)، التواصل الفني والمهني (Technical Communication)، إدارة الوقت والمهام (Task Prioritization)',
    languages: 'العربية (اللغة الأم — طلاقة تامة)، الإنجليزية (مهني متقدم — قراءة وتواصلاً تقنياً ممتازاً)'
  },
  certifications: [
    {
      name: 'شهادة إتقان تطوير تطبيقات الويب الحديثة',
      issuer: 'أكاديمية التعليم الرقمي المستمر',
      year: '2025'
    },
    {
      name: 'دورة تحليل النظم وإدارة قواعد البيانات SQL المتقدمة',
      issuer: 'مركز التعليم المستمر — جامعة القدس المفتوحة',
      year: '2024'
    }
  ]
};

// 2. English Data with comprehensive details
const dataEn = {
  name: 'Mustafa Ahed Ezat Amreish',
  title: 'Software Developer & Systems Analyst',
  email: 'graduate@qou.edu',
  phone: '+970 59-4643895',
  city: 'Hebron',
  country: 'Palestine',
  linkedin: 'linkedin.com/in/mustafa-amreish',
  github: 'github.com/mustafa-amreish',
  summary: `Results-driven Computer Information Systems undergraduate from Al-Quds Open University with robust practical competence in systems architecture, relational databases, and modern software development workflows.
Demonstrates proven analytical proficiency in translating business requirements into scalable, reliable digital systems, supported by rigorous software engineering principles.
Successfully spearheaded the end-to-end design and execution of an applied capstone platform (Jisr Digital Career System) featuring automated ATS compliance auditing and two-way text rendering.
Possesses solid hands-on experience in SQL database schema normalization, RESTful API integration, and full-stack web development utilizing modern industry standards.
A proactive collaborator experienced in Agile sprint methodologies, cross-functional peer reviews, technical documentation, and continuous version control practices.
Eager to contribute technical diligence, analytical problem-solving capabilities, and rapid adaptability to a forward-thinking software engineering team.`,
  education: [
    {
      school: 'Al-Quds Open University — Hebron Branch',
      degree: 'Bachelor of Science',
      major: 'Computer Information Systems',
      year: '2022 – 2026',
      gpa: '86.4% (Very Good)',
      courses: 'Advanced Database Systems, Software Engineering, Computer Networks, Information Security, Systems Analysis'
    }
  ],
  experience: [
    {
      company: 'Leading Tech Solutions',
      role: 'Software & Systems Development Intern',
      city: 'Hebron, Palestine',
      date: '06/2025 – 09/2025',
      details: `Engineered and deployed core full-stack software modules using modern web technologies, increasing operational processing efficiency by 35%.
Architected and optimized relational SQL database schemas and stored queries, reducing transaction response latency from 450ms to under 120ms.
Automated data extraction, validation, and reconciliation workflows, saving 10+ hours of repetitive manual data entry per week with 99.8% accuracy.
Collaborated closely within cross-functional Agile sprint cycles, conducting code reviews and maintaining clean, documented Git version control repositories.
Designed and executed comprehensive unit and integration test suites covering over 1,200 database records, preventing critical production regressions.
Authored clear technical specifications, system architecture flowcharts, and user onboarding documentation adopted across operational departments.`
    }
  ],
  projects: [
    {
      name: 'Graduation Project: Jisr Career Matching & Digital Employment Platform',
      role: 'Lead Developer & Systems Analyst',
      tech: 'JavaScript, Node.js, SQL, REST APIs, HTML5, CSS3',
      details: `Spearheaded the architectural design and full-stack implementation of the Jisr Career & Digital Employment Platform serving university students and graduates.
Built a normalized relational database schema with indexed SQL tables, ensuring seamless transactional integrity across multi-user environments.
Developed secure RESTful API endpoints with structured request validation, token authentication, and robust error-handling middleware.
Engineered an automated ATS resume compatibility engine parsing DOCX and PDF layouts against international single-column and font formatting standards.
Implemented advanced two-way RTL and LTR text processing algorithms, ensuring flawless typography across Arabic and English documents.
Conducted comprehensive cross-browser usability testing and performance tuning, achieving sub-second page loads and high system responsiveness.`
    }
  ],
  skills: {
    technical: 'Systems Analysis & Design, SQL Database Architecture, JavaScript (ES6+), Python, Node.js, RESTful APIs, Relational Data Modeling, Query Optimization, ATS Resume Optimization, Frontend Web Development, HTML5 & CSS3',
    tools: 'Git & GitHub, VS Code, MySQL, PostgreSQL, Postman, Docker Basics',
    soft: 'Agile Scrum Methodologies, Analytical Problem Solving, Technical Documentation, Software Engineering Lifecycle, Cross-Functional Collaboration',
    languages: 'Arabic (Native - Fluent), English (Professional Working Proficiency)'
  },
  certifications: [
    {
      name: 'Modern Web Applications Development Certificate',
      issuer: 'Continuous Digital Learning Academy',
      year: '2025'
    },
    {
      name: 'Advanced Systems Analysis & SQL Database Management Training',
      issuer: 'Continuing Education Center — Al-Quds Open University',
      year: '2024'
    }
  ]
};

// Generate files
const arBytes = generateResumeDocx({ isAr: true, data: dataAr });
fs.writeFileSync('resume-ar-rtl.docx', Buffer.from(arBytes));
console.log('✓ Wrote resume-ar-rtl.docx (' + arBytes.length + ' bytes)');

const enBytes = generateResumeDocx({ isAr: false, data: dataEn });
fs.writeFileSync('resume-en.docx', Buffer.from(enBytes));
console.log('✓ Wrote resume-en.docx (' + enBytes.length + ' bytes)');
