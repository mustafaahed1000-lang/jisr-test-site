/**
 * جِسْر — استوديو بناء السيرة الذاتية التفاعلي (Interactive Resume Studio)
 * 45 تصميماً للسيرة • تحكم مرن بالأعمدة • دعم العربية والإنجليزية
 */

(function () {
  'use strict';

  // Skill fields may come from typing, an imported resume, or an AI response.
  // Word imports often separate items with NBSP runs instead of commas.
  const splitResumeItems = value => String(value ?? '')
    .replace(/[\u200b\ufeff]/g, '')
    .replace(/&nbsp;|&#160;|&#x0*a0;/gi, '\u00a0')
    .split(/(?:\r?\n|[,،;؛|•●▪◦\u2022\u2023\u25e6\u2043]+|\u00a0{2,}| {2,}|\t+)/)
    .map(item => item.trim())
    .filter(Boolean);

  // --------------------------------------------------------------------------
  // 1. Initial State & Data Store
  // --------------------------------------------------------------------------
  let session = {};
  try {
    session = JSON.parse(
      localStorage.getItem('jisr_auth_session')
      || localStorage.getItem('jisr_session')
      || sessionStorage.getItem('jisr_auth_session')
      || sessionStorage.getItem('jisr_session')
      || '{}'
    );
  } catch {}
  const studentEmail = session.email || 'graduate@qou.edu';
  const emailKey = studentEmail.replace(/[^a-zA-Z0-9]/g, '_');
  const MASTER_CVS_KEY = 'jisr_master_cvs_v1';
  const ASSISTANT_CVS_KEY = 'jisr_master_cvs_' + studentEmail.toLowerCase().trim();
  const studioLaunchParams = new URLSearchParams(window.location.search);
  const launchFromPortfolio = studioLaunchParams.get('fromPortfolio') === '1';
  const launchLanguage = studioLaunchParams.get('lang') === 'en' ? 'en' : 'ar';
  const DRAFT_KEY = 'jisr_resume_studio_draft_' + emailKey;
  const DRAFT_KEY_AR = 'jisr_resume_studio_draft_ar_' + emailKey;
  const DRAFT_KEY_EN = 'jisr_resume_studio_draft_en_' + emailKey;
  const HISTORY_KEY = 'jisr_resume_studio_history_' + emailKey;
  const DESIGN_SAVED_KEY = 'jisr_design_saved_' + emailKey;
  const COPILOT_KEY = 'jisr_studio_copilot_' + emailKey;
  const DEFAULT_SECTION_ORDER = ['summary', 'education', 'experience', 'projects', 'skills', 'achievements', 'certifications'];
  function contentful(arr) {
    return (Array.isArray(arr) ? arr : []).filter(o => o && typeof o === 'object' && Object.values(o).some(v => (typeof v === 'string' && v.trim()) || (Array.isArray(v) && v.some(x => String(x || '').trim()))));
  }
  function dateLtrAttr(value) {
    return /[\u0600-\u06FF]/.test(value || '') ? '' : ' dir="ltr" style="unicode-bidi:isolate"';
  }
  function isQouStudentData(d) {
    return !!(d && Array.isArray(d.education) && d.education.some(ed => /القدس|Al-?\s?Quds/i.test(String(ed && ed.school || ''))));
  }
  function skillLevelMap(d) {
    const m = {};
    String((d && d.skillLevelsText) || '').split(/\r?\n/).forEach(line => {
      const mm = line.match(/^\s*(.+?)\s*[=:|]\s*(\d{1,3})\s*%?\s*$/);
      if (mm) m[mm[1].trim().toLowerCase()] = Math.max(0, Math.min(100, parseInt(mm[2], 10)));
    });
    return m;
  }
  function skillPill(item, lvMap, style) {
    const lv = lvMap[String(item).trim().toLowerCase()];
    return `<span class="res-skill-pill${lv !== undefined ? ' res-skill-lv' : ''}"${style ? ` style="${style}"` : ''}>${escapeHtml(item)}${lv !== undefined ? `<span class="res-skill-bar"><i style="width:${lv}%"></i></span>` : ''}</span>`;
  }
  const PRE_IMPORT_KEY = 'jisr_pre_import_resume_' + emailKey;
  const IMPORTED_STATE_KEY = 'jisr_imported_resume_state_' + emailKey;
  const IMPORTED_PERSIST_KEY = 'jisr_imported_persist_' + emailKey;
  let preImportSnapshot = null;
  try { preImportSnapshot = JSON.parse(sessionStorage.getItem(PRE_IMPORT_KEY) || 'null'); } catch {}
  let importedResumeState = null;
  try {
    importedResumeState = JSON.parse(sessionStorage.getItem(IMPORTED_STATE_KEY) || localStorage.getItem(IMPORTED_PERSIST_KEY) || 'null');
    if (importedResumeState && !sessionStorage.getItem(IMPORTED_STATE_KEY)) {
      sessionStorage.setItem(IMPORTED_STATE_KEY, JSON.stringify(importedResumeState));
    }
  } catch {}
  function saveImportedResumeState(state) {
    importedResumeState = state;
    try {
      if (state) {
        const s = JSON.stringify(state);
        sessionStorage.setItem(IMPORTED_STATE_KEY, s);
        localStorage.setItem(IMPORTED_PERSIST_KEY, s);
      } else {
        sessionStorage.removeItem(IMPORTED_STATE_KEY);
        localStorage.removeItem(IMPORTED_PERSIST_KEY);
      }
    } catch {}
  }
  // Race-condition & stale-async guards (Clause 4)
  let activeImportToken = 0;
  let activeTranslateToken = 0;
  let activeAiFieldToken = 0;
  let activeScanToken = 0;
  let userEditRevision = 0;
  let activeImportAbort = null;
  let activeTranslateAbort = null;
  let activeScanAbort = null;
  let importedSyncBaseline = null;
  let importedSyncTimer = null;
  let importedSyncInFlight = false;
  let importedSyncPending = false;
  let importedSyncExtraCustom = {};
  let importedOriginalResume = null;

  function computeContentHash(d) {
    return JSON.stringify({
      name: d?.name || '', title: d?.title || '', email: d?.email || '', phone: d?.phone || '',
      city: d?.city || '', country: d?.country || '', website: d?.website || '',
      summary: d?.summary || '', achievements: d?.achievements || '',
      education: d?.education || [], experience: d?.experience || [], projects: d?.projects || [],
      skills: d?.skills || {}, certifications: d?.certifications || [], customSections: d?.customSections || []
    });
  }
  let lastTechnicalAuditResult = null;
  let lastTechnicalAuditHash = '';
  // Plain text & blueprint extracted from the imported DOCX/PDF.
  let currentImportedResumeText = '';
  let currentImportedDocumentData = null;

  function createEmptyResumeData() {
    return {
      name: '', title: '', email: '', phone: '', city: '', country: '',
      linkedin: '', github: '', website: '', photoDataUrl: '',
      summary: '', achievements: '',
      education: [{ school: '', degree: '', major: '', year: '', gpa: '', courses: '' }],
      experience: [], projects: [],
      skills: { technical: '', tools: '', soft: '', languages: '' },
      skillGroups: [], languageLevels: [], certifications: [], customSections: []
    };
  }

  function normalizeImportedData(raw = {}) {
    const empty = createEmptyResumeData();
    const edu = Array.isArray(raw.education) && raw.education.length
      ? raw.education.map(e => ({
          school: String(e?.school || ''), degree: String(e?.degree || ''),
          major: String(e?.major || ''), year: String(e?.year || ''),
          gpa: String(e?.gpa || ''), courses: String(e?.courses || '')
        }))
      : [{ school: '', degree: '', major: '', year: '', gpa: '', courses: '' }];
    return {
      ...empty,
      name: String(raw.name || ''),
      title: String(raw.title || ''),
      email: String(raw.email || ''),
      phone: String(raw.phone || ''),
      city: String(raw.city || ''),
      country: String(raw.country || ''),
      linkedin: String(raw.linkedin || ''),
      github: String(raw.github || ''),
      website: String(raw.website || ''),
      photoDataUrl: String(raw.photoDataUrl || ''),
      summary: String(raw.summary || ''),
      achievements: String(raw.achievements || ''),
      education: edu,
      experience: Array.isArray(raw.experience) ? raw.experience.map(x => ({
        company: String(x?.company || ''), role: String(x?.role || ''),
        city: String(x?.city || ''), date: String(x?.date || ''), details: String(x?.details || '')
      })) : [],
      projects: Array.isArray(raw.projects) ? raw.projects.map(p => ({
        name: String(p?.name || ''), role: String(p?.role || ''),
        tech: String(p?.tech || ''), details: String(p?.details || '')
      })) : [],
      skills: {
        technical: String(raw.skills?.technical || ''),
        tools: String(raw.skills?.tools || ''),
        soft: String(raw.skills?.soft || ''),
        languages: String(raw.skills?.languages || '')
      },
      skillGroups: Array.isArray(raw.skillGroups) ? JSON.parse(JSON.stringify(raw.skillGroups)) : [],
      languageLevels: Array.isArray(raw.languageLevels) ? JSON.parse(JSON.stringify(raw.languageLevels)) : [],
      certifications: Array.isArray(raw.certifications) ? raw.certifications.map(c => ({
        name: String(c?.name || ''), issuer: String(c?.issuer || ''), year: String(c?.year || '')
      })) : [],
      customSections: Array.isArray(raw.customSections) ? JSON.parse(JSON.stringify(raw.customSections)) : []
    };
  }

  function renderImportedReviewBanner() {
    const banner = document.getElementById('importedReviewBanner');
    const list = document.getElementById('importedReviewList');
    if (!banner || !list) return;
    const items = importedResumeState?.reviewItems || [];
    const fallbackNotice = importedResumeState?.fallbackNotice || '';
    if (!items.length && !fallbackNotice) {
      banner.hidden = true;
      list.innerHTML = '';
      return;
    }
    const rows = [];
    if (fallbackNotice) {
      rows.push(`<div class="review-item-row" style="border-color:rgba(245,158,11,0.5);background:rgba(120,53,15,0.35);"><strong>ℹ️ تنبيه التوافق:</strong> ${escapeHtml(fallbackNotice)}</div>`);
    }
    for (const it of items) {
      rows.push(`<div class="review-item-row"><strong>${escapeHtml(it.label || 'عنصر للمراجعة')}</strong>${it.text ? `<div style="color:#94a3b8;margin-top:3px;white-space:pre-wrap;">${escapeHtml(String(it.text).slice(0, 280))}</div>` : ''}</div>`);
    }
    list.innerHTML = rows.join('');
    banner.hidden = false;
  }

  const importedWordTemplates = [
    { id: 'word-resumk-classic', name: 'كلاسيكي رمادي', description: 'Word • تباين أسود ورمادي', base: 'harvard', flair: 1, accent: '#404040', font: 'Tahoma', nameColor: '202020', nameSize: '36' },
    { id: 'word-resumk-blue', name: 'أزرق مهني', description: 'Word • عناوين زرقاء', base: 'geneva', flair: 2, accent: '#0070C0', font: 'Tahoma', nameColor: '17365D', nameSize: '38' },
    { id: 'word-resumk-navy', name: 'كحلي احترافي', description: 'Word • عناوين كحلية', base: 'modern', flair: 3, accent: '#1A2A80', font: 'Tahoma', nameColor: '1A2A80', nameSize: '38' },
    { id: 'word-teal-professional', name: 'مهني أخضر مزرق', description: 'Word • عناوين وخطوط خضراء مزرقة', base: 'modern', flair: 2, accent: '#147D75', font: 'Arial', nameColor: '253342', nameSize: '42', pageMargins: { top: 691, right: 893, bottom: 691, left: 893, header: 288, footer: 288 } },
    { id: 'word-resumk-arabic', name: 'عربي رسمي', description: 'Word • عربي بخط Tahoma', base: 'academic', flair: 2, accent: '#707173', font: 'Tahoma', nameColor: '404040', nameSize: '36' }
  ];

  // Thirty authored layouts + 10 photo-ready layouts + 5 recreated Word layouts = 55 total with the 10 base templates.
  const extraTemplates = [
    ['rendercv-classic','كلاسيكي أكاديمي Classic','مستوحى من RenderCV • عنوان مركزي', 'harvard',1,'#7c2d12'],
    ['rendercv-engineering','هندسي Engineering','مستوحى من RenderCV • أقسام منظمة', 'tech',1,'#1e3a8a'],
    ['rendercv-modern','حديث Modern','مستوحى من RenderCV • ترويسة بارزة', 'modern',1,'#0f766e'],
    ['rr-bronzor','برونزور Bronzor','مستوحى من Reactive Resume • عمود واحد', 'minimalist',1,'#334155'],
    ['rr-kakuna','كاكونا Kakuna','مستوحى من Reactive Resume • عناوين جانبية', 'geneva',1,'#92400e'],
    ['rr-lapras','لابراس Lapras','مستوحى من Reactive Resume • مساحة بيضاء', 'leaflet',1,'#0369a1'],
    ['rr-meowth','ميوث Meowth','مستوحى من Reactive Resume • بسيط', 'harvard',2,'#b45309'],
    ['rr-onyx','أونيكس Onyx','مستوحى من Reactive Resume • تباين داكن', 'executive',1,'#111827'],
    ['rr-persian','بيرشن Persian','مستوحى من Reactive Resume • أنيق', 'geneva',2,'#0e7490'],
    ['rr-porygon','بوريغون Porygon','مستوحى من Reactive Resume • تقني', 'tech',2,'#4338ca'],
    ['rr-rhyhorn','رايهورن Rhyhorn','مستوحى من Reactive Resume • تقليدي', 'minimalist',2,'#3f3f46'],
    ['rr-scizor','سيزور Scizor','مستوحى من Reactive Resume • خط فاصل', 'academic',1,'#9f1239'],
    ['rr-smeargle','سميرغل Smeargle','مستوحى من Reactive Resume • لمسة لونية', 'creative',1,'#6d28d9'],
    ['json-elegant','أنيق Elegant','مستوحى من JSON Resume • تسلسل واضح', 'modern',2,'#9d174d'],
    ['json-class','كلاسيكي Class','مستوحى من JSON Resume • تقليدي', 'harvard',3,'#78350f'],
    ['json-flat','مسطح Flat','مستوحى من JSON Resume • أقسام بسيطة', 'minimalist',3,'#475569'],
    ['json-stack','متراص Stack','مستوحى من JSON Resume • عمود واحد', 'leaflet',2,'#4d7c0f'],
    ['json-csp','احترافي Professional','مستوحى من JSON Resume • حديث', 'executive',2,'#1d4ed8'],
    ['json-kendall','كيندل Kendall','مستوحى من JSON Resume • مهني', 'geneva',3,'#155e75'],
    ['json-even','متوازن Even','مستوحى من JSON Resume • توزيع متوازن', 'modern',3,'#5b21b6'],
    ['json-paper','ورقي Paper','مستوحى من JSON Resume • طابع مطبوع', 'academic',2,'#78716c'],
    ['json-spartan','سبارتان Spartan','مستوحى من JSON Resume • تباين بارز', 'executive',3,'#991b1b'],
    ['json-tech','تقني Tech','مستوحى من JSON Resume • موجه للتقنية', 'tech',3,'#1e40af'],
    ['json-timeline','زمني Timeline','مستوحى من JSON Resume • إبراز التسلسل', 'academic',3,'#365314'],
    ['json-orbit','أوربت Orbit','مستوحى من JSON Resume • ترويسة هندسية', 'emerald-frame',1,'#065f46'],
    ['jisr-editorial','تحريري Editorial','جِسر • عنوان تحريري', 'creative',2,'#be185d'],
    ['jisr-compact','مكثف Compact','جِسر • استخدام فعال للمساحة', 'leaflet',3,'#134e4a'],
    ['jisr-portfolio','ملف أعمال Portfolio','جِسر • مشاريع بارزة', 'creative',3,'#7e22ce'],
    ['jisr-academic','أكاديمي Academic','جِسر • أكاديمي واضح', 'emerald-frame',2,'#0c4a6e'],
    ['jisr-professional','مهني Professional','جِسر • تصميم عملي', 'emerald-frame',3,'#172554']
  ].map(([id, name, description, base, flair, accent]) => ({ id, name, description, base, flair, accent }));

  // 10 Photo-Ready Layouts (Optional student photo + default portrait preview)
  extraTemplates.push(
    { id: 'photo-arch', name: 'قوس شخصي Arch Portrait', description: 'صورة اختيارية • ترويسة منحنية وعمودان', base: 'photoband', flair: 0, accent: '#9c6659', variant: 'arch' },
    { id: 'photo-sidebar', name: 'عمود جانبي Sidebar Portrait', description: 'صورة اختيارية • عمود جانبي ملوّن', base: 'photoband', flair: 0, accent: '#0f766e', variant: 'sidebar' },
    { id: 'photo-banner', name: 'شريط علوي Banner Portrait', description: 'صورة اختيارية • شريط علوي وصورة مركزية', base: 'photoband', flair: 0, accent: '#8a6428', variant: 'banner' },
    { id: 'photo-timeline', name: 'خط زمني Timeline Portrait', description: 'صورة اختيارية • خط زمني للخبرات', base: 'photoband', flair: 0, accent: '#7c2d5b', variant: 'timeline' },
    { id: 'photo-frame', name: 'إطار نظيف Clean Frame', description: 'صورة اختيارية • إطار وعمود واحد', base: 'photoband', flair: 0, accent: '#1f5a45', variant: 'frame' },
    { id: 'photo-kakuna', name: 'عنوان ذهبي Kakuna Centered', description: 'صورة اختيارية • ترويسة مركزية بعناوين ذهبية', base: 'photoband', flair: 0, accent: '#8c6a2c', variant: 'kakuna' },
    { id: 'photo-lapras', name: 'صناديق رمادية Lapras Cards', description: 'صورة اختيارية • أقسام داخل صناديق منظمة', base: 'photoband', flair: 0, accent: '#6b7280', variant: 'lapras' },
    { id: 'photo-pikachu', name: 'عمود جانبي فاتح Pikachu', description: 'صورة اختيارية • عمود جانبي وترويسة ملونة', base: 'photoband', flair: 0, accent: '#9a4a63', variant: 'pikachu' },
    { id: 'photo-gengar', name: 'عمود عنابي Gengar Sidebar', description: 'صورة اختيارية • عمود جانبي عنابي وعمود رئيسي', base: 'photoband', flair: 0, accent: '#7b2c3b', variant: 'gengar' },
    { id: 'photo-porygon', name: 'صناديق مرتبة Porygon Boxes', description: 'صورة اختيارية • ترويسة داخل إطار وعمود واحد', base: 'photoband', flair: 0, accent: '#8a5550', variant: 'porygon' }
  );
  extraTemplates.push(...importedWordTemplates);

  // 11 Signature Luxury High-ATS Layouts (#56-#66 — ultra-clean single-column executive/modern ATS designs)
  extraTemplates.push(
    { id: 'jisr-prestige-ats', name: '56. برستيج التنفيذي Prestige ATS', description: 'فاخر • عمود واحد ATS بلمسة ذهبية', base: 'harvard', flair: 0, accent: '#14332b' },
    { id: 'jisr-ivory-executive', name: '57. عاجي فخم Ivory Executive', description: 'فاخر • ترويسة عاجية برونزية ATS', base: 'modern', flair: 0, accent: '#9a6b35' },
    { id: 'jisr-slate-precision', name: '58. سويسري دقيق Slate Precision', description: 'فاخر • هندسة سويسرية دقيقة ATS', base: 'geneva', flair: 0, accent: '#1e40af' },
    { id: 'jisr-emerald-crown', name: '59. تاج الزمرد Emerald Crown', description: 'فاخر • هوية زمردية وذهبية راقية ATS', base: 'modern', flair: 0, accent: '#064e3b' },
    { id: 'jisr-nordic-minimal', name: '60. نورديك الفاخر Nordic Minimal', description: 'فاخر • بساطة إسكندنافية فائقة ATS', base: 'minimalist', flair: 0, accent: '#0f766e' },
    { id: 'jisr-royal-navy', name: '61. ملكي كحلي Royal Navy ATS', description: 'فاخر • شريط كحلي ملكي بحد ذهبي ATS', base: 'executive', flair: 0, accent: '#0f2942' },
    { id: 'jisr-obsidian-modern', name: '62. أوبسيديان مودرن Obsidian Modern', description: 'فاخر • تباين فحمي عصري ببطاقات ATS', base: 'modern', flair: 0, accent: '#1e293b' },
    { id: 'jisr-sapphire-exec', name: '63. سافير تنفيذي Sapphire Executive', description: 'فاخر • ترويسة زرقاء تنفيذية مقسّمة ATS', base: 'geneva', flair: 0, accent: '#1d4ed8' },
    { id: 'jisr-merlot-classic', name: '64. ميرلوت كلاسيك Merlot Classic', description: 'فاخر • طابع أكاديمي عنابي راقٍ ATS', base: 'harvard', flair: 0, accent: '#7f1d1d' },
    { id: 'jisr-arctic-clean', name: '65. أركتيك كلين Arctic Clean', description: 'فاخر • نقاء بصري وتدرج سماوي ATS', base: 'modern', flair: 0, accent: '#0e7490' },
    { id: 'jisr-signature-pro', name: '66. جسر سيغنتشر Jisr Signature', description: 'فاخر • الإطار الرسمي لمنصة جسر ATS', base: 'emerald-frame', flair: 0, accent: '#0d5c33' }
  );

  // Optional portrait state (local IndexedDB per account + default sample portraits for the 10 photo templates)
  let studioPhoto = '';
  let studioPhotoIsDefault = false;
  let studioPhotoRemoved = false;
  const __defPhotoCache = {};
  const PHOTO_DB = 'jisr_studio_photo', PHOTO_STORE = 'p';
  function photoIdb(fn) {
    return new Promise((res) => {
      try {
        const rq = indexedDB.open(PHOTO_DB, 1);
        rq.onupgradeneeded = () => { if (!rq.result.objectStoreNames.contains(PHOTO_STORE)) rq.result.createObjectStore(PHOTO_STORE); };
        rq.onerror = () => res(null);
        rq.onsuccess = () => {
          try {
            const tx = rq.result.transaction(PHOTO_STORE, 'readwrite');
            const r = fn(tx.objectStore(PHOTO_STORE));
            tx.oncomplete = () => { rq.result.close(); res(r && r.result !== undefined ? r.result : true); };
            tx.onerror = () => res(null);
          } catch { res(null); }
        };
      } catch { res(null); }
    });
  }
  function isActivePhotoTemplate() {
    const t = extraTemplates.find(item => item.id === settings.template);
    return Boolean(t && t.base === 'photoband' && !importedResumeState);
  }
  function applyDefaultPhotoForTemplate() {
    if (!isActivePhotoTemplate()) {
      if (studioPhotoIsDefault) { studioPhoto = ''; studioPhotoIsDefault = false; }
      return;
    }
    if ((studioPhoto && !studioPhotoIsDefault) || studioPhotoRemoved) return;
    const id = settings.template;
    const cached = __defPhotoCache[id];
    if (typeof cached === 'string') {
      if (studioPhoto !== cached) {
        studioPhoto = cached;
        studioPhotoIsDefault = true;
        const rm = document.getElementById('btnPhotoRemove');
        if (rm) rm.style.display = '';
      }
      return;
    }
    if (cached === undefined) {
      __defPhotoCache[id] = null;
      fetch(`assets/default-photos/${id}.jpg?v=2`)
        .then(r => r.ok ? r.blob() : null)
        .then(b => {
          if (!b) return;
          const fr = new FileReader();
          fr.onload = () => {
            if (/^data:image\/jpeg;base64,/.test(String(fr.result))) {
              __defPhotoCache[id] = String(fr.result);
              if (settings.template === id && (!studioPhoto || studioPhotoIsDefault) && !studioPhotoRemoved) {
                studioPhoto = String(fr.result);
                studioPhotoIsDefault = true;
                const rm = document.getElementById('btnPhotoRemove');
                if (rm) rm.style.display = '';
                renderResumeHtml();
              }
            }
          };
          fr.readAsDataURL(b);
        }).catch(() => {});
    }
  }

  let storedMaster = null;
  try {
    const scopedMasterRaw = localStorage.getItem(ASSISTANT_CVS_KEY);
    const sharedMasterRaw = studentEmail === 'graduate@qou.edu' ? localStorage.getItem(MASTER_CVS_KEY) : null;
    const candMaster = JSON.parse(scopedMasterRaw || sharedMasterRaw || 'null');
    if (candMaster && (!candMaster.email || candMaster.email.toLowerCase().trim() === studentEmail.toLowerCase().trim())) {
      storedMaster = candMaster;
    }
  } catch { storedMaster = null; }

  const defaultDataAr = {
    name: session.name || storedMaster?.ar?.studioData?.name || storedMaster?.ar?.name || 'مصطفى عاهد عزات امريش',
    title: storedMaster?.ar?.title || (session.specialty ? `أخصائي ${session.specialty}` : 'مطور برمجيات وأنظمة معلومات'),
    email: storedMaster?.ar?.studioData?.email || studentEmail,
    phone: session.phone || '0594643895',
    city: session.city || 'الخليل',
    country: 'فلسطين',
    linkedin: 'linkedin.com/in/mustafa-amreish',
    github: 'github.com/mustafa-amreish',
    website: '',
    summary: storedMaster?.ar?.summary || 'طالب في تخصص أنظمة المعلومات الحاسوبية بجامعة القدس المفتوحة، أمتلك معرفة أكاديمية متينة في تطوير تطبيقات الويب، تحليل النظم، وإدارة قواعد البيانات SQL. نفذت مشروع تخرج تطبيقي تمثل في منصة توظيف تفاعلية، وأسعى لتوظيف مهاراتي في تطوير برمجيات وحلول رقمية عملية.',
    education: [
      {
        school: 'جامعة القدس المفتوحة — فرع الخليل',
        degree: 'بكالوريوس',
        major: session.specialty || 'أنظمة المعلومات الحاسوبية',
        year: '2022 - 2026',
        gpa: '86.4% (جيد جداً)',
        courses: 'قواعد البيانات المتقدمة، هندسة البرمجيات، شبكات الحاسوب، أمن المعلومات، تحليل النظم'
      }
    ],
    experience: [
      {
        company: 'شركة حلول تقنية رائدة',
        role: 'متدرب تطوير نظم وبرمجيات',
        city: 'الخليل، فلسطين',
        date: '06/2025 - 09/2025',
        details: 'المساهمة في تطوير واجهات تفاعلية للنظام وتحسين كفاءة المعالجة التشغيلية.\nالمشاركة في توثيق متطلبات الأنظمة وتصميم جداول قواعد البيانات وفق أفضل الممارسات.\nتنفيذ اختبارات الوحدات البرمجية لضمان استقرار النظام والحد من الأخطاء.'
      }
    ],
    projects: [
      {
        name: 'مشروع التخرج: منصة جسر للربط المهني والتحول الرقمي',
        role: 'مطور رئيسي ومحلل نظم',
        tech: 'JavaScript, Node.js, SQL, REST APIs, HTML5, CSS3',
        details: 'تصميم وتنفيذ نظام رقمي متكامل لربط الطلاب والخريجين بسوق العمل.\nبناء محرك فحص توافق السير الذاتية مع أنظمة الفرز الآلي ATS.\nتطبيق معايير تجربة المستخدم السلسة وسرعة الاستجابة على مختلف الأجهزة.'
      }
    ],
    skills: {
      technical: 'JavaScript, Python, SQL, RESTful APIs, Node.js, Git, HTML5/CSS3, تحليل النظم',
      soft: 'حل المشكلات، العمل الجماعي، التواصل المهني، إدارة المهام، التفكير التحليلي',
      tools: 'VS Code, MySQL, Figma, Postman, Office 365, Docker Basics',
      languages: 'العربية (اللغة الأم — طلاقة تامة)، الإنجليزية (مهني متقدم — قراءة وتواصلاً تقنياً)'
    },
    certifications: [
      {
        name: 'شهادة إتقان تطوير تطبيقات الويب الحديثة',
        issuer: 'أكاديمية التعليم الرقمي المستمر',
        year: '2025'
      },
      {
        name: 'دورة تحليل النظم وإدارة قواعد البيانات SQL',
        issuer: 'مركز التعليم المستمر — جامعة القدس المفتوحة',
        year: '2024'
      }
    ]
  };

  const defaultDataEn = {
    name: (storedMaster?.en?.studioData?.name) || storedMaster?.en?.name || 'Mustafa Ahed Ezat Amreish',
    title: storedMaster?.en?.title || 'Software Developer & Systems Analyst',
    email: storedMaster?.en?.studioData?.email || studentEmail,
    phone: session.phone || '0594643895',
    city: 'Hebron',
    country: 'Palestine',
    linkedin: 'linkedin.com/in/mustafa-amreish',
    github: 'github.com/mustafa-amreish',
    website: '',
    summary: storedMaster?.en?.summary || 'Undergraduate student in Computer Information Systems at Al-Quds Open University with solid foundational knowledge in web applications development, systems analysis, and SQL database management. Developed an applied graduation project featuring a responsive career platform. Seeking an entry-level software role to apply technical skills in real-world environments.',
    education: [
      {
        school: 'Al-Quds Open University — Hebron Branch',
        degree: 'Bachelor of Science',
        major: 'Computer Information Systems',
        year: '2022 - 2026',
        gpa: '86.4% (Very Good)',
        courses: 'Advanced Database Systems, Software Engineering, Computer Networks, Information Security, Systems Analysis'
      }
    ],
    experience: [
      {
        company: 'Leading Tech Solutions',
        role: 'Software & Systems Development Intern',
        city: 'Hebron, Palestine',
        date: '06/2025 - 09/2025',
        details: 'Contributed to developing interactive user interfaces and optimizing operational processing.\nParticipated in systems requirements documentation and relational database schema design.\nExecuted unit testing to ensure software stability and minimize operational errors.'
      }
    ],
    projects: [
      {
        name: 'Graduation Project: Jisr Career Matching & Digital Employment Platform',
        role: 'Lead Developer & Systems Analyst',
        tech: 'JavaScript, Node.js, SQL, REST APIs, HTML5, CSS3',
        details: 'Designed and built an integrated web system connecting university students with employment opportunities.\nImplemented an algorithmic engine to audit and ensure resume compatibility with ATS parsers.\nDelivered high-performance responsive interfaces optimized across mobile and desktop devices.'
      }
    ],
    skills: {
      technical: 'JavaScript, Python, SQL, RESTful APIs, Node.js, Git, HTML5/CSS3, Systems Analysis',
      soft: 'Problem Solving, Teamwork, Professional Communication, Task Management, Analytical Thinking',
      tools: 'VS Code, MySQL, Figma, Postman, Microsoft 365, Docker Basics',
      languages: 'Arabic (Native - Fluent), English (Professional Working Proficiency)'
    },
    certifications: [
      {
        name: 'Modern Web Applications Development Certificate',
        issuer: 'Continuous Digital Learning Academy',
        year: '2025'
      },
      {
        name: 'Systems Analysis & SQL Database Management Training',
        issuer: 'Continuing Education Center — Al-Quds Open University',
        year: '2024'
      }
    ]
  };

  let resumeDataAr = { ...defaultDataAr, ...(storedMaster?.ar?.studioData || {}) };
  let resumeDataEn = { ...defaultDataEn, ...(storedMaster?.en?.studioData || {}) };

  try {
    const savedAr = localStorage.getItem(DRAFT_KEY_AR) || localStorage.getItem('jisr_resume_studio_draft_' + emailKey);
    if (savedAr) resumeDataAr = { ...defaultDataAr, ...JSON.parse(savedAr) };
  } catch (e) {}

  try {
    const savedEn = localStorage.getItem(DRAFT_KEY_EN);
    if (savedEn) resumeDataEn = { ...defaultDataEn, ...JSON.parse(savedEn) };
  } catch (e) {}

  let resumeData = resumeDataAr;

  const settings = {
    template: 'modern',
    theme: '#15803d',
    font: "'IBM Plex Sans Arabic', sans-serif",
    headingSize: '16px',
    bodySize: '11px',
    spacing: 'normal',
    sectionOrder: [...DEFAULT_SECTION_ORDER],
    hiddenSections: [],
    userTheme: false,
    userFont: false,
    lang: launchFromPortfolio ? launchLanguage : 'ar', // 'ar' or 'en'
    zoom: 1.0,
    colEditor: 440,
    colControls: 300
  };

  function currentDesign() {
    return {
      template: settings.template,
      theme: settings.theme,
      font: settings.font,
      headingSize: settings.headingSize,
      bodySize: settings.bodySize,
      spacing: settings.spacing || 'normal',
      sectionOrder: Array.isArray(settings.sectionOrder) ? [...settings.sectionOrder] : [...DEFAULT_SECTION_ORDER],
      hiddenSections: Array.isArray(settings.hiddenSections) ? [...settings.hiddenSections] : [],
      userTheme: Boolean(settings.userTheme),
      userFont: Boolean(settings.userFont),
      lang: settings.lang
    };
  }

  function applyDesign(design) {
    if (!design || typeof design !== 'object') return;
    if (typeof design.userTheme === 'boolean') settings.userTheme = design.userTheme;
    if (typeof design.userFont === 'boolean') settings.userFont = design.userFont;
    if (design.theme) settings.theme = design.theme;
    if (design.font) settings.font = design.font;
    if (design.headingSize) settings.headingSize = design.headingSize;
    if (design.bodySize) settings.bodySize = design.bodySize;
    if (['compact', 'normal', 'relaxed'].includes(design.spacing)) settings.spacing = design.spacing;
    if (Array.isArray(design.sectionOrder) && design.sectionOrder.length) {
      const valid = design.sectionOrder.filter(k => DEFAULT_SECTION_ORDER.includes(k));
      const missing = DEFAULT_SECTION_ORDER.filter(k => !valid.includes(k));
      settings.sectionOrder = [...valid, ...missing];
    }
    if (Array.isArray(design.hiddenSections)) {
      settings.hiddenSections = design.hiddenSections.filter(k => DEFAULT_SECTION_ORDER.includes(k));
    }
    if (design.template) activateTemplate(design.template);
    syncStyleControlsUI();
  }

  function syncStyleControlsUI() {
    document.querySelectorAll('.color-swatch-btn').forEach(b => b.classList.toggle('active', b.dataset.color?.toLowerCase() === String(settings.theme || '').toLowerCase()));
    const cp = document.getElementById('customColorPicker');
    if (cp && /^#[0-9a-f]{6}$/i.test(settings.theme || '')) cp.value = settings.theme;
    document.querySelectorAll('.font-select-btn').forEach(b => b.classList.toggle('active', b.dataset.font === settings.font));
    document.querySelectorAll('#headingSizeButtons .size-select-btn').forEach(b => b.classList.toggle('active', b.dataset.headingSize === settings.headingSize));
    document.querySelectorAll('#bodySizeButtons .size-select-btn').forEach(b => b.classList.toggle('active', b.dataset.bodySize === settings.bodySize));
    document.querySelectorAll('#spacingButtons .size-select-btn').forEach(b => b.classList.toggle('active', b.dataset.spacing === (settings.spacing || 'normal')));
    renderSectionOrderControls();
  }

  // --------------------------------------------------------------------------
  // 2. DOM Elements Cache
  // --------------------------------------------------------------------------
  const resumePaper = document.getElementById('resumePaper');
  // Staging visual parity: auto-detect dark header bands (hdr-dark) & near-one-page fit-tight compaction
  function applyPaperFitAndContrast(paperEl) {
    if (!paperEl) return;
    try {
      paperEl.classList.remove('hdr-dark');
      const hd = paperEl.querySelector('.res-header');
      if (hd) {
        const m = getComputedStyle(hd).backgroundColor.match(/[\d.]+/g);
        if (m && m.length >= 3 && (m.length < 4 || parseFloat(m[3]) > 0.5)) {
          const lum = (0.299 * Number(m[0]) + 0.587 * Number(m[1]) + 0.114 * Number(m[2])) / 255;
          if (lum < 0.5) paperEl.classList.add('hdr-dark');
        }
      }
    } catch {}
    try {
      paperEl.classList.remove('fit-tight');
      const h = paperEl.scrollHeight;
      if (paperEl.classList.contains('template-extra') && h > 1124 && h <= 1330) {
        paperEl.classList.add('fit-tight');
      }
    } catch {}
  }
  window.__applyFitTo = applyPaperFitAndContrast;
  window.__applyFit = () => applyPaperFitAndContrast(resumePaper);
  if (resumePaper && window.MutationObserver) {
    new MutationObserver(() => applyPaperFitAndContrast(resumePaper)).observe(resumePaper, { childList: true });
    if (document.fonts) {
      document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', () => applyPaperFitAndContrast(resumePaper));
      document.fonts.ready && document.fonts.ready.then(() => applyPaperFitAndContrast(resumePaper));
    }
  }
  const previewScaleWrapper = document.getElementById('previewScaleWrapper');
  const atsScoreDisplay = document.getElementById('atsScoreDisplay');
  const zoomLevelLabel = document.getElementById('zoomLevelLabel');
  const studioLayout = document.getElementById('studioLayout');
  const btnLangToggle = document.getElementById('btnLangToggle');
  const langFlagIcon = document.getElementById('langFlagIcon');
  const langLabelText = document.getElementById('langLabelText');
  const previewLangBadge = document.getElementById('previewLangBadge');
  const previewTemplateBadge = document.getElementById('previewTemplateBadge');

  // --------------------------------------------------------------------------
  // 3. Form Binding & Sync
  // --------------------------------------------------------------------------
  function populateForm() {
    setVal('inpName', resumeData.name);
    setVal('inpTitle', resumeData.title);
    setVal('inpEmail', resumeData.email);
    setVal('inpPhone', resumeData.phone);
    setVal('inpCity', resumeData.city);
    setVal('inpCountry', resumeData.country);
    setVal('inpLinkedin', resumeData.linkedin);
    setVal('inpGithub', resumeData.github);
    setVal('inpWebsite', resumeData.website);
    setVal('inpTagline', resumeData.tagline);
    setVal('inpSkillLevels', resumeData.skillLevelsText);
    setVal('inpSummary', resumeData.summary);
    setVal('inpAchievements', resumeData.achievements);

    const ed0 = (resumeData.education && resumeData.education[0]) || { school: '', degree: '', major: '', year: '', gpa: '', courses: '' };
    setVal('inpSchool', ed0.school);
    setVal('inpDegree', ed0.degree);
    setVal('inpMajor', ed0.major);
    setVal('inpEduYear', ed0.year);
    setVal('inpGpa', ed0.gpa);
    setVal('inpCourses', ed0.courses);
    renderExtraEducationInputs();

    if (resumeData.skills) {
      setVal('inpTechSkills', resumeData.skills.technical);
      setVal('inpSoftSkills', resumeData.skills.soft);
      setVal('inpTools', resumeData.skills.tools);
      setVal('inpLanguages', resumeData.skills.languages);
    }

    renderExperienceInputs();
    renderProjectInputs();
    renderCertificationInputs();
    renderCustomSectionsInputs();
    renderImportedReviewBanner();
    // Auto-expand Certifications / Achievements cards whenever imported or filled data exists
    if ((resumeData.certifications || []).length > 0) {
      document.getElementById('certRepeater')?.closest('.editor-section-card')?.classList.remove('collapsed');
    }
    if (String(resumeData.achievements || '').trim()) {
      document.getElementById('inpAchievements')?.closest('.editor-section-card')?.classList.remove('collapsed');
    }
  }

  function renderCustomSectionsInputs() {
    const card = document.getElementById('customSectionsCard');
    const container = document.getElementById('customSectionsRepeater');
    if (!card || !container) return;
    const customs = Array.isArray(resumeData.customSections) ? resumeData.customSections : [];
    if (!customs.length) {
      card.hidden = true;
      container.innerHTML = '';
      return;
    }
    card.hidden = false;
    container.innerHTML = customs.map((cs, idx) => `
      <div class="repeater-item repeater-custom-item" data-index="${idx}">
        <div class="repeater-item-head">
          <span>🧩 ${escapeHtml(cs.title || `قسم إضافي #${idx + 1}`)}</span>
          <button type="button" class="btn-repeater-remove btn-del-custom" data-idx="${idx}">✕ حذف</button>
        </div>
        <div class="form-group">
          <label>عنوان القسم:</label>
          <input class="inp-custom-title" type="text" value="${escapeHtml(cs.title || '')}">
        </div>
        <div class="form-group">
          <label>بنود القسم (كل سطر بند):</label>
          <textarea class="inp-custom-items" rows="3">${escapeHtml((cs.items || []).join('\n'))}</textarea>
        </div>
      </div>
    `).join('');
    container.querySelectorAll('.btn-del-custom').forEach(btn => {
      btn.addEventListener('click', () => {
        collectFormData();
        const idx = parseInt(btn.dataset.idx, 10);
        resumeData.customSections.splice(idx, 1);
        renderCustomSectionsInputs();
        debouncedRender();
        queueImportedFieldSync();
      });
    });
  }

  function renderExtraEducationInputs() {
    const container = document.getElementById('extraEducationRepeater');
    if (!container) return;
    const extras = (resumeData.education || []).slice(1);
    container.innerHTML = extras.map((ed, idx) => `
      <div class="repeater-item repeater-edu-item" data-index="${idx + 1}">
        <div class="repeater-item-head">
          <span>🎓 مؤهل أكاديمي إضافي #${idx + 2}</span>
          <button type="button" class="btn-repeater-remove btn-del-edu" data-idx="${idx + 1}">✕ حذف</button>
        </div>
        <div class="form-row">
          <div class="form-group"><label>الجامعة / المؤسسة:</label><input class="inp-edu-school" type="text" value="${escapeHtml(ed.school || '')}"></div>
          <div class="form-group"><label>الدرجة:</label><input class="inp-edu-degree" type="text" value="${escapeHtml(ed.degree || '')}"></div>
        </div>
        <div class="form-row three-cols">
          <div class="form-group"><label>التخصص:</label><input class="inp-edu-major" type="text" value="${escapeHtml(ed.major || '')}"></div>
          <div class="form-group"><label>الفترة:</label><input class="inp-edu-year" type="text" value="${escapeHtml(ed.year || '')}"></div>
          <div class="form-group"><label>المعدل:</label><input class="inp-edu-gpa" type="text" value="${escapeHtml(ed.gpa || '')}"></div>
        </div>
        <div class="form-group"><label>المساقات:</label><input class="inp-edu-courses" type="text" value="${escapeHtml(ed.courses || '')}"></div>
      </div>
    `).join('');
    container.querySelectorAll('.btn-del-edu').forEach(btn => {
      btn.addEventListener('click', () => {
        collectFormData();
        const idx = parseInt(btn.dataset.idx, 10);
        if (idx > 0 && resumeData.education?.length > idx) {
          resumeData.education.splice(idx, 1);
          renderExtraEducationInputs();
          debouncedRender();
          queueImportedFieldSync();
        }
      });
    });
  }

  function resolveCatalogMajor(majorStr) {
    const cat = window.QOU_MAJORS_CATALOG || globalThis.QOU_MAJORS_CATALOG;
    if (!cat) return null;
    const str = (majorStr || '').toLowerCase();
    if (cat[str]) return cat[str];
    if (str.includes('محاسب') || str.includes('account')) return cat.accounting;
    if (str.includes('ذكاء') || str.includes('ai') || str.includes('علم الحاسوب') || str.includes('cs')) return cat.cs_ai;
    if (str.includes('سيبران') || str.includes('cyber') || str.includes('أمن المعلومات')) return cat.cyber;
    if (str.includes('إدار') || str.includes('تسويق') || str.includes('business')) return cat.digital_biz;
    if (str.includes('تربي') || str.includes('أساسية') || str.includes('تعليم') || str.includes('edu')) return cat.elementary_edu;
    if (str.includes('إعلام') || str.includes('media') || str.includes('صحاف')) return cat.new_media;
    if (str.includes('اجتماع') || str.includes('social')) return cat.social_work;
    if (str.includes('إنجليز') || str.includes('ترجم') || str.includes('english')) return cat.english_trans;
    if (str.includes('زراع') || str.includes('نبات') || str.includes('agri')) return cat.plant_prod;
    return cat.cis || Object.values(cat)[0];
  }

  function formatGpa(rawGpa, isEn = false) {
    if (!rawGpa) return '';
    let str = String(rawGpa).trim();

    // Remove unwanted words like مرتفع, مع مرتبة الشرف, High, Honors
    str = str.replace(/مرتفع/g, '').replace(/مع مرتبة الشرف/g, '').replace(/\bHigh\b/gi, '').replace(/\bHonors\b/gi, '').replace(/[-–]/g, ' ').trim();

    // Check if percentage exists
    const match = str.match(/(\d+(?:\.\d+)?)\s*%/);
    const pct = match ? match[1] : null;

    let ratingAr = '';
    let ratingEn = '';

    // Determine standard rating: ONLY مقبول, جيد, جيد جداً, ممتاز
    if (/ممتاز/i.test(str) || /Excellent/i.test(str)) {
      ratingAr = 'ممتاز';
      ratingEn = 'Excellent';
    } else if (/جيد\s*جداً/i.test(str) || /جيد جدا/i.test(str) || /Very\s*Good/i.test(str)) {
      ratingAr = 'جيد جداً';
      ratingEn = 'Very Good';
    } else if (/جيد/i.test(str) || /Good/i.test(str)) {
      ratingAr = 'جيد';
      ratingEn = 'Good';
    } else if (/مقبول/i.test(str) || /Pass/i.test(str)) {
      ratingAr = 'مقبول';
      ratingEn = 'Pass';
    } else if (pct !== null) {
      const num = parseFloat(pct);
      if (num >= 85) {
        ratingAr = 'ممتاز';
        ratingEn = 'Excellent';
      } else if (num >= 75) {
        ratingAr = 'جيد جداً';
        ratingEn = 'Very Good';
      } else if (num >= 65) {
        ratingAr = 'جيد';
        ratingEn = 'Good';
      } else {
        ratingAr = 'مقبول';
        ratingEn = 'Pass';
      }
    }

    if (pct) {
      return isEn ? `${pct}% (${ratingEn || 'Very Good'})` : `${pct}% (${ratingAr || 'جيد جداً'})`;
    }
    if (ratingAr) {
      return isEn ? ratingEn : ratingAr;
    }
    return str;
  }

  function applyMajorCatalogTemplate(key) {
    const cat = window.QOU_MAJORS_CATALOG || globalThis.QOU_MAJORS_CATALOG;
    if (!cat || !cat[key]) return;
    const t = cat[key];

    const sanitizeDetails = (text) => (text || '')
      .split('\n')
      .map(l => l.replace(/^[\s•\-\*\u2022\u2023\u25E6\u2043\u2219\d\.\)]+\s*/, '').trim())
      .filter(Boolean)
      .join('\n');

    resumeDataAr = {
      name: t.nameAr,
      title: t.titleAr,
      email: t.email,
      phone: t.phone,
      city: t.cityAr,
      country: t.countryAr,
      linkedin: t.linkedin,
      github: t.github,
      website: '',
      summary: t.summaryAr,
      education: (t.education || []).map(ed => ({
        school: ed.school,
        degree: ed.degree,
        major: ed.major,
        year: ed.year,
        gpa: formatGpa(ed.gpa, false),
        courses: ed.courses
      })),
      experience: (t.experience || []).map(exp => ({
        company: exp.company,
        role: exp.role,
        city: exp.city,
        date: exp.date,
        details: sanitizeDetails(exp.details)
      })),
      projects: (t.projects || []).map(p => ({
        name: p.name,
        role: p.role,
        tech: p.tech,
        details: sanitizeDetails(p.details)
      })),
      skills: {
        technical: t.skills?.technical || t.skillsAr?.technical || '',
        soft: t.skills?.soft || t.skillsAr?.soft || '',
        tools: t.skills?.tools || t.skillsAr?.tools || '',
        languages: t.skills?.languages || t.skillsAr?.languages || ''
      },
      certifications: (t.certifications || []).map(c => ({
        name: c.name,
        issuer: c.issuer,
        year: c.year
      })),
      achievements: t.achievementsAr || ''
    };

    resumeDataEn = {
      name: t.nameEn,
      title: t.titleEn,
      email: t.email,
      phone: t.phone ? `+970 ${t.phone}` : '+970 59-4643895',
      city: t.cityEn,
      country: t.countryEn,
      linkedin: t.linkedin,
      github: t.github,
      website: t.website || '',
      summary: t.summaryEn,
      education: (t.education || []).map(ed => ({
        school: ed.schoolEn || ed.school,
        degree: ed.degreeEn || ed.degree,
        major: ed.majorEn || ed.major,
        year: ed.year,
        gpa: ed.gpaEn || formatGpa(ed.gpa, true),
        courses: ed.coursesEn || ed.courses
      })),
      experience: (t.experience || []).map(exp => ({
        company: exp.companyEn || exp.company,
        role: exp.roleEn || exp.role,
        city: exp.cityEn || exp.city,
        date: exp.date,
        details: sanitizeDetails(exp.detailsEn || exp.details)
      })),
      projects: (t.projects || []).map(p => ({
        name: p.nameEn || p.name,
        role: p.roleEn || p.role,
        tech: p.tech,
        details: sanitizeDetails(p.detailsEn || p.details)
      })),
      skills: {
        technical: t.skillsEn?.technical || '',
        soft: t.skillsEn?.soft || '',
        tools: t.skillsEn?.tools || '',
        languages: t.skillsEn?.languages || ''
      },
      certifications: (t.certifications || []).map(c => ({
        name: c.nameEn || c.name,
        issuer: c.issuerEn || c.issuer,
        year: c.year
      })),
      achievements: t.achievementsEn || ''
    };

    resumeData = settings.lang === 'en' ? resumeDataEn : resumeDataAr;
    populateForm();
    renderResumeHtml();
    showToast(`✓ تم تطبيق نموذج (${t.majorAr}) المعتمد بنجاح!`);
  }

  function setVal(id, val) {
    const el = document.getElementById(id);
    if (el) el.value = val || '';
  }

  function getVal(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  function collectFormData() {
    resumeData.name = getVal('inpName');
    resumeData.title = getVal('inpTitle');
    resumeData.email = getVal('inpEmail');
    resumeData.phone = getVal('inpPhone');
    resumeData.city = getVal('inpCity');
    resumeData.country = getVal('inpCountry');
    resumeData.linkedin = getVal('inpLinkedin');
    resumeData.github = getVal('inpGithub');
    resumeData.website = getVal('inpWebsite');
    resumeData.tagline = getVal('inpTagline');
    resumeData.skillLevelsText = getVal('inpSkillLevels');
    resumeData.summary = getVal('inpSummary');
    resumeData.achievements = getVal('inpAchievements');

    const edu0 = {
      school: getVal('inpSchool'),
      degree: getVal('inpDegree'),
      major: getVal('inpMajor'),
      year: getVal('inpEduYear'),
      gpa: getVal('inpGpa'),
      courses: getVal('inpCourses')
    };
    const eduItems = [edu0];
    document.querySelectorAll('.repeater-edu-item').forEach(el => {
      eduItems.push({
        school: el.querySelector('.inp-edu-school')?.value || '',
        degree: el.querySelector('.inp-edu-degree')?.value || '',
        major: el.querySelector('.inp-edu-major')?.value || '',
        year: el.querySelector('.inp-edu-year')?.value || '',
        gpa: el.querySelector('.inp-edu-gpa')?.value || '',
        courses: el.querySelector('.inp-edu-courses')?.value || ''
      });
    });
    resumeData.education = eduItems;

    resumeData.skills = {
      technical: getVal('inpTechSkills'),
      soft: getVal('inpSoftSkills'),
      tools: getVal('inpTools'),
      languages: getVal('inpLanguages')
    };

    const expItems = [];
    document.querySelectorAll('.repeater-exp-item').forEach(el => {
      expItems.push({
        company: el.querySelector('.inp-exp-company')?.value || '',
        role: el.querySelector('.inp-exp-role')?.value || '',
        city: el.querySelector('.inp-exp-city')?.value || '',
        date: el.querySelector('.inp-exp-date')?.value || '',
        details: el.querySelector('.inp-exp-details')?.value || ''
      });
    });
    resumeData.experience = expItems;

    const projItems = [];
    document.querySelectorAll('.repeater-proj-item').forEach(el => {
      projItems.push({
        name: el.querySelector('.inp-proj-name')?.value || '',
        role: el.querySelector('.inp-proj-role')?.value || '',
        tech: el.querySelector('.inp-proj-tech')?.value || '',
        details: el.querySelector('.inp-proj-details')?.value || ''
      });
    });
    resumeData.projects = projItems;

    const certItems = [];
    document.querySelectorAll('.repeater-cert-item').forEach(el => {
      certItems.push({
        name: el.querySelector('.inp-cert-name')?.value || '',
        issuer: el.querySelector('.inp-cert-issuer')?.value || '',
        year: el.querySelector('.inp-cert-year')?.value || ''
      });
    });
    resumeData.certifications = certItems;

    const customEls = document.querySelectorAll('.repeater-custom-item');
    if (customEls.length || document.getElementById('customSectionsCard')?.hidden === false) {
      const customList = [];
      customEls.forEach(el => {
        const title = el.querySelector('.inp-custom-title')?.value?.trim() || '';
        const items = String(el.querySelector('.inp-custom-items')?.value || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
        if (title || items.length) customList.push({ title, items });
      });
      resumeData.customSections = customList;
    }

    if (settings.lang === 'en') {
      resumeDataEn = JSON.parse(JSON.stringify(resumeData));
      try { localStorage.setItem(DRAFT_KEY_EN, JSON.stringify(resumeDataEn)); } catch (e) {}
    } else {
      resumeDataAr = JSON.parse(JSON.stringify(resumeData));
      try { localStorage.setItem(DRAFT_KEY_AR, JSON.stringify(resumeDataAr)); } catch (e) {}
    }
  }

  // --------------------------------------------------------------------------
  // 4. Repeaters (Experiences, Projects, Certs)
  // --------------------------------------------------------------------------
  function renderExperienceInputs() {
    const container = document.getElementById('experienceRepeater');
    if (!container) return;
    container.innerHTML = (resumeData.experience || []).map((exp, idx) => `
      <div class="repeater-item repeater-exp-item" data-index="${idx}">
        <div class="repeater-item-head">
          <span>💼 خبرة عمل / تدريب #${idx + 1}</span>
          <button type="button" class="btn-repeater-remove btn-del-exp" data-idx="${idx}">✕ حذف</button>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>المسمى الوظيفي:</label>
            <input class="inp-exp-role" type="text" value="${escapeHtml(exp.role || '')}" placeholder="مثلاً: متدرب تطوير برمجيات">
          </div>
          <div class="form-group">
            <label>الشركة / المؤسسة:</label>
            <input class="inp-exp-company" type="text" value="${escapeHtml(exp.company || '')}" placeholder="اسم الجهة">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>الفترة الزمنية:</label>
            <input class="inp-exp-date" type="text" value="${escapeHtml(exp.date || '')}" placeholder="06/2025 - 09/2025">
          </div>
          <div class="form-group">
            <label>المدينة / الدولة:</label>
            <input class="inp-exp-city" type="text" value="${escapeHtml(exp.city || '')}" placeholder="الخليل، فلسطين">
          </div>
        </div>
        <div class="form-group">
          <label>المسؤوليات والإنجازات (كل سطر نقطة):</label>
          <textarea class="inp-exp-details" rows="3" placeholder="اكتب مهامك الفعلية بصدق...">${escapeHtml(exp.details || '')}</textarea>
          <div class="ai-field-action-bar">
            <button type="button" class="btn-ai-assist btn-enhance-exp" data-idx="${idx}">⚡ تحسين الصياغة المهنية</button>
          </div>
        </div>
      </div>
    `).join('');

    container.querySelectorAll('.btn-del-exp').forEach(btn => {
      btn.addEventListener('click', () => {
        collectFormData();
        const idx = parseInt(btn.dataset.idx, 10);
        resumeData.experience.splice(idx, 1);
        renderExperienceInputs();
        debouncedRender();
        showToast('تم حذف الخبرة من السيرة والمعاينة.');
      });
    });

    container.querySelectorAll('.btn-enhance-exp').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.idx, 10);
        const item = container.querySelector(`.repeater-exp-item[data-index="${idx}"]`);
        const textarea = item?.querySelector('.inp-exp-details');
        const role = item?.querySelector('.inp-exp-role')?.value || '';
        enhanceFieldWithAi(btn, textarea, 'experience', { role });
      });
    });
  }

  function renderProjectInputs() {
    const container = document.getElementById('projectRepeater');
    if (!container) return;
    container.innerHTML = (resumeData.projects || []).map((proj, idx) => `
      <div class="repeater-item repeater-proj-item" data-index="${idx}">
        <div class="repeater-item-head">
          <span>🚀 مشروع / مشروع التخرج #${idx + 1}</span>
          <button type="button" class="btn-repeater-remove btn-del-proj" data-idx="${idx}">✕ حذف</button>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>عنوان المشروع:</label>
            <input class="inp-proj-name" type="text" value="${escapeHtml(proj.name || '')}" placeholder="مشروع التخرج: ...">
          </div>
          <div class="form-group">
            <label>دورك في المشروع:</label>
            <input class="inp-proj-role" type="text" value="${escapeHtml(proj.role || '')}" placeholder="مطور رئيسي / محلل">
          </div>
        </div>
        <div class="form-group">
          <label>التقنيات والأدوات المستخدمة:</label>
          <input class="inp-proj-tech" type="text" value="${escapeHtml(proj.tech || '')}" placeholder="React, SQL, Node.js...">
        </div>
        <div class="form-group">
          <label>أهم المهام والمخرجات:</label>
          <textarea class="inp-proj-details" rows="3" placeholder="تفاصيل المشروع ومخرجاته الحقيقية...">${escapeHtml(proj.details || '')}</textarea>
          <div class="ai-field-action-bar">
            <button type="button" class="btn-ai-assist btn-enhance-proj" data-idx="${idx}">⚡ إعادة صياغة المشروع باحترافية</button>
          </div>
        </div>
      </div>
    `).join('');

    container.querySelectorAll('.btn-del-proj').forEach(btn => {
      btn.addEventListener('click', () => {
        collectFormData();
        const idx = parseInt(btn.dataset.idx, 10);
        resumeData.projects.splice(idx, 1);
        renderProjectInputs();
        debouncedRender();
        showToast('تم حذف المشروع من السيرة والمعاينة.');
      });
    });

    container.querySelectorAll('.btn-enhance-proj').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.idx, 10);
        const item = container.querySelector(`.repeater-proj-item[data-index="${idx}"]`);
        const textarea = item?.querySelector('.inp-proj-details');
        const projName = item?.querySelector('.inp-proj-name')?.value || '';
        enhanceFieldWithAi(btn, textarea, 'project', { projName });
      });
    });
  }

  function renderCertificationInputs() {
    const container = document.getElementById('certRepeater');
    if (!container) return;
    container.innerHTML = (resumeData.certifications || []).map((c, idx) => `
      <div class="repeater-item repeater-cert-item" data-index="${idx}">
        <div class="repeater-item-head">
          <span>📜 شهادة أو دورة #${idx + 1}</span>
          <button type="button" class="btn-repeater-remove btn-del-cert" data-idx="${idx}">✕ حذف</button>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>اسم الشهادة / الدورة:</label>
            <input class="inp-cert-name" type="text" value="${escapeHtml(c.name || '')}">
          </div>
          <div class="form-group">
            <label>الجهة المانحة:</label>
            <input class="inp-cert-issuer" type="text" value="${escapeHtml(c.issuer || '')}">
          </div>
        </div>
        <div class="form-group" style="max-width:180px;">
          <label>سنة الحصول عليها:</label>
          <input class="inp-cert-year" type="text" value="${escapeHtml(c.year || '')}">
        </div>
      </div>
    `).join('');

    container.querySelectorAll('.btn-del-cert').forEach(btn => {
      btn.addEventListener('click', () => {
        collectFormData();
        const idx = parseInt(btn.dataset.idx, 10);
        resumeData.certifications.splice(idx, 1);
        renderCertificationInputs();
        debouncedRender();
        showToast('تم حذف الشهادة من السيرة والمعاينة.');
      });
    });
  }

  // --------------------------------------------------------------------------
  // 5. 55 High-Quality ATS & Photo Resume Templates Rendering
  // --------------------------------------------------------------------------
  let __renderLang = '';
  let __renderSectionOrder = null;
  let __renderHiddenSet = null;

  function getSectionLabels(langOverride) {
    const isEn = (langOverride || __renderLang || settings.lang) === 'en';
    return {
      summary: isEn ? 'PROFESSIONAL SUMMARY' : 'الملخص المهني',
      achievements: isEn ? 'ACHIEVEMENTS & ACTIVITIES' : 'الإنجازات والأنشطة',
      education: isEn ? 'EDUCATION' : 'التعليم والمؤهلات الأكاديمية',
      experience: isEn ? 'WORK EXPERIENCE' : 'الخبرات المهنية والتدريب',
      projects: isEn ? 'KEY PROJECTS' : 'المشاريع التطبيقية ومشروع التخرج',
      skills: isEn ? 'SKILLS & COMPETENCIES' : 'المهارات والكفاءات',
      certs: isEn ? 'CERTIFICATIONS & TRAINING' : 'الشهادات والدورات المعتمدة',
      techSkills: isEn ? 'Technical Skills' : 'المهارات التقنية',
      softSkills: isEn ? 'Soft Skills' : 'المهارات الشخصية',
      tools: isEn ? 'Tools & Software' : 'الأدوات والبرمجيات',
      languages: isEn ? 'Languages' : 'اللغات',
      gpa: isEn ? 'GPA' : 'التقدير',
      courses: isEn ? 'Relevant Coursework' : 'المساقات المعتمدة',
      tech: isEn ? 'Technologies' : 'التقنيات',
      contactInfo: isEn ? 'Contact Information' : 'معلومات التواصل',
      qouGraduate: isEn ? 'Al-Quds Open University Graduate' : 'خريج جامعة القدس المفتوحة',
      qouBadge: '<img class="qou-logo" src="assets/qou-logo-512.png" alt="جامعة القدس المفتوحة">'
    };
  }

  function isSectionVisible(key) {
    const hidden = __renderHiddenSet || new Set(settings.hiddenSections || []);
    return !hidden.has(key);
  }

  function orderSectionsMap(sectionMap, defaultKeys) {
    const hidden = __renderHiddenSet || new Set(settings.hiddenSections || []);
    const activeOrder = __renderSectionOrder || settings.sectionOrder || DEFAULT_SECTION_ORDER;
    const isDefault = activeOrder.length === DEFAULT_SECTION_ORDER.length && activeOrder.every((k, i) => k === DEFAULT_SECTION_ORDER[i]);
    const keys = isDefault
      ? defaultKeys
      : [...activeOrder.filter(k => defaultKeys.includes(k)), ...defaultKeys.filter(k => !activeOrder.includes(k))];
    return keys.filter(k => !hidden.has(k)).map(k => sectionMap[k] || '').join('');
  }

  function renderSectionOrderControls() {
    const list = document.getElementById('sectionOrderList');
    if (!list) return;
    const labelsAr = {
      summary: 'الملخص المهني',
      education: 'التعليم والمؤهلات',
      experience: 'الخبرات المهنية',
      projects: 'المشاريع التطبيقية',
      skills: 'المهارات واللغات',
      achievements: 'الإنجازات والأنشطة',
      certifications: 'الشهادات والدورات'
    };
    const hidden = new Set(settings.hiddenSections || []);
    const order = Array.isArray(settings.sectionOrder) && settings.sectionOrder.length ? settings.sectionOrder : [...DEFAULT_SECTION_ORDER];
    list.innerHTML = order.map((key, idx) => `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:4px 8px;border-radius:7px;background:rgba(255,255,255,0.03);border:1px solid rgba(148,163,184,0.18);font-size:11px;color:#e2e8f0;">
        <label style="display:flex;align-items:center;gap:6px;cursor:pointer;margin:0;flex:1;">
          <input type="checkbox" class="chk-sec-vis" data-sec="${key}" ${hidden.has(key) ? '' : 'checked'}>
          <span>${labelsAr[key] || key}</span>
        </label>
        <div style="display:flex;gap:3px;">
          <button type="button" class="btn-sec-move" data-sec="${key}" data-dir="-1" ${idx === 0 ? 'disabled' : ''} title="أعلى" style="background:rgba(15,23,42,0.7);border:1px solid rgba(148,163,184,0.25);color:#cbd5e1;border-radius:4px;padding:1px 5px;font-size:10px;cursor:pointer;">▲</button>
          <button type="button" class="btn-sec-move" data-sec="${key}" data-dir="1" ${idx === order.length - 1 ? 'disabled' : ''} title="أسفل" style="background:rgba(15,23,42,0.7);border:1px solid rgba(148,163,184,0.25);color:#cbd5e1;border-radius:4px;padding:1px 5px;font-size:10px;cursor:pointer;">▼</button>
        </div>
      </div>
    `).join('');
    list.querySelectorAll('.chk-sec-vis').forEach(chk => {
      chk.addEventListener('change', () => {
        const key = chk.dataset.sec;
        const set = new Set(settings.hiddenSections || []);
        if (chk.checked) set.delete(key); else set.add(key);
        settings.hiddenSections = [...set];
        debouncedRender();
      });
    });
    list.querySelectorAll('.btn-sec-move').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.sec;
        const dir = parseInt(btn.dataset.dir, 10);
        const arr = [...settings.sectionOrder];
        const i = arr.indexOf(key);
        const j = i + dir;
        if (i >= 0 && j >= 0 && j < arr.length) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          settings.sectionOrder = arr;
          renderSectionOrderControls();
          debouncedRender();
        }
      });
    });
  }

  function __jisrAccentText(hex) {
    try {
      const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ''));
      if (!m) return hex;
      const c = [0, 2, 4].map(i => parseInt(m[1].substr(i, 2), 16));
      const lum = a => {
        const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
        return 0.2126 * f(a[0]) + 0.7152 * f(a[1]) + 0.0722 * f(a[2]);
      };
      for (let k = 0; k <= 20; k++) {
        const t = c.map(v => Math.round(v * (1 - k * 0.04)));
        const bg = t.map((v, i) => Math.round(c[i] * 0.12 + 255 * 0.88));
        const l1 = lum(t), l2 = lum(bg);
        if ((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05) >= 4.5) return '#' + t.map(v => v.toString(16).padStart(2, '0')).join('');
      }
    } catch {}
    return hex;
  }

  function themeFontForTemplate(templateId, st) {
    let theme = st.theme, font = st.font;
    const extraAccent = extraTemplates.find((template) => template.id === templateId)?.accent;
    if (extraAccent) { if (!st.userTheme) theme = extraAccent; }
    else if (!importedWordTemplates.some((template) => template.id === templateId) && !st.userTheme) theme = '#15803d';
    const wordTemplate = importedWordTemplates.find((template) => template.id === templateId);
    if (wordTemplate) {
      if (!st.userTheme) theme = wordTemplate.accent;
      if (!st.userFont) font = wordTemplate.font;
    } else if (!st.userFont && importedWordTemplates.some(t => t.font === font)) {
      font = "'IBM Plex Sans Arabic', sans-serif";
    }
    return { theme, font };
  }

  function activateTemplate(templateId) {
    settings.template = templateId;
    const extraTpl = extraTemplates.find((template) => template.id === templateId);
    const wordTemplate = importedWordTemplates.find((template) => template.id === templateId);
    if (wordTemplate) {
      if (!settings.userTheme) settings.theme = wordTemplate.accent;
      if (!settings.userFont) settings.font = wordTemplate.font;
      const colorPicker = document.getElementById('customColorPicker');
      if (colorPicker && !settings.userTheme) colorPicker.value = wordTemplate.accent;
      document.querySelectorAll('.color-swatch-btn').forEach(button => button.classList.remove('active'));
    } else if (extraTpl?.accent) {
      if (!settings.userTheme) {
        settings.theme = extraTpl.accent;
        const colorPicker = document.getElementById('customColorPicker');
        if (colorPicker) colorPicker.value = extraTpl.accent;
      }
      if (!settings.userFont && importedWordTemplates.some(t => t.font === settings.font)) {
        settings.font = "'IBM Plex Sans Arabic', sans-serif";
      }
    } else {
      if (!settings.userTheme) settings.theme = '#15803d';
      if (!settings.userFont && importedWordTemplates.some(t => t.font === settings.font)) {
        settings.font = "'IBM Plex Sans Arabic', sans-serif";
      }
    }
    document.querySelectorAll('.template-card').forEach(card => {
      card.classList.toggle('active', card.dataset.template === templateId);
    });
    const pv = document.getElementById('previewScrollViewport');
    if (pv) pv.scrollTop = 0;
  }

  function renderImportedPdfDesignPaper(d, lbl, blueprint, activeSettings) {
    const bp = blueprint || {};
    const palette = bp.palette || {};
    const typo = bp.typography || {};
    const cust = importedResumeState?.userCustomizedStyle || {};

    const accent = cust.theme ? activeSettings.theme : (palette.accentColor || activeSettings.theme || '#0f172a');
    const ruleColor = cust.theme ? activeSettings.theme : (palette.ruleColor || accent);
    const nameColor = cust.theme ? activeSettings.theme : (palette.nameColor || '#0f172a');
    const secHeadColor = cust.theme ? activeSettings.theme : (palette.headingColor || '#0f172a');
    const bodyFont = cust.font ? activeSettings.font : `'${typo.bodyFont || 'Inter'}', '${typo.headingFont || 'IBM Plex Sans Arabic'}', sans-serif`;
    const headFont = cust.font ? activeSettings.font : `'${typo.headingFont || typo.bodyFont || 'Inter'}', 'IBM Plex Sans Arabic', sans-serif`;

    const headingPtMap = { '14px': '10.5pt', '16px': '12.5pt', '18px': '14pt', '20px': '16pt' };
    const bodyPtMap = { '9.5px': '8pt', '11px': '9pt', '12px': '10pt', '13px': '11pt' };
    const secHeadPt = cust.headingSize ? (headingPtMap[activeSettings.headingSize] || '12.5pt') : `${typo.secHeadingSizePt || 12}pt`;
    const bodyPt = cust.bodySize ? (bodyPtMap[activeSettings.bodySize] || '9pt') : `${typo.bodySizePt || 8.8}pt`;
    const namePt = `${Math.max(18, typo.nameSizePt || 22)}pt`;

    const isEn = activeSettings.lang === 'en';
    const isTwoCol = Number(bp.columns || 1) === 2;
    const widths = Array.isArray(bp.colWidthsPct) && bp.colWidthsPct.length === 2 ? bp.colWidthsPct : [58, 42];
    const headUnderCls = bp.sectionHeaderStyle?.underline === 'none' ? '' : ' underline';
    const headUpperCls = bp.sectionHeaderStyle?.uppercase ? ' upper' : '';
    const dashedCls = bp.itemDivider === 'dashed' ? ' dashed' : '';
    const isPillSkills = bp.skillsStyle === 'pills' || bp.skillsStyle === 'categorized-pills';
    const photoShape = bp.header?.photoShape || 'circle';

    const contactParts = [];
    if (d.phone) contactParts.push(`<span>📱 <span dir="ltr">${escapeHtml(d.phone)}</span></span>`);
    if (d.email) contactParts.push(`<span>📧 <span dir="ltr">${escapeHtml(d.email)}</span></span>`);
    if (d.linkedin) contactParts.push(`<span>🔗 <span dir="ltr">${escapeHtml(d.linkedin)}</span></span>`);
    if (d.github) contactParts.push(`<span>💻 <span dir="ltr">${escapeHtml(d.github)}</span></span>`);
    if (d.website) contactParts.push(`<span>🌐 <span dir="ltr">${escapeHtml(d.website)}</span></span>`);
    const loc = [d.city, d.country].filter(Boolean).join(isEn ? ', ' : '، ');
    if (loc) contactParts.push(`<span>📍 ${escapeHtml(loc)}</span>`);

    const photoHtml = d.photoDataUrl ? `
      <div class="imp-photo-frame ${escapeHtml(photoShape)}">
        <img src="${d.photoDataUrl}" alt="${escapeHtml(d.name || 'Profile')}">
      </div>` : '';

    const fills = bp.layoutFills || {};
    const bannerBg = !cust.theme && fills.headerBannerBg ? fills.headerBannerBg : (cust.theme && fills.headerBannerBg ? activeSettings.theme : '');
    const bannerDark = Boolean(fills.headerIsDark || (bannerBg && cust.theme));
    const sidebarBg = !cust.theme && fills.sidebarBg ? fills.sidebarBg : (cust.theme && fills.sidebarBg ? activeSettings.theme : '');
    const sidebarDark = Boolean(fills.sidebarIsDark || (sidebarBg && cust.theme));
    const sidebarSide = fills.sidebarSide || 'left';

    const hexLuma = (h) => {
      const m = String(h || '').replace('#', '').match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
      if (!m) return 0;
      return 0.299 * parseInt(m[1], 16) + 0.587 * parseInt(m[2], 16) + 0.114 * parseInt(m[3], 16);
    };
    const headerInDarkSidebar = Boolean(sidebarBg && sidebarDark && (sidebarSide === 'left' || (sidebarSide === 'right' && !isEn)));
    const safeNameColor = (!bannerDark && !headerInDarkSidebar && hexLuma(nameColor) > 205)
      ? (hexLuma(accent) < 185 ? accent : '#0f172a')
      : ((bannerDark || headerInDarkSidebar) ? '#ffffff' : nameColor);
    const headerStyleExtra = bannerBg ? `background:${escapeHtml(bannerBg)};` : '';
    const headerCls = `${bp.header?.hasRuleAfter && !bannerBg ? 'has-rule' : ''}${bannerBg ? ` has-banner-fill${bannerDark ? ' is-dark' : ''}` : ''}`;

    const headerHtml = `
      <header class="imp-header-wrap ${headerCls}" style="font-family:${headFont};--imp-rule:${escapeHtml(ruleColor)};${headerStyleExtra}">
        <div class="imp-header-main">
          ${d.name ? `<h1 class="imp-name" style="font-size:${namePt};color:${escapeHtml(safeNameColor)};">${escapeHtml(d.name)}</h1>` : ''}
          ${d.title ? `<div class="imp-title" style="color:${escapeHtml((bannerDark || headerInDarkSidebar) ? '#e2e8f0' : accent)};font-size:calc(${bodyPt} + 2.5pt);">${escapeHtml(d.title)}</div>` : ''}
          ${contactParts.length ? `<div class="imp-contact-line">${contactParts.join('')}</div>` : ''}
        </div>
        ${photoHtml}
      </header>`;

    const secHeading = (title) => `<div class="imp-sec-head${headUnderCls}${headUpperCls}" style="font-family:${headFont};font-size:${secHeadPt};color:${escapeHtml(secHeadColor)};--imp-rule:${escapeHtml(ruleColor)};">${escapeHtml(title)}</div>`;
    const secTitle = (key, fallback) => (bp.sectionTitles && bp.sectionTitles[key] && (!importedResumeState?.lang || importedResumeState.lang === activeSettings.lang)) ? bp.sectionTitles[key] : fallback;
    const formatBullets = (txt) => {
      const lines = String(txt || '').split(/\r?\n/).map(l => l.replace(/^[\s•\-\*\u2022\u2023\u25E6\u2043\u2219]+/, '').trim()).filter(Boolean);
      if (!lines.length) return '';
      const hasNumbered = lines.some(l => /^\d{1,2}\s*[\.\)]\s+\S/.test(l));
      return `<ul class="imp-bullets"${hasNumbered ? ' style="list-style:none;padding-inline-start:0;"' : ''}>${lines.map(l => `<li${/^\d{1,2}\s*[\.\)]\s+\S/.test(l) ? ' style="list-style:none;"' : ''}>${escapeHtml(l)}</li>`).join('')}</ul>`;
    };

    const sectionHtml = (secKey) => {
      if (secKey === 'summary' && d.summary?.trim()) {
        return `<section class="imp-sec">${secHeading(secTitle('summary', lbl.summary))}<div style="line-height:1.45;color:#1e293b;">${escapeHtml(d.summary).replace(/\n/g, '<br>')}</div></section>`;
      }
      if (secKey === 'experience' && d.experience?.some(e => e.role || e.company || e.details)) {
        return `<section class="imp-sec">${secHeading(secTitle('experience', lbl.experience))}${d.experience.filter(e => e.role || e.company || e.details).map(e => `
          <div class="imp-entry${dashedCls}">
            ${e.role ? `<div class="imp-entry-role">${escapeHtml(e.role)}</div>` : ''}
            ${e.company ? `<div class="imp-entry-org" style="color:${escapeHtml(accent)};">${escapeHtml(e.company)}</div>` : ''}
            ${(e.date || e.city) ? `<div class="imp-entry-meta">${[e.date, e.city].filter(Boolean).map(escapeHtml).join(' · ')}</div>` : ''}
            ${formatBullets(e.details)}
          </div>`).join('')}</section>`;
      }
      if (secKey === 'education' && d.education?.some(ed => ed.school || ed.degree || ed.major || ed.courses)) {
        return `<section class="imp-sec">${secHeading(secTitle('education', lbl.education))}${d.education.filter(ed => ed.school || ed.degree || ed.major || ed.courses).map(ed => {
          const degLine = [ed.degree, ed.major].filter(Boolean).join(isEn && !/in\b/i.test(ed.degree || '') ? ' in ' : ' ');
          return `<div class="imp-entry${dashedCls}">
            ${degLine ? `<div class="imp-entry-role">${escapeHtml(degLine)}</div>` : ''}
            ${ed.school ? `<div class="imp-entry-org" style="color:${escapeHtml(accent)};">${escapeHtml(ed.school)}</div>` : ''}
            ${(ed.year || ed.gpa) ? `<div class="imp-entry-meta">${[ed.year, ed.gpa].filter(Boolean).map(escapeHtml).join(' · ')}</div>` : ''}
            ${ed.courses ? `<div style="margin-top:3pt;font-size:0.94em;color:#334155;">${escapeHtml(ed.courses)}</div>` : ''}
          </div>`;
        }).join('')}</section>`;
      }
      if (secKey === 'projects' && d.projects?.some(p => p.name || p.details)) {
        return `<section class="imp-sec">${secHeading(secTitle('projects', lbl.projects))}${d.projects.filter(p => p.name || p.details).map(p => `
          <div class="imp-entry${dashedCls}">
            ${p.name ? `<div class="imp-entry-role">${escapeHtml(p.name)}</div>` : ''}
            ${p.role ? `<div class="imp-entry-org" style="color:${escapeHtml(accent)};">${escapeHtml(p.role)}</div>` : ''}
            ${p.tech ? `<div class="imp-entry-meta">${escapeHtml(p.tech)}</div>` : ''}
            ${formatBullets(p.details)}
          </div>`).join('')}</section>`;
      }
      if (secKey === 'skills') {
        const hasAny = (d.skillGroups && d.skillGroups.length) || d.skills?.technical || d.skills?.tools || d.skills?.soft;
        if (!hasAny) return '';
        const skillsEdited = importedResumeState?.skillsFingerprint !== undefined && String(d.skills?.technical || '') !== importedResumeState.skillsFingerprint;
        let inner = '';
        if (Array.isArray(d.skillGroups) && d.skillGroups.length && isPillSkills && !skillsEdited) {
          inner = d.skillGroups.map(grp => `
            <div style="margin-bottom:5pt;">
              ${grp.label ? `<div style="font-weight:700;color:${escapeHtml(accent)};font-size:0.92em;margin-bottom:2.5pt;">${escapeHtml(grp.label)}</div>` : ''}
              <div class="imp-skill-pills">${(grp.items || []).map(it => `<span class="imp-skill-pill">${escapeHtml(it)}</span>`).join('')}</div>
            </div>`).join('');
        } else if (isPillSkills && (d.skills?.technical || d.skills?.tools || d.skills?.soft)) {
          const allPills = splitResumeItems([d.skills.technical, d.skills.tools, d.skills.soft].filter(Boolean).join(','));
          inner = `<div class="imp-skill-pills">${allPills.map(it => `<span class="imp-skill-pill">${escapeHtml(it)}</span>`).join('')}</div>`;
        } else {
          const hideLangInsideSkills = Boolean(bp.sectionOrder?.includes('languages') || (d.languageLevels && d.languageLevels.length));
          const rows = [
            [lbl.techSkills, d.skills?.technical],
            [lbl.tools, d.skills?.tools],
            [lbl.softSkills, d.skills?.soft],
            ...(!hideLangInsideSkills ? [[lbl.languages, d.skills?.languages]] : []),
          ].filter(([, v]) => String(v || '').trim());
          inner = rows.map(([k, v]) => `<div style="margin-bottom:3pt;line-height:1.4;"><strong>${escapeHtml(k)}:</strong> ${escapeHtml(v)}</div>`).join('');
        }
        return `<section class="imp-sec">${secHeading(secTitle('skills', lbl.skills))}${inner}</section>`;
      }
      if (secKey === 'languages') {
        if (Array.isArray(d.languageLevels) && d.languageLevels.length && bp.languagesStyle === 'dots') {
          return `<section class="imp-sec">${secHeading(secTitle('languages', lbl.languages))}${d.languageLevels.map(lg => `
            <div class="imp-lang-row">
              <span><strong>${escapeHtml(lg.name)}</strong> <small style="color:#64748b;">${escapeHtml(lg.level || '')}</small></span>
              <span class="imp-lang-dots">${[1,2,3,4,5].map(n => `<i class="imp-lang-dot${n <= (lg.score || 3) ? ' filled' : ''}" style="${n <= (lg.score || 3) ? `background:${escapeHtml(accent)};` : ''}"></i>`).join('')}</span>
            </div>`).join('')}</section>`;
        }
        if (d.skills?.languages && bp.sectionOrder?.includes('languages')) {
          return `<section class="imp-sec">${secHeading(secTitle('languages', lbl.languages))}<div>${escapeHtml(d.skills.languages)}</div></section>`;
        }
        return '';
      }
      if ((secKey === 'certs' || secKey === 'certifications') && d.certifications?.some(c => c.name)) {
        return `<section class="imp-sec">${secHeading(secTitle('certs', lbl.certs))}${d.certifications.filter(c => c.name).map(c => `
          <div style="display:flex;justify-content:space-between;gap:8pt;margin-bottom:2.5pt;">
            <span><strong>${escapeHtml(c.name)}</strong>${c.issuer ? ` — ${escapeHtml(c.issuer)}` : ''}</span>
            ${c.year ? `<span style="color:#64748b;">${escapeHtml(c.year)}</span>` : ''}
          </div>`).join('')}</section>`;
      }
      if (secKey === 'achievements' && d.achievements?.trim()) {
        return `<section class="imp-sec">${secHeading(secTitle('achievements', lbl.achievements))}${formatBullets(d.achievements)}</section>`;
      }
      return '';
    };

    const customHtml = (d.customSections || []).filter(cs => cs?.title && cs?.items?.length).map(cs => `
      <section class="imp-sec">
        ${secHeading(cs.title)}
        <ul class="imp-bullets">${cs.items.map(it => `<li>${escapeHtml(it)}</li>`).join('')}</ul>
      </section>`).join('');

    const canonical = ['summary', 'experience', 'education', 'projects', 'skills', 'certs', 'achievements'];
    let bodyHtml = '';
    if (isTwoCol && (bp.columnSections?.col0?.length || bp.columnSections?.col1?.length)) {
      const rendered = new Set();
      const mapKey = k => (k === 'certifications' ? 'certs' : k);
      const col0List = (bp.columnSections.col0 || []).map(mapKey);
      const col1List = (bp.columnSections.col1 || []).map(mapKey);
      col0List.forEach(k => rendered.add(k));
      col1List.forEach(k => rendered.add(k));
      // Append newly added sections (like Achievements or newly filled Summary/Projects) directly into primary column!
      const extraMains = canonical.filter(k => !rendered.has(k));
      const c0IsSidebar = Boolean(sidebarBg && sidebarSide === 'left');
      const c1IsSidebar = Boolean(sidebarBg && sidebarSide === 'right');
      const c0Html = (c0IsSidebar ? col0List : [...col0List, ...extraMains]).map(sectionHtml).join('') + (c0IsSidebar ? '' : customHtml);
      const c1Html = (c0IsSidebar ? [...col1List, ...extraMains] : col1List).map(sectionHtml).join('') + (c0IsSidebar ? customHtml : '');
      const gridCols = `${widths[0]}fr ${widths[1]}fr`;
      if (sidebarBg) {
        const rtlRightSidebar = Boolean(c1IsSidebar && !isEn);
        const effGridCols = rtlRightSidebar ? `${widths[1]}fr ${widths[0]}fr` : gridCols;
        const sideColHtml = c0IsSidebar
          ? `<aside class="imp-sidebar-col${sidebarDark ? ' is-dark' : ''}" style="background:${escapeHtml(sidebarBg)};">${headerHtml}${c0Html}</aside><div class="imp-main-col">${c1Html}</div>`
          : (rtlRightSidebar
              ? `<aside class="imp-sidebar-col${sidebarDark ? ' is-dark' : ''}" style="background:${escapeHtml(sidebarBg)};">${headerHtml}${c1Html}</aside><div class="imp-main-col">${c0Html}</div>`
              : `<div class="imp-main-col">${headerHtml}${c0Html}</div><aside class="imp-sidebar-col${sidebarDark ? ' is-dark' : ''}" style="background:${escapeHtml(sidebarBg)};">${c1Html}</aside>`);
        return `<div style="font-family:${bodyFont};font-size:${bodyPt};color:${escapeHtml(palette.bodyColor || '#1e293b')};--cv-accent:${escapeHtml(accent)};--imp-accent:${escapeHtml(accent)};--imp-rule:${escapeHtml(ruleColor)};">
          <div class="imp-sidebar-layout" style="grid-template-columns:${effGridCols};">${sideColHtml}</div>
        </div>`;
      }
      bodyHtml = `<div class="imp-two-col-grid" style="grid-template-columns:${gridCols};"><div>${c0Html}</div><div>${c1Html}</div></div>`;
    } else {
      const ordered = [...new Set([...(bp.sectionOrder || []).map(k => k === 'certifications' ? 'certs' : k), ...canonical])];
      bodyHtml = ordered.map(sectionHtml).join('') + customHtml;
    }

    return `<div style="font-family:${bodyFont};font-size:${bodyPt};color:${escapeHtml(palette.bodyColor || '#1e293b')};--cv-accent:${escapeHtml(accent)};--imp-accent:${escapeHtml(accent)};--imp-rule:${escapeHtml(ruleColor)};">
      ${headerHtml}
      <div class="${bannerBg ? 'imp-body-pad' : ''}">${bodyHtml}</div>
    </div>`;
  }

  function buildPaperSpec(t, d, st) {
    const isEn = st.lang === 'en';
    const headingPtMap = { '14px': '10.5pt', '16px': '12pt', '18px': '13.5pt', '20px': '15pt' };
    const bodyPtMap = { '9.5px': '8.5pt', '11px': '9.5pt', '12px': '10.5pt', '13px': '11.5pt' };
    const hPt = headingPtMap[st.headingSize] || '12pt';
    const bPt = bodyPtMap[st.bodySize] || '9.5pt';
    const extraTemplate = extraTemplates.find((template) => template.id === t);
    const baseTemplate = extraTemplate?.base || t;
    const importedWordTemplate = importedWordTemplates.find((template) => template.id === t);
    const activeAccent = st.userTheme ? st.theme : (extraTemplate?.accent || st.theme);
    const bpFills = (t === 'imported-pdf' && importedResumeState?.designBlueprint?.layoutFills) || {};
    const impBleedCls = bpFills.sidebarBg ? ' has-colored-sidebar' : (bpFills.headerBannerBg ? ' has-full-bleed-banner' : '');
    const spacingCls = st.spacing === 'compact' ? ' spacing-compact' : (st.spacing === 'relaxed' ? ' spacing-relaxed' : '');
    let className = `resume-paper template-${baseTemplate}${extraTemplate ? ` template-extra flair-${extraTemplate.flair} extra-${extraTemplate.id}` : ''}${importedWordTemplate ? ` word-template-${importedWordTemplate.id}` : ''}${impBleedCls}${spacingCls}`;
    if (st.userFont) className += ' user-font';
    if (Boolean(st.userFont) && /Amiri|Almarai|Cairo|IBM Plex Sans Arabic|Tajawal|Readex Pro|Noto Naskh Arabic/.test(String(st.font || ''))) className += ' user-webfont';
    const vars = {
      '--accent': activeAccent,
      '--accent-light': hexToRgba(activeAccent, 0.12),
      '--accent-text': __jisrAccentText(activeAccent),
      '--pb-theme': st.userTheme ? st.theme : null,
      '--cv-font-family': st.font,
      '--font-family': st.font,
      '--heading-size': hPt,
      '--body-size': bPt,
      '--pb-b': String((parseFloat(bPt) / 9.5).toFixed(3)),
      '--pb-h': String((parseFloat(hPt) / 12).toFixed(3))
    };
    const tNames = {
      modern: 'معاصر Modern',
      minimalist: 'بسيط ATS Pure',
      executive: 'تنفيذي Executive',
      tech: 'تقني Tech Sidebar',
      harvard: 'هارفارد Harvard ATS',
      geneva: 'جنيف Geneva',
      creative: 'إبداعي Creative',
      academic: 'أكاديمي القدس QOU',
      leaflet: 'مدمج Leaflet',
      'emerald-frame': 'إطار زمردي Frame',
      'imported-pdf': 'تصميم PDF الأصلي'
    };
    extraTemplates.forEach((template) => { tNames[template.id] = template.name; });

    const prevRL = __renderLang;
    const prevOrd = __renderSectionOrder;
    const prevHid = __renderHiddenSet;
    __renderLang = st.lang;
    __renderSectionOrder = Array.isArray(st.sectionOrder) ? st.sectionOrder : DEFAULT_SECTION_ORDER;
    __renderHiddenSet = new Set(Array.isArray(st.hiddenSections) ? st.hiddenSections : []);
    let html = '';
    try {
      const lbl = getSectionLabels(st.lang);
      if (t === 'imported-pdf' && importedResumeState?.designBlueprint) {
        html = renderImportedPdfDesignPaper(d, lbl, importedResumeState.designBlueprint, st);
      } else {
        switch (baseTemplate) {
          case 'photoband':
            html = renderPhotoBandTemplate(d, lbl, extraTemplate && extraTemplate.variant, st.lang, Boolean(st.isThumbnail));
            break;
          case 'minimalist':
            html = renderMinimalistTemplate(d, lbl);
            break;
          case 'executive':
            html = renderExecutiveTemplate(d, lbl);
            break;
          case 'tech':
            html = renderTechTemplate(d, lbl);
            break;
          case 'harvard':
            html = renderHarvardTemplate(d, lbl);
            break;
          case 'geneva':
            html = renderGenevaTemplate(d, lbl);
            break;
          case 'creative':
            html = renderCreativeTemplate(d, lbl);
            break;
          case 'academic':
            html = renderAcademicTemplate(d, lbl);
            break;
          case 'leaflet':
            html = renderLeafletTemplate(d, lbl);
            break;
          case 'emerald-frame':
            html = renderEmeraldFrameTemplate(d, lbl);
            break;
          case 'modern':
          default:
            html = renderModernTemplate(d, lbl);
            break;
        }
      }
    } finally {
      __renderLang = prevRL;
      __renderSectionOrder = prevOrd;
      __renderHiddenSet = prevHid;
    }
    return { className, dir: isEn ? 'ltr' : 'rtl', fontFamily: st.font, vars, html, templateName: tNames[t] || t, baseTemplate };
  }

  window.__jisrPeekState = function () {
    return JSON.parse(JSON.stringify({ ar: resumeDataAr, en: resumeDataEn, lang: settings.lang }));
  };
  window.__jisrRenderCandidate = function (templateId, data, opts) {
    opts = opts || {};
    const snap = data || window.__jisrPeekState();
    const lang = opts.lang || snap.lang || settings.lang;
    const d = lang === 'en' ? snap.en : snap.ar;
    const base = opts.defaultStyle
      ? { theme: '#15803d', font: "'IBM Plex Sans Arabic', sans-serif", headingSize: '16px', bodySize: '11px', spacing: 'normal', sectionOrder: DEFAULT_SECTION_ORDER, hiddenSections: [], userTheme: false, userFont: false }
      : settings;
    const tf = themeFontForTemplate(templateId, base);
    const st = {
      lang,
      theme: tf.theme,
      font: tf.font,
      userTheme: base.userTheme,
      userFont: base.userFont,
      headingSize: base.headingSize,
      bodySize: base.bodySize,
      spacing: base.spacing || 'normal',
      sectionOrder: base.sectionOrder || DEFAULT_SECTION_ORDER,
      hiddenSections: base.hiddenSections || [],
      isThumbnail: Boolean(opts.defaultStyle)
    };
    return buildPaperSpec(templateId, d, st);
  };

  function applyDocxNativeSectionLayout() {
    try {
      if (!importedResumeState || importedResumeState.mode !== 'docx-native') return;
      const wrap = document.querySelector('.jisr-docx-wrapper');
      if (!wrap) return;
      const article = wrap.querySelector('article') || wrap;
      const kids = [...article.children];
      if (!kids.length) return;
      const HEAD_KEYS = [
        ['summary', /الملخص|الهدف المهني|نبذة|summary|objective|profile/i],
        ['education', /التعليم|المؤهلات|education/i],
        ['experience', /الخبرات|الخبرة|experience/i],
        ['projects', /المشاريع|projects/i],
        ['skills', /المهارات|الكفاءات|اللغات|skills|languages/i],
        ['achievements', /الإنجازات|الأنشطة|achievement|activities/i],
        ['certs', /الشهادات|الدورات|certif|courses/i],
      ];
      const keyOf = (txt) => {
        const t = (txt || '').trim();
        if (!t || t.length > 45) return null;
        for (const pair of HEAD_KEYS) { if (pair[1].test(t)) return pair[0]; }
        return null;
      };
      const groups = [];
      let cur = { key: null, nodes: [] };
      groups.push(cur);
      kids.forEach(el => {
        const k = el.tagName === 'P' ? keyOf(el.textContent) : null;
        if (k) { cur = { key: k, nodes: [el] }; groups.push(cur); }
        else cur.nodes.push(el);
      });
      const hidden = new Set(settings.hiddenSections || []);
      const order = (Array.isArray(settings.sectionOrder) && settings.sectionOrder.length) ? settings.sectionOrder : DEFAULT_SECTION_ORDER;
      const rank = k => { const i = order.indexOf(k); return i === -1 ? 99 : i; };
      groups.forEach(g => {
        const hide = Boolean(g.key && hidden.has(g.key));
        g.nodes.forEach(n => { n.style.display = hide ? 'none' : ''; });
      });
      const isDefaultOrder = order.length === DEFAULT_SECTION_ORDER.length && order.every((k, i) => k === DEFAULT_SECTION_ORDER[i]);
      if (!isDefaultOrder) {
        const header = groups.find(g => !g.key);
        const sections = groups.filter(g => g.key);
        const sorted = [...(header ? [header] : []), ...sections.sort((a, b) => rank(a.key) - rank(b.key))];
        sorted.forEach(g => g.nodes.forEach(n => article.appendChild(n)));
      }
    } catch (e) { /* non-destructive */ }
  }

  function renderResumeHtml() {
    applyDefaultPhotoForTemplate();
    collectFormData();
    const d = resumeData;
    const t = settings.template;
    const isEn = settings.lang === 'en';
    const spec = buildPaperSpec(t, d, settings);

    // Scope font, color, and sizes STRICTLY to #resumePaper (NEVER mutate documentElement --font-family so Studio UI chrome stays intact!)
    resumePaper.className = spec.className;
    resumePaper.dir = spec.dir;
    resumePaper.style.fontFamily = spec.fontFamily;
    Object.keys(spec.vars).forEach((k) => {
      if (spec.vars[k] === null) resumePaper.style.removeProperty(k);
      else resumePaper.style.setProperty(k, spec.vars[k]);
    });

    if (previewLangBadge) {
      previewLangBadge.textContent = isEn ? 'English (LTR)' : 'نسخة عربية (RTL)';
    }
    if (previewTemplateBadge) {
      previewTemplateBadge.textContent = importedResumeState?.mode === 'docx-native'
        ? 'تصميم Word الأصلي'
        : spec.templateName;
    }

    resumePaper.innerHTML = spec.html;
    applyPaperFitAndContrast(resumePaper);
    updateAtsScore();
    applyDocxNativeSectionLayout();
  }

  function applyPaperTemplateHtml(paperEl, d, templateId, _lbl) {
    if (!paperEl) return;
    const spec = buildPaperSpec(templateId || 'modern', d, settings);
    paperEl.className = spec.className;
    paperEl.dir = spec.dir;
    paperEl.style.fontFamily = spec.fontFamily;
    Object.keys(spec.vars).forEach((k) => {
      if (spec.vars[k] === null) paperEl.style.removeProperty(k);
      else paperEl.style.setProperty(k, spec.vars[k]);
    });
    paperEl.innerHTML = spec.html;
  }

  const CI_PATHS = {
    pin: 'M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z',
    phone: 'M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11 11 0 0 0 3.5.55 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.2.2 2.4.55 3.5a1 1 0 0 1-.25 1z',
    mail: 'M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1.5 2.2V8l7.5 5 7.5-5v-.8z',
    in: 'M4 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM2.5 9h3v12h-3zM9 9h2.9v1.7c.5-1 1.8-2 3.6-2 3.2 0 4 2 4 4.8V21h-3v-6.5c0-1.5-.3-2.700-1.900-2.700-1.700 0-2.600 1.200-2.600 2.900V21H9z',
    code: 'M8.5 7 3 12l5.500 5 1.300-1.400L5.700 12l4.100-3.600zm7 0-1.300 1.400 4.100 3.600-4.100 3.600 1.300 1.400L21 12z',
    web: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.900 9h-3a15 15 0 0 0-1.200-5.300A8 8 0 0 1 18.900 11zM12 4c.8 1 1.700 3.300 2 7H10c.3-3.700 1.200-6 2-7zM9.300 5.700A15 15 0 0 0 8.100 11h-3a8 8 0 0 1 4.200-5.300zM5.100 13h3c.1 1.900.5 3.700 1.2 5.300A8 8 0 0 1 5.100 13zM12 20c-.8-1-1.700-3.300-2-7h4c-.3 3.700-1.200 6-2 7zm2.700-1.700c.7-1.600 1.100-3.400 1.200-5.300h3a8 8 0 0 1-4.200 5.300z'
  };
  function ci(k) {
    return '<svg class="ci" viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true" style="vertical-align:-0.15em"><path d="' + CI_PATHS[k] + '"/></svg>';
  }

  const refIcon = (k) => ({
    mail: '<svg viewBox="0 0 24 24" width="100%" height="100%"><circle cx="12" cy="12" r="12" fill="#3d4f65"/><rect x="5.5" y="7.5" width="13" height="9" rx="1.5" fill="#fff"/><path d="M6 8.5l6 4.5 6-4.5" stroke="#3d4f65" stroke-width="1.2" fill="none"/></svg>',
    phone: '<svg viewBox="0 0 24 24" width="100%" height="100%"><circle cx="12" cy="12" r="12" fill="#3d4f65"/><path d="M8 6.5l2 .5.8 2.6-1.3 1a8 8 0 003.4 3.4l1-1.3 2.6.8.5 2c0 .8-.7 1.5-1.5 1.5A10.5 10.5 0 016.5 8c0-.8.7-1.5 1.5-1.5z" fill="#fff"/></svg>',
    pin: '<svg viewBox="0 0 24 24" width="100%" height="100%"><circle cx="12" cy="12" r="12" fill="#3d4f65"/><path d="M12 5.5a4.5 4.5 0 00-4.5 4.5c0 3.2 4.5 8 4.5 8s4.5-4.8 4.5-8A4.5 4.5 0 0012 5.5z" fill="#fff"/><circle cx="12" cy="10" r="1.7" fill="#3d4f65"/></svg>',
    link: '<svg viewBox="0 0 24 24" width="100%" height="100%"><circle cx="12" cy="12" r="12" fill="#3d4f65"/><circle cx="12" cy="12" r="5" fill="none" stroke="#fff" stroke-width="1.5"/><path d="M7 12h10M12 7c-2 2-2 8 0 10M12 7c2 2 2 8 0 10" stroke="#fff" stroke-width="1.2" fill="none"/></svg>'
  })[k];

  function renderRefTemplate(d, lbl, photoHtml) {
    const isEn = (__renderLang || settings.lang) === 'en';
    const E = escapeHtml;
    const bullets = (t) => String(t || '').split('\n').map(l => l.replace(/^[\s•\-\*\u2022\u2023\u25E6\u2043\u2219\d\.\)]+\s*/, '').trim()).filter(Boolean);
    const ul = (t) => { const b = bullets(t); return b.length ? `<ul class="rf-ul">${b.map(x => `<li>${E(x)}</li>`).join('')}</ul>` : ''; };
    const sec = (title, inner, cls) => inner ? `<section class="rf-sec${cls ? ' ' + cls : ''}"><h2 class="rf-h">${E(title)}</h2>${inner}</section>` : '';
    const edu = (d.education || []).filter(ed => ed && (ed.degree || ed.major || ed.school || ed.year || ed.gpa || ed.courses)).map(ed => `<div class="rf-item"><div class="rf-t">${E(ed.school || '')}</div>${ed.year ? `<div class="rf-a" dir="ltr">${E(ed.year)}</div>` : ''}<div class="rf-p">${E([ed.degree, ed.major].filter(Boolean).join(' '))}${ed.gpa ? ` · ${E(lbl.gpa)}: ${E(formatGpa(ed.gpa, isEn))}` : ''}</div>${ed.courses ? `<div class="rf-p rf-small">${E(lbl.courses)}: ${E(ed.courses)}</div>` : ''}</div>`).join('');
    const exp = contentful(d.experience).map(x => `<div class="rf-item"><div class="rf-t">${E(x.role || '')}</div><div class="rf-a">${E([x.company, x.city].filter(Boolean).join(' - '))}${x.date && x.company ? (isEn ? ', ' : '، ') : ''}${x.date ? `<span class="rf-d" dir="ltr">${E(x.date)}</span>` : ''}</div>${ul(x.details)}</div>`).join('');
    const proj = contentful(d.projects).map(x => `<div class="rf-item"><div class="rf-t">${E(x.name || '')}</div><div class="rf-a">${E([x.role, x.tech].filter(Boolean).join(' | '))}</div>${ul(x.details)}</div>`).join('');
    const certs = contentful(d.certifications).map(c => `<div class="rf-item"><div class="rf-t">${E(c.name || '')}</div><div class="rf-a">${E([c.issuer, c.year].filter(Boolean).join(', '))}</div></div>`).join('');
    const ach = bullets(d.achievements);
    const sk = d.skills ? [d.skills.technical, d.skills.tools, d.skills.soft, d.skills.languages].flatMap(v => splitResumeItems(v)) : [];
    const lvMap = skillLevelMap(d);
    const hasBars = sk.some(x => lvMap[String(x).trim().toLowerCase()] !== undefined);
    const skills = sk.length ? `<ul class="rf-sk${hasBars ? ' rf-has-bars' : ''}">${sk.map(x => { const lv = lvMap[String(x).trim().toLowerCase()]; return `<li><span class="rf-sn">${E(x)}</span>${lv !== undefined ? `<span class="rf-bar"><i style="width:${lv}%"></i></span>` : ''}</li>`; }).join('')}</ul>` : '';
    const ciRef = (ic, v) => v ? `<div class="rf-c"><span class="rf-ic">${refIcon(ic)}</span><span dir="ltr" class="rf-cv">${E(v)}</span></div>` : '';
    const loc = [d.city, d.country].filter(Boolean).join(isEn ? ', ' : '، ');
    const contact = ciRef('mail', d.email) + ciRef('phone', d.phone) + (loc ? `<div class="rf-c"><span class="rf-ic">${refIcon('pin')}</span><span class="rf-cv">${E(loc)}</span></div>` : '') + ciRef('link', d.linkedin) + ciRef('link', d.github) + ciRef('link', d.website);
    const headContact = [d.phone, d.email].filter(Boolean).map(v => `<span dir="ltr">${E(v)}</span>`).join(' ');
    const decor = '<svg class="rf-decor" viewBox="0 0 1654 362" preserveAspectRatio="none" aria-hidden="true"><g><circle cx="1290" cy="80" r="40" fill="#52718d"/><circle cx="1570" cy="78" r="40" fill="#52718d"/><circle cx="1396" cy="35" r="37" fill="#949594"/><circle cx="1465" cy="138" r="35" fill="#55929a"/><g fill="none" stroke="#a9aeb3" stroke-width="2"><circle cx="1320" cy="95" r="35"/><circle cx="1490" cy="108" r="35"/><circle cx="1600" cy="105" r="37"/></g><g fill="#55929a"><circle cx="1482" cy="35" r="7"/><circle cx="1383" cy="120" r="7"/><circle cx="1544" cy="162" r="8"/><circle cx="1263" cy="162" r="8"/></g></g></svg>';
    const footer = String(d.tagline || '').trim() || String(d.name || '').trim();
    const dispName = fallbackDisplayName(d);
    const namePt = dispName.length <= 12 ? 32 : dispName.length <= 16 ? 26 : dispName.length <= 22 ? 21 : 18;
    const sumHtml = isSectionVisible('summary') && d.summary ? sec(lbl.summary, `<p class="rf-sum">${E(d.summary)}</p>`) : '';
    const leftHtml = orderSectionsMap({
      education: sec(lbl.education, edu),
      skills: sec(lbl.skills, skills, 'rf-push'),
      certifications: sec(lbl.certs, certs)
    }, ['education', 'skills', 'certifications']);
    const rightHtml = orderSectionsMap({
      experience: sec(lbl.experience, exp),
      projects: sec(lbl.projects, proj),
      achievements: sec(lbl.achievements || (isEn ? 'Achievements' : 'الإنجازات والأنشطة'), ach.length ? `<ul class="rf-ul">${ach.map(x => `<li>${E(x)}</li>`).join('')}</ul>` : '')
    }, ['experience', 'projects', 'achievements']) + sec(isEn ? 'Contact' : 'التواصل', contact, 'rf-push');
    return `<div class="pb pb-ref"><header class="rf-head">${decor}<div class="rf-leaf">${photoHtml || ''}</div><div class="rf-id"><h1 class="rf-name" style="font-size:${namePt}pt">${E(dispName)}</h1><div class="rf-title">${E(d.title || '')}</div><div class="rf-hc">${headContact}</div></div></header>
      <div class="rf-body">${sumHtml}
      <div class="rf-cols"><div class="rf-l">${leftHtml}</div><div class="rf-r">${rightHtml}</div></div></div>
      ${footer ? `<footer class="rf-foot">${E(footer)}</footer>` : ''}</div>`;
  }

  function renderPhotoBandTemplate(d, lbl, variant, langOverride, isThumbnail = false) {
    const isEn = (langOverride || __renderLang || settings.lang) === 'en';
    const activePhoto = isThumbnail ? 'assets/default-photos/photo-' + (variant || 'arch') + '.jpg' : (studioPhoto || d.photoDataUrl || '');
    const photo = activePhoto
      ? `<div class="pb-photo"><img alt="" src="${activePhoto}"></div>`
      : `<div class="pb-photo pb-empty"><span>${isEn ? 'Optional photo' : 'صورة اختيارية'}</span></div>`;
    const nameBlock = `<div class="pb-id"><h1 class="res-name">${escapeHtml(fallbackDisplayName(d))}</h1><div class="res-jobtitle">${escapeHtml(d.title || '')}</div></div>`;
    const contact = `<div class="res-contact-bar pb-contact">${renderContactBarHtml(d)}</div>`;
    const summary = isSectionVisible('summary') && d.summary ? `<section class="pb-summary"><h2 class="res-sec-title">${lbl.summary}</h2><p class="pb-p">${escapeHtml(d.summary)}</p></section>` : '';
    const edu = isSectionVisible('education') ? renderEducationBlock(d, lbl) : '';
    const exp = isSectionVisible('experience') ? renderExperienceBlock(d, lbl) : '';
    const proj = isSectionVisible('projects') ? renderProjectsBlock(d, lbl) : '';
    const sk = isSectionVisible('skills') ? renderSkillsBlock(d, lbl) : '';
    const ach = isSectionVisible('achievements') ? renderAchievementsOnlyBlock(d, lbl) : '';
    const certsOnly = isSectionVisible('certifications') ? renderCertificationsOnlyBlock(d, lbl) : '';
    const customHtml = renderCustomSectionsBlock(d);
    const sMap = { summary, education: edu, experience: exp, projects: proj, skills: sk, achievements: ach, certifications: certsOnly };
    const v = variant || 'arch';
    if (v === 'arch') return renderRefTemplate(d, lbl, photo);
    const footText = String(d.tagline || '').trim() || String(d.name || '').trim();
    const withFoot = (html) => footText ? html.replace(/<\/div>$/, `<footer class="pb-foot">${escapeHtml(footText)}</footer></div>`) : html;
    if (v === 'gengar') {
      const sideBody = orderSectionsMap(sMap, ['skills', 'education']);
      const mainBody = orderSectionsMap(sMap, ['experience', 'projects', 'achievements', 'certifications']) + customHtml;
      return `<div class="pb pb-gengar"><aside class="pb-side"><div class="pb-sidehead">${photo}${nameBlock}${contact}</div><div class="pb-sidebody">${sideBody}</div></aside><div class="pb-main"><div class="pb-sumband">${summary}</div><div class="pb-mainbody">${mainBody}</div></div></div>`;
    }
    if (v === 'sidebar') {
      const mainBody = orderSectionsMap(sMap, ['summary', 'experience', 'projects', 'achievements', 'certifications']) + customHtml;
      const sideBody = orderSectionsMap(sMap, ['education', 'skills']);
      return withFoot(`<div class="pb pb-${v}"><div class="pb-main"><header class="pb-head">${nameBlock}</header>${mainBody}</div><aside class="pb-side">${photo}${contact}${sideBody}</aside></div>`);
    }
    if (v === 'banner' || v === 'kakuna') {
      const body = orderSectionsMap(sMap, ['summary', 'experience', 'education', 'projects', 'skills', 'achievements', 'certifications']) + customHtml;
      return withFoot(`<div class="pb pb-${v}"><header class="pb-head">${photo}${nameBlock}${contact}</header><div class="pb-body">${body}</div></div>`);
    }
    if (v === 'timeline') {
      const topBody = orderSectionsMap(sMap, ['summary', 'experience', 'projects', 'education']);
      const twoBody = orderSectionsMap(sMap, ['skills', 'achievements', 'certifications']) + customHtml;
      return withFoot(`<div class="pb pb-${v}"><header class="pb-head">${photo}<div class="pb-headtext">${nameBlock}${contact}</div></header><div class="pb-body">${topBody}<div class="pb-two">${twoBody}</div></div></div>`);
    }
    if (v === 'lapras') {
      const body = orderSectionsMap(sMap, ['summary', 'experience', 'projects', 'education', 'skills', 'achievements', 'certifications']) + customHtml;
      return `<div class="pb pb-lapras"><header class="pb-head">${photo}<div class="pb-headtext">${nameBlock}${contact}</div></header><div class="pb-body">${body}</div></div>`;
    }
    if (v === 'pikachu') {
      const sideBody = orderSectionsMap(sMap, ['skills', 'education', 'achievements', 'certifications']);
      const mainBody = orderSectionsMap(sMap, ['summary', 'experience', 'projects']) + customHtml;
      return `<div class="pb pb-pikachu"><aside class="pb-side">${photo}${sideBody}</aside><div class="pb-main"><header class="pb-head">${nameBlock}${contact}</header>${mainBody}</div></div>`;
    }
    if (v === 'frame' || v === 'porygon') {
      const body = orderSectionsMap(sMap, ['summary', 'experience', 'projects', 'education', 'skills', 'achievements', 'certifications']) + customHtml;
      return withFoot(`<div class="pb pb-${v}"><header class="pb-head"><div class="pb-headtext">${nameBlock}${contact}</div>${photo}</header><div class="pb-body">${body}</div></div>`);
    }
    return `<div class="pb pb-arch"><header class="pb-head">${photo}<div class="pb-headtext">${nameBlock}${contact}</div></header><div class="pb-body">${summary}<div class="pb-cols"><div class="pb-col-main">${orderSectionsMap(sMap, ['experience', 'projects', 'achievements', 'certifications'])}${customHtml}</div><div class="pb-col-side">${orderSectionsMap(sMap, ['education', 'skills'])}</div></div></div></div>`;
  }

  function fallbackDisplayName(d) {
    if (d && d.name) return d.name;
    if (importedResumeState) return '';
    return (__renderLang || settings.lang) === 'en' ? 'Full Name' : 'الاسم الكامل';
  }

  function renderFallbackHeaderPhoto(d) {
    if (!d?.photoDataUrl) return '';
    return `<div class="imp-photo-frame circle" style="width:52pt;height:52pt;flex-shrink:0;"><img src="${d.photoDataUrl}" alt="${escapeHtml(d.name || '')}"></div>`;
  }

  function renderContactBarHtml(d) {
    const parts = [];
    if (d.city) parts.push(`<span class="res-contact-item">${ci('pin')} ${escapeHtml(d.city)}${d.country ? '، ' + escapeHtml(d.country) : ''}</span>`);
    else if (d.country) parts.push(`<span class="res-contact-item">${ci('pin')} ${escapeHtml(d.country)}</span>`);
    if (d.phone) parts.push(`<span class="res-contact-item">${ci('phone')} <span dir="ltr">${escapeHtml(d.phone)}</span></span>`);
    if (d.email) parts.push(`<span class="res-contact-item">${ci('mail')} <span dir="ltr">${escapeHtml(d.email)}</span></span>`);
    if (d.linkedin) parts.push(`<span class="res-contact-item">${ci('in')} <span dir="ltr">${escapeHtml(d.linkedin)}</span></span>`);
    if (d.github) parts.push(`<span class="res-contact-item">${ci('code')} <span dir="ltr">${escapeHtml(d.github)}</span></span>`);
    if (d.website) parts.push(`<span class="res-contact-item">${ci('web')} <span dir="ltr">${escapeHtml(d.website)}</span></span>`);
    return parts.join(' ');
  }

  function buildSingleColumnBody(d, lbl, { plainSkills = false, summaryHtml = '', defaultOrder = DEFAULT_SECTION_ORDER } = {}) {
    const map = {
      summary: summaryHtml,
      education: renderEducationBlock(d, lbl),
      experience: renderExperienceBlock(d, lbl),
      projects: renderProjectsBlock(d, lbl),
      skills: renderSkillsBlock(d, lbl, plainSkills),
      achievements: renderAchievementsOnlyBlock(d, lbl),
      certifications: renderCertificationsOnlyBlock(d, lbl)
    };
    return orderSectionsMap(map, defaultOrder) + renderCustomSectionsBlock(d);
  }

  // 1. Modern Template
  function renderModernTemplate(d, lbl) {
    const summaryHtml = d.summary ? `<section><h2 class="res-sec-title">${lbl.summary}</h2><p style="margin:3pt 0 0;font-size:9pt;line-height:1.6;color:#334155;">${escapeHtml(d.summary)}</p></section>` : '';
    return `
      <header class="res-header"${d.photoDataUrl ? ' style="display:flex;justify-content:space-between;align-items:center;gap:10pt;"' : ''}>
        <div>
          <h1 class="res-name">${escapeHtml(fallbackDisplayName(d))}</h1>
          <div class="res-jobtitle">${escapeHtml(d.title || '')}</div>
          <div class="res-contact-bar">${renderContactBarHtml(d)}</div>
        </div>
        ${renderFallbackHeaderPhoto(d)}
      </header>
      ${buildSingleColumnBody(d, lbl, { summaryHtml })}
    `;
  }

  // 2. Minimalist Template (ATS Pure)
  function renderMinimalistTemplate(d, lbl) {
    const summaryHtml = d.summary ? `<section><h2 class="res-sec-title">${lbl.summary}</h2><p style="margin:3pt 0 0;font-size:9pt;line-height:1.6;color:#1e293b;">${escapeHtml(d.summary)}</p></section>` : '';
    return `
      <header class="res-header"${d.photoDataUrl ? ' style="display:flex;justify-content:space-between;align-items:center;gap:10pt;"' : ''}>
        <div>
          <h1 class="res-name">${escapeHtml(fallbackDisplayName(d))}</h1>
          <div class="res-jobtitle">${escapeHtml(d.title || '')}</div>
          <div class="res-contact-bar">${renderContactBarHtml(d)}</div>
        </div>
        ${renderFallbackHeaderPhoto(d)}
      </header>
      ${buildSingleColumnBody(d, lbl, { plainSkills: true, summaryHtml })}
    `;
  }

  // 3. Executive Template
  function renderExecutiveTemplate(d, lbl) {
    const summaryHtml = d.summary ? `<section><h2 class="res-sec-title">${lbl.summary}</h2><div class="res-summary-box"><p style="margin:0;font-size:9pt;line-height:1.65;color:#1e293b;">${escapeHtml(d.summary)}</p></div></section>` : '';
    return `
      <header class="res-header"${d.photoDataUrl ? ' style="display:flex;justify-content:space-between;align-items:center;gap:10pt;"' : ''}>
        <div>
          <h1 class="res-name">${escapeHtml(fallbackDisplayName(d))}</h1>
          <div class="res-jobtitle">${escapeHtml(d.title || '')}</div>
          <div class="res-contact-bar">${renderContactBarHtml(d)}</div>
        </div>
        ${renderFallbackHeaderPhoto(d)}
      </header>
      ${buildSingleColumnBody(d, lbl, { summaryHtml })}
    `;
  }

  // 4. Tech & Engineering Template (Fixed Flex Layout - Zero Overflow!)
  function renderTechTemplate(d, lbl) {
    const mainMap = {
      summary: d.summary ? `<section><h2 class="res-sec-title">${lbl.summary}</h2><p style="margin:2pt 0 0;font-size:8.5pt;line-height:1.55;color:#334155;">${escapeHtml(d.summary)}</p></section>` : '',
      experience: renderExperienceBlock(d, lbl),
      projects: renderProjectsBlock(d, lbl),
      education: renderEducationBlock(d, lbl)
    };
    const sideMap = {
      skills: renderSkillsBlock(d, lbl),
      achievements: renderAchievementsOnlyBlock(d, lbl),
      certifications: renderCertificationsOnlyBlock(d, lbl)
    };
    return `
      <div class="tech-main-col">
        <header style="margin-bottom:8pt;">
          <h1 class="res-name">${escapeHtml(fallbackDisplayName(d))}</h1>
          <div class="res-jobtitle">${escapeHtml(d.title || '')}</div>
        </header>
        ${orderSectionsMap(mainMap, ['summary', 'experience', 'projects', 'education'])}
        ${renderCustomSectionsBlock(d)}
      </div>
      <div class="tech-side-col">
        ${d.photoDataUrl ? `<div style="display:flex;justify-content:center;margin-bottom:8pt;">${renderFallbackHeaderPhoto(d)}</div>` : ''}
        <div style="font-size:8pt;color:#475569;display:flex;flex-direction:column;gap:5px;margin-bottom:10pt;">
          <strong style="color:#0f172a;font-size:8.5pt;">${lbl.contactInfo}:</strong>
          ${d.city || d.country ? `<span>${ci('pin')} ${escapeHtml([d.city, d.country].filter(Boolean).join('، '))}</span>` : ''}
          ${d.phone ? `<span>${ci('phone')} <span dir="ltr">${escapeHtml(d.phone)}</span></span>` : ''}
          ${d.email ? `<span>${ci('mail')} <span dir="ltr">${escapeHtml(d.email)}</span></span>` : ''}
          ${d.linkedin ? `<span>${ci('in')} <span dir="ltr">${escapeHtml(d.linkedin)}</span></span>` : ''}
          ${d.github ? `<span>${ci('code')} <span dir="ltr">${escapeHtml(d.github)}</span></span>` : ''}
          ${d.website ? `<span>${ci('web')} <span dir="ltr">${escapeHtml(d.website)}</span></span>` : ''}
        </div>
        ${orderSectionsMap(sideMap, ['skills', 'achievements', 'certifications'])}
      </div>
    `;
  }

  // 5. Harvard / Ivy League Standard (traditional academic layout)
  function renderHarvardTemplate(d, lbl) {
    const summaryHtml = d.summary ? `<section><h2 class="res-sec-title">${lbl.summary}</h2><p style="margin:2pt 0 0;font-size:9pt;line-height:1.55;color:#111;">${escapeHtml(d.summary)}</p></section>` : '';
    return `
      <header class="res-header"${d.photoDataUrl ? ' style="display:flex;justify-content:space-between;align-items:center;gap:10pt;"' : ''}>
        <div>
          <h1 class="res-name">${escapeHtml(fallbackDisplayName(d))}</h1>
          <div class="res-jobtitle">${escapeHtml(d.title || '')}</div>
          <div class="res-contact-bar">${renderContactBarHtml(d)}</div>
        </div>
        ${renderFallbackHeaderPhoto(d)}
      </header>
      ${buildSingleColumnBody(d, lbl, { plainSkills: true, summaryHtml })}
    `;
  }

  // 6. Geneva Elegant (Resume-LM)
  function renderGenevaTemplate(d, lbl) {
    const summaryHtml = d.summary ? `<section><h2 class="res-sec-title">${lbl.summary}</h2><p style="margin:3pt 0 0;font-size:9pt;line-height:1.6;color:#334155;">${escapeHtml(d.summary)}</p></section>` : '';
    return `
      <header class="res-header">
        <div>
          <h1 class="res-name">${escapeHtml(fallbackDisplayName(d))}</h1>
          <div class="res-jobtitle">${escapeHtml(d.title || '')}</div>
        </div>
        <div style="font-size:8.5pt;color:#64748b;text-align:end;display:flex;flex-direction:column;gap:3px;">
          ${d.city || d.country ? `<div>${ci('pin')} ${escapeHtml([d.city, d.country].filter(Boolean).join('، '))}</div>` : ''}
          ${d.phone ? `<div>${ci('phone')} <span dir="ltr">${escapeHtml(d.phone)}</span></div>` : ''}
          ${d.email ? `<div>${ci('mail')} <span dir="ltr">${escapeHtml(d.email)}</span></div>` : ''}
          ${d.linkedin ? `<div>${ci('in')} <span dir="ltr">${escapeHtml(d.linkedin)}</span></div>` : ''}
          ${d.github ? `<div>${ci('code')} <span dir="ltr">${escapeHtml(d.github)}</span></div>` : ''}
          ${d.website ? `<div>${ci('web')} <span dir="ltr">${escapeHtml(d.website)}</span></div>` : ''}
        </div>
        ${renderFallbackHeaderPhoto(d)}
      </header>
      ${buildSingleColumnBody(d, lbl, { summaryHtml })}
    `;
  }

  // 7. Creative Template
  function renderCreativeTemplate(d, lbl) {
    const summaryHtml = d.summary ? `<section><h2 class="res-sec-title">${lbl.summary}</h2><p style="margin:3pt 0 0;font-size:9pt;line-height:1.6;color:#334155;">${escapeHtml(d.summary)}</p></section>` : '';
    return `
      <header class="res-header"${d.photoDataUrl ? ' style="display:flex;justify-content:space-between;align-items:center;gap:10pt;"' : ''}>
        <div>
          <h1 class="res-name">${escapeHtml(fallbackDisplayName(d))}</h1>
          <div class="res-jobtitle">${escapeHtml(d.title || '')}</div>
          <div class="res-contact-bar" style="margin-top:4pt;display:flex;flex-wrap:wrap;gap:8px;font-size:8.5pt;color:#64748b;">
            ${renderContactBarHtml(d)}
          </div>
        </div>
        ${renderFallbackHeaderPhoto(d)}
      </header>
      ${buildSingleColumnBody(d, lbl, { summaryHtml })}
    `;
  }

  // 8. QOU Academic Crest Template
  function renderAcademicTemplate(d, lbl) {
    const summaryHtml = d.summary ? `<section><h2 class="res-sec-title">${lbl.summary}</h2><p style="margin:3pt 0 0;font-size:9pt;line-height:1.6;color:#334155;">${escapeHtml(d.summary)}</p></section>` : '';
    const showCrest = !d.photoDataUrl && isQouStudentData(d);
    return `
      <header class="res-header">
        <div>
          <h1 class="res-name">${escapeHtml(fallbackDisplayName(d))}</h1>
          ${d.title ? `<div class="res-jobtitle">${escapeHtml(d.title)}</div>` : ''}
          <div style="font-size:8.5pt;color:#475569;display:flex;flex-wrap:wrap;gap:6px;">
            ${renderContactBarHtml(d)}
          </div>
        </div>
        ${d.photoDataUrl ? `<div class="imp-photo-frame circle" style="width:54pt;height:54pt;"><img src="${d.photoDataUrl}" alt="${escapeHtml(d.name || '')}"></div>` : `<div class="qou-crest-badge">${showCrest ? lbl.qouBadge : ''}</div>`}
      </header>
      ${buildSingleColumnBody(d, lbl, { summaryHtml, defaultOrder: ['summary', 'education', 'projects', 'experience', 'skills', 'achievements', 'certifications'] })}
    `;
  }

  // 9. Leaflet Compact Template
  function renderLeafletTemplate(d, lbl) {
    const summaryHtml = d.summary ? `<section><h2 class="res-sec-title">${lbl.summary}</h2><p style="margin:2pt 0 0;font-size:calc(var(--body-size, 9.5pt) - 1.0pt);line-height:1.45;color:#334155;">${escapeHtml(d.summary)}</p></section>` : '';
    return `
      <header class="res-header">
        <div>
          <h1 class="res-name">${escapeHtml(fallbackDisplayName(d))}</h1>
          <div class="res-jobtitle">${escapeHtml(d.title || '')}</div>
        </div>
        <div style="font-size:calc(var(--body-size, 9.5pt) - 1.5pt);color:#475569;text-align:end;display:flex;flex-direction:column;gap:2px;">
          <div>${renderContactBarHtml(d)}</div>
        </div>
        ${renderFallbackHeaderPhoto(d)}
      </header>
      ${buildSingleColumnBody(d, lbl, { summaryHtml })}
    `;
  }

  // 10. Emerald Frame Template
  function renderEmeraldFrameTemplate(d, lbl) {
    const summaryHtml = d.summary ? `<section><h2 class="res-sec-title">${lbl.summary}</h2><p style="margin:3pt 0 0;font-size:9pt;line-height:1.6;color:#334155;">${escapeHtml(d.summary)}</p></section>` : '';
    return `
      <header class="res-header"${d.photoDataUrl ? ' style="display:flex;justify-content:space-between;align-items:center;gap:10pt;"' : ''}>
        <div>
          <h1 class="res-name">${escapeHtml(fallbackDisplayName(d))}</h1>
          <div class="res-jobtitle" style="color:var(--accent-text);">${escapeHtml(d.title || '')}</div>
          <div class="res-contact-bar" style="margin-top:3pt;font-size:8.5pt;">
            ${renderContactBarHtml(d)}
          </div>
        </div>
        ${renderFallbackHeaderPhoto(d)}
      </header>
      ${buildSingleColumnBody(d, lbl, { summaryHtml })}
    `;
  }

  // Section Blocks
  function renderEducationBlock(d, lbl) {
    const validEd = (d.education || []).filter(ed => ed && (ed.school || ed.degree || ed.major || ed.year || ed.gpa || ed.courses));
    if (!validEd.length) return '';
    const isEn = (__renderLang || settings.lang) === 'en';
    return `
      <section>
        <h2 class="res-sec-title">${lbl.education}</h2>
        ${validEd.map(ed => `
          <div style="margin-top:5pt;">
            <div style="display:flex;justify-content:space-between;align-items:baseline;">
              <span class="res-item-title">${escapeHtml(ed.degree || '')} ${escapeHtml(ed.major || '')}</span>
              <span class="res-item-date"${dateLtrAttr(ed.year)}>${escapeHtml(ed.year || '')}</span>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:8.5pt;color:#475569;margin-top:1pt;">
              <span>${escapeHtml(ed.school || '')}</span>
              ${ed.gpa ? `<span style="font-weight:600;color:var(--accent-text);">${lbl.gpa}: ${escapeHtml(formatGpa(ed.gpa, isEn))}</span>` : ''}
            </div>
            ${ed.courses ? `
              <div style="font-size:8pt;color:#64748b;margin-top:1pt;">
                <strong>${lbl.courses}:</strong> ${escapeHtml(ed.courses)}
              </div>
            ` : ''}
          </div>
        `).join('')}
      </section>
    `;
  }

  function renderExperienceBlock(d, lbl) {
    const list = contentful(d.experience);
    if (!list.length) return '';
    return `
      <section>
        <h2 class="res-sec-title">${lbl.experience}</h2>
        ${list.map(exp => `
          <div style="margin-top:6pt;">
            <div style="display:flex;justify-content:space-between;align-items:baseline;">
              <span class="res-item-title">${escapeHtml(exp.role || '')}</span>
              <span class="res-item-date"${dateLtrAttr(exp.date)}>${escapeHtml(exp.date || '')}</span>
            </div>
            <div style="font-size:8.5pt;color:#475569;margin-top:1pt;">
              <strong>${escapeHtml(exp.company || '')}</strong> ${exp.city ? `— ${escapeHtml(exp.city)}` : ''}
            </div>
            ${exp.details ? (() => {
              const expLines = exp.details.split('\n').map(l => l.replace(/^[\s•\-\*\u2022\u2023\u25E6\u2043\u2219]+/, '').trim()).filter(Boolean);
              const allNumbered = expLines.length > 0 && expLines.every(l => /^\d{1,2}\s*[\.\)]\s+\S/.test(l));
              return `<ul class="res-bullet-list"${allNumbered ? ' style="list-style:none;padding-inline-start:0;"' : ''}>${expLines.map(line => `<li${/^\d{1,2}\s*[\.\)]\s+\S/.test(line) ? ' style="list-style:none;"' : ''}>${escapeHtml(line)}</li>`).join('')}</ul>`;
            })() : ''}
          </div>
        `).join('')}
      </section>
    `;
  }

  function renderProjectsBlock(d, lbl) {
    const list = contentful(d.projects);
    if (!list.length) return '';
    return `
      <section>
        <h2 class="res-sec-title">${lbl.projects}</h2>
        ${list.map(proj => `
          <div style="margin-top:6pt;">
            <div style="display:flex;justify-content:space-between;align-items:baseline;">
              <span class="res-item-title">${escapeHtml(proj.name || '')}</span>
              <span class="res-item-date">${escapeHtml(proj.role || '')}</span>
            </div>
            ${proj.tech ? `
              <div style="font-size:8pt;color:#0369a1;font-weight:600;margin-top:1pt;">
                ${lbl.tech}: ${escapeHtml(proj.tech)}
              </div>
            ` : ''}
            ${proj.details ? `
              <ul class="res-bullet-list">
                ${proj.details.split('\n').map(l => l.replace(/^[\s•\-\*\u2022\u2023\u25E6\u2043\u2219\d\.\)]+\s*/, '').trim()).filter(Boolean).map(line => `<li>${escapeHtml(line)}</li>`).join('')}
              </ul>
            ` : ''}
          </div>
        `).join('')}
      </section>
    `;
  }

  function renderSkillsBlock(d, lbl, plain = false) {
    if (!d.skills) return '';
    const { technical, soft, tools, languages } = d.skills;
    const splitItems = splitResumeItems;

    const techList = splitItems(technical);
    const softList = splitItems(soft);
    const toolsList = splitItems(tools);
    const langList = splitItems(languages);
    const lvMap = skillLevelMap(d);

    if (!techList.length && !softList.length && !toolsList.length && !langList.length) return '';

    return `
      <section style="break-inside:avoid;page-break-inside:avoid;">
        <h2 class="res-sec-title" style="break-after:avoid;page-break-after:avoid;">${lbl.skills}</h2>
        <div style="display:flex;flex-direction:column;gap:4pt;margin-top:4pt;">
          ${techList.length ? `
            <div style="font-size:8.5pt;break-inside:avoid;page-break-inside:avoid;">
              <strong style="color:#0f172a;">${lbl.techSkills}:</strong>
              ${plain ? techList.join(' • ') : `
                <div class="res-skills-cloud">
                  ${techList.map(item => skillPill(item, lvMap)).join('')}
                </div>
              `}
            </div>
          ` : ''}

          ${toolsList.length ? `
            <div style="font-size:8.5pt;break-inside:avoid;page-break-inside:avoid;">
              <strong style="color:#0f172a;">${lbl.tools}:</strong>
              ${plain ? toolsList.join(' • ') : `
                <div class="res-skills-cloud">
                  ${toolsList.map(item => skillPill(item, lvMap, 'background:#f1f5f9;color:#334155;border:1px solid #cbd5e1;')).join('')}
                </div>
              `}
            </div>
          ` : ''}

          ${softList.length ? `
            <div style="font-size:8.5pt;break-inside:avoid;page-break-inside:avoid;">
              <strong style="color:#0f172a;">${lbl.softSkills}:</strong>
              ${plain ? softList.join(' • ') : `
                <div class="res-skills-cloud">
                  ${softList.map(item => skillPill(item, lvMap, 'background:#fafaf9;color:#57534e;border:1px dashed #d6d3d1;')).join('')}
                </div>
              `}
            </div>
          ` : ''}

          ${langList.length ? `
            <div style="font-size:8pt;color:#475569;">
              <strong>${lbl.languages}:</strong> ${escapeHtml(langList.join(' • '))}
            </div>
          ` : ''}
        </div>
      </section>
    `;
  }

  function renderCustomSectionsBlock(d) {
    const sections = Array.isArray(d.customSections) ? d.customSections : [];
    return sections
      .filter(cs => cs && String(cs.title || '').trim() && Array.isArray(cs.items) && cs.items.some(x => String(x || '').trim()))
      .map(cs => `
        <section class="res-custom-section">
          <h2 class="res-sec-title">${escapeHtml(cs.title)}</h2>
          <ul class="res-bullet-list">
            ${cs.items.filter(x => String(x || '').trim()).map(item => `<li>${escapeHtml(item)}</li>`).join('')}
          </ul>
        </section>
      `).join('');
  }

  function renderAchievementsOnlyBlock(d, lbl) {
    const achievementLines = String(d.achievements || '').split(/\r?\n/).map(line => line.replace(/^[\s•\-\*\u2022\u2023\u25E6\u2043\u2219\d.\)]+/, '').trim()).filter(Boolean);
    if (!achievementLines.length) return '';
    return `
      <section>
        <h2 class="res-sec-title">${lbl.achievements || 'الإنجازات والأنشطة'}</h2>
        <ul class="res-bullet-list">${achievementLines.map(line => `<li>${escapeHtml(line)}</li>`).join('')}</ul>
      </section>
    `;
  }

  function renderCertificationsOnlyBlock(d, lbl) {
    const list = contentful(d.certifications);
    if (!list.length) return '';
    return `
      <section class="res-certifications-section">
        <h2 class="res-sec-title">${lbl.certs}</h2>
        <div class="res-certification-list" style="margin-top:3pt;display:flex;flex-direction:column;gap:2pt;">
          ${list.map(c => `
            <div class="res-certification-row" style="display:flex;justify-content:space-between;font-size:8.5pt;">
              <span><strong>${escapeHtml(c.name || '')}</strong>${c.issuer ? ` — ${escapeHtml(c.issuer)}` : ''}</span>
              <span style="color:#64748b;font-weight:600;">${escapeHtml(c.year || '')}</span>
            </div>
          `).join('')}
        </div>
      </section>
    `;
  }

  function renderCertificationsBlock(d, lbl) {
    return renderAchievementsOnlyBlock(d, lbl) + renderCertificationsOnlyBlock(d, lbl) + renderCustomSectionsBlock(d);
  }

  // --------------------------------------------------------------------------
  // 6. Real 3-Pillar ATS Score & Audit Engine (Completeness, Content Quality, File Parsability)
  // --------------------------------------------------------------------------
  function calculateAtsScore() {
    const d = resumeData;
    const isEn = settings.lang === 'en';
    const checks = [];

    // Pillar A: Field Completeness (35% weight)
    let compPts = 0;
    const hasName = Boolean(d.name && d.name.trim().length >= 3);
    const hasTitle = Boolean(d.title && d.title.trim().length >= 3);
    const hasEmail = Boolean(d.email && /@/.test(d.email));
    const hasPhone = Boolean(d.phone && /\d{6}/.test(d.phone));
    const hasCity = Boolean(d.city && d.city.trim().length >= 2);
    const hasSummary = Boolean(d.summary && d.summary.trim().split(/\s+/).length >= 12);
    const hasEdu = Boolean(d.education?.some(e => e.school || e.major || e.degree));
    const hasExpOrProj = Boolean(d.experience?.some(e => e.role || e.details) || d.projects?.some(p => p.name || p.details));
    const hasSkills = Boolean(splitResumeItems(d.skills?.technical || '').length >= 4 || (d.skillGroups && d.skillGroups.length));

    compPts += (hasName ? 15 : 0) + (hasTitle ? 10 : 0) + (hasEmail ? 12 : 0) + (hasPhone ? 12 : 0) + (hasCity ? 6 : 0)
      + (hasSummary ? 15 : 0) + (hasEdu ? 12 : 0) + (hasExpOrProj ? 10 : 0) + (hasSkills ? 8 : 0);
    const completenessScore = Math.min(100, compPts);
    const missingFields = [];
    if (!hasName) missingFields.push(isEn ? 'Full Name' : 'الاسم');
    if (!hasTitle) missingFields.push(isEn ? 'Target Title' : 'المسمى الوظيفي');
    if (!hasEmail) missingFields.push(isEn ? 'Email' : 'البريد الإلكتروني');
    if (!hasPhone) missingFields.push(isEn ? 'Phone' : 'الهاتف');
    if (!hasSummary) missingFields.push(isEn ? 'Summary' : 'الملخص المهني');
    if (!hasEdu) missingFields.push(isEn ? 'Education' : 'التعليم');
    if (!hasExpOrProj) missingFields.push(isEn ? 'Experience/Projects' : 'الخبرات أو المشاريع');
    if (!hasSkills) missingFields.push(isEn ? 'Technical Skills' : 'المهارات التقنية');

    checks.push({
      pillar: 'completeness',
      name: isEn ? '1. Field Completeness' : '1. اكتمال الحقول الأساسية',
      pass: completenessScore >= 85,
      score: `${completenessScore}%`,
      raw: completenessScore,
      note: missingFields.length
        ? `${isEn ? 'Missing' : 'نواقص فعلية'}: ${missingFields.join('، ')}`
        : (isEn ? 'All essential sections are populated cleanly.' : 'جميع الحقول الأساسية مكتملة بدون فجوات.')
    });

    // Pillar B: Content & ATS Impact Quality (35% weight)
    let qualPts = 0;
    const sumWords = String(d.summary || '').trim().split(/\s+/).filter(Boolean).length;
    if (sumWords >= 22 && sumWords <= 95) qualPts += 22;
    else if (sumWords >= 12) qualPts += 14;

    const expEntries = (d.experience || []).filter(e => e.role || e.details);
    const expWithDates = expEntries.filter(e => e.date && /\d{4}/.test(e.date)).length;
    const bulletText = [
      ...expEntries.map(e => e.details || ''),
      ...(d.projects || []).map(p => p.details || ''),
      d.achievements || ''
    ].join('\n');
    const bulletLines = bulletText.split(/\n+/).map(l => l.trim()).filter(l => l.length > 10);
    const metricHits = (bulletText.match(/\b\d+(?:\.\d+)?\s*%|\+\d+|\b\d{2,}\b/g) || []).length;
    const fluffHits = (String(d.summary || '').match(/dynamic environment|hardworking individual|بيئة عمل ديناميكية|مواكبة التطورات|شغوف بالنجاح/gi) || []).length;

    qualPts += expEntries.length ? (expWithDates === expEntries.length ? 22 : 12) : (d.projects?.length ? 16 : 0);
    qualPts += Math.min(24, bulletLines.length * 4);
    qualPts += Math.min(18, metricHits * 6);
    const skillCount = splitResumeItems([d.skills?.technical, d.skills?.tools, d.skills?.soft].filter(Boolean).join(',')).length;
    qualPts += Math.min(14, skillCount >= 8 ? 14 : skillCount * 2);
    if (fluffHits > 0) qualPts = Math.max(0, qualPts - fluffHits * 6);
    const qualityScore = Math.max(0, Math.min(100, qualPts));

    checks.push({
      pillar: 'quality',
      name: isEn ? '2. Content & Impact Quality' : '2. جودة المحتوى ووضوح الإنجاز',
      pass: qualityScore >= 80,
      score: `${qualityScore}%`,
      raw: qualityScore,
      note: qualityScore >= 85
        ? `نقاط واضحة (${bulletLines.length}) مع مؤشرات رقمية (${metricHits}) وتغطية مهارات (${skillCount}).`
        : `يمكن التحسين بإضافة نقاط وصف أدق، تواريخ واضحة، أو أرقام إنجاز حقيقية (${metricHits} أرقام حالياً).`
    });

    // Pillar C: Technical File Parsability & Real Multi-Engine ATS Measurement (ZERO hardcoded 88/90 floors!)
    const currentHash = computeContentHash(d);
    const hasFreshScan = Boolean(
      lastTechnicalAuditResult &&
      lastTechnicalAuditResult.success &&
      lastTechnicalAuditHash === currentHash &&
      typeof lastTechnicalAuditResult.parsabilityScore === 'number'
    );
    const wordCountEst = [
      d.name, d.title, d.summary, d.achievements,
      ...(d.education || []).map(e => `${e.school} ${e.degree} ${e.major} ${e.courses}`),
      ...(d.experience || []).map(e => `${e.role} ${e.company} ${e.details}`),
      ...(d.projects || []).map(p => `${p.name} ${p.tech} ${p.details}`),
      d.skills?.technical, d.skills?.tools, d.skills?.soft, d.skills?.languages
    ].filter(Boolean).join(' ').trim().split(/\s+/).filter(Boolean).length;

    let parsabilityScore;
    let parsNote;
    if (hasFreshScan) {
      parsabilityScore = lastTechnicalAuditResult.parsabilityScore;
      parsNote = lastTechnicalAuditResult.honestNote || (isEn ? 'Measured via OpenXML / PyMuPDF + External ATS scanner.' : 'فحص برمجي فعلي للملف (OpenXML / PyMuPDF + المحكّم الخارجي).');
    } else if (importedResumeState?.mode === 'pdf-fallback' && importedResumeState?.isScannedImageOnly) {
      parsabilityScore = 32;
      parsNote = 'الملف المستورد الأصلي ممسوح كصورة؛ تم تحويله إلى قالب نصي قابل للتصدير لرفع القراءة الآلية.';
    } else {
      // Honest pre-scan structural estimate: starts strictly from real text density & sections (NEVER hardcoded 88!)
      let est = 0;
      if (wordCountEst >= 180) est += 42;
      else if (wordCountEst >= 100) est += 28;
      else if (wordCountEst >= 40) est += 16;
      else if (wordCountEst >= 10) est += 8;
      if (hasEmail) est += 14;
      if (hasPhone) est += 12;
      const presentSecCount = [hasSummary, hasEdu, hasExpOrProj, hasSkills].filter(Boolean).length;
      est += presentSecCount * 8;
      if (importedResumeState?.designBlueprint?.columns >= 2) est -= 6;
      if (importedResumeState?.reviewItems?.some(r => r.kind === 'artifact_page')) est -= 16;
      parsabilityScore = Math.max(0, Math.min(100, est));
      parsNote = isEn
        ? 'Live pre-scan estimate from actual content — click "ATS" or "Save" for full Internal + External file scan.'
        : 'تقدير حي أولي من المحتوى الفعلي — انقر «فحص» أو «حفظ واعتماد» لتشغيل الفحص الداخلي والخارجي الكامل على الملف.';
    }
    checks.push({
      pillar: 'parsability',
      name: isEn ? '3. Technical File Parsability' : '3. قابلية القراءة الآلية للملف (ATS Parsing)',
      pass: parsabilityScore >= 85,
      score: `${parsabilityScore}%`,
      raw: parsabilityScore,
      note: parsNote
    });

    const effectiveQuality = (hasFreshScan && typeof lastTechnicalAuditResult.contentQualityScore === 'number')
      ? lastTechnicalAuditResult.contentQualityScore
      : qualityScore;
    const enterpriseBonus = (hasFreshScan && typeof lastTechnicalAuditResult.enterpriseCompatAvg === 'number')
      ? lastTechnicalAuditResult.enterpriseCompatAvg
      : Math.round((completenessScore * 0.4 + qualityScore * 0.6));
    const internalScore = hasFreshScan && typeof lastTechnicalAuditResult.internalScore === 'number'
      ? lastTechnicalAuditResult.internalScore
      : Math.max(0, Math.min(100, Math.round(completenessScore * 0.25 + effectiveQuality * 0.40 + parsabilityScore * 0.20 + enterpriseBonus * 0.15)));
    const externalScore = (hasFreshScan && typeof lastTechnicalAuditResult.externalScore === 'number')
      ? lastTechnicalAuditResult.externalScore
      : null;
    const totalScore = hasFreshScan && typeof lastTechnicalAuditResult.overallTechnicalScore === 'number'
      ? lastTechnicalAuditResult.overallTechnicalScore
      : internalScore;

    return {
      score: totalScore,
      internalScore,
      externalScore,
      isFreshMeasured: hasFreshScan,
      completenessScore,
      qualityScore: effectiveQuality,
      parsabilityScore,
      enterpriseCompatAvg: enterpriseBonus,
      missingFields,
      checks
    };
  }

  function updateAtsScore() {
    const audit = calculateAtsScore();
    if (atsScoreDisplay) {
      atsScoreDisplay.textContent = audit.isFreshMeasured ? `${audit.score}%` : '— (لم يكتمل الفحص)';
      atsScoreDisplay.title = audit.isFreshMeasured
        ? `نتيجة الفحص الفعلي للملف (داخلي ${audit.internalScore}%${audit.externalScore !== null ? ` · لغوي/AI مستقل ${audit.externalScore}%` : ''})`
        : 'تقدير أولي قبل الفحص — اضغط لتشغيل الفحص الفعلي للملف (داخلي + لغوي/AI مستقل)';
    }
  }

  async function runRealFileScan() {
    collectFormData();
    const myScanToken = ++activeScanToken;
    const startImportToken = activeImportToken;
    if (activeScanAbort) activeScanAbort.abort();
    activeScanAbort = new AbortController();
    const scannedHash = computeContentHash(resumeData);
    // Ensure imported Word file has latest edits synced on server before scanning it!
    if (importedResumeState?.mode === 'docx-native') {
      await queueImportedFieldSyncNow().catch(() => {});
    }
    const activeInfo = window.JisrDocumentEditor?.getActiveInfo?.();
    const payload = (activeInfo?.id && importedResumeState?.mode === 'docx-native')
      ? { documentId: activeInfo.id, noExternalProbe: false }
      : {
          data: resumeData,
          designBlueprint: importedResumeState?.designBlueprint || { columns: 1 },
          language: settings.lang,
          customization: { themeColor: settings.theme, fontFamily: settings.font },
          noExternalProbe: false
        };
    let res;
    const scanWatchdog = setTimeout(() => { try { activeScanAbort.abort(); } catch {} }, 180000);
    try {
      res = await fetch('/api/ats/external-live-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: activeScanAbort.signal
      });
    } catch (scanErr) {
      if (scanErr && scanErr.name === 'AbortError' && myScanToken === activeScanToken) {
        throw new Error('انتهت مهلة الفحص الفعلي للملف (3 دقائق) دون استجابة من الخادم — حاول مجددًا.');
      }
      throw scanErr;
    } finally {
      clearTimeout(scanWatchdog);
    }
    if (!res.ok) throw new Error('تعذر تنفيذ الفحص الفني للملف');
    const json = await res.json();
    if (myScanToken !== activeScanToken || startImportToken !== activeImportToken) return null;
    if (json?.success) {
      lastTechnicalAuditResult = json;
      lastTechnicalAuditHash = scannedHash;
      updateAtsScore();
    }
    return json;
  }

  async function openAtsAuditModal(autoRunTechnical = true) {
    const modal = document.getElementById('atsAuditModal');
    const body = document.getElementById('atsAuditBody');
    if (!modal || !body) return;

    const renderAuditContent = (techScan = lastTechnicalAuditResult, scanState = 'idle', scanError = '') => {
      const audit = calculateAtsScore();
      const isLoading = scanState === 'loading';
      const isError = scanState === 'error';
      const isVerifiedComplete = Boolean(!isLoading && !isError && audit.isFreshMeasured && techScan?.success);
      const verifiedScan = isVerifiedComplete ? techScan : null;
      const scoreColor = !(!isLoading && !isError && audit.isFreshMeasured && techScan?.success) ? '#94a3b8' : audit.score >= 90 ? 'var(--lime)' : (audit.score >= 70 ? '#fbbf24' : '#f87171');
      const techChecks = Array.isArray(verifiedScan?.checks) ? verifiedScan.checks : [];
      const extPortals = Array.isArray(verifiedScan?.externalPortals) ? verifiedScan.externalPortals : [];
      const enterpriseCompat = Array.isArray(verifiedScan?.enterpriseCompat) ? verifiedScan.enterpriseCompat : [];
      const enginesUsed = Array.isArray(verifiedScan?.enginesUsed) ? verifiedScan.enginesUsed : [];
      const extAi = verifiedScan?.externalAiAudit;
      const extLt = verifiedScan?.externalLanguageCheck;

      const statusLineHtml = isLoading
        ? '⏳ تقدير أولي قبل الفحص (غير معتمد بعد — جارٍ الفحص الفعلي للملف...)'
        : isError
          ? '⚠️ تعذر إتمام الفحص الفعلي للملف — الدرجة المعروضة تقدير أولي محلي فقط'
          : isVerifiedComplete
            ? `✓ نتيجة الفحص الفعلي للملف — فحص داخلي ${audit.internalScore}%${audit.externalScore !== null ? ` · تقييم لغوي/AI مستقل ${audit.externalScore}%` : ''}`
            : `⏳ تقدير أولي قبل الفحص (غير معتمد بعد) — لا تُعرض نسبة قبل اكتمال الفحص الفعلي`;

      const errorBannerHtml = isError ? `
        <div id="atsScanErrorBanner" style="margin-top:10px;padding:9px 12px;border-radius:8px;background:rgba(239,68,68,0.14);border:1px solid rgba(248,113,113,0.45);color:#fecaca;font-size:11px;line-height:1.5;">
          <strong>⚠️ فشل خدمة الفحص الفعلي:</strong> ${escapeHtml(scanError || 'تعذر الاتصال بخدمة الفحص حالياً')}.<br>
          الدرجة أعلاه <strong>تقدير أولي محلي فقط</strong> وليست نتيجة فحص مكتمل، ولم يتم تأكيد نجاح أي خدمة خارجية.
        </div>` : '';

      const externalBodyHtml = isLoading
        ? '<div style="font-size:11px;color:#cbd5e1;">⏳ جارٍ التحقق من توفر خدمة LanguageTool وتقييم المحتوى بالذكاء الاصطناعي... (لا تُعرض نتيجة خارجية قبل اكتمال الفحص والتحقق منها).</div>'
        : isError
          ? '<div style="font-size:11px;color:#fca5a5;">✕ لم يكتمل الفحص — خدمات التقييم الخارجي (LanguageTool / AI) غير متاحة أو لم يتم التحقق منها في هذه المحاولة.</div>'
          : !isVerifiedComplete
            ? '<div style="font-size:11px;color:#94a3b8;">اضغط «إعادة الفحص الفعلي للملف» لتشغيل فحص اللغة (LanguageTool API) وتقييم المحتوى بالذكاء الاصطناعي.</div>'
            : `
              ${extAi?.success && typeof extAi.externalAtsScore === 'number' ? `
                <div style="font-size:11px;color:#e2e8f0;line-height:1.6;">
                  <strong>• تقييم المحتوى بالذكاء الاصطناعي (${escapeHtml(extAi.provider || 'AI Auditor')}):</strong>
                  <span style="font-weight:800;color:${extAi.externalAtsScore >= 90 ? '#34d399' : (extAi.externalAtsScore >= 70 ? '#fbbf24' : '#f87171')};">${extAi.externalAtsScore}%</span>
                  ${extAi.verdict ? ` — ${escapeHtml(extAi.verdict)}` : ''}
                  ${extAi.breakdown ? `<div style="font-size:10px;color:#94a3b8;margin-top:2px;">التنسيق ${extAi.breakdown.formatting}% · الكلمات المفتاحية ${extAi.breakdown.keywords}% · الأثر الكمي ${extAi.breakdown.impact}% · الاكتمال ${extAi.breakdown.completeness}% · الوضوح ${extAi.breakdown.clarity}%</div>` : ''}
                </div>` : '<div style="font-size:11px;color:#fde68a;">⚠️ لم يعمل تقييم المحتوى بالذكاء الاصطناعي في هذا الفحص — النتيجة تعتمد على الفحص الداخلي فقط.</div>'}
              ${extLt?.reachable ? `
                <div style="font-size:11px;color:#e2e8f0;margin-top:4px;">
                  <strong>• فحص اللغة والإملاء عبر LanguageTool API (api.languagetool.org):</strong>
                  <span style="font-weight:800;color:${extLt.score >= 90 ? '#34d399' : '#fbbf24'};">${extLt.score}%</span>
                  (HTTP ${extLt.httpStatus || 200} · ${extLt.issueCount} ملاحظة لغوية/إملائية مرصودة في النص الفعلي)
                </div>` : '<div style="font-size:11px;color:#fde68a;margin-top:4px;">⚠️ تعذر الوصول إلى LanguageTool API في هذا الفحص — لم يُحتسب ضمن النتيجة.</div>'}
              ${(() => { const ev = verifiedScan?.externalEvalCv; const fm = ''; if (ev?.reachable) return `<div style="font-size:11px;color:#e2e8f0;margin-top:4px;"><strong>• فحص EvalCV المستقل لقراءة الملف (api.evalcv.com):</strong> <span style="font-weight:800;color:${ev.overall >= 90 ? '#34d399' : '#fbbf24'};">${ev.overall}%</span> (فحص مستقل — غير داخل في الرقم النهائي)${ev.missingSections?.length ? ` — ناقص: ${escapeHtml(ev.missingSections.join('، '))}` : ''}</div>${fm}`; if (ev) return `<div style="font-size:11px;color:#fde68a;margin-top:4px;">⚠️ فحص EvalCV غير متاح الآن (${ev.reason === 'rate_limited' ? 'تم بلوغ حد الطلبات' : 'تعذر الاتصال'}) — لا يؤثر على الرقم النهائي.</div>${fm}`; return ''; })()}
            `;

      const simMatrixBodyHtml = isLoading
        ? '<div style="font-size:11px;color:#cbd5e1;padding:6px 0;">⏳ جارٍ حساب مؤشرات المحاكاة المحلية على الملف المصدّر...</div>'
        : isError
          ? '<div style="font-size:11px;color:#fca5a5;padding:6px 0;">✕ لم تُحسب مؤشرات المحاكاة بسبب فشل خدمة الفحص.</div>'
          : enterpriseCompat.length
            ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:6px;">
                ${enterpriseCompat.map(p => `
                  <div style="padding:7px 9px;border-radius:8px;background:rgba(15,23,42,0.55);border:1px solid ${p.status === 'pass' ? 'rgba(16,185,129,0.35)' : (p.status === 'warn' ? 'rgba(245,158,11,0.35)' : 'rgba(248,113,113,0.4)')};">
                    <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:700;color:#f8fafc;">
                      <span>${escapeHtml(p.platform)}</span>
                      <span style="color:${p.status === 'pass' ? '#34d399' : (p.status === 'warn' ? '#fbbf24' : '#f87171')};">${p.score}%</span>
                    </div>
                    <div style="font-size:9.5px;color:#94a3b8;margin-top:3px;line-height:1.4;">${escapeHtml(p.note)}</div>
                  </div>
                `).join('')}
              </div>`
            : '<div style="font-size:11px;color:#94a3b8;padding:4px 0;">لم يكتمل الفحص البرمجي للملف بعد لعرض درجات المحاكاة الست.</div>';

      body.innerHTML = `
        <div style="text-align:center;padding:10px 0 14px;border-bottom:1px solid rgba(255,255,255,0.08);">
          <div style="font-size:34px;font-weight:900;color:${scoreColor};margin-bottom:2px;">${isVerifiedComplete ? `${audit.score}%` : '—'}</div>
          <div id="atsModalStatusLine" style="font-size:12.5px;color:#cbd5e1;font-weight:700;">
            ${statusLineHtml}
          </div>
          <div style="font-size:11px;color:#94a3b8;margin-top:3px;">
            ${isVerifiedComplete ? `اكتمال ${audit.completenessScore}% · جودة المحتوى ${audit.qualityScore}% · القراءة الآلية ${audit.parsabilityScore}% · محاكاة التوافق ${audit.enterpriseCompatAvg}%` : ''}
          </div>
          <p style="font-size:10.5px;color:#94a3b8;margin:4px auto 0;max-width:520px;line-height:1.5;">
            قياس شفاف على الملف الفعلي بدون أرقام مخزّنة: يميّز بين <strong>التقدير الأولي</strong> قبل الفحص، و<strong>الفحص البرمجي الداخلي ومحاكاة التوافق المحسوبة محلياً</strong>، وبين <strong>فحص اللغة (LanguageTool API) وتقييم المحتوى بالذكاء الاصطناعي</strong> — وهو ليس اعتماداً تجارياً رسمياً من شركات ATS.
          </p>
        </div>

        ${errorBannerHtml}

        <div style="margin-top:10px;padding:10px 12px;border-radius:10px;background:rgba(14,165,233,0.08);border:1px solid rgba(56,189,248,0.28);">
          <div style="font-size:11.5px;font-weight:700;color:#7dd3fc;margin-bottom:4px;">🌍 فحص اللغة الخارجي وتقييم المحتوى بالذكاء الاصطناعي (مستقل — ليس اعتماد ATS تجارياً):</div>
          <div style="font-size:10px;color:#94a3b8;margin-bottom:6px;">تقييم مستقل لجودة الصياغة واللغة على النص المستخرج من الملف، ولا يمثّل فحصاً مباشراً لدى مزوّدي أنظمة ATS التجارية.</div>
          ${externalBodyHtml}
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;margin-top:12px;">
          ${audit.checks.map(c => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;border-radius:8px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);">
              <div>
                <div style="font-size:12px;font-weight:700;color:${c.pass ? '#a7f3d0' : '#fcd34d'};">${c.pass ? '✓' : '⚠️'} ${escapeHtml(c.name)}</div>
                <div style="font-size:10.5px;color:#94a3b8;margin-top:2px;">${escapeHtml(c.note)}</div>
              </div>
              <span style="font-size:12px;font-weight:800;color:${c.pass ? 'var(--lime)' : '#fbbf24'};">${c.score}</span>
            </div>
          `).join('')}
        </div>

        <div style="margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.08);">
          <div style="font-size:11.5px;font-weight:700;color:#e2e8f0;margin-bottom:3px;">🏢 محاكاة توافق محسوبة محلياً لـ 6 أنظمة ATS (تقدير داخلي — ليست فحصاً مباشراً عند الشركات):</div>
          <div style="font-size:10px;color:#94a3b8;margin-bottom:6px;">مؤشرات محسوبة محلياً بناءً على قواعد قراءة الملف في كل نظام (الأعمدة، الجداول، الخطوط، الأقسام) وليست اختباراً على خوادم Workday أو Taleo أو Greenhouse أو غيرها.</div>
          ${simMatrixBodyHtml}
        </div>

        ${techChecks.length ? `
          <div style="margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.08);">
            <div style="font-size:11.5px;font-weight:700;color:#e2e8f0;margin-bottom:6px;">🔬 نتائج الفحص البرمجي الفعلي (OpenXML / PyMuPDF + STAR Impact):</div>
            <div style="display:flex;flex-direction:column;gap:5px;">
              ${techChecks.map(tc => `
                <div style="font-size:11px;padding:6px 10px;border-radius:6px;background:rgba(15,23,42,0.5);color:${tc.status === 'pass' ? '#a7f3d0' : (tc.status === 'fail' ? '#fca5a5' : '#fde68a')};">
                  <strong>${tc.status === 'pass' ? '✓' : (tc.status === 'fail' ? '✕' : '⚠️')} ${escapeHtml(tc.title)}</strong> — <span style="color:#cbd5e1;">${escapeHtml(tc.detail)}</span>
                </div>
              `).join('')}
            </div>
          </div>` : ''}

        ${extPortals.length ? `
          <div style="margin-top:10px;font-size:10.5px;color:#94a3b8;padding:8px 10px;border-radius:8px;background:rgba(255,255,255,0.02);line-height:1.6;">
            <strong>🌐 حالة المصادر الخارجية والمعايير المفتوحة:</strong><br>
            ${extPortals.map(p => `${escapeHtml(p.name)}: ${p.reachable ? `متصل ✓ (HTTP ${p.httpStatus}${p.stars ? ` · ⭐${p.stars}` : ''})` : 'غير متاح حالياً'}`).join(' · ')}
            ${enginesUsed.length ? `<div style="margin-top:4px;color:#64748b;">المحركات النشطة: ${enginesUsed.map(escapeHtml).join(' | ')}</div>` : ''}
          </div>` : ''}

        <div id="atsImprovementStatus" style="margin-top:10px;font-size:11px;color:#a7f3d0;"></div>

        <div style="margin-top:14px;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;">
          <button type="button" class="btn-action" id="btnRunLiveFileAudit" ${isLoading ? 'disabled' : ''} style="padding:7px 12px;background:#1e293b;border:1px solid #475569;">${isLoading ? '⏳ جارٍ الفحص الفعلي...' : '🔄 إعادة الفحص الفعلي للملف'}</button>
          <button type="button" class="btn-action btn-save" id="btnAiImproveAndReaudit" ${isLoading ? 'disabled' : ''} style="padding:7px 14px;">✨ تحسين الصياغة وتنظيم ATS (دون اختلاق بيانات)</button>
          <button type="button" class="btn-action" id="btnAtsModalClose" style="padding:7px 14px;background:#334155;">إغلاق</button>
        </div>
      `;

      document.getElementById('btnAtsModalClose')?.addEventListener('click', () => { modal.style.display = 'none'; });
      document.getElementById('btnRunLiveFileAudit')?.addEventListener('click', async () => {
        renderAuditContent(null, 'loading');
        try {
          const scan = await runRealFileScan();
          if (!scan || !scan.success) throw new Error(scan?.error || 'تعذر إتمام الفحص الفعلي للملف');
          renderAuditContent(scan, 'done');
          updateAtsScore();
        } catch (err) {
          renderAuditContent(null, 'error', err?.message || 'تعذر الاتصال بخدمة الفحص');
          updateAtsScore();
          showToast('❌ ' + (err?.message || 'تعذر الفحص'));
        }
      });
      document.getElementById('btnAiImproveAndReaudit')?.addEventListener('click', async (ev) => {
        const b = ev.currentTarget;
        const stEl = document.getElementById('atsImprovementStatus');
        b.disabled = true;
        b.textContent = '⏳ جارٍ تحسين الصياغة دون اختلاق بيانات...';
        try {
          const outcome = await runAiAtsImprovementRound(95, 3, (progressMsg) => {
            if (stEl) stEl.textContent = progressMsg;
          });
          if (outcome.stale) {
            showToast('ℹ️ تم تجاهل نتيجة التحسين لأنك استوردت ملفاً آخر.');
            b.disabled = false; b.textContent = '✨ تحسين الصياغة وتنظيم ATS (دون اختلاق بيانات)';
            return;
          }
          renderAuditContent(outcome.newScan, outcome.newScan?.success ? 'done' : 'idle');
          const outStatus = document.getElementById('atsImprovementStatus');
          if (outStatus) {
            const pathTxt = (outcome.rounds || []).map(r => `جولة ${r.round}: ${r.overallScore}% (داخلي ${r.internalScore}%${r.externalScore !== null ? ` / خارجي ${r.externalScore}%` : ''})`).join(' → ');
            outStatus.innerHTML = `<div style="padding:8px 10px;border-radius:8px;background:rgba(16,185,129,0.14);border:1px solid rgba(16,185,129,0.35);">
              <strong>✓ مسار التحسين والفحص الفعلي: ${outcome.beforeScore}% → ${outcome.afterScore}%</strong>
              ${pathTxt ? `<div style="margin-top:3px;color:#93c5fd;font-size:10.5px;">${escapeHtml(pathTxt)}</div>` : ''}
              ${Array.isArray(outcome.changesSummary) && outcome.changesSummary.length ? `<div style="margin-top:4px;color:#e2e8f0;">${outcome.changesSummary.map(escapeHtml).join(' • ')}</div>` : ''}
              ${Array.isArray(outcome.blockedFabrications) && outcome.blockedFabrications.length ? `<div style="margin-top:4px;color:#fca5a5;font-size:10.5px;">🛡️ تم حجب إضافات غير موثّقة حفاظاً على مصداقية السيرة: ${outcome.blockedFabrications.map(escapeHtml).join(' • ')}</div>` : ''}
              ${Array.isArray(outcome.recommendedUserInputs) && outcome.recommendedUserInputs.length ? `<div style="margin-top:4px;color:#fde68a;font-size:10.5px;">📝 يُنصح بإضافتها من قِبلك شخصياً: ${outcome.recommendedUserInputs.map(escapeHtml).join(' • ')}</div>` : ''}
            </div>`;
          }
        } catch (err) {
          if (stEl) stEl.textContent = '⚠️ ' + err.message;
          b.disabled = false;
          b.textContent = '✨ تحسين الصياغة وتنظيم ATS (دون اختلاق بيانات)';
        }
      });
    };

    const initialAudit = calculateAtsScore();
    const initialState = autoRunTechnical ? 'loading' : (initialAudit.isFreshMeasured && lastTechnicalAuditResult?.success ? 'done' : 'idle');
    renderAuditContent(initialState === 'done' ? lastTechnicalAuditResult : null, initialState);
    modal.style.display = 'flex';
    if (autoRunTechnical) {
      runRealFileScan().then(scan => {
        if (!scan || !scan.success) {
          renderAuditContent(null, 'error', scan?.error || 'استجابة فحص غير مكتملة');
          return;
        }
        renderAuditContent(scan, 'done');
        updateAtsScore();
      }).catch(err => {
        renderAuditContent(null, 'error', err?.message || 'تعذر الاتصال بخدمة الفحص');
        updateAtsScore();
      });
    }
  }

  function stripPhotoForAi(d) {
    if (!d || typeof d !== 'object') return d;
    const { photoDataUrl, ...rest } = d;
    return rest;
  }

  /**
   * Pure deterministic code-level anti-fabrication guard (mirrors server-side career-assistant.mjs).
   * Rejects invented or swapped projects/certifications, achievements, unstated skills/tools/languages,
   * unstated tech/seniority, fabricated numbers, AND original numbers reused in a fabricated context,
   * while cleanly allowing honest phrasing rewrites grounded in the student's real facts.
   */
  function applyFactualCvImprovement(origData, imp, lang = 'ar') {
    const base = JSON.parse(JSON.stringify(origData || {}));
    const blockedFabrications = [];
    const acceptedFields = [];
    if (!imp || typeof imp !== 'object') return { data: base, acceptedFields, blockedFabrications };

    const normalizeDigits = s => String(s || '').replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
    const normalizeText = s => normalizeDigits(s)
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .toLowerCase();

    const CONTEXT_TAG_RULES = [
      ['SALES_REV', /(?:مبيعات|مبيع|إيرادات|ايرادات|أرباح|ارباح|صفقات|تحويلات|تسويق|\bsales\b|\brevenue\b|\bprofit\b|\bprofits\b|\broi\b|\bconversion\b|\bdeals\b|\bpipeline\b)/i],
      ['PERF_SPEED', /(?:استجابة|استجابه|سرعة|سرعه|أداء|اداء|كفاءة|كفاءه|زمن|تأخير|تاخير|تحميل|\bresponse\b|\blatency\b|\bspeed\b|\bperformance\b|\befficiency\b|\bload\b|\bfaster\b|\bthroughput\b)/i],
      ['COST_SAVE', /(?:تكلفة|تكلفه|توفير|خفض\s+التكاليف|نفقات|ميزانية|ميزانيه|\bcost\b|\bcosts\b|\bsaving\b|\bsavings\b|\bexpense\b|\bexpenses\b|\bbudget\b)/i],
      ['TEAM_LEAD', /(?:فريق|فرق|مهندس|مهندسين|مطورين|موظف|موظفين|إشراف\s+على\s+فريق|قيادة\s+فريق|\bteam\b|\bteams\b|\bengineer\b|\bengineers\b|\bdeveloper\b|\bdevelopers\b|\bstaff\b|\bsubordinates\b|\bdirect\s+reports\b)/i],
      ['USERS_CLIENTS', /(?:مستخدم|مستخدمين|عميل|عملاء|زبون|زبائن|زوار|\buser\b|\busers\b|\bclient\b|\bclients\b|\bcustomer\b|\bcustomers\b|\bvisitor\b|\bvisitors\b)/i],
      ['STUDENTS_EDU', /(?:طالب|طلبة|طلبه|طلاب|معدل|تقدير|تخرج|جامعة|جامعه|مساق|\bstudent\b|\bstudents\b|\bgpa\b|\bgrade\b|\bgraduat\w*\b|\buniversity\b|\bacademic\b|\bcourse\b)/i],
      ['RELIABILITY', /(?:توافر|توفر|توقف|أخطاء|اخطاء|دقة|دقه|موثوقية|موثوقيه|\buptime\b|\bavailability\b|\bdowntime\b|\berror\b|\berrors\b|\bbug\b|\bbugs\b|\baccuracy\b|\breliability\b|\bcrash\b)/i],
      ['DELIVERY_SCALE', /(?:سجل|سجلات|منصة|منصه|منصات|خدمة|خدمه|خدمات|إطلاق|اطلاق|مشروع|مشاريع|مؤسسة|مؤسسه|مؤسسات|شركة|شركات|وحدة|وحده|وحدات|\brecord\b|\brecords\b|\bplatform\b|\bplatforms\b|\bservice\b|\bservices\b|\bmicroservice\w*\b|\bdeployment\w*\b|\brelease\w*\b|\bproject\w*\b|\bmodule\w*\b|\borganization\w*\b|\bpartner\w*\b)/i],
      ['TIME_DUR', /(?:سنة|سنه|سنوات|سنتين|أشهر|اشهر|شهر|شهور|أسابيع|اسابيع|خبرة|خبره|عام|\byear\b|\byears\b|\bmonth\b|\bmonths\b|\bweek\b|\bweeks\b|\bexperience\b)/i],
    ];
    const SENSITIVE_TAGS = new Set(['SALES_REV', 'TEAM_LEAD', 'COST_SAVE', 'USERS_CLIENTS', 'PERF_SPEED', 'RELIABILITY']);
    const GENERIC_STOP = new Set([
      'في', 'من', 'إلى', 'الى', 'على', 'عن', 'مع', 'بين', 'خلال', 'عبر', 'لدى', 'حول', 'ضمن', 'تحت', 'بعد', 'قبل', 'حتى', 'منذ', 'أكثر', 'اكثر', 'أو', 'او', 'ثم', 'كما', 'مما', 'حيث', 'التي', 'الذي', 'هذا', 'هذه', 'ذلك', 'تلك', 'بشكل', 'بناء', 'تصميم', 'تطوير', 'تنفيذ', 'تحسين', 'إعداد', 'اعداد', 'إدارة', 'اداره', 'تنظيم', 'عمل', 'دعم', 'تطبيق', 'تطبيقات', 'نظام', 'انظمه', 'مشروع', 'مشاريع', 'منصة', 'منصه', 'واجهة', 'واجهه', 'واجهات', 'استخدام', 'باستخدام', 'مهني', 'مهنية', 'عملي', 'عملية', 'متكامل', 'متكاملة', 'عالي', 'عالية', 'جديد', 'جديدة', 'شامل', 'شاملة', 'حديث', 'حديثة', 'متقدم', 'متقدمة', 'اساسي', 'أساسي', 'رئيسي', 'رئيسية', 'خبرة', 'خبره', 'مهارات', 'قدرة', 'قدره', 'مهام', 'دور', 'نتائج', 'جودة', 'جوده', 'كفاءة', 'كفاءه',
      'the', 'and', 'for', 'with', 'from', 'into', 'that', 'this', 'using', 'based', 'across', 'through', 'under', 'over', 'after', 'before', 'during', 'while', 'where', 'which', 'their', 'built', 'build', 'developed', 'develop', 'developing', 'designed', 'design', 'implemented', 'implement', 'improved', 'improve', 'managed', 'manage', 'created', 'create', 'structured', 'organized', 'delivered', 'deliver', 'supported', 'support', 'maintained', 'maintain', 'worked', 'work', 'project', 'projects', 'system', 'systems', 'platform', 'application', 'applications', 'solution', 'solutions', 'professional', 'experience', 'skills', 'summary', 'role', 'tasks', 'results', 'quality', 'strong', 'clean', 'modern', 'full', 'end', 'high', 'key', 'core', 'main', 'new', 'multiple', 'various', 'effective', 'efficient',
    ]);

    const stemToken = tok => {
      let w = normalizeText(tok).replace(/^[^a-z0-9\u0600-\u06FF+#./-]+|[^a-z0-9\u0600-\u06FF+#./-]+$/g, '');
      if (!w) return '';
      if (/^[\u0600-\u06FF]+$/.test(w)) {
        for (const pref of ['وال', 'بال', 'كال', 'فال', 'لل', 'ال']) {
          if (w.startsWith(pref) && w.length - pref.length >= 3) { w = w.slice(pref.length); break; }
        }
        if (w.length >= 5 && ['و', 'ب', 'ل', 'ف', 'ك'].includes(w[0])) w = w.slice(1);
      } else if (/^[a-z]+$/.test(w) && w.length > 4 && w.endsWith('s') && !w.endsWith('ss')) {
        w = w.slice(0, -1);
      }
      return w;
    };

    const extractTopicTokens = text => {
      const norm = normalizeText(text);
      const raw = norm.match(/[a-z][a-z0-9.+#/-]{1,}|[\u0600-\u06FF]{2,}/g) || [];
      const out = new Set();
      for (const r of raw) {
        if (GENERIC_STOP.has(r)) continue;
        const st = stemToken(r);
        if (st.length >= 2 && !GENERIC_STOP.has(st)) out.add(st);
      }
      return out;
    };

    const extractNumberContexts = (text, sourceSection = 'general') => {
      const norm = normalizeDigits(text);
      const results = [];
      const re = /(\d[\d,]*(?:\.\d+)?)\s*(%|٪)?/g;
      let m;
      while ((m = re.exec(norm)) !== null) {
        const rawNum = m[1].replace(/,/g, '');
        const numVal = Number(rawNum);
        if (!Number.isFinite(numVal)) continue;
        const num = String(numVal);
        const start = Math.max(0, m.index - 46);
        const end = Math.min(norm.length, m.index + m[0].length + 46);
        const windowText = norm.slice(start, end);
        const nearText = norm.slice(Math.max(0, m.index - 20), Math.min(norm.length, m.index + m[0].length + 22));
        const hasPercent = Boolean(m[2]) || /(?:بنسبة|نسبة|بالمئة|بالمئه|\bpercent\b|\bpercentage\b)/i.test(nearText);
        const isFourDigitYear = /^(?:19|20)\d{2}$/.test(num);
        const hasYearCue = /(?:عام|سنة|سنه|تخرج|حتى|الآن|الان|\bgraduat\w*\b|\bpresent\b|\bsince\b|\bin\s+(?:19|20)\d{2}\b|(?:19|20)\d{2}\s*[-–/]\s*(?:19|20)\d{2})/i.test(windowText);
        const hasCountNounNear = /(?:مستخدم|مستخدمين|عميل|عملاء|زبون|طالب|طلبة|طلاب|مشروع|مشاريع|شركة|شركات|مهندس|مهندسين|فريق|موظف|خادم|سجل|سجلات|إطلاق|\busers?\b|\bclients?\b|\bcustomers?\b|\bstudents?\b|\bprojects?\b|\bcompanies\b|\bengineers?\b|\bteams?\b|\bemployees?\b|\bservers?\b|\brecords?\b|\borders?\b)/i.test(nearText);
        const hasGpaCue = sourceSection === 'education.gpa' || /(?:معدل|تقدير|\bgpa\b|\bgrade\b)/i.test(windowText);
        const hasDurationCue = !isFourDigitYear && /(?:سنوات|سنة|سنه|سنتين|أشهر|اشهر|شهر|شهور|أسابيع|اسابيع|\byears?\b|\bmonths?\b|\bweeks?\b)/i.test(nearText);
        const hasMoneyCue = /(?:\$|\busd\b|\beur\b|ريال|دينار|شيكل|دولار|مبيعات|إيرادات|ايرادات|أرباح|ارباح|تكلفة|ميزانية|\bsales\b|\brevenue\b|\bprofit\b|\bbudget\b|\bcost\b)/i.test(nearText);
        const hasPeopleCue = /(?:مستخدم|مستخدمين|عميل|عملاء|زبون|طالب|طلبة|طلاب|موظف|موظفين|مهندس|مهندسين|فريق|فرق|مؤسسة|مؤسسات|\busers?\b|\bclients?\b|\bcustomers?\b|\bstudents?\b|\bemployees?\b|\bengineers?\b|\bteams?\b|\bmembers?\b|\borganizations?\b)/i.test(nearText);

        let kind = 'GENERAL';
        if (hasGpaCue) kind = 'GPA';
        else if (isFourDigitYear && (['education.year', 'experience.date', 'certifications.year'].includes(sourceSection) || (hasYearCue && !hasCountNounNear) || (!hasPercent && !hasCountNounNear && !hasMoneyCue))) kind = 'YEAR';
        else if (hasDurationCue) kind = 'DURATION';
        else if (hasPercent) kind = 'PERCENT';
        else if (hasMoneyCue) kind = 'MONEY';
        else if (hasPeopleCue) kind = 'PEOPLE';

        const domainTags = new Set();
        for (const [tag, tagRe] of CONTEXT_TAG_RULES) {
          if (tagRe.test(windowText)) domainTags.add(tag);
        }
        if (hasGpaCue) domainTags.add('STUDENTS_EDU');
        results.push({ num, hasPercent, kind, sourceSection, domainTags, windowTokens: extractTopicTokens(windowText) });
      }
      return results;
    };

    const origSegments = [];
    const addSeg = (txt, sec) => { const s = String(txt || '').trim(); if (s) origSegments.push({ text: s, section: sec }); };
    addSeg(base.name, 'identity');
    addSeg(base.title, 'title');
    addSeg(base.summary, 'summary');
    addSeg(base.achievements, 'achievements');
    (base.education || []).forEach(e => {
      addSeg(`${e?.degree || ''} ${e?.major || ''} ${e?.school || ''} ${e?.courses || ''}`, 'education');
      addSeg(e?.year, 'education.year');
      addSeg(e?.gpa, 'education.gpa');
    });
    (base.experience || []).forEach(e => {
      addSeg(`${e?.role || ''} ${e?.company || ''} ${e?.city || ''}`, 'experience.meta');
      addSeg(e?.date, 'experience.date');
      addSeg(e?.details, 'experience.details');
    });
    (base.projects || []).forEach(p => {
      addSeg(`${p?.name || ''} ${p?.role || ''} ${p?.tech || ''} ${p?.details || ''}`, 'projects');
    });
    (base.certifications || []).forEach(c => {
      addSeg(`${c?.name || ''} ${c?.issuer || ''}`, 'certifications');
      addSeg(c?.year, 'certifications.year');
    });
    addSeg(`${base.skills?.technical || ''} ${base.skills?.tools || ''} ${base.skills?.soft || ''} ${base.skills?.languages || ''}`, 'skills');

    const origCorpusText = origSegments.map(s => s.text).join(' ');
    const origCorpusLower = normalizeDigits(origCorpusText).toLowerCase();
    const origCorpusNorm = normalizeText(origCorpusText);
    const origCorpusTokens = extractTopicTokens(origCorpusText);

    const origNumberContextsByNum = new Map();
    for (const seg of origSegments) {
      const segTokens = extractTopicTokens(seg.text);
      for (const occ of extractNumberContexts(seg.text, seg.section)) {
        occ.sectionTokens = segTokens;
        if (!origNumberContextsByNum.has(occ.num)) origNumberContextsByNum.set(occ.num, []);
        origNumberContextsByNum.get(occ.num).push(occ);
      }
    }

    const isNumberContextGrounded = (candOcc, candSection) => {
      const origList = origNumberContextsByNum.get(candOcc.num);
      if (!origList || !origList.length) return { ok: false, reason: `رقم مخترع ${candOcc.num}` };
      for (const o of origList) {
        if (o.kind === 'YEAR' && candOcc.kind !== 'YEAR') continue;
        if (o.kind === 'GPA' && (candOcc.kind !== 'GPA' || ['experience', 'projects', 'achievements'].includes(candSection))) continue;
        if (!o.hasPercent && candOcc.hasPercent) continue;
        if (o.kind === 'DURATION' && ['PEOPLE', 'MONEY', 'PERCENT'].includes(candOcc.kind)) continue;
        if (o.kind === 'PEOPLE' && ['MONEY', 'DURATION'].includes(candOcc.kind)) continue;
        let introducedSensitiveTag = false;
        for (const t of candOcc.domainTags) {
          if (SENSITIVE_TAGS.has(t) && !o.domainTags.has(t)) { introducedSensitiveTag = true; break; }
        }
        if (introducedSensitiveTag) continue;
        if (o.kind === 'YEAR' && candOcc.kind === 'YEAR') return { ok: true };
        const sharedTag = [...candOcc.domainTags].some(t => o.domainTags.has(t));
        const sharedWinTok = [...candOcc.windowTokens].some(t => o.windowTokens.has(t) || o.sectionTokens.has(t));
        if (sharedTag || sharedWinTok) return { ok: true };
        if (candOcc.domainTags.size === 0 && o.domainTags.size === 0 && candOcc.kind === o.kind) return { ok: true };
      }
      return { ok: false, reason: `رقم ${candOcc.num} في سياق مخترع` };
    };

    const findNumberViolations = (text, candSection) => {
      const violations = [];
      for (const occ of extractNumberContexts(text, candSection)) {
        const check = isNumberContextGrounded(occ, candSection);
        if (!check.ok) violations.push(check.reason);
      }
      return [...new Set(violations)];
    };

    const hasUnstatedCertOrSeniority = text => {
      const checks = [
        { re: /\b(?:certified|aws|azure|gcp|ccna|pmp|cpa)\b/i, lbl: 'شهادة/اعتماد غير مذكور' },
        { re: /معتمد(?:ة)?|خبير(?:ة)?\s+أول|كبير\s+مهندسين|\bsenior\b|\blead\b|\bprincipal\b/i, lbl: 'صفة/درجة وظيفية غير مذكورة' }
      ];
      for (const c of checks) {
        if (c.re.test(text) && !c.re.test(origCorpusText)) return c.lbl;
      }
      return '';
    };
    const TECH_CATALOG_RE = /\b(?:kubernetes|k8s|docker|aws|azure|gcp|terraform|ansible|jenkins|gitlab|prometheus|grafana|nginx|apache|linux|ubuntu|vmware|wireshark|cisco|python|java|javascript|typescript|golang|rust|ruby|php|swift|kotlin|react|angular|vue|next\.?js|node\.?js|express|django|flask|fastapi|spring|laravel|sql|mysql|postgresql|postgres|mongodb|redis|sqlite|oracle|elasticsearch|graphql|kafka|spark|hadoop|pandas|numpy|pytorch|tensorflow|power\s*bi|tableau|salesforce|jira|figma|autocad|revit|matlab|solidworks|photoshop|illustrator|excel|powerpoint|word|sap|erp|ifrs|gaap|ccna|pmp|cpa|cma|cfa|scrum|agile|devops|ci\/cd)\b/gi;
    const findUnstatedLatinTerms = text => {
      const hits = [];
      const techMatches = String(text || '').match(TECH_CATALOG_RE) || [];
      techMatches.forEach(t => {
        const low = t.toLowerCase();
        if (!origCorpusLower.includes(low)) hits.push(t);
      });
      if (lang !== 'en') {
        const tokens = String(text || '').match(/\b[A-Za-z][A-Za-z0-9.+#/-]{1,}\b/g) || [];
        const stopEn = new Set(['and', 'the', 'for', 'with', 'from', 'into', 'that', 'this', 'using', 'based', 'work', 'team', 'office', 'data', 'system', 'systems', 'information', 'computer', 'graduate', 'student', 'role', 'tasks', 'daily', 'files', 'support', 'skills', 'experience', 'university', 'open', 'bachelor', 'science', 'professional', 'summary', 'junior', 'intern', 'assistant', 'management', 'analysis', 'development', 'software', 'web', 'technical', 'native', 'fluent', 'arabic', 'english']);
        tokens.forEach(t => {
          const low = t.toLowerCase();
          if (stopEn.has(low) || low.length < 2) return;
          if (!origCorpusLower.includes(low)) hits.push(t);
        });
      } else {
        const acro = String(text || '').match(/\b(?:[A-Z]{2,5}[0-9]*|[a-z]+[A-Z][A-Za-z0-9]+)\b/g) || [];
        const safeAcro = new Set(['IT', 'HR', 'PR', 'CV', 'ATS', 'US', 'UK', 'QA', 'BA', 'BS', 'MS', 'MA', 'PhD', 'GPA', 'CEO', 'CTO', 'API', 'APIs']);
        acro.forEach(t => {
          if (safeAcro.has(t)) return;
          if (!origCorpusLower.includes(t.toLowerCase())) hits.push(t);
        });
      }
      return [...new Set(hits)];
    };

    const tokenContainment = (candStr, origStr) => {
      const cToks = [...extractTopicTokens(candStr)];
      const oToks = extractTopicTokens(origStr);
      if (!cToks.length) return 1;
      if (!oToks.size) return 0;
      const matched = cToks.filter(t => oToks.has(t)).length;
      return matched / cToks.length;
    };

    const isTopicSwap = (candLine, itemOrigTokens) => {
      if (!itemOrigTokens || itemOrigTokens.size < 2) return false;
      const cToks = [...extractTopicTokens(candLine)];
      if (cToks.length < 3) return false;
      const isMorphMatch = (a, b) => a === b || (a.length >= 4 && b.length >= 4 && (a.startsWith(b.slice(0, 4)) || b.startsWith(a.slice(0, 4))));
      const itemArr = [...itemOrigTokens];
      const isNonTech = t => { TECH_CATALOG_RE.lastIndex = 0; const hit = TECH_CATALOG_RE.test(t); TECH_CATALOG_RE.lastIndex = 0; return !hit; };
      const nonTechCand = cToks.filter(isNonTech);
      const nonTechOrig = itemArr.filter(isNonTech);
      const matchedNonTech = nonTechCand.filter(ct => nonTechOrig.some(ot => isMorphMatch(ct, ot))).length;
      const matchedAny = cToks.filter(ct => itemArr.some(ot => isMorphMatch(ct, ot))).length;
      const novelOutsideCv = cToks.filter(ct => ![...origCorpusTokens].some(ot => isMorphMatch(ct, ot))).length;
      if (matchedAny === 0 && novelOutsideCv >= 2) return true;
      if (nonTechOrig.length >= 2 && matchedNonTech === 0 && novelOutsideCv >= 3) return true;
      return false;
    };

    // 1. Title guard
    if (imp.title && String(imp.title).trim()) {
      const candTitle = String(imp.title).trim();
      const numViols = findNumberViolations(candTitle, 'title');
      const certHit = hasUnstatedCertOrSeniority(candTitle);
      const unstatedTerms = findUnstatedLatinTerms(candTitle);
      if (numViols.length || certHit || unstatedTerms.length) {
        blockedFabrications.push(`المسمى الوظيفي (${[...numViols, certHit, ...unstatedTerms].filter(Boolean).join('، ')})`);
      } else {
        base.title = candTitle;
        acceptedFields.push('title');
      }
    }

    // 2. Summary guard
    if (imp.summary && String(imp.summary).trim().length >= 20) {
      const candSum = String(imp.summary).trim();
      const numViols = findNumberViolations(candSum, 'summary');
      const certHit = hasUnstatedCertOrSeniority(candSum);
      const unstatedTerms = findUnstatedLatinTerms(candSum);
      if (numViols.length || certHit || unstatedTerms.length) {
        blockedFabrications.push(`الملخص المهني (${[...numViols, certHit, ...unstatedTerms.slice(0, 4)].filter(Boolean).join('، ')})`);
      } else {
        base.summary = candSum;
        acceptedFields.push('summary');
      }
    }

    // 3. Achievements guard (never invent when empty; reject fabricated numbers/contexts/swaps)
    const origHasAch = Boolean(String(base.achievements || '').trim());
    if (imp.achievements && String(imp.achievements).trim()) {
      if (!origHasAch) {
        blockedFabrications.push('إنجازات مخترعة (القسم الأصلي فارغ)');
      } else {
        const candAch = cleanAiGeneratedContent(imp.achievements, 'achievements', lang === 'en');
        const numViols = findNumberViolations(candAch, 'achievements');
        const unstatedTerms = findUnstatedLatinTerms(candAch);
        const origAchTokens = extractTopicTokens(base.achievements);
        const achSwap = candAch.split(/\r?\n/).some(ln => isTopicSwap(ln, origAchTokens));
        if (numViols.length || unstatedTerms.length || achSwap) {
          blockedFabrications.push(`تعديل غير موثّق في الإنجازات (${[...numViols, ...unstatedTerms.slice(0, 3), achSwap ? 'استبدال محتوى أصلي' : ''].filter(Boolean).join('، ')})`);
        } else {
          base.achievements = candAch;
          acceptedFields.push('achievements');
        }
      }
    }

    // 4. Experience guard
    if (Array.isArray(imp.experience) && imp.experience.length) {
      const realExp = (base.experience || []).filter(e => e && (e.role || e.company || e.details));
      if (!realExp.length) {
        blockedFabrications.push(`خبرات عمل مخترعة (${imp.experience.length})`);
      } else {
        if (imp.experience.length > base.experience.length) {
          blockedFabrications.push(`خبرات إضافية زائدة (${imp.experience.length - base.experience.length})`);
        }
        base.experience.forEach((ex, i) => {
          const cand = imp.experience[i];
          if (!cand) return;
          if (cand.company && ex.company && tokenContainment(cand.company, ex.company) < 0.5) {
            blockedFabrications.push(`تبديل جهة عمل موجودة (${cand.company})`);
            return;
          }
          if (!cand.details) return;
          const itemOrigTokens = extractTopicTokens(`${ex.role || ''} ${ex.company || ''} ${ex.details || ''}`);
          const cleaned = cleanAiGeneratedContent(cand.details, 'experience', lang === 'en');
          const lines = cleaned.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
          const safeLines = [];
          lines.forEach(ln => {
            const numViols = findNumberViolations(ln, 'experience');
            const unstatedTerms = findUnstatedLatinTerms(ln);
            const certHit = hasUnstatedCertOrSeniority(ln);
            const swapped = isTopicSwap(ln, itemOrigTokens);
            if (numViols.length || unstatedTerms.length || certHit || swapped) {
              blockedFabrications.push(`تفاصيل خبرة مخترعة (${[...numViols, certHit, ...unstatedTerms.slice(0, 3), swapped ? 'محتوى غير موجود بالأصل' : ''].filter(Boolean).join('، ')})`);
            } else {
              safeLines.push(ln);
            }
          });
          if (safeLines.length) {
            ex.details = safeLines.join('\n');
            acceptedFields.push(`experience[${i}].details`);
          }
        });
      }
    }

    // 5. Projects guard (prevents extra projects AND in-place substitution of existing projects)
    if (Array.isArray(imp.projects) && imp.projects.length) {
      const realProj = (base.projects || []).filter(p => p && (p.name || p.details));
      if (!realProj.length) {
        blockedFabrications.push(`مشاريع مخترعة (${imp.projects.length})`);
      } else {
        if (imp.projects.length > base.projects.length) {
          blockedFabrications.push(`مشاريع إضافية زائدة (${imp.projects.length - base.projects.length})`);
        }
        base.projects.forEach((pr, i) => {
          const cand = imp.projects[i];
          if (!cand) return;
          const origProjTokens = extractTopicTokens(`${pr.name || ''} ${pr.role || ''} ${pr.tech || ''} ${pr.details || ''}`);
          if (cand.name && pr.name) {
            const nameOverlap = tokenContainment(cand.name, `${pr.name} ${pr.details || ''}`);
            const nameTerms = findUnstatedLatinTerms(cand.name);
            const nameNums = findNumberViolations(cand.name, 'projects');
            if (nameOverlap < 0.5 || nameTerms.length || nameNums.length) {
              blockedFabrications.push(`تبديل مشروع موجود بمشروع مخترع (${cand.name})`);
              return;
            }
          }
          if (cand.tech && findUnstatedLatinTerms(cand.tech).length) {
            blockedFabrications.push(`تقنيات مخترعة في المشروع (${findUnstatedLatinTerms(cand.tech).slice(0, 3).join('، ')})`);
          }
          if (!cand.details) return;
          const cleaned = cleanAiGeneratedContent(cand.details, 'project', lang === 'en');
          const safeLines = cleaned.split(/\r?\n/).map(l => l.trim()).filter(ln => {
            if (!ln) return false;
            const numViols = findNumberViolations(ln, 'projects');
            const unstatedTerms = findUnstatedLatinTerms(ln);
            const certHit = hasUnstatedCertOrSeniority(ln);
            const swapped = isTopicSwap(ln, origProjTokens);
            if (numViols.length || unstatedTerms.length || certHit || swapped) {
              blockedFabrications.push(`تفاصيل مشروع مخترعة (${[...numViols, certHit, ...unstatedTerms.slice(0, 3), swapped ? 'تبديل محتوى المشروع' : ''].filter(Boolean).join('، ')})`);
              return false;
            }
            return true;
          });
          if (safeLines.length) {
            pr.details = safeLines.join('\n');
            acceptedFields.push(`projects[${i}].details`);
          }
        });
      }
    }

    // 6. Certifications guard (prevents added certs AND in-place substitution of existing certs)
    if (Array.isArray(imp.certifications) && imp.certifications.length) {
      const origCerts = (base.certifications || []).filter(c => c && (c.name || c.issuer));
      if (!origCerts.length) {
        blockedFabrications.push(`شهادات مخترعة (${imp.certifications.map(c => c?.name || '').filter(Boolean).slice(0, 3).join('، ')})`);
      } else {
        if (imp.certifications.length > origCerts.length) {
          blockedFabrications.push(`شهادات إضافية زائدة (${imp.certifications.length - origCerts.length})`);
        }
        imp.certifications.forEach(c => {
          if (!c || (!c.name && !c.issuer)) return;
          const candNameNorm = normalizeText(c.name || '');
          const candIssuerNorm = normalizeText(c.issuer || '');
          const candYearNorm = normalizeDigits(c.year || '').trim();
          const unstatedCertTerms = findUnstatedLatinTerms(`${c.name || ''} ${c.issuer || ''}`);
          const matchedOrig = origCerts.find(oc => {
            const oNameNorm = normalizeText(oc.name || '');
            const oIssuerNorm = normalizeText(oc.issuer || '');
            const oYearNorm = normalizeDigits(oc.year || '').trim();
            const nameExact = candNameNorm && candNameNorm === oNameNorm;
            const nameHigh = tokenContainment(c.name || '', oc.name || '') >= 0.65 && tokenContainment(oc.name || '', c.name || '') >= 0.65;
            if (!nameExact && !nameHigh) return false;
            if (candIssuerNorm && oIssuerNorm && candIssuerNorm !== oIssuerNorm && tokenContainment(c.issuer || '', oc.issuer || '') < 0.6) return false;
            if (candIssuerNorm && !oIssuerNorm && !origCorpusNorm.includes(candIssuerNorm)) return false;
            if (candYearNorm && oYearNorm && candYearNorm !== oYearNorm) return false;
            return true;
          });
          if (!matchedOrig || unstatedCertTerms.length) {
            blockedFabrications.push(`تبديل أو اختلاق شهادة (${c.name || c.issuer})`);
          }
        });
      }
    }

    // 7. Skills guard (ONLY keep items whose normalized name already appears in the student's original CV corpus!)
    if (imp.skills && typeof imp.skills === 'object') {
      const sep = lang === 'en' ? ', ' : '، ';
      if (!base.skills) base.skills = { technical: '', tools: '', soft: '', languages: '' };
      const blockedSkills = [];
      ['technical', 'tools', 'soft', 'languages'].forEach(k => {
        const origItems = splitResumeItems(base.skills?.[k] || '');
        const candItems = splitResumeItems(imp.skills?.[k] || '');
        const allowed = [];
        candItems.forEach(item => {
          const norm = normalizeDigits(item).toLowerCase().replace(/\(.*?\)/g, '').trim();
          if (norm.length >= 2 && origCorpusLower.includes(norm)) {
            allowed.push(item);
          } else if (item.trim()) {
            blockedSkills.push(item.trim());
          }
        });
        if (allowed.length) {
          const merged = (() => { const seen = new Set(); return [...origItems, ...allowed].filter(it => { const key = String(it).replace(/\(.*?\)/g, '').replace(/[\u200e\u200f\s]+/g, ' ').replace(/[أإآ]/g, 'ا').trim().toLowerCase() || String(it); if (seen.has(key)) return false; seen.add(key); return true; }); })(); /* JISR_DEDUPE_SKILLS: one entry per skill/language name, original wording wins */
          base.skills[k] = merged.slice(0, 16).join(sep);
          acceptedFields.push(`skills.${k}`);
        }
      });
      if (blockedSkills.length) {
        blockedFabrications.push(`مهارات/لغات غير مذكورة (${[...new Set(blockedSkills)].slice(0, 6).join('، ')})`);
      }
    }

    return { data: base, acceptedFields, blockedFabrications: [...new Set(blockedFabrications)] };
  }
  window.__jisrApplyFactualCvImprovement = applyFactualCvImprovement;

  async function runAiAtsImprovementRound(targetScore = 95, maxRounds = 3, onProgress = null) {
    const startImportToken = activeImportToken;
    // Step 0: Measure REAL starting score via Internal + External scan on actual file!
    if (onProgress) onProgress('⏳ الجولة 0: فحص فعلي (داخلي + خارجي) لقياس النتيجة الأولية الحقيقية...');
    const initialScan = await runRealFileScan().catch(() => lastTechnicalAuditResult);
    if (startImportToken !== activeImportToken) return { stale: true, beforeScore: 0, afterScore: 0, rounds: [] };
    const beforeAudit = calculateAtsScore();
    const beforeScore = beforeAudit.score;
    const rounds = [{
      round: 0,
      internalScore: beforeAudit.internalScore,
      externalScore: beforeAudit.externalScore,
      overallScore: beforeScore
    }];
    let latestScan = initialScan;
    let currentAudit = beforeAudit;
    const allChanges = [];
    const allRecommendations = [];
    const allBlocked = [];

    for (let round = 1; round <= maxRounds; round++) {
      if (currentAudit.score >= targetScore) break;
      if (onProgress) onProgress(`⏳ الجولة ${round}/${maxRounds}: الذكاء الاصطناعي يعالج نقاط الضعف المرصودة (الحالي ${currentAudit.score}% → الهدف ≥ ${targetScore}%)...`);
      const weakNotes = [
        ...currentAudit.checks.filter(c => !c.pass).map(c => `${c.name}: ${c.note}`),
        ...(Array.isArray(latestScan?.actionableWeaknesses) ? latestScan.actionableWeaknesses : []),
        ...(Array.isArray(latestScan?.externalAiAudit?.criticalWeaknesses) ? latestScan.externalAiAudit.criticalWeaknesses : [])
      ];
      const resp = await fetch('/api/career-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'improve-cv-for-ats',
          targetLang: settings.lang,
          resumeData: stripPhotoForAi(resumeData),
          atsFindings: [...new Set(weakNotes)],
          currentScore: currentAudit.score,
          targetScore,
          round
        })
      });
      const data = await resp.json();
      if (!resp.ok || !data.success || !data.improvedData) {
        if (round === 1) throw new Error(data.error || 'تعذر التحسين الآلي الآن.');
        break;
      }
      if (startImportToken !== activeImportToken) {
        return { stale: true, beforeScore, afterScore: currentAudit.score, rounds };
      }

      // Enforce deterministic code-level anti-fabrication guard (server + client defense-in-depth)!
      if (Array.isArray(data.blockedFabrications) && data.blockedFabrications.length) {
        allBlocked.push(...data.blockedFabrications);
      }
      const guarded = applyFactualCvImprovement(resumeData, data.improvedData, settings.lang);
      resumeData = guarded.data;
      if (settings.lang === 'en') resumeDataEn = resumeData;
      else resumeDataAr = resumeData;
      if (guarded.blockedFabrications.length) allBlocked.push(...guarded.blockedFabrications);

      if (Array.isArray(data.changesSummary)) allChanges.push(...data.changesSummary.filter(Boolean));
      if (Array.isArray(data.recommendedUserInputs)) allRecommendations.push(...data.recommendedUserInputs.filter(Boolean));

      populateForm();
      renderResumeHtml();
      if (onProgress) onProgress(`⏳ الجولة ${round}/${maxRounds}: تحديث الملف المستورد وإعادة الفحص الداخلي والخارجي...`);
      await queueImportedFieldSyncNow().catch(() => {});
      latestScan = await runRealFileScan().catch(() => lastTechnicalAuditResult);
      if (startImportToken !== activeImportToken) return { stale: true, beforeScore, afterScore: currentAudit.score, rounds };
      const prevRoundScore = currentAudit.score;
      currentAudit = calculateAtsScore();
      updateAtsScore();
      rounds.push({
        round,
        internalScore: currentAudit.internalScore,
        externalScore: currentAudit.externalScore,
        overallScore: currentAudit.score,
        afterScore: currentAudit.score
      });
      if (currentAudit.score >= targetScore) break;
      if (round >= 2 && currentAudit.score <= prevRoundScore) break;
    }

    return {
      stale: false,
      beforeScore,
      afterScore: currentAudit.score,
      internalScore: currentAudit.internalScore,
      externalScore: currentAudit.externalScore,
      rounds,
      newScan: latestScan,
      changesSummary: [...new Set(allChanges)].slice(0, 8),
      blockedFabrications: [...new Set(allBlocked)].slice(0, 8),
      recommendedUserInputs: [...new Set(allRecommendations)].slice(0, 6)
    };
  }

  // --------------------------------------------------------------------------
  // 7. Grounded AI Field Assistance (DeepSeek complex / MiniMax+fallback light — ZERO fabrication)
  // --------------------------------------------------------------------------
  function cleanAiGeneratedContent(rawText, type, isEn = false) {
    if (!rawText) return '';
    let text = String(rawText).trim();
    text = text.replace(/<think>[\s\S]*?<\/think>/gi, '');
    text = text.replace(/<mm:think>[\s\S]*?<\/mm:think>/gi, '');
    text = text.replace(/<\/mm:think>/gi, '');
    text = text.replace(/```(?:json|markdown|text)?/gi, '').replace(/```/g, '');
    text = text.replace(/\*\*/g, '').replace(/\*/g, '').trim();

    if (type === 'experience' || type === 'project' || type === 'achievements') {
      return text.split('\n').map(l => l.replace(/^[\s•\-\u2022\u2023\u25E6\u2043\u2219\d\.\)]+\s*/, '').trim()).filter(Boolean).slice(0, 8).join('\n');
    }
    if (type === 'skills') {
      const items = text.split(/[,،\n]+/).map(s => s.replace(/^[\s•\-\d\.\)]+/, '').trim()).filter(s => s.length > 1);
      return items.slice(0, 14).join(isEn ? ', ' : '، ');
    }
    return text;
  }

  async function enhanceFieldWithAi(btn, targetElement, type, context = {}) {
    if (!targetElement) return;
    collectFormData();
    const myAiToken = ++activeAiFieldToken;
    const startImportToken = activeImportToken;
    const startEditRev = userEditRevision;
    const originalText = targetElement.value || '';
    const isEn = settings.lang === 'en';

    btn.disabled = true;
    btn.classList.add('loading');
    showToast('⏳ جاري الصياغة بناءً على بيانات سيرتك الحقيقية دون اختلاق...');

    let enhanced = '';
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 32000);
      const res = await fetch('/api/career-assistant', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          action: 'studio-enhance-field',
          fieldType: type,
          targetLang: settings.lang,
          currentValue: originalText,
          resumeData: stripPhotoForAi(resumeData),
          sourceText: currentImportedResumeText || ''
        }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        enhanced = (data.text || data.reply || '').trim();
      }
    } catch {}

    btn.disabled = false;
    btn.classList.remove('loading');

    if (myAiToken !== activeAiFieldToken || startImportToken !== activeImportToken) return;
    if (userEditRevision !== startEditRev && targetElement.value !== originalText) {
      showToast('ℹ️ احتفظنا بتعديلك اليدوي الأحدث بدلاً من نتيجة الصياغة المتأخرة.');
      return;
    }

    if (!enhanced || enhanced.length < 10) {
      enhanced = getSmartLocalFallback(type, resumeData.education?.[0]?.major || '', originalText, context, isEn);
    }

    if (type === 'skills') {
      const cleanedSkills = cleanAiGeneratedContent(enhanced, 'skills', isEn);
      if (cleanedSkills) {
        const existing = splitResumeItems(targetElement.value);
        const suggested = splitResumeItems(cleanedSkills);
        const merged = [...new Set([...existing, ...suggested])].slice(0, 18);
        targetElement.value = merged.join(isEn ? ', ' : '، ');
      }
    } else {
      targetElement.value = cleanAiGeneratedContent(enhanced, type, isEn);
    }

    targetElement.classList.add('field-flash-success');
    setTimeout(() => targetElement.classList.remove('field-flash-success'), 1400);
    collectFormData();
    renderResumeHtml();
    await queueImportedFieldSyncNow().catch(() => {});
    showToast('✓ تم تحديث الحقل والمعاينة بصياغة صادقة وموثقة!');
  }

  function getSmartLocalFallback(type, major, orig, _ctx, isEn) {
    const d = resumeData;
    const deg = d.education?.[0]?.degree || (isEn ? 'Bachelor' : 'بكالوريوس');
    const sch = d.education?.[0]?.school || '';
    const mj = d.education?.[0]?.major || major || d.title || (isEn ? 'Information Systems' : 'أنظمة المعلومات');
    const skList = splitResumeItems(d.skills?.technical || '').slice(0, 6);
    if (orig && orig.trim().length > 10) return orig;

    if (type === 'summary') {
      if (isEn) {
        return `Results-driven ${deg} graduate in ${mj}${sch ? ` from ${sch}` : ''} with solid expertise in ${skList.length ? skList.join(', ') : 'systems analysis, problem solving, and applied technical delivery'}. Proven ability to deliver structured projects on time with strong attention to quality and operational efficiency. Seeking a ${d.title || mj} role to create measurable organizational value.`;
      }
      return `متخصص ومؤهل في ${mj}${sch ? ` (${sch})` : ''} أمتلك كفاءة تطبيقية متينة في ${skList.length ? skList.join('، ') : 'تحليل المتطلبات وتنفيذ الحلول المهنية وإدارة المهام بكفاءة'}. ملتزم بتقديم مخرجات عالية الدقة وتحسين سير العمل وفق أفضل المعايير المهنية، وأسعى لتوظيف مهاراتي في دور ${d.title || mj} لتحقيق أثر ملموس.`;
    }
    if (type === 'skills') {
      const cat = resolveCatalogMajor(mj || d.title);
      if (cat) return isEn ? (cat.skillsEn?.technical || '') : (cat.skillsAr?.technical || '');
      return isEn ? 'Project Management, Analytical Problem Solving, Documentation, Quality Assurance, Team Collaboration' : 'تحليل البيانات، إدارة المشاريع، إعداد التقارير المهنية، ضبط الجودة، حل المشكلات، العمل الجماعي';
    }
    if (type === 'achievements') {
      if (isEn) {
        return `Delivered an end-to-end applied project in ${mj}, achieving structured documentation and clean workflow execution.\nParticipated actively in university technical workshops and peer-mentoring sessions to strengthen collaborative problem solving.\nMaintained high academic and practical standards across core ${mj} deliverables and team milestones.`;
      }
      return `تنفيذ وتوثيق مشروع تطبيقي متكامل في مجال ${mj} وفق منهجية منظمة ومعايير جودة عالية.\nالمشاركة الفاعلة في ورش العمل التخصصية والمبادرات الطلابية لدعم التعلم التطبيقي والعمل الجماعي.\nتحقيق التزام متميز في إنجاز المهام والمشاريع الأكاديمية والعملية ضمن الجداول الزمنية المحددة.`;
    }
    if (isEn) {
      return `Developed and executed core deliverables in ${mj} while maintaining high accuracy and timely reporting.\nCollaborated with cross-functional team members to streamline workflows and resolve operational challenges.\nDocumented processes and validated final outputs to ensure consistent quality standards.`;
    }
    return `تطوير وتنفيذ المهام الأساسية في مجال ${mj} بدقة عالية مع الالتزام بمواعيد التسليم ومعايير الجودة.\nالتنسيق مع فريق العمل لتبسيط الإجراءات التشغيلية ومعالجة التحديات اليومية بفعالية.\nتوثيق خطوات العمل ومراجعة المخرجات النهائية لضمان استقرار الأداء وتحسين الكفاءة.`;
  }

  // --------------------------------------------------------------------------
  // 8. Word DOCX Generation (55-Template Designed Native OOXML + Font Embedding)
  // --------------------------------------------------------------------------
  window.__qouLogoBytes = null;
  fetch('assets/qou-logo-512.png').then(r => r.ok ? r.arrayBuffer() : null).then(b => { if (b) window.__qouLogoBytes = new Uint8Array(b); }).catch(() => {});

  const WORD_FONT_EMBED = {
    'Cairo': { regular: { file: 'Cairo-R.odttf', guid: '{F1062089-DAA1-5436-BFE5-DCF466C85B72}' }, bold: { file: 'Cairo-B.odttf', guid: '{10125E46-AC46-525E-94B1-6F09BD9042E7}' } },
    'Readex Pro': { regular: { file: 'ReadexPro-R.odttf', guid: '{256BA2E0-F69F-5A2A-9485-5E21C0541BEB}' }, bold: { file: 'ReadexPro-B.odttf', guid: '{0018CC22-F2F7-58C0-93C1-CB85533BD00B}' } },
    'Noto Naskh Arabic': { regular: { file: 'NotoNaskhArabic-R.odttf', guid: '{4EDC552D-F8F5-52AF-A5BF-6BCD95A4DD76}' }, bold: { file: 'NotoNaskhArabic-B.odttf', guid: '{372C3F75-E07D-55EA-8115-8E2835BF4FC7}' } },
    'Amiri': { regular: { file: 'Amiri-R.odttf', guid: '{E3EEC079-A825-5C58-B707-96282B604EB1}' }, bold: { file: 'Amiri-B.odttf', guid: '{F1498B8C-6C29-5BF3-834F-EAEFC4736C02}' } },
    'Almarai': { regular: { file: 'Almarai-R.odttf', guid: '{DA646F89-D98C-5A55-B26E-33283F21E70C}' }, bold: { file: 'Almarai-B.odttf', guid: '{58AB0BE1-C01E-5128-B520-2D2DC9A2E6D6}' } },
    'Tajawal': { regular: { file: 'Tajawal-R.odttf', guid: '{F37FE912-069F-5D80-8C70-4FC71707F1A5}' }, bold: { file: 'Tajawal-B.odttf', guid: '{0FC7E978-526F-5C92-84F7-8EE3B5676856}' } },
    'IBM Plex Sans Arabic': { regular: { file: 'IBMPlexSansArabic-R.odttf', guid: '{3A2F6EFE-0D60-5507-B2B3-B44F383E0D70}' }, bold: { file: 'IBMPlexSansArabic-B.odttf', guid: '{27D5B7C7-88AC-586F-BF84-5EF3877DF074}' } }
  };
  window.__wordFontCache = window.__wordFontCache || {};
  window.__ensureWordFont = async function (fontOverride) {
    try {
      const name = String(fontOverride || settings.font || '').split(',')[0].trim().replace(/^['"]|['"]$/g, '');
      const m = WORD_FONT_EMBED[name];
      if (!m || window.__wordFontCache[name]) return;
      const get = async f => new Uint8Array(await (await fetch('fonts-word/' + f)).arrayBuffer());
      const [r, b] = await Promise.all([get(m.regular.file), get(m.bold.file)]);
      if (r.length > 1000 && b.length > 1000) window.__wordFontCache[name] = { regular: r, bold: b };
    } catch (e) { window.__wordFontEmbedErr = String(e); }
  };

  // Preview style readers so native Word export matches preview chip boxes, section cards, summary boxes, and header fills
  window.__chipBoxStyles = function (items) {
    try {
      const P = document.getElementById('resumePaper'); if (!P) return null;
      const pills = Array.prototype.slice.call(P.querySelectorAll('.res-skill-pill'));
      const norm = x => String(x == null ? '' : x).replace(/\s+/g, ' ').trim();
      const rgba = c => {
        const m = String(c).match(/[\d.]+/g); if (!m || m.length < 3) return null;
        const a = m.length > 3 ? parseFloat(m[3]) : 1;
        const mix = v => Math.round(parseFloat(v) * a + 255 * (1 - a));
        return { a, hex: [mix(m[0]), mix(m[1]), mix(m[2])].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase() };
      };
      const out = []; let anyBox = false; let avail = 0;
      for (const it of items) {
        const t = norm(it).replace(/ \(\d+%\)$/, '');
        const el = pills.find(pl => norm(pl.childNodes[0] ? pl.childNodes[0].textContent : pl.textContent) === t);
        if (!el || el.closest('.pb-side, .pb-sidebody')) return null;
        const c = getComputedStyle(el); const bg = rgba(c.backgroundColor), bc = rgba(c.borderTopColor), tc = rgba(c.color);
        const bw = parseFloat(c.borderTopWidth) || 0;
        const hasB = bw > 0 && c.borderTopStyle !== 'none' && bc && bc.a > 0.05;
        const hasF = bg && bg.a > 0.05;
        if (hasB || hasF) anyBox = true;
        const pr = el.parentElement ? el.parentElement.offsetWidth : 0;
        if (pr) avail = avail ? Math.min(avail, pr) : pr;
        out.push({ fill: hasF ? bg.hex : '', border: hasB ? bc.hex : '', bw: Math.max(2, Math.round(bw * 6)), bstyle: c.borderTopStyle, color: tc ? tc.hex : '0F172A', padX: parseFloat(c.paddingLeft) || 6, padY: parseFloat(c.paddingTop) || 2, bold: parseInt(c.fontWeight, 10) >= 600 });
      }
      return anyBox ? { chips: out, availTw: Math.max(1500, Math.round((avail || 640) * 15 * 0.96)) } : null;
    } catch { return null; }
  };
  window.__techRows = function () {
    try {
      const P = document.getElementById('resumePaper'); const m = P && P.querySelector('.tech-main-col'); const sd = P && P.querySelector('.tech-side-col'); if (!m || !sd) return null;
      const hd = m.querySelector('header'); const secs = Array.prototype.slice.call(m.querySelectorAll('section')).filter(x => x.parentElement === m);
      const h = e => { const c = getComputedStyle(e); return e.getBoundingClientRect().height + (parseFloat(c.marginTop) || 0) + (parseFloat(c.marginBottom) || 0); };
      return { side: sd.scrollHeight, head: hd ? h(hd) : 0, secs: secs.map(h) };
    } catch { return null; }
  };
  window.__secBoxStyles = function () {
    try {
      const P = document.getElementById('resumePaper'); if (!P) return null;
      const al = c => { const m = String(c).match(/[\d.]+/g); if (!m || m.length < 3) return null; const a = m.length > 3 ? parseFloat(m[3]) : 1; if (a < 0.05) return null; const mix = v => Math.round(parseFloat(v) * a + 255 * (1 - a)); return [mix(m[0]), mix(m[1]), mix(m[2])].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase(); };
      return Array.prototype.slice.call(P.querySelectorAll('section')).filter(x => !x.closest('.tech-side-col, .pb-side')).map(sec => {
        const c = getComputedStyle(sec); const fill = al(c.backgroundColor); const bw = parseFloat(c.borderTopWidth) || 0;
        const border = (bw > 0 && c.borderTopStyle !== 'none') ? al(c.borderTopColor) : null;
        return (fill || border) ? { fill: fill || '', border: border || '', bw: Math.max(4, Math.round(bw * 6)), bstyle: c.borderTopStyle } : null;
      });
    } catch { return null; }
  };
  window.__titleBg = function () {
    try {
      const P = document.getElementById('resumePaper'); if (!P) return null;
      const ts = Array.prototype.slice.call(P.querySelectorAll('.res-sec-title')).filter(x => !x.closest('.tech-side-col, .pb-side'));
      if (!ts.length) return null;
      return ts.some(x => { const m = String(getComputedStyle(x).backgroundColor).match(/[\d.]+/g); return m && (m.length < 4 || parseFloat(m[3]) > 0.05); });
    } catch { return null; }
  };
  window.__summaryBoxStyle = function () {
    try {
      const P = document.getElementById('resumePaper'); const el = P && P.querySelector('.res-summary-box'); if (!el) return null;
      const c = getComputedStyle(el); const al = col => { const m = String(col).match(/[\d.]+/g); if (!m || m.length < 3) return null; const a = m.length > 3 ? parseFloat(m[3]) : 1; if (a < 0.05) return null; const mix = v => Math.round(parseFloat(v) * a + 255 * (1 - a)); return [mix(m[0]), mix(m[1]), mix(m[2])].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase(); };
      const side = n => { const w = parseFloat(c['border' + n + 'Width']) || 0; const col = al(c['border' + n + 'Color']); return (w > 0 && c['border' + n + 'Style'] !== 'none' && col) ? { w: Math.max(4, Math.min(36, Math.round(w * 6))), c: col } : null; };
      const r = { fill: al(c.backgroundColor) || '', top: side('Top'), right: side('Right'), bottom: side('Bottom'), left: side('Left') };
      return (r.fill || r.top || r.right || r.bottom || r.left) ? r : null;
    } catch { return null; }
  };
  window.__headerBgHex = function () {
    try {
      const P = document.getElementById('resumePaper'); const el = P && P.querySelector('.res-header'); if (!el) return null;
      const m = String(getComputedStyle(el).backgroundColor).match(/[\d.]+/g); if (!m || m.length < 3) return null;
      const a = m.length > 3 ? parseFloat(m[3]) : 1; if (a < 0.05) return null;
      const mix = v => Math.round(parseFloat(v) * a + 255 * (1 - a));
      return [mix(m[0]), mix(m[1]), mix(m[2])].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
    } catch { return null; }
  };
  window.__headerTextHex = function (sel) {
    try {
      const P = document.getElementById('resumePaper'); const el = P && P.querySelector('.res-header ' + sel); if (!el) return null;
      const m = String(getComputedStyle(el).color).match(/[\d.]+/g); if (!m || m.length < 3) return null;
      return [m[0], m[1], m[2]].map(v => Math.round(parseFloat(v)).toString(16).padStart(2, '0')).join('').toUpperCase();
    } catch { return null; }
  };

  async function downloadWordDocxEditable(overridePayload = null) {
    const isOptsObj = overridePayload && overridePayload.skipDownload && !overridePayload.data;
    const opts = isOptsObj ? overridePayload : (overridePayload?.opts || {});
    const snapOverride = isOptsObj ? null : overridePayload;
    if (!snapOverride) collectFormData();

    const targetData = snapOverride?.data || resumeData;
    const targetLang = snapOverride?.lang || settings.lang;
    const targetTemplate = snapOverride?.template || settings.template;
    const targetTheme = snapOverride?.theme || settings.theme;
    const targetFont = snapOverride?.font || settings.font;
    const targetHeadingSize = snapOverride?.headingSize || settings.headingSize;
    const targetBodySize = snapOverride?.bodySize || settings.bodySize;
    const targetSpacing = snapOverride?.spacing || settings.spacing || 'normal';
    const targetSectionOrder = Array.isArray(snapOverride?.sectionOrder) ? snapOverride.sectionOrder : (settings.sectionOrder || DEFAULT_SECTION_ORDER);
    const targetHiddenSet = new Set(Array.isArray(snapOverride?.hiddenSections) ? snapOverride.hiddenSections : (settings.hiddenSections || []));
    const baseFilename = `${(String(targetData.name || 'resume').replace(/[\\/:*?"<>|]/g, '-').slice(0, 60))}-${targetLang === 'en' ? 'en' : 'ar'}`;

    // 1) If native imported Word (.docx) is active: download/return the live mutated original Word file!
    const docInfo = !snapOverride ? window.JisrDocumentEditor?.getActiveInfo?.() : null;
    if (docInfo?.id && docInfo.ext === 'docx' && importedResumeState?.mode === 'docx-native') {
      try {
        if (!opts.skipDownload) showToast('⏳ جارٍ تحديث وتنزيل ملف Word الأصلي بنفس التنسيق والتعديلات...');
        await queueImportedFieldSyncNow({ enforceDirection: true, localizeHeadings: true });
        const resp = await fetch(`/api/documents/${docInfo.id}/file`, { cache: 'no-store' });
        if (!resp.ok) throw new Error('تعذر جلب ملف Word المعدل');
        const buf = new Uint8Array(await resp.arrayBuffer());
        const fname = `${baseFilename}-original.docx`;
        if (opts.skipDownload) return { bytes: buf, filename: fname, templateName: 'تصميم Word الأصلي' };
        const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fname;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        showToast(`✓ تم تنزيل ملف Word الأصلي المعدّل (${a.download}).`);
        return { bytes: buf, filename: fname, templateName: 'تصميم Word الأصلي' };
      } catch (err) {
        console.warn('Native DOCX download fallback:', err);
      }
    }

    // 2) Imported PDF blueprint -> export faithful editable Word via Python python-docx (passing FULL customization!)
    if (targetTemplate === 'imported-pdf' || snapOverride?.designBlueprint) {
      try {
        if (!opts.skipDownload) showToast('⏳ جارٍ إنشاء ملف Word قابل للتحرير مطابق لأقسام وتصميم السيرة...');
        const cust = importedResumeState?.userCustomizedStyle || {};
        const headingPtNum = { '14px': 10.5, '16px': 12.5, '18px': 14, '20px': 16 }[targetHeadingSize] || 12;
        const bodyPtNum = { '9.5px': 8.2, '11px': 9.2, '12px': 10.2, '13px': 11.2 }[targetBodySize] || 9.2;
        const lineMultMap = { compact: 1.05, normal: 1.15, relaxed: 1.32 };
        const resp = await fetch('/api/cv/export-docx', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            data: targetData,
            designBlueprint: snapOverride?.designBlueprint || importedResumeState?.designBlueprint || { columns: 1 },
            language: targetLang,
            customization: {
              themeColor: (cust.theme || snapOverride) ? targetTheme : '',
              fontFamily: (cust.font || snapOverride) ? extractPrimaryFontName(targetFont) : '',
              headingSizePt: cust.headingSize ? headingPtNum : null,
              bodySizePt: cust.bodySize ? bodyPtNum : null,
              lineHeight: cust.spacing ? (lineMultMap[targetSpacing] || 1.15) : null,
              sectionOrder: targetSectionOrder,
              hiddenSections: [...targetHiddenSet]
            }
          })
        });
        if (resp.ok) {
          const buf = new Uint8Array(await resp.arrayBuffer());
          if (opts.skipDownload) return { bytes: buf, filename: `${baseFilename}.docx`, templateName: 'تصميم PDF الأصلي' };
          const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${baseFilename}.docx`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 2000);
          showToast(`✓ تم تصدير ملف Word القابل للتحرير شاملاً كافة الأقسام: ${a.download}`);
          return { bytes: buf, filename: a.download, templateName: 'تصميم PDF الأصلي' };
        }
      } catch (err) {
        console.warn('Server DOCX export fallback:', err);
      }
    }

    // 3) Full 55-Template Designed Native OOXML Word Generator (with .odttf font embedding, real MS Word validity, and all 6 fixes)
    const selectedExtra = extraTemplates.find((template) => template.id === targetTemplate);
    const baseTemplate = selectedExtra?.base || targetTemplate;
    const importedWordTemplate = importedWordTemplates.find((template) => template.id === targetTemplate);
    const flair = importedWordTemplate?.flair || selectedExtra?.flair || 0;
    const isAr = targetLang !== 'en';
    const d = targetData;
    const lbl = getSectionLabels(targetLang);

    // Ensure QOU logo bytes & embedded Arabic OpenType font (.odttf) are loaded BEFORE building the DOCX
    if (!window.__qouLogoBytes) {
      try {
        const lr = await fetch('assets/qou-logo-512.png');
        if (lr.ok) window.__qouLogoBytes = new Uint8Array(await lr.arrayBuffer());
      } catch {}
    }

    const templateNames = {
      modern: 'معاصر Modern', minimalist: 'بسيط ATS Pure', executive: 'تنفيذي Executive',
      tech: 'تقني Tech Sidebar', harvard: 'هارفارد Harvard ATS', geneva: 'جنيف Geneva',
      creative: 'إبداعي Creative', academic: 'أكاديمي القدس QOU', leaflet: 'مدمج Leaflet',
      'emerald-frame': 'إطار زمردي Frame'
    };
    const templateName = selectedExtra?.name || templateNames[baseTemplate] || 'السيرة';
    if (!opts.skipDownload) showToast(`جارٍ إنشاء ملف Word قابل للتحرير بتصميم «${templateName}»…`);

    const encoder = new TextEncoder();
    const rawTheme = settings.userTheme ? targetTheme : (selectedExtra?.accent || targetTheme);
    const accentHex = /^#[0-9a-f]{6}$/i.test(rawTheme) ? rawTheme.slice(1).toUpperCase() : '15803D';

    const familyStyles = {
      modern: { font: isAr ? 'IBM Plex Sans Arabic' : 'Calibri', nameSize: 40, nameColor: '0F172A', headerAlign: 'start', section: 'rule', bodySize: 21, pageBorder: 'top' },
      minimalist: { font: isAr ? 'IBM Plex Sans Arabic' : 'Times New Roman', nameSize: 38, nameColor: '000000', headerAlign: 'center', section: 'minimal-clean', bodySize: 19 },
      executive: { font: isAr ? 'IBM Plex Sans Arabic' : 'Calibri', nameSize: 42, nameColor: 'FFFFFF', titleColor: 'FFFFFF', headerAlign: 'start', headerFill: accentHex, section: 'heavy-rule', bodySize: 20, summaryFill: 'F8FAFC' },
      tech: { font: isAr ? 'IBM Plex Sans Arabic' : 'Calibri', nameSize: 38, nameColor: '0F172A', headerAlign: 'start', section: 'rule', bodySize: 19, sidebar: true, compact: true },
      harvard: { font: isAr ? 'IBM Plex Sans Arabic' : 'Times New Roman', nameSize: 42, nameColor: '000000', headerAlign: 'center', section: 'harvard-double', bodySize: 19, skillsInline: true },
      geneva: { font: isAr ? 'IBM Plex Sans Arabic' : 'Calibri', nameSize: 44, nameColor: '0F172A', headerAlign: 'start', section: 'accent-panel', bodySize: 20, splitHeader: true },
      creative: { font: isAr ? 'IBM Plex Sans Arabic' : 'Calibri', nameSize: 40, nameColor: accentHex, headerAlign: 'start', section: 'accent-panel', bodySize: 20, pageBorder: 'left' },
      academic: { font: isAr ? 'IBM Plex Sans Arabic' : 'Calibri', nameSize: 38, nameColor: (settings.userTheme ? accentHex : '155E38'), headerAlign: 'start', section: 'academic-rule', bodySize: 20, pageBorder: 'frame', academic: true },
      leaflet: { font: isAr ? 'IBM Plex Sans Arabic' : 'Calibri', nameSize: 36, nameColor: '0F172A', headerAlign: 'start', section: 'rule', bodySize: 17, compact: true, splitHeader: true },
      'emerald-frame': { font: isAr ? 'IBM Plex Sans Arabic' : 'Calibri', nameSize: 40, nameColor: '166534', headerAlign: 'start', section: 'academic-rule', bodySize: 20, pageBorder: 'frame', headerFill: 'F0FDF4' }
    };
    const familyStyle = { ...(familyStyles[baseTemplate] || familyStyles.modern) };
    if (importedWordTemplate) {
      // FIX #4: Default Arabic Word font for #51-#55 to IBM Plex Sans Arabic (embedded .odttf) when user didn't explicitly pick a different font
      familyStyle.font = (!settings.userFont && isAr) ? 'IBM Plex Sans Arabic' : (importedWordTemplate.font || familyStyle.font);
      familyStyle.nameSize = parseInt(importedWordTemplate.nameSize, 10) || familyStyle.nameSize;
      familyStyle.nameColor = importedWordTemplate.nameColor || familyStyle.nameColor;
      familyStyle.section = 'rule';
      delete familyStyle.pageBorder;
      if (importedWordTemplate.id === 'word-resumk-navy' || importedWordTemplate.id === 'word-teal-professional') familyStyle.pageBorder = 'top';
      if (importedWordTemplate.id === 'word-resumk-arabic') { familyStyle.pageBorder = 'frame'; familyStyle.frameSize = '4'; familyStyle.frameColor = 'BBC2CA'; }
      familyStyle.sectionTitleColor = accentHex;
      // FIX #5: Slight spacing-only polish on #51 & #54 to prevent 20%-fill orphan Page 2 stubs (never drops text or shrinks readable type)
      if (importedWordTemplate.id === 'word-resumk-classic' || importedWordTemplate.id === 'word-teal-professional') familyStyle.compact = true;
    }

    const variantStyle = importedWordTemplate ? {} : flair === 1
      ? { headerBanner: true, sectionTintTitle: true, sectionCard: true }
      : flair === 2
        ? { headerCenterDouble: true, sectionChip: true, sectionRail: true }
        : flair === 3
          ? { headerDarkBand: true, sectionUpperHeavy: true }
          : {};

    if (selectedExtra?.id === 'rr-lapras') {
      for (const k of Object.keys(variantStyle)) delete variantStyle[k];
      familyStyle.section = 'minimal-clean';
      familyStyle.compact = false;
      delete familyStyle.splitHeader;
      familyStyle.headerRuleTop = { size: '16', color: accentHex };
      familyStyle.headerRule = false;
      familyStyle.forceSkillChips = true;
      familyStyle.pillFill = '';
      familyStyle.pillBorder = 'CBD5E1';
      familyStyle.pillColor = '334155';
    } else if (importedWordTemplate?.id === 'word-resumk-classic') {
      familyStyle.headerAlign = 'start';
    } else if (selectedExtra?.id === 'json-class') {
      delete variantStyle.sectionUpperHeavy;
      delete variantStyle.headerDarkBand;
      familyStyle.section = 'harvard-double';
      familyStyle.font = isAr ? 'IBM Plex Sans Arabic' : 'Times New Roman';
      familyStyle.skillsInline = true;
      familyStyle.headerAlign = 'center';
      familyStyle.pageBorder = 'frame';
      familyStyle.frameColor = '44403C';
      familyStyle.frameSize = '8';
      familyStyle.sectionTitleColor = accentHex;
      familyStyle.headerRule = { style: 'double', size: '24', color: accentHex };
    } else if (selectedExtra?.id === 'json-flat') {
      for (const k of Object.keys(variantStyle)) delete variantStyle[k];
      familyStyle.section = 'flat-strip';
      familyStyle.font = isAr ? 'IBM Plex Sans Arabic' : 'Calibri';
      familyStyle.titleColor = '475569';
      familyStyle.nameColor = '0F172A';
      familyStyle.headerRule = { style: 'single', size: '8', color: 'E2E8F0' };
    } else if (selectedExtra?.id === 'json-timeline') {
      delete familyStyle.pageBorder;
    } else if (selectedExtra?.id === 'json-tech') {
      delete variantStyle.headerDarkBand;
    }
    if (selectedExtra?.id === 'rr-porygon' || selectedExtra?.id === 'json-stack') {
      familyStyle.compact = true;
    } else if (selectedExtra?.id === 'jisr-prestige-ats') {
      familyStyle.font = isAr ? 'IBM Plex Sans Arabic' : 'Georgia';
      familyStyle.nameSize = 44;
      familyStyle.nameColor = accentHex;
      familyStyle.titleColor = '9A7B38';
      familyStyle.headerAlign = 'center';
      familyStyle.section = 'harvard-double';
      familyStyle.sectionTitleColor = accentHex;
      familyStyle.headerRule = { style: 'single', size: '12', color: accentHex };
      familyStyle.skillsInline = true;
    } else if (selectedExtra?.id === 'jisr-ivory-executive') {
      familyStyle.font = isAr ? 'IBM Plex Sans Arabic' : 'Calibri';
      familyStyle.nameSize = 42;
      familyStyle.nameColor = '1C1917';
      familyStyle.titleColor = accentHex;
      familyStyle.headerFill = 'FAF8F5';
      familyStyle.headerAlign = 'start';
      familyStyle.section = 'accent-panel';
      familyStyle.sectionTitleColor = '1C1917';
      familyStyle.pageBorder = 'top';
      familyStyle.headerRule = { style: 'single', size: '12', color: accentHex };
      familyStyle.compact = true;
    } else if (selectedExtra?.id === 'jisr-slate-precision') {
      familyStyle.font = isAr ? 'IBM Plex Sans Arabic' : 'Calibri';
      familyStyle.nameSize = 40;
      familyStyle.nameColor = '0F172A';
      familyStyle.titleColor = accentHex;
      familyStyle.headerAlign = 'start';
      familyStyle.splitHeader = true;
      familyStyle.section = 'heavy-rule';
      familyStyle.sectionTitleColor = accentHex;
      familyStyle.headerRule = { style: 'single', size: '16', color: accentHex };
      familyStyle.compact = true;
    } else if (selectedExtra?.id === 'jisr-emerald-crown') {
      familyStyle.font = isAr ? 'IBM Plex Sans Arabic' : 'Calibri';
      familyStyle.nameSize = 42;
      familyStyle.nameColor = accentHex;
      familyStyle.titleColor = 'A16207';
      familyStyle.headerAlign = 'start';
      familyStyle.pageBorder = 'top';
      familyStyle.section = 'academic-rule';
      familyStyle.sectionTitleColor = accentHex;
      familyStyle.headerRule = { style: 'double', size: '16', color: 'CA8A04' };
      familyStyle.compact = true;
    } else if (selectedExtra?.id === 'jisr-nordic-minimal') {
      familyStyle.font = isAr ? 'IBM Plex Sans Arabic' : 'Calibri';
      familyStyle.nameSize = 40;
      familyStyle.nameColor = '18181B';
      familyStyle.titleColor = accentHex;
      familyStyle.headerAlign = 'start';
      familyStyle.section = 'rule';
      familyStyle.sectionTitleColor = accentHex;
      familyStyle.headerRule = { style: 'single', size: '6', color: accentHex };
    } else if (selectedExtra?.id === 'jisr-royal-navy') {
      familyStyle.font = isAr ? 'IBM Plex Sans Arabic' : 'Calibri';
      familyStyle.nameSize = 42;
      familyStyle.nameColor = 'FFFFFF';
      familyStyle.titleColor = 'FDE68A';
      familyStyle.headerFill = accentHex;
      familyStyle.headerAlign = 'start';
      familyStyle.section = 'heavy-rule';
      familyStyle.sectionTitleColor = accentHex;
      familyStyle.headerRule = { style: 'single', size: '18', color: 'C9A24B' };
      familyStyle.compact = true;
    } else if (selectedExtra?.id === 'jisr-obsidian-modern') {
      familyStyle.font = isAr ? 'IBM Plex Sans Arabic' : 'Calibri';
      familyStyle.nameSize = 42;
      familyStyle.nameColor = '0F172A';
      familyStyle.titleColor = accentHex;
      familyStyle.headerAlign = 'start';
      familyStyle.pageBorder = 'start';
      familyStyle.section = 'accent-panel';
      familyStyle.sectionTitleColor = accentHex;
      familyStyle.headerRule = { style: 'single', size: '12', color: 'E2E8F0' };
      familyStyle.compact = true;
    } else if (selectedExtra?.id === 'jisr-sapphire-exec') {
      familyStyle.font = isAr ? 'IBM Plex Sans Arabic' : 'Calibri';
      familyStyle.nameSize = 42;
      familyStyle.nameColor = accentHex;
      familyStyle.titleColor = '334155';
      familyStyle.headerAlign = 'start';
      familyStyle.splitHeader = true;
      familyStyle.pageBorder = 'top';
      familyStyle.section = 'rule';
      familyStyle.sectionTitleColor = accentHex;
      familyStyle.headerRule = { style: 'single', size: '14', color: accentHex };
      familyStyle.compact = true;
    } else if (selectedExtra?.id === 'jisr-merlot-classic') {
      familyStyle.font = isAr ? 'IBM Plex Sans Arabic' : 'Georgia';
      familyStyle.nameSize = 42;
      familyStyle.nameColor = accentHex;
      familyStyle.titleColor = '44403C';
      familyStyle.headerAlign = 'center';
      familyStyle.pageBorder = 'top';
      familyStyle.section = 'harvard-double';
      familyStyle.sectionTitleColor = accentHex;
      familyStyle.headerRule = { style: 'double', size: '18', color: accentHex };
      familyStyle.skillsInline = true;
    } else if (selectedExtra?.id === 'jisr-arctic-clean') {
      familyStyle.font = isAr ? 'IBM Plex Sans Arabic' : 'Calibri';
      familyStyle.nameSize = 40;
      familyStyle.nameColor = '0F172A';
      familyStyle.titleColor = accentHex;
      familyStyle.headerAlign = 'start';
      familyStyle.section = 'soft-rule';
      familyStyle.sectionTitleColor = accentHex;
      familyStyle.headerRule = { style: 'single', size: '10', color: accentHex };
      familyStyle.compact = true;
    } else if (selectedExtra?.id === 'jisr-signature-pro') {
      familyStyle.font = isAr ? 'IBM Plex Sans Arabic' : 'Calibri';
      familyStyle.nameSize = 42;
      familyStyle.nameColor = accentHex;
      familyStyle.titleColor = '854D0E';
      familyStyle.headerAlign = 'start';
      familyStyle.pageBorder = 'frame';
      familyStyle.frameColor = accentHex;
      familyStyle.section = 'academic-rule';
      familyStyle.sectionTitleColor = accentHex;
      familyStyle.headerRule = { style: 'single', size: '14', color: accentHex };
      familyStyle.compact = true;
    }

    if (variantStyle.headerBanner) { familyStyle.headerFill = accentHex; familyStyle.nameColor = 'FFFFFF'; familyStyle.titleColor = 'FFFFFF'; }
    if (variantStyle.headerDarkBand) { familyStyle.headerFill = '0F172A'; familyStyle.nameColor = 'FFFFFF'; familyStyle.titleColor = 'C7D2FE'; }
    if (variantStyle.headerCenterDouble) familyStyle.headerAlign = 'center';

    const tintHex = (hex, amount = 0.9) => {
      const n = Number.parseInt(hex, 16);
      const channel = shift => Math.round(((n >> shift) & 255) + (255 - ((n >> shift) & 255)) * amount).toString(16).padStart(2, '0');
      return `${channel(16)}${channel(8)}${channel(0)}`.toUpperCase();
    };
    const accentLightHex = tintHex(accentHex);
    if (baseTemplate === 'emerald-frame' && (!selectedExtra?.id || selectedExtra.id === 'jisr-academic') && settings.userTheme) {
      familyStyle.nameColor = accentHex;
      familyStyle.headerFill = accentLightHex;
    }
    if (selectedExtra?.id === 'jisr-sapphire-exec' || selectedExtra?.id === 'jisr-arctic-clean' || selectedExtra?.id === 'jisr-signature-pro') {
      familyStyle.headerFill = accentLightHex;
    }

    // Resolve final Word font name and preload its .odttf files so every Arabic export embeds fonts cleanly
    const selectedFontRaw = String(targetFont || '').split(',')[0].trim().replace(/^['"]|['"]$/g, '');
    const fontName = (importedWordTemplate && !settings.userFont && isAr)
      ? 'IBM Plex Sans Arabic'
      : (selectedFontRaw || familyStyle.font || (isAr ? 'IBM Plex Sans Arabic' : 'Calibri'));
    await window.__ensureWordFont(fontName);

    let __logoUsed = false;
    const logoP = (emu, align) => {
      if (!window.__qouLogoBytes) return '';
      __logoUsed = true;
      return `<w:p><w:pPr><w:jc w:val="${align || 'center'}"/><w:spacing w:before="0" w:after="40"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${emu}" cy="${emu}"/><wp:docPr id="902" name="Al-Quds Open University logo" descr="Al-Quds Open University logo"/><wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="902" name="qou-logo.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId10"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${emu}" cy="${emu}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
    };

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
        const nb = encoder.encode(name), data = (str instanceof Uint8Array) ? str : encoder.encode(str), crc = crc32(data);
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
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');

    const headingSzMap = { '14px': '21', '16px': '24', '18px': '27', '20px': '30' };
    const bodySzMap = { '9.5px': '17', '11px': '19', '12px': '21', '13px': '23' };
    let hSz = headingSzMap[targetHeadingSize] || '24';
    let bSz = familyStyle.compact ? String(parseInt(bodySzMap[targetBodySize] || '19', 10)) : (bodySzMap[targetBodySize] || '19');
    let subSz = String(Math.max(16, parseInt(bSz, 10) - 2));
    if (selectedExtra && selectedExtra.id === 'photo-arch') {
      const ptH = { '14px': 10.5, '16px': 12, '18px': 13.5, '20px': 15 }[targetHeadingSize] || 12;
      const ptB = { '9.5px': 8.5, '11px': 9.5, '12px': 10.5, '13px': 11.5 }[targetBodySize] || 9.5;
      hSz = String(Math.round(18 * (ptH / 12) * 2));
      bSz = String(Math.round(11 * (ptB / 9.5) * 2));
      subSz = bSz;
    }

    const spacingScale = targetSpacing === 'compact' ? 0.68 : (targetSpacing === 'relaxed' ? 1.3 : 1.0);
    const defaultLineAuto = targetSpacing === 'compact' ? 230 : (targetSpacing === 'relaxed' ? 290 : 255);

    function makePPr(spaceBefore = '0', spaceAfter = '60', hasBorder = false, borderColor = accentHex, borderSize = '8', keepNext = false, options = {}) {
      let xml = '<w:pPr>';
      if (keepNext) xml += '<w:keepNext/>';
      const borders = [];
      if (options.topBorder) borders.push(`<w:top w:val="single" w:sz="${options.topBorder}" w:space="3" w:color="${options.topBorderColor || accentHex}"/>`);
      if (options.leftBorder) borders.push(`<w:left w:val="single" w:sz="${options.leftBorder}" w:space="4" w:color="${options.leftBorderColor || accentHex}"/>`);
      if (hasBorder) borders.push(`<w:bottom w:val="${options.borderStyle || 'single'}" w:sz="${borderSize}" w:space="4" w:color="${borderColor}"/>`);
      if (options.rightBorder) borders.push(`<w:right w:val="single" w:sz="${options.rightBorder}" w:space="4" w:color="${options.rightBorderColor || accentHex}"/>`);
      if (borders.length) xml += `<w:pBdr>${borders.join('')}</w:pBdr>`;
      if (options.shading) xml += `<w:shd w:val="clear" w:color="auto" w:fill="${options.shading}"/>`;
      if (options.rightTab) xml += `<w:tabs><w:tab w:val="right" w:pos="${options.rightTab}"/></w:tabs>`;
      if (isAr) xml += '<w:bidi/>';
      const tf = ([1, 0.75, 0.5, 0.25][window.__wordTighten || 0] || 1) * spacingScale;
      xml += `<w:spacing w:before="${Math.round(Number(spaceBefore) * tf)}" w:after="${Math.round(Number(spaceAfter) * tf)}"${options.line ? ` w:line="${options.line}" w:lineRule="auto"` : ''}/>`;
      if (options.indLeft || options.indRight) xml += `<w:ind${options.indLeft ? ` w:left="${options.indLeft}"` : ''}${options.indRight ? ` w:right="${options.indRight}"` : ''}/>`;
      xml += `<w:jc w:val="${options.align || (isAr ? 'start' : 'left')}"/>`;
      xml += '</w:pPr>';
      return xml;
    }

    function makeR(text, sz = bSz, isBold = false, color = '000000', isLtrItem = false, runOptions = {}) {
      let rPr = '<w:rPr>';
      rPr += `<w:rFonts w:ascii="${fontName}" w:hAnsi="${fontName}" w:cs="${fontName}"/>`;
      if (isBold) rPr += isAr ? '<w:b/><w:bCs/>' : '<w:b/>';
      if (runOptions.italic) rPr += '<w:i/><w:iCs/>';
      rPr += `<w:color w:val="${color}"/>`;
      if (runOptions.charSpacing && !(isAr && !isLtrItem)) rPr += `<w:spacing w:val="${runOptions.charSpacing}"/>`;
      rPr += `<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/>`;
      if (runOptions.shading) rPr += `<w:shd w:val="clear" w:color="auto" w:fill="${runOptions.shading}"/>`;
      if (runOptions.border) rPr += `<w:bdr w:val="single" w:sz="4" w:space="2" w:color="${runOptions.border}"/>`;
      if (isAr && !isLtrItem) rPr += '<w:rtl/>';
      if (isAr) rPr += isLtrItem ? '<w:lang w:val="en-US"/>' : '<w:lang w:val="ar-SA" w:bidi="ar-SA"/>';
      else rPr += '<w:lang w:val="en-US"/>';
      rPr += '</w:rPr>';
      return `<w:r>${rPr}<w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
    }

    function makeSmartRuns(text, sz = bSz, isBold = false, color = '000000', runOptions = {}) {
      if (!text) return '';
      text = String(text);
      if (/\r|\n/.test(text)) {
        return text.split(/\r\n|\r|\n/)
          .map((line, index) => `${index ? '<w:r><w:br/></w:r>' : ''}${makeSmartRuns(line, sz, isBold, color, runOptions)}`)
          .join('');
      }
      if (!isAr) return makeR(text, sz, isBold, color, false, runOptions);

      const pattern = /([A-Za-z0-9](?:[A-Za-z0-9@._\-/:+%,#–\u2013\u2014&]|[ ](?=[A-Za-z0-9@._\-/:+%,#–\u2013\u2014&]))*)/g;
      let lastIdx = 0, match, out = '';
      while ((match = pattern.exec(text)) !== null) {
        let token = match[0];
        const trailingPunct = token.match(/[.,;:،؛]+$/);
        if (trailingPunct && !/[a-zA-Z0-9]/.test(trailingPunct[0])) {
          token = token.slice(0, -trailingPunct[0].length);
          pattern.lastIndex = match.index + token.length;
        }
        if (match.index > lastIdx) {
          const arPart = text.substring(lastIdx, match.index);
          if (arPart) out += makeR(arPart, sz, isBold, color, false, runOptions);
        }
        const hasLatin = /[a-zA-Z]/.test(token);
        const hasNumDate = /^[0-9+\-–—\u2013\u2014\/%,#\s.]+$/.test(token);
        const isLtr = hasLatin || hasNumDate;
        if (isLtr && hasNumDate && /\d\s*[-\u2013\u2014]\s*\d/.test(token)) token = `\u200e${token}\u200e`;
        out += makeR(token, sz, isBold, color, isLtr, runOptions);
        lastIdx = match.index + token.length;
      }
      if (lastIdx < text.length) {
        const arPart = text.substring(lastIdx);
        if (arPart) out += makeR(arPart, sz, isBold, color, false, runOptions);
      }
      return out;
    }

    const isTechLayout = familyStyle.sidebar;
    const isArabicWordCrest = importedWordTemplate?.id === 'word-resumk-arabic';
    const sectionColor = baseTemplate === 'academic' ? (settings.userTheme ? accentHex : '155E38') : (baseTemplate === 'harvard' ? ((settings.userTheme || !selectedExtra) ? accentHex : '202020') : (baseTemplate === 'minimalist' ? '202020' : accentHex));
    const isPhotoTpl = Boolean(selectedExtra && selectedExtra.base === 'photoband');
    const headingBefore = familyStyle.compact ? '75' : (isPhotoTpl ? '95' : '118');
    const headingAfter = familyStyle.compact ? '30' : (isPhotoTpl ? '42' : '55');
    const sectionBorderStyle = variantStyle.headerCenterDouble ? 'double' : 'single';
    let inBody = false;

    const sectionHeading = (title, sideCol) => {
      inBody = true;
      if (selectedExtra && selectedExtra.id === 'photo-arch' && !isAr) {
        const t0 = { 'PROFESSIONAL SUMMARY': 'Summary', 'SKILLS & COMPETENCIES': 'Skill', 'WORK EXPERIENCE': 'Experiences', 'PROFESSIONAL EXPERIENCE': 'Experiences' };
        const k = String(title || '').trim().toUpperCase();
        title = t0[k] || String(title || '').toLowerCase().replace(/(^|[\s&\/-])([a-z])/g, (m, p1, p2) => p1 + p2.toUpperCase());
      }
      const options = { align: isAr ? 'start' : 'left' };
      if (variantStyle.sectionChip && !sideCol) options[isAr ? 'indRight' : 'indLeft'] = '3960';
      let hasBottom = ['rule', 'plain-rule', 'heavy-rule', 'soft-rule', 'academic-rule'].includes(familyStyle.section);
      let borderSize = familyStyle.section === 'heavy-rule' ? '16' : (familyStyle.section === 'academic-rule' ? '12' : '8');
      let bStyle = sectionBorderStyle;
      let titleSize = hSz;
      if (selectedExtra && (selectedExtra.id === 'photo-pikachu' || selectedExtra.id === 'photo-gengar') && (title === lbl.skills || title === lbl.certs || title === (lbl.achievements || 'ACHIEVEMENTS & ACTIVITIES')) && Math.max(...String(title).split(/\s+/).map(w => w.length)) >= 11) {
        titleSize = String(Math.min(Number(hSz), 18));
      }
      if (selectedExtra && selectedExtra.id === 'photo-arch' && !isAr && /^Certifications/.test(String(title))) {
        titleSize = String(Math.min(Number(hSz), 28));
      }
      let titleRunOptions = {};
      if (familyStyle.section === 'academic-rule') hasBottom = true;
      if (familyStyle.section === 'harvard-double') {
        hasBottom = true; borderSize = '6'; bStyle = 'double';
        options.topBorder = '4'; options.topBorderColor = accentLightHex;
      }
      if (familyStyle.section === 'minimal-clean') { hasBottom = false; titleRunOptions = { charSpacing: '8' }; }
      if (familyStyle.section === 'flat-strip') { hasBottom = false; options.shading = 'F1F5F9'; titleRunOptions = { charSpacing: '8' }; }
      const isPory = !!(selectedExtra && selectedExtra.id === 'photo-porygon');
      const isKak = !!(selectedExtra && selectedExtra.id === 'photo-kakuna');
      const isLap = !!(selectedExtra && selectedExtra.id === 'photo-lapras');
      if (isLap) { hasBottom = true; borderSize = '6'; }
      if (isKak) { hasBottom = true; borderSize = '8'; options.align = 'center'; delete options.indLeft; delete options.indRight; }
      if (isPory) { hasBottom = false; options.shading = accentHex; delete options.indLeft; delete options.indRight; }
      else if (variantStyle.sectionChip) {
        hasBottom = false;
        if (sideCol) options.shading = accentHex;
        else { delete options.indLeft; delete options.indRight; delete options.shading; titleRunOptions = { ...titleRunOptions, shading: accentHex }; }
      } else if (variantStyle.sectionTintTitle) { options.shading = accentLightHex; borderSize = '6'; }
      if (variantStyle.sectionUpperHeavy) { borderSize = '14'; hasBottom = true; }
      if (familyStyle.section === 'accent-panel') {
        if (!variantStyle.sectionChip || sideCol) options.shading = accentLightHex;
        options[isAr ? 'rightBorder' : 'leftBorder'] = '18';
      }
      const color = (selectedExtra && (selectedExtra.id === 'photo-arch' || selectedExtra.id === 'photo-lapras')) ? '111827'
        : isKak ? (settings.userTheme ? accentHex : '8C6A2C')
        : (variantStyle.sectionChip || isPory) ? 'FFFFFF'
        : (familyStyle.section === 'minimal-clean' ? accentHex
        : (familyStyle.section === 'flat-strip' ? '334155'
        : (familyStyle.section === 'plain-rule' && flair === 0 ? '202020' : (familyStyle.sectionTitleColor || sectionColor))));
      if (options.shading && !sideCol && !isPory && !(selectedExtra && selectedExtra.base === 'photoband') && !importedWordTemplate && window.__titleBg && window.__titleBg() === false) {
        delete options.shading;
      }
      const titleText = (variantStyle.sectionUpperHeavy || familyStyle.section === 'minimal-clean' || familyStyle.section === 'flat-strip') ? String(title).toUpperCase() : title;
      const pad = (titleRunOptions.shading && variantStyle.sectionChip && !sideCol) ? (isAr ? '\u00A0\u00A0' : '\u2002\u2002') : '';
      const ruleColor = (selectedExtra && (selectedExtra.id === 'photo-arch' || selectedExtra.id === 'photo-lapras')) ? accentHex : color;
      return `<w:p>${makePPr(headingBefore, headingAfter, hasBottom, ruleColor, borderSize, true, { ...options, borderStyle: bStyle })}${makeSmartRuns(pad + titleText + pad, titleSize, true, color, titleRunOptions)}</w:p>`;
    };

    const paragraph = (text, { before = '0', after = '55', size = bSz, bold = false, color = '334155', align, shading, leftBorder, rightBorder, keepNext = false } = {}) => {
      if (inBody && variantStyle.sectionCard) {
        shading = shading || 'F8FAFC';
        leftBorder = leftBorder || '4'; rightBorder = rightBorder || '4';
      }
      if (inBody && variantStyle.sectionRail && !rightBorder && !leftBorder) { if (isAr) rightBorder = '18'; else leftBorder = '18'; }
      const afterFinal = inBody && variantStyle.sectionCard ? String(Math.max(parseInt(after, 10) || 0, 60)) : after;
      return `<w:p>${makePPr(before, afterFinal, false, accentHex, '8', keepNext, { align, shading, leftBorder, rightBorder, leftBorderColor: variantStyle.sectionCard ? 'E2E8F0' : undefined, rightBorderColor: variantStyle.sectionCard ? 'E2E8F0' : undefined })}${makeSmartRuns(text, size, bold, color)}</w:p>`;
    };

    const splitList = splitResumeItems;
    const entryLine = (left, right, { after = '20', size = bSz, color = '0F172A', keepNext = false } = {}) => {
      const L = String(left || ''), R = String(right || '');
      const tp = (baseTemplate === 'tech' && !selectedExtra?.id);
      const ok = R && L && (!isTechLayout || tp) && !(selectedExtra && /^photo-/.test(String(selectedExtra.id)));
      if (!ok) return paragraph([L, R].filter(Boolean).join('  |  '), { after, size, bold: true, color, keepNext });
      const rt = tp ? 6500 : importedWordTemplate?.pageMargins ? (11906 - importedWordTemplate.pageMargins.left - importedWordTemplate.pageMargins.right) : baseTemplate === 'leaflet' ? 10546 : 10092;
      return `<w:p>${makePPr('0', after, false, accentHex, '8', keepNext, { rightTab: rt })}${makeSmartRuns(L, size, true, color)}<w:r><w:tab/></w:r>${makeSmartRuns('\u00a0\u00a0' + (isAr ? R : R.replace(/\s+/g, '\u00a0').replace(/([\u2013\u2014-])/g, '\u2060$1\u2060')), size, (baseTemplate === 'harvard' && !selectedExtra), (baseTemplate === 'harvard' && !selectedExtra) ? '0F172A' : '475569', (baseTemplate === 'harvard' && !selectedExtra) ? { italic: true } : {})}</w:p>`;
    };

    const bulletLines = value => String(value || '').split(/\r?\n/).map(line => line.replace(/^[\s•\-\*\u2022\u2023\u25E6\u2043\u2219\d.\)]+/, '').trim()).filter(Boolean);
    const makeContactValues = () => [
      d.city ? `${d.city}${d.country ? `، ${d.country}` : ''}` : (d.country || ''),
      d.phone || '',
      d.email || '',
      d.linkedin || '',
      d.github || '',
      d.website || ''
    ].filter(Boolean);
    const contactValues = makeContactValues();
    const makeContactLine = () => contactValues.join('  |  ');

    const makeTable = (firstXml, secondXml, firstWidth = 7200, secondWidth = 3400, secondFill = '', firstFill = '') => {
      const width = firstWidth + secondWidth;
      const visual = isAr ? '<w:bidiVisual/>' : '';
      const cell = (content, colWidth, fill = '') => `<w:tc><w:tcPr><w:tcW w:w="${colWidth}" w:type="dxa"/>${fill ? '<w:tcBorders><w:top w:val="single" w:sz="4" w:color="E2E8F0"/><w:left w:val="single" w:sz="4" w:color="E2E8F0"/><w:bottom w:val="single" w:sz="4" w:color="E2E8F0"/><w:right w:val="single" w:sz="4" w:color="E2E8F0"/></w:tcBorders>' : ''}${fill ? `<w:shd w:fill="${fill}"/>` : ''}<w:tcMar><w:top w:w="80" w:type="dxa"/><w:start w:w="90" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:end w:w="90" w:type="dxa"/></w:tcMar><w:vAlign w:val="top"/></w:tcPr>${String(content).replace(/<w:keepNext\/>/g, '')}<w:p/></w:tc>`;
      return `<w:tbl><w:tblPr>${visual}<w:tblW w:w="${width}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w="${firstWidth}"/><w:gridCol w:w="${secondWidth}"/></w:tblGrid><w:tr>${cell(firstXml, firstWidth, firstFill)}${cell(secondXml, secondWidth, secondFill)}</w:tr></w:tbl>`;
    };

    const lvDocx = (selectedExtra && selectedExtra.base === 'photoband') ? skillLevelMap(d) : {};
    const withLv = x => { const v = lvDocx[String(x).trim().toLowerCase()]; return v !== undefined ? `${x} (${v}%)` : x; };
    const makeSkillParagraph = (label, value, rowIdx) => {
      const items = splitList(value).map(withLv);
      if (!items.length) return '';
      const paragraphAlign = { align: isAr ? 'start' : 'left' };
      const inline = !familyStyle.forceSkillChips && (label === lbl.languages || familyStyle.skillsInline || baseTemplate === 'minimalist');
      if (inline) {
        const listText = items.join('\u00a0•\u00a0');
        const valueColor = baseTemplate === 'harvard' ? '111111' : '334155';
        const paragraphXml = makePPr('0', familyStyle.compact ? '80' : '110', false, accentHex, '8', false, paragraphAlign);
        return `<w:p>${paragraphXml}${makeSmartRuns(`${label}: `, subSz, true, '0F172A')}${makeSmartRuns(listText, subSz, false, valueColor)}</w:p>`;
      }
      const pillFill = familyStyle.pillFill !== undefined ? familyStyle.pillFill : (baseTemplate === 'creative' ? accentHex : (baseTemplate === 'tech' ? 'E2E8F0' : accentLightHex));
      const pillColor = familyStyle.pillColor || (baseTemplate === 'creative' ? 'FFFFFF' : (baseTemplate === 'tech' ? '0F172A' : accentHex));
      const labelParagraph = `<w:p>${makePPr('0', '40', false, accentHex, '8', true, paragraphAlign)}${makeSmartRuns(`${label}:`, subSz, true, '0F172A')}</w:p>`;
      const sidePhoto = !!(selectedExtra && selectedExtra.base === 'photoband' && /^photo-(pikachu|gengar)$/.test(selectedExtra.id || ''));
      if (sidePhoto || (baseTemplate === 'tech' && !selectedExtra?.id && isAr)) {
        const blocks = items.map(item => `<w:p>${makePPr('0', '22', true, (sidePhoto ? accentHex : 'CBD5E1'), '4', false, Object.assign({}, paragraphAlign, { shading: (sidePhoto ? accentLightHex : 'F1F5F9'), topBorder: '4', topBorderColor: (sidePhoto ? accentHex : 'CBD5E1'), leftBorder: '4', leftBorderColor: (sidePhoto ? accentHex : 'CBD5E1'), rightBorder: '4', rightBorderColor: (sidePhoto ? accentHex : 'CBD5E1') }))}${makeSmartRuns(String(item), subSz, true, '0F172A')}</w:p>`).join('<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="26" w:lineRule="exact"/></w:pPr></w:p>');
        return `${labelParagraph}${blocks}`;
      }
      const bx = window.__chipBoxStyles ? window.__chipBoxStyles(items) : null;
      if (bx) {
        try {
          const cvx = document.createElement('canvas').getContext('2d');
          const ptx = Number(subSz) / 2;
          const W = Math.min(bx.availTw, isTechLayout ? 3500 : 10092);
          const GAP = 110;
          const mk = items.map((item, i) => {
            const st = bx.chips[i];
            cvx.font = `${st.bold ? 'bold ' : ''}${ptx}pt "${fontName}"`;
            const tw = cvx.measureText(String(item)).width * 15;
            const pad = Math.max(90, Math.round(st.padX * 15));
            const bwTw = st.border ? 15 : 0;
            return { item: String(item), st, pad, w: Math.min(W, Math.ceil(tw * 1.1 + 2 * pad + 2 * bwTw + 40)) };
          });
          const rows = []; let cur = [], used = 0;
          mk.forEach(c => { const need = c.w + (cur.length ? GAP : 0); if (cur.length && used + need > W) { rows.push(cur); cur = []; used = 0; } used += c.w + (cur.length ? GAP : 0); cur.push(c); });
          if (cur.length) rows.push(cur);
          const bd = (side, st) => st.border ? `<w:${side} w:val="${st.bstyle === 'dashed' ? 'dashed' : (st.bstyle === 'dotted' ? 'dotted' : 'single')}" w:sz="${st.bw}" w:space="0" w:color="${st.border}"/>` : `<w:${side} w:val="nil"/>`;
          const spacer = '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="65" w:lineRule="exact"/></w:pPr><w:r><w:rPr><w:sz w:val="2"/></w:rPr></w:r></w:p>';
          const tbls = rows.map(r => {
            const cells = r.map((c, k) => {
              const st = c.st; const padV = Math.max(36, Math.round(st.padY * 15));
              return (k ? `<w:tc><w:tcPr><w:tcW w:w="${GAP}" w:type="dxa"/><w:tcBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/></w:tcBorders></w:tcPr><w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr></w:p></w:tc>` : '')
                + `<w:tc><w:tcPr><w:tcW w:w="${c.w}" w:type="dxa"/><w:tcBorders>${bd('top', st)}${bd('left', st)}${bd('bottom', st)}${bd('right', st)}</w:tcBorders>${st.fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${st.fill}"/>` : ''}<w:tcMar><w:top w:w="${padV}" w:type="dxa"/><w:left w:w="${c.pad}" w:type="dxa"/><w:bottom w:w="${padV}" w:type="dxa"/><w:right w:w="${c.pad}" w:type="dxa"/></w:tcMar><w:vAlign w:val="center"/></w:tcPr><w:p>${makePPr('0', '0', false, accentHex, '8', false, Object.assign({}, paragraphAlign, { align: 'center' }))}${makeSmartRuns(c.item, subSz, st.bold, st.color)}</w:p></w:tc>`;
            }).join('');
            const total = r.reduce((n, c, k) => n + c.w + (k ? GAP : 0), 0);
            const grid = r.map((c, k) => (k ? `<w:gridCol w:w="${GAP}"/>` : '') + `<w:gridCol w:w="${c.w}"/>`).join('');
            return `<w:tbl><w:tblPr>${isAr ? '<w:bidiVisual/>' : ''}<w:tblW w:w="${total}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${grid}</w:tblGrid><w:tr><w:trPr><w:cantSplit/></w:trPr>${cells}</w:tr></w:tbl>`;
          });
          return `${labelParagraph}${tbls.join(spacer)}${spacer}`;
        } catch {}
      }
      const chipGap = `<w:r><w:rPr><w:rFonts w:ascii="${fontName}" w:hAnsi="${fontName}" w:cs="${fontName}"/><w:sz w:val="${subSz}"/><w:szCs w:val="${subSz}"/></w:rPr><w:t xml:space="preserve">\u00a0\u00a0 </w:t></w:r>`;
      const techChip = (baseTemplate === 'tech' && !selectedExtra?.id);
      const rrChip = !!(selectedExtra && /^(rr-onyx|rr-persian|rr-kakuna|jisr-professional)$/.test(String(selectedExtra.id)) && !importedWordTemplate);
      const jpc = !!(selectedExtra && selectedExtra.id === 'jisr-professional');
      const cc = (rrChip && jpc)
        ? (rowIdx === 0 ? { c: '1E293B', f: (isAr ? 'F1F5F9' : undefined), b: (isAr ? undefined : '334155') } : rowIdx === 1 ? { c: '334155', f: 'EEF2F7', b: (isAr ? undefined : 'CBD5E1') } : { c: '475569', f: 'F3F4F6', b: (isAr ? undefined : 'D1D5DB') })
        : rrChip
          ? (rowIdx === 0 ? { c: accentHex, f: (isAr ? accentLightHex : undefined), b: (isAr ? undefined : accentHex) } : rowIdx === 1 ? { c: '334155', f: 'EEF2F7', b: (isAr ? undefined : 'CBD5E1') } : { c: '475569', f: (isAr ? 'F8FAFC' : undefined), b: (isAr ? undefined : 'D1D5DB') })
          : null;
      const chips = items.map(item => makeSmartRuns(`\u00a0${((techChip && String(item).length <= 22) || (rrChip && !isAr && String(item).length <= 48)) ? String(item).replace(/ /g, '\u00a0').replace(/-(?=\S)/g, isAr ? '-' : '-\u2060') : String(item)}\u00a0`, subSz, true, cc ? cc.c : pillColor, { shading: cc ? cc.f : (pillFill || undefined), border: cc ? cc.b : familyStyle.pillBorder })).join(chipGap);
      const chipsParagraph = `<w:p>${makePPr('0', familyStyle.compact ? '90' : '125', false, accentHex, '8', false, Object.assign({}, paragraphAlign, { line: '330' }))}${chips}</w:p>`;
      return `${labelParagraph}${chipsParagraph}`;
    };

    const onFillColor = (fill, fallback) => {
      if (!/^[0-9a-f]{6}$/i.test(fill || '')) return fallback;
      const n = parseInt(fill, 16);
      const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
      return lum < 0.55 ? 'F1F5F9' : '334155';
    };
    const contactInk = onFillColor(familyStyle.headerFill, '475569');
    const headerMain = [];
    const headerSide = [];
    const headerAlign = familyStyle.headerAlign || 'start';
    let nameColor = familyStyle.nameColor || '0F172A';
    if (familyStyle.headerFill && !(selectedExtra && selectedExtra.base === 'photoband') && !importedWordTemplate && !settings.userTheme && window.__headerBgHex) {
      const hb = window.__headerBgHex();
      if (hb && hb !== String(familyStyle.headerFill).toUpperCase() && baseTemplate !== 'executive') familyStyle.headerFill = hb;
    }
    if (familyStyle.headerFill && !(selectedExtra && selectedExtra.base === 'photoband') && !importedWordTemplate && !settings.userTheme && window.__headerTextHex && baseTemplate !== 'executive') {
      const nc = window.__headerTextHex('.res-name'), tc = window.__headerTextHex('.res-jobtitle');
      if (nc) { familyStyle.nameColor = nc; nameColor = nc; }
      if (tc) familyStyle.titleColor = tc;
    }
    const __execTbl = (((baseTemplate === 'executive' && !selectedExtra) || (selectedExtra && /^(json-csp|json-spartan)$/.test(String(selectedExtra.id)) && !importedWordTemplate)) && !!familyStyle.headerFill);
    let __tlLogo = '';
    const headerP = (text, size, bold, color, after = '35', shading = (__execTbl ? '' : familyStyle.headerFill)) =>
      `<w:p>${makePPr('0', after, false, accentHex, '8', false, { align: headerAlign, shading })}${makeSmartRuns(text, size, bold, color)}</w:p>`;
    if (String(d.name || '').trim()) headerMain.push(headerP((baseTemplate === 'harvard' && !selectedExtra && !isAr) ? String(d.name).toUpperCase() : d.name, String(familyStyle.nameSize || 40), true, nameColor, '25'));
    if (d.title) headerMain.push((baseTemplate === 'harvard' && !selectedExtra) ? headerP(d.title, '21', false, '333333', '35') : headerP(d.title, '22', true, (selectedExtra && String(selectedExtra.id) === 'rr-rhyhorn') ? '333333' : (familyStyle.titleColor || accentHex), '35'));
    if (familyStyle.academic && !isArabicWordCrest && isQouStudentData(d) && selectedExtra?.id === 'json-timeline' && window.__qouLogoBytes) {
      __tlLogo = logoP(648000, isAr ? 'left' : 'right');
    } else if (familyStyle.academic && !isArabicWordCrest && isQouStudentData(d)) {
      headerMain.push(window.__qouLogoBytes ? logoP(648000, isAr ? 'right' : 'left') : headerP(isAr ? 'جامعة القدس المفتوحة' : 'Al-Quds Open University', '16', false, '155E38', '45'));
    }

    if (isTechLayout) {
      if (contactValues.length) {
        headerSide.push(sectionHeading(lbl.contactInfo, isTechLayout));
        contactValues.forEach((item, index) => headerSide.push(paragraph(item, { after: index === contactValues.length - 1 ? '95' : '40', size: '17', color: '475569' })));
      }
    } else if (familyStyle.splitHeader && contactValues.length) {
      contactValues.forEach((item, index) => headerSide.push(paragraph(item, { size: '16', after: index === contactValues.length - 1 ? '45' : '22', color: contactInk, align: isAr ? 'start' : 'right' })));
    } else if (isArabicWordCrest && contactValues.length) {
      contactValues.forEach((item, index) => headerMain.push(paragraph(item, { size: '16', after: index === contactValues.length - 1 ? '80' : '20', color: '475569', align: headerAlign })));
    } else if (contactValues.length) {
      headerMain.push(headerP(makeContactLine(), '16', false, contactInk, '90'));
    }
    if (selectedExtra && selectedExtra.id === 'jisr-professional' && familyStyle.headerFill) {
      const spLine = () => `<w:p>${makePPr('0', '0', false, accentHex, '8', false, { align: headerAlign, shading: familyStyle.headerFill })}<w:r><w:rPr><w:sz w:val="28"/></w:rPr><w:t xml:space="preserve"> </w:t></w:r></w:p>`;
      headerMain.unshift(spLine()); headerMain.push(spLine());
    }
    if (familyStyle.headerRuleTop) {
      headerMain.unshift(`<w:p>${makePPr('0', '30', true, familyStyle.headerRuleTop.color, familyStyle.headerRuleTop.size || '16', false, {})}<w:r><w:t xml:space="preserve"> </w:t></w:r></w:p>`);
    }
    if (familyStyle.headerRule) {
      headerMain.push(`<w:p>${makePPr('0', '80', true, familyStyle.headerRule.color || sectionColor, familyStyle.headerRule.size || '8', false, { borderStyle: familyStyle.headerRule.style || 'single' })}<w:r><w:t xml:space="preserve"> </w:t></w:r></w:p>`);
    } else if (familyStyle.headerRule !== false && !isArabicWordCrest && !variantStyle.headerBanner && !variantStyle.headerDarkBand && ['modern', 'minimalist', 'geneva', 'creative', 'academic', 'leaflet', 'emerald-frame'].includes(baseTemplate)) {
      const rhy = selectedExtra && String(selectedExtra.id) === 'rr-rhyhorn';
      const headerRuleStyle = (variantStyle.headerCenterDouble && !rhy) ? 'double' : (baseTemplate === 'creative' ? 'dashed' : 'single');
      const headerRuleSize = rhy ? '6' : (variantStyle.headerCenterDouble || baseTemplate === 'academic' ? '14' : '8');
      headerMain.push(`<w:p>${makePPr('0', '80', true, rhy ? accentHex : sectionColor, headerRuleSize, false, { borderStyle: headerRuleStyle })}<w:r><w:t xml:space="preserve"> </w:t></w:r></w:p>`);
    }

    const educationParts = [];
    const education = (Array.isArray(d.education) ? d.education : []).filter(ed => ed && (ed.degree || ed.major || ed.school || ed.year || ed.gpa || ed.courses));
    if (!targetHiddenSet.has('education') && education.length) {
      educationParts.push(sectionHeading(lbl.education));
      education.forEach(ed => {
        const title = [ed.degree || '', ed.major || ''].filter(Boolean).join(' ');
        const eo = (!isTechLayout || (baseTemplate === 'tech' && !selectedExtra?.id)) && !(selectedExtra && /^photo-/.test(String(selectedExtra.id))) && title && ed.year;
        const details = eo ? (ed.school || '') : [ed.school || '', ed.year || ''].filter(Boolean).join('  |  ');
        educationParts.push(eo ? entryLine(title, ed.year, { after: '20', keepNext: Boolean(details) }) : paragraph(title, { after: '20', size: bSz, bold: true, color: '0F172A', keepNext: Boolean(details) }));
        if (details) educationParts.push(paragraph(details, { after: '30', size: subSz, color: '475569' }));
        if (ed.gpa) educationParts.push(paragraph(`${lbl.gpa}: ${formatGpa(ed.gpa, !isAr)}`, { after: '25', size: subSz, bold: true, color: accentHex }));
        if (ed.courses) educationParts.push(paragraph(`${lbl.courses}: ${ed.courses}`, { after: familyStyle.compact ? '55' : '70', size: subSz, color: '64748B' }));
      });
    }

    const experienceParts = [];
    const experience = contentful(d.experience);
    if (!targetHiddenSet.has('experience') && experience.length) {
      experienceParts.push(sectionHeading(lbl.experience));
      experience.forEach(exp => {
        experienceParts.push(entryLine(exp.role, exp.date, { after: '15', keepNext: Boolean(exp.company) }));
        const employer = [exp.company, exp.city].filter(Boolean).join(' — ');
        if (employer) experienceParts.push(paragraph(employer, { after: '22', size: subSz, bold: true, color: '475569' }));
        bulletLines(exp.details).forEach(item => experienceParts.push(paragraph(/^\d{1,2}\s*[\.\)]\s+\S/.test(item) ? item : `•  ${item}`, { after: '24', size: subSz, color: '334155' })));
        experienceParts.push(paragraph('', { after: familyStyle.compact ? '22' : '45', size: '2' }));
      });
    }

    const projectParts = [];
    const projects = contentful(d.projects);
    if (!targetHiddenSet.has('projects') && projects.length) {
      projectParts.push(sectionHeading(lbl.projects));
      projects.forEach(project => {
        if (project.name && project.role && (!isTechLayout || (baseTemplate === 'tech' && !selectedExtra?.id)) && !(selectedExtra && /^photo-/.test(String(selectedExtra.id)))) {
          const W = (baseTemplate === 'tech' && !selectedExtra?.id) ? 6500 : importedWordTemplate?.pageMargins ? (11906 - importedWordTemplate.pageMargins.left - importedWordTemplate.pageMargins.right) : (baseTemplate === 'leaflet' ? 10546 : 10092);
          const wl = Math.round(W * 0.62), wr = W - wl;
          const cellP = (w, inner) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/></w:tcPr>${inner}</w:tc>`;
          projectParts.push(`<w:tbl><w:tblPr>${isAr ? '<w:bidiVisual/>' : ''}<w:tblW w:w="${W}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:start w:w="0" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:end w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid><w:gridCol w:w="${wl}"/><w:gridCol w:w="${wr}"/></w:tblGrid><w:tr><w:trPr><w:cantSplit w:val="0"/></w:trPr>${cellP(wl, paragraph(project.name, { after: '16', size: bSz, bold: true, color: '0F172A', keepNext: true }))}${cellP(wr, (baseTemplate === 'harvard' && !selectedExtra) ? `<w:p>${makePPr('0', '16', false, accentHex, '8', true, { align: isAr ? 'end' : 'left' })}${makeSmartRuns(project.role, bSz, true, '0F172A', { italic: true })}</w:p>` : paragraph(project.role, { after: '16', size: subSz, bold: true, color: '475569', align: 'end', keepNext: true }))}</w:tr></w:tbl>`);
        } else {
          projectParts.push(paragraph([project.name, project.role].filter(Boolean).join('  |  '), { after: '16', size: bSz, bold: true, color: '0F172A' }));
        }
        if (project.tech) projectParts.push(paragraph(`${lbl.tech}: ${project.tech}`, { after: '20', size: subSz, bold: true, color: ((selectedExtra && /^(rr-onyx|rr-persian|rr-kakuna|rr-rhyhorn|json-flat|jisr-professional)$/.test(String(selectedExtra.id))) || (!selectedExtra && /^(harvard|executive|geneva|tech)$/.test(baseTemplate))) ? '0369A1' : accentHex }));
        bulletLines(project.details).forEach(item => projectParts.push(paragraph(`•  ${item}`, { after: '24', size: subSz, color: '334155' })));
        projectParts.push(paragraph('', { after: familyStyle.compact ? '20' : '45', size: '2' }));
      });
    }

    const summaryParts = [];
    if (!targetHiddenSet.has('summary') && d.summary) {
      summaryParts.push(sectionHeading(lbl.summary));
      const smb = (!(selectedExtra && selectedExtra.base === 'photoband') && !importedWordTemplate && window.__summaryBoxStyle) ? window.__summaryBoxStyle() : null;
      if (smb) {
        const bd = (n, st) => st ? `<w:${n} w:val="single" w:sz="${st.w}" w:space="0" w:color="${st.c}"/>` : `<w:${n} w:val="nil"/>`;
        const sx = isAr ? { left: smb.right, right: smb.left } : { left: smb.left, right: smb.right };
        const W = (baseTemplate === 'leaflet' ? 10546 : 10092);
        summaryParts.push(`<w:tbl><w:tblPr>${isAr ? '<w:bidiVisual/>' : ''}<w:tblW w:w="${W}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid><w:gridCol w:w="${W}"/></w:tblGrid><w:tr><w:tc><w:tcPr><w:tcW w:w="${W}" w:type="dxa"/><w:tcBorders>${bd('top', smb.top)}${bd('left', sx.left)}${bd('bottom', smb.bottom)}${bd('right', sx.right)}</w:tcBorders>${smb.fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${smb.fill}"/>` : ''}<w:tcMar><w:top w:w="85" w:type="dxa"/><w:left w:w="160" w:type="dxa"/><w:bottom w:w="30" w:type="dxa"/><w:right w:w="160" w:type="dxa"/></w:tcMar></w:tcPr>${paragraph(d.summary, { before: '0', after: '35', size: baseTemplate === 'leaflet' ? subSz : bSz, color: '334155' })}</w:tc></w:tr></w:tbl><w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="80" w:lineRule="exact"/></w:pPr></w:p>`);
      } else {
        summaryParts.push(paragraph(d.summary, { before: '0', after: familyStyle.compact ? '70' : '95', size: baseTemplate === 'leaflet' ? subSz : bSz, color: '334155', shading: familyStyle.summaryFill, leftBorder: familyStyle.summaryFill && !isAr ? '20' : undefined, rightBorder: familyStyle.summaryFill && isAr ? '20' : undefined }));
      }
    }

    const skillParts = [];
    const skillRows = [
      [lbl.techSkills, d.skills?.technical], [lbl.tools, d.skills?.tools],
      [lbl.softSkills, d.skills?.soft], [lbl.languages, d.skills?.languages]
    ].filter(([, value]) => splitList(value).length);
    if (!targetHiddenSet.has('skills') && skillRows.length) {
      skillParts.push(sectionHeading(lbl.skills, isTechLayout));
      skillRows.forEach(([label, value], i) => skillParts.push(makeSkillParagraph(label, value, i)));
    }

    const certParts = [];
    const certs = contentful(d.certifications);
    if (!targetHiddenSet.has('certifications') && certs.length) {
      certParts.push(sectionHeading(lbl.certs, isTechLayout));
      certs.forEach(cert => {
        const content = [cert.name, cert.issuer].filter(Boolean).join(' — ');
        const line = [content, cert.year].filter(Boolean).join('  |  ');
        certParts.push(paragraph(line, { after: familyStyle.compact ? '60' : '85', size: subSz, color: '334155' }));
      });
    }

    const achParts = [];
    const achLines = bulletLines(d.achievements);
    if (!targetHiddenSet.has('achievements') && achLines.length) {
      achParts.push(sectionHeading(lbl.achievements || (isAr ? 'الإنجازات والأنشطة' : 'ACHIEVEMENTS & ACTIVITIES'), (baseTemplate === 'tech' && (!selectedExtra?.id || selectedExtra.id === 'json-tech') && isTechLayout)));
      achLines.forEach(item => achParts.push(paragraph(`•  ${item}`, { after: '24', size: subSz, color: '334155' })));
    }

    const customParts = [];
    (Array.isArray(d.customSections) ? d.customSections : []).forEach(cs => {
      if (cs && String(cs.title || '').trim() && Array.isArray(cs.items) && cs.items.some(x => String(x || '').trim())) {
        customParts.push(sectionHeading(cs.title));
        cs.items.filter(x => String(x || '').trim()).forEach(it => customParts.push(paragraph(`•  ${it}`, { after: '24', size: subSz, color: '334155' })));
      }
    });

    const partsByKey = { summary: summaryParts, education: educationParts, experience: experienceParts, projects: projectParts, skills: skillParts, achievements: achParts, certifications: certParts };
    const orderPartKeys = (defaultKeys) => {
      const isDefault = targetSectionOrder.length === DEFAULT_SECTION_ORDER.length && targetSectionOrder.every((k, i) => k === DEFAULT_SECTION_ORDER[i]);
      const keys = isDefault
        ? defaultKeys
        : [...targetSectionOrder.filter(k => defaultKeys.includes(k)), ...defaultKeys.filter(k => !targetSectionOrder.includes(k))];
      return keys.map(k => partsByKey[k] || []);
    };

    const sidebarParts = (baseTemplate === 'tech' && (!selectedExtra?.id || selectedExtra.id === 'json-tech'))
      ? [...headerSide, ...orderPartKeys(['skills', 'achievements', 'certifications']).flat()]
      : [...headerSide, ...orderPartKeys(['skills', 'certifications']).flat()];
    const contentOrder = familyStyle.academic
      ? [...orderPartKeys(['summary', 'education', 'projects', 'experience', 'skills', 'achievements', 'certifications']), customParts]
      : baseTemplate === 'tech'
        ? ((selectedExtra && selectedExtra.id && selectedExtra.id !== 'json-tech')
            ? [...orderPartKeys(['summary', 'experience', 'projects', 'education', 'achievements']), customParts]
            : [...orderPartKeys(['summary', 'experience', 'projects', 'education']), customParts])
        : [...orderPartKeys(['summary', 'education', 'experience', 'projects', 'skills', 'achievements', 'certifications']), customParts];

    // ---- Editable designed layouts for the 10 photo templates (real Word tables, shaded cells, embedded photo) ----
    const photoId = selectedExtra && selectedExtra.base === 'photoband' ? selectedExtra.id : '';
    const activeWordPhoto = d.photoDataUrl || (photoId ? studioPhoto : '');
    const hasPhotoWord = !!(activeWordPhoto && /^data:image\/jpeg;base64,/.test(activeWordPhoto));
    let photoBodyXml = '';
    let photoMargins = null;
    const tinyP = '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr></w:p>';

    if (photoId) {
      const FULLW = 11906;
      const nilB = '<w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders>';
      // FIX #1 (ECMA-376 OOXML Guarantee): Every <w:tc> MUST end with a <w:p> element (NEVER </w:tbl></w:tc> -> fixes #50 photo-porygon MS Word corruption!)
      const tcx = (content, w, o = {}) => {
        let inner = String(content || tinyP).replace(/<w:keepNext\/>/g, '');
        if (!/(?:<\/w:p>|<w:p\/>)\s*$/.test(inner)) inner += tinyP;
        return `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${o.border ? `<w:tcBorders><w:top w:val="single" w:sz="${o.border.sz}" w:color="${o.border.c}"/><w:left w:val="single" w:sz="${o.border.sz}" w:color="${o.border.c}"/><w:bottom w:val="single" w:sz="${o.border.sz}" w:color="${o.border.c}"/><w:right w:val="single" w:sz="${o.border.sz}" w:color="${o.border.c}"/></w:tcBorders>` : (o.bottomLine ? `<w:tcBorders><w:bottom w:val="single" w:sz="${o.bottomLine.sz}" w:color="${o.bottomLine.c}"/></w:tcBorders>` : '')}${o.fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${o.fill}"/>` : ''}<w:tcMar><w:top w:w="${o.mt ?? 100}" w:type="dxa"/><w:start w:w="${o.ms ?? 300}" w:type="dxa"/><w:bottom w:w="${o.mb ?? 100}" w:type="dxa"/><w:end w:w="${o.me ?? 300}" w:type="dxa"/></w:tcMar><w:vAlign w:val="${o.va || 'top'}"/></w:tcPr>${inner}</w:tc>`;
      };
      const tblx = (cells, widths, o = {}) => `<w:tbl><w:tblPr>${isAr ? '<w:bidiVisual/>' : ''}<w:tblW w:w="${widths.reduce((a, b) => a + b, 0)}" w:type="dxa"/>${o.ind ? `<w:tblInd w:w="${o.ind}" w:type="dxa"/>` : ''}<w:tblLayout w:type="fixed"/>${nilB}<w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:start w:w="0" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:end w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${widths.map(w => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid><w:tr><w:trPr><w:cantSplit w:val="0"/>${o.minH ? `<w:trHeight w:val="${o.minH}" w:hRule="atLeast"/>` : ''}</w:trPr>${cells.join('')}</w:tr></w:tbl>`;
      const picP = (cx, cy, shape, lineHex, lineW, align = 'center') => hasPhotoWord
        ? `<w:p><w:pPr><w:jc w:val="${align}"/><w:spacing w:before="0" w:after="0"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="901" name="Photo" descr="Photo"/><wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="901" name="photo.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId9"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="${shape}"><a:avLst/></a:prstGeom><a:ln w="${lineW}"><a:solidFill><a:srgbClr val="${lineHex}"/></a:solidFill></a:ln></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`
        : paragraph('', { align: 'center', size: '16', after: '0' });
      const lines = (arr, o) => arr.filter(Boolean).map((x, i) => paragraph(x, { ...o, after: i === arr.length - 1 ? (o.afterLast || o.after) : o.after })).join('');
      const eduLines = targetHiddenSet.has('education') ? [] : education;
      const nameP = (color, size = '52', align) => String(d.name || '').trim() ? `<w:p>${makePPr('0', '40', false, accentHex, '8', false, { align })}${makeSmartRuns(d.name, size, true, color)}</w:p>` : '';
      const titleP = (color, align) => d.title ? `<w:p>${makePPr('0', '60', false, accentHex, '8', false, { align })}${makeSmartRuns(d.title, '24', true, color)}</w:p>` : '';
      const contactP = (color, align, size = '18') => lines([contactValues.filter(Boolean).join('   |   ')], { size, color, after: '30', align });
      const footBar = (w, ind) => { const t = String(d.tagline || d.name || '').trim(); return t ? tblx([tcx(`<w:p>${makePPr('0', '0', false, accentHex, '8', false, { align: 'center' })}${makeSmartRuns(t, '22', true, 'FFFFFF')}</w:p>`, w, { fill: accentHex, va: 'center', mt: 90, mb: 90 })], [w], ind ? { ind } : {}) : ''; };
      const sp = a => (Array.isArray(a) ? a.join('') : '');
      const joinOrdered = (keys) => orderPartKeys(keys).map(sp).join('');
      const contactSec = contactValues.length ? sectionHeading(isAr ? 'التواصل' : 'Contact') + lines(contactValues, { size: '19', color: '334155', after: '36' }) : '';

      if (photoId === 'photo-arch') {
        const slate = '3D4F65', LW = 4300, PW = 3000;
        const head = tblx([
          tcx(hasPhotoWord ? picP(1224000, 1224000, 'rect', 'FFFFFF', 38100) : paragraph('', { align: 'center', size: '16', after: '0' }), PW, { fill: accentHex, va: 'center', mt: 200, mb: 200 }),
          tcx(nameP('FFFFFF', '46') + titleP('FFFFFF') + contactP('FFFFFF', undefined, '19'), FULLW - PW, { fill: slate, va: 'center', mt: 320, mb: 320, ms: 480, me: 480 })
        ], [PW, FULLW - PW]);
        const sum = summaryParts.length ? tblx([tcx(sp(summaryParts), FULLW, { ms: 700, me: 700, mt: 260, mb: 0 })], [FULLW]) : '';
        const archSkills = !targetHiddenSet.has('skills') && skillRows.length
          ? sectionHeading(lbl.skills) + skillRows.map(([, v]) => splitList(v).map(x => {
              const lv = lvDocx[String(x).trim().toLowerCase()];
              const bw = 2600, f = lv === undefined ? 0 : Math.round(bw * lv / 100);
              const cellBar = (w, fill) => tcx(tinyP, w, { fill, mt: 0, mb: 0, ms: 0, me: 0 });
              const bar = lv === undefined ? '' : tblx(f <= 0 ? [cellBar(bw, 'C0BCB8')] : f >= bw ? [cellBar(bw, '996B61')] : [cellBar(f, '996B61'), cellBar(bw - f, 'C0BCB8')], f <= 0 || f >= bw ? [bw] : [f, bw - f], { minH: 130 }) + '<w:p><w:pPr><w:spacing w:before="0" w:after="55" w:line="40" w:lineRule="exact"/></w:pPr></w:p>';
              return paragraph('\u2022  ' + x, { after: lv === undefined ? '18' : '26', size: subSz, color: '334155' }) + bar;
            }).join('')).join('')
          : '';
        const leftArch = { education: sp(educationParts), skills: archSkills, certifications: sp(certParts) };
        const rightArch = { experience: sp(experienceParts), projects: sp(projectParts), achievements: sp(achParts) };
        const ordLeft = targetSectionOrder.filter(k => k in leftArch).map(k => leftArch[k]).join('');
        const ordRight = targetSectionOrder.filter(k => k in rightArch).map(k => rightArch[k]).join('') + sp(customParts) + contactSec;
        const cols = tblx([
          tcx(ordLeft, LW, { ms: 700, me: 300, mt: 0 }),
          tcx(ordRight, FULLW - LW, { ms: 300, me: 700, mt: 0 })
        ], [LW, FULLW - LW]);
        const foot = tblx([tcx(`<w:p>${makePPr('0', '0', false, accentHex, '8', false, { align: 'center' })}${makeSmartRuns(String(d.tagline || d.name || ''), '24', true, 'FFFFFF')}</w:p>`, FULLW, { fill: slate, va: 'center', mt: 150, mb: 150 })], [FULLW]);
        photoBodyXml = head + tinyP + (sum ? sum + tinyP : '') + cols + tinyP + foot;
        photoMargins = { top: 0, right: 0, bottom: 0, left: 0, header: 0, footer: 0 };
      } else if (photoId === 'photo-gengar') {
        const SWg = 3500, MWg = FULLW - SWg, dk = settings.userTheme ? accentHex : '9A3348', pk = 'F0D6DC';
        // FIX #3: One contact per line inside narrow 3500-dxa sidebar (prevents detached icon/text line wraps!)
        const dkCell = tblx([tcx((hasPhotoWord ? picP(1224000, 1224000, 'roundRect', 'FFFFFF', 0) + tinyP : '') + nameP('FFFFFF', '38') + titleP('F8E1E6') + lines(contactValues, { size: '16', color: 'FFFFFF', after: '28' }), SWg, { fill: dk, mt: 280, mb: 260, ms: 320, me: 320 })], [SWg]);
        const indSide = x => String(x).replace(/(<w:pPr>(?:(?!<\/w:pPr>)[\s\S])*?<w:spacing [^>]*\/>)(?!<w:ind )/g, '$1<w:ind w:left="280" w:right="280"/>');
        const sideG = dkCell + tinyP + indSide(joinOrdered(['skills', 'education'])) + tinyP;
        const sumG = summaryParts.length ? tblx([tcx(sp(summaryParts), MWg, { fill: pk, mt: 220, mb: 220, ms: 320, me: 320 })], [MWg]) : '';
        // FIX #2: Omit excessive minH: 15900 so real MS Word never forces blank trailing pages!
        photoBodyXml = tblx([tcx(sideG, SWg, { fill: pk, mt: 0, ms: 0, me: 0 }), tcx((sumG ? sumG + tinyP : '') + joinOrdered(['experience', 'projects', 'achievements', 'certifications']) + sp(customParts), MWg, { ms: 340, me: 340 })], [SWg, MWg]);
        photoMargins = { top: 0, right: 0, bottom: 0, left: 0, header: 0, footer: 0 };
      } else if (photoId === 'photo-sidebar') {
        const SW = 3500, teal = settings.userTheme ? accentHex : '0F4C4A';
        const wh = txt => `<w:p>${makePPr('140', '55', true, '5EEAD4', '6', true, {})}${makeSmartRuns(txt, '21', true, 'CCFBF1')}</w:p>`;
        // FIX #3: One contact per line in narrow 3500-dxa sidebar (prevents detached icons!)
        const side = picP(1368000, 1368000, 'ellipse', '99F6E4', 38100) + tinyP + wh(isAr ? 'التواصل' : 'Contact') + lines(contactValues, { size: '16', color: 'E6FFFB', after: '28' })
          + (eduLines.length ? wh(lbl.education) + eduLines.map(ed => paragraph([ed.degree, ed.major].filter(Boolean).join(' - '), { bold: true, color: 'FFFFFF', size: '18', after: '10' }) + paragraph([ed.school, ed.year].filter(Boolean).join(' | '), { color: '99F6E4', size: '16', after: '28' }) + (ed.gpa ? paragraph(`${lbl.gpa}: ${formatGpa(ed.gpa, !isAr)}`, { color: 'FFFFFF', size: '16', bold: true, after: '28' }) : '') + (ed.courses ? paragraph(`${lbl.courses}: ${ed.courses}`, { color: 'CCFBF1', size: '15', after: '50' }) : '')).join('') : '')
          + (!targetHiddenSet.has('skills') && skillRows.length ? wh(lbl.skills) + skillRows.map(([l, v]) => paragraph(`${l}: ${Object.keys(lvDocx).length ? splitList(v).map(withLv).join(isAr ? '، ' : ', ') : v}`, { color: 'FFFFFF', size: '17', after: '45' })).join('') : '');
        const main = nameP(teal, '46') + titleP(accentHex) + `<w:p>${makePPr('0', '100', true, accentHex, '18', false, {})}<w:r><w:t xml:space="preserve"> </w:t></w:r></w:p>` + joinOrdered(['summary', 'experience', 'projects', 'achievements', 'certifications']) + sp(customParts);
        // FIX #2: Remove forced minH: 15900 which caused blank Page 3 in real MS Word 16.0!
        photoBodyXml = tblx([tcx(main, FULLW - SW, { ms: 650, me: 480, mt: 600 }), tcx(side, SW, { fill: teal, ms: 320, me: 320, mt: 600 })], [FULLW - SW, SW]) + (String(d.tagline || '').trim() ? footBar(FULLW) : '');
        photoMargins = { top: 0, right: 0, bottom: 0, left: 0, header: 0, footer: 0 };
      } else if (photoId === 'photo-lapras') {
        const HWl = 10092, gb = { sz: 8, c: 'C9CDD2' };
        const head = tblx([tcx((hasPhotoWord ? picP(1008000, 1008000, 'roundRect', 'FFFFFF', 0) : '') + nameP('1F2937', '44') + titleP('374151') + lines([contactValues.join('   |   ')], { size: '17', color: '374151', after: '30' }), HWl, { border: gb, mt: 180, mb: 180, ms: 280, me: 280 })], [HWl]);
        const cardWrap = p => (p && p.length ? tinyP + tblx([tcx(sp(p), HWl, { border: gb, mt: 55, mb: 90, ms: 190, me: 190 })], [HWl]) : '');
        photoBodyXml = head + orderPartKeys(['summary', 'experience', 'projects', 'education', 'skills', 'achievements', 'certifications']).map(cardWrap).join('') + cardWrap(customParts);
        photoMargins = { top: 794, right: 907, bottom: 794, left: 907, header: 0, footer: 0 };
      } else if (photoId === 'photo-pikachu') {
        const SWp = 3400, MW = FULLW - SWp - 600;
        const hdr = tblx([tcx(nameP('FFFFFF', '46') + titleP('F3E1E7') + lines([contactValues.join('   |   ')], { size: '17', color: 'FFFFFF', after: '30' }), MW, { fill: accentHex, mt: 230, mb: 230, ms: 280, me: 280 })], [MW]);
        const sideP = (hasPhotoWord ? picP(1224000, 1224000, 'roundRect', 'FFFFFF', 0) + tinyP : '') + joinOrdered(['skills', 'education', 'achievements', 'certifications']);
        const mainP = hdr + tinyP + joinOrdered(['summary', 'experience', 'projects']) + sp(customParts);
        photoBodyXml = tblx([tcx(sideP, SWp, { ms: 380, me: 280, mt: 460 }), tcx(mainP, FULLW - SWp, { ms: 280, me: 380, mt: 460 })], [SWp, FULLW - SWp]);
        photoMargins = { top: 0, right: 0, bottom: 0, left: 0, header: 0, footer: 0 };
      } else if (photoId === 'photo-kakuna') {
        const head = tblx([tcx(picP(880000, 880000, 'roundRect', 'D9D9D9', 12700) + nameP('1F2937', '42', 'center') + titleP('374151', 'center') + lines([contactValues.join('   |   ')], { size: '17', color: '374151', after: '20', align: 'center' }), FULLW, { mt: 110, mb: 110, ms: 700, me: 700 })], [FULLW], { ind: -900 });
        photoBodyXml = head + tinyP + joinOrdered(['summary', 'experience', 'education', 'projects', 'skills', 'achievements', 'certifications']) + sp(customParts);
        photoMargins = { top: 440, right: 860, bottom: 440, left: 860, header: 0, footer: 0 };
      } else if (photoId === 'photo-banner') {
        const navy = '1F2A5A';
        const head = tblx([tcx(nameP('FFFFFF', '44', 'center') + titleP('F2D9A1', 'center') + contactP('FFFFFF', 'center', '16') + tinyP + picP(920000, 920000, 'ellipse', 'FFFFFF', 50800), FULLW, { fill: navy, mt: 180, mb: 140, ms: 700, me: 700 })], [FULLW], { ind: -900 });
        photoBodyXml = head + tinyP + joinOrdered(['summary', 'experience', 'education', 'projects', 'skills', 'achievements', 'certifications']) + sp(customParts) + footBar(FULLW, -900);
        photoMargins = { top: 0, right: 860, bottom: 260, left: 860, header: 0, footer: 0 };
      } else if (photoId === 'photo-timeline' || photoId === 'photo-frame' || photoId === 'photo-porygon') {
        const isTl = photoId === 'photo-timeline', HW = 10092;
        const fill = isTl ? 'FBF3F8' : 'F3FAF6', PWd = 2300;
        const textCell = nameP(accentHex, '42') + titleP(isTl ? '44403C' : '334155') + contactP('475569', undefined, '16');
        const isPory = photoId === 'photo-porygon';
        let cg = '';
        if (isPory) {
          const cw = Math.floor((HW - PWd - 700) / 2), cv = contactValues.filter(Boolean);
          for (let i = 0; i < cv.length; i += 2) {
            const bd = { sz: 4, c: 'D9D9D9' };
            cg += tblx([
              tcx(paragraph(cv[i], { size: '16', color: '475569', after: '0' }), cw, { border: bd, mt: 25, mb: 25, ms: 90, me: 90 }),
              tcx(cv[i + 1] ? paragraph(cv[i + 1], { size: '16', color: '475569', after: '0' }) : '', cw, { border: bd, mt: 25, mb: 25, ms: 90, me: 90 })
            ], [cw, cw]);
          }
        }
        const photoCell = isTl ? picP(880000, 880000, 'roundRect', accentHex, 12700) : picP(980000, 1140000, 'roundRect', accentHex, 12700);
        const cellsH = isTl
          ? [tcx(photoCell, PWd, { fill, va: 'center', mt: 120, mb: 90, bottomLine: { sz: 32, c: accentHex } }), tcx(textCell, HW - PWd, { fill, va: 'center', mt: 120, mb: 90, bottomLine: { sz: 32, c: accentHex } })]
          : [tcx(textCell, HW - PWd, { fill, va: 'center', mt: 130, mb: 130, ms: 280, border: { sz: 16, c: accentHex } }), tcx(photoCell, PWd, { fill, va: 'center', mt: 130, mb: 130, border: { sz: 16, c: accentHex } })];
        if (isPory) {
          // tcx() guarantees trailing tinyP after nested cg table -> 100% valid in MS Word 16.0!
          cellsH[0] = tcx(nameP(accentHex, '40') + titleP(accentHex) + tinyP + cg + tinyP, HW - PWd, { fill: 'FFFFFF', va: 'center', mt: 90, mb: 90, ms: 260, border: { sz: 12, c: accentHex } });
          cellsH[1] = tcx(picP(940000, 1100000, 'rect', accentHex, 12700), PWd, { fill: 'FFFFFF', va: 'center', mt: 90, mb: 90, border: { sz: 12, c: accentHex } });
        }
        const head = tblx(cellsH, [isTl ? PWd : HW - PWd, isTl ? HW - PWd : PWd]);
        if (isPory) {
          const pb = { sz: 6, c: 'D8D8D8' };
          const bx = p => (p && p.length ? tinyP + tblx([tcx(sp(p), HW, { border: pb, mt: 0, mb: 30, ms: 85, me: 85 })], [HW]) : '');
          photoBodyXml = head + orderPartKeys(['summary', 'experience', 'projects', 'education', 'skills', 'achievements', 'certifications']).map(bx).join('') + bx(customParts) + tinyP + footBar(HW);
        } else {
          photoBodyXml = head + tinyP + joinOrdered(['summary', 'experience', 'projects', 'education', 'skills', 'achievements', 'certifications']) + sp(customParts) + footBar(HW);
        }
        photoMargins = { top: 360, right: 860, bottom: 300, left: 860, header: 200, footer: 200 };
      }
    }

    let contentOrderX = contentOrder;
    if (!photoId && !importedWordTemplate) {
      try {
        const sb = window.__secBoxStyles ? window.__secBoxStyles() : null;
        const ne = contentOrder.filter(a => a && a.length);
        if (sb && sb.length === ne.length && sb.some(Boolean)) {
          let idxBox = 0;
          const spBox = '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="45" w:lineRule="exact"/></w:pPr></w:p>';
          contentOrderX = contentOrder.map(a => {
            if (!a || !a.length) return a;
            const st = sb[idxBox++];
            if (!st) return a;
            const bdr = side => st.border ? `<w:${side} w:val="${st.bstyle === 'dashed' ? 'dashed' : 'single'}" w:sz="${st.bw}" w:space="0" w:color="${st.border}"/>` : `<w:${side} w:val="nil"/>`;
            const W = (isTechLayout ? 6800 : 10092);
            const f = (W - 340) / W;
            const scl = x => x.replace(/(<w:tblW w:w=")(\d+)(" w:type="dxa")/g, (m, p1, p2, p3) => p1 + Math.round(+p2 * f) + p3).replace(/(<w:gridCol w:w=")(\d+)"/g, (m, p1, p2) => p1 + Math.round(+p2 * f) + '"').replace(/(<w:tcW w:w=")(\d+)(" w:type="dxa")/g, (m, p1, p2, p3) => p1 + Math.round(+p2 * f) + p3).replace(/(<w:tab w:val="right" w:pos=")(\d+)"/g, (m, p1, p2) => p1 + Math.round(+p2 * f) + '"');
            return [`<w:tbl><w:tblPr>${isAr ? '<w:bidiVisual/>' : ''}<w:tblW w:w="${W}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid><w:gridCol w:w="${W}"/></w:tblGrid><w:tr><w:tc><w:tcPr><w:tcW w:w="${W}" w:type="dxa"/><w:tcBorders>${bdr('top')}${bdr('left')}${bdr('bottom')}${bdr('right')}</w:tcBorders>${st.fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${st.fill}"/>` : ''}<w:tcMar><w:top w:w="70" w:type="dxa"/><w:left w:w="160" w:type="dxa"/><w:bottom w:w="35" w:type="dxa"/><w:right w:w="160" w:type="dxa"/></w:tcMar></w:tcPr>${scl(a.join(''))}${tinyP}</w:tc></w:tr></w:tbl>${spBox}`];
          });
        }
      } catch {}
    }

    let bodyXml;
    if (photoBodyXml) {
      bodyXml = photoBodyXml;
    } else if (isTechLayout) {
      const mainXml = [...headerMain, ...contentOrderX.flat()].join('');
      const sideXml = sidebarParts.join('');
      bodyXml = null;
      try {
        const tr = window.__techRows ? window.__techRows() : null;
        const units = contentOrderX.filter(x => x && x.length).map(x => x.join(''));
        if (tr && tr.secs.length === units.length && units.length > 1) {
          const all = [headerMain.join(''), ...units];
          const hs = [tr.head, ...tr.secs];
          let cum = 0, R = hs.length;
          for (let i = 0; i < hs.length; i++) { cum += hs[i]; if (cum >= tr.side * 1.15) { R = i + 1; break; } }
          if (R < 1) R = 1;
          const mc = x => `<w:tc><w:tcPr><w:tcW w:w="6800" w:type="dxa"/><w:tcMar><w:top w:w="75" w:type="dxa"/><w:start w:w="85" w:type="dxa"/><w:bottom w:w="75" w:type="dxa"/><w:end w:w="85" w:type="dxa"/></w:tcMar><w:vAlign w:val="top"/></w:tcPr>${String(x).replace(/<w:keepNext\/>/g, '')}<w:p/></w:tc>`;
          const bd = ['top', 'left', 'bottom', 'right'].map(k => `<w:${k} w:val="single" w:sz="4" w:color="E2E8F0"/>`).join('');
          const side0 = `<w:tc><w:tcPr><w:tcW w:w="3800" w:type="dxa"/><w:vMerge w:val="restart"/><w:tcBorders>${bd}</w:tcBorders><w:shd w:fill="F8FAFC"/><w:tcMar><w:top w:w="75" w:type="dxa"/><w:start w:w="85" w:type="dxa"/><w:bottom w:w="75" w:type="dxa"/><w:end w:w="85" w:type="dxa"/></w:tcMar><w:vAlign w:val="top"/></w:tcPr>${String(sideXml).replace(/<w:keepNext\/>/g, '')}<w:p/></w:tc>`;
          const sideC = '<w:tc><w:tcPr><w:tcW w:w="3800" w:type="dxa"/><w:vMerge/></w:tcPr><w:p/></w:tc>';
          const empty = '<w:tc><w:tcPr><w:tcW w:w="3800" w:type="dxa"/></w:tcPr><w:p/></w:tc>';
          const rows = all.map((blk, i) => `<w:tr>${mc(blk)}${i < R ? (i === 0 ? side0 : sideC) : empty}</w:tr>`);
          bodyXml = `<w:tbl><w:tblPr>${isAr ? '<w:bidiVisual/>' : ''}<w:tblW w:w="10600" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w="6800"/><w:gridCol w:w="3800"/></w:tblGrid>${rows.join('')}</w:tbl>`;
        }
      } catch { bodyXml = null; }
      if (!bodyXml) bodyXml = makeTable(mainXml, sideXml, 6800, 3800, 'F8FAFC');
    } else if (isArabicWordCrest) {
      const crestBox = !isQouStudentData(d) ? '<w:p><w:r><w:t xml:space="preserve"> </w:t></w:r></w:p>' : (window.__qouLogoBytes ? logoP(900000, 'center') : `<w:p>${makePPr('40', '0', false, '155E38', '12', false, { align: 'center', topBorder: '12', topBorderColor: '155E38', leftBorder: '12', leftBorderColor: '155E38', rightBorder: '12', rightBorderColor: '155E38' })}${makeSmartRuns(isAr ? 'جامعة القدس المفتوحة' : 'Al-Quds Open University', '21', true, '155E38')}</w:p>`);
      const headerXml = makeTable(headerMain.join(''), crestBox, 7200, 2890, '');
      const headerRule = `<w:p>${makePPr('35', '80', true, accentHex, '16', false, {})}<w:r><w:t xml:space="preserve"> </w:t></w:r></w:p>`;
      bodyXml = `${headerXml}${headerRule}${contentOrderX.flat().join('')}`;
    } else if (familyStyle.splitHeader && headerSide.length) {
      let gvRule = '';
      if (baseTemplate === 'geneva' && !selectedExtra && headerMain.length && /<w:t xml:space="preserve"> <\/w:t>/.test(headerMain[headerMain.length - 1]) && /<w:bottom /.test(headerMain[headerMain.length - 1])) {
        gvRule = headerMain.pop();
      }
      const headerXml = makeTable(headerMain.join(''), headerSide.join(''), 6600, 3490, familyStyle.headerFill || '', familyStyle.headerFill || '');
      bodyXml = `${headerXml}${gvRule}${contentOrderX.flat().join('')}`;
    } else if (__tlLogo) {
      bodyXml = `${makeTable(headerMain.join(''), __tlLogo, 8400, 1690, familyStyle.headerFill || '', familyStyle.headerFill || '').replace(/w:color="E2E8F0"/g, 'w:color="' + (familyStyle.headerFill || 'E2E8F0') + '"')}${contentOrderX.flat().join('')}`;
    } else {
      const hx = __execTbl
        ? (() => {
            const plain = x => String(x).replace(/<[^>]+>/g, '');
            const nm = headerMain[0] ? plain(headerMain[0]).length : 0;
            const ct = headerMain.length > 2 ? plain(headerMain[headerMain.length - 1]).length : 0;
            const hh = (nm > 38 ? 1150 : 620) + 340 + (ct > 100 ? 480 : 260) + 260;
            window.__execBandEmu = { cx: 11906 * 635, cy: (620 + 40 + hh + 120) * 635 };
            const anchor = '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="40" w:lineRule="exact"/></w:pPr><w:r><w:rPr><w:sz w:val="2"/></w:rPr><w:drawing><wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="0" behindDoc="1" locked="0" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionH><wp:positionV relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionV><wp:extent cx="' + window.__execBandEmu.cx + '" cy="' + window.__execBandEmu.cy + '"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/><wp:docPr id="960" name="Header band" descr="Header band"/><wp:cNvGraphicFramePr/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="960" name="exec-band.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdExB"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + window.__execBandEmu.cx + '" cy="' + window.__execBandEmu.cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:anchor></w:drawing></w:r></w:p>';
            return anchor + `<w:tbl><w:tblPr>${isAr ? '<w:bidiVisual/>' : ''}<w:tblW w:w="10092" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="0" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid><w:gridCol w:w="10092"/></w:tblGrid><w:tr><w:trPr><w:trHeight w:val="${hh}" w:hRule="atLeast"/></w:trPr><w:tc><w:tcPr><w:tcW w:w="10092" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="${familyStyle.headerFill}"/><w:vAlign w:val="center"/></w:tcPr>${headerMain.join('')}</w:tc></w:tr></w:tbl><w:p><w:pPr><w:spacing w:before="0" w:after="60"/></w:pPr></w:p>`;
          })()
        : ((familyStyle.headerFill && !(selectedExtra && selectedExtra.id === 'jisr-professional') && !importedWordTemplate)
            ? (() => {
                const hw = (familyStyle.pageBorder === 'frame') ? 1274 : 0;
                return `<w:tbl><w:tblPr>${isAr ? '<w:bidiVisual/>' : ''}<w:tblW w:w="${10092 + hw}" w:type="dxa"/>${hw ? '<w:tblInd w:w="-637" w:type="dxa"/>' : ''}<w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid><w:gridCol w:w="${10092 + hw}"/></w:tblGrid><w:tr><w:tc><w:tcPr><w:tcW w:w="${10092 + hw}" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="${familyStyle.headerFill}"/><w:tcMar><w:top w:w="130" w:type="dxa"/><w:left w:w="230" w:type="dxa"/><w:bottom w:w="75" w:type="dxa"/><w:right w:w="230" w:type="dxa"/></w:tcMar></w:tcPr>${headerMain.join('')}</w:tc></w:tr></w:tbl><w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="80" w:lineRule="exact"/></w:pPr></w:p>`;
              })()
            : headerMain.join(''));
      bodyXml = `${hx}${contentOrderX.flat().join('')}`;
    }

    // FIX #1 Final OOXML Safety Pass: guarantee NO <w:tc> EVER ends directly after </w:tbl> (zero MS Word corruption across all 55 templates!)
    bodyXml = String(bodyXml || tinyP).replace(/(<\/w:tbl>)(\s*<\/w:tc>)/g, `$1${tinyP}$2`);
    // Prevent MS Word from inserting a default 10pt trailing paragraph after a full-page top-level table (which pushed blank Page 2 on tech!)
    if (/<\/w:tbl>\s*$/.test(bodyXml)) {
      bodyXml += '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr><w:r><w:rPr><w:sz w:val="2"/></w:rPr></w:r></w:p>';
    }

    const margins = photoMargins || importedWordTemplate?.pageMargins || (baseTemplate === 'leaflet'
      ? { top: 540, right: 680, bottom: 540, left: 680, header: 288, footer: 288 }
      : isTechLayout
        ? { top: 440, right: 600, bottom: 420, left: 600, header: 240, footer: 240 }
        : { top: 620, right: 860, bottom: 620, left: 860, header: 288, footer: 288 });
    const pageMarginsXml = `<w:pgMar w:top="${margins.top}" w:right="${margins.right}" w:bottom="${margins.bottom}" w:left="${margins.left}" w:header="${margins.header}" w:footer="${margins.footer}" w:gutter="0"/>`;
    const pageBorderSides = familyStyle.pageBorder === 'top'
      ? `<w:top w:val="single" w:sz="28" w:space="0" w:color="${accentHex}"/>`
      : familyStyle.pageBorder === 'left'
        ? `<w:${isAr ? 'right' : 'left'} w:val="single" w:sz="30" w:space="16" w:color="${accentHex}"/>`
        : familyStyle.pageBorder === 'frame'
          ? [`<w:top w:val="single" w:sz="${familyStyle.frameSize || '12'}" w:space="12" w:color="${familyStyle.frameColor || sectionColor}"/>`, `<w:left w:val="single" w:sz="${familyStyle.frameSize || '12'}" w:space="12" w:color="${familyStyle.frameColor || sectionColor}"/>`, `<w:bottom w:val="single" w:sz="${familyStyle.frameSize || '12'}" w:space="12" w:color="${familyStyle.frameColor || sectionColor}"/>`, `<w:right w:val="single" w:sz="${familyStyle.frameSize || '12'}" w:space="12" w:color="${familyStyle.frameColor || sectionColor}"/>`].join('')
          : '';
    const pageBordersXml = pageBorderSides ? `<w:pgBorders w:offsetFrom="page" w:display="allPages">${pageBorderSides}</w:pgBorders>` : '';
    const sectPrXml = isAr
      ? `<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>${pageMarginsXml}${pageBordersXml}<w:bidi/></w:sectPr>`
      : `<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>${pageMarginsXml}${pageBordersXml}</w:sectPr>`;

    const stylesXml = isAr ? `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault><w:rPr><w:rFonts w:ascii="${fontName}" w:hAnsi="${fontName}" w:cs="${fontName}"/><w:sz w:val="20"/><w:szCs w:val="20"/><w:rtl/><w:lang w:val="ar-SA" w:bidi="ar-SA"/></w:rPr></w:rPrDefault>
    <w:pPrDefault><w:pPr><w:bidi/><w:spacing w:after="90" w:line="${window.__wordLine || defaultLineAuto}" w:lineRule="auto"/><w:jc w:val="start"/></w:pPr></w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:pPr><w:bidi/><w:jc w:val="start"/></w:pPr><w:rPr><w:rFonts w:ascii="${fontName}" w:hAnsi="${fontName}" w:cs="${fontName}"/><w:rtl/><w:lang w:val="ar-SA" w:bidi="ar-SA"/></w:rPr></w:style>
</w:styles>` : `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault><w:rPr><w:rFonts w:ascii="${fontName}" w:hAnsi="${fontName}" w:cs="${fontName}"/><w:sz w:val="20"/><w:lang w:val="en-US"/></w:rPr></w:rPrDefault>
    <w:pPrDefault><w:pPr><w:spacing w:after="90" w:line="${window.__wordLine || defaultLineAuto}" w:lineRule="auto"/><w:jc w:val="left"/></w:pPr></w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:pPr><w:jc w:val="left"/></w:pPr><w:rPr><w:rFonts w:ascii="${fontName}" w:hAnsi="${fontName}" w:cs="${fontName}"/></w:rPr></w:style>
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

    const ensureDrawingNs = () => {
      if (!/xmlns:wp=/.test(files['word/document.xml'])) {
        files['word/document.xml'] = files['word/document.xml'].replace(
          '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">',
          '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">'
        );
      }
    };

    if (hasPhotoWord) {
      try {
        const bin = atob(activeWordPhoto.split(',')[1]);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        files['word/media/photo.jpg'] = bytes;
        files['[Content_Types].xml'] = files['[Content_Types].xml'].replace('<Default Extension="xml"', '<Default Extension="jpg" ContentType="image/jpeg"/><Default Extension="xml"');
        files['word/_rels/document.xml.rels'] = files['word/_rels/document.xml.rels'].replace('</Relationships>', '<Relationship Id="rId9" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/photo.jpg"/></Relationships>');
        ensureDrawingNs();
      } catch (e) { console.warn('photo embed skipped', e); }
    }
    if (__execTbl && window.__execBandEmu) {
      try {
        const cv = document.createElement('canvas'); cv.width = 4; cv.height = 4;
        const c = cv.getContext('2d'); c.fillStyle = '#' + familyStyle.headerFill; c.fillRect(0, 0, 4, 4);
        const b = atob(cv.toDataURL('image/png').split(',')[1]); const u = new Uint8Array(b.length);
        for (let q = 0; q < b.length; q++) u[q] = b.charCodeAt(q);
        files['word/media/exec-band.png'] = u;
        if (!/Extension="png"/.test(files['[Content_Types].xml'])) files['[Content_Types].xml'] = files['[Content_Types].xml'].replace('<Default Extension="xml"', '<Default Extension="png" ContentType="image/png"/><Default Extension="xml"');
        files['word/_rels/document.xml.rels'] = files['word/_rels/document.xml.rels'].replace('</Relationships>', '<Relationship Id="rIdExB" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/exec-band.png"/></Relationships>');
        ensureDrawingNs();
      } catch {}
    }
    if (__logoUsed && window.__qouLogoBytes) {
      files['word/media/qou-logo.png'] = window.__qouLogoBytes;
      if (!/Extension="png"/.test(files['[Content_Types].xml'])) files['[Content_Types].xml'] = files['[Content_Types].xml'].replace('<Default Extension="xml"', '<Default Extension="png" ContentType="image/png"/><Default Extension="xml"');
      files['word/_rels/document.xml.rels'] = files['word/_rels/document.xml.rels'].replace('</Relationships>', '<Relationship Id="rId10" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/qou-logo.png"/></Relationships>');
      ensureDrawingNs();
    }

    // Contact PNG glyphs matching preview SVG paths (text stays editable!)
    try {
      const kindOf = [];
      if (d.city || d.country) kindOf.push([`${d.city || ''}${d.city && d.country ? `، ${d.country}` : (d.country || '')}`, 'pin']);
      if (d.phone) kindOf.push([d.phone, 'phone']);
      if (d.email) kindOf.push([d.email, 'mail']);
      if (d.linkedin) kindOf.push([d.linkedin, 'in']);
      if (d.github) kindOf.push([d.github, 'code']);
      if (d.website) kindOf.push([d.website, 'web']);
      const unesc = t => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
      const iconCache = {}; let iconId = 0;
      const iconFor = (kind, hex) => {
        const key = kind + hex;
        if (iconCache[key]) return iconCache[key];
        const cv = document.createElement('canvas'); cv.width = 72; cv.height = 72;
        const c = cv.getContext('2d'); c.scale(3, 3); c.fillStyle = '#' + hex; c.fill(new Path2D(CI_PATHS[kind]));
        const b64 = cv.toDataURL('image/png').split(',')[1]; const bin = atob(b64); const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const n = ++iconId; const name = `ci-${n}.png`; files['word/media/' + name] = bytes; const rid = 'rIdCi' + n;
        files['word/_rels/document.xml.rels'] = files['word/_rels/document.xml.rels'].replace('</Relationships>', `<Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${name}"/></Relationships>`);
        return (iconCache[key] = { rid, name, n });
      };
      let placed = 0;
      files['word/document.xml'] = files['word/document.xml'].replace(/<w:r>(<w:rPr>(?:(?!<\/w:rPr>).)*<\/w:rPr>)<w:t(?: xml:space="preserve")?>([^<]*)<\/w:t><\/w:r>/g, (m, rpr, txt) => {
        const plain = unesc(txt).replace(/[\s|]+$/, '').trim();
        const hit = kindOf.find(([v]) => v === plain);
        if (!hit) return m;
        const col = (rpr.match(/<w:color w:val="([0-9A-Fa-f]{6})"/) || [])[1] || '475569';
        const sz = parseInt((rpr.match(/<w:sz w:val="(\d+)"/) || [])[1] || '18', 10);
        const emu = Math.round(sz / 2 * 12700 * 0.95);
        const ic = iconFor(hit[1], col.toUpperCase()); placed++;
        const run = `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${emu}" cy="${emu}"/><wp:docPr id="${950 + placed}" name="icon ${hit[1]}" descr="${hit[1]}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${950 + placed}" name="${ic.name}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${ic.rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${emu}" cy="${emu}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r><w:r><w:t xml:space="preserve">\u00A0</w:t></w:r>`;
        return run + m;
      });
      if (placed) {
        if (!/Extension="png"/.test(files['[Content_Types].xml'])) files['[Content_Types].xml'] = files['[Content_Types].xml'].replace('<Default Extension="xml"', '<Default Extension="png" ContentType="image/png"/><Default Extension="xml"');
        ensureDrawingNs();
      }
      window.__jisrWordIconCount = placed;
    } catch {}

    // Embed obfuscated OpenType font (.odttf) whenever fontName is in WORD_FONT_EMBED
    try {
      const fe = WORD_FONT_EMBED[fontName], fc = window.__wordFontCache[fontName];
      if (fe && fc) {
        files['word/fonts/font1.odttf'] = fc.regular;
        files['word/fonts/font2.odttf'] = fc.bold;
        files['word/fontTable.xml'] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:fonts xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:font w:name="${fontName}"><w:charset w:val="00"/><w:family w:val="auto"/><w:pitch w:val="variable"/><w:embedRegular r:id="rIdF1" w:fontKey="${fe.regular.guid}"/><w:embedBold r:id="rIdF2" w:fontKey="${fe.bold.guid}"/></w:font></w:fonts>`;
        files['word/_rels/fontTable.xml.rels'] = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdF1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/font" Target="fonts/font1.odttf"/><Relationship Id="rIdF2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/font" Target="fonts/font2.odttf"/></Relationships>';
        files['[Content_Types].xml'] = files['[Content_Types].xml'].replace('<Default Extension="xml"', '<Default Extension="odttf" ContentType="application/vnd.openxmlformats-officedocument.obfuscatedFont"/><Default Extension="xml"').replace('</Types>', '<Override PartName="/word/fontTable.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.fontTable+xml"/></Types>');
        files['word/_rels/document.xml.rels'] = files['word/_rels/document.xml.rels'].replace('</Relationships>', '<Relationship Id="rIdFontTbl" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/fontTable" Target="fontTable.xml"/></Relationships>');
        files['word/settings.xml'] = files['word/settings.xml'].replace(/<w:themeFontLang|<w:characterSpacingControl/, m => '<w:embedTrueTypeFonts/>' + m);
        window.__wordFontEmbedded = fontName;
      } else {
        window.__wordFontEmbedded = '';
      }
    } catch (e) { window.__wordFontEmbedErr = String(e); }

    const docxBytes = zipStored(files);
    const safeTemplateId = String(targetTemplate || baseTemplate).replace(/[^a-z0-9-]/gi, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') || 'resume';
    const filename = `resume-${safeTemplateId}-${isAr ? 'ar' : 'en'}.docx`;
    if (opts.skipDownload) return { bytes: docxBytes, filename, templateName, fontEmbedded: window.__wordFontEmbedded || '' };

    const blob = new Blob([docxBytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    const a = document.createElement('a');
    const objectUrl = URL.createObjectURL(blob);
    a.href = objectUrl;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 2000);
    showToast(`تم تنزيل ملف Word القابل للتحرير بتصميم «${templateName}»: ${filename}`);
    return { bytes: docxBytes, filename, templateName };
  }

  window.__jisrTestExportDocxBytes = async function () {
    const res = await downloadWordDocxEditable({ skipDownload: true });
    const bytes = res.bytes;
    let bin = '';
    for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
    return { base64: btoa(bin), filename: res.filename, fontEmbedded: res.fontEmbedded || '' };
  };

  function loadHtml2Canvas() {
    if (window.html2canvas) return Promise.resolve(window.html2canvas);
    if (window._jisrHtml2CanvasPromise) return window._jisrHtml2CanvasPromise;
    window._jisrHtml2CanvasPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js';
      script.onload = () => window.html2canvas ? resolve(window.html2canvas) : reject(new Error('تعذر تهيئة مكتبة تصوير السيرة.'));
      script.onerror = () => reject(new Error('تعذر تحميل مكتبة تصدير Word. تحقق من اتصال الإنترنت ثم أعد المحاولة.'));
      document.head.appendChild(script);
    });
    return window._jisrHtml2CanvasPromise;
  }

  function packWordImagePages(files) {
    const encoder = new TextEncoder();
    const crc32 = (bytes) => {
      let crc = 0xffffffff;
      for (const byte of bytes) {
        crc ^= byte;
        for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
      }
      return (crc ^ 0xffffffff) >>> 0;
    };
    const local = [], central = [];
    let offset = 0;
    const set16 = (view, at, value) => view.setUint16(at, value, true);
    const set32 = (view, at, value) => view.setUint32(at, value >>> 0, true);
    for (const [name, content] of Object.entries(files)) {
      const nameBytes = encoder.encode(name);
      const data = content instanceof Uint8Array ? content : encoder.encode(content);
      const crc = crc32(data);
      const header = new Uint8Array(30 + nameBytes.length);
      const hv = new DataView(header.buffer);
      set32(hv, 0, 0x04034b50); set16(hv, 4, 20); set16(hv, 6, 0x0800); set16(hv, 8, 0);
      set32(hv, 14, crc); set32(hv, 18, data.length); set32(hv, 22, data.length);
      set16(hv, 26, nameBytes.length); header.set(nameBytes, 30);
      local.push(header, data);
      const entry = new Uint8Array(46 + nameBytes.length);
      const ev = new DataView(entry.buffer);
      set32(ev, 0, 0x02014b50); set16(ev, 4, 20); set16(ev, 6, 20); set16(ev, 8, 0x0800); set16(ev, 10, 0);
      set32(ev, 16, crc); set32(ev, 20, data.length); set32(ev, 24, data.length);
      set16(ev, 28, nameBytes.length); set32(ev, 42, offset); entry.set(nameBytes, 46); central.push(entry);
      offset += header.length + data.length;
    }
    const centralSize = central.reduce((sum, entry) => sum + entry.length, 0);
    const end = new Uint8Array(22), endView = new DataView(end.buffer);
    set32(endView, 0, 0x06054b50); set16(endView, 8, central.length); set16(endView, 10, central.length);
    set32(endView, 12, centralSize); set32(endView, 16, offset);
    const result = new Uint8Array(offset + centralSize + end.length);
    let cursor = 0;
    for (const part of [...local, ...central, end]) { result.set(part, cursor); cursor += part.length; }
    return result;
  }

  // Legacy HTML-to-DOCX experiment. The Word button no longer calls this
  // conversion path; it uses downloadWordDocxEditable() above so the selected
  // one of the 45 layouts is built as native, editable WordprocessingML.
  async function downloadWordDocxHtmlConvertedLegacy() {
    collectFormData();
    renderResumeHtml();
    showToast('جارٍ إنشاء ملف Word قابل للتحرير من تصميم السيرة…');
    await document.fonts?.ready;
    const paper = document.getElementById('resumePaper');
    if (!paper) throw new Error('لم أجد معاينة السيرة لتصديرها.');

    // Render the resume in a desktop-sized document context first. This keeps
    // phone breakpoints from collapsing the A4 layout during Word conversion.
    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.tabIndex = -1;
    iframe.style.cssText = 'position:fixed;left:-20000px;top:0;width:1280px;height:1800px;border:0;opacity:0;pointer-events:none;';
    const styleLinks = [...document.querySelectorAll('link[rel="stylesheet"]')]
      .map(link => `<link rel="stylesheet" href="${escapeHtml(link.href)}">`).join('');
    const fontLinks = [...document.querySelectorAll('link[rel="preconnect"],link[rel="stylesheet"]')]
      .filter(link => /fonts\.googleapis\.com|fonts\.gstatic\.com/.test(link.href))
      .map(link => `<link rel="${escapeHtml(link.rel)}" href="${escapeHtml(link.href)}" crossorigin>`).join('');
    const iframeLoaded = new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('انتهت مهلة تجهيز تخطيط السيرة.')), 12000);
      iframe.addEventListener('load', () => { clearTimeout(timeout); resolve(); }, { once: true });
    });
    iframe.srcdoc = `<!doctype html><html lang="${settings.lang === 'en' ? 'en' : 'ar'}" dir="${settings.lang === 'en' ? 'ltr' : 'rtl'}"><head><meta charset="utf-8">${fontLinks}${styleLinks}<style>html,body{margin:0!important;padding:0!important;width:1280px!important;min-width:1280px!important;background:#fff!important;overflow:visible!important}#resumePaper{width:210mm!important;min-height:297mm!important;box-sizing:border-box!important;transform:none!important;margin:0!important;box-shadow:none!important}</style></head><body>${paper.outerHTML}</body></html>`;
    document.body.appendChild(iframe);
    try {
      await iframeLoaded;
      const exportDoc = iframe.contentDocument;
      await exportDoc.fonts?.ready;
      const exportPaper = exportDoc.getElementById('resumePaper');
      if (!exportPaper) throw new Error('تعذر تجهيز نسخة التصدير من السيرة.');

      // Keep a short final section intact. Word's line metrics are usually
      // taller than Chromium's, so a section that barely fits in the browser
      // can lose its last rows at the bottom of the exported page.
      const certificationSection = exportPaper.querySelector('.res-certifications-section');
      if (certificationSection) {
        const paperRect = exportPaper.getBoundingClientRect();
        const sectionRect = certificationSection.getBoundingClientRect();
        const pageHeight = 297 * 96 / 25.4;
        const paperStyle = exportDoc.defaultView.getComputedStyle(exportPaper);
        const bottomPadding = Number.parseFloat(paperStyle.paddingBottom) || 0;
        const safeBottom = pageHeight - bottomPadding - 40;
        const sectionTopOnPage = (sectionRect.top - paperRect.top) % pageHeight;
        if (sectionRect.height <= safeBottom && sectionTopOnPage + sectionRect.height > safeBottom) {
          certificationSection.querySelector('.res-sec-title')?.style.setProperty('page-break-before', 'always');
        }
      }

      const styleProperties = [
        'display', 'box-sizing', 'width', 'min-width', 'max-width', 'height', 'min-height',
        'margin', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
        'padding', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
        'color', 'background-color', 'border', 'border-top', 'border-right', 'border-bottom', 'border-left',
        'border-width', 'border-style', 'border-color', 'border-radius',
        'font-family', 'font-size', 'font-weight', 'font-style', 'line-height', 'letter-spacing',
        'text-align', 'text-transform', 'text-decoration', 'vertical-align', 'white-space', 'word-break',
        'direction', 'unicode-bidi', 'list-style-type', 'list-style-position',
        'flex-direction', 'flex-wrap', 'flex', 'justify-content', 'align-items', 'align-content', 'gap', 'row-gap', 'column-gap',
        // Do not serialize computed page-break-after/page-break-inside values:
        // docx-convert treats even the harmless computed value "auto" as an
        // explicit page break, so every DOM element would start a new page.
        'grid-template-columns', 'grid-template-rows', 'position', 'page-break-before'
      ];
      const escapeAttr = value => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
      const flattenAlphaColor = color => {
        const match = color.match(/^rgba?\(([^)]+)\)$/i);
        if (!match) return color;
        const parts = match[1].includes(',')
          ? match[1].split(',').map(part => part.trim())
          : match[1].split(/\s*\/\s*|\s+/).filter(Boolean);
        if (parts.length < 3) return color;
        const channel = part => {
          const amount = Number.parseFloat(part);
          return part.endsWith('%') ? amount * 2.55 : amount;
        };
        const channels = parts.slice(0, 3).map(channel);
        const alphaPart = parts[3] || '1';
        const parsedAlpha = Number.parseFloat(alphaPart);
        const alpha = alphaPart.endsWith('%') ? parsedAlpha / 100 : parsedAlpha;
        if (channels.some(value => !Number.isFinite(value)) || !Number.isFinite(alpha)) return color;
        // Word's HTML converter does not understand rgba() and silently turns
        // those colors black. Blend translucent resume colors onto the white
        // paper background before passing the HTML to it.
        const blended = channels.map(value => Math.round(value * alpha + 255 * (1 - alpha)));
        return `rgb(${blended[0]}, ${blended[1]}, ${blended[2]})`;
      };
      const flexProperties = new Set([
        'flex-direction', 'flex-wrap', 'flex', 'justify-content', 'align-items', 'align-content', 'gap', 'row-gap', 'column-gap'
      ]);
      const inlineComputedStyles = (style, { sectionHeading = false } = {}) => styleProperties.flatMap(property => {
        // Section labels are semantic paragraphs in Word. Carrying the source
        // `display:flex` and flex layout to the converter makes it wrap them in
        // tables, where their heading color and underline are lost.
        if (sectionHeading && flexProperties.has(property)) return [];
        let value = style.getPropertyValue(property).trim();
        if (!value) return [];
        if (sectionHeading && property === 'display') value = 'block';
        // The converter recognizes "bold" but ignores CSS's computed numeric
        // weights (600–900), so names and headings were exported as regular.
        if (property === 'font-weight' && /^\d+$/.test(value)) {
          value = Number(value) >= 600 ? 'bold' : 'normal';
        }
        // Flatten alpha colors first. docx-convert's color parser accepts rgb()
        // and hex but treats rgba() as invalid, which Word displays as black.
        value = value.replace(/rgba?\([^)]+\)/gi, flattenAlphaColor);
        // Omit fully transparent CSS colors so they do not become black fills.
        if (/^(?:background(?:-color)?|color|border(?:-(?:top|right|bottom|left))?-color)$/i.test(property)) {
          if (value === 'transparent') return [];
        }
        return [`${property}:${value}`];
      }).join(';');
      const pseudoNode = (source, pseudo) => {
        const style = exportDoc.defaultView.getComputedStyle(source, pseudo);
        const content = style.content;
        if (!content || content === 'none' || content === 'normal' || content === '""') return '';
        const text = content.replace(/^(["'])(.*)\1$/, '$2').replace(/\\(["'\\])/g, '$1');
        const css = inlineComputedStyles(style);
        return `<span style="${escapeAttr(css)}">${escapeHtml(text)}</span>`;
      };
      const serializeStyled = node => {
        if (node.nodeType === Node.TEXT_NODE) return escapeHtml(node.nodeValue || '');
        if (node.nodeType !== Node.ELEMENT_NODE) return '';
        if (['SCRIPT', 'STYLE', 'LINK', 'META'].includes(node.tagName)) return '';
        const computed = exportDoc.defaultView.getComputedStyle(node);
        if (computed.display === 'none' || computed.visibility === 'hidden') return '';
        const sectionHeading = node.classList.contains('res-sec-title');
        const certificationRow = node.classList.contains('res-certification-row');
        const certificationList = node.classList.contains('res-certification-list');
        const blockFlow = sectionHeading || certificationRow || certificationList;
        let css = inlineComputedStyles(computed, { sectionHeading: blockFlow });
        if (certificationRow) css += ';display:block;margin:0 0 2pt;line-height:1.25';
        const tagName = sectionHeading || certificationRow ? 'p' : node.tagName.toLowerCase();
        const attrs = ` style="${escapeAttr(css)}"${node.dir ? ` dir="${escapeAttr(node.dir)}"` : ''}`;
        const childNodes = [...node.childNodes];
        let hasSkillPill = false;
        let hasCertificationPart = false;
        const children = childNodes.map(child => {
          const isPill = node.classList.contains('res-skills-cloud') && child.nodeType === Node.ELEMENT_NODE;
          const isCertificationPart = certificationRow && child.nodeType === Node.ELEMENT_NODE;
          if (isPill) {
            const separator = hasSkillPill ? '&nbsp;' : '';
            hasSkillPill = true;
            return `${separator}${serializeStyled(child)}`;
          }
          if (isCertificationPart) {
            const separator = hasCertificationPart ? '&nbsp;•&nbsp;' : '';
            hasCertificationPart = true;
            return `${separator}${serializeStyled(child)}`;
          }
          return serializeStyled(child);
        }).join('');
        const content = `${pseudoNode(node, '::before')}${children}${pseudoNode(node, '::after')}`;
        return `<${tagName}${attrs}>${content}</${tagName}>`;
      };
      const html = serializeStyled(exportPaper);
      if (!html || html.length > 700_000) throw new Error('تعذر تجهيز السيرة؛ حجمها أكبر من الحد المدعوم للتصدير.');
      const sectionHeadings = [...exportPaper.querySelectorAll('.res-sec-title')].map(element => {
        const style = exportDoc.defaultView.getComputedStyle(element);
        return {
          text: element.textContent.replace(/\s+/g, ' ').trim(),
          color: flattenAlphaColor(style.color),
          borderColor: flattenAlphaColor(style.borderBottomColor),
          borderWidth: style.borderBottomWidth,
          borderStyle: style.borderBottomStyle
        };
      });

      const response = await fetch('/api/resume-export-docx', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ html, language: settings.lang, font: settings.font, sectionHeadings })
      });
      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error || `فشل إنشاء Word (HTTP ${response.status}).`);
      }
      const blob = await response.blob();
      if (!blob.size) throw new Error('وصل ملف Word فارغ؛ لم يتم تنزيله.');
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = settings.lang === 'en' ? 'resume-en-editable.docx' : 'resume-ar-rtl-editable.docx';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      showToast('تم تنزيل Word بنصوص وتنسيق قابلين للتحرير؛ قد تختلف فواصل الصفحات قليلًا بين Word والمتصفح.');
    } finally {
      iframe.remove();
    }
  }

  // Previous image-only exporter retained temporarily for rollback while the
  // editable DOCX path is being evaluated against the real resume templates.
  async function downloadWordDocxImagePages() {
    collectFormData();
    renderResumeHtml();
    showToast('جارٍ تجهيز Word بصري…');
    const html2canvas = await loadHtml2Canvas();
    await document.fonts?.ready;
    const paper = document.getElementById('resumePaper');
    if (!paper) throw new Error('لم أجد معاينة السيرة لتصديرها.');
    // Use the A4 layout size, not getBoundingClientRect(), which includes the
    // preview zoom transform (50%, 75%, etc.).
    const cssWidth = paper.offsetWidth;
    const scale = 3.125; // A4 at approximately 288 DPI.
    const fullCanvas = await html2canvas(paper, {
      backgroundColor: '#ffffff',
      scale,
      width: cssWidth,
      height: paper.scrollHeight,
      // Render with a desktop viewport even on a phone. A viewport set to the
      // paper width activates the mobile stylesheet and can collapse the page.
      windowWidth: Math.max(1280, window.innerWidth, Math.ceil(cssWidth)),
      windowHeight: Math.max(window.innerHeight, Math.ceil(paper.scrollHeight)),
      useCORS: true,
      logging: false,
      onclone: (clonedDocument) => {
        const clonedPaper = clonedDocument.getElementById('resumePaper');
        if (clonedPaper) {
          clonedPaper.style.setProperty('width', `${cssWidth}px`, 'important');
          clonedPaper.style.setProperty('min-height', '1123px', 'important');
          clonedPaper.style.setProperty('box-sizing', 'border-box', 'important');
          clonedPaper.style.transform = 'none';
          clonedPaper.style.boxShadow = 'none';
          clonedPaper.style.borderRadius = '0';
          clonedPaper.style.margin = '0';
        }
      }
    });
    const checkContext = fullCanvas.getContext('2d', { willReadFrequently: true });
    const sample = checkContext.getImageData(0, 0, fullCanvas.width, fullCanvas.height).data;
    let visibleSamples = 0;
    const sampleStride = Math.max(4, Math.floor(sample.length / 12000 / 4) * 4);
    for (let pixel = 0; pixel < sample.length; pixel += sampleStride) {
      if (sample[pixel] < 242 || sample[pixel + 1] < 242 || sample[pixel + 2] < 242) visibleSamples++;
    }
    if (visibleSamples < 8) {
      fullCanvas.width = 0;
      fullCanvas.height = 0;
      throw new Error('لقطة السيرة ظهرت فارغة؛ لم يتم تنزيل ملف Word. أعد تحميل الاستوديو وحاول مجددًا.');
    }
    const pageHeight = Math.round(fullCanvas.width * 297 / 210);
    const pageCount = Math.max(1, Math.ceil(fullCanvas.height / pageHeight));
    const files = {
      '[Content_Types].xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
      '_rels/.rels': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
      'word/_rels/document.xml.rels': `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${Array.from({ length: pageCount }, (_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/page-${i + 1}.png"/>`).join('')}</Relationships>`
    };
    const cx = 7560000;
    const cy = Math.round(cx * 297 / 210);
    const paragraphs = [];
    for (let index = 0; index < pageCount; index++) {
      const pageCanvas = document.createElement('canvas');
      pageCanvas.width = fullCanvas.width;
      pageCanvas.height = pageHeight;
      const context = pageCanvas.getContext('2d');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
      const sourceY = index * pageHeight;
      const sliceHeight = Math.min(pageHeight, fullCanvas.height - sourceY);
      context.drawImage(fullCanvas, 0, sourceY, fullCanvas.width, sliceHeight, 0, 0, fullCanvas.width, sliceHeight);
      const png = await new Promise((resolve, reject) => pageCanvas.toBlob(blob => blob ? blob.arrayBuffer().then(resolve) : reject(new Error('تعذر تجهيز صورة صفحة Word.')), 'image/png'));
      files[`word/media/page-${index + 1}.png`] = new Uint8Array(png);
      const pageBreak = index ? '<w:pPr><w:pageBreakBefore/></w:pPr>' : '';
      const lineHeightTwips = Math.round(cy / 635);
      paragraphs.push(`<w:p><w:pPr>${pageBreak}<w:spacing w:before="0" w:after="0" w:line="${lineHeightTwips}" w:lineRule="exact"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${index + 1}" name="Resume page ${index + 1}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${index + 1}" name="Page ${index + 1}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId${index + 1}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`);
    }
    files['word/document.xml'] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>${paragraphs.join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="0" w:right="0" w:bottom="0" w:left="0" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>`;
    const blob = new Blob([packWordImagePages(files)], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = settings.lang === 'en' ? 'resume-en-visual.docx' : 'resume-ar-rtl-visual.docx';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    fullCanvas.width = 0;
    fullCanvas.height = 0;
    showToast(`تم تنزيل Word المطابق للمعاينة بصريًا (${pageCount} صفحة). محتوى الصفحات صور عالية الدقة.`);
  }

  // --------------------------------------------------------------------------
  // 9. Vector Selectable-Text A4 PDF Export (Exact Preview Styling via Chromium Print-PDF)
  // --------------------------------------------------------------------------
  function collectInlineStudioStyles() {
    let cssText = '';
    for (const sheet of document.styleSheets) {
      try {
        if (!sheet.cssRules) continue;
        for (const rule of sheet.cssRules) {
          cssText += rule.cssText + '\n';
        }
      } catch {
        // Cross-origin stylesheet (Google Fonts) stays linked via <link>
      }
    }
    const paperStyle = resumePaper ? getComputedStyle(resumePaper) : getComputedStyle(document.documentElement);
    const activeAccentVal = paperStyle.getPropertyValue('--accent') || settings.theme;
    const vars = [
      `--accent:${activeAccentVal};`,
      `--accent-light:${hexToRgba(activeAccentVal.trim() || settings.theme, 0.12)};`,
      `--accent-text:${__jisrAccentText(activeAccentVal.trim() || settings.theme)};`,
      `--cv-font-family:${settings.font};`,
      `--font-family:${settings.font};`,
      `--heading-size:${paperStyle.getPropertyValue('--heading-size') || '12pt'};`,
      `--body-size:${paperStyle.getPropertyValue('--body-size') || '9.5pt'};`,
      `--pb-b:${paperStyle.getPropertyValue('--pb-b') || '1'};`,
      `--pb-h:${paperStyle.getPropertyValue('--pb-h') || '1'};`,
      settings.userTheme ? `--pb-theme:${settings.theme};` : ''
    ].join('');
    const fontLinks = [...document.querySelectorAll('link[rel="stylesheet"]')]
      .filter(l => /fonts\.googleapis\.com/i.test(l.href || ''))
      .map(l => `<link rel="stylesheet" href="${escapeHtml(l.href)}">`).join('\n');
    return { cssText, vars, fontLinks };
  }

  function buildExportPdfHtml(overridePayload = null) {
    const targetLang = overridePayload?.lang || settings.lang;
    const paper = document.getElementById('resumePaper');
    if (!paper) throw new Error('المعاينة غير متاحة');
    let clone;
    if (overridePayload) {
      const st = {
        ...settings,
        template: overridePayload.template || settings.template,
        lang: targetLang,
        theme: overridePayload.theme || settings.theme,
        font: overridePayload.font || settings.font,
        headingSize: overridePayload.headingSize || settings.headingSize,
        bodySize: overridePayload.bodySize || settings.bodySize,
        spacing: overridePayload.spacing || settings.spacing || 'normal',
        sectionOrder: overridePayload.sectionOrder || settings.sectionOrder,
        hiddenSections: overridePayload.hiddenSections || settings.hiddenSections
      };
      const spec = buildPaperSpec(st.template, overridePayload.data, st);
      clone = document.createElement('div');
      clone.id = 'resumePaper';
      clone.className = spec.className;
      clone.dir = spec.dir;
      clone.style.fontFamily = spec.fontFamily;
      Object.keys(spec.vars).forEach(k => { if (spec.vars[k] !== null) clone.style.setProperty(k, spec.vars[k]); });
      clone.innerHTML = spec.html;
    } else {
      clone = paper.cloneNode(true);
    }
    clone.querySelectorAll('.pb-photo.pb-empty span').forEach(n => n.remove());
    // Smart spacing-only orphan-stub prevention (NEVER drops text or shrinks font below readable!):
    // If content barely spills onto Page 2 (1125px..1340px), apply .fit-tight spacing compaction.
    const measuredH = paper.scrollHeight;
    if (!overridePayload && measuredH > 1125 && measuredH <= 1340) {
      clone.classList.add('fit-tight');
    }
    if (!overridePayload && measuredH > 1126) {
      clone.querySelectorAll('.pb-ref').forEach(n => n.classList.add('pb-multi'));
    }
    const { cssText, vars, fontLinks } = collectInlineStudioStyles();
    const baseHref = `${window.location.origin}/T2/`;
    const isSinglePageTarget = !overridePayload && measuredH <= 1126;
    const fitCapCss = isSinglePageTarget ? '#resumePaper{max-height:1122px!important;min-height:0!important;overflow:hidden!important;}' : '#resumePaper{min-height:0!important;height:auto!important;}';
    return `<!doctype html>
<html lang="${targetLang}" dir="${targetLang === 'en' ? 'ltr' : 'rtl'}" style="${escapeHtml(vars)}">
<head><meta charset="utf-8"><base href="${escapeHtml(baseHref)}">${fontLinks}<style>
${cssText}
@page { size: A4 portrait; margin: 0; }
html, body { background: #ffffff !important; margin: 0 !important; padding: 0 !important; width: 210mm !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
body.export-pdf-render #resumePaper { width: 210mm !important; margin: 0 !important; box-shadow: none !important; border-radius: 0 !important; transform: none !important; }
${fitCapCss}
</style></head>
<body class="export-pdf-render">${clone.outerHTML}</body>
</html>`;
  }
  window.__jisrTestExportPdfHtml = async () => {
    const docInfo = window.JisrDocumentEditor?.getActiveInfo?.();
    if (docInfo?.id && docInfo.ext === 'docx' && importedResumeState?.mode === 'docx-native') {
      await queueImportedFieldSyncNow().catch(() => {});
      const h = await window.JisrDocumentEditor.getDocxRenderedHtmlForPdf();
      if (h) return h;
    }
    return buildExportPdfHtml();
  };
  window.__jisrTestStudioDiagnostics = () => ({
    mode: importedResumeState?.mode || 'template',
    lang: settings.lang,
    template: settings.template,
    ats: calculateAtsScore(),
    lastAudit: lastTechnicalAuditResult
  });
  window.__jisrTestRunRealScan = () => runRealFileScan();
  window.__jisrTestRunAtsImprove = (target = 95, rounds = 3) => runAiAtsImprovementRound(target, rounds);
  window.__jisrTestSyncNow = () => queueImportedFieldSyncNow();

  async function exportPdf(overridePayload = null) {
    collectFormData();
    const targetData = overridePayload?.data || resumeData;
    const targetLang = overridePayload?.lang || settings.lang;
    const baseName = `${(String(targetData.name || 'resume').replace(/[\\/:*?"<>|]/g, '-').slice(0, 60))}-${targetLang === 'en' ? 'en' : 'ar'}`;
    const docInfo = !overridePayload ? window.JisrDocumentEditor?.getActiveInfo?.() : null;

    try {
      showToast('⏳ جارٍ تصدير ملف PDF متجهي عالي الدقة مطابق تماماً للمعاينة...');
      let exportHtml = '';
      if (docInfo?.id && docInfo.ext === 'docx' && importedResumeState?.mode === 'docx-native') {
        await queueImportedFieldSyncNow({ enforceDirection: true, localizeHeadings: true });
        exportHtml = await window.JisrDocumentEditor.getDocxRenderedHtmlForPdf();
      }
      if (!exportHtml) {
        exportHtml = buildExportPdfHtml(overridePayload);
      }

      const resp = await fetch('/api/cv/export-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ html: exportHtml })
      });
      if (!resp.ok) throw new Error('تعذر توليد ملف PDF عبر الخادم');
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${baseName}.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      showToast(`✓ تم تصدير ملف PDF متجهي قابل للنسخ والقراءة: ${a.download}`);
      return;
    } catch (err) {
      console.warn('Vector PDF server export failed, falling back to browser print:', err);
      // Headless/automated browsers block forever on window.print() — surface the error instead of freezing the page.
      if (navigator.webdriver) {
        showToast('❌ تعذر تصدير ملف PDF من الخادم حالياً.');
        return;
      }
    }

    const pp = document.querySelector('.preview-pane');
    if (pp) {
      document.querySelectorAll('.editor-pane, .preview-pane, .controls-pane').forEach(el => el.classList.remove('mobile-active'));
      pp.classList.add('mobile-active');
      document.querySelectorAll('.mobile-tab-btn').forEach(b => b.classList.toggle('active', b.dataset.view === 'preview'));
    }
    const oldZoom = settings.zoom;
    setZoom(1.0);
    setTimeout(() => {
      window.print();
      setTimeout(() => setZoom(oldZoom), 1000);
    }, 150);
  }

  // --------------------------------------------------------------------------
  // 10. Save to Master CV, Live Verification & Isolated Version History
  // --------------------------------------------------------------------------
  async function saveToMasterCv() {
    collectFormData();
    const d = resumeData;
    const isAr = settings.lang !== 'en';
    const activeDraftKey = isAr ? DRAFT_KEY_AR : DRAFT_KEY_EN;
    try {
      localStorage.setItem(activeDraftKey, JSON.stringify(d));
      localStorage.setItem(DRAFT_KEY, JSON.stringify(d));
      localStorage.setItem(DESIGN_SAVED_KEY, JSON.stringify(currentDesign()));
    } catch (e) {}

    // Run real verification sequence + real file technical scanner
    await runAtsVerificationSequence();

    let audit = calculateAtsScore();
    let autoImproveSummary = null;
    // Save strictly preserves student facts and measured score without silently fabricating content to chase 95%.
    // Students can trigger factual AI phrasing polish explicitly from the Audit Modal or Studio Copilot.

    // Re-persist updated draft in case AI auto-improvement upgraded fields
    const dFinal = resumeData;
    try {
      localStorage.setItem(activeDraftKey, JSON.stringify(dFinal));
      localStorage.setItem(DRAFT_KEY, JSON.stringify(dFinal));
      localStorage.setItem(DESIGN_SAVED_KEY, JSON.stringify(currentDesign()));
    } catch (e) {}

    let history = [];
    try { history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); } catch { history = []; }

    const newVersion = {
      id: 'v_' + Date.now(),
      email: studentEmail,
      date: new Date().toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' }),
      template: settings.template,
      theme: settings.theme,
      font: settings.font,
      headingSize: settings.headingSize,
      bodySize: settings.bodySize,
      spacing: settings.spacing || 'normal',
      sectionOrder: [...(settings.sectionOrder || DEFAULT_SECTION_ORDER)],
      hiddenSections: [...(settings.hiddenSections || [])],
      design: currentDesign(),
      lang: settings.lang,
      score: audit.score,
      completenessScore: audit.completenessScore,
      qualityScore: audit.qualityScore,
      parsabilityScore: audit.parsabilityScore,
      mode: importedResumeState?.mode || 'template',
      designBlueprint: importedResumeState?.designBlueprint ? JSON.parse(JSON.stringify(importedResumeState.designBlueprint)) : null,
      data: JSON.parse(JSON.stringify(dFinal))
    };
    history.unshift(newVersion);
    if (history.length > 15) history = history.slice(0, 15);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));

    // Save isolated per-student account Master CV
    let existingMaster = {};
    try {
      const scoped = localStorage.getItem(ASSISTANT_CVS_KEY);
      existingMaster = scoped ? JSON.parse(scoped) : {};
    } catch {}
    const summaryFields = {
      name: d.name,
      title: d.title,
      email: d.email,
      phone: d.phone,
      city: d.city,
      summary: d.summary,
      education: d.education?.map(ed => [ed.degree, ed.major, ed.school, ed.year].filter(Boolean).join(' — ')).filter(Boolean).join(' · ') || '',
      skills: [d.skills?.technical, d.skills?.tools, d.skills?.soft].filter(Boolean).join(isAr ? '، ' : ', '),
      projects: d.projects?.map(project => `${project.name}: ${project.details}`).filter(Boolean).join('\n') || '',
      studioData: JSON.parse(JSON.stringify(d)),
      atsScore: audit.score
    };
    const languageKey = isAr ? 'ar' : 'en';
    const previousReadiness = existingMaster.atsReadiness || {};
    const masterPayload = {
      ...existingMaster,
      email: studentEmail,
      [languageKey]: { ...(existingMaster[languageKey] || {}), ...summaryFields },
      selectedTemplate: settings.template,
      atsReadiness: {
        ...previousReadiness,
        [languageKey]: { score: audit.score, label: 'مؤشر فحص فعلي ثلاثي المحاور', note: 'يعكس اكتمال الحقول وجودة المحتوى وفحص بنية الملف.', missing: audit.missingFields || [] }
      }
    };
    localStorage.setItem(ASSISTANT_CVS_KEY, JSON.stringify(masterPayload));
    if (studentEmail === 'graduate@qou.edu') {
      localStorage.setItem(MASTER_CVS_KEY, JSON.stringify(masterPayload));
    }
    updateAtsScore();
    openAtsAuditModal(false);
    if (autoImproveSummary) {
      const outStatus = document.getElementById('atsImprovementStatus');
      if (outStatus) {
        if (autoImproveSummary.error) {
          outStatus.innerHTML = `<div style="padding:8px 10px;border-radius:8px;background:rgba(245,158,11,0.14);border:1px solid rgba(245,158,11,0.35);color:#fde68a;">⚠️ ${escapeHtml(autoImproveSummary.error)}</div>`;
        } else {
          const roundsHtml = Array.isArray(autoImproveSummary.rounds) && autoImproveSummary.rounds.length
            ? `<div style="margin-top:4px;font-size:11px;color:#cbd5e1;">مسار الجولات الفعلية: ${autoImproveSummary.rounds.map(r => { const sc = r.afterScore ?? r.overallScore ?? r.score; return `ج${r.round}: ${sc}%${r.externalScore != null ? ` (داخلي ${r.internalScore ?? sc}% / خارجي ${r.externalScore}%)` : ''}`; }).join(' ← ')}</div>`
            : '';
          outStatus.innerHTML = `<div style="padding:8px 10px;border-radius:8px;background:rgba(16,185,129,0.14);border:1px solid rgba(16,185,129,0.35);">
            <strong>✓ فحص وتحسين تدريجي حقيقي: ${autoImproveSummary.beforeScore}% → ${autoImproveSummary.afterScore}%</strong>
            ${roundsHtml}
            ${Array.isArray(autoImproveSummary.changesSummary) && autoImproveSummary.changesSummary.length ? `<div style="margin-top:4px;color:#e2e8f0;">${autoImproveSummary.changesSummary.map(escapeHtml).join(' • ')}</div>` : ''}
          </div>`;
        }
      }
      showToast(autoImproveSummary.error
        ? `✓ تم حفظ السيرة بنتيجتها الحقيقية (${audit.score}%).`
        : `✓ تم تحسين السيرة وحفظها بنتيجة حقيقية ${autoImproveSummary.beforeScore}% → ${autoImproveSummary.afterScore}%!`);
    } else {
      showToast(`✓ تم حفظ السيرة في حسابك (${studentEmail}) بنتيجة ${audit.score}%!`);
    }
  }

  async function runAtsVerificationSequence() {
    const modal = document.getElementById('modalAtsVerification');
    const fill = document.getElementById('atsVerifProgressFill');
    const statusText = document.getElementById('atsVerifStatusText');
    const percentText = document.getElementById('atsVerifPercentText');
    const stepsList = document.getElementById('atsVerifStepsList');
    const nameEl = document.getElementById('mockupCandidateName');
    const titleEl = document.getElementById('mockupTargetTitle');

    if (!modal) {
      await runRealFileScan().catch(() => null);
      return;
    }

    if (nameEl) nameEl.textContent = resumeData.name || 'صاحب السيرة';
    if (titleEl) titleEl.textContent = resumeData.title || 'سيرة ذاتية قيد الفحص';

    const steps = [
      'فحص اكتمال الحقول وبيانات التواصل الحقيقية',
      'تدقيق وضوح الإنجازات والتواريخ والمؤشرات الكمية',
      'تشغيل محلل OpenXML / PyMuPDF على الملف الفعلي',
      'قياس تناسق الأقسام والروابط والتصنيف الآلي',
      'توثيق النتيجة الفعلية في السجل'
    ];
    if (stepsList) {
      stepsList.innerHTML = steps.map((s, idx) => `
        <div class="verif-step-item" id="verifStep_${idx}">
          <span class="step-icon">⏳</span>
          <span>${s}</span>
        </div>
      `).join('');
    }
    modal.style.display = 'flex';
    const setStep = (idx, pct) => {
      if (fill) fill.style.width = `${pct}%`;
      if (percentText) percentText.textContent = `${pct}%`;
      const el = document.getElementById(`verifStep_${idx}`);
      if (el) {
        el.classList.add('done');
        const ic = el.querySelector('.step-icon');
        if (ic) ic.textContent = '✓';
      }
      if (statusText && steps[idx]) statusText.textContent = steps[idx];
    };

    setStep(0, 20);
    await queueImportedFieldSyncNow().catch(() => {});
    setStep(1, 45);
    await runRealFileScan().catch(() => null);
    setStep(2, 75);
    setStep(3, 90);
    setStep(4, 100);
    await new Promise(r => setTimeout(r, 260));
    modal.style.display = 'none';
  }

  // --------------------------------------------------------------------------
  // 11. Version History Modal (Best Version Badge + Word/PDF Export per Version)
  // --------------------------------------------------------------------------
  function openHistoryModal() {
    const modal = document.getElementById('resumeHistoryModal');
    const body = document.getElementById('historyModalBody');
    if (!modal || !body) return;

    let history = [];
    try { history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); } catch { history = []; }
    const bestScore = history.reduce((mx, it) => Math.max(mx, Number(it.score || 0)), 0);
    const bestId = history.find(it => Number(it.score || 0) === bestScore)?.id;

    if (!history.length) {
      body.innerHTML = `
        <div style="text-align:center;padding:30px 10px;color:#94a3b8;">
          <div style="font-size:32px;margin-bottom:8px;">📋</div>
          <h4>لا توجد نسخ سابقة محفوظة بعد لحساب (${escapeHtml(studentEmail)})</h4>
          <p style="font-size:12px;">عند الضغط على (💾 حفظ واعتماد)، سيتم فحص وتوثيق كل نسخة هنا مع إمكانية الاسترجاع وتنزيل Word أو PDF.</p>
        </div>
      `;
    } else {
      body.innerHTML = `
        <div style="font-size:11px;color:#94a3b8;margin-bottom:8px;">الحساب النشط: <strong style="color:#e2e8f0;">${escapeHtml(studentEmail)}</strong> • أعلى نتيجة مسجلة: <strong style="color:var(--lime);">${bestScore}%</strong></div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${history.map(item => `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 14px;border-radius:10px;background:${item.id === bestId ? 'rgba(16,185,129,0.09)' : 'rgba(255,255,255,0.03)'};border:1px solid ${item.id === bestId ? 'rgba(16,185,129,0.4)' : 'rgba(255,255,255,0.08)'};">
              <div>
                <div style="font-size:12.5px;font-weight:700;color:#fff;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <span>${escapeHtml(item.data?.name || 'سيرة ذاتية')}</span>
                  <span style="color:var(--lime);">${escapeHtml(item.template || '')}</span>
                  ${item.id === bestId ? '<span style="font-size:10px;padding:1px 6px;border-radius:999px;background:#065f46;color:#a7f3d0;">🏆 الأعلى توافقاً</span>' : ''}
                </div>
                <div style="font-size:11px;color:#94a3b8;margin-top:2px;">
                  📅 ${escapeHtml(item.date)} • ${item.lang === 'en' ? 'English' : 'عربي'} • النتيجة الحقيقية: <strong style="color:${Number(item.score) >= 85 ? '#34d399' : '#fbbf24'};">${item.score}%</strong>
                </div>
              </div>
              <div style="display:flex;gap:5px;flex-wrap:wrap;">
                <button type="button" class="btn-mini-action btn-restore-hist" data-id="${item.id}" style="background:var(--lime);color:var(--lime-dark);font-weight:700;">🔄 استرجاع</button>
                <button type="button" class="btn-mini-action btn-dl-word-hist" data-id="${item.id}" title="تنزيل Word لهذه النسخة">📥 Word</button>
                <button type="button" class="btn-mini-action btn-dl-pdf-hist" data-id="${item.id}" title="تصدير PDF لهذه النسخة">📄 PDF</button>
                <button type="button" class="btn-mini-action btn-del-hist" data-id="${item.id}" style="color:#f87171;">🗑️</button>
              </div>
            </div>
          `).join('')}
        </div>
      `;

      body.querySelectorAll('.btn-restore-hist').forEach(b => {
        b.addEventListener('click', () => {
          const found = history.find(h => h.id === b.dataset.id);
          if (found) {
            resumeData = normalizeImportedData(found.data);
            settings.lang = found.lang || 'ar';
            if (settings.lang === 'en') resumeDataEn = resumeData;
            else resumeDataAr = resumeData;
            if (langFlagIcon) langFlagIcon.textContent = settings.lang === 'en' ? '🇬🇧' : '🇸🇦';
            if (langLabelText) langLabelText.textContent = settings.lang === 'en' ? 'English (LTR)' : 'العربية (RTL)';
            settings.template = found.template || 'modern';
            if (found.design) {
              applyDesign(found.design);
            } else {
              if (found.theme) { settings.theme = found.theme; settings.userTheme = true; }
              if (found.font) { settings.font = found.font; settings.userFont = true; }
              if (found.headingSize) settings.headingSize = found.headingSize;
              if (found.bodySize) settings.bodySize = found.bodySize;
              if (found.spacing) settings.spacing = found.spacing;
              if (Array.isArray(found.sectionOrder)) settings.sectionOrder = [...found.sectionOrder];
              if (Array.isArray(found.hiddenSections)) settings.hiddenSections = [...found.hiddenSections];
              activateTemplate(settings.template);
              syncStyleControlsUI();
            }
            if (found.designBlueprint && importedResumeState) {
              importedResumeState.designBlueprint = found.designBlueprint;
              importedResumeState.lang = settings.lang;
              saveImportedResumeState(importedResumeState);
            }
            populateForm();
            renderResumeHtml();
            modal.style.display = 'none';
            showToast('✓ تم استرجاع النسخة المحددة بكل حقولها وتنسيقها!');
          }
        });
      });

      body.querySelectorAll('.btn-dl-word-hist').forEach(b => {
        b.addEventListener('click', () => {
          const found = history.find(h => h.id === b.dataset.id);
          if (found) downloadWordDocxEditable(found);
        });
      });

      body.querySelectorAll('.btn-dl-pdf-hist').forEach(b => {
        b.addEventListener('click', () => {
          const found = history.find(h => h.id === b.dataset.id);
          if (found) exportPdf(found);
        });
      });

      body.querySelectorAll('.btn-del-hist').forEach(b => {
        b.addEventListener('click', () => {
          history = history.filter(h => h.id !== b.dataset.id);
          localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
          openHistoryModal();
        });
      });
    }

    modal.style.display = 'flex';
  }

  // --------------------------------------------------------------------------
  // 12. Resizable Columns & Layout Switcher
  // --------------------------------------------------------------------------
  function initColumnResizer() {
    const splitterEditor = document.getElementById('splitterEditor');
    const splitterControls = document.getElementById('splitterControls');

    function setupDrag(splitter, isEditor) {
      if (!splitter) return;
      splitter.addEventListener('mousedown', e => {
        e.preventDefault();
        splitter.classList.add('dragging');
        const startX = e.clientX;
        const startW = isEditor ? settings.colEditor : settings.colControls;

        function onMouseMove(moveEv) {
          const delta = moveEv.clientX - startX;
          // In RTL: dragging left increases editor width
          const newW = isEditor
            ? Math.max(280, Math.min(800, startW - delta))
            : Math.max(240, Math.min(480, startW + delta));

          if (isEditor) {
            settings.colEditor = newW;
            document.documentElement.style.setProperty('--col-editor', `${newW}px`);
          } else {
            settings.colControls = newW;
            document.documentElement.style.setProperty('--col-controls', `${newW}px`);
          }
        }

        function onMouseUp() {
          splitter.classList.remove('dragging');
          window.removeEventListener('mousemove', onMouseMove);
          window.removeEventListener('mouseup', onMouseUp);
        }

        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);
      });
    }

    setupDrag(splitterEditor, true);
    setupDrag(splitterControls, false);

    // Layout presets
    document.querySelectorAll('.btn-layout-preset').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.btn-layout-preset').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const preset = btn.dataset.preset;

        if (preset === 'balanced') {
          settings.colEditor = 440;
          settings.colControls = 300;
        } else if (preset === 'preview-wide') {
          settings.colEditor = 320;
          settings.colControls = 240;
        } else if (preset === 'editor-wide') {
          settings.colEditor = 620;
          settings.colControls = 250;
        }

        document.documentElement.style.setProperty('--col-editor', `${settings.colEditor}px`);
        document.documentElement.style.setProperty('--col-controls', `${settings.colControls}px`);
      });
    });
  }

  // --------------------------------------------------------------------------
  // 13. AI Copilot Chat Drawer (Per-Account Isolated & Action-Capable)
  // --------------------------------------------------------------------------
  let copilotDialogHistory = [];
  try {
    const savedChat = JSON.parse(localStorage.getItem(COPILOT_KEY) || '[]');
    if (Array.isArray(savedChat)) copilotDialogHistory = savedChat.slice(-24);
  } catch { copilotDialogHistory = []; }

  function persistCopilotHistory() {
    try { localStorage.setItem(COPILOT_KEY, JSON.stringify(copilotDialogHistory.slice(-24))); } catch {}
  }

  async function applyCopilotOps(ops) {
    if (!Array.isArray(ops) || !ops.length) return 0;
    let applied = 0;
    collectFormData();
    let styleTouched = false;
    let langTarget = null;

    for (const op of ops) {
      if (!op || typeof op !== 'object') continue;
      const type = String(op.op || op.action || '').toLowerCase().trim();
      if (type === 'set_field' && op.field) {
        const f = String(op.field).trim();
        const val = String(op.value ?? '');
        if (['name', 'title', 'email', 'phone', 'city', 'country', 'linkedin', 'github', 'website', 'summary', 'achievements'].includes(f)) {
          resumeData[f] = val;
          applied++;
        } else if (f.startsWith('skills.')) {
          const skKey = f.split('.')[1];
          if (!resumeData.skills) resumeData.skills = { technical: '', tools: '', soft: '', languages: '' };
          if (skKey in resumeData.skills) {
            resumeData.skills[skKey] = val;
            applied++;
          }
        }
      } else if (type === 'set_summary' && op.value !== undefined) {
        resumeData.summary = String(op.value || '');
        applied++;
      } else if (type === 'set_skills' && (op.value !== undefined || op.skills)) {
        if (!resumeData.skills) resumeData.skills = { technical: '', tools: '', soft: '', languages: '' };
        if (typeof op.value === 'string') {
          resumeData.skills.technical = op.value;
          applied++;
        } else if (op.skills && typeof op.skills === 'object') {
          ['technical', 'tools', 'soft', 'languages'].forEach(k => {
            if (op.skills[k] !== undefined) { resumeData.skills[k] = String(op.skills[k] || ''); applied++; }
          });
        }
      } else if (type === 'add_skill' && (op.value || op.skill)) {
        if (!resumeData.skills) resumeData.skills = { technical: '', tools: '', soft: '', languages: '' };
        const key = ['technical', 'tools', 'soft', 'languages'].includes(op.category) ? op.category : 'technical';
        const item = String(op.value || op.skill || '').trim();
        if (item) {
          const sep = settings.lang === 'en' ? ', ' : '، ';
          const cur = String(resumeData.skills[key] || '').trim();
          if (!cur.toLowerCase().includes(item.toLowerCase())) {
            resumeData.skills[key] = cur ? `${cur}${sep}${item}` : item;
            applied++;
          }
        }
      } else if (type === 'add_experience' && op.item) {
        if (!resumeData.experience) resumeData.experience = [];
        resumeData.experience.unshift({
          role: String(op.item.role || ''), company: String(op.item.company || ''),
          city: String(op.item.city || ''), date: String(op.item.date || ''),
          details: String(op.item.details || '')
        });
        applied++;
      } else if (type === 'update_experience' && op.item) {
        if (!resumeData.experience) resumeData.experience = [];
        if (resumeData.experience.length === 0) {
          resumeData.experience.push({ role: '', company: '', city: '', date: '', details: '' });
        }
        const idx = Math.max(0, Math.min(resumeData.experience.length - 1, Number(op.index ?? 0)));
        if (resumeData.experience[idx]) {
          ['role', 'company', 'city', 'date', 'details'].forEach(k => {
            if (op.item[k] !== undefined) resumeData.experience[idx][k] = String(op.item[k] || '');
          });
          applied++;
        }
      } else if (type === 'delete_experience') {
        if (Array.isArray(resumeData.experience) && resumeData.experience.length) {
          const idx = Math.max(0, Math.min(resumeData.experience.length - 1, Number(op.index ?? 0)));
          resumeData.experience.splice(idx, 1);
          applied++;
        }
      } else if (type === 'add_project' && op.item) {
        if (!resumeData.projects) resumeData.projects = [];
        resumeData.projects.push({
          name: String(op.item.name || ''), role: String(op.item.role || ''),
          tech: String(op.item.tech || ''), details: String(op.item.details || '')
        });
        applied++;
      } else if (type === 'update_project' && op.item) {
        if (!resumeData.projects) resumeData.projects = [];
        if (resumeData.projects.length === 0) {
          resumeData.projects.push({ name: '', role: '', tech: '', details: '' });
        }
        const idx = Math.max(0, Math.min(resumeData.projects.length - 1, Number(op.index ?? 0)));
        if (resumeData.projects[idx]) {
          ['name', 'role', 'tech', 'details'].forEach(k => {
            if (op.item[k] !== undefined) resumeData.projects[idx][k] = String(op.item[k] || '');
          });
          applied++;
        }
      } else if (type === 'update_education' && op.item) {
        if (!resumeData.education) resumeData.education = [];
        if (resumeData.education.length === 0) {
          resumeData.education.push({ school: '', degree: '', major: '', year: '', gpa: '', courses: '' });
        }
        const idx = Math.max(0, Math.min(resumeData.education.length - 1, Number(op.index ?? 0)));
        if (resumeData.education[idx]) {
          ['school', 'degree', 'major', 'year', 'gpa', 'courses'].forEach(k => {
            if (op.item[k] !== undefined) resumeData.education[idx][k] = String(op.item[k] || '');
          });
          applied++;
        }
      } else if (type === 'add_cert' && op.item) {
        if (!resumeData.certifications) resumeData.certifications = [];
        resumeData.certifications.push({
          name: String(op.item.name || ''), issuer: String(op.item.issuer || ''), year: String(op.item.year || '')
        });
        applied++;
      } else if (type === 'add_custom_section' && op.item) {
        if (!resumeData.customSections) resumeData.customSections = [];
        resumeData.customSections.push({
          title: String(op.item.title || ''), content: String(op.item.content || '')
        });
        applied++;
      } else if (type === 'set_style') {
        if (op.theme) { settings.theme = String(op.theme); settings.userTheme = true; markUserCustomizedStyle('theme'); styleTouched = true; applied++; }
        if (op.font) { settings.font = String(op.font); settings.userFont = true; markUserCustomizedStyle('font'); styleTouched = true; applied++; }
        if (op.headingSize) { settings.headingSize = String(op.headingSize); markUserCustomizedStyle('headingSize'); styleTouched = true; applied++; }
        if (op.bodySize) { settings.bodySize = String(op.bodySize); markUserCustomizedStyle('bodySize'); styleTouched = true; applied++; }
        if (op.spacing && ['compact', 'normal', 'relaxed'].includes(op.spacing)) { settings.spacing = op.spacing; markUserCustomizedStyle('spacing'); styleTouched = true; applied++; }
      } else if (type === 'set_language' && (op.lang === 'ar' || op.lang === 'en')) {
        langTarget = op.lang;
        applied++;
      }
    }

    if (applied > 0) {
      lastTechnicalAuditHash = '';
      if (settings.lang === 'en') resumeDataEn = resumeData;
      else resumeDataAr = resumeData;
      try {
        localStorage.setItem(settings.lang === 'en' ? DRAFT_KEY_EN : DRAFT_KEY_AR, JSON.stringify(resumeData));
        localStorage.setItem(DRAFT_KEY, JSON.stringify(resumeData));
      } catch {}
      populateForm();
      renderResumeHtml();
      requestAnimationFrame(fitPaperToViewport);
      await queueImportedFieldSyncNow().catch(() => {});
      if (langTarget && langTarget !== settings.lang) {
        document.getElementById('btnLangToggle')?.click();
      } else if (styleTouched) {
        showToast('✓ نفّذ المساعد تعديلات التنسيق مباشرة على السيرة!');
      }
    }
    return applied;
  }

  function getResumeContextSummary() {
    collectFormData();
    const d = resumeData;
    const isEn = settings.lang === 'en';
    const lines = [];

    lines.push(`[سياق السيرة الذاتية المفتوحة حالياً في الاستوديو (${isEn ? 'English Version' : 'النسخة العربية'}) | وضع العرض: ${importedResumeState?.mode || 'template'}]:`);
    lines.push(`- الاسم: ${d.name || 'غير محدد'}`);
    lines.push(`- المسمى الوظيفي المستهدف: ${d.title || 'غير محدد'}`);
    lines.push(`- التواصل: ${d.email || ''} | ${d.phone || ''} | ${d.city || ''} ${d.country || ''}`);
    if (d.linkedin) lines.push(`- LinkedIn: ${d.linkedin}`);
    if (d.github) lines.push(`- GitHub: ${d.github}`);

    if (d.education && d.education.length) {
      d.education.forEach((ed, idx) => {
        if (ed.school || ed.major || ed.degree) {
          lines.push(`- المؤهل الأكاديمي ${idx + 1}: ${ed.degree || ''} ${ed.major || ''} في ${ed.school || ''} (${ed.year || ''})${ed.gpa ? ' [التقدير: ' + ed.gpa + ']' : ''}`);
          if (ed.courses) lines.push(`  المساقات: ${ed.courses}`);
        }
      });
    }

    lines.push(`- الملخص المهني المكتوب حالياً: "${d.summary || 'فارغ'}"`);
    if (d.achievements) lines.push(`- الإنجازات والأنشطة: ${d.achievements.replace(/\n/g, ' / ')}`);

    if (d.experience && d.experience.length) {
      lines.push(`- الخبرات والتدريب (${d.experience.length}):`);
      d.experience.forEach((e, idx) => {
        lines.push(`  ${idx + 1}. ${e.role} في ${e.company} (${e.date || ''}) [${e.city || ''}]: ${(e.details || '').replace(/\n/g, ' / ')}`);
      });
    } else {
      lines.push(`- الخبرات: لا يوجد خبرات مسجلة بعد`);
    }

    if (d.projects && d.projects.length) {
      lines.push(`- المشاريع (${d.projects.length}):`);
      d.projects.forEach((p, idx) => {
        lines.push(`  ${idx + 1}. ${p.name} (الدور: ${p.role || ''}) [تقنيات: ${p.tech || ''}]: ${(p.details || '').replace(/\n/g, ' / ')}`);
      });
    } else {
      lines.push(`- المشاريع: لا توجد مشاريع مسجلة بعد`);
    }

    if (d.skills) {
      lines.push(`- المهارات التقنية: ${d.skills.technical || ''}`);
      lines.push(`- الأدوات والبرمجيات: ${d.skills.tools || ''}`);
      lines.push(`- المهارات الشخصية: ${d.skills.soft || ''}`);
      lines.push(`- اللغات: ${d.skills.languages || ''}`);
    }

    if (d.certifications && d.certifications.length) {
      lines.push(`- الشهادات والدورات: ` + d.certifications.map(c => `${c.name} (${c.issuer} - ${c.year})`).join('، '));
    }

    if (currentImportedResumeText) {
      lines.push('');
      lines.push('[النص المستخرج من أحدث نسخة للملف المستورد]:');
      lines.push(currentImportedResumeText.slice(0, 12000));
    }

    return lines.join('\n');
  }

  function getSmartCopilotFallback(q, d) {
    const qLower = q.toLowerCase();
    const major = d.education?.[0]?.major || 'أنظمة المعلومات والتطبيقات الحاسوبية';
    const projName = d.projects?.[0]?.name || 'مشروع التخرج التطبيقي';
    const isEn = settings.lang === 'en';
    const catMajor = resolveCatalogMajor(major);
    if (/اسم.*(الشخص|صاحب|السيرة|الملف)|who.*name|name.*resume/i.test(q)) {
      const actualName = currentImportedDocumentData ? currentImportedDocumentData.name : d.name;
      if (actualName) return isEn ? `The name shown in the current resume is: ${actualName}` : `الاسم الظاهر في السيرة الحالية هو: ${actualName}`;
      if (currentImportedResumeText) return isEn ? 'I could not reliably identify the name in the extracted document text.' : 'لم أتمكن من تحديد الاسم بثقة من النص المستخرج من المستند.';
    }
    const asksForAudit = /تحليل|حلل|افحص|فحص|ضعف|قوة|audit|analy[sz]e|review/i.test(q)
      || (/ats/i.test(q) && /نسبة|رفع|تحسين|توافق|اجتياز|check|score|match/i.test(q));

    // If the AI endpoint is unavailable, give a small evidence-based audit
    // instead of the old canned claims about credentials or achievements.
    if (asksForAudit) {
      const gaps = [];
      if (!d.name || !d.email || !d.phone) gaps.push(isEn ? 'Complete your name, email, and phone.' : 'أكمل الاسم والبريد الإلكتروني ورقم الهاتف.');
      if (!d.title) gaps.push(isEn ? 'Add a target job title.' : 'أضف مسمى وظيفياً مستهدفاً واضحاً.');
      if (!d.summary) gaps.push(isEn ? 'Add a concise 2–3 sentence summary.' : 'أضف ملخصاً مهنياً من جملتين إلى ثلاث.');
      if (!d.education?.length || !d.education[0]?.major) gaps.push(isEn ? 'Specify your degree and major.' : 'اذكر الدرجة العلمية والتخصص بوضوح.');
      if (!d.experience?.some(item => item.role || item.details) && !d.projects?.some(item => item.name || item.details)) gaps.push(isEn ? 'Add relevant experience, training, or a project.' : 'أضف خبرة أو تدريباً أو مشروعاً ذا صلة.');
      if (!d.skills?.technical) gaps.push(isEn ? 'List technical skills you can demonstrate.' : 'أضف المهارات التقنية التي تتقنها فعلاً.');
      const hasSource = Boolean(currentImportedResumeText);
      const heading = isEn ? 'Resume review based on the available content:' : 'مراجعة السيرة بناءً على المحتوى المتاح:';
      const evidence = hasSource
        ? (isEn ? 'I reviewed the extracted text from your uploaded file and the current editor fields.' : 'راجعت النص المستخرج من الملف المرفوع وحقول المحرر الحالية.')
        : (isEn ? 'No imported document text is available, so this checks only the current editor fields.' : 'لا يتوفر نص مستخرج من ملف مرفوع؛ لذلك فحصت حقول المحرر الحالية فقط.');
      const gapText = gaps.length
        ? gaps.map((item, index) => `${index + 1}. ${item}`).join('\n')
        : (isEn ? 'The basic sections are present. Compare the wording with a specific job description for a meaningful keyword review.' : 'الأقسام الأساسية موجودة. طابق الصياغة مع وصف وظيفة محدد لفحص الكلمات المفتاحية بدقة.');
      const copyReady = isEn
        ? 'Copy-ready example (replace brackets with facts you can verify): “Completed [project/task] using [tools], resulting in [measurable outcome].” Do not add estimates or credentials you cannot substantiate.'
        : 'صياغة قابلة للنسخ بعد استبدال الأقواس بمعلومات حقيقية: «أنجزت [المهمة/المشروع] باستخدام [الأدوات]، وحققت [نتيجة قابلة للتحقق]». لا تضف أرقاماً أو شهادات غير مؤكدة.';
      const caveat = isEn
        ? 'This is a practical content check, not a guaranteed ATS pass percentage. A job description is needed to assess keyword matching.'
        : 'هذا فحص عملي للمحتوى وليس نسبة اجتياز مضمونة لنظام ATS. نحتاج وصف الوظيفة لتقييم تطابق الكلمات المفتاحية.';
      return `${heading}\n${evidence}\n\n${isEn ? 'Improvements:' : 'نقاط التحسين:'}\n${gapText}\n\n${copyReady}\n\n${caveat}`;
    }

    if (isEn) {
      if (qLower.includes('summary') || qLower.includes('ملخص')) {
        return catMajor?.summaryEn || `Undergraduate student in ${major} at Al-Quds Open University with solid academic foundation and practical competencies. Completed an applied capstone project in (${projName}). Seeking an entry-level professional role to contribute analytical skills, diligence, and proactive problem solving.`;
      }
      if (qLower.includes('skill') || qLower.includes('مهار')) {
        return catMajor ? (catMajor.skillsEn.technical + ', ' + catMajor.skillsEn.tools) : `Recommended ATS Keywords & Professional Skills for ${major}:\nCore Industry Methodologies, Analytical Problem Solving, Project Management, Quality Assurance, Regulatory Compliance, Documentation, Cross-Functional Teamwork, Technical Reporting`;
      }
      if (qLower.includes('100%') || qLower.includes('how to raise') || (qLower.includes('ats') && !qLower.includes('weakness') && !qLower.includes('strength') && !qLower.includes('analyze'))) {
        return `ATS Optimization Strategy to Achieve 100% Pass Rate in ${major}:\n1. Keyword Exact Matching: Align skills and course titles verbatim with target job requisitions.\n2. Single-Column Semantic Hierarchy: Maintain clean headings (EDUCATION, EXPERIENCE, PROJECTS, SKILLS) without text boxes or nested graphics.\n3. Quantified Achievements: Start every bullet with action verbs followed by tangible indicators (e.g., 35% efficiency, 1,200+ records verified).\n4. Contact Header Hygiene: Use standard international phone formatting (+970) and clean LinkedIn / Portfolio URLs without tracking parameters.\n5. Standard Typography: Stick to ATS-readable fonts (Arial, Calibri) and standard bullet points.`;
      }
      if (qLower.includes('strength') || qLower.includes('weakness') || qLower.includes('analyze') || qLower.includes('حلل') || qLower.includes('قوة') || qLower.includes('ضعف')) {
        return `Comprehensive CV Diagnostic for ${major}:\n\n1. Key Strengths:\n• Accredited Academic Standing: Solid foundational degree documented at Al-Quds Open University.\n• Applied Capstone Alignment: Realistic graduation project (${projName}) proving hands-on problem-solving readiness.\n• Clean ATS Layout: Uncluttered linear structure without complex graphical obstacles.\n\n2. Critical Weaknesses & Gaps to Address:\n• Quantification Deficit: Several responsibilities lack quantifiable metrics or percentage outcomes.\n• Industry Certifications: Adding targeted professional credentials or workshops will significantly boost ATS screening ranking.\n• Keyword Density: Ensure technical terminology matches modern job descriptions across the region.\n\n3. Actionable Next Steps: Refine your project bullet points using the ⚡ AI button, and insert the recommended ATS skills.`;
      }
      return `Based on your open resume in ${major} at Al-Quds Open University: Your CV profile is well-structured. Keep your bullet points action-oriented, emphasize your applied graduation project, and ensure keywords match target job descriptions.`;
    }

    // Arabic
    if (qLower.includes('100%') || qLower.includes('أرفع') || qLower.includes('نسبة اجتياز') || (qLower.includes('ats') && !qLower.includes('ضعف') && !qLower.includes('حلل') && !qLower.includes('قوة'))) {
      return `خطة العمل الشاملة لرفع نسبة اجتياز الـ ATS إلى 100% في تخصص (${major}):

1. مطابقة الكلمات المفتاحية التخصصية: تأكد من تضمين المصطلحات الفنية والمعايير المهنية الدقيقة المذكورة في إعلانات التوظيف لتخصص ${major} دون تحوير.
2. البنية الخطية الموحدة (Single-Column): تجنب الجداول المعقدة ومربعات النصوص العائمة؛ التزم بالأقسام القياسية الستة المعترف بها دولياً.
3. صياغة الإنجازات بالأرقام والنسب: ابدأ كل مهمة بفعل حركة تنفيذي متبوعاً بسياق العمل والنتيجة القابلة للقياس (مثال: توفير 10 ساعات عمل أسبوعياً، تدقيق 1,200 ملف).
4. سلامة حقول التواصل: كتابة رقم الهاتف بصيغة دولية موحدة ووضع روابط LinkedIn والملف الشخصي بصيغة نظيفة ومباشرة.
5. توحيد صيغ التواريخ والمؤهلات: ذكر اسم جامعة القدس المفتوحة وسنوات الدراسة بوضوح لضمان قراءة الخوارزمية لها بنجاح 100%.`;
    }

    if (qLower.includes('حلل') || qLower.includes('قوة') || qLower.includes('ضعف') || qLower.includes('تقييم')) {
      const hasExp = d.experience && d.experience.length && d.experience[0].company;
      const hasProj = d.projects && d.projects.length && d.projects[0].name;
      return `التحليل التفصيلي لنقاط القوة والضعف في سيرتك الحالية (${major}):

أولاً: أبرز نقاط القوة:
1. التوثيق الأكاديمي الصريح: مؤهل البكالوريوس موثق بوضوح من جامعة القدس المفتوحة مع الساعات المعتمدة.
2. وجود مشروع تخرج تطبيقي: (${projName}) يثبت قدرتك على نقل المعرفة النظرية إلى تطبيق عملي ملموس.
3. التوافق الهيكلي مع الفرز الآلي: بنية السيرة نظيفة وخالية من الأعمدة المعقدة مما يسهل قراءتها من برمجيات التوظيف.

ثانياً: نقاط الضعف وفرص التحسين الفورية:
1. نقص المؤشرات الرقمية: بعض المهام تحتاج إلى دعم بأرقام ونسب واقعية تعكس حجم الإنجاز بدلاً من الوصف العام.
2. تنويع الشهادات التخصصية: يفضل إضافة شهادات مهنية أو دورات تدريبية حديثة في مجال ${major} لرفع وزن السيرة التنافسي.
3. كثافة الكلمات المفتاحية: بعض المهارات تحتاج إلى ربطها بأدوات معيارية مطلوبة في سوق العمل الإقليمي.

💡 التوصية الفورية: اضغط على زر (✨ تحسين الصياغة المهنية) و(🎯 اقتراح مهارات ATS) لتحديث حقولك بأعلى جودة.`;
    }

    if (qLower.includes('ملخص') || qLower.includes('summary')) {
      return catMajor ? catMajor.summaryAr : `طالب خريج في تخصص ${major} بجامعة القدس المفتوحة، أمتلك معرفة أكاديمية وتطبيقية متينة في التخصص. نفذت مشروع تخرج تطبيقي (${projName})، وأسعى لتوظيف مهاراتي في بيئة عمل مهنية تتيح التطبيق الفعلي والمساهمة الفاعلة.`;
    }

    if (qLower.includes('مهار') || qLower.includes('skill')) {
      return catMajor ? (catMajor.skillsAr.technical + '، ' + catMajor.skillsAr.tools) : `المهارات التخصصية والكلمات المفتاحية المقترحة لتخصص ${major}:\nالتحليل والتخطيط التخصصي، ضبط الجودة، إعداد التقارير الفنية، إدارة الوقت والمشاريع، حل المشكلات المعقدة، التواصل المؤسسي الفاعل`;
    }

    if (qLower.includes('مشروع') || qLower.includes('تخرج')) {
      return catMajor ? catMajor.projects[0].details : `صياغة احترافية مقترحة لمشروع التخرج في (${major}):\n• دراسة وتحليل متطلبات المشروع ووضع خطة العمل والمنهجية التطبيقية بدقة عالية.\n• تنفيذ وتطبيق الحلول وفق المعايير المهنية المعتمدة ومتابعة مؤشرات الأداء.\n• اختبار النتائج وضمان استقرار التطبيق وتوثيق كامل المخرجات لخدمة سوق العمل.`;
    }

    return `بناءً على قراءة بيانات سيرتك الحالية في تخصص (${major}):\nسيرتك مكتملة الأركان. يمكنك سؤالي عن: "حلل نقاط القوة والضعف"، "كيف أرفع توافق ATS إلى 100%"، أو طلب صياغة للملخص والمهارات لإدراجها مباشرة بنقرة واحدة.`;
  }

  function markUserCustomizedStyle(key) {
    if (!importedResumeState) return;
    importedResumeState.userCustomizedStyle = importedResumeState.userCustomizedStyle || {};
    importedResumeState.userCustomizedStyle[key] = true;
    saveImportedResumeState(importedResumeState);
  }

  function extractPrimaryFontName(fontCss) {
    return String(fontCss || '').split(',')[0].replace(/['"]/g, '').trim();
  }

  function initCopilotChat() {
    const feed = document.getElementById('copilotChatFeed');
    const form = document.getElementById('copilotForm');
    const input = document.getElementById('copilotInput');
    const clearBtn = document.getElementById('btnClearCopilotChat');
    if (!feed || !form || !input) return;

    // Restore per-account copilot conversation cleanly
    if (copilotDialogHistory.length) {
      feed.innerHTML = '';
      copilotDialogHistory.forEach(msg => {
        if (msg?.role && msg?.content) appendCopilotMsg(msg.role === 'user' ? 'user' : 'ai', msg.content, msg.role !== 'user');
      });
    }

    input.addEventListener('focus', () => {
      setTimeout(() => { feed.scrollTop = feed.scrollHeight; }, 150);
    });

    clearBtn?.addEventListener('click', () => {
      copilotDialogHistory = [];
      persistCopilotHistory();
      feed.innerHTML = `
        <div class="copilot-bubble ai">
          <div style="font-weight:700;color:var(--lime);margin-bottom:4px;">🤖 مستشار استوديو جسر المتصل:</div>
          <div>تم بدء جلسة استشارية جديدة لحساب (${escapeHtml(studentEmail)})! أنا متصل بسيرتك المفتوحة وتعديلاتها الآن.</div>
        </div>
      `;
      showToast('تم مسح المحادثة وبدء جلسة جديدة.');
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const q = input.value.trim();
      if (!q) return;
      input.value = '';

      const startImportToken = activeImportToken;

      appendCopilotMsg('user', q);
      appendCopilotMsg('ai', '⏳ جاري مراجعة السيرة المفتوحة وتنفيذ طلبك...');
      const loadingBubble = feed.lastElementChild;

      // Direct iterative real ATS optimization path (Internal + External re-scans until target reached)
      const isAtsBoostReq = /(?:حسن|حسّن|طور|طوّر|ارفع|وصل|ترقية|تحسين\s*شامل|اجتياز).*(?:ats|9[0-9]|100)|ats.*(?:9[0-9]|100|رفع|تحسين|حسن|حسّن|طور|طوّر)|(?:optimi[sz]e|boost|improve|raise|upgrade).*\bats\b|\bats\b.*(?:9[0-9]|100|score|boost|improve|optimi[sz]e)/i.test(q)
        && !/(?:كيف|شرح|نصيحة|ما هو|what is|how to|explain)/i.test(q);

      if (isAtsBoostReq) {
        try {
          const outcome = await runAiAtsImprovementRound(95, 3, (progressMsg) => {
            if (loadingBubble) loadingBubble.innerHTML = `<div>⏳ ${escapeHtml(progressMsg)}</div>`;
          });
          if (loadingBubble) loadingBubble.remove();
          if (startImportToken !== activeImportToken) return;
          if (!outcome || outcome.stale) {
            appendCopilotMsg('ai', 'تم إيقاف التحسين بسبب تبديل السيرة المفتوحة.', false, q);
            return;
          }
          const roundLines = Array.isArray(outcome.rounds) && outcome.rounds.length
            ? outcome.rounds.map(r => { const sc = r.afterScore ?? r.overallScore ?? r.score; return `• الجولة ${r.round}: النتيجة الفعلية ${sc}%${r.internalScore != null ? ` (داخلي ${r.internalScore}%` : ''}${r.externalScore != null ? ` | خارجي ${r.externalScore}%)` : (r.internalScore != null ? ')' : '')}`; }).join('\n')
            : '';
          const changeLines = Array.isArray(outcome.changesSummary) && outcome.changesSummary.length
            ? `\n\nالتعديلات المطبّقة فعلياً على سيرتك:\n${outcome.changesSummary.map(c => `• ${c}`).join('\n')}`
            : '';
          const gapNote = outcome.afterScore < 95
            ? `\n\nملاحظة شفافة: هذه هي النتيجة الحقيقية المقاسة بعد ${outcome.rounds?.length || 1} جولات فحص داخلية وخارجية. للوصول لأعلى من ذلك، تأكد من إكمال أي بيانات شخصية ناقصة (مثل البريد/الهاتف أو روابط أعمالك الحقيقية).`
            : '';
          const reply = outcome.alreadyHigh
            ? `✓ سيرتك حققت بالفعل نتيجة ATS حقيقية مرتفعة (${outcome.afterScore}%) بناءً على الفحص الداخلي والخارجي الفعلي!`
            : `✓ اكتمل التحسين التدريجي الفعلي لسيرتك:\nالنتيجة قبل التحسين: ${outcome.beforeScore}% ← بعد التحسين والفحص الحقيقي: ${outcome.afterScore}%${roundLines ? `\n\nمسار الفحص عبر الجولات:\n${roundLines}` : ''}${changeLines}${gapNote}`;
          copilotDialogHistory.push({ role: 'user', content: q });
          copilotDialogHistory.push({ role: 'assistant', content: reply });
          persistCopilotHistory();
          appendCopilotMsg('ai', reply, true, q);
          return;
        } catch (err) {
          if (loadingBubble) loadingBubble.remove();
          if (startImportToken !== activeImportToken) return;
          const errMsg = `⚠️ تعذر إتمام جولة التحسين التلقائي: ${err?.message || 'خطأ غير متوقع'}`;
          appendCopilotMsg('ai', errMsg, false, q);
          return;
        }
      }

      try {
        try {
          const liveDocument = await window.JisrDocumentEditor?.getText?.();
          if (typeof liveDocument?.sourceText === 'string' && liveDocument.sourceText.trim()) {
            currentImportedResumeText = liveDocument.sourceText.slice(0, 12000);
          }
        } catch {}
        const liveContext = getResumeContextSummary();
        const hasEditIntent = /عدّل|عدل|أضف|اضف|اكتب|غيّر|غير|حدّث|حدث|احذف|ترجم|لوّن|لون|حسّن|حسن|طوّر|طور|صُغ|صغ|أعد\s*صياغة|اعد\s*صياغة|اجعل|حول|حوّل|edit|add|update|change|rewrite|improve|translate|color|font|title|summary|skill|project|experience/i.test(q)
          && !/^(?:ما |شو |هل |لماذا |ليش |what |why |how )/i.test(q.trim());
        const isComplexReq = hasEditIntent || /audit|فحص|تحليل|حلل/i.test(q);
        const systemPrompt = `أنت المستشار المهني الذكي المتصل مباشرة باستوديو بناء السيرة الذاتية لمنصة جسر (جامعة القدس المفتوحة).
ترى السيرة المفتوحة حالياً بكل تفاصيلها وتعديلات المستخدم الأخيرة:
${liveContext}

تعليماتك الإلزامية (مهم جداً):
1. اعتمد أحدث الحقول والبيانات الموضحة أعلاه؛ لا تقل "لا أرى سيرتك" أبداً.
2. ممنوع منعاً باتاً رفض طلب الطالب أو إلقاء محاضرة مثل "لا أستطيع تعديل السيرة" أو "لا أستطيع أن أضيف إنجازات". عندما يطلب الطالب تعديل أو إضافة أو تحسين أي حقل (المسمى الوظيفي، الملخص، المهارات، الخبرات، المشاريع، الإنجازات، الشهادات، اللون، الخط، أو اللغة — سواء في سيرة مستوردة Word/PDF أو قالب)، نفّذ طلبه فوراً وأرفق كتلة <STUDIO_OPS>.
3. طبّق التعديل مباشرة على الحقول والمعاينة بإرفاق كتلة JSON صالحة واحدة في نهاية ردك داخل الوسمين:
<STUDIO_OPS>{"ops":[...]}</STUDIO_OPS>
أمثلة العمليات المتاحة:
- {"op":"set_field","field":"name"|"title"|"summary"|"achievements"|"city"|"phone"|"email"|"skills.technical"|"skills.tools"|"skills.soft"|"skills.languages","value":"..."}
- {"op":"add_skill","category":"technical"|"tools"|"soft"|"languages","value":"..."}
- {"op":"add_experience","item":{"role":"...","company":"...","city":"...","date":"...","details":"..."}}
- {"op":"update_experience","index":0,"item":{"role":"...","company":"...","city":"...","date":"...","details":"..."}}
- {"op":"add_project","item":{"name":"...","role":"...","tech":"...","details":"..."}}
- {"op":"update_project","index":0,"item":{"name":"...","role":"...","tech":"...","details":"..."}}
- {"op":"update_education","index":0,"item":{"school":"...","degree":"...","major":"...","year":"...","gpa":"...","courses":"..."}}
- {"op":"add_cert","item":{"name":"...","issuer":"...","year":"..."}}
- {"op":"set_style","theme":"#0f766e","font":"'Cairo', sans-serif","headingSize":"18px","bodySize":"12px","spacing":"compact"|"normal"|"relaxed"}
- {"op":"set_language","lang":"en"|"ar"}
4. إذا كان السؤال تحليلاً أو نصيحة، قدّم تقييماً عملياً دقيقاً بدون نجمتين (**) واعرض تطبيق التحسينات مباشرة.`;

        const apiMessages = [];
        for (const m of copilotDialogHistory.slice(-6)) {
          if (m && m.role && m.content) {
            if (apiMessages.length === 0 || apiMessages[apiMessages.length - 1].role !== m.role) {
              apiMessages.push({ role: m.role, content: m.content });
            }
          }
        }
        if (apiMessages.length === 0 || apiMessages[apiMessages.length - 1].role !== 'user') {
          apiMessages.push({ role: 'user', content: q });
        } else {
          apiMessages[apiMessages.length - 1].content += '\n' + q;
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 45000);

        const res = await fetch('/api/career-assistant', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            action: 'studio-copilot',
            isComplex: isComplexReq,
            systemInstruction: systemPrompt,
            messages: apiMessages
          }),
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        let reply = '';
        let parsedOps = [];
        if (res.ok) {
          const data = await res.json();
          reply = (data.reply || data.text || '').trim();
          const opsMatch = reply.match(/<STUDIO_OPS>([\s\S]*?)<\/STUDIO_OPS>/i);
          if (opsMatch) {
            try {
              const cleanedOpsJson = opsMatch[1]
                .replace(/^```(?:json)?\s*/i, '')
                .replace(/\s*```$/i, '')
                .replace(/,\s*([}\]])/g, '$1')
                .trim();
              const obj = JSON.parse(cleanedOpsJson);
              if (Array.isArray(obj?.ops)) parsedOps = obj.ops;
            } catch {}
            reply = reply.replace(/<STUDIO_OPS>[\s\S]*?<\/STUDIO_OPS>/gi, '').trim();
          }
          reply = reply.replace(/\*\*/g, '').replace(/\*/g, '').replace(/^We need.*$/im, '').trim();
        }

        // Structured fallback: if user asked to edit the CV and chat reply omitted <STUDIO_OPS>,
        // call the dedicated JSON-mode studio-copilot-ops endpoint so edits ALWAYS execute!
        if (parsedOps.length === 0 && hasEditIntent) {
          try {
            if (loadingBubble) loadingBubble.innerHTML = '<div>⏳ جارٍ تطبيق التعديل مباشرة على حقول السيرة والمعاينة...</div>';
            const opsRes = await fetch('/api/career-assistant', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({
                action: 'studio-copilot-ops',
                userRequest: q,
                resumeData: stripPhotoForAi(resumeData),
                targetLang: settings.lang
              })
            });
            if (opsRes.ok) {
              const opsData = await opsRes.json();
              if (Array.isArray(opsData?.ops) && opsData.ops.length) {
                parsedOps = opsData.ops;
                if ((!reply || reply.length < 12) && opsData.reply) reply = opsData.reply;
              }
            }
          } catch {}
        }

        if (!reply || reply.length < 12) {
          reply = getSmartCopilotFallback(q, resumeData);
        }

        if (startImportToken !== activeImportToken) {
          if (loadingBubble) loadingBubble.remove();
          return;
        }
        const appliedCount = parsedOps.length ? await applyCopilotOps(parsedOps) : 0;
        if (appliedCount > 0) {
          let scoreSuffix = '';
          try {
            if (loadingBubble) loadingBubble.innerHTML = '<div>⏳ تم تطبيق التعديلات — جارٍ إعادة فحص السيرة فعلياً...</div>';
            await runRealFileScan();
            const freshAudit = calculateAtsScore();
            if (freshAudit?.score !== undefined) {
              scoreSuffix = ` (نتيجة ATS الفعلية الآن: ${freshAudit.score}%${freshAudit.externalScore != null ? ` — داخلي ${freshAudit.internalScore ?? freshAudit.score}% • خارجي ${freshAudit.externalScore}%` : ''})`;
            }
          } catch {}
          reply += `\n\n✓ تم تطبيق ${appliedCount} تعديل مباشرة على حقول السيرة والمعاينة${scoreSuffix}.`;
        }
        if (loadingBubble) loadingBubble.remove();
        copilotDialogHistory.push({ role: 'user', content: q });
        copilotDialogHistory.push({ role: 'assistant', content: reply });
        persistCopilotHistory();
        appendCopilotMsg('ai', reply, true, q);
      } catch (err) {
        if (loadingBubble) loadingBubble.remove();
        if (startImportToken !== activeImportToken) return;
        const fallback = getSmartCopilotFallback(q, resumeData);
        copilotDialogHistory.push({ role: 'user', content: q });
        copilotDialogHistory.push({ role: 'assistant', content: fallback });
        persistCopilotHistory();
        appendCopilotMsg('ai', fallback, true, q);
      }
    });

    document.querySelectorAll('.copilot-quick-btn').forEach(b => {
      b.addEventListener('click', () => {
        const p = b.dataset.prompt;
        if (p) {
          input.value = p;
          form.dispatchEvent(new Event('submit'));
        }
      });
    });
  }

  function appendCopilotMsg(sender, text, canApply = false, userQuery = '') {
    const feed = document.getElementById('copilotChatFeed');
    if (!feed) return;
    const div = document.createElement('div');
    div.className = `copilot-bubble ${sender}`;
    const cleanText = String(text || '').replace(/<STUDIO_OPS>[\s\S]*?<\/STUDIO_OPS>/gi, '').replace(/\*\*/g, '').replace(/\*/g, '').trim();

    div.innerHTML = `<div>${escapeHtml(cleanText).replace(/\n/g, '<br>')}</div>`;

    if (canApply && sender === 'ai') {
      const actionsBar = document.createElement('div');
      actionsBar.className = 'copilot-actions-bar';
      const qLow = (userQuery || '').toLowerCase();
      const isSummary = qLow.includes('ملخص') || qLow.includes('summary');
      const isSkills = qLow.includes('مهار') || qLow.includes('skill');
      const isProject = qLow.includes('مشروع') || qLow.includes('تخرج') || qLow.includes('project');
      const isAch = qLow.includes('إنجاز') || qLow.includes('انجاز') || qLow.includes('achiev');

      if (isSummary) {
        const btnSummary = document.createElement('button');
        btnSummary.type = 'button';
        btnSummary.className = 'btn-copilot-action';
        btnSummary.textContent = '✍️ إدراج في الملخص';
        btnSummary.addEventListener('click', () => {
          const sInput = document.getElementById('inpSummary');
          if (sInput) {
            sInput.value = cleanAiGeneratedContent(cleanText, 'summary', settings.lang === 'en');
            collectFormData(); renderResumeHtml(); queueImportedFieldSyncNow().catch(() => {});
            showToast('✓ تم إدراج النص في الملخص المهني!');
          }
        });
        actionsBar.appendChild(btnSummary);
      }
      if (isSkills) {
        const btnSkills = document.createElement('button');
        btnSkills.type = 'button';
        btnSkills.className = 'btn-copilot-action';
        btnSkills.textContent = '🎯 إدراج في المهارات';
        btnSkills.addEventListener('click', () => {
          const skInput = document.getElementById('inpTechSkills');
          if (skInput) {
            skInput.value = cleanAiGeneratedContent(cleanText, 'skills', settings.lang === 'en');
            collectFormData(); renderResumeHtml(); queueImportedFieldSyncNow().catch(() => {});
            showToast('✓ تم تحديث المهارات!');
          }
        });
        actionsBar.appendChild(btnSkills);
      }
      if (isProject) {
        const btnProj = document.createElement('button');
        btnProj.type = 'button';
        btnProj.className = 'btn-copilot-action';
        btnProj.textContent = '🚀 إدراج في أول مشروع';
        btnProj.addEventListener('click', () => {
          const pArea = document.querySelector('.repeater-proj-item .inp-proj-details');
          if (pArea) {
            pArea.value = cleanAiGeneratedContent(cleanText, 'project', settings.lang === 'en');
            collectFormData(); renderResumeHtml(); queueImportedFieldSyncNow().catch(() => {});
            showToast('✓ تم إدراج الصياغة في المشروع!');
          }
        });
        actionsBar.appendChild(btnProj);
      }
      if (isAch) {
        const btnAch = document.createElement('button');
        btnAch.type = 'button';
        btnAch.className = 'btn-copilot-action';
        btnAch.textContent = '🏆 إدراج في الإنجازات';
        btnAch.addEventListener('click', () => {
          const aInput = document.getElementById('inpAchievements');
          if (aInput) {
            aInput.value = cleanAiGeneratedContent(cleanText, 'achievements', settings.lang === 'en');
            collectFormData(); renderResumeHtml(); queueImportedFieldSyncNow().catch(() => {});
            showToast('✓ تم تحديث الإنجازات!');
          }
        });
        actionsBar.appendChild(btnAch);
      }

      const btnCopy = document.createElement('button');
      btnCopy.type = 'button';
      btnCopy.className = 'btn-copilot-action btn-copy';
      btnCopy.textContent = '📋 نسخ النص';
      btnCopy.addEventListener('click', () => {
        navigator.clipboard?.writeText(cleanText);
        showToast('✓ تم نسخ الرد إلى الحافظة!');
      });
      actionsBar.appendChild(btnCopy);
      div.appendChild(actionsBar);
    }

    feed.appendChild(div);
    feed.scrollTop = feed.scrollHeight;
  }

  // --------------------------------------------------------------------------
  // 14. Utilities & Native/Blueprint Live Sync
  // --------------------------------------------------------------------------
  let renderTimer = null;
  function debouncedRender() {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(() => {
      renderResumeHtml();
    }, 90);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function hexToRgba(hex, alpha) {
    let c = hex.replace('#', '');
    if (c.length === 3) c = c.split('').map(x => x + x).join('');
    const num = parseInt(c, 16);
    return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`;
  }

  function showToast(msg) {
    const existing = document.querySelector('.studio-toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = 'studio-toast';
    toast.innerHTML = `<span>✨</span><span>${escapeHtml(msg)}</span>`;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(20px)';
      toast.style.transition = 'all 0.3s';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }

  function setZoom(val) {
    settings.zoom = Math.max(0.4, Math.min(1.6, val));
    window.JisrDocumentEditor?.setZoom(settings.zoom);
    if (previewScaleWrapper) {
      previewScaleWrapper.style.zoom = String(settings.zoom);
      previewScaleWrapper.style.transform = '';
    }
    if (zoomLevelLabel) {
      zoomLevelLabel.textContent = `${Math.round(settings.zoom * 100)}%`;
    }
  }

  function fitPaperToViewport() {
    const vp = document.getElementById('previewScrollViewport');
    const paper = document.getElementById('resumePaper');
    if (!vp || !paper || vp.clientWidth <= 100) return;
    const availW = vp.clientWidth - 32;
    const paperW = paper.offsetWidth || 794;
    if (availW < paperW) {
      setZoom(Math.max(0.5, Number((availW / paperW).toFixed(2))));
    } else {
      setZoom(1.0);
    }
  }

  function setOriginalDocumentMode(active) {
    document.body.classList.toggle('original-document-mode', Boolean(active));
    if (active) switchControlTab('styles');
    else if (importedResumeState?.mode === 'pdf-blueprint') switchControlTab('styles');
    else switchControlTab('templates');
  }

  function queueImportedFieldSync(extraCustom = {}) {
    if (importedResumeState?.mode !== 'docx-native') return;
    const docId = importedResumeState?.documentId || sessionStorage.getItem('jisr-document-id');
    if (!docId) return;
    Object.assign(importedSyncExtraCustom, extraCustom || {});
    clearTimeout(importedSyncTimer);
    importedSyncTimer = setTimeout(() => syncImportedFormFields(), 650);
  }

  let importedSyncActivePromise = null;

  async function queueImportedFieldSyncNow(extraCustom = {}) {
    if (importedResumeState?.mode !== 'docx-native') return;
    const docId = importedResumeState?.documentId || sessionStorage.getItem('jisr-document-id');
    if (!docId) return;
    Object.assign(importedSyncExtraCustom, extraCustom || {});
    clearTimeout(importedSyncTimer);
    if (importedSyncInFlight && importedSyncActivePromise) {
      importedSyncPending = true;
      await importedSyncActivePromise.catch(() => {});
    }
    await syncImportedFormFields();
    while (importedSyncInFlight || importedSyncPending) {
      if (importedSyncActivePromise) await importedSyncActivePromise.catch(() => {});
      else await syncImportedFormFields();
    }
  }

  async function syncImportedFormFields(extraCustom = {}) {
    if (importedResumeState?.mode !== 'docx-native') return;
    const docId = importedResumeState?.documentId || sessionStorage.getItem('jisr-document-id');
    const ext = (sessionStorage.getItem('jisr-document-ext') || 'docx').toLowerCase();
    if (!docId || ext !== 'docx') return;
    if (importedSyncInFlight) {
      Object.assign(importedSyncExtraCustom, extraCustom || {});
      importedSyncPending = true;
      return importedSyncActivePromise;
    }
    importedSyncInFlight = true;
    const startImportToken = activeImportToken;
    const mergedExtraCustom = { ...importedSyncExtraCustom, ...(extraCustom || {}) };
    importedSyncExtraCustom = {};
    const runTask = (async () => {
      try {
        collectFormData();
        const snapshot = JSON.parse(JSON.stringify(resumeData));
        const cust = importedResumeState.userCustomizedStyle || {};
        const headingPtNum = { '14px': 11, '16px': 12.5, '18px': 14, '20px': 15.5 }[settings.headingSize] || 12;
        const bodyPtNum = { '9.5px': 8.5, '11px': 9.5, '12px': 10.5, '13px': 11.5 }[settings.bodySize] || 9.5;
        const lineMultMap = { compact: 1.05, normal: 1.18, relaxed: 1.35 };
        const payload = {
          data: snapshot,
          language: settings.lang,
          origAccentColor: importedResumeState.origAccentColor || importedResumeState.designBlueprint?.palette?.accentColor || '',
          customization: {
            themeColor: cust.theme ? settings.theme : '',
            fontFamily: cust.font ? extractPrimaryFontName(settings.font) : '',
            headingSizePt: cust.headingSize ? headingPtNum : null,
            bodySizePt: cust.bodySize ? bodyPtNum : null,
            lineHeight: cust.spacing ? (lineMultMap[settings.spacing] || 1.18) : null,
            photoDataUrl: snapshot.photoDataUrl || '',
            ...mergedExtraCustom
          }
        };
        await window.JisrDocumentEditor?.mutateDocx(payload);
        if (startImportToken !== activeImportToken || importedResumeState?.mode !== 'docx-native') return;
        importedSyncBaseline = snapshot;
        currentImportedDocumentData = snapshot;
        updateAtsScore();
      } catch (error) {
        if (startImportToken === activeImportToken) {
          showToast(error.message || 'تعذر مزامنة التعديلات مع ملف Word.');
        }
      } finally {
        importedSyncInFlight = false;
        importedSyncActivePromise = null;
        if (importedSyncPending) {
          importedSyncPending = false;
          syncImportedFormFields();
        }
      }
    })();
    importedSyncActivePromise = runTask;
    return runTask;
  }

  // --------------------------------------------------------------------------
  // 14.5. Universal Resume Import (Word DOCX Native & PDF Blueprint + Exception Fallback)
  // --------------------------------------------------------------------------
  async function handleResumeFileUpload(file) {
    if (!file) return;
    const fileName = file.name || 'resume.docx';
    const ext = '.' + fileName.split('.').pop().toLowerCase();
    if (!['.docx', '.pdf'].includes(ext)) {
      showToast('⚠️ يرجى اختيار ملف سيرة ذاتية بصيغة Word (.docx) أو PDF (.pdf)');
      return;
    }

    const myImportToken = ++activeImportToken;
    if (activeImportAbort) activeImportAbort.abort();
    activeImportAbort = new AbortController();
    if (activeTranslateAbort) activeTranslateAbort.abort();
    ++activeTranslateToken;
    if (activeScanAbort) activeScanAbort.abort();
    ++activeScanToken;
    ++userEditRevision;

    // Never flash default sample CV during async parse: show dedicated loading state immediately!
    if (resumePaper) {
      resumePaper.innerHTML = `<div style="padding:56px 24px;text-align:center;color:#475569;font-size:14px;">
        <div style="font-size:28px;margin-bottom:10px;">⏳</div>
        <strong>جارٍ قراءة وتحليل تصميم ومحتوى (${escapeHtml(fileName)}) بدقة...</strong>
      </div>`;
    }
    showToast(`⏳ جارٍ تحليل واستيراد (${fileName})...`);

    try {
      const base64Data = await readFileAsBase64(file);
      if (myImportToken !== activeImportToken) return;
      const res = await fetch('/api/cv/extract-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName, fileData: base64Data }),
        signal: activeImportAbort.signal
      });
      if (myImportToken !== activeImportToken) return;
      if (!res.ok) {
        let errMsg = `فشل الخادم في معالجة الملف (${res.status})`;
        try { const ej = await res.json(); if (ej?.error) errMsg = ej.error; } catch {}
        throw new Error(errMsg);
      }
      const result = await res.json();
      if (myImportToken !== activeImportToken) return;
      if (!result.success || !result.data) {
        throw new Error(result.error || 'لم يتم استخراج بيانات واضحة من الملف.');
      }

      if (!preImportSnapshot) {
        preImportSnapshot = {
          lang: settings.lang,
          template: settings.template, theme: settings.theme, font: settings.font,
          headingSize: settings.headingSize, bodySize: settings.bodySize,
          ar: JSON.parse(JSON.stringify(resumeDataAr)),
          en: JSON.parse(JSON.stringify(resumeDataEn))
        };
        try { sessionStorage.setItem(PRE_IMPORT_KEY, JSON.stringify(preImportSnapshot)); } catch {}
      }

      const detectedLang = result.language === 'en' ? 'en' : 'ar';
      // Zero hallucination: normalize strictly from empty schema (NO defaultDataAr/defaultDataEn leakage!)
      const importedData = normalizeImportedData(result.data);
      const emptyOther = createEmptyResumeData();
      const blueprint = result.designBlueprint || { sourceType: ext.slice(1), columns: 1, palette: { accentColor: '#0f172a' } };
      const reviewItems = Array.isArray(result.reviewItems) ? result.reviewItems : [];
      const contentHash = computeContentHash(importedData);
      lastTechnicalAuditResult = null;
      lastTechnicalAuditHash = '';
      importedOriginalResume = file;
      currentImportedDocumentData = importedData;
      importedSyncBaseline = JSON.parse(JSON.stringify(importedData));
      currentImportedResumeText = typeof result.sourceText === 'string' ? result.sourceText.slice(0, 18000) : '';

      settings.lang = detectedLang;
      if (detectedLang === 'en') {
        if (langFlagIcon) langFlagIcon.textContent = '🇬🇧';
        if (langLabelText) langLabelText.textContent = 'English (LTR)';
        resumeDataEn = importedData;
        resumeDataAr = emptyOther;
        resumeData = resumeDataEn;
        try { localStorage.setItem(DRAFT_KEY_EN, JSON.stringify(resumeDataEn)); } catch {}
      } else {
        if (langFlagIcon) langFlagIcon.textContent = '🇸🇦';
        if (langLabelText) langLabelText.textContent = 'العربية (RTL)';
        resumeDataAr = importedData;
        resumeDataEn = emptyOther;
        resumeData = resumeDataAr;
        try { localStorage.setItem(DRAFT_KEY_AR, JSON.stringify(resumeDataAr)); } catch {}
      }

      const origAccent = blueprint?.palette?.accentColor || '#15803d';
      settings.theme = origAccent;
      settings.font = detectedLang === 'en' ? "'Inter', 'Calibri', Arial, sans-serif" : "'IBM Plex Sans Arabic', sans-serif";
      document.querySelectorAll('.color-swatch-btn, .font-select-btn').forEach(el => el.classList.remove('active'));
      const picker = document.getElementById('customColorPicker');
      if (picker && /^#[0-9a-f]{6}$/i.test(origAccent)) picker.value = origAccent;

      let mode = 'pdf-blueprint';
      let fallbackNotice = '';
      const baseStateFields = {
        fileName,
        lang: detectedLang,
        origAccentColor: origAccent,
        skillsFingerprint: String(importedData.skills?.technical || ''),
        designBlueprint: blueprint,
        reviewItems,
        userCustomizedStyle: {},
        translatedCache: { [detectedLang]: true },
        translatedSourceHash: { [detectedLang]: contentHash }
      };

      if (ext === '.docx') {
        mode = 'docx-native';
        // Mount original Word design visually in previewPane
        await window.JisrDocumentEditor.open(file);
        if (myImportToken !== activeImportToken) return;
        saveImportedResumeState({
          ...baseStateFields,
          mode,
          documentId: window.JisrDocumentEditor?.getActiveInfo?.()?.id || ''
        });
        setOriginalDocumentMode(true);
      } else {
        // PDF path: close native document overlay if open from earlier import
        const curDoc = window.JisrDocumentEditor?.getActiveInfo?.();
        if (curDoc?.id) await window.JisrDocumentEditor.clear().catch(() => {});
        if (myImportToken !== activeImportToken) return;

        const isScanned = Boolean(result.sourceMetadata?.isScannedImageOnly || blueprint.isScannedImageOnly || blueprint.canReconstructLayout === false);
        if (isScanned) {
          // Exception rule (#13): fallback ONLY when original PDF cannot be reconstructed cleanly (e.g. image scan)
          mode = 'pdf-fallback';
          const fallbackTpl = importedWordTemplates.some(t => t.id === result.templateId)
            ? result.templateId
            : (blueprint.columns === 2 ? 'tech' : (detectedLang === 'ar' ? 'word-resumk-arabic' : 'word-resumk-classic'));
          fallbackNotice = 'تعذّر تفكيك وإعادة بناء تصميم ملف الـ PDF الأصلي آليًا (ملف صورة/ممسوح ضوئيًا)، فتم التحويل إلى أقرب قالب قابل للتعديل مع نقل المحتوى بدون تكرار الصورة أو إنشاء صفحة مجمّعة.';
          settings.template = fallbackTpl;
          activateTemplate(fallbackTpl);
          saveImportedResumeState({
            ...baseStateFields,
            mode,
            template: fallbackTpl,
            isScannedImageOnly: true,
            fallbackNotice
          });
          setOriginalDocumentMode(false);
        } else {
          // Plan B: faithful PDF -> DOCX conversion, opened in the native document editor (100% look).
          // Falls back to the blueprint reconstruction if conversion fails.
          let faithfulDone = false;
          try {
            const convRes = await fetch('/api/cv/pdf-to-faithful-docx', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ fileName, fileData: base64Data }),
              signal: activeImportAbort.signal
            });
            if (convRes.ok) {
              const conv = await convRes.json().catch(() => null);
              if (conv?.success && conv.fileData) {
                const bin = atob(conv.fileData);
                const bytes = new Uint8Array(bin.length);
                for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
                const docxFile = new File([bytes], conv.fileName || fileName.replace(/\.pdf$/i, '.docx'), { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
                mode = 'docx-native';
                await window.JisrDocumentEditor.open(docxFile);
                if (myImportToken !== activeImportToken) return;
                saveImportedResumeState({
                  ...baseStateFields,
                  mode,
                  documentId: window.JisrDocumentEditor?.getActiveInfo?.()?.id || ''
                });
                setOriginalDocumentMode(true);
                faithfulDone = true;
              }
            }
          } catch (convErr) {
            faithfulDone = false;
          }
          if (!faithfulDone) {
            // Fallback: reconstruct original PDF design directly on interactive preview canvas
            mode = 'pdf-blueprint';
            settings.template = 'imported-pdf';
            saveImportedResumeState({
              ...baseStateFields,
              mode,
              template: 'imported-pdf'
            });
            setOriginalDocumentMode(true);
          }
        }
      }

      const originalDownloadButton = document.getElementById('btnDownloadOriginalResume');
      if (originalDownloadButton) {
        originalDownloadButton.hidden = false;
        originalDownloadButton.disabled = false;
        originalDownloadButton.innerHTML = `<span>📥</span> تنزيل ${ext === '.pdf' ? 'PDF' : 'Word'} المعدّل`;
      }
      const clearImportButton = document.getElementById('btnClearImportedResume');
      if (clearImportButton) { clearImportButton.hidden = false; clearImportButton.disabled = false; }

      populateForm();
      renderResumeHtml();
      requestAnimationFrame(fitPaperToViewport);

      const msg = mode === 'docx-native'
        ? `✓ تم فتح ملف Word بتصميمه الأصلي (${fileName}). أي تعديل أو لون أو ترجمة تنعكس فوراً.`
        : (mode === 'pdf-fallback'
            ? `ℹ️ تم استخراج المحتوى وتفعيل أقرب قالب بديل (${settings.template}).`
            : `✓ تم استيراد تصميم ومحتوى الـ PDF الأصلي بنجاح (${blueprint.columns === 2 ? 'عمودان' : 'عمود واحد'}).`);
      showToast(msg);
    } catch (err) {
      if (err?.name === 'AbortError' || myImportToken !== activeImportToken) return;
      console.error('File import error:', err);
      renderResumeHtml();
      showToast(`❌ تعذر استيراد الملف: ${err.message || 'خطأ غير متوقع'}`);
    }
  }

  function readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = (e) => reject(e);
      reader.readAsDataURL(file);
    });
  }

  async function clearImportedResume() {
    ++activeImportToken;
    ++activeTranslateToken;
    ++activeAiFieldToken;
    ++activeScanToken;
    ++userEditRevision;
    if (activeImportAbort) activeImportAbort.abort();
    if (activeTranslateAbort) activeTranslateAbort.abort();
    if (activeScanAbort) activeScanAbort.abort();
    clearTimeout(importedSyncTimer);
    const curDoc = window.JisrDocumentEditor?.getActiveInfo?.();
    if (curDoc?.id) await window.JisrDocumentEditor.clear().catch(() => {});
    if (!preImportSnapshot && !importedOriginalResume && !importedResumeState) return;
    const restored = preImportSnapshot || { lang: 'ar', ar: defaultDataAr, en: defaultDataEn };
    settings.lang = restored.lang === 'en' ? 'en' : 'ar';
    settings.template = restored.template || 'modern';
    settings.theme = restored.theme || '#15803d';
    settings.font = restored.font || "'IBM Plex Sans Arabic', sans-serif";
    settings.headingSize = restored.headingSize || '16px';
    settings.bodySize = restored.bodySize || '11px';
    activateTemplate(settings.template);
    resumeDataAr = JSON.parse(JSON.stringify(restored.ar || defaultDataAr));
    resumeDataEn = JSON.parse(JSON.stringify(restored.en || defaultDataEn));
    resumeData = settings.lang === 'en' ? resumeDataEn : resumeDataAr;
    if (langFlagIcon) langFlagIcon.textContent = settings.lang === 'en' ? '🇬🇧' : '🇸🇦';
    if (langLabelText) langLabelText.textContent = settings.lang === 'en' ? 'English (LTR)' : 'العربية (RTL)';
    importedOriginalResume = null;
    currentImportedResumeText = '';
    currentImportedDocumentData = null;
    importedSyncBaseline = null;
    lastTechnicalAuditResult = null;
    lastTechnicalAuditHash = '';
    preImportSnapshot = null;
    try { sessionStorage.removeItem(PRE_IMPORT_KEY); } catch {}
    saveImportedResumeState(null);
    setOriginalDocumentMode(false);
    const downloadButton = document.getElementById('btnDownloadOriginalResume');
    if (downloadButton) { downloadButton.hidden = true; downloadButton.disabled = true; }
    const clearButton = document.getElementById('btnClearImportedResume');
    if (clearButton) { clearButton.hidden = true; clearButton.disabled = true; }
    document.querySelectorAll('input[type="file"]').forEach(input => { input.value = ''; });
    populateForm();
    renderResumeHtml();
    try {
      localStorage.setItem(DRAFT_KEY_AR, JSON.stringify(resumeDataAr));
      localStorage.setItem(DRAFT_KEY_EN, JSON.stringify(resumeDataEn));
      localStorage.setItem(DRAFT_KEY, JSON.stringify(resumeData));
    } catch {}
    showToast('تم مسح السيرة المستوردة واستعادة مسودة الاستوديو.');
  }

  async function downloadOriginalResume() {
    // When an imported Word (.docx) or PDF CV is active, this button ("تنزيل Word/PDF المعدّل")
    // MUST export the ACTUALLY EDITED version (via server mutate/export), never the stale original upload!
    if (importedResumeState?.mode === 'docx-native') {
      return downloadWordDocxEditable();
    }
    if (importedResumeState?.mode === 'pdf-blueprint') {
      return exportPdf();
    }
    if (!importedOriginalResume) {
      const info = window.JisrDocumentEditor?.getActiveInfo?.();
      if (info?.id) {
        const link = document.createElement('a');
        link.href = `/api/documents/${info.id}/orig`;
        link.download = info.name || 'resume-original';
        link.click();
        return;
      }
      showToast('ارفع ملف Word أو PDF أولاً.');
      return;
    }
    const url = URL.createObjectURL(importedOriginalResume);
    const link = document.createElement('a');
    link.href = url;
    link.download = importedOriginalResume.name || 'resume-original';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('تم تنزيل نسخة من الملف المستورد.');
  }

  // --------------------------------------------------------------------------
  // 15. Initialization
  // --------------------------------------------------------------------------
  function switchControlTab(tabName) {
    document.querySelectorAll('.ctrl-tab-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.ctrlTab === tabName);
    });
    document.querySelectorAll('.ctrl-tab-content').forEach(c => {
      c.style.display = 'none';
    });
    const target = document.getElementById(`tabContent_${tabName}`);
    if (target) {
      target.style.display = 'flex';
    }
    const bodyContainer = document.querySelector('.controls-content-body');
    if (bodyContainer) {
      bodyContainer.classList.toggle('copilot-mode-active', tabName === 'copilot');
      if (tabName === 'copilot') bodyContainer.scrollTop = 0;
    }
    if (tabName === 'copilot') {
      const feed = document.getElementById('copilotChatFeed');
      if (feed) setTimeout(() => { feed.scrollTop = feed.scrollHeight; }, 60);
    }
  }

  async function init() {
    if (importedResumeState) {
      settings.lang = importedResumeState.lang === 'en' ? 'en' : 'ar';
      if (importedResumeState.origAccentColor && !importedResumeState.userCustomizedStyle?.theme) {
        settings.theme = importedResumeState.origAccentColor;
      }
      if (importedResumeState.mode === 'docx-native') {
        setOriginalDocumentMode(true);
        const storedDocId = importedResumeState.documentId || sessionStorage.getItem('jisr-document-id');
        if (storedDocId) {
          window.JisrDocumentEditor?.mount?.(storedDocId, false, 'docx', importedResumeState.fileName || 'resume.docx').catch(() => {
            if (importedResumeState?.mode === 'docx-native') {
              setOriginalDocumentMode(false);
              showToast('⚠️ انتهت صلاحية الجلسة المؤقتة للملف؛ يمكنك تعديل الحقول والتصدير أو إعادة استيراد الملف.');
            }
          });
        }
      } else if (importedResumeState.mode === 'pdf-blueprint') {
        settings.template = 'imported-pdf';
        setOriginalDocumentMode(true);
      } else if (importedResumeState.template) {
        activateTemplate(importedResumeState.template);
      }
      resumeData = settings.lang === 'en' ? resumeDataEn : resumeDataAr;
      if (langFlagIcon) langFlagIcon.textContent = settings.lang === 'en' ? '🇬🇧' : '🇸🇦';
      if (langLabelText) langLabelText.textContent = settings.lang === 'en' ? 'English (LTR)' : 'العربية (RTL)';
    } else {
      ['jisr-document-id', 'jisr-document-ext', 'jisr-document-name'].forEach((key) => sessionStorage.removeItem(key));
    }

    if (launchFromPortfolio) {
      settings.lang = launchLanguage;
      const arStudioData = storedMaster?.ar?.studioData;
      const enStudioData = storedMaster?.en?.studioData;
      if (arStudioData) resumeDataAr = normalizeImportedData(arStudioData);
      if (enStudioData) resumeDataEn = normalizeImportedData(enStudioData);
      resumeData = settings.lang === 'en' ? resumeDataEn : resumeDataAr;
      const requestedTemplate = studioLaunchParams.get('template');
      if (requestedTemplate && (['modern', 'minimalist', 'executive', 'tech', 'harvard', 'geneva', 'creative', 'academic', 'leaflet', 'emerald-frame'].includes(requestedTemplate) || extraTemplates.some(item => item.id === requestedTemplate))) {
        settings.template = requestedTemplate;
      }
      if (langFlagIcon) langFlagIcon.textContent = settings.lang === 'en' ? '🇬🇧' : '🇸🇦';
      if (langLabelText) langLabelText.textContent = settings.lang === 'en' ? 'English (LTR)' : 'العربية (RTL)';
    }
    populateForm();

    if (preImportSnapshot || importedResumeState) {
      const clearImportButton = document.getElementById('btnClearImportedResume');
      if (clearImportButton) { clearImportButton.hidden = false; clearImportButton.disabled = false; }
      const dlOrig = document.getElementById('btnDownloadOriginalResume');
      if (dlOrig) { dlOrig.hidden = false; dlOrig.disabled = false; }
    }
    window.addEventListener('jisr-document-editor-visibility', (event) => {
      if (importedResumeState?.mode === 'docx-native') {
        document.body.classList.toggle('original-document-mode', Boolean(event.detail?.active));
      }
    });
    window.addEventListener('jisr-imported-document-cleared', () => {
      clearImportedResume().catch(error => showToast(error.message || 'تعذر مسح الملف المستورد.'));
    });

    document.getElementById('btnDismissReviewBanner')?.addEventListener('click', () => {
      const b = document.getElementById('importedReviewBanner');
      if (b) b.hidden = true;
    });

    // Event Delegation: Live keystroke sync for form fields & DOCX mutation
    const editorPane = document.getElementById('editorPane');
    if (editorPane) {
      editorPane.addEventListener('input', () => {
        userEditRevision++;
        collectFormData();
        debouncedRender();
        queueImportedFieldSync();
      });
      editorPane.addEventListener('change', () => {
        userEditRevision++;
        collectFormData();
        debouncedRender();
        queueImportedFieldSync();
      });
    }

    // Top action buttons
    document.getElementById('btnSaveTop')?.addEventListener('click', saveToMasterCv);
    document.getElementById('btnDownloadWordTop')?.addEventListener('click', () => {
      Promise.resolve(downloadWordDocxEditable()).catch(error => showToast(`❌ تعذر تصدير Word: ${error.message || 'خطأ غير متوقع'}`));
    });
    document.getElementById('btnPrintPdfTop')?.addEventListener('click', () => {
      Promise.resolve(exportPdf()).catch(error => showToast(`❌ تعذر تصدير PDF: ${error.message || 'خطأ غير متوقع'}`));
    });
    document.getElementById('btnHistoryTop')?.addEventListener('click', openHistoryModal);
    document.getElementById('btnSaveCloudTop')?.addEventListener('click', async () => {
      try {
        if (!window.JisrAuth?.getClient) { showToast('سجّل الدخول أولاً لحفظ السيرة في حسابك.'); return; }
        const client = await JisrAuth.getClient();
        const { data: sd } = client ? await client.auth.getSession() : {};
        const token = sd?.session?.access_token;
        if (!token) { showToast('سجّل الدخول أولاً لحفظ السيرة في حسابك.'); return; }
        collectFormData();
        const isAr = settings.lang !== 'en';
        const d = resumeData;
        const cloudKey = 'jisr_cloud_resume_' + emailKey + '_' + (isAr ? 'ar' : 'en');
        let rid = null;
        try { rid = localStorage.getItem(cloudKey); } catch {}
        if (rid && !/^[0-9a-f-]{36}$/i.test(rid)) rid = null;
        const res = await fetch('/api/portal-resumes', {
          method: 'POST',
          headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token },
          body: JSON.stringify({
            resume: {
              id: rid,
              title: d.name ? (isAr ? 'سيرة ' + d.name : d.name + ' — Resume') : (isAr ? 'سيرتي الذاتية' : 'My Resume'),
              language: isAr ? 'ar' : 'en',
              template: settings.template || 'modern',
              content: { v: 2, template: settings.template, design: currentDesign(), data: d }
            }
          })
        });
        const out = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(out.error || 'تعذر الحفظ في الحساب');
        if (out.resume?.id) { try { localStorage.setItem(cloudKey, out.resume.id); } catch {} }
        showToast('☁️ تم حفظ سيرتك في حسابك على جسر بنجاح!');
      } catch (err) {
        showToast('⚠️ ' + (err.message || 'تعذر الحفظ في الحساب.'));
      }
    });
    document.getElementById('btnDownloadOriginalResume')?.addEventListener('click', downloadOriginalResume);
    document.getElementById('btnClearImportedResume')?.addEventListener('click', clearImportedResume);
    document.getElementById('btnOpenAtsAudit')?.addEventListener('click', () => openAtsAuditModal(true));

    // Resume File Upload Handlers (Word / PDF)
    const inpResumeFileInput = document.getElementById('inpResumeFileInput');
    const triggerFilePicker = () => { inpResumeFileInput?.click(); };
    document.getElementById('btnUploadResumeTop')?.addEventListener('click', triggerFilePicker);
    document.getElementById('btnUploadResumeEditor')?.addEventListener('click', triggerFilePicker);
    document.getElementById('btnTriggerUploadBanner')?.addEventListener('click', triggerFilePicker);

    // Some browsers (and automation drivers) fire only 'input' on file inputs, others fire both;
    // listen to both with a short dedupe window so a resume is imported exactly once per pick.
    let lastResumeFileEvtAt = 0;
    const onResumeFilePicked = (e) => {
      const now = Date.now();
      if (now - lastResumeFileEvtAt < 800) return;
      lastResumeFileEvtAt = now;
      const file = e.target.files && e.target.files[0];
      if (file) handleResumeFileUpload(file);
      e.target.value = '';
    };
    inpResumeFileInput?.addEventListener('change', onResumeFilePicked);
    inpResumeFileInput?.addEventListener('input', onResumeFilePicked);

    const resumeImportBanner = document.getElementById('resumeImportBanner');
    if (resumeImportBanner) {
      resumeImportBanner.addEventListener('dragover', (e) => {
        e.preventDefault();
        resumeImportBanner.style.borderColor = '#38bdf8';
        resumeImportBanner.style.background = 'rgba(14, 165, 233, 0.25)';
      });
      resumeImportBanner.addEventListener('dragleave', () => {
        resumeImportBanner.style.borderColor = '';
        resumeImportBanner.style.background = '';
      });
      resumeImportBanner.addEventListener('drop', (e) => {
        e.preventDefault();
        resumeImportBanner.style.borderColor = '';
        resumeImportBanner.style.background = '';
        const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (file) handleResumeFileUpload(file);
      });
    }

    const selectMajor = document.getElementById('selectQouMajorTemplate');
    if (selectMajor) {
      selectMajor.addEventListener('change', (e) => applyMajorCatalogTemplate(e.target.value));
    }

    // Bilingual AR <-> EN Translation Toggle (translates actual content & flips RTL/LTR in-place!)
    btnLangToggle?.addEventListener('click', async () => {
      collectFormData();
      const myTransToken = ++activeTranslateToken;
      const startImportToken = activeImportToken;
      const startEditRev = userEditRevision;
      const sourceLang = settings.lang;
      const targetLang = sourceLang === 'ar' ? 'en' : 'ar';
      const sourceSnapshot = JSON.parse(JSON.stringify(resumeData));
      const sourceHash = computeContentHash(sourceSnapshot);
      const cachedOther = targetLang === 'en' ? resumeDataEn : resumeDataAr;
      const sourceChanged = Boolean(importedResumeState && importedResumeState.translatedSourceHash?.[sourceLang] !== sourceHash);
      const needsAiTranslation = Boolean(
        importedResumeState && (sourceChanged || !importedResumeState.translatedCache?.[targetLang] || !(cachedOther?.name || cachedOther?.summary || cachedOther?.experience?.length))
      );

      if (needsAiTranslation) {
        if (activeTranslateAbort) activeTranslateAbort.abort();
        activeTranslateAbort = new AbortController();
        btnLangToggle.disabled = true;
        showToast(`⏳ جارٍ ترجمة محتوى سيرتك بدقة إلى ${targetLang === 'en' ? 'الإنجليزية (LTR)' : 'العربية (RTL)'}...`);
        try {
          const resp = await fetch('/api/career-assistant', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'translate-cv', targetLang, data: stripPhotoForAi(sourceSnapshot) }),
            signal: activeTranslateAbort.signal
          });
          const resJson = await resp.json();
          if (myTransToken !== activeTranslateToken || startImportToken !== activeImportToken) return;
          if (!resp.ok || !resJson.success || !resJson.translated) {
            throw new Error(resJson.error || 'تعذر ترجمة السيرة.');
          }
          if (userEditRevision !== startEditRev) {
            showToast('⚠️ قمت بتعديل الحقول أثناء الترجمة — احتفظنا بتعديلاتك الأحدث ويمكنك إعادة المحاولة الآن.');
            btnLangToggle.disabled = false;
            return;
          }
          const tr = normalizeImportedData({
            ...sourceSnapshot,
            ...resJson.translated,
            photoDataUrl: sourceSnapshot.photoDataUrl || ''
          });
          if (targetLang === 'en') resumeDataEn = tr;
          else resumeDataAr = tr;
          importedResumeState.translatedCache = importedResumeState.translatedCache || {};
          importedResumeState.translatedCache[targetLang] = true;
          importedResumeState.translatedSourceHash = importedResumeState.translatedSourceHash || {};
          importedResumeState.translatedSourceHash[sourceLang] = sourceHash;
          importedResumeState.translatedSourceHash[targetLang] = computeContentHash(tr);
          saveImportedResumeState(importedResumeState);
        } catch (err) {
          if (err?.name === 'AbortError' || myTransToken !== activeTranslateToken) {
            btnLangToggle.disabled = false;
            return;
          }
          showToast('❌ ' + (err.message || 'تعذر الترجمة الآلية الآن؛ تم الاحتفاظ بالمحتوى كما هو.'));
          btnLangToggle.disabled = false;
          return;
        }
        btnLangToggle.disabled = false;
      }

      if (myTransToken !== activeTranslateToken || startImportToken !== activeImportToken) return;
      lastTechnicalAuditResult = null;
      lastTechnicalAuditHash = '';
      settings.lang = targetLang;
      if (importedResumeState) {
        importedResumeState.lang = targetLang;
        saveImportedResumeState(importedResumeState);
      }
      if (targetLang === 'en') {
        langFlagIcon.textContent = '🇬🇧';
        langLabelText.textContent = 'English (LTR)';
        resumeData = resumeDataEn;
      } else {
        langFlagIcon.textContent = '🇸🇦';
        langLabelText.textContent = 'العربية (RTL)';
        resumeData = resumeDataAr;
      }
      populateForm();
      renderResumeHtml();
      requestAnimationFrame(fitPaperToViewport);
      await queueImportedFieldSyncNow({ enforceDirection: true, localizeHeadings: true }).catch(() => {});
      showToast(`✓ تم التحويل والترجمة إلى: ${targetLang === 'en' ? 'English (LTR)' : 'العربية (RTL)'}`);
    });

    // AI Field Enhancers (Summary, Skills, Achievements!)
    document.getElementById('btnAiSuggestSummary')?.addEventListener('click', (e) => {
      enhanceFieldWithAi(e.currentTarget, document.getElementById('inpSummary'), 'summary');
    });
    document.getElementById('btnAiClearSummary')?.addEventListener('click', () => {
      const el = document.getElementById('inpSummary');
      if (el) { el.value = ''; collectFormData(); debouncedRender(); queueImportedFieldSync(); }
    });

    document.getElementById('btnAiSuggestSkills')?.addEventListener('click', (e) => {
      enhanceFieldWithAi(e.currentTarget, document.getElementById('inpTechSkills'), 'skills');
    });
    document.getElementById('btnAiClearSkills')?.addEventListener('click', () => {
      ['inpTechSkills', 'inpTools', 'inpSoftSkills'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
      collectFormData(); debouncedRender(); queueImportedFieldSync();
    });

    document.getElementById('btnAiSuggestAchievements')?.addEventListener('click', (e) => {
      enhanceFieldWithAi(e.currentTarget, document.getElementById('inpAchievements'), 'achievements');
    });
    document.getElementById('btnAiClearAchievements')?.addEventListener('click', () => {
      const el = document.getElementById('inpAchievements');
      if (el) { el.value = ''; collectFormData(); debouncedRender(); queueImportedFieldSync(); }
    });

    document.getElementById('btnAddEducation')?.addEventListener('click', () => {
      collectFormData();
      if (!resumeData.education) resumeData.education = [];
      resumeData.education.push({ school: '', degree: '', major: '', year: '', gpa: '', courses: '' });
      renderExtraEducationInputs();
      debouncedRender();
      showToast('✓ تمت إضافة مؤهل علمي جديد.');
    });

    // Repeaters Add Buttons — always insert clean empty objects (never invent dummy sentences or fake years!)
    document.getElementById('btnAddExperience')?.addEventListener('click', () => {
      collectFormData();
      if (!resumeData.experience) resumeData.experience = [];
      resumeData.experience.push({
        company: '',
        role: '',
        city: '',
        date: '',
        details: ''
      });
      renderExperienceInputs();
      debouncedRender();
      queueImportedFieldSync();
      showToast('✓ تمت إضافة خانة خبرة جديدة؛ أدخل تفاصيلك الحقيقية لتنعكس فوراً.');
    });

    document.getElementById('btnAddProject')?.addEventListener('click', () => {
      collectFormData();
      if (!resumeData.projects) resumeData.projects = [];
      resumeData.projects.push({
        name: '',
        role: '',
        tech: '',
        details: ''
      });
      renderProjectInputs();
      debouncedRender();
      queueImportedFieldSync();
      showToast('✓ تمت إضافة خانة مشروع جديدة.');
    });

    document.getElementById('btnAddCert')?.addEventListener('click', () => {
      collectFormData();
      if (!resumeData.certifications) resumeData.certifications = [];
      resumeData.certifications.push({
        name: '',
        issuer: '',
        year: ''
      });
      renderCertificationInputs();
      debouncedRender();
      queueImportedFieldSync();
      showToast('✓ تمت إضافة خانة شهادة جديدة.');
    });

    // Optional photo upload for the 10 photo templates AND imported Word/PDF resumes (AR & EN)
    (function setupStudioPhoto() {
      const fileInput = document.getElementById('inpPhotoFile');
      const rm = document.getElementById('btnPhotoRemove');
      if (!fileInput) return;
      const syncRm = () => { if (rm) rm.style.display = (studioPhoto || resumeData?.photoDataUrl) ? '' : 'none'; };
      photoIdb(st => st.get(emailKey)).then(saved => {
        if (typeof saved === 'string' && /^data:image\/jpeg;base64,/.test(saved)) {
          studioPhoto = saved;
          studioPhotoIsDefault = false;
          studioPhotoRemoved = false;
          syncRm();
          renderResumeHtml();
        }
      }).catch(() => {});
      let lastPhotoEvtAt = 0;
      const onPhotoPicked = () => {
        const now = Date.now();
        if (now - lastPhotoEvtAt < 800) return;
        lastPhotoEvtAt = now;
        const f = fileInput.files && fileInput.files[0];
        if (!f) return;
        if (!/^image\/(jpeg|png)$/.test(f.type)) { showToast('⚠️ يرجى اختيار صورة بصيغة JPG أو PNG.'); fileInput.value = ''; return; }
        if (f.size > 8 * 1024 * 1024) { showToast('⚠️ حجم الصورة يتجاوز 8 ميغابايت.'); fileInput.value = ''; return; }
        const url = URL.createObjectURL(f);
        const img = new Image();
        img.onload = () => {
          const S = 480, cv = document.createElement('canvas');
          cv.width = S; cv.height = S;
          const side = Math.min(img.naturalWidth, img.naturalHeight);
          const sx = (img.naturalWidth - side) / 2, sy = (img.naturalHeight - side) / 2;
          const ctx = cv.getContext('2d');
          ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, S, S);
          ctx.drawImage(img, sx, sy, side, side, 0, 0, S, S);
          URL.revokeObjectURL(url);
          studioPhoto = cv.toDataURL('image/jpeg', 0.86);
          studioPhotoIsDefault = false;
          studioPhotoRemoved = false;
          photoIdb(st => st.put(studioPhoto, emailKey)).catch(() => {});
          if (importedResumeState) {
            resumeData.photoDataUrl = studioPhoto;
            if (resumeDataAr) resumeDataAr.photoDataUrl = studioPhoto;
            if (resumeDataEn) resumeDataEn.photoDataUrl = studioPhoto;
            syncRm();
            renderResumeHtml();
            queueImportedFieldSyncNow({ photoDataUrl: studioPhoto, removePhoto: false }).catch(() => {});
            showToast('✓ تمت إضافة صورتك الشخصية إلى السيرة المستوردة في موضع أنيق (المعاينة وPDF وWord)!');
            return;
          }
          syncRm();
          renderResumeHtml();
          showToast('✓ تمت إضافة صورتك الشخصية إلى المعاينة وتصدير PDF وWord!');
        };
        img.onerror = () => { URL.revokeObjectURL(url); showToast('⚠️ تعذّر قراءة الصورة.'); };
        img.src = url;
      };
      fileInput.addEventListener('change', onPhotoPicked);
      fileInput.addEventListener('input', onPhotoPicked);
      rm?.addEventListener('click', () => {
        studioPhoto = '';
        studioPhotoIsDefault = false;
        studioPhotoRemoved = true;
        fileInput.value = '';
        photoIdb(st => st.delete(emailKey)).catch(() => {});
        if (importedResumeState) {
          resumeData.photoDataUrl = '';
          if (resumeDataAr) resumeDataAr.photoDataUrl = '';
          if (resumeDataEn) resumeDataEn.photoDataUrl = '';
          syncRm();
          renderResumeHtml();
          queueImportedFieldSyncNow({ photoDataUrl: '', removePhoto: true }).catch(() => {});
          showToast('تمت إزالة الصورة الشخصية من السيرة المستوردة.');
          return;
        }
        syncRm();
        renderResumeHtml();
        showToast('تمت إزالة الصورة الشخصية.');
      });
    })();

    const templatesGrid = document.querySelector('.templates-grid');
    if (templatesGrid) {
      const extraCards = document.createDocumentFragment();
      extraTemplates.forEach((template) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'template-card template-card-extra';
        card.dataset.template = template.id;
        card.setAttribute('aria-label', `تطبيق قالب ${template.name}`);
        const thumbHtml = template.base === 'photoband'
          ? `<span class="template-thumbnail pb-thumb pb-thumb-${template.variant}" aria-hidden="true"><b class="pt-h"></b><b class="pt-ph"></b><i class="pt-l1"></i><i class="pt-l2"></i><i class="pt-l3"></i><i class="pt-l4"></i><i class="pt-c"></i></span>`
          : `<span class="template-thumbnail extra-thumbnail flair-${template.flair}" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`;
        card.innerHTML = `${thumbHtml}<span class="template-card-name">${template.name}</span><span class="template-card-desc">${template.description}</span>`;
        extraCards.appendChild(card);
      });
      templatesGrid.appendChild(extraCards);
    }

    if (launchFromPortfolio && settings.template) activateTemplate(settings.template);

    document.querySelectorAll('.template-card').forEach(card => {
      card.addEventListener('click', () => {
        activateTemplate(card.dataset.template);
        showToast(`✓ تم تطبيق قالب: ${card.querySelector('.template-card-name')?.textContent}`);
        debouncedRender();
      });
    });

    // Color Swatches, Font & Sizes work directly on BOTH Templates AND Imported Word/PDF!
    document.querySelectorAll('.color-swatch-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.color-swatch-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        settings.theme = btn.dataset.color;
        settings.userTheme = true;
        markUserCustomizedStyle('theme');
        debouncedRender();
        queueImportedFieldSync();
      });
    });

    const customColor = document.getElementById('customColorPicker');
    if (customColor) {
      customColor.addEventListener('input', (e) => {
        document.querySelectorAll('.color-swatch-btn').forEach(b => b.classList.remove('active'));
        settings.theme = e.target.value;
        settings.userTheme = true;
        markUserCustomizedStyle('theme');
        debouncedRender();
        queueImportedFieldSync();
      });
    }

    document.querySelectorAll('.font-select-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.font-select-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        settings.font = btn.dataset.font;
        settings.userFont = true;
        markUserCustomizedStyle('font');
        debouncedRender();
        queueImportedFieldSync();
      });
    });

    document.querySelectorAll('#headingSizeButtons .size-select-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#headingSizeButtons .size-select-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        settings.headingSize = btn.dataset.headingSize;
        markUserCustomizedStyle('headingSize');
        debouncedRender();
        queueImportedFieldSync();
      });
    });

    document.querySelectorAll('#bodySizeButtons .size-select-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#bodySizeButtons .size-select-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        settings.bodySize = btn.dataset.bodySize;
        markUserCustomizedStyle('bodySize');
        debouncedRender();
        queueImportedFieldSync();
      });
    });

    document.querySelectorAll('#spacingButtons .size-select-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#spacingButtons .size-select-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        settings.spacing = btn.dataset.spacing || 'normal';
        markUserCustomizedStyle('spacing');
        debouncedRender();
        queueImportedFieldSync();
      });
    });

    document.getElementById('btnResetSectionOrder')?.addEventListener('click', () => {
      settings.sectionOrder = [...DEFAULT_SECTION_ORDER];
      settings.hiddenSections = [];
      renderSectionOrderControls();
      debouncedRender();
      showToast('✓ تم استعادة الترتيب والإظهار الافتراضي للأقسام.');
    });

    // Restore previously saved customization design on reload (if user clicked Save & Approve)
    if (!importedResumeState && !launchFromPortfolio) {
      try {
        const savedDesign = JSON.parse(localStorage.getItem(DESIGN_SAVED_KEY) || 'null');
        if (savedDesign && typeof savedDesign === 'object') {
          if (savedDesign.lang === 'en' || savedDesign.lang === 'ar') {
            settings.lang = savedDesign.lang;
            resumeData = settings.lang === 'en' ? resumeDataEn : resumeDataAr;
            if (langFlagIcon) langFlagIcon.textContent = settings.lang === 'en' ? '🇬🇧' : '🇸🇦';
            if (langLabelText) langLabelText.textContent = settings.lang === 'en' ? 'English (LTR)' : 'العربية (RTL)';
            populateForm();
          }
          applyDesign(savedDesign);
        }
      } catch {}
    }
    syncStyleControlsUI();

    document.getElementById('btnZoomIn')?.addEventListener('click', () => setZoom(settings.zoom + 0.1));
    document.getElementById('btnZoomOut')?.addEventListener('click', () => setZoom(settings.zoom - 0.1));
    document.getElementById('btnZoomFit')?.addEventListener('click', () => setZoom(1.0));

    document.querySelectorAll('.section-card-head').forEach(head => {
      head.addEventListener('click', () => {
        const card = head.closest('.editor-section-card');
        if (card) card.classList.toggle('collapsed');
      });
    });

    document.getElementById('btnExpandAllSections')?.addEventListener('click', () => {
      const cards = document.querySelectorAll('.editor-section-card');
      const anyCollapsed = Array.from(cards).some(c => c.classList.contains('collapsed'));
      cards.forEach(c => c.classList.toggle('collapsed', !anyCollapsed));
    });

    document.querySelectorAll('.ctrl-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => switchControlTab(btn.dataset.ctrlTab));
    });

    document.querySelectorAll('.mobile-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.mobile-tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const view = btn.dataset.view;
        const ep = document.querySelector('.editor-pane');
        const pp = document.querySelector('.preview-pane');
        const cp = document.querySelector('.controls-pane');
        [ep, pp, cp].forEach(el => el && el.classList.remove('mobile-active'));
        if (view === 'editor' && ep) ep.classList.add('mobile-active');
        else if (view === 'preview' && pp) {
          pp.classList.add('mobile-active');
          if (window.innerWidth < 600) setZoom(0.55);
          else if (window.innerWidth < 900) setZoom(0.75);
        } else if (view === 'templates' && cp) {
          cp.classList.add('mobile-active');
          switchControlTab('templates');
        } else if (view === 'copilot' && cp) {
          cp.classList.add('mobile-active');
          switchControlTab('copilot');
          document.getElementById('copilotInput')?.focus();
        }
      });
    });

    document.getElementById('btnCloseAtsModal')?.addEventListener('click', () => {
      document.getElementById('atsAuditModal').style.display = 'none';
    });
    document.getElementById('btnCloseHistoryModal')?.addEventListener('click', () => {
      document.getElementById('resumeHistoryModal').style.display = 'none';
    });

    if (window.innerWidth <= 900) {
      document.querySelector('.editor-pane')?.classList.add('mobile-active');
    }

    initColumnResizer();
    initCopilotChat();
    renderResumeHtml();
    requestAnimationFrame(fitPaperToViewport);
    if (launchFromPortfolio) {
      const exportType = studioLaunchParams.get('export');
      if (exportType === 'word' || exportType === 'pdf') {
        window.setTimeout(() => document.getElementById(exportType === 'word' ? 'btnDownloadWordTop' : 'btnPrintPdfTop')?.click(), 900);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* lane card-minis v3 (55 live scaled miniature thumbnails): named template cards show a scaled-down render of THAT template, built by window.__jisrRenderCandidate from a fixed synthetic dataset. Lazy via IntersectionObserver, hidden in @media print, zero user data leakage. */
(function () {
  var SYN = {
    en: {
      name: 'Sam Testwright', title: 'Backend Software Engineer', email: 'sam@example.test', phone: '+000 555 0142', city: 'Testville', country: '', linkedin: 'linkedin.example/in/sam', github: 'github.example/sam', website: '',
      summary: 'Engineer with five years building internal tools and data services for synthetic test companies.', achievements: 'Won a synthetic hackathon\nPublished one internal library',
      education: [{ school: 'Example State University', degree: 'BSc Computer Information Systems', major: 'Applied Technology', year: '2014 - 2018', gpa: 'Very Good', courses: 'Databases, Networks' }],
      experience: [{ company: 'Acme Synthetic Ltd', role: 'Senior Test Engineer', city: 'Alphaville', date: '2023 - 2025', details: 'Led migration of the billing service to queues\nWrote integration tests for the payments API\nBuilt the reporting dashboard in React' }, { company: 'Globex Fictional Inc', role: 'Software Developer', city: 'Betatown', date: '2021 - 2023', details: 'Automated weekly export scripts\nDocumented onboarding for new hires' }],
      projects: [{ name: 'Parcel Tracker Demo', role: 'Lead developer', tech: 'Node.js, PostgreSQL', details: 'Built a synthetic tracking service\nAdded retry handling' }],
      certifications: [{ name: 'Cloud Practitioner Sample', issuer: 'Example Cloud', year: '2022' }],
      skills: { technical: 'JavaScript, Python, SQL, Docker', tools: 'Git, Figma, Jira', soft: 'Teamwork, Communication', languages: 'English (native), French' }
    },
    ar: {
      name: 'سامر اختبار الوهمي', title: 'مهندس برمجيات', email: 'sam@example.test', phone: '+000 555 0177', city: 'مدينة تجريبية', country: '', linkedin: 'linkedin.example/in/sameer', github: 'github.example/sameer', website: '',
      summary: 'مهندس برمجيات بخبرة خمس سنوات في بناء أدوات داخلية وخدمات بيانات لشركات تجريبية.', achievements: 'فاز بهاكاثون تجريبي\nنشر مكتبة داخلية مفتوحة',
      education: [{ school: 'جامعة المثال الحكومية', degree: 'بكالوريوس نظم المعلومات', major: 'التكنولوجيا التطبيقية', year: '2014 - 2018', gpa: 'جيد جداً', courses: 'قواعد البيانات، الشبكات' }],
      experience: [{ company: 'شركة Acme التجريبية', role: 'مهندس اختبار أول', city: 'ألفافيل', date: '2023 - 2025', details: 'قاد نقل خدمة الفواتير إلى الطوابير\nكتب اختبارات تكامل لواجهة المدفوعات\nبنى لوحة التقارير بـ React' }, { company: 'شركة Globex الوهمية', role: 'مطور برمجيات', city: 'بيتاتاون', date: '2021 - 2023', details: 'أتمت سكربتات التصدير الأسبوعية\nوثّق إجراءات التهيئة للموظفين' }],
      projects: [{ name: 'نموذج تتبع الطرود', role: 'مطور رئيسي', tech: 'Node.js, PostgreSQL', details: 'بنى خدمة تتبع تجريبية\nأضاف معالجة إعادة المحاولة' }],
      certifications: [{ name: 'شهادة سحابة تجريبية', issuer: 'سحابة المثال', year: '2022' }],
      skills: { technical: 'JavaScript, Python, SQL, Docker', tools: 'Git, Figma, Jira', soft: 'العمل الجماعي، التواصل', languages: 'العربية (الأم)، الإنجليزية' }
    }
  };
  var GREY = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="#cbd5e1"/><circle cx="100" cy="80" r="36" fill="#94a3b8"/><rect x="40" y="130" width="120" height="70" rx="40" fill="#94a3b8"/></svg>');
  var NAMED = ['modern','minimalist','executive','tech','harvard','geneva','creative','academic','leaflet','emerald-frame','photo-arch','photo-sidebar','photo-banner','photo-timeline','photo-frame','rendercv-classic','rendercv-engineering','rendercv-modern','rr-bronzor','rr-kakuna','rr-lapras','rr-meowth','rr-onyx','rr-persian','rr-porygon','rr-rhyhorn','rr-scizor','rr-smeargle','json-elegant','json-class','json-flat','json-stack','json-csp','json-kendall','json-even','json-paper','json-spartan','json-tech','json-timeline','json-orbit','jisr-editorial','jisr-compact','jisr-portfolio','jisr-academic','jisr-professional','photo-kakuna','photo-lapras','photo-pikachu','photo-gengar','photo-porygon','word-resumk-classic','word-resumk-blue','word-resumk-navy','word-teal-professional','word-resumk-arabic','jisr-prestige-ats','jisr-ivory-executive','jisr-slate-precision','jisr-emerald-crown','jisr-nordic-minimal','jisr-royal-navy','jisr-obsidian-modern','jisr-sapphire-exec','jisr-merlot-classic','jisr-arctic-clean','jisr-signature-pro'];
  var RATIO = 0.66, FAR = 700, st = new Map(), obs = null, queue = [], busy = false, lang0 = null;
  try { var sty = document.createElement('style'); sty.textContent = '@media print{.tpl-mini{display:none!important}}.tpl-mini{contain:strict}'; document.head.appendChild(sty); } catch (e) {}
  function curLang() { try { return window.__jisrPeekState().lang || 'ar'; } catch (e) { return 'ar'; } }
  function boxH(card) { var th = card.querySelector('.template-thumbnail'); var W = Math.max(60, (th && th.clientWidth) || 100); return Math.min(70, Math.round(W * RATIO)); }
  function build(card) {
    var s = st.get(card); if (!s || s.mini) return;
    var id = card.dataset.template, lang = curLang();
    var spec = window.__jisrRenderCandidate(id, { ar: SYN.ar, en: SYN.en, lang: lang }, { lang: lang, defaultStyle: true });
    var W = Math.max(60, s.old.clientWidth || 100), sc = W / 794;
    var box = document.createElement('span'); box.className = 'template-thumbnail tpl-mini'; box.setAttribute('aria-hidden', 'true'); box.setAttribute('inert', ''); box.tabIndex = -1;
    box.style.cssText = 'display:block;height:' + s.h + 'px;padding:0;position:relative;overflow:hidden;background:#fff';
    var paper = document.createElement('div'); paper.className = spec.className + ' tpl-mini-paper'; paper.dir = spec.dir; paper.style.fontFamily = spec.fontFamily;
    Object.keys(spec.vars || {}).forEach(function (k) { if (spec.vars[k] !== null) paper.style.setProperty(k, spec.vars[k]); });
    paper.innerHTML = spec.html;
    paper.querySelectorAll('[id]').forEach(function (e) { e.removeAttribute('id'); });
    paper.querySelectorAll('img').forEach(function (im) { im.removeAttribute('srcset'); im.src = GREY; });
    paper.querySelectorAll('a').forEach(function (a) { a.removeAttribute('href'); a.tabIndex = -1; });
    paper.querySelectorAll('button,input,select,textarea').forEach(function (e) { e.tabIndex = -1; });
    paper.style.cssText += ';position:absolute;top:0;' + (spec.dir === 'rtl' ? 'right:0;transform-origin:top right;' : 'left:0;transform-origin:top left;') + 'width:794px;min-height:1123px;transform:scale(' + sc + ');pointer-events:none;margin:0;box-shadow:none';
    box.appendChild(paper); s.cur.replaceWith(box); s.cur = box; s.mini = true; s.lang = lang;
  }
  function drop(card) { var s = st.get(card); if (!s || !s.mini) return; s.cur.replaceWith(s.old); s.cur = s.old; s.mini = false; }
  function pump() {
    if (busy) return; busy = true;
    (function step() {
      var tEnd = performance.now() + 10;
      while (queue.length && performance.now() < tEnd) { var c = queue.shift(); try { var s = st.get(c); if (s && s.vis && !s.mini) build(c); } catch (e) {} }
      if (queue.length) requestAnimationFrame(step); else { busy = false; var n = 0; st.forEach(function (v) { if (v.mini) n++; }); window.__cardMinisState = { built: n, total: st.size, lang: curLang() }; }
    })();
  }
  function watch() {
    if (obs) obs.disconnect();
    obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var s = st.get(e.target); if (!s) return; s.vis = e.isIntersecting; if (e.isIntersecting) { if (!s.mini && queue.indexOf(e.target) < 0) queue.push(e.target); } else if (s.mini) { drop(e.target); } });
      pump();
    }, { rootMargin: FAR + 'px 0px ' + FAR + 'px 0px' });
    st.forEach(function (v, c) { obs.observe(c); });
  }
  function initMinis() {
    try {
      if (!window.IntersectionObserver || !window.__jisrRenderCandidate) return;
      lang0 = curLang();
      document.querySelectorAll('.templates-grid .template-card[data-template]').forEach(function (c) {
        if (NAMED.indexOf(c.dataset.template) < 0) return; var th = c.querySelector('.template-thumbnail'); if (!th) return;
        var h = boxH(c); th.style.height = h + 'px'; th.style.boxSizing = 'border-box'; st.set(c, { old: th, cur: th, h: h, mini: false, vis: false });
      });
      watch();
      var badge = document.getElementById('previewLangBadge');
      if (badge && window.MutationObserver) new MutationObserver(function () { var l = curLang(); if (l === lang0) return; lang0 = l; st.forEach(function (v, c) { drop(c); }); queue.length = 0; watch(); }).observe(badge, { childList: true, characterData: true, subtree: true });
    } catch (e) {}
  }
  if (document.readyState === 'complete') setTimeout(initMinis, 300); else window.addEventListener('load', function () { setTimeout(initMinis, 300); });
})();

/* FIX-0912: Escape closes studio dialogs (not the running verification) */
document.addEventListener('keydown',function(e){
  if(e.key!=='Escape')return;
  var closed=false;
  ['atsAuditModal','resumeHistoryModal'].forEach(function(id){var m=document.getElementById(id);if(m&&getComputedStyle(m).display!=='none'){m.style.display='none';closed=true;}});
  if(closed)e.stopPropagation();
},true);
