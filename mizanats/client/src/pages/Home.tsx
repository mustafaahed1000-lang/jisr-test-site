import { useEffect, useRef, useState } from "react";
import { ArrowDown, Check, FileText, Globe2, LockKeyhole, Loader2, Sparkles, Upload, X } from "lucide-react";
import type { GeneralATSAudit, DocumentHints } from "@shared/atsAudit";
import type { AiMatchReport } from "@shared/resumeAi";
import ATSReportView from "@/components/ATSReportView";
import ReportView from "@/components/ReportView";
import { buildGeneralATSAudit } from "@shared/atsAudit";
import { extractResumeText } from "@/lib/fileParser";
import { getCopy } from "@/lib/i18n";
import { buildLocalAudit } from "@/lib/localAudit";
import { analyzeMatch, type Language, type MatchReport } from "@/lib/matcher";

const SAMPLES: Record<Language, { resume: string; job: string }> = {
  ar: {
    resume: "أحمد سالم\nمحلل بيانات | الرياض | ahmad@example.com | +966 55 123 4567\n\nالملخص المهني\nمحلل بيانات بخبرة 4 سنوات في تحويل البيانات إلى رؤى تساعد فرق الأعمال على اتخاذ القرار.\n\nالخبرة المهنية\nمحلل بيانات — شركة النور | يناير 2021 – ديسمبر 2024\n• بنيت لوحات معلومات باستخدام Power BI وExcel لمتابعة مؤشرات الأداء.\n• استخدمت SQL وPython لتنظيف البيانات وإجراء التحليل الإحصائي، مما خفّض وقت إعداد التقارير بنسبة 30%.\n• تعاونت مع فرق المنتج والتسويق وشرحت النتائج لأصحاب المصلحة.\n\nالتعليم\nبكالوريوس في علوم الحاسب — جامعة الرياض، 2020\n\nالمهارات\nتحليل البيانات، SQL، Python، Excel، Power BI، الإحصاء، التواصل، إدارة المشاريع",
    job: "نبحث عن محلل بيانات للانضمام إلى فريق الأعمال.\n\nالمتطلبات الأساسية:\n• بكالوريوس في علوم الحاسب أو الإحصاء أو مجال ذي صلة.\n• خبرة لا تقل عن 3 سنوات في تحليل البيانات.\n• إجادة SQL وPython وPower BI أو Tableau وExcel.\n• خبرة في تنظيف البيانات وتصوّر البيانات والتحليل الإحصائي.\n• قدرة على التواصل والتعاون مع أصحاب المصلحة وتحويل النتائج إلى توصيات.\n\nيفضل امتلاك خبرة في بناء لوحات المعلومات وإعداد مؤشرات الأداء الرئيسية والعمل مع فرق متعددة التخصصات.",
  },
  en: {
    resume: "Alex Morgan\nData Analyst | London | alex@example.com | +44 20 1234 5678\n\nProfessional Summary\nData analyst with 4 years of experience turning business data into actionable insights.\n\nWork Experience\nData Analyst — Northstar | Jan 2021 – Dec 2024\n• Built Power BI and Excel dashboards to track key performance indicators.\n• Used SQL and Python to clean data and run statistical analysis, reducing reporting time by 30%.\n• Partnered with product and marketing teams and presented findings to stakeholders.\n\nEducation\nBachelor’s degree in Computer Science — London University, 2020\n\nSkills\nData analysis, SQL, Python, Excel, Power BI, statistics, communication, project management",
    job: "We are hiring a Data Analyst to join our business team.\n\nCore requirements:\n• Bachelor’s degree in Computer Science, Statistics, or a related field.\n• At least 3 years of experience in data analysis.\n• Proficiency in SQL, Python, Power BI or Tableau, and Excel.\n• Experience with data cleaning, data visualization, and statistical analysis.\n• Strong communication and stakeholder collaboration; ability to turn findings into recommendations.\n\nPreferred: experience building dashboards, tracking key performance indicators, and working with cross-functional teams.",
  },
};

type Mode = "match" | "ats";

export default function Home() {
  const [language, setLanguage] = useState<Language>("ar");
  const [mode, setMode] = useState<Mode>("match");
  const [resumeText, setResumeText] = useState("");
  const [jobText, setJobText] = useState("");
  const [fileName, setFileName] = useState("");
  const [documentHints, setDocumentHints] = useState<DocumentHints>({});
  const [fileBusy, setFileBusy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [localReport, setLocalReport] = useState<MatchReport | null>(null);
  const [aiReport, setAiReport] = useState<AiMatchReport | null>(null);
  const [audit, setAudit] = useState<ReturnType<typeof buildLocalAudit> | null>(null);
  const [atsReport, setAtsReport] = useState<GeneralATSAudit | null>(null);
  const [showConsent, setShowConsent] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const resumeInput = useRef<HTMLInputElement>(null);
  const reportRef = useRef<HTMLDivElement>(null);
  const copy = getCopy(language);
  const ready = resumeText.trim().length >= 30 && (mode === "ats" || jobText.trim().length >= 30);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  }, [language]);

  useEffect(() => {
    if (aiReport || localReport || atsReport) {
      window.setTimeout(() => reportRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 90);
    }
  }, [aiReport, localReport, atsReport]);

  const clearReports = () => {
    setAiReport(null);
    setLocalReport(null);
    setAudit(null);
    setAtsReport(null);
    setError("");
  };

  const validate = () => {
    if (!ready) {
      setError(mode === "ats"
        ? (language === "ar" ? "أدخل 30 حرفاً على الأقل من السيرة الذاتية." : "Enter at least 30 characters of resume text.")
        : copy.invalidInputs);
      return false;
    }
    if (resumeText.length > 30000 || jobText.length > 20000) {
      setError(language === "ar" ? "اختصر النصين: الحد الأقصى 30,000 حرف للسيرة و20,000 حرف للوصف." : "Please shorten the texts: the limit is 30,000 resume characters and 20,000 job-description characters.");
      return false;
    }
    setError("");
    return true;
  };

  const runLocalMatch = () => {
    if (!validate()) return;
    clearReports();
    setLocalReport(analyzeMatch(resumeText, jobText, language));
    setAudit(buildLocalAudit(resumeText, jobText, language));
    setNotice(language === "ar" ? "تم الفحص محلياً في المتصفح؛ لم يُرسل النص إلى الخادم أو الذكاء الاصطناعي." : "Checked locally in your browser; the text was not sent to the server or AI.");
  };

  const runATS = () => {
    if (!validate()) return;
    clearReports();
    setAtsReport(buildGeneralATSAudit(resumeText, language, documentHints));
    setNotice(language === "ar" ? "اكتمل الفحص العام محلياً في المتصفح؛ لم يُرسل النص إلى الخادم أو الذكاء الاصطناعي." : "The general review ran locally in your browser; the text was not sent to the server or AI.");
  };

  const requestAi = () => {
    if (!validate()) return;
    setShowConsent(true);
  };

  const confirmAi = async () => {
    if (busy) return;
    setShowConsent(false);
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const response = await fetch("/api/internal/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ resumeText, jobDescription: jobText, language, consent: true }),
      });
      const payload = await response.json().catch(() => null) as { ok?: boolean; data?: AiMatchReport } | null;
      if (!response.ok || !payload?.ok || !payload.data) throw new Error("analysis_unavailable");
      setAiReport(payload.data);
      setLocalReport(null);
      setAudit(null);
    } catch {
      setAiReport(null);
      setLocalReport(analyzeMatch(resumeText, jobText, language));
      setAudit(buildLocalAudit(resumeText, jobText, language));
      setError(copy.analyzeError);
    } finally {
      setBusy(false);
    }
  };

  const handleFile = async (file?: File) => {
    if (!file) return;
    setError("");
    setNotice("");
    setFileBusy(true);
    try {
      const parsed = await extractResumeText(file, language);
      setResumeText(parsed.text);
      setFileName(parsed.name);
      setDocumentHints(parsed.metadata);
      clearReports();
      setNotice(language === "ar" ? `استُخرج النص محلياً من ${parsed.name}. راجعه وعدّله قبل الفحص.` : `Text extracted locally from ${parsed.name}. Review and edit it before scanning.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : copy.analyzeError);
    } finally {
      setFileBusy(false);
      if (resumeInput.current) resumeInput.current.value = "";
    }
  };

  const loadSample = () => {
    const sample = SAMPLES[language];
    setResumeText(sample.resume);
    setJobText(sample.job);
    setDocumentHints({ format: "pasted" });
    setFileName("");
    clearReports();
    setNotice(copy.sampleLoaded);
  };

  const reset = () => {
    setResumeText("");
    setJobText("");
    setFileName("");
    setDocumentHints({});
    setError("");
    setNotice("");
    clearReports();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const changeLanguage = (next: Language) => {
    if (next === language) return;
    setLanguage(next);
    clearReports();
    setError("");
    setNotice("");
  };

  const changeMode = (next: Mode) => {
    if (next === mode) return;
    setMode(next);
    clearReports();
    setError("");
    setNotice("");
  };

  return <div className="app-shell" dir={language === "ar" ? "rtl" : "ltr"}>
    <header className="topbar">
      <a className="brand-lockup" href="#top" aria-label={copy.brand}>
        <span className="brand-symbol"><span /><span /><span /></span>
        <span className="brand-text"><strong>{copy.brand}</strong><small>{copy.brandSub}</small></span>
      </a>
      <nav className="top-nav"><a href="#scan"><span className="nav-dot" />{copy.navScan}</a><span className="top-nav-divider" />
        <div className="language-switch" aria-label="Language">
          <button className={language === "ar" ? "active" : ""} onClick={() => changeLanguage("ar")} aria-pressed={language === "ar"}>عربي</button>
          <button className={language === "en" ? "active" : ""} onClick={() => changeLanguage("en")} aria-pressed={language === "en"}>EN</button>
        </div>
      </nav>
    </header>

    <main id="top">
      <section className="hero-section">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" />{language === "ar" ? "تحليل واضح، بلا وعود مضللة" : "Clear analysis, without false promises"}</div>
          <h1>{language === "ar" ? "افهم سيرتك قبل أن تتقدم." : "Understand your resume before you apply."}</h1>
          <p>{language === "ar" ? "افحص بنيتها العامة، أو قارنها بإعلان وظيفة بالعربية أو الإنجليزية — مع شواهد واضحة وخيارات تحافظ على خصوصيتك." : "Review its general structure or compare it with an Arabic or English job post—with evidence and privacy-first options."}</p>
          <div className="hero-note"><LockKeyhole size={15} /><span>{language === "ar" ? "الفحص المحلي يبقى في متصفحك" : "Local checks stay in your browser"}</span><span className="hero-note-separator" /> <span>{copy.aiModeNote}</span></div>
        </div>
        <div className="hero-mark" aria-hidden="true"><div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" /><div className="hero-mark-core"><span>CV</span><span>↔</span><span>{language === "ar" ? "فرصة" : "ROLE"}</span></div><i className="hero-star star-one" /><i className="hero-star star-two" /></div>
      </section>

      <section className="scan-section" id="scan">
        <div className="section-heading"><div><span className="step-chip">01</span><div><h2>{language === "ar" ? "اختر نوع الفحص" : "Choose a review mode"}</h2><p>{language === "ar" ? "مساران مستقلان؛ لن نطلب وصف وظيفة للفحص العام." : "Two distinct paths; the general review does not require a job description."}</p></div></div><button className="sample-button" onClick={loadSample}><Sparkles size={15} />{copy.sample}</button></div>
        <div className="mode-switch" role="tablist" aria-label={language === "ar" ? "نوع الفحص" : "Review mode"}>
          <button role="tab" aria-selected={mode === "match"} className={mode === "match" ? "active" : ""} onClick={() => changeMode("match")}><Globe2 size={17} /><span><strong>{language === "ar" ? "مطابقة مع وظيفة" : "Match a job"}</strong><small>{language === "ar" ? "تحليل السيرة مقابل وصف الوظيفة" : "Compare resume with a job post"}</small></span></button>
          <button role="tab" aria-selected={mode === "ats"} className={mode === "ats" ? "active" : ""} onClick={() => changeMode("ats")}><FileText size={17} /><span><strong>{language === "ar" ? "فحص ATS عام" : "General ATS review"}</strong><small>{language === "ar" ? "لا يحتاج وصف وظيفة ولا يرسل نصاً" : "No job description; no text is sent"}</small></span></button>
        </div>
        <div className="input-grid">
          <div className="input-card">
            <div className="field-top"><label htmlFor="resume-text"><span className="field-icon"><FileText size={17} /></span>{copy.resumeLabel}</label><span className="char-count">{resumeText.length.toLocaleString(language === "ar" ? "ar" : "en")} {copy.characters}</span></div>
            <textarea id="resume-text" value={resumeText} onChange={(event) => { setResumeText(event.target.value); clearReports(); }} placeholder={copy.resumePlaceholder} dir="auto" spellCheck aria-describedby="resume-tip" />
            <div className={`dropzone ${dragging ? "dropzone-active" : ""}`} onClick={() => resumeInput.current?.click()} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); void handleFile(event.dataTransfer.files[0]); }} role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") resumeInput.current?.click(); }}>
              {fileBusy ? <Loader2 className="spin" size={18} /> : <Upload size={18} />}
              <span><strong>{fileBusy ? copy.extracting : fileName || copy.upload}</strong><small>{copy.fileTypes}</small></span>
              {fileName && <button className="remove-file" aria-label={copy.removeFile} onClick={(event) => { event.stopPropagation(); setFileName(""); setDocumentHints({}); }}><X size={15} /></button>}
            </div>
            <input ref={resumeInput} className="visually-hidden" type="file" accept=".pdf,.docx,.txt" onChange={(event) => void handleFile(event.target.files?.[0])} />
            <p id="resume-tip" className="field-tip"><LockKeyhole size={13} />{language === "ar" ? "يُستخرج النص في متصفحك ويُعرض هنا لتراجعه قبل الفحص." : "Text is extracted in your browser and shown here for review before scanning."}</p>
          </div>
          {mode === "match" ? <div className="input-card">
            <div className="field-top"><label htmlFor="job-text"><span className="field-icon field-icon-blue"><FileText size={17} /></span>{copy.jobLabel}</label><span className="char-count">{jobText.length.toLocaleString(language === "ar" ? "ar" : "en")} {copy.characters}</span></div>
            <textarea id="job-text" value={jobText} onChange={(event) => { setJobText(event.target.value); clearReports(); }} placeholder={copy.jobPlaceholder} dir="auto" spellCheck />
            <div className="job-helper"><span className="helper-dot" /><span>{copy.jobTip}</span></div>
            <div className="job-helper helper-subtle"><Globe2 size={14} /><span>{language === "ar" ? "يمكن أن تكون السيرة والإعلان بلغتين مختلفتين." : "The resume and job post can be in different languages."}</span></div>
          </div> : <div className="input-card ats-explainer">
            <div className="field-top"><label><span className="field-icon field-icon-blue"><FileText size={17} /></span>{language === "ar" ? "ما الذي سيفحصه ميزان؟" : "What Mizan checks"}</label></div>
            <ul>{(language === "ar" ? ["قابلية استخراج النص وعلامات ترتيب القراءة", "التواصل والعناوين والتواريخ والتعليم والخبرة", "مؤشرات عامة وليست درجة لفرصة مجهولة"] : ["Extractable text and reading-order signals", "Contact details, headings, dates, education and experience", "General signals—not a score for an unknown role"]).map((item) => <li key={item}><Check size={15} />{item}</li>)}</ul>
            <div className="job-helper helper-subtle"><LockKeyhole size={14} /><span>{language === "ar" ? "هذا الفحص محلي بالكامل، من دون رفع النص أو استخدام الذكاء الاصطناعي." : "This check is fully local; text is not uploaded or sent to AI."}</span></div>
          </div>}
        </div>
        {error && <p className="alert-message" role="alert">{error}</p>}
        {notice && <p className="notice-message" role="status"><Check size={15} />{notice}</p>}
        <div className="scan-actions">
          <div className="action-copy"><span className="action-lock"><LockKeyhole size={15} /></span><span>{mode === "ats" ? (language === "ar" ? "فحص ATS عام محلي؛ لا يحتاج موافقة AI." : "Local ATS review; AI consent is not needed.") : copy.aiHint}</span></div>
          <div className="action-buttons">
            {mode === "ats" ? <button className="button-primary" onClick={runATS} disabled={!ready || fileBusy || busy}><FileText size={17} />{language === "ar" ? "افحص السيرة" : "Review resume"}</button> : <>
              <button className="button-secondary" onClick={runLocalMatch} disabled={!ready || fileBusy || busy}><FileText size={17} />{copy.analyzeLocal}</button>
              <button className="button-primary" onClick={requestAi} disabled={!ready || fileBusy || busy}>{busy ? <><Loader2 className="spin" size={17} />{copy.analyzing}</> : <><Sparkles size={17} />{copy.analyzeAi}<ArrowDown className="button-arrow" size={15} /></>}</button>
            </>}
          </div>
        </div>
      </section>

      <div ref={reportRef}>
        {atsReport && <ATSReportView report={atsReport} onReset={reset} />}
        {(aiReport || localReport) && <ReportView language={language} aiReport={aiReport} localReport={localReport} localSearchability={audit?.checks ?? []} localRecruiterTips={audit?.tips ?? []} onReset={reset} />}
      </div>
    </main>

    <footer className="site-footer"><div className="footer-brand"><span className="brand-symbol small"><span /><span /><span /></span><span>{copy.footer}</span><a className="footer-api" href="/api/v1/openapi.json" target="_blank" rel="noreferrer">API</a></div><span className="footer-disclaimer">{language === "ar" ? "تحليل إرشادي فقط — لا يضمن قبول ATS أو قرار توظيف." : "Guidance only—no guarantee of ATS acceptance or hiring outcomes."}</span></footer>

    {showConsent && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowConsent(false); }}>
      <section className="consent-modal" role="dialog" aria-modal="true" aria-labelledby="consent-heading" dir={language === "ar" ? "rtl" : "ltr"}>
        <button className="modal-close" onClick={() => setShowConsent(false)} aria-label={copy.cancel}><X size={18} /></button>
        <div className="modal-icon"><LockKeyhole size={22} /></div>
        <h2 id="consent-heading">{copy.consentTitle}</h2><p>{copy.consentBody}</p>
        <div className="consent-data"><FileText size={16} /><span>{language === "ar" ? `السيرة الذاتية (${resumeText.length.toLocaleString()} حرف)` : `Resume (${resumeText.length.toLocaleString()} characters)`}</span><span className="consent-plus">+</span><span>{language === "ar" ? `وصف الوظيفة (${jobText.length.toLocaleString()} حرف)` : `Job post (${jobText.length.toLocaleString()} characters)`}</span></div>
        <p className="consent-note">{copy.consentNote}</p>
        <div className="modal-actions"><button className="button-secondary" onClick={() => setShowConsent(false)}>{copy.cancel}</button><button className="button-primary" onClick={() => void confirmAi()}>{copy.consentSend}</button></div>
      </section>
    </div>}
  </div>;
}
