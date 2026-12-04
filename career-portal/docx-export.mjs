const encoder = new TextEncoder();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function u16(view, offset, value) { view.setUint16(offset, value, true); }
function u32(view, offset, value) { view.setUint32(offset, value >>> 0, true); }

function zipStored(files) {
  const localParts = [], centralParts = [];
  let offset = 0;
  for (const [name, content] of Object.entries(files)) {
    const nameBytes = encoder.encode(name), data = encoder.encode(content), crc = crc32(data);
    const local = new Uint8Array(30 + nameBytes.length), lv = new DataView(local.buffer);
    u32(lv, 0, 0x04034b50); u16(lv, 4, 20); u16(lv, 6, 0x0800); u16(lv, 8, 0);
    u16(lv, 10, 0); u16(lv, 12, 0); u32(lv, 14, crc); u32(lv, 18, data.length); u32(lv, 22, data.length);
    u16(lv, 26, nameBytes.length); u16(lv, 28, 0); local.set(nameBytes, 30);
    localParts.push(local, data);

    const central = new Uint8Array(46 + nameBytes.length), cv = new DataView(central.buffer);
    u32(cv, 0, 0x02014b50); u16(cv, 4, 20); u16(cv, 6, 20); u16(cv, 8, 0x0800); u16(cv, 10, 0);
    u16(cv, 12, 0); u16(cv, 14, 0); u32(cv, 16, crc); u32(cv, 20, data.length); u32(cv, 24, data.length);
    u16(cv, 28, nameBytes.length); u16(cv, 30, 0); u16(cv, 32, 0); u16(cv, 34, 0); u16(cv, 36, 0);
    u32(cv, 38, 0); u32(cv, 42, offset); central.set(nameBytes, 46); centralParts.push(central);
    offset += local.length + data.length;
  }
  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const end = new Uint8Array(22), ev = new DataView(end.buffer);
  u32(ev, 0, 0x06054b50); u16(ev, 4, 0); u16(ev, 6, 0); u16(ev, 8, centralParts.length);
  u16(ev, 10, centralParts.length); u32(ev, 12, centralSize); u32(ev, 16, offset); u16(ev, 20, 0);
  const size = offset + centralSize + end.length, output = new Uint8Array(size);
  let cursor = 0;
  for (const part of [...localParts, ...centralParts, end]) { output.set(part, cursor); cursor += part.length; }
  return output;
}

const xml = value => String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const rowText = row => [row.title || row.institution || row.name || row.organization, row.organization && row.title ? ` · ${row.organization}` : '', row.degree, row.field, row.issuer, row.proficiency, row.startDate || row.start_date, row.endDate || row.end_date, row.description, row.details, row.url].filter(Boolean).join(' · ');

export function createResumeDocx(resume = {}, language = 'ar') {
  const rtl = language === 'ar';
  const labels = rtl
    ? { summary: 'الملخص المهني', skills: 'المهارات', education: 'التعليم', experiences: 'الخبرات والتدريب', projects: 'المشاريع', certificates: 'الشهادات', languages: 'اللغات', links: 'الروابط' }
    : { summary: 'PROFESSIONAL SUMMARY', skills: 'SKILLS', education: 'EDUCATION', experiences: 'EXPERIENCE', projects: 'PROJECTS', certificates: 'CERTIFICATIONS', languages: 'LANGUAGES', links: 'LINKS' };
  const paragraphs = [];
  const add = (text, style = 'Normal') => { if (String(text || '').trim()) paragraphs.push({ text: String(text).trim(), style }); };
  add(resume.fullName || (rtl ? 'السيرة الذاتية' : 'Resume'), 'Title');
  add([resume.email, resume.phone, resume.location].filter(Boolean).join(' · '));
  add(resume.targetTitle, 'Subtitle');
  const sections = [
    ['summary', resume.summary], ['skills', Array.isArray(resume.skills) ? resume.skills.join(' · ') : resume.skills],
    ...['education', 'experiences', 'projects', 'certificates', 'languages'].map(key => [key, (Array.isArray(resume[key]) ? resume[key] : []).map(rowText)]),
    ['links', Object.values(resume.links || resume.socialLinks || {}).filter(Boolean)]
  ];
  for (const [key, value] of sections) {
    const values = Array.isArray(value) ? value : [value];
    if (!values.some(item => String(item || '').trim())) continue;
    add(labels[key], 'Heading1');
    for (const item of values) add(item);
  }
  const body = paragraphs.map(({ text, style }) => `<w:p><w:pPr>${style !== 'Normal' ? `<w:pStyle w:val="${style}"/>` : ''}${rtl ? '<w:bidi/><w:jc w:val="right"/>' : '<w:jc w:val="left"/>'}</w:pPr><w:r><w:rPr>${rtl ? '<w:rtl/><w:lang w:val="ar-SA" w:bidi="ar-SA"/>' : '<w:lang w:val="en-US"/>'}</w:rPr><w:t xml:space="preserve">${xml(text)}</w:t></w:r></w:p>`).join('');
  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr>${rtl ? '<w:bidi/>' : ''}<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="900" w:right="900" w:bottom="900" w:left="900" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${rtl ? 'Arial' : 'Calibri'}" w:hAnsi="${rtl ? 'Arial' : 'Calibri'}" w:cs="Arial"/><w:sz w:val="22"/><w:lang w:val="${rtl ? 'ar-SA' : 'en-US'}" w:bidi="${rtl ? 'ar-SA' : 'en-US'}"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr>${rtl ? '<w:bidi/><w:jc w:val="right"/>' : '<w:jc w:val="left"/>'}<w:spacing w:after="100" w:line="280" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Subtitle"><w:name w:val="Subtitle"/><w:rPr><w:b/><w:sz w:val="26"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:rPr><w:b/><w:sz w:val="26"/></w:rPr></w:style></w:styles>`;
  return zipStored({
    '[Content_Types].xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>',
    '_rels/.rels': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
    'word/document.xml': documentXml,
    'word/styles.xml': stylesXml,
    'word/_rels/document.xml.rels': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'
  });
}
