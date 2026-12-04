import type { DocumentHints } from "@shared/atsAudit";
import type { Language } from "./matcher";

export interface ParsedResume {
  text: string;
  name: string;
  metadata: DocumentHints;
}

export async function extractResumeText(file: File, language: Language): Promise<ParsedResume> {
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (file.size > 10 * 1024 * 1024) {
    throw new Error(language === "ar" ? "حجم الملف أكبر من 10 ميغابايت." : "The file is larger than 10 MB.");
  }

  if (extension === "txt") {
    const text = await file.text();
    return validateText(text, file.name, language, { format: "txt" });
  }

  if (extension === "docx") {
    const mammoth = await import("mammoth");
    const arrayBuffer = await file.arrayBuffer();
    const [result, html] = await Promise.all([
      mammoth.extractRawText({ arrayBuffer }),
      mammoth.convertToHtml({ arrayBuffer }),
    ]);
    return validateText(result.value, file.name, language, {
      format: "docx",
      hasTables: /<table\b/iu.test(html.value),
      suspectedColumns: false,
    });
  }

  if (extension === "pdf") {
    const [pdfjs, worker] = await Promise.all([
      import("pdfjs-dist"),
      import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
    ]);
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
    const document = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    const pages: string[] = [];
    let suspectedColumns = false;
    for (let pageNo = 1; pageNo <= document.numPages; pageNo += 1) {
      const page = await document.getPage(pageNo);
      const content = await page.getTextContent();
      const lines: Array<{ y: number; text: string[] }> = [];
      const yPositions = new Map<number, number[]>();
      for (const item of content.items) {
        if (!("str" in item) || typeof item.str !== "string" || !item.str.trim()) continue;
        const transform = "transform" in item && Array.isArray(item.transform) ? item.transform : undefined;
        const y = transform ? transform[5] : 0;
        const x = transform ? transform[4] : 0;
        const line = lines.find((candidate) => Math.abs(candidate.y - y) < 2.5);
        if (line) line.text.push(item.str.trim());
        else lines.push({ y, text: [item.str.trim()] });
        const yBucket = Math.round(y / 4);
        yPositions.set(yBucket, [...(yPositions.get(yBucket) ?? []), x]);
      }
      const splitRows = [...yPositions.values()].filter((positions) => positions.length > 1 && Math.max(...positions) - Math.min(...positions) > 150).length;
      if (splitRows >= 3) suspectedColumns = true;
      pages.push(lines
        .sort((a, b) => b.y - a.y)
        .map((line) => line.text.join(" ").replace(/\s+/g, " ").trim())
        .filter(Boolean)
        .join("\n"));
    }
    return validateText(pages.join("\n\n"), file.name, language, { format: "pdf", pages: document.numPages, suspectedColumns });
  }

  throw new Error(language === "ar" ? "استخدم ملف PDF أو DOCX أو TXT." : "Choose a PDF, DOCX, or TXT file.");
}

function validateText(text: string, name: string, language: Language, metadata: DocumentHints): ParsedResume {
  const cleaned = text.replace(/\u0000/g, " ").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  if (cleaned.length < 30) {
    throw new Error(language === "ar"
      ? "لم يُعثر على نص كافٍ. قد يكون PDF ممسوحاً ضوئياً؛ الصق النص يدوياً أو استخدم نسخة قابلة للبحث."
      : "Not enough selectable text was found. This may be a scanned PDF; paste the text manually or use a searchable copy.");
  }
  return { text: cleaned, name, metadata };
}
