import { describe, expect, it } from "vitest";
import { buildGeneralATSAudit } from "../shared/atsAudit";

const resume = `Alex Morgan\nData Analyst | alex@example.com | +1 555 010 0123\n\nProfessional Summary\nAnalyst who improves reporting processes.\n\nWork Experience\nData Analyst — Northstar\nJan 2021 – Dec 2024\nReduced reporting time by 30%.\n\nEducation\nBachelor of Science, 2018\n\nSkills\nSQL, Python, Power BI`;

describe("general ATS review", () => {
  it("reports a transparent /100 indicator and assessed-check coverage, not a universal ATS score", () => {
    const report = buildGeneralATSAudit(resume, "en", { format: "docx", hasTables: false });
    expect(report.kind).toBe("general-ats");
    expect(report.checks).toHaveLength(8);
    expect(report.goodCount + report.attentionCount + report.unassessedCount).toBe(report.checks.length);
    expect(report.assessedCount).toBe(report.goodCount + report.attentionCount);
    expect(report.unassessedCount).toBeGreaterThan(0);
    expect(report.score).toBe(Math.round((report.goodCount / report.assessedCount) * 100));
    expect(report.score).toBeGreaterThanOrEqual(0);
    expect(report.score).toBeLessThanOrEqual(100);
    expect(report.limitations.some((item) => item.includes("vary by platform"))).toBe(true);
  });

  it("calculates score only from determinable checks and keeps uncertainty out of the denominator", () => {
    const report = buildGeneralATSAudit("Short resume with no contact details.", "en", { format: "pasted" });
    expect(report.score).toBe(Math.round((report.goodCount / report.assessedCount) * 100));
    expect(report.score).toBe(0);
    expect(report.assessedCount + report.unassessedCount).toBe(8);
  });

  it("detects bilingual section names and recognizable job dates", () => {
    const arabic = "سارة مثال\nsara@example.com | +966 50 123 4567\nالخبرة المهنية\nمحللة بيانات، يناير 2021 - ديسمبر 2024\nخفضت وقت التقارير بنسبة 20%\nالتعليم\nبكالوريوس، 2019\nالمهارات\nSQL وPython";
    const report = buildGeneralATSAudit(arabic, "ar", { format: "pasted" });
    expect(report.checks.find((item) => item.id === "experience-dates")?.status).toBe("good");
    expect(report.checks.find((item) => item.id === "contact")?.status).toBe("good");
    expect(report.checks.find((item) => item.id === "sections")?.status).toBe("good");
  });

  it("does not treat education years as employment dates", () => {
    const report = buildGeneralATSAudit("Mina Example\nEducation\nBachelor of Arts, 2018\nSkills\nWriting", "en");
    expect(report.checks.find((item) => item.id === "experience-dates")?.status).toBe("attention");
  });

  it("recognizes Arabic-Indic year digits in an Arabic experience section", () => {
    const report = buildGeneralATSAudit("هند مثال\nالخبرة المهنية\nمحللة بيانات، يناير ٢٠٢١ - ديسمبر ٢٠٢٤\nالتعليم\nبكالوريوس ٢٠٢٠", "ar");
    expect(report.checks.find((item) => item.id === "experience-dates")?.status).toBe("good");
  });

  it("marks visual layout as unassessed when only pasted text is provided", () => {
    const report = buildGeneralATSAudit(resume, "en", { format: "pasted" });
    expect(report.checks.find((item) => item.id === "layout")?.status).toBe("neutral");
    expect(report.checks.find((item) => item.id === "layout")?.detail).toContain("pasted text");
  });
});
