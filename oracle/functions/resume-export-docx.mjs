import HTMLtoDOCX from '@shyang1012/docx-convert';
import JSZip from 'jszip';

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});

const normalizeTransparentColors = html => html.replace(/rgba\(([^)]+)\)/gi, (color, channelsText) => {
  const parts = channelsText.split(',').map(part => part.trim());
  if (parts.length < 4) return color;
  const channels = parts.slice(0, 3).map(Number);
  const alpha = Number.parseFloat(parts[3]);
  if (channels.some(channel => !Number.isFinite(channel)) || !Number.isFinite(alpha)) return color;
  // The DOCX converter only understands rgb()/hex. Unsupported rgba() values
  // silently become black fills; resume pages are white, so pre-blend them.
  const blended = channels.map(channel => Math.round(channel * alpha + 255 * (1 - alpha)));
  return `rgb(${blended[0]}, ${blended[1]}, ${blended[2]})`;
});

const resumeSectionHeadings = new Set([
  'professional summary', 'summary', 'education', 'work experience', 'professional experience',
  'experience', 'key projects', 'projects', 'skills & competencies', 'skills',
  'certifications & training', 'certifications',
  'الملخص المهني', 'التعليم والمؤهلات الأكاديمية', 'التعليم', 'الخبرات المهنية والتدريب',
  'الخبرة العملية', 'المشاريع التطبيقية ومشروع التخرج', 'المشاريع', 'المهارات والكفاءات',
  'المهارات', 'الشهادات والدورات المعتمدة', 'الشهادات'
]);

const cssColorToHex = color => {
  if (typeof color !== 'string') return '';
  const hex = color.match(/^#([\da-f]{3}|[\da-f]{6})$/i);
  if (hex) return hex[1].length === 3 ? [...hex[1]].map(channel => channel + channel).join('').toUpperCase() : hex[1].toUpperCase();
  const rgb = color.match(/^rgba?\(([^)]+)\)$/i);
  if (!rgb) return '';
  const channels = rgb[1].split(',').slice(0, 3).map(value => Number.parseFloat(value.trim()));
  if (channels.length !== 3 || channels.some(value => !Number.isFinite(value))) return '';
  return channels.map(value => Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, '0')).join('').toUpperCase();
};

const normalizeSectionHeadingStyles = headings => {
  if (!Array.isArray(headings)) return new Map();
  const styles = new Map();
  for (const heading of headings.slice(0, 40)) {
    if (typeof heading?.text !== 'string') continue;
    const text = heading.text.replace(/\s+/g, ' ').replace(/[\u200b\ufeff]/g, '').trim().toLocaleLowerCase();
    if (!text || text.length > 180) continue;
    const borderWidth = Number.parseFloat(heading.borderWidth);
    const borderUnit = String(heading.borderWidth || '').trim().endsWith('pt') ? 'pt' : 'px';
    const borderSize = Number.isFinite(borderWidth)
      ? Math.max(0, Math.min(24, Math.round(borderWidth * (borderUnit === 'pt' ? 8 : 6))))
      : 0;
    const borderStyle = ({ solid: 'single', dotted: 'dotted', dashed: 'dashed', double: 'double' })[heading.borderStyle] || '';
    styles.set(text, {
      color: cssColorToHex(heading.color),
      borderColor: cssColorToHex(heading.borderColor),
      borderSize,
      borderStyle
    });
  }
  return styles;
};

const patchParagraphSpacing = (xml, sectionHeadingStyles = new Map()) => {
  const decodeXml = text => text
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'");
  const setAttribute = (attributes, name, value) => {
    const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(`\\s${escapedName}="[^"]*"`);
    return pattern.test(attributes) ? attributes.replace(pattern, ` ${name}="${value}"`) : `${attributes} ${name}="${value}"`;
  };

  return xml.replace(/<w:p\b[^>]*>[\s\S]*?<\/w:p>/g, paragraph => {
    const text = [...paragraph.matchAll(/<w:t\b[^>]*>([\s\S]*?)<\/w:t>/g)]
      .map(match => decodeXml(match[1])).join('').replace(/[\u200b\ufeff]/g, '').trim();
    if (!text) return paragraph;

    const normalizedText = text.replace(/\s+/g, ' ').toLocaleLowerCase();
    const headingStyle = sectionHeadingStyles.get(normalizedText);
    const isSectionHeading = Boolean(headingStyle) || resumeSectionHeadings.has(normalizedText);
    let updated = paragraph;
    if (!/<w:pPr\b[^>]*>/.test(updated)) {
      updated = updated.replace(/(<w:p\b[^>]*>)/, '$1<w:pPr></w:pPr>');
    }

    const pPrMatch = updated.match(/<w:pPr\b[^>]*>[\s\S]*?<\/w:pPr>/);
    if (!pPrMatch) return paragraph;
    let pPr = pPrMatch[0];
    const spacingMatch = pPr.match(/<w:spacing\b([^>]*)\/>/);
    let spacingAttributes = spacingMatch?.[1] || '';
    // The previous spacing patch added 11pt before headings and 3pt before
    // every short bold line, creating visible holes throughout compact CVs.
    // Keep a modest title gap and leave regular paragraph spacing tight.
    if (isSectionHeading) {
      spacingAttributes = setAttribute(spacingAttributes, 'w:before', '100');
      spacingAttributes = setAttribute(spacingAttributes, 'w:after', '60');
    } else {
      spacingAttributes = setAttribute(spacingAttributes, 'w:after', '20');
    }
    const spacingXml = `<w:spacing${spacingAttributes}/>`;
    if (spacingMatch) pPr = pPr.replace(spacingMatch[0], spacingXml);
    else pPr = pPr.replace('</w:pPr>', `${spacingXml}</w:pPr>`);
    if (isSectionHeading && !/<w:keepNext\b/.test(pPr)) pPr = pPr.replace('<w:pPr>', '<w:pPr><w:keepNext/>');
    updated = updated.replace(pPrMatch[0], pPr);
    if (headingStyle?.color) {
      const border = headingStyle.borderSize > 0 && headingStyle.borderStyle && headingStyle.borderColor
        ? `<w:pBdr><w:bottom w:val="${headingStyle.borderStyle}" w:sz="${headingStyle.borderSize}" w:space="1" w:color="${headingStyle.borderColor}"/></w:pBdr>`
        : '';
      if (border) {
        if (/<w:pBdr\b[\s\S]*?<\/w:pBdr>/.test(pPr)) pPr = pPr.replace(/<w:pBdr\b[\s\S]*?<\/w:pBdr>/, border);
        else if (/<w:spacing\b/.test(pPr)) pPr = pPr.replace(/<w:spacing\b/, `${border}<w:spacing`);
        else pPr = pPr.replace('</w:pPr>', `${border}</w:pPr>`);
      }
      updated = updated.replace(/<w:pPr\b[^>]*>[\s\S]*?<\/w:pPr>/, pPr);
      const colorRun = run => {
        const colorTag = `<w:color w:val="${headingStyle.color}"/>`;
        if (/<w:rPr\b[^>]*\/>/.test(run)) return run.replace(/<w:rPr\b[^>]*\/>/, `<w:rPr>${colorTag}</w:rPr>`);
        if (/<w:rPr\b[^>]*>[\s\S]*?<\/w:rPr>/.test(run)) {
          return run.replace(/<w:rPr\b[^>]*>[\s\S]*?<\/w:rPr>/, rPr => {
            const withoutColor = rPr.replace(/<w:color\b[^>]*\/>/g, '');
            return withoutColor.replace('</w:rPr>', `${colorTag}</w:rPr>`);
          });
        }
        return run.replace(/(<w:r\b[^>]*>)/, `$1<w:rPr>${colorTag}</w:rPr>`);
      };
      updated = updated.replace(/<w:r\b[^>]*>[\s\S]*?<\/w:r>/g, colorRun);
    }
    return updated;
  });
};

export default async request => {
  if (request.method !== 'POST') return json({ error: 'طريقة الطلب غير مدعومة.' }, 405);

  try {
    const raw = await request.text();
    if (raw.length > 750_000) return json({ error: 'السيرة كبيرة جدًا للتصدير كملف Word.' }, 413);

    const payload = JSON.parse(raw);
    const html = typeof payload?.html === 'string' ? payload.html : '';
    if (!html || html.length > 700_000) return json({ error: 'تعذر قراءة محتوى السيرة للتصدير.' }, 422);

    const language = payload.language === 'en' ? 'en-US' : 'ar-SA';
    const direction = payload.language === 'en' ? 'ltr' : 'rtl';
    const sectionHeadingStyles = normalizeSectionHeadingStyles(payload.sectionHeadings);
    const compatibleHtml = normalizeTransparentColors(html);
    const docx = await HTMLtoDOCX(
      `<!doctype html><html lang="${language}" dir="${direction}"><head><meta charset="utf-8"></head><body>${compatibleHtml}</body></html>`,
      null,
      {
        page: { size: 'A4', orientation: 'portrait', margins: { top: 0, right: 0, bottom: 0, left: 0, header: 0, footer: 0 } },
        direction,
        lang: language,
        font: typeof payload.font === 'string' ? payload.font.slice(0, 80) : 'Arial',
        fontSize: 20,
        table: { row: { cantSplit: true } },
        creator: 'جسر — استوديو السيرة الذاتية',
        title: 'السيرة الذاتية'
      }
    );

    const sourceBytes = docx instanceof Uint8Array ? docx : new Uint8Array(await docx.arrayBuffer());
    const packageFile = await JSZip.loadAsync(sourceBytes);
    const documentPart = packageFile.file('word/document.xml');
    if (!documentPart) throw new Error('ملف Word الناتج لا يحتوي على document.xml.');

    let documentXml = await documentPart.async('string');
    // Word requires section properties at the end of w:body. docx-convert
    // currently places them before the content, which can create a blank
    // first page. Move only a leading body-level sectPr to the valid position.
    const leadingSection = documentXml.match(/(<w:body\b[^>]*>\s*)(<w:sectPr\b[\s\S]*?<\/w:sectPr>)/);
    if (leadingSection) {
      documentXml = documentXml.replace(leadingSection[0], leadingSection[1]);
      documentXml = documentXml.replace('</w:body>', `${leadingSection[2]}</w:body>`);
    }
    // HTML margins on nested div/flex items are frequently ignored by the
    // converter. Restore readable paragraph spacing and keep section headers
    // with their following content so Word does not mash lines together.
    documentXml = patchParagraphSpacing(documentXml, sectionHeadingStyles);
    packageFile.file('word/document.xml', documentXml);

    const bytes = await packageFile.generateAsync({ type: 'uint8array', compression: 'DEFLATE', compressionOptions: { level: 6 } });
    return new Response(bytes, {
      status: 200,
      headers: {
        'content-type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'content-disposition': `attachment; filename="resume-${payload.language === 'en' ? 'en' : 'ar'}.docx"`,
        'content-length': String(bytes.byteLength),
        'cache-control': 'no-store'
      }
    });
  } catch (error) {
    console.error('Editable DOCX export failed:', error);
    return json({ error: 'تعذر إنشاء ملف Word قابل للتحرير. راجع محتوى السيرة وحاول مرة أخرى.' }, 500);
  }
};
