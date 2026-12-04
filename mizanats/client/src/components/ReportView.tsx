import { AlertCircle, CheckCircle2, ChevronDown, CircleHelp, FileText, Sparkles, Target } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import type { AiMatchReport } from "@shared/resumeAi";
import type { MatchItem, MatchReport, Language, MatchState } from "@/lib/matcher";
import type { LocalAuditItem } from "@/lib/localAudit";
import { getCopy } from "@/lib/i18n";

type AiSkill = AiMatchReport["hardSkills"][number];
type AiCheck = AiMatchReport["searchability"][number];

type Props = {
  language: Language;
  aiReport: AiMatchReport | null;
  localReport: MatchReport | null;
  localSearchability: LocalAuditItem[];
  localRecruiterTips: LocalAuditItem[];
  onReset: () => void;
};

function StatusBadge({ state, language }: { state: MatchState | "good" | "attention" | "neutral"; language: Language }) {
  const labels = {
    ar: { matched: "موجود", partial: "جزئي", missing: "ناقص", good: "جيد", attention: "يحتاج انتباهاً", neutral: "غير محدد" },
    en: { matched: "Matched", partial: "Partial", missing: "Missing", good: "Good", attention: "Needs attention", neutral: "Not assessed" },
  }[language];
  const Icon = state === "matched" || state === "good" ? CheckCircle2 : state === "missing" || state === "attention" ? AlertCircle : CircleHelp;
  return <span className={`status-pill status-${state}`}><Icon size={14} aria-hidden="true" />{labels[state]}</span>;
}

function SkillRows({ items, language }: { items: Array<AiSkill | MatchItem>; language: Language }) {
  const copy = getCopy(language);
  if (!items.length) return <p className="empty-state">{copy.noItems}</p>;
  return <div className="skill-list">
    {items.map((item, index) => {
      const isSemantic = "name" in item;
      const semantic = isSemantic ? item : null;
      const label = isSemantic ? item.name : item.label;
      const state = isSemantic ? item.status : item.state;
      const resumeEvidence = isSemantic ? item.resumeEvidence : item.evidence;
      const jobEvidence = isSemantic ? item.jobEvidence : undefined;
      const itemKey = isSemantic ? `${item.name}-${index}` : item.id;
      return <article className="skill-row" key={itemKey}>
        <div className="skill-row-main">
          <div className="skill-name-line"><strong dir="auto">{label}</strong><StatusBadge state={state} language={language} /></div>
          {semantic?.explanation && <p className="skill-explanation" dir="auto">{semantic.explanation}</p>}
          {resumeEvidence ? <p className="evidence-line" dir="auto"><span>{copy.evidence}:</span> “{resumeEvidence}”</p> : <p className="evidence-line evidence-missing">{copy.noEvidence}</p>}
          {jobEvidence && <p className="evidence-line" dir="auto"><span>{copy.jobEvidence}:</span> “{jobEvidence}”</p>}
        </div>
        {semantic && <div className="mention-counts"><span>{copy.jobMentions}<b>{semantic.jobMentions}</b></span><span>{copy.resumeMentions}<b>{semantic.resumeMentions}</b></span></div>}
      </article>;
    })}
  </div>;
}

function AuditList({ items, language }: { items: AiCheck[] | LocalAuditItem[]; language: Language }) {
  const copy = getCopy(language);
  if (!items.length) return <p className="empty-state">{copy.noItems}</p>;
  return <div className="audit-list">{items.map((item) => <article className="audit-row" key={item.title}>
    <StatusBadge state={item.status} language={language} />
    <div className="audit-content"><h4 dir="auto">{item.title}</h4><p dir="auto">{item.detail}</p>
      {"evidence" in item && item.evidence && <p className="evidence-line" dir="auto"><span>{copy.evidence}:</span> “{item.evidence}”</p>}
      {item.recommendation && <p className="audit-recommendation" dir="auto">{item.recommendation}</p>}
    </div>
  </article>)}</div>;
}

function scoreTitle(score: number, language: Language) {
  if (score >= 75) return language === "ar" ? "تطابق قوي" : "Strong match";
  if (score >= 50) return language === "ar" ? "تطابق متوسط" : "Moderate match";
  return language === "ar" ? "يحتاج إلى تحسين" : "Room to improve";
}

export default function ReportView({ language, aiReport, localReport, localSearchability, localRecruiterTips, onReset }: Props) {
  const copy = getCopy(language);
  const isAi = Boolean(aiReport);
  const score = aiReport?.overallScore ?? localReport?.score ?? 0;
  const localHard = localReport?.skills.filter((item) => !["communication", "leadership", "teamwork", "problem-solving", "negotiation"].includes(item.id)) ?? [];
  const localSoft = localReport?.skills.filter((item) => ["communication", "leadership", "teamwork", "problem-solving", "negotiation"].includes(item.id)) ?? [];
  const aiCategories = aiReport?.scoreBreakdown;
  const categoryCards = aiCategories
      ? [
        { title: copy.hardSkills, score: aiCategories.hardSkills, icon: <Target size={17} /> },
        { title: copy.softSkills, score: aiCategories.softSkills, icon: <Sparkles size={17} /> },
        { title: copy.keywords, score: aiCategories.keywords, icon: <FileText size={17} /> },
        { title: copy.requirements, score: aiCategories.requirements, icon: <FileText size={17} /> },
        { title: copy.experienceEducation, score: aiCategories.experienceEducation, icon: <Target size={17} /> },
        { title: copy.searchability, score: aiCategories.searchability, icon: <SearchIcon /> },
      ]
    : (localReport?.categories ?? []).filter((category) => category.score !== null).map((category) => ({
        title: category.id === "skills" ? copy.hardSkills : category.id === "keywords" ? copy.keywords : category.id === "requirements" ? copy.requirements : copy.experienceEducation,
        score: category.score ?? 0,
        icon: <Target size={17} />,
      }));
  const summary = aiReport?.summary ?? (localReport
    ? language === "ar"
      ? `تطابقك المحلي التقديري ${score} من 100. فُحصت ${localReport.skills.length} مهارة معروفة و${localReport.requirements.length} متطلباً من نص الإعلان. المطابقة الدلالية المحلية محدودة؛ استخدم التحليل الذكي لمقارنة المعنى بين اللغتين.`
      : `Your estimated local match is ${score}/100. We checked ${localReport.skills.length} known skills and ${localReport.requirements.length} requirements. Local semantic matching is limited; use AI analysis for broader cross-language meaning.`
    : "");

  return <section className="report-section" id="report" aria-labelledby="report-heading">
    <div className="report-heading-row">
      <div><div className="eyebrow"><span className="eyebrow-dot" />{copy.reportTitle}</div><h2 id="report-heading">{copy.reportTitle}</h2></div>
      <div className={`engine-badge ${isAi ? "engine-ai" : "engine-local"}`}>{isAi ? <Sparkles size={15} /> : <FileText size={15} />}{isAi ? copy.aiBadge : copy.localBadge}</div>
    </div>

    <div className="report-overview">
      <div className="score-block">
        <div className="score-ring" style={{ "--score-angle": `${score * 3.6}deg` } as CSSProperties}>
          <div className="score-ring-inner"><strong>{score}</strong><span>{copy.scoreOutOf}</span></div>
        </div>
        <div className="score-copy"><span>{copy.scoreLabel}</span><h3>{scoreTitle(score, language)}</h3><p>{language === "ar" ? "درجة إرشادية مبنية على النصين المدخلين" : "A guidance score based on the two submitted texts"}</p></div>
      </div>
      <p className="executive-summary" dir="auto">{summary}</p>
      <div className="category-grid">
        {categoryCards.map((item) => item.score === null ? null : <div className="category-tile" key={item.title}>
          <div className="category-tile-icon">{item.icon}</div><span>{item.title}</span><strong>{item.score}<small>%</small></strong>
          <div className="mini-bar"><i style={{ width: `${item.score}%` }} /></div>
        </div>)}
      </div>
    </div>

    <div className="report-highlights-grid">
      <div className="insight-card insight-positive"><div className="insight-title"><CheckCircle2 size={17} /><h3>{copy.strengths}</h3></div>
        {((aiReport?.strengths ?? localReport?.strengths) ?? []).length ? <ul>{(aiReport?.strengths ?? localReport?.strengths ?? []).slice(0, 5).map((item, index) => <li key={`${item}-${index}`} dir="auto">{item}</li>)}</ul> : <p className="empty-state">{copy.noItems}</p>}
      </div>
      <div className="insight-card insight-warning"><div className="insight-title"><AlertCircle size={17} /><h3>{copy.gaps}</h3></div>
        {((aiReport?.gaps ?? localReport?.gaps) ?? []).length ? <ul>{(aiReport?.gaps ?? localReport?.gaps ?? []).slice(0, 5).map((item, index) => <li key={`${item}-${index}`} dir="auto">{item}</li>)}</ul> : <p className="empty-state">{copy.noItems}</p>}
      </div>
    </div>

    <div className="report-two-columns">
      <ReportCard title={copy.hardSkills} sub={copy.skillsSub} score={aiCategories?.hardSkills ?? localReport?.categories.find((item) => item.id === "skills")?.score ?? null}>
        <SkillRows items={aiReport?.hardSkills ?? localHard} language={language} />
      </ReportCard>
      <ReportCard title={copy.softSkills} sub={copy.skillsSub} score={aiCategories?.softSkills ?? (localSoft.length ? Math.round(localSoft.filter((x) => x.state === "matched").length / localSoft.length * 100) : null)}>
        <SkillRows items={aiReport?.softSkills ?? localSoft} language={language} />
      </ReportCard>
    </div>

    <div className="report-two-columns">
      <ReportCard title={copy.requirements} sub={language === "ar" ? "مطابقة المتطلبات مع الدليل الظاهر" : "Requirements mapped to visible evidence"} score={aiCategories?.requirements ?? localReport?.categories.find((item) => item.id === "requirements")?.score ?? null}>
        {aiReport?.requirements?.length ? <div className="requirement-list">{aiReport.requirements.map((item, index) => <article className="requirement-row" key={`${item.requirement}-${index}`}>
          <div className="requirement-head"><StatusBadge state={item.status} language={language} /><strong dir="auto">{item.requirement}</strong></div>
          {item.resumeEvidence && <p className="evidence-line" dir="auto"><span>{copy.evidence}:</span> “{item.resumeEvidence}”</p>}
          <p className="skill-explanation" dir="auto">{item.explanation}</p>
        </article>)}</div> : <SkillRows items={localReport?.requirements.map((item) => ({ id: item.id, label: item.text, state: item.state, evidence: item.evidence })) ?? []} language={language} />}
      </ReportCard>
      <ReportCard title={copy.keywords} sub={language === "ar" ? "مصطلحات متكررة أو مهمة في الإعلان" : "Terms that matter in the job description"} score={aiCategories?.keywords ?? localReport?.categories.find((item) => item.id === "keywords")?.score ?? null}>
        <SkillRows items={aiReport?.keywords ?? localReport?.keywords ?? []} language={language} />
      </ReportCard>
    </div>

    <div className="report-two-columns">
      <ReportCard title={copy.searchability} sub={language === "ar" ? "هل يستطيع نظام التوظيف قراءة المعلومات الأساسية؟" : "Can an ATS read the essentials?"} score={aiCategories?.searchability ?? null}>
        <AuditList items={aiReport?.searchability ?? localSearchability} language={language} />
      </ReportCard>
      <ReportCard title={copy.recruiterTips} sub={language === "ar" ? "إشارات عملية لجعل الأثر أوضح للقارئ" : "Practical signals that help recruiters scan your resume"} score={null}>
        <AuditList items={aiReport?.recruiterTips ?? localRecruiterTips} language={language} />
      </ReportCard>
    </div>

    <div className="recommendation-panel">
      <div className="recommendation-heading"><Sparkles size={18} /><div><h3>{copy.recommendations}</h3><p>{copy.recommendationDisclaimer}</p></div></div>
      <ol>{(aiReport?.recommendations ?? localReport?.recommendations ?? []).slice(0, 6).map((item, index) => <li key={`${item}-${index}`} dir="auto"><span>{String(index + 1).padStart(2, "0")}</span>{item}</li>)}</ol>
    </div>

    {aiReport?.confidenceNotes.length ? <details className="confidence-notes"><summary>{copy.confidenceNotes}<ChevronDown size={16} /></summary><ul>{aiReport.confidenceNotes.map((item, index) => <li key={index} dir="auto">{item}</li>)}</ul></details> : null}
    <details className="methodology-panel"><summary>{copy.methodology}<ChevronDown size={16} /></summary><p>{copy.methodologyText}</p><p className="method-warning">{isAi ? (language === "ar" ? "الذكاء الاصطناعي يساعد على تفسير المعنى، لكنه قد يخطئ؛ راجع الشواهد قبل تعديل سيرتك." : "AI can interpret meaning but may be wrong; review evidence before editing your resume.") : copy.localModeNote}</p></details>
    <div className="report-actions"><button className="button-secondary" onClick={() => window.print()}>{copy.print}</button><button className="button-primary" onClick={onReset}>{copy.reportNew}</button></div>
  </section>;
}

function SearchIcon() {
  return <Target size={17} />;
}

function ReportCard({ title, sub, score, children }: { title: string; sub: string; score: number | null; children: ReactNode }) {
  return <section className="report-card">
    <div className="report-card-heading"><div><h3>{title}</h3><p>{sub}</p></div>{score !== null && <span className="section-score">{score}%</span>}</div>
    <div className="report-card-content">{children}</div>
  </section>;
}
