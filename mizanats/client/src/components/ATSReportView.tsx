import { AlertCircle, CheckCircle2, CircleHelp, FileText } from "lucide-react";
import type { CSSProperties } from "react";
import type { GeneralATSAudit } from "@shared/atsAudit";

type Props = { report: GeneralATSAudit; onReset: () => void };

const labels = {
  ar: {
    title: "فحص ATS عام", summary: "مؤشر وضوح السيرة", checks: "فحوص النص والبنية",
    good: "جيد", attention: "راجع هذا", neutral: "غير مقاس أو غير حاسم",
    goodCount: "مؤشرات واضحة", attentionCount: "تستحق المراجعة", neutralCount: "غير مقاسة",
    words: "كلمة تقريباً", characters: "حرف", methodology: "المنهجية والقيود",
    sources: "مصادر إرشادية", reset: "فحص سيرة أخرى", outOf: "من 100",
    scoreTitle: "مؤشر الفحوص المحسومة", scoreNote: "ليس درجة قبول ATS أو مطابقة لوظيفة.",
    assessed: "فحوص محسومة", coverage: "من 8 فحوص عامة", formula: "يُحسب بالتساوي من الفحوص التي أمكن تقييمها؛ الفحوص غير الحاسمة لا تدخل في الحساب.",
  },
  en: {
    title: "General ATS review", summary: "Resume readability index", checks: "Text and structure checks",
    good: "Clear", attention: "Review", neutral: "Not assessed or uncertain",
    goodCount: "Clear signals", attentionCount: "Review needed", neutralCount: "Not assessed",
    words: "approx. words", characters: "characters", methodology: "Method and limits",
    sources: "Guidance sources", reset: "Review another resume", outOf: "out of 100",
    scoreTitle: "Determinable-check index", scoreNote: "Not an ATS pass prediction or job-match score.",
    assessed: "checks assessed", coverage: "of 8 general checks", formula: "Equal-weighted across checks that could be assessed; inconclusive checks are excluded.",
  },
} as const;

function Status({ status, language }: { status: "good" | "attention" | "neutral"; language: "ar" | "en" }) {
  const Icon = status === "good" ? CheckCircle2 : status === "attention" ? AlertCircle : CircleHelp;
  return <span className={`status-pill status-${status}`}><Icon size={14} aria-hidden="true" />{labels[language][status]}</span>;
}

export default function ATSReportView({ report, onReset }: Props) {
  const language = report.language;
  const copy = labels[language];
  return <section className="report-section ats-report" id="report" aria-labelledby="ats-report-heading">
    <div className="report-heading-row">
      <div><div className="eyebrow"><span className="eyebrow-dot" />{copy.summary}</div><h2 id="ats-report-heading">{copy.title}</h2></div>
      <div className="engine-badge engine-local"><FileText size={15} />{language === "ar" ? "فحص محلي" : "Local review"}</div>
    </div>
    <div className="ats-summary-card">
      <div className="ats-score-layout">
        <div className="score-ring ats-score-ring" style={{ "--score-angle": `${report.score * 3.6}deg` } as CSSProperties}>
          <div className="score-ring-inner"><strong>{report.score}</strong><span>{copy.outOf}</span></div>
        </div>
        <div className="ats-score-copy">
          <strong>{copy.scoreTitle}</strong>
          <p>{report.assessedCount} {copy.assessed} {copy.coverage}</p>
          <small>{copy.scoreNote}</small>
        </div>
      </div>
      <p className="ats-score-formula">{copy.formula}</p>
      <div className="ats-summary-title"><FileText size={20} /><div><strong>{report.wordCount.toLocaleString(language === "ar" ? "ar" : "en")} {copy.words}</strong><span>{report.characterCount.toLocaleString(language === "ar" ? "ar" : "en")} {copy.characters}{report.sourceFormat ? ` · ${report.sourceFormat.toUpperCase()}` : ""}{report.pages ? ` · ${report.pages} ${language === "ar" ? "صفحة" : "pages"}` : ""}</span></div></div>
      <div className="ats-counts"><span className="count-good">{report.goodCount} {copy.goodCount}</span><span className="count-attention">{report.attentionCount} {copy.attentionCount}</span><span className="count-neutral">{report.unassessedCount} {copy.neutralCount}</span></div>
    </div>
    <div className="report-card ats-check-card"><div className="report-card-heading"><div><h3>{copy.checks}</h3><p>{language === "ar" ? "التنبيهات مبنية على النص المتاح فقط." : "Signals are based only on the available text."}</p></div></div>
      <div className="ats-check-list">{report.checks.map((item) => <article className="ats-check-row" key={item.id}>
        <Status status={item.status} language={language} />
        <div className="audit-content"><h4 dir="auto">{item.title}</h4><p dir="auto">{item.detail}</p>
          {item.evidence && <p className="evidence-line" dir="auto"><span>{language === "ar" ? "شاهد" : "Evidence"}:</span> “{item.evidence}”</p>}
          {item.recommendation && <p className="audit-recommendation" dir="auto">{item.recommendation}</p>}
        </div>
      </article>)}</div>
    </div>
    <details className="methodology-panel"><summary>{copy.methodology}</summary><div className="ats-limits">{report.limitations.map((item) => <p key={item}>{item}</p>)}
      <div className="ats-sources"><strong>{copy.sources}</strong><ul>
        <li><a href="https://support.greenhouse.io/hc/en-us/articles/205019689-Resume-parsing-with-non-English-languages" target="_blank" rel="noreferrer">Greenhouse: non-English parsing</a></li>
        <li><a href="https://help.lever.co/s/article/Understanding-Resume-Parsing" target="_blank" rel="noreferrer">Lever: resume parsing</a></li>
        <li><a href="https://capd.mit.edu/resources/make-your-resume-ats-friendly/" target="_blank" rel="noreferrer">MIT CAPD: ATS-friendly resumes</a></li>
        <li><a href="https://careers.umd.edu/find-jobs-internships/resumes-cover-letters/resume-how-to-guide" target="_blank" rel="noreferrer">University of Maryland: resume guidance</a></li>
      </ul></div>
    </div></details>
    <div className="report-actions"><button className="button-secondary" onClick={() => window.print()}>{language === "ar" ? "حفظ التقرير PDF" : "Save report as PDF"}</button><button className="button-primary" onClick={onReset}>{copy.reset}</button></div>
  </section>;
}
