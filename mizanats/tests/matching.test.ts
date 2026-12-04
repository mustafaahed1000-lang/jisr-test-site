import { describe, expect, it } from "vitest";
import { analyzeMatch, normalizeText } from "../client/src/lib/matcher";
import { buildLocalAudit } from "../client/src/lib/localAudit";
import { evidenceRelation } from "../server/evidenceValidation";
import { verifySkills } from "../server/resumeAi";

describe("bilingual matching and source evidence", () => {
  it("normalizes common Arabic letter and diacritic variants", () => {
    expect(normalizeText("إِدارةُ الْبَياناتِ")).toBe("ادارة البيانات");
  });

  it("matches English skills against Arabic evidence including attached conjunctions", () => {
    const resume = "محللة بيانات بخبرة 4 سنوات. بكالوريوس علوم الحاسب. استخدمت بايثون وSQL وPower BI لتحليل البيانات.";
    const job = "We need a data analyst with at least 3 years of experience. A Bachelor's degree is required. Skills: Python, SQL, Power BI, and data analysis.";
    const report = analyzeMatch(resume, job, "ar");
    const states = new Map(report.skills.map((skill) => [skill.id, skill.state]));
    expect(states.get("python")).toBe("matched");
    expect(states.get("sql")).toBe("matched");
    expect(states.get("power-bi")).toBe("matched");
    expect(states.get("data-analysis")).toBe("matched");
    expect(report.profileSignals.find((signal) => signal.id === "years")?.state).toBe("matched");
  });

  it("does not promote unrelated exact quotes into skill evidence", () => {
    expect(evidenceRelation("SQL", "Reduced report turnaround by 20% only")).toBe("none");
    const verified = verifySkills([{
      name: "SQL", status: "matched", priority: "required", jobMentions: 1, resumeMentions: 1,
      jobEvidence: "SQL is required.", resumeEvidence: "Reduced report turnaround by 20%.", explanation: "SQL appears in the resume.",
    }], "Reduced report turnaround by 20%.", "SQL is required.", "en");
    expect(verified[0]).toMatchObject({ status: "missing", resumeEvidence: "", resumeMentions: 0 });
  });

  it("keeps the local resume audit separate from job-specific assessment", () => {
    const report = buildLocalAudit("Data analyst with a master's degree and 4 years experience.", "Senior Data Analyst — SQL and reporting.", "en");
    expect(report.checks.find((item) => item.id === "contact")?.status).toBe("attention");
    expect(report.wordCount).toBeGreaterThan(0);
  });
});
