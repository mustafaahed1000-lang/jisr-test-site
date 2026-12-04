/**
 * دليل وقوالب التخصصات الأكاديمية لجامعة القدس المفتوحة (QOU Majors Catalog & Data Templates)
 * مصدر قائمة التخصصات: https://www.qou.edu/en/admission_Reg/ba.jsp ، https://slideshare.qou.edu/ar/faculties
 * جميع الأسماء والجهات وأرقام الاتصال في النماذج وهمية للتوضيح فقط.
 */
(function (root, factory) {
  const result = factory();
  if (typeof module === 'object' && module.exports) { module.exports = result; }
  if (typeof window !== 'undefined') { window.QOU_MAJORS_CATALOG = result; }
  if (typeof globalThis !== 'undefined') { globalThis.QOU_MAJORS_CATALOG = result; }
})(typeof globalThis !== 'undefined' ? globalThis : typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CATALOG = {
 "cis": {
  "id": "cis",
  "collegeAr": "كلية التكنولوجيا والعلوم التطبيقية",
  "collegeEn": "Faculty of Technology & Applied Sciences",
  "majorAr": "أنظمة المعلومات والتطبيقات الحاسوبية",
  "majorEn": "Computer Information Systems & Applications",
  "hours": 132,
  "nameAr": "مصطفى عاهد عزات امريش",
  "nameEn": "Mustafa Ahed Ezat Amreish",
  "titleAr": "مطور برمجيات ونظم معلومات",
  "titleEn": "Software Developer & Systems Analyst",
  "email": "cis.student@example.com",
  "phone": "0599001037",
  "cityAr": "الخليل",
  "cityEn": "Hebron",
  "countryAr": "فلسطين",
  "countryEn": "Palestine",
  "linkedin": "example.com/linkedin/cis",
  "github": "example.com/github/cis",
  "summaryAr": "خريج متميز في تخصص أنظمة المعلومات الحاسوبية من جامعة القدس المفتوحة، أمتلك أساساً أكاديمياً متيناً ومعرفة تطبيقية متقدمة في تحليل وتصميم النظم وهندسة البرمجيات وإدارة قواعد البيانات.\nأمتلك كفاءة مثبتة في تحويل متطلبات الأعمال والعمليات التشغيلية المعقدة إلى أنظمة رقمية مستقرة وسريعة الاستجابة وفق أعلى معايير الجودة والأداء.\nقمت بقيادة وتطوير مشروع تخرج تطبيقي نوعي (منصة جسر للربط المهني والتحول الرقمي) يشتمل على محرك فحص ذكي للسير الذاتية ومعالجة النصوص ثنائية الاتجاه.\nأتقن بناء وهيكلة قواعد البيانات العلائقية SQL، وتحسين كفاءة الاستعلامات، وتطوير واجهات المستخدم التفاعلية المتوافقة مع مختلف الشاشات والأجهزة الحديثة.\nأمتلك مهارات تواصل مهني عالية وقدرة مثبتة على العمل التشاركي الفاعل ضمن فرق العمل البرمجية باتباع أحدث منهجيات التطوير السريع Agile وScrum.\nأتطلع للانضمام إلى فريق عمل هندسي طموح للمساهمة في ابتكار حلول تقنية ذات أثر تطبيقي ملموس وتحقيق التميز المؤسسي المستدام.",
  "summaryEn": "Results-driven Computer Information Systems undergraduate from Al-Quds Open University with robust practical competence in systems architecture, relational databases, and modern software development workflows.\nDemonstrates proven analytical proficiency in translating business requirements into scalable, reliable digital systems, supported by rigorous software engineering principles.\nSuccessfully spearheaded the end-to-end design and execution of an applied capstone platform (Jisr Digital Career System) featuring automated ATS compliance auditing and two-way text rendering.\nPossesses solid hands-on experience in SQL database schema normalization, RESTful API integration, and full-stack web development utilizing modern industry standards.\nA proactive collaborator experienced in Agile sprint methodologies, cross-functional peer reviews, technical documentation, and continuous version control practices.\nEager to contribute technical diligence, analytical problem-solving capabilities, and rapid adaptability to a forward-thinking software engineering team.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "أنظمة المعلومات والتطبيقات الحاسوبية (132 ساعة معتمدة)",
    "majorEn": "Computer Information Systems & Applications (132 credit hours)",
    "year": "2022 – 2026",
    "gpa": "86.4% (جيد جداً)",
    "gpaEn": "86.4% (Very Good)",
    "courses": "تحليل وتصميم النظم، قواعد البيانات المتقدمة SQL، هندسة البرمجيات، شبكات الحاسوب، أمن المعلومات، تطوير تطبيقات الويب",
    "coursesEn": "Systems Analysis & Design, Advanced SQL Databases, Software Engineering, Computer Networks, Information Security, Web Development"
   }
  ],
  "experience": [
   {
    "company": "شركة حلول تقنية رائدة",
    "companyEn": "Leading Tech Solutions",
    "role": "متدرب تطوير نظم وبرمجيات",
    "roleEn": "Software & Systems Development Intern",
    "city": "الخليل، فلسطين",
    "cityEn": "Hebron, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "تصميم وتطوير وحدات برمجية تفاعلية للأنظمة والتطبيقات بالاعتماد على أفضل الممارسات الهندسية، مما ساهم في رفع سرعة معالجة البيانات بنسبة 35%.\nتحليل وهيكلة جداول وقواعد البيانات العلائقية SQL وتحسين الاستعلامات المعقدة لتقليص زمن الاستجابة وضمان تكامل البيانات بنسبة 99.8%.\nأتمتة الإجراءات والعمليات التشغيلية اليدوية وتطوير نماذج تدقيق البيانات، مما وفر أكثر من 10 ساعات عمل أسبوعية من الإدخال اليدوي المتكرر.\nالتنسيق والتكامل الفاعل مع أعضاء الفريق التقني ضمن بيئة عمل سريعة (Agile Sprints) وتوثيق كافة التعديلات عبر نظام إدارة النسخ Git.\nتنفيذ اختبارات الوحدات البرمجية والتحقق الوظيفي من استقرار الواجهات وسلاسة تجربة المستخدم على أكثر من 1,200 سجل بيانات.\nإعداد وكتابة التوثيق الفني ومخططات تدفق البيانات (Data Flow Diagrams) للمساعدة في سرعة تدريب وتأهيل المستخدمين الجدد.",
    "detailsEn": "Engineered and deployed core full-stack software modules using modern web technologies, increasing operational processing efficiency by 35%.\nArchitected and optimized relational SQL database schemas and stored queries, reducing transaction response latency from 450ms to under 120ms.\nAutomated data extraction, validation, and reconciliation workflows, saving 10+ hours of repetitive manual data entry per week with 99.8% accuracy.\nCollaborated closely within cross-functional Agile sprint cycles, conducting code reviews and maintaining clean, documented Git version control repositories.\nDesigned and executed comprehensive unit and integration test suites covering over 1,200 database records, preventing critical production regressions.\nAuthored clear technical specifications, system architecture flowcharts, and user onboarding documentation adopted across operational departments."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: منصة جسر للربط المهني والتحول الرقمي",
    "nameEn": "Graduation Project: Jisr Career & Digital Employment Platform",
    "role": "مطور رئيسي ومحلل نظم",
    "roleEn": "Lead Developer & Systems Analyst",
    "tech": "JavaScript, Node.js, SQL, REST APIs, HTML5, CSS3",
    "details": "قيادة التصميم المعماري والتنفيذ البرمجي المتكامل لمنصة جسر للربط المهني لخدمة طلبة وخريجي جامعة القدس المفتوحة ومواءمتهم مع سوق العمل.\nبناء وتطوير بنية البيانات العلائقية وتصميم استعلامات SQL مفهرسة لضمان أمان العمليات والسرعة العالية في استرجاع ومعالجة السجلات.\nتطوير وتأمين واجهات برمجة التطبيقات (REST APIs) مع تطبيق آليات التحقق الصارم من صحة المدخلات والتشفير القياسي للجلسات.\nبناء محرك حساب وتدقيق توافق السير الذاتية مع أنظمة الفرز الآلي (ATS) للتحقق من سلامة البنية التخطيطية وخلوها من الجداول المعقدة.\nهندسة خوارزميات معالجة النصوص ثنائية الاتجاه لضمان صحة إخراج وتصدير ملفات Word وPDF باللغتين العربية والإنجليزية.\nإجراء اختبارات شاملة للتوافقية وسرعة التحميل، مع تحسين الأداء التشغيلي للمنصة لتوفير تجربة استخدام تفاعلية فائقة السلاسة.",
    "detailsEn": "Spearheaded the architectural design and full-stack implementation of the Jisr Career & Digital Employment Platform serving university students and graduates.\nBuilt a normalized relational database schema with indexed SQL tables, ensuring seamless transactional integrity across multi-user environments.\nDeveloped secure RESTful API endpoints with structured request validation, token authentication, and robust error-handling middleware.\nEngineered an automated ATS resume compatibility engine parsing DOCX and PDF layouts against international single-column and font formatting standards.\nImplemented advanced two-way RTL and LTR text processing algorithms, ensuring flawless typography across Arabic and English documents.\nConducted comprehensive cross-browser usability testing and performance tuning, achieving sub-second page loads and high system responsiveness."
   }
  ],
  "skills": {
   "technical": "تحليل وتصميم النظم (Systems Analysis & Design)، إدارة وهندسة قواعد البيانات (SQL Database Architecture)، تطوير تطبيقات الويب الحديثة (Web Development)، جافاسكريبت المتقدمة (JavaScript ES6+)، بايثون (Python Programming)، واجهات REST البرمجية (RESTful APIs)",
   "tools": "إدارة النسخ والتحكم في الإصدارات (Git & GitHub)، بيئات التطوير (VS Code)، نظم إدارة قواعد البيانات (MySQL & PostgreSQL)، فحص وتدقيق الواجهات (Postman)",
   "soft": "منهجيات التطوير السريع (Agile & Scrum)، حل المشكلات البرمجية المعقدة (Problem Solving)، التواصل الفني والمهني (Technical Communication)، إدارة الوقت والمهام (Task Prioritization)",
   "languages": "العربية (اللغة الأم — طلاقة تامة)، الإنجليزية (مهني متقدم — قراءة وتواصلاً تقنياً ممتازاً)"
  },
  "skillsEn": {
   "technical": "Systems Analysis & Design, SQL Database Architecture, JavaScript (ES6+), Python, Node.js, RESTful APIs, Relational Data Modeling, Query Optimization, ATS Resume Optimization, Frontend Web Development, HTML5 & CSS3",
   "tools": "Git & GitHub, VS Code, MySQL, PostgreSQL, Postman, Docker Basics",
   "soft": "Agile Scrum Methodologies, Analytical Problem Solving, Technical Documentation, Software Engineering Lifecycle, Cross-Functional Collaboration",
   "languages": "Arabic (Native - Fluent), English (Professional Working Proficiency)"
  },
  "certifications": [
   {
    "name": "شهادة إتقان تطوير تطبيقات الويب الحديثة",
    "nameEn": "Modern Web Applications Development Certificate",
    "issuer": "أكاديمية التعليم الرقمي المستمر",
    "issuerEn": "Continuous Digital Learning Academy",
    "year": "2025"
   },
   {
    "name": "دورة تحليل النظم وإدارة قواعد البيانات SQL المتقدمة",
    "nameEn": "Advanced Systems Analysis & SQL Database Management Training",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "فاز بالمركز الثاني في هاكاثون جامعي لتطوير تطبيقات الويب (مثال)\nأرشد 10 طلاب من السنة الأولى في أساسيات البرمجة\nساهم في مشاريع مفتوحة المصدر صغيرة لتحسين التوثيق (مثال)",
  "achievementsEn": "Second place in a university web application hackathon (example)\nMentored 10 first-year students in programming basics\nContributed to small open-source projects improving documentation (example)",
  "website": "www.example.com/cis"
 },
 "accounting": {
  "id": "accounting",
  "collegeAr": "كلية العلوم الإدارية والاقتصادية",
  "collegeEn": "Faculty of Administrative & Economic Sciences",
  "majorAr": "المحاسبة",
  "majorEn": "Accounting",
  "hours": 132,
  "nameAr": "سارة أحمد يوسف الجعبري",
  "nameEn": "Sara Ahmed Yousef Al-Jaabari",
  "titleAr": "محاسبة مالية ومدققة حسابات",
  "titleEn": "Financial Accountant & Internal Auditor",
  "email": "accounting.student@example.com",
  "phone": "0599001074",
  "cityAr": "الخليل",
  "cityEn": "Hebron",
  "countryAr": "فلسطين",
  "countryEn": "Palestine",
  "linkedin": "example.com/linkedin/accounting",
  "github": "example.com/portfolio/accounting",
  "summaryAr": "خريجة متميزة في تخصص المحاسبة من جامعة القدس المفتوحة (132 ساعة معتمدة) بأساس مالي وأكاديمي متين في المعايير المحاسبية الدولية IFRS والتدقيق المالي.\nأمتلك مهارات تطبيقية متقدمة في إعداد القيود المحاسبية اليومية، تسوية الحسابات البنكية، وإعداد القوائم المالية الختامية وفق أفضل الممارسات المهنية.\nأتقن العمل بكفاءة عالية على البرمجيات المحاسبية الرائدة وبرنامج Microsoft Excel المتقدم (الجداول المحورية والمعادلات المالية المركبة VLOOKUP وXLOOKUP).\nأنجزت مشروع تخرج تطبيقي متخصص في تقييم فاعلية نظم الرقابة والتدقيق الداخلي في الشركات والمؤسسات الفلسطينية للحد من المخاطر المالية.\nأتمتع بدقة استثنائية في معالجة البيانات الرقمية ومهارات تحليلية قوية في التدقيق الضريبي، إعداد الموازنات التقديرية، والامتثال للقوانين والأنظمة المالية.\nأتطلع للانضمام إلى فريق مالي وإداري محترف للمساهمة في تحسين دورة العمل المحاسبي ودعم اتخاذ القرارات الاستراتيجية بدقة وموثوقية عالية.",
  "summaryEn": "High-achieving Accounting undergraduate from Al-Quds Open University (132 accredited hours) with rigorous conceptual and practical knowledge in International Financial Reporting Standards (IFRS) and financial auditing.\nDemonstrates proven hands-on capability in journal entries processing, bank reconciliations, and preparing comprehensive end-of-year financial statements.\nProficient in utilizing modern enterprise accounting packages and advanced Microsoft Excel (PivotTables, complex financial modeling, VLOOKUP, XLOOKUP).\nSuccessfully delivered an applied capstone project assessing the operational efficacy of internal control systems in mitigating financial vulnerabilities.\nExhibits meticulous attention to detail, robust analytical auditing aptitude, tax compliance competence, and variance analysis proficiency.\nSeeking to contribute disciplined financial diligence, ethical accountability, and data-driven reporting to a forward-thinking financial institution.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "المحاسبة (132 ساعة معتمدة)",
    "majorEn": "Accounting (132 credit hours)",
    "year": "2022 – 2026",
    "gpa": "88.2% (ممتاز)",
    "gpaEn": "88.2% (Excellent)",
    "courses": "المحاسبة المالية المتقدمة، معايير المحاسبة الدولية IFRS، تدقيق الحسابات والرقابة الداخلية، محاسبة التكاليف، المحاسبة الضريبية، نظم المعلومات المحاسبية AIS",
    "coursesEn": "Advanced Financial Accounting, International Financial Reporting Standards (IFRS), Auditing & Internal Control, Cost Accounting, Tax Accounting, Accounting Information Systems"
   }
  ],
  "experience": [
   {
    "company": "مكتب القدس لتدقيق الحسابات والاستشارات المالية",
    "companyEn": "Al-Quds Auditing & Financial Advisory Firm",
    "role": "متدربة تدقيق حسابات ومحاسبة مالية",
    "roleEn": "Accounting & Audit Intern",
    "city": "الخليل، فلسطين",
    "cityEn": "Hebron, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "مراجعة وتدقيق أكثر من 1,500 قيد وسند مالي ومطابقتها مع الكشوفات البنكية بدقة بلغت 99.9% دون أي فروقات غير مبررة.\nالمشاركة في إعداد مسودات ميزان المراجعة والقوائم المالية (قائمة الدخل، المركز المالي، التدفقات النقدية) لأكثر من 15 منشأة تجارية.\nأتمتة نماذج تسوية الحسابات الشهرية ومطابقات ضريبة القيمة المضافة باستخدام Excel، مما قلص الوقت المستغرق في التدقيق بنسبة 40%.\nفحص عينات الفواتير والمصروفات للتأكد من الامتثال لمعايير IFRS والأنظمة الضريبية المحلية وتوثيق الملاحظات في تقارير التدقيق.\nالمساهمة في تنظيم وأرشفة السجلات المالية إلكترونياً مما سهل استرجاع الوثائق التدقيقية وسرّع من إنجاز المهام الرقابية.\nتقديم تقارير دورية لإدارة المكتب حول الانحرافات المالية والتحليلات المقارنة بين الموازنات التقديرية والتكاليف الفعلية.",
    "detailsEn": "Reconciled and audited over 1,500 financial ledger vouchers and bank statements with 99.9% verification accuracy, eliminating unreconciled variances.\nParticipated in preparing preliminary trial balances and annual financial statements (Income Statement, Balance Sheet, Cash Flow) for 15+ business entities.\nAutomated monthly reconciliation and VAT compliance spreadsheets using advanced Excel models, decreasing audit preparation cycle time by 40%.\nExamined expense documentation and vendor invoices to verify adherence to IFRS guidelines and local statutory tax regulations.\nSystematized digital archiving workflows for financial records, enhancing audit document retrieval speed and data accessibility.\nAuthored bi-weekly variance reports evaluating budgeted forecasts against actual expenditures to support client operational decisions."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: تقييم فاعلية نظم الرقابة والتدقيق الداخلي في الشركات المساهمة العامة",
    "nameEn": "Graduation Project: Evaluation of Internal Control Systems Efficacy in Public Shareholding Companies",
    "role": "باحثة رئيسية ومحللة بيانات مالية",
    "roleEn": "Lead Researcher & Financial Data Analyst",
    "tech": "Microsoft Excel Advanced, SPSS, IFRS Standards, Financial Modeling, COSO Framework",
    "details": "دراسة وتحليل نظم الرقابة الداخلية وإدارة المخاطر المالية في عينة شملت 20 شركة مساهمة عامة في فلسطين وفق إطار COSO العالمي.\nجمع وتحليل البيانات المالية والميدانية باستخدام الاستبانات والتحليل الإحصائي لاكتشاف الفجوات المحاسبية ونقاط الضعف الرقابية.\nتطوير نموذج محاسبي مقترح لتقييم المخاطر التشغيلية والحد من احتمالات التلاعب المالي والأخطاء الدفترية بنسبة ملحوظة.\nصياغة حزمة من التوصيات المهنية العملية لتعزيز الشفافية المحاسبية والامتثال الصارم لمعايير التقارير المالية الدولية.\nتقديم ومناقشة نتائج البحث أمام لجنة أكاديمية متخصصة ونيل درجة الامتياز مع التوصية باعتماد توصيات الدراسة.\nتوثيق التقرير النهائي بأسلوب منهجي دقيق مع جداول ورسوم بيانية توضيحية تدعم اتخاذ القرارات الإدارية والرقابية.",
    "detailsEn": "Conducted empirical analysis evaluating internal accounting controls across 20 corporate entities operating in Palestine utilizing the COSO framework.\nAggregated and structured quantitative financial datasets through specialized questionnaires and statistical modeling to pinpoint audit control gaps.\nEngineered a predictive risk assessment spreadsheet model designed to mitigate operational book errors and enhance ledger integrity.\nFormulated actionable advisory recommendations reinforcing accounting transparency and rigorous compliance with international reporting mandates.\nDefended research findings before a specialized academic panel, earning high distinction for methodology and empirical rigour.\nDocumented the comprehensive study with analytical dashboards and structured tables supporting managerial governance."
   }
  ],
  "skills": {
   "technical": "المعايير الدولية لإعداد التقارير المالية (IFRS)، إعداد القوائم المالية (Financial Statements Preparation)، تدقيق الحسابات والرقابة الداخلية (Internal Auditing & Controls)، التسويات البنكية (Bank Reconciliations)، المحاسبة الضريبية وضريبة القيمة المضافة (Tax & VAT Accounting)، التحليل المالي والنسب المالية (Financial Ratio Analysis)",
   "tools": "برنامج الإكسل المتقدم (Advanced Microsoft Excel - PivotTables & Formulas)، البرمجيات المحاسبية (Accounting ERP Systems - QuickBooks & Al-Shamel)، برمجيات التحليل الإحصائي (SPSS)",
   "soft": "الدقة العالية والاهتمام بالتفاصيل (Meticulous Attention to Detail)، التفكير التحليلي وحل المشكلات المالية (Analytical Problem Solving)، الأمانة والنزاهة المهنية (Ethical Integrity)، إدارة الوقت والوفاء بالمواعيد النهائية (Deadline Management)",
   "languages": "العربية (اللغة الأم — طلاقة تامة)، الإنجليزية (مهني متقدم — قراءة المصطلحات المالية وإعداد التقارير)"
  },
  "skillsEn": {
   "technical": "International Financial Reporting Standards (IFRS), Financial Statement Preparation, Internal Auditing & Controls, Bank Reconciliations, Tax Accounting & VAT Compliance, Financial Ratio Analysis, Cost Accounting, Variance Analysis",
   "tools": "Advanced Microsoft Excel (VLOOKUP, XLOOKUP, PivotTables), Accounting ERP Software (QuickBooks, Al-Shamel), Statistical Package for the Social Sciences (SPSS)",
   "soft": "Meticulous Attention to Detail, Analytical Problem Solving, Ethical Integrity & Confidentiality, Cross-Functional Communication, Deadline Prioritization",
   "languages": "Arabic (Native - Fluent), English (Professional Proficiency - Financial Terminology & Reporting)"
  },
  "certifications": [
   {
    "name": "شهادة إتقان المعايير المحاسبية الدولية (IFRS Certificate)",
    "nameEn": "International Financial Reporting Standards (IFRS) Proficiency Certificate",
    "issuer": "المجمع الدولي للمحاسبين القانونيين",
    "issuerEn": "International Arab Society of Certified Accountants",
    "year": "2025"
   },
   {
    "name": "دورة النمذجة المالية والتحليل المحاسبي عبر Excel المتقدم",
    "nameEn": "Financial Modeling & Advanced Excel Accounting Training",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "تقدير الامتياز في مقرر التدقيق والرقابة الداخلية (مثال)\nأعدت دليلاً مبسطاً لنماذج المحاسبة في Excel لزملاء الدفعة\nتطوعت في حملة توعية ضريبية للمنشآت الصغيرة (مثال)",
  "achievementsEn": "Distinction in the Auditing & Internal Control course (example)\nPrepared a simple Excel accounting templates guide for cohort colleagues\nVolunteered in a tax awareness campaign for small businesses (example)",
  "website": "www.example.com/accounting"
 },
 "cs_ai": {
  "id": "cs_ai",
  "collegeAr": "كلية التكنولوجيا والعلوم التطبيقية",
  "collegeEn": "Faculty of Technology & Applied Sciences",
  "majorAr": "الذكاء الاصطناعي وتطبيقاته",
  "majorEn": "Artificial Intelligence & its Applications",
  "hours": 135,
  "nameAr": "أسامة محمود خليل النجار",
  "nameEn": "Osama Mahmoud Khalil Al-Najjar",
  "titleAr": "مهندس ذكاء اصطناعي وعلم بيانات",
  "titleEn": "AI & Data Science Engineer",
  "email": "cs.ai.student@example.com",
  "phone": "0599001111",
  "cityAr": "نابلس",
  "cityEn": "Nablus",
  "countryAr": "فلسطين",
  "countryEn": "Palestine",
  "linkedin": "example.com/linkedin/cs-ai",
  "github": "example.com/portfolio/cs-ai",
  "summaryAr": "خريج متميز في تخصص الذكاء الاصطناعي وتطبيقاته من جامعة القدس المفتوحة (135 ساعة معتمدة) بمعرفة متقدمة في خوارزميات تعلم الآلة والتعلم العميق.\nأمتلك مهارة برمجية عالية في لغة Python، مكتبات التعلم الآلي (TensorFlow, PyTorch, Scikit-Learn)، وتحليل ومعالجة البيانات الضخمة والنصوص العربية NLP.\nنفذت مشروع تخرج نوعي لتصنيف وفحص المستندات والبيانات آلياً بنماذج التعلم العميق مع تحقيق دقة تصنيف تجاوزت 94% وسرعة معالجة فورية.\nأتقن بناء وهيكلة خوارزميات الذكاء الاصطناعي التوليدي LLMs ودمجها مع واجهات الويب الخلفية لتوفير حلول ذكية وأتمتة فعالة للمهام المعقدة.\nأمتلك شغفاً كبيراً في استكشاف أحدث نماذج الرؤية الحاسوبية ومعالجة اللغات الطبيعية والعمل التشاركي المنظم ضمن فرق البحث والتطوير الهندسي.\nأتطلع للانضمام إلى مختبر أبحاث أو شركة تقنية رائدة للمساهمة في بناء ونشر نماذج الذكاء الاصطناعي عالية الدقة والقيمة الإنتاجية.",
  "summaryEn": "High-achieving Artificial Intelligence & its Applications graduate from Al-Quds Open University (135 credit hours) with rigorous expertise in machine learning and deep neural architectures.\nProficient in Python, machine learning frameworks (PyTorch, TensorFlow, Scikit-Learn), big data preprocessing, and Natural Language Processing (NLP).\nSuccessfully engineered a deep learning graduation capstone achieving 94%+ classification accuracy on document processing benchmarks with real-time throughput.\nSkilled in integrating Large Language Models (LLMs) with scalable backend services and RESTful APIs to deliver intelligent automated enterprise solutions.\nDemonstrates strong mathematical acumen, algorithmic rigor, and an agile collaborative approach in research and development environments.\nSeeking an AI Engineering role to develop, fine-tune, and deploy performant machine learning models into robust production systems.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "الذكاء الاصطناعي وتطبيقاته (135 ساعة معتمدة)",
    "majorEn": "Artificial Intelligence & its Applications (135 credit hours)",
    "year": "2022 – 2026",
    "gpa": "89.5% (ممتاز)",
    "gpaEn": "89.5% (Excellent)",
    "courses": "خوارزميات وهياكل البيانات، تعلم الآلة، التعلم العميق، معالجة اللغات الطبيعية NLP، الرؤية الحاسوبية، الرياضيات المتقطعة والجبر الخطي",
    "coursesEn": "Algorithms & Data Structures, Machine Learning, Deep Learning, Natural Language Processing, Computer Vision, Linear Algebra"
   }
  ],
  "experience": [
   {
    "company": "مختبرات الذكاء الاصطناعي للحلول الذكية",
    "companyEn": "Smart AI Solutions Labs",
    "role": "متدرب أبحاث وتطوير ذكاء اصطناعي",
    "roleEn": "AI & Data Science Intern",
    "city": "رام الله، فلسطين",
    "cityEn": "Ramallah, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "تدريب وضبط دقة نماذج التعلم الآلي لتصنيف البيانات مع تحسين دقة النموذج من 82% إلى 94.2% باستخدام هندسة الخصائص.\nتنظيف ومعالجة أكثر من 50,000 سجل نصي ورقمي وبناء مسارات معالجة البيانات الآلية باستخدام Pandas وNumPy.\nنشر النماذج كواجهات برمجية مصغرة عبر FastAPI واختبار زمن استجابتها لضمان معالجة أقل من 80ms لكل استعلام.\nالتعاون مع فريق مهندسي البيانات لاختبار وتقييم مخرجات نماذج اللغة الكبيرة LLMs والحد من الهلوسة في الردود التخصصية.\nكتابة توثيق هندسي شامل لمنهجية جمع البيانات والتدريب وتقييم مقاييس الأداء (F1-Score, Precision, Recall).\nتقديم عروض تقنية أسبوعية حول أحدث أوراق البحث المنشورة في مؤتمرات الذكاء الاصطناعي وكيفية تطبيقها محلياً.",
    "detailsEn": "Fine-tuned and evaluated machine learning classifiers, boosting prediction accuracy from 82% to 94.2% through advanced feature engineering.\nProcessed and normalized over 50,000 tabular and textual records, constructing automated ETL data pipelines via Pandas and NumPy.\nDeployed models as microservice REST endpoints using FastAPI, maintaining sub-80ms inference response latencies.\nCollaborated with data engineering teams to benchmark LLM outputs and implement structured guardrails mitigating response hallucinations.\nAuthored comprehensive technical documentation detailing dataset curation, training protocols, and metric evaluation (F1-Score, Recall).\nDelivered weekly technical presentations reviewing state-of-the-art AI publications and translating architectures to production."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: نظام ذكي للتعرف على الوثائق وتلخيصها بنماذج التعلم العميق",
    "nameEn": "Graduation Project: Intelligent Document OCR & Summarization System using Deep Learning",
    "role": "مهندس نماذج التعلم الآلي ومطور الواجهات",
    "roleEn": "Lead Machine Learning Engineer",
    "tech": "Python, PyTorch, Transformers, HuggingFace, FastAPI, React, Docker",
    "details": "تصميم وبناء بنية عصبية عميقة تستخرج النصوص والبيانات الهيكلية من الوثائق الممسوحة ضوئياً وتلخصها بدقة لغوية متقدمة.\nجمع وتجهيز مجموعة بيانات تدريبية ثنائية اللغة تضم أكثر من 8,000 وثيقة متخصصة وتدريب النموذج على خوادم GPU.\nتطبيق تقنيات نقل التعلم (Transfer Learning) لضبط نموذج لغوي مفتوح المصدر وتحقيق أداء متميز في فهم السياق الأكاديمي.\nدمج النموذج داخل تطبيق ويب تفاعلي سريع يتيح للمستخدمين رفع الملفات وتلقي التحليل والملخص في ثوانٍ معدودة.\nتوثيق الشيفرة البرمجية واختبار استقرار الحاويات البرمجية Docker لضمان سهولة النشر على السحابة.\nنيل المركز الأول في معرض مشاريع التخرج السنوي للكلية مع إشادة لجنة التحكيم بجاهزية النظام للتطبيق التجاري.",
    "detailsEn": "Architected and trained a deep neural pipeline extracting structural data from scanned documents and synthesizing context-aware summaries.\nCurated a bilingual training corpus comprising 8,000+ domain documents, training models on accelerated GPU infrastructure.\nApplied transfer learning techniques to fine-tune open-weights language models, achieving superior academic domain comprehension.\nIntegrated inference models into an interactive web dashboard providing real-time file upload processing and instant summary generation.\nContainerized application components using Docker, ensuring streamlined multi-environment deployment and automated testing.\nAwarded first place at the annual college graduation capstone exhibition, recognized for production-ready engineering excellence."
   }
  ],
  "skills": {
   "technical": "بايثون المتقدمة (Python - NumPy, Pandas, Scipy)، تعلم الآلة (Machine Learning - Scikit-Learn)، التعلم العميق (Deep Learning - PyTorch & TensorFlow)، معالجة اللغات الطبيعية (NLP & Transformers)، ضبط نماذج اللغة الكبيرة (LLM Fine-Tuning & Prompting)، الرؤية الحاسوبية (Computer Vision - OpenCV)",
   "tools": "مكتبات HuggingFace، بيئات FastAPI & Flask، مستودعات Git & GitHub، بيئات Jupyter وGoogle Colab، حاويات Docker، قواعد بيانات المتجهات (Vector Databases - ChromaDB & Pinecone)",
   "soft": "التفكير الخوارزمي المتقدم (Algorithmic Thinking)، البحث العلمي والتقني المستمر (Scientific Curiosity)، حل المشكلات المعقدة (Complex Problem Solving)، التعاون البرمجي الجماعي (Team Collaboration)",
   "languages": "العربية (اللغة الأم — طلاقة تامة)، الإنجليزية (مهني متقدم — قراءة الأوراق العلمية والتوثيق البرمجي)"
  },
  "skillsEn": {
   "technical": "Advanced Python (NumPy, Pandas), Machine Learning (Scikit-Learn), Deep Learning (PyTorch, TensorFlow), Natural Language Processing (NLP & HuggingFace Transformers), LLM Fine-Tuning, Computer Vision (OpenCV), Vector Embeddings",
   "tools": "FastAPI, Git & GitHub, JupyterLab, Docker Containers, ChromaDB, Postman, Linux CLI, GPU Acceleration (CUDA)",
   "soft": "Algorithmic Problem Solving, Technical Research & Synthesis, Cross-Functional Communication, Agile Iteration",
   "languages": "Arabic (Native - Fluent), English (Professional Proficiency - Research Papers & Code Documentation)"
  },
  "certifications": [
   {
    "name": "شهادة التخصص في التعلم العميق (Deep Learning Specialization)",
    "nameEn": "Deep Learning Specialization Certificate",
    "issuer": "DeepLearning.AI",
    "issuerEn": "DeepLearning.AI",
    "year": "2025"
   },
   {
    "name": "دورة هندسة البيانات ومعالجة اللغات الطبيعية بالبايثون",
    "nameEn": "Data Engineering & NLP with Python Certificate",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "المركز الأول في مسابقة طلابية لنماذج تصنيف النصوص العربية (مثال)\nنشر دفتر تعليمي مفتوح عن أساسيات تعلم الآلة لزملاء الدفعة\nقدم ورشة عن استخدام الذكاء الاصطناعي بمسؤولية للطلبة (مثال)",
  "achievementsEn": "First place in a student Arabic text classification competition (example)\nPublished an open tutorial notebook on machine learning basics for cohort colleagues\nDelivered a workshop on responsible use of AI for students (example)",
  "website": "www.example.com/cs-ai"
 },
 "cyber": {
  "id": "cyber",
  "collegeAr": "كلية التكنولوجيا والعلوم التطبيقية",
  "collegeEn": "Faculty of Technology & Applied Sciences",
  "majorAr": "أمن المعلومات (تخصص فرعي)",
  "majorEn": "Information Security",
  "hours": 0,
  "nameAr": "طارق زياد إبراهيم التميمي",
  "nameEn": "Tareq Ziad Ibrahim Al-Tamimi",
  "titleAr": "أخصائي أمن سيبراني واختبار اختراق",
  "titleEn": "Cybersecurity & Security Operations Specialist",
  "email": "cyber.student@example.com",
  "phone": "0599001148",
  "cityAr": "رام الله",
  "cityEn": "Ramallah",
  "countryAr": "فلسطين",
  "countryEn": "Palestine",
  "linkedin": "example.com/linkedin/cyber",
  "github": "example.com/github/cyber",
  "summaryAr": "خريج متميز في تخصص أمن المعلومات من جامعة القدس المفتوحة بمعرفة متعمقة في حماية الشبكات والأنظمة الرقمية واكتشاف الثغرات.\nأمتلك مهارات عملية مثبتة في اختبار الاختراق الأخلاقي (Penetration Testing)، تقييم المخاطر الأمنية، وإدارة جدران الحماية وأنظمة رصد التهديدات SIEM.\nأتقن استخدام أنظمة التشغيل الأمنية Kali Linux، أدوات الفحص المتقدمة (Wireshark, Nmap, Burp Suite, Metasploit)، وكتابة سكربتات الأتمتة الأمنية بلغة Python وBash.\nأنجزت مشروع تخرج تطبيقي تمثل في بناء منصة لمحاكاة الهجمات السيبرانية واختبار فاعلية جدران الحماية وأنظمة كشف التسلل IDS في المؤسسات.\nأمتلك التزاماً صارماً بأخلاقيات الأمن الرقمي والامتثال لمعايير الأمان الدولية (ISO 27001 وNIST) مع قدرة مثبتة على التعامل مع الحوادث الأمنية والاستجابة السريعة.\nأتطلع للانضمام إلى مركز عمليات أمن المعلومات (SOC) أو فريق الاستشارات الأمنية للمساهمة في تعزيز الدفاعات الرقمية وحماية الأصول الحيوية.",
  "summaryEn": "Dedicated Information Security (minor) graduate from Al-Quds Open University with solid technical competencies in network defense, threat detection, and vulnerability assessments.\nSkilled in ethical penetration testing, risk mitigation protocols, Security Information and Event Management (SIEM), and enterprise firewall architecture.\nProficient with security distributions (Kali Linux), industry tooling (Wireshark, Nmap, Burp Suite, Metasploit), and security scripting using Python and Bash.\nSuccessfully engineered a graduation capstone simulating corporate cyber threat vectors and benchmarking Intrusion Detection System (IDS) responsiveness.\nCommitted to strict ethical governance and compliance with international cybersecurity frameworks (ISO 27001, NIST SP 800-53, OWASP Top 10).\nSeeking a Security Operations Center (SOC) Analyst or Junior Penetration Tester position to safeguard mission-critical digital assets.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "أمن المعلومات (تخصص فرعي)",
    "majorEn": "Information Security (Minor)",
    "year": "2022 – 2026",
    "gpa": "87.8% (جيد جداً)",
    "gpaEn": "87.8% (Very Good)",
    "courses": "أمن الشبكات، اختبار الاختراق الأخلاقي، التحقيق الجنائي الرقمي، التشفير وحماية البيانات، إدارة أمن المعلومات ISO 27001، نظم التشغيل المتقدمة",
    "coursesEn": "Network Security, Ethical Hacking & Pentesting, Digital Forensics, Cryptography, ISO 27001 Security Management, Advanced OS"
   }
  ],
  "experience": [
   {
    "company": "الدرع الرقمي للاستشارات وأمن المعلومات",
    "companyEn": "Digital Shield Cyber Defense Advisors",
    "role": "متدرب أمن شبكات واختبار اختراق",
    "roleEn": "Cybersecurity Intern",
    "city": "رام الله، فلسطين",
    "cityEn": "Ramallah, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "فحص وتقييم ثغرات الشبكات والتطبيقات لأكثر من 10 خوادم باستخدام Nmap وNessus وتقديم تقارير معالجة Remediation Reports.\nمراقبة سجلات حركة المرور والإنذارات الأمنية عبر منصات SIEM والمساعدة في الاستجابة لـ 45 بلاغاً أمنياً دون أي اختراق فعلي.\nاختبار أمان تطبيقات الويب ضد ثغرات OWASP Top 10 (حقن SQL، ثغرات XSS، وسوء إدارة الجلسات) وتوثيق التوصيات الوقائية.\nبرمجة سكربتات بايثون وباش مؤتمتة لمسح وتدقيق منافذ الخوادم بشكل دوري مما وفّر 8 ساعات من التدقيق اليدوي أسبوعياً.\nإعداد مواد إرشادية وتدريب الموظفين على مكافحة هجمات الهندسة الاجتماعية والتصيد الاحتيالي Phishing.\nالمشاركة في محاكاة تمارين الفريق الأحمر والأزرق (Red vs Blue Team) لرفع جاهزية الاستجابة للطوارئ السيبرانية.",
    "detailsEn": "Conducted vulnerability scans and configuration assessments across 10+ staging servers using Nmap and Nessus, delivering remediation briefs.\nMonitored network traffic logs and SIEM incident alerts, actively triaging 45 security tickets with zero uncontained incidents.\nAudited web applications against OWASP Top 10 attack surfaces (SQLi, XSS, broken access controls) providing developer fix guidelines.\nAutomated routine port scanning and service integrity scripts via Python and Bash, saving 8 hours of manual inspection each week.\nAuthored employee security awareness briefings addressing social engineering attack vectors and spear-phishing prevention.\nParticipated in collaborative Red vs Blue team simulation exercises enhancing incident response runbooks."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: منصة محاكاة الهجمات السيبرانية واختبار كفاءة جدران الحماية IDS/IPS",
    "nameEn": "Graduation Project: Cyber Threat Simulation Platform & IDS/IPS Defensive Benchmark",
    "role": "مهندس أمن سيبراني ومحلل شبكات",
    "roleEn": "Lead Security Engineer & Network Analyst",
    "tech": "Kali Linux, Snort IDS, Suricata, Wireshark, Python, Docker, Metasploit",
    "details": "بناء بيئة معزولة (Virtual Sandbox) لمحاكاة هجمات حجب الخدمة DoS، هجمات التسميم، ومحاولات اختراق جدران الحماية.\nإعداد وتهيئة نظام كشف التسلل Snort بقواعد مخصصة قادرة على كشف وحظر محاولات الاختراق بنسبة نجاح بلغت 98.4%.\nتحليل حزم البيانات الملتقطة عبر Wireshark لفك وتحليل تقنيات إخفاء الهجمات وحماية البيانات المشفرة.\nتطوير لوحة تحكم تفاعلية تعرض حالة الشبكة والتهديدات المرصودة بالوقت الفعلي مع إرسال تنبيهات فورية.\nإعداد وثيقة تقييم أمني شاملة تتضمن مصفوفة المخاطر والإجراءات الاحترازية المقترحة لحماية البنى التحتية.\nمناقشة المشروع أمام لجنة فنية متخصصة وحصوله على علامة الامتياز مع إشادة بفاعلية القواعد الدفاعية المطورة.",
    "detailsEn": "Constructed an isolated virtual sandbox simulating DDoS, ARP poisoning, and unauthorized intrusion vectors against hardened test servers.\nConfigured and fine-tuned Snort IDS detection rules, achieving a 98.4% automated detection rate against anomalous packet flows.\nCaptured and scrutinized deep packet traffic via Wireshark to deconstruct payload obfuscation techniques and validate encryption integrity.\nEngineered a real-time monitoring dashboard displaying live network telemetry, active alerts, and immediate threshold triggers.\nFormulated a comprehensive risk assessment framework incorporating risk matrices and defensive hardening procedures.\nDefended the implementation before an external expert panel, earning top honors for technical accuracy and practical defense design."
   }
  ],
  "skills": {
   "technical": "اختبار الاختراق الأخلاقي (Penetration Testing)، أمن الشبكات والأنظمة (Network Security)، إدارة أنظمة كشف التسلل (IDS/IPS - Snort & Suricata)، فحص وتحليل الثغرات (Vulnerability Assessment)، معايير OWASP لأمن تطبيقات الويب، التحقيق الجنائي الرقمي (Digital Forensics)، التشفير وأمن البيانات (Cryptography)",
   "tools": "أنظمة Kali Linux، أدوات الفحص (Wireshark, Nmap, Burp Suite, Metasploit, Nessus)، لغات البرمجة والسكربتات (Python & Bash Scripting)، إدارة الجدران النارية (pfSense & iptables)، منصات SIEM (Splunk Basics)",
   "soft": "التفكير التحليلي والتحقيق الجنائي (Investigative Mindset)، الالتزام الصارم بالأخلاقيات والسرية (Ethical Accountability)، إدارة الأزمات والاستجابة للحوادث (Incident Response)، التوثيق الفني الدقيق (Technical Reporting)",
   "languages": "العربية (اللغة الأم — طلاقة تامة)، الإنجليزية (مهني متقدم — قراءة تقارير التهديدات والمصطلحات الأمنية)"
  },
  "skillsEn": {
   "technical": "Ethical Penetration Testing, Network Defense Architecture, IDS/IPS Management (Snort/Suricata), Vulnerability Auditing, OWASP Top 10 Mitigation, Incident Response, Cryptography Protocols, Digital Forensics",
   "tools": "Kali Linux, Wireshark, Nmap, Burp Suite, Metasploit, Nessus Scanner, Python, Bash Scripting, pfSense, Splunk SIEM Basics",
   "soft": "Analytical Problem Solving, Strict Confidentiality & Ethics, Crisis Management, Technical Documentation",
   "languages": "Arabic (Native - Fluent), English (Professional Working Proficiency - Threat Intelligence Reports)"
  },
  "certifications": [
   {
    "name": "شهادة القرصنة الأخلاقية المعتمدة (CEH Preparation)",
    "nameEn": "Certified Ethical Hacker (CEH) Course Completion",
    "issuer": "المجلس الأوروبي لأمن التجارة الإلكترونية EC-Council",
    "issuerEn": "EC-Council Authorized Training",
    "year": "2025"
   },
   {
    "name": "دورة الدفاع السيبراني وتحليل الشبكات المتقدمة",
    "nameEn": "Network Defense & Packet Analysis Training",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "شارك في مسابقة التقاط العلم CTF الجامعية وحل 12 تحدياً (مثال)\nقدم جلسة توعية بالتصيد الاحتيالي لـ 50 طالباً (مثال)\nأعد دليلاً مبسطاً لكلمات المرور الآمنة للطلبة",
  "achievementsEn": "Took part in a university CTF competition and solved 12 challenges (example)\nDelivered a phishing awareness session for 50 students (example)\nPrepared a simple safe-password guide for students",
  "website": "www.example.com/cyber"
 },
 "digital_biz": {
  "id": "digital_biz",
  "collegeAr": "كلية العلوم الإدارية والاقتصادية",
  "collegeEn": "Faculty of Administrative & Economic Sciences",
  "majorAr": "إدارة الأعمال الرقمية",
  "majorEn": "Digital Business Administration",
  "hours": 132,
  "nameAr": "رامي خليل عمر الرجبي",
  "nameEn": "Rami Khalil Omar Al-Rajabi",
  "titleAr": "أخصائي أعمال رقمية وتجارة إلكترونية",
  "titleEn": "Digital Business & E-Commerce Specialist",
  "email": "digital.biz.student@example.com",
  "phone": "0599001185",
  "cityAr": "القدس",
  "cityEn": "Jerusalem",
  "countryAr": "فلسطين",
  "countryEn": "Palestine",
  "linkedin": "example.com/linkedin/digital-biz",
  "github": "example.com/github/digital-biz",
  "summaryAr": "خريج متميز في تخصص إدارة الأعمال الرقمية من جامعة القدس المفتوحة (132 ساعة معتمدة) بكفاءة عالية في التسويق الإلكتروني ونمو الأعمال.\nأمتلك مهارات تطبيقية متقدمة في إدارة الحملات الإعلانية الممولة (Meta Ads, Google Ads)، تحسين محركات البحث SEO، وتحليلات الويب Google Analytics 4.\nأتقن بناء استراتيجيات قمع المبيعات (Sales Funnels)، تسويق المحتوى الرقمي، وتحسين معدل التحويل (CRO) لتعظيم العائد على الاستثمار الإعلاني ROAS.\nنفذت مشروع تخرج نوعي لدراسة أثر التسويق عبر منصات التواصل في زيادة مبيعات المتاجر الإلكترونية المحلية مع تطبيق حملة نموذجية حققت نمواً بنسبة 35%.\nأمتلك مهارات تواصل وإقناع عالية، والقدرة على قراءة وتفسير مؤشرات الأداء التسويقية KPIs وتحويل البيانات المعقدة إلى قرارات نمو تشغيلية.\nأتطلع للانضمام إلى فريق تسويق طموح أو وكالة إعلانية رائدة للمساهمة في بناء هوية العلامة التجارية وتوسيع حصتها السوقية باحترافية.",
  "summaryEn": "Dynamic Digital Business Administration graduate from Al-Quds Open University (132 credit hours) specializing in performance digital marketing and growth analytics.\nProven proficiency in orchestrating paid ad campaigns (Meta Ads Manager, Google Ads), Search Engine Optimization (SEO), and Google Analytics 4 (GA4).\nSkilled in structuring end-to-end sales funnels, data-driven content marketing, and Conversion Rate Optimization (CRO) to maximize ROAS.\nSuccessfully executed an applied capstone project assessing social commerce strategies for local retailers, driving a 35% measurable conversion increase.\nDemonstrates analytical insight in decoding marketing KPIs, consumer journey mapping, and translating raw telemetry into revenue-generating initiatives.\nSeeking a Digital Marketing Specialist or Growth Associate role to accelerate acquisition metrics and elevate brand market footprint.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "إدارة الأعمال الرقمية (132 ساعة معتمدة)",
    "majorEn": "Digital Business Administration (132 credit hours)",
    "year": "2022 – 2026",
    "gpa": "86.9% (جيد جداً)",
    "gpaEn": "86.9% (Very Good)",
    "courses": "التسويق الرقمي، التجارة الإلكترونية، تحليلات الويب وبيانات المستهلك، إدارة الحملات الإعلانية، إدارة علاقات العملاء CRM، استراتيجيات التسويق بالمحتوى",
    "coursesEn": "Digital Marketing, E-Commerce Strategy, Web Analytics & Consumer Data, Campaign Management, CRM, Content Marketing Strategies"
   }
  ],
  "experience": [
   {
    "company": "وكالة مسار للتسويق الرقمي والحلول الإعلانية",
    "companyEn": "Masar Digital Agency & Growth Solutions",
    "role": "متدرب تسويق رقمي وإدارة حملات",
    "roleEn": "Digital Marketing Intern",
    "city": "القدس، فلسطين",
    "cityEn": "Jerusalem, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "إدارة وتحسين ميزانيات حملات إعلانية ممولة تجاوزت 8,000 دولار على منصات Meta وTikTok وتحقيق عائد إنفاق إعلاني (ROAS) بنسبة 3.8x.\nكتابة وتنسيق أكثر من 45 منشوراً إعلانياً ومحتوى تسويقياً تفاعلياً زاد من معدل التفاعل بنسبة 28% لصفحات العملاء.\nإجراء تدقيق وتحسين محركات البحث الداخلي (On-Page SEO) لـ 6 مواقع تجارية مما رفع الزيارات العضوية المجانية بنسبة 32%.\nمراقبة مسارات تحويل الزوار وإعداد تقارير تحليلية دورية عبر Google Analytics 4 لتحديد نقاط الهدر في رحلة المشتري.\nإعداد حملات البريد الإلكتروني المؤتمتة باستخدام Mailchimp وتحقيق معدل فتح تجاوز 24% ومعدل نقر 4.2%.\nالتنسيق مع مصممي الجرافيك وصناع الفيديو لإنتاج محتوى مرئي عالي الجاذبية يتوافق مع أحدث خوارزميات المنصات.",
    "detailsEn": "Managed and optimized $8,000+ paid advertising budgets across Meta and TikTok, delivering an average 3.8x Return on Ad Spend (ROAS).\nCreated and scheduled 45+ engaging copywriting campaigns and marketing creatives, driving a 28% increase in social engagement.\nConducted On-Page SEO audits for 6 e-commerce websites, increasing organic search impressions and traffic by 32% over 3 months.\nMonitored acquisition funnels and generated bi-weekly performance dashboards via Google Analytics 4 to eliminate drop-off bottlenecks.\nImplemented automated email drip workflows via Mailchimp, achieving 24%+ open rates and 4.2% click-through metrics.\nCollaborated with visual designers and video creators to deliver high-converting creative assets tailored to platform algorithms."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: استراتيجيات التسويق الرقمي لتحسين أداء ومبيعات المتاجر الإلكترونية الفلسطينية",
    "nameEn": "Graduation Project: Digital Marketing Strategies for Enhancing E-Commerce Conversion Rates",
    "role": "أخصائي استراتيجيات التسويق والتحليل",
    "roleEn": "Lead Marketing Strategist & Data Analyst",
    "tech": "Meta Ads Manager, Google Analytics 4, SEMrush, Canva Pro, WordPress / WooCommerce, Mailchimp",
    "details": "دراسة تحليلية لسلوك المستهلك الرقمي في فلسطين استهدفت عينة من 300 متسوق ومقارنة 10 متاجر إلكترونية محلية.\nبناء وتطبيق خطة تسويقية متكاملة شملت تحسين محركات البحث، الإعلانات الممولة، والتسويق بالمحتوى لمتجر إلكتروني تجريبي.\nتحقيق زيادة في المبيعات الفعلية للمتجر التجريبي بنسبة 35% وتقليص تكلفة الاستحواذ على العميل (CAC) بنسبة 22%.\nتصميم صفحات هبوط تفاعلية (Landing Pages) مخصصة للحملات مع تطبيق اختبارات A/B Testing لتحسين نسبة التحويل.\nصياغة دليل إرشادي عملي لأصحاب المشاريع الصغيرة والناشئة حول كيفية إطلاق حملات رقمية ناجحة بأقل التكاليف.\nنيل إشادة لجنة التقييم بجامعة القدس المفتوحة واعتماد نتائج المشروع كمرجع تدريبي لطلبة الكلية.",
    "detailsEn": "Conducted empirical research examining digital consumer purchasing behavior in Palestine across 300 surveyed online consumers.\nFormulated and executed an omnichannel growth marketing plan (SEO, Paid Social, Email Marketing) for a live pilot e-commerce retailer.\nDrove a 35% net increase in online sales while reducing Customer Acquisition Cost (CAC) by 22% within 60 days.\nDesigned high-converting responsive landing pages, implementing split A/B testing protocols to identify top conversion layouts.\nAuthored a practical playbook guiding SMB founders through cost-effective digital acquisition and customer retention techniques.\nCommended by the academic jury for rigorous empirical methodology and commercially actionable business results."
   }
  ],
  "skills": {
   "technical": "إدارة الحملات الممولة (Meta & Google Ads)، تحسين محركات البحث (SEO & SEM)، تحليلات الويب المتقدمة (Google Analytics 4 & Tag Manager)، تحسين معدل التحويل (CRO)، أتمتة التسويق والبريد الإلكتروني (Email Marketing)، إدارة المتاجر الإلكترونية (Shopify & WooCommerce)",
   "tools": "أدوات التحليل والكلمات المفتاحية (SEMrush, Ahrefs, Ubersuggest)، أدوات التصميم (Canva Pro)، منصات إدارة المحتوى (WordPress)، أدوات الأتمتة (Mailchimp, Zapier)",
   "soft": "التفكير التحليلي والتفسير البياني (Data Interpretation)، الإبداع في صناعة المحتوى (Creative Storytelling)، التفاوض والإقناع (Persuasive Communication)، التكيف مع تحديثات الخوارزميات (Agile Adaptability)",
   "languages": "العربية (اللغة الأم — طلاقة تامة)، الإنجليزية (مهني متقدم — كتابة الإعلانات وتحليل التقارير العالمية)"
  },
  "skillsEn": {
   "technical": "Performance Paid Ads (Meta, Google, TikTok), Search Engine Optimization (SEO/SEM), Web Analytics (Google Analytics 4, Tag Manager), Conversion Rate Optimization (CRO), Marketing Automation, Funnel Architecture",
   "tools": "SEMrush, Ahrefs, Mailchimp, WordPress/WooCommerce, Shopify, Canva Pro, Meta Ads Manager, Google Search Console",
   "soft": "Data-Driven Decision Making, Creative Copywriting, Persuasive Communication, Strategic Campaign Planning",
   "languages": "Arabic (Native - Fluent), English (Professional Proficiency - Copywriting & Campaign Reporting)"
  },
  "certifications": [
   {
    "name": "شهادة إتقان إعلانات جوجل المعتمدة (Google Ads Search Certification)",
    "nameEn": "Google Ads Search Professional Certification",
    "issuer": "Google Skillshop",
    "issuerEn": "Google Skillshop",
    "year": "2025"
   },
   {
    "name": "دورة التسويق الرقمي وتحليل البيانات المتقدمة",
    "nameEn": "Advanced Digital Marketing & Performance Analytics Training",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "فاز بالمركز الأول في مسابقة خطط الأعمال الرقمية الطلابية (مثال)\nأسس متجراً إلكترونياً تجريبياً لمنتجات حرفية محلية (مثال)\nقدم ورشة عن التجارة الإلكترونية لطلبة الفرع",
  "achievementsEn": "Won first place in a student digital business plan competition (example)\nLaunched a pilot online store for local handmade products (example)\nDelivered an e-commerce workshop for branch students",
  "website": "www.example.com/digital-biz"
 },
 "elementary_edu": {
  "id": "elementary_edu",
  "collegeAr": "كلية العلوم التربوية",
  "collegeEn": "Faculty of Educational Sciences",
  "majorAr": "المرحلة الأساسية الأولى",
  "majorEn": "Primary Education",
  "hours": 134,
  "nameAr": "نور الدين عبد الله الخطيب",
  "nameEn": "Nour El-Deen Abdullah Al-Khatib",
  "titleAr": "معلم مرحلة أساسية أولى (معلم صف)",
  "titleEn": "Primary Grades Teacher",
  "email": "elementary.edu.student@example.com",
  "phone": "0599001222",
  "cityAr": "جنين",
  "cityEn": "Jenin",
  "countryAr": "فلسطين",
  "countryEn": "Palestine",
  "linkedin": "example.com/linkedin/elementary-edu",
  "github": "example.com/portfolio/elementary-edu",
  "summaryAr": "خريج متميز في تخصص المرحلة الأساسية الأولى من جامعة القدس المفتوحة (134 ساعة معتمدة) بمعرفة أكاديمية وتطبيقية في استراتيجيات التدريس الحديثة.\nأمتلك كفاءة مثبتة في التخطيط التربوي الفعال، تصميم خطط الدروس التفاعلية، وإدارة البيئة الصفية المحفزة وفق مبادئ علم نفس النمو والتعلم النشط.\nأتقن أساليب التعليم المتمايز وخطط الدعم العلاجي للتعامل مع صعوبات التعلم والفروق الفردية داخل الصف الواحد.\nأنجزت تدريباً ميدانياً متميزاً ومشروع تخرج تطبيقي حول توظيف تكنولوجيا التعليم والوسائط التفاعلية لرفع دافعية التعلم لدى طلبة المرحلة الأساسية.\nأتمتع بمهارات تواصل وصبر استثنائية، والقدرة على بناء علاقات تربوية إيجابية مع الطلبة وأولياء الأمور والإدارات المدرسية لضمان النمو الشامل للطفل.\nأتطلع للانضمام إلى صرح تعليمي رائد لتسخير طاقاتي في إلهام الأجيال الناشئة وتطبيق أحدث استراتيجيات التعلم التفاعلي والتقويم البنائي.",
  "summaryEn": "Passionate Primary Education graduate from Al-Quds Open University (134 credit hours) with practical grounding in contemporary pedagogical strategies.\nProven expertise in structuring engaging lesson plans, classroom management, and fostering inclusive learning environments rooted in developmental psychology.\nSkilled in differentiated instruction and individual remedial support plans tailored to diverse learning styles and learning difficulties within the regular classroom.\nSuccessfully completed intensive student-teaching field practicums and an applied graduation thesis integrating ed-tech gamification to boost elementary student retention.\nExhibits exceptional empathy, active listening, patience, and collaborative communication with learners, parents, and multidisciplinary faculty teams.\nSeeking an Elementary Educator or Learning Support Teacher role to foster student academic growth and developmental potential.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "المرحلة الأساسية الأولى (134 ساعة معتمدة)",
    "majorEn": "Primary Education (134 credit hours)",
    "year": "2022 – 2026",
    "gpa": "88.7% (ممتاز)",
    "gpaEn": "88.7% (Excellent)",
    "courses": "طرق تدريس المرحلة الأساسية، استراتيجيات التعلم النشط، صعوبات التعلم والتشخيص، تكنولوجيا التعليم، علم نفس النمو، التقويم والقياس التربوي",
    "coursesEn": "Elementary Teaching Methods, Active Learning Strategies, Learning Difficulties & Diagnosis, Educational Technology, Developmental Psychology, Educational Assessment"
   }
  ],
  "experience": [
   {
    "company": "مدارس المستقبل النموذجية للتعليم الأساسي",
    "companyEn": "Al-Mustaqbal Elementary Model School",
    "role": "معلم متدرب — المرحلة الأساسية الأولى",
    "roleEn": "Student Teacher Intern",
    "city": "جنين، فلسطين",
    "cityEn": "Jenin, Palestine",
    "date": "02/2025 – 05/2025",
    "details": "تدريس وإدارة صف دراسي يضم 28 طالباً في المرحلة الأساسية وتطبيق أساليب التعلم باللعب والاستقصاء بنجاح تام.\nرفع متوسط تحصيل الطلبة في مهارات القراءة والكتابة بنسبة 25% من خلال إطلاق برنامج القارئ الصغير التفاعلي.\nتصميم 12 خطة دعم علاجي فردية للطلبة الذين يواجهون صعوبات تعلم في الرياضيات واللغة مع متابعة أسبوعية دقيقة.\nتوظيف الوسائط الرقمية والسبورة التفاعلية لإنتاج وسائل بصرية وألعاب تعليمية حركية زادت من مشاركة الطلبة بنسبة 35%.\nإعداد وتطبيق أدوات التقويم التكويني والتشخيصي ومشاركة تقارير أداء دورية وبناءة مع أولياء الأمور لتعزيز المتابعة المنزلية.\nالمساهمة الفاعلة في تنظيم الأنشطة اللاصفية والفعاليات الثقافية المدرسية التي تعزز القيم الإيجابية والعمل الجماعي لدى الأطفال.",
    "detailsEn": "Instructed and managed an inclusive elementary classroom of 28 pupils, successfully integrating game-based learning and inquiry strategies.\nElevated class reading fluency and foundational literacy scores by 25% through the implementation of an interactive guided-reading initiative.\nDesigned and monitored 12 individual remedial support plans for learners exhibiting reading and numeracy challenges.\nIntegrated interactive whiteboards and gamified educational multimedia, boosting student active classroom participation by 35%.\nAdministered diagnostic and formative assessments, communicating clear, constructive progress evaluations with parents to reinforce home support.\nOrganized extracurricular cultural workshops and character-building school clubs fostering collaboration and student confidence."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: فاعلية توظيف الوسائط التعليمية الرقمية في تنمية مهارات التفكير لدى طلبة المرحلة الأساسية",
    "nameEn": "Graduation Project: Impact of Interactive Educational Media on Critical Thinking Skills in Elementary Students",
    "role": "باحث رئيسي ومصمم وسائل تعليمية",
    "roleEn": "Lead Educational Researcher & Instructional Designer",
    "tech": "Educational Gamification, Kahoot, Canva for Education, Interactive Storytelling, SPSS",
    "details": "دراسة شبه تجريبية استهدفت 60 طالباً لقياس أثر البرمجيات التفاعلية في تحسين مهارات الفهم والاستيعاب وحل المشكلات.\nتصميم محتوى تعليمي رقمي تفاعلي يغطي مفاهيم العلوم والرياضيات الأساسية مدعماً بالرسوم المتحركة والأنشطة الذاتية.\nقياس الفروق الإحصائية بين المجموعتين الضابطة والتجريبية حيث أظهرت النتائج تفوقاً ذا دلالة إحصائية للمجموعة المستخدمة للوسائط بنسبة 30%.\nتقديم نموذج مقترح للمعلمين حول كيفية دمج التكنولوجيا في الغرف الصفية دون تشتيت انتباه الطلبة أو إهدار وقت الحصة.\nعرض نتائج البحث في اليوم الدراسي السنوي لكلية العلوم التربوية ونيل إشادة خاصة من المشرفين التربويين بوزارة التربية.\nنشر ملخص الدراسة في النشرة الأكاديمية للجامعة مع توفير الأدوات التعليمية المطورة مجاناً للمدارس المحلية.",
    "detailsEn": "Conducted a quasi-experimental study evaluating 60 elementary students to measure comprehension gains using gamified digital courseware.\nEngineered interactive learning multimedia modules explaining foundational science and math concepts through animations and interactive quizzes.\nCalculated statistical significance testing (SPSS) demonstrating a 30% performance advantage for the experimental cohort utilizing multimedia.\nStructured an instructional implementation guide helping teachers weave digital tools into daily lessons without causing classroom friction.\nPresented findings at the Educational Sciences Annual Colloquium, receiving distinguished commendations from Ministry pedagogical supervisors.\nPublished research insights in the university educational digest, distributing the open-source learning tools to local elementary schools."
   }
  ],
  "skills": {
   "technical": "تصميم التدريس وبناء خطط الدروس (Instructional Design & Lesson Planning)، خطط الدعم العلاجي والتعليم المتمايز (Remedial Support & Differentiated Instruction)، استراتيجيات التعلم النشط واللعب (Active & Game-Based Learning)، إدارة البيئة الصفية وضبط السلوك (Classroom Management & Behavior Modification)، التقويم التربوي والامتحانات (Educational Assessment)، تكنولوجيا التعليم (EdTech Integration)",
   "tools": "السبورة التفاعلية (Interactive Smartboards)، منصات الألعاب التعليمية (Kahoot, Quizizz, Wordwall)، أدوات التصميم التعليمي (Canva for Education)، حزمة Microsoft Office التعليمية",
   "soft": "الصبر والتعاطف العالي (Patience & Empathy)، مهارات التواصل مع الأطفال وأولياء الأمور (Family & Child Communication)، الإبداع والمرونة التدريسية (Pedagogical Adaptability)، القيادة الصفية الإيجابية (Positive Classroom Leadership)",
   "languages": "العربية (اللغة الأم — فصاحة وسلامة نطق ممتازة)، الإنجليزية (جيد جداً — قراءة المصادر التربوية والتدريس الأساسي)"
  },
  "skillsEn": {
   "technical": "Instructional Design, Lesson Planning, Remedial Support Plans, Differentiated Instruction, Active Learning Strategies, Classroom Management, Behavior Modification, Formative & Summative Assessment, EdTech Integration",
   "tools": "Interactive Smartboards, Kahoot, Quizizz, Wordwall, Canva for Education, Google Classroom, Microsoft 365 Education",
   "soft": "Empathy, Child Psychology Understanding, Active Listening, Parent Communication, Creative Problem Solving",
   "languages": "Arabic (Native - Fluent & Clear Articulation), English (Professional Working Proficiency - Educational Literature)"
  },
  "certifications": [
   {
    "name": "شهادة إتقان استراتيجيات التدريس الحديثة والتعلم النشط",
    "nameEn": "Contemporary Teaching Strategies & Active Learning Certificate",
    "issuer": "المعهد الوطني للتدريب التربوي",
    "issuerEn": "National Institute for Educational Training",
    "year": "2025"
   },
   {
    "name": "دورة التعليم المتمايز ودعم صعوبات التعلم",
    "nameEn": "Differentiated Instruction & Learning Support Training",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "نظم يوماً علمياً مفتوحاً لطلبة الصفوف الأولى (مثال)\nأعد حقيبة ألعاب تعليمية للرياضيات استخدمتها المدرسة\nتطوع في برنامج دعم القراءة للأطفال في مكتبة محلية (مثال)",
  "achievementsEn": "Organized an open science day for early grade students (example)\nMade a math educational games kit used by the school\nVolunteered in a children reading support program at a local library (example)",
  "website": "www.example.com/elementary-edu"
 },
 "new_media": {
  "id": "new_media",
  "collegeAr": "كلية الإعلام",
  "collegeEn": "Faculty of Media & Mass Communication",
  "majorAr": "الإعلام الجديد",
  "majorEn": "New Media",
  "hours": 133,
  "nameAr": "هلا سمير عبد الرؤوف زلوم",
  "nameEn": "Hala Samir Abdulraouf Zalloum",
  "titleAr": "أخصائية إعلام جديد وصناعة محتوى رقمي",
  "titleEn": "New Media & Digital Content Producer",
  "email": "new.media.student@example.com",
  "phone": "0599001259",
  "cityAr": "رام الله",
  "cityEn": "Ramallah",
  "countryAr": "فلسطين",
  "countryEn": "Palestine",
  "linkedin": "example.com/linkedin/new-media",
  "github": "example.com/portfolio/new-media",
  "summaryAr": "خريجة متميزة في تخصص الإعلام الجديد من جامعة القدس المفتوحة (133 ساعة معتمدة) بشغف إعلامي واحترافية في صناعة المحتوى الرقمي.\nأمتلك مهارات صحفية متقدمة في صحافة الموبايل (MoJo)، التصوير الاحترافي، المونتاج الرقمي، وإدارة الحسابات المؤسسية على منصات التواصل الاجتماعي.\nأتقن صياغة البيانات الصحفية، التغطيات الإخبارية الميدانية، السرد القصصي الرقمي (Digital Storytelling)، والتخطيط للحملات الإعلامية والتوعوية.\nأنجزت مشروع تخرج نوعي تمثل في إنتاج سلسلة وثائقية رقمية قصيرة حول التراث والابتكار الشبابي الفلسطيني حققت آلاف المشاهدات والتفاعل العالي.\nأتمتع بحس تحريري رفيع والتزام بالمعايير الأخلاقية والمصداقية الصحفية، مع إتقان برامج المونتاج الرائدة (Adobe Premiere Pro, CapCut, Photoshop).\nأتطلع للانضمام إلى مؤسسة إعلامية عريقة أو دائرة علاقات عامة استراتيجية لقيادة إنتاج المحتوى الرقمي وبناء الصورة الذهنية الإيجابية باقتدار.",
  "summaryEn": "Creative New Media graduate from Al-Quds Open University (133 credit hours) with practical proficiency in multimedia storytelling and institutional communications.\nExpertise in mobile journalism (MoJo), field reporting, digital video editing, social media management, and corporate press release writing.\nSkilled in crafting compelling digital storytelling campaigns, media relations, crisis communication planning, and visual brand identity development.\nProduced an acclaimed digital documentary series spotlighting Palestinian youth innovation, achieving widespread cross-platform viewership.\nCommitted to strict journalistic ethics, fact-checking accuracy, and industry-standard creative tooling (Adobe Premiere Pro, Photoshop, CapCut).\nSeeking a Digital Media Specialist or Corporate Communications Officer position to produce high-impact storytelling and elevate public engagement.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "الإعلام الجديد (133 ساعة معتمدة)",
    "majorEn": "New Media (133 credit hours)",
    "year": "2022 – 2026",
    "gpa": "89.1% (ممتاز)",
    "gpaEn": "89.1% (Excellent)",
    "courses": "صحافة الموبايل والإنتاج الرقمي، العلاقات العامة والاتصال المؤسسي، المونتاج والإخراج التلفزيوني، التحرير الصحفي الرقمي، الإعلام والقانون، إدارة منصات التواصل",
    "coursesEn": "Mobile Journalism (MoJo), Public Relations & Corporate Comms, Video Editing & Production, Digital News Writing, Media Law & Ethics, Social Media Strategy"
   }
  ],
  "experience": [
   {
    "company": "شبكة أفق للإعلام والإنتاج الرقمي",
    "companyEn": "Ufuq Media & Digital Production Network",
    "role": "متدربة إنتاج إعلامي ومحتوى رقمي",
    "roleEn": "Digital Media Production Intern",
    "city": "رام الله، فلسطين",
    "cityEn": "Ramallah, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "إنتاج ومونتاج أكثر من 30 فيديو قصير (Reels & Shorts) بأسلوب صحافة الموبايل حققت مجتمعة أكثر من 350,000 مشاهدة.\nصياغة 20 بياناً صحفياً وتغطية ميدانية لفعاليات اقتصادية وثقافية ونشرها في المنصات الإخبارية الشريكة بدقة لغوية تامة.\nإدارة جدول النشر اليومي لحسابات المؤسسة مما ساهم في رفع نسبة الوصول العضوي للحسابات بنسبة 45% وتنمية المتابعين.\nإجراء المقابلات الصحفية المصورة وإعداد نصوص الحوار مع الشخصيات المجتمعية والمؤثرين بمهنية عالية ولباقة.\nتصميم بوسترات وبطاقات اقتباس رقمية باستخدام Adobe Photoshop لتعزيز الهوية البصرية للشبكة.\nتدقيق الحقائق ومراجعة المحتوى الصحفي لضمان خلوه من الأخبار المضللة والتزامه الصارم بميثاق الشرف الإعلامي.",
    "detailsEn": "Produced and edited 30+ short-form mobile journalism videos (Reels/Shorts), accumulating over 350,000 organic views.\nAuthored 20 corporate press releases and field briefs for cultural forums, distributed across syndication channels with high editorial accuracy.\nCoordinated editorial content calendars, increasing cross-channel organic reach by 45% within a 3-month window.\nConducted live video interviews and authored scripted dialogue for community leaders and cultural stakeholders.\nDesigned visual infographics, digital quote cards, and branded thumbnails utilizing Adobe Photoshop and Illustrator.\nExecuted rigorous fact-checking and media verification procedures maintaining journalistic integrity and source credibility."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: سلسلة وثائقية رقمية تفاعلية حول المبادرات الريادية والابتكار الشبابي",
    "nameEn": "Graduation Project: Interactive Digital Documentary Series on Palestinian Youth Social Innovation",
    "role": "معدة ومخرجة ومونتيرة رئيسية",
    "roleEn": "Lead Producer, Director & Editor",
    "tech": "Adobe Premiere Pro, Adobe Audition, Mobile Rig 4K, Photoshop, Social Media Analytics",
    "details": "إعداد وإنتاج وإخراج سلسلة وثائقية مكونة من 4 حلقات تتناول قصص نجاح وتحديات رياديي الأعمال الشباب في فلسطين.\nتصوير المشاهد الميدانية بجودة 4K باستخدام معدات التصوير المحمولة وتطبيق تقنيات الإضاءة السينمائية وهندسة الصوت الاحترافية.\nمونتاج الحلقات وإضافة المؤثرات البصرية والصوتية والنصوص التوضيحية ثنائية اللغة (عربي / إنجليزي) عبر Premiere Pro.\nإطلاق حملة ترويجية رقمية مرافقة للسلسلة حققت تفاعلاً واسعاً ونالت أكثر من 85,000 مشاهدة خلال أسبوع الإطلاق.\nتنظيم حفل عرض خاص بالجامعة بحضور عمداء الكليات وممثلي المؤسسات الإعلامية الرسمية ونيل إشادة استثنائية.\nالفوز بجائزة التميز في الإنتاج الإعلامي الرقمي لعام 2026 على مستوى مشاريع تخرج كليات الإعلام في فلسطين.",
    "detailsEn": "Scripted, filmed, and directed a 4-episode digital documentary series examining challenges faced by young Palestinian entrepreneurs.\nExecuted 4K multi-camera field cinematography, professional field audio capture, and cinematic three-point lighting setups.\nEdited multi-track video and engineered dynamic sound design with bilingual captioning (Arabic/English) using Adobe Premiere Pro.\nOrchestrated a multi-channel digital launch campaign generating 85,000+ organic video views within the initial premier week.\nHosted a dedicated premiere screening attended by academic deans, journalism faculty, and national media representatives.\nHonored with the 2026 Excellence in Digital Journalism Award across Palestinian university communications faculties."
   }
  ],
  "skills": {
   "technical": "صحافة الموبايل والإنتاج الرقمي (Mobile Journalism - MoJo)، المونتاج الرقمي وإخراج الفيديو (Digital Video Editing)، السرد القصصي الرقمي (Digital Storytelling)، صياغة البيانات الصحفية والتحرير الإخباري (Press Release & News Writing)، إدارة السمعة والاتصال المؤسسي (Corporate PR & Reputation Management)، استراتيجيات النشر الرقمي (Social Media Management)",
   "tools": "برامج المونتاج والصوت (Adobe Premiere Pro, CapCut, Audition)، برامج التصميم البصري (Adobe Photoshop, Canva)، معدات التصوير وصناعة المحتوى (DSLR & Smartphone 4K Rigs, Wireless Mics)",
   "soft": "التواصل الفعال ومهارات الحوار (Interpersonal Communication)، الحس الإبداعي البصري (Visual Creativity)، إدارة ضغوط التغطيات الميدانية (Working under Deadline Pressure)، العمل الجماعي والمرونة (Team Collaboration)",
   "languages": "العربية (اللغة الأم — فصاحة تامة وبلاغة صحفية)، الإنجليزية (مهني متقدم — ترجمة الأخبار وإجراء المقابلات)"
  },
  "skillsEn": {
   "technical": "Mobile Journalism (MoJo), Video Production & Non-Linear Editing, Digital Storytelling, Press Release Writing, Media Relations, Corporate Communications, Social Media Strategy, Media Ethics",
   "tools": "Adobe Premiere Pro, Adobe Photoshop, CapCut, Adobe Audition, Canva, Meta Creator Studio, Audio/Video Rigs",
   "soft": "Public Speaking & Interviewing, Visual Creativity, Crisis Communications, Adaptability under Fast-Paced Deadlines",
   "languages": "Arabic (Native - Eloquent Journalistic Expression), English (Professional Working Proficiency - News Translation & Interviews)"
  },
  "certifications": [
   {
    "name": "شهادة إنتاج الفيديو وصحافة الموبايل الاحترافية",
    "nameEn": "Professional Mobile Journalism & Video Production Certificate",
    "issuer": "مركز تطوير الإعلام",
    "issuerEn": "Media Development Center",
    "year": "2025"
   },
   {
    "name": "دورة إدارة الحملات الإعلامية والعلاقات العامة الاستراتيجية",
    "nameEn": "Strategic Public Relations & Campaign Management Training",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "أنتج بودكاست طلابي من 8 حلقات عن قضايا الشباب (مثال)\nنشرت 6 تقارير مصورة في منصات إخبارية محلية (مثال)\nفازت بجائزة أفضل تقرير مصور على مستوى الفرع (مثال)",
  "achievementsEn": "Produced a student podcast of 8 episodes on youth issues (example)\nPublished 6 video reports on local news platforms (example)\nWon best video report at the branch level (example)",
  "website": "www.example.com/new-media"
 },
 "social_work": {
  "id": "social_work",
  "collegeAr": "كلية التنمية الاجتماعية والأسرية",
  "collegeEn": "Faculty of Social & Family Development",
  "majorAr": "الخدمة الاجتماعية",
  "majorEn": "Social Work",
  "hours": 132,
  "nameAr": "مريم كمال حسن القواسمي",
  "nameEn": "Maryam Kamal Hassan Al-Qawasmi",
  "titleAr": "أخصائية خدمة اجتماعية وإرشاد أسري",
  "titleEn": "Social Worker & Family Support Specialist",
  "email": "social.work.student@example.com",
  "phone": "0599001296",
  "cityAr": "الخليل",
  "cityEn": "Hebron",
  "countryAr": "فلسطين",
  "countryEn": "Palestine",
  "linkedin": "example.com/linkedin/social-work",
  "github": "example.com/portfolio/social-work",
  "summaryAr": "خريجة متميزة في تخصص الخدمة الاجتماعية من جامعة القدس المفتوحة (132 ساعة معتمدة) بمعرفة متقدمة في أساليب التدخل الاجتماعي وإدارة الحالات.\nأمتلك مهارات مهنية عالية في دراسة الحالة (Case Study)، تقديم الدعم النفسي والاجتماعي، إعداد تقارير التقييم الاجتماعي، وتصميم برامج الرعاية الأسرية.\nأتقن آليات التمكين المجتمعي، التنسيق مع المؤسسات الأهلية والحكومية، وتخطيط وتنفيذ المبادرات التوعوية الداعمة للفئات الأقل حظاً والطفولة والأسرة.\nأنجزت تدريباً ميدانياً مكثفاً في مراكز الرعاية الاجتماعية ومشروع تخرج تطبيقي لدراسة أثر برامج التمكين الاقتصادي على تعزيز استقرار الأسر الهشة.\nألتزم بأعلى معايير السرية المهنية وأخلاقيات العمل الاجتماعي، وأمتلك قدرة استثنائية على بناء علاقات ثقة إيجابية مع الحالات والمستفيدين.\nأتطلع للانضمام إلى منظمة إنسانية دولية أو مؤسسة تنموية وطنية للمساهمة في تقديم الرعاية الاجتماعية المتكاملة وبناء مجتمعات مستدامة.",
  "summaryEn": "Dedicated Social Work graduate from Al-Quds Open University (132 credit hours) equipped with rigorous competencies in community intervention and case management.\nProficient in diagnostic case assessments, psychosocial counseling, vulnerable family support planning, and human rights advocacy.\nSkilled in structuring community empowerment initiatives, inter-agency humanitarian coordination, and youth development workshops.\nCompleted 400+ hours of clinical fieldwork and an applied graduation thesis assessing socio-economic empowerment programs for marginalized households.\nCommitted to strict professional ethics, client confidentiality, trauma-informed care principles, and cross-cultural empathy.\nSeeking a Case Worker or Community Outreach Officer role within humanitarian agencies or non-profit organizations to advance social equity.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "الخدمة الاجتماعية (132 ساعة معتمدة)",
    "majorEn": "Social Work (132 credit hours)",
    "year": "2022 – 2026",
    "gpa": "87.4% (جيد جداً)",
    "gpaEn": "87.4% (Very Good)",
    "courses": "طرق الخدمة الاجتماعية (خدمة الفرد والجماعة)، دراسة الحالة والتشخيص، تنمية المجتمع المحلي، رعاية الأسرة والطفولة، علم النفس الاجتماعي، السياسات والرعاية الاجتماعية",
    "coursesEn": "Social Work Methods (Casework & Groupwork), Case Diagnosis, Community Development, Family & Child Welfare, Social Psychology, Social Policy"
   }
  ],
  "experience": [
   {
    "company": "جمعية التنمية والتمكين الاجتماعي",
    "companyEn": "Social Empowerment & Development Association",
    "role": "أخصائية اجتماعية متدربة — إدارة الحالات",
    "roleEn": "Social Work & Case Management Intern",
    "city": "الخليل، فلسطين",
    "cityEn": "Hebron, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "إدارة ومتابعة ملفات 35 حالة أسرية وإجراء المقابلات التشخيصية والزيارات الميدانية لتقييم الاحتياجات النفسية والاجتماعية.\nإعداد خطط تدخل اجتماعي فردية وجماعية ساهمت في إعادة إلحاق 8 أطفال منقطعين عن التعليم بالمدارس النظامية.\nتنظيم وتيسير 6 ورش عمل توعوية لأولياء الأمور حول الإرشاد الأسري والتربية الإيجابية بمشاركة أكثر من 120 سيدة.\nالتنسيق مع الجمعيات الخيرية والمؤسسات الطبية لتقديم المساعدات العينية والخدمات الصحية للحالات المحتاجة بكفاءة وسرعة.\nكتابة تقارير تقييم الحالة الاجتماعية والتوثيق الدوري وفق معايير الحماية والسرية المعتمدة لدى وزارة التنمية الاجتماعية.\nالمساهمة في تنظيم فعاليات الدعم النفسي والترفيهي للأطفال الأيتام وذوي الإعاقة لتعزيز دمجهم الاجتماعي.",
    "detailsEn": "Managed active caseloads for 35 vulnerable families, conducting structured diagnostic interviews and home assessment visits.\nFormulated personalized intervention care plans, successfully reintegrating 8 out-of-school children into formal education classrooms.\nFacilitated 6 community empowerment and positive parenting workshops engaging 120+ women and local caregivers.\nLiaised with humanitarian NGOs and healthcare clinics to coordinate urgent in-kind assistance and primary medical referrals.\nAuthored comprehensive psychosocial assessment reports strictly adhering to Ministry of Social Development confidentiality guidelines.\nOrganized recreational psycho-social support events for orphans and children with disabilities, fostering social inclusion."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: فاعلية برامج التمكين الاقتصادي والاجتماعي في تحسين جودة حياة الأسر المستفيدة",
    "nameEn": "Graduation Project: Impact of Socio-Economic Empowerment Programs on Quality of Life for Vulnerable Families",
    "role": "باحثة رئيسية ومحللة بيانات ميدانية",
    "roleEn": "Lead Social Researcher & Field Evaluator",
    "tech": "Qualitative Interviews, Focus Groups, Survey Methodology, SPSS, Social Impact Metrics",
    "details": "إجراء دراسة ميدانية استهدفت عينة من 80 أسرة مستفيدة من مشاريع التمكين الصغيرة لقياس الأثر الاقتصادي والنفسي والاجتماعي.\nتصميم أدوات البحث الاجتماعي التي شملت المقابلات المتعمقة ومجموعات النقاش المركزة (FGDs) والاستبانات المقننة.\nتحليل البيانات وإثبات أن برامج التدريب المهني والتمكين ساهمت في خفض الاعتماد على المساعدات الطارئة بنسبة 40%.\nصياغة مقترح تدخل اجتماعي مؤسسي يربط بين الدعم المالي والمساندة النفسية لضمان استدامة المشاريع الأسرية الصغيرة.\nمناقشة البحث أمام لجنة أكاديمية متخصصة ونيل درجة الامتياز مع إشادة ممثلي المنظمات الإنسانية المشاركين في المناقشة.\nتقديم ملخص تنفيذي للمنظمات غير الحكومية الشريكة للاستفادة من مخرجات الدراسة في تصميم تدخلاتها المستقبلية.",
    "detailsEn": "Executed an empirical field research study assessing 80 marginalized households enrolled in vocational micro-enterprise programs.\nDesigned qualitative in-depth interview frameworks, focus group discussions (FGDs), and standardized socioeconomic metric surveys.\nSynthesized survey data demonstrating that targeted vocational mentoring reduced emergency relief dependency by 40%.\nFormulated a multidimensional intervention framework coupling micro-finance capital with ongoing family counseling.\nDefended the study before a faculty panel, earning highest honors for practical field methodology and community relevance.\nDelivered executive briefs to partner humanitarian NGOs to inform future livelihood and community resilience programming."
   }
  ],
  "skills": {
   "technical": "إدارة الحالات والتدخل الاجتماعي (Case Management & Social Intervention)، دراسة الحالة والتشخيص النفسي الاجتماعي (Psychosocial Assessment)، التمكين المجتمعي وحشد الموارد (Community Mobilization)، تصميم برامج الرعاية الأسرية والطفولة (Family & Child Care Planning)، إعداد تقارير البحث الاجتماعي (Social Reporting)، مهارات الوساطة وحل النزاعات الأسرية (Family Mediation)",
   "tools": "أنظمة إدارة قواعد بيانات المستفيدين، برامج التحليل الإحصائي (SPSS)، حزمة Microsoft Office لإعداد التقارير المهنية",
   "soft": "التعاطف العالي والاستماع النشط (Empathy & Active Listening)، السرية والنزاهة المهنية الصارمة (Strict Confidentiality & Ethics)، مهارات الاتصال الإنساني (Interpersonal Communication)، إدارة المواقف الحرجة والأزمات (Crisis Intervention)",
   "languages": "العربية (اللغة الأم — طلاقة تامة ولباقة تواصل)، الإنجليزية (جيد جداً — إعداد تقارير المنظمات الدولية)"
  },
  "skillsEn": {
   "technical": "Case Management, Psychosocial Diagnostic Assessment, Community Mobilization, Child Protection Principles, Family Counseling, Social Policy Analysis, Crisis Intervention, Qualitative Research",
   "tools": "SPSS Statistical Tool, Case Management Database Systems, Microsoft Office Suite for Human Services",
   "soft": "Empathy, Active Listening, High Ethical Integrity & Discretion, De-escalation & Conflict Resolution, Resilience",
   "languages": "Arabic (Native - Fluent), English (Professional Proficiency - NGO Reporting & International Frameworks)"
  },
  "certifications": [
   {
    "name": "شهادة إدارة الحالات والدعم النفسي الاجتماعي في الطوارئ",
    "nameEn": "Case Management & Emergency Psychosocial Support Certificate",
    "issuer": "الهلال الأحمر الفلسطيني بالتنسيق مع اليونيسف",
    "issuerEn": "Palestine Red Crescent Society in coordination with UNICEF",
    "year": "2025"
   },
   {
    "name": "دورة مهارات الإرشاد الأسري وحل النزاعات المجتمعية",
    "nameEn": "Family Counseling & Community Conflict Mediation Training",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "قادت حملة تطوعية لدعم 30 أسرة محتاجة بالتعاون مع جهات محلية (مثال)\nنظمت ورشة عن التواصل مع الأسر للطلبة (مثال)\nعضو في لجنة الأنشطة المجتمعية الطلابية",
  "achievementsEn": "Led a volunteer campaign supporting 30 families in need with local bodies (example)\nOrganized a family communication workshop for students (example)\nMember of the student community activities committee",
  "website": "www.example.com/social-work"
 },
 "english_trans": {
  "id": "english_trans",
  "collegeAr": "كلية الآداب",
  "collegeEn": "Faculty of Arts",
  "majorAr": "اللغة الإنجليزية وآدابها",
  "majorEn": "English Language & Literature",
  "hours": 132,
  "nameAr": "لينا ماجد صبحي الأشهب",
  "nameEn": "Lina Majed Subhi Al-Ashhab",
  "titleAr": "مترجمة متخصصة وأخصائية اتصال دولي",
  "titleEn": "Professional Translator & Communications Specialist",
  "email": "english.trans.student@example.com",
  "phone": "0599001333",
  "cityAr": "نابلس",
  "cityEn": "Nablus",
  "countryAr": "فلسطين",
  "countryEn": "Palestine",
  "linkedin": "example.com/linkedin/english-trans",
  "github": "example.com/portfolio/english-trans",
  "summaryAr": "خريجة متميزة في تخصص اللغة الإنجليزية وآدابها من جامعة القدس المفتوحة (132 ساعة معتمدة) بطلاقة لغوية تامة في اللغتين الإنجليزية والعربية.\nأمتلك مهارات احترافية في الترجمة التحريرية المتخصصة (القانونية، الاقتصادية، التقنية، والأكاديمية) والترجمة الفورية والتتبعية وإعداد المحتوى ثنائي اللغة.\nأتقن استخدام أدوات الترجمة بمساعدة الحاسوب الرائدة (CAT Tools مثل SDL Trados وMemoQ)، وتوطين المواقع والتطبيقات (Localization)، وتدقيق النصوص وضبط الجودة QA.\nأنجزت مشروع تخرج نوعي حول ترجمة وتوطين المصطلحات الرقمية والتقنية الحديثة ومعالجة التحديات اللغوية والثقافية بين الإنجليزية والعربية.\nأتمتع بحس لغوي دقيق والتزام صارم بالأمانة العلمية وتسليم المشاريع في المواعيد المحددة، مع مهارات تواصل دولي وبروتوكول رفيعة المستوى.\nأتطلع للانضمام إلى منظمة دولية، دار ترجمة رائدة، أو فريق تواصل مؤسسي للمساهمة في بناء جسور الاتصال اللغوي باحترافية وتميز.",
  "summaryEn": "Accomplished English Language & Literature graduate from Al-Quds Open University (132 credit hours) with bilingual fluency in English and Arabic.\nDemonstrates extensive competence in specialized translation (Legal, Commercial, Technical, Academic), consecutive interpretation, and bilingual editing.\nProficient in Computer-Assisted Translation (CAT) technologies (SDL Trados, MemoQ), website localization workflows, and translation quality assurance (QA).\nSuccessfully delivered an applied translation capstone examining digital terminology localization and cross-cultural linguistic adaptation.\nExhibits exceptional semantic precision, cultural sensitivity, deadline compliance, and international communications protocol standards.\nSeeking a Translator, Localizer, or Bilingual Communications Specialist role within global organizations or professional translation agencies.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "اللغة الإنجليزية وآدابها (132 ساعة معتمدة)",
    "majorEn": "English Language & Literature (132 credit hours)",
    "year": "2022 – 2026",
    "gpa": "90.2% (ممتاز)",
    "gpaEn": "90.2% (Excellent)",
    "courses": "نظريات الترجمة وتطبيقاتها، الترجمة القانونية والاقتصادية، اللغويات التطبيقية وعلم الدلالة، الترجمة الشفوية والتتبعية، الكتابة المتقدمة، الأدب المقارن",
    "coursesEn": "Translation Theories & Practice, Legal & Business Translation, Applied Linguistics & Semantics, Consecutive Interpreting, Advanced Composition, Comparative Literature"
   }
  ],
  "experience": [
   {
    "company": "دار الأفق للترجمة والتعريب والخدمات اللغوية",
    "companyEn": "Al-Ufuq Localization & Translation House",
    "role": "مترجمة ومدققة لغوية متدربة",
    "roleEn": "Translation & Localization Intern",
    "city": "نابلس، فلسطين",
    "cityEn": "Nablus, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "ترجمة وتدقيق أكثر من 65,000 كلمة في المجالات القانونية، التقنية، وحقوق الإنسان من الإنجليزية إلى العربية والعكس بدقة لغوية تامة.\nاستخدام أدوات الترجمة بمعاونة الحاسوب (SDL Trados Studio) وبناء بنوك المصطلحات (Termbases) وذواكر الترجمة (TMs).\nتعريب وتوطين واجهات مستخدم ومقالات تقنية لـ 4 منصات ومواقع إلكترونية بما يلائم السياق الثقافي العربي.\nالمشاركة في جلسات الترجمة التتبعية في ورش عمل نظمتها مؤسسات دولية وتقديم نقل دقيق وسلس للأفكار والمداخلات.\nتدقيق ومراجعة النصوص المترجمة للتأكد من خلوها من الأخطاء النحوية والإملائية وضمان اتساق المصطلحات بنسبة 100%.\nالالتزام الصارم باتفاقيات السرية وعدم الإفصاح (NDA) وتسليم كافة المشاريع قبل المواعيد النهائية المحددة.",
    "detailsEn": "Translated and proofread 65,000+ words across legal, technical, and human rights domains (EN <-> AR) with exceptional terminological accuracy.\nLeveraged SDL Trados Studio to build curated translation memories (TMs) and bilingual termbases, ensuring cross-project consistency.\nLocalized user interface strings and technical knowledge bases for 4 digital platforms, ensuring seamless Arabic cultural adaptation.\nSupported consecutive interpretation during international workshops, ensuring faithful, articulate message delivery.\nPerformed comprehensive bilingual quality assurance (QA) eliminating syntax ambiguities and grammatical inconsistencies.\nMaintained strict adherence to client Non-Disclosure Agreements (NDAs) with a 100% on-time project completion record."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: تعريب المصطلحات التقنية والذكاء الاصطناعي بين النظرية والتطبيق المعاصر",
    "nameEn": "Graduation Project: Localization of Artificial Intelligence & Emerging Tech Terminology: Linguistic & Practical Framework",
    "role": "باحثة لغوية ومترجمة رئيسية",
    "roleEn": "Lead Linguistic Researcher & Translator",
    "tech": "SDL Trados Studio, MemoQ, Corpus Linguistics Tools, Lexicographical Analysis, AntConc",
    "details": "دراسة تحليلية مقارنة لترجمة وتعريب أكثر من 200 مصطلح تقني حديث في مجالات الذكاء الاصطناعي والتحول الرقمي.\nتحليل الاستراتيجيات المتبعة في المجامع اللغوية والمؤسسات التقنية (التعريب الصوتي، النحت، الترجمة الدلالية، والاشتقاق).\nبناء مسرد مصطلحي ثنائي اللغة تفاعلي معتمد يشتمل على السياقات النصية والأمثلة التطبيقية وشروح المصطلحات.\nاختبار فاعلية وفهم المصطلحات المقترحة عبر استبانة شملت 100 طالب ومتخصص تقني في الجامعات الفلسطينية.\nنيل درجة الامتياز مع مرتبة الشرف والتوصية بنشر المسرد كمرجع للمترجمين والصحفيين التقنيين.\nتقديم ومناقشة البحث باللغة الإنجليزية بطلاقة تامة أمام لجنة أكاديمية نالت إعجاب الحاضرين.",
    "detailsEn": "Executed comparative linguistic research evaluating translation and localization strategies for 200+ emerging AI and digital tech terms.\nScrutinized methodologies adopted by language academies (calquing, semantic extension, derivation, phonological adaptation).\nEngineered an interactive bilingual terminological glossary integrating contextual concordance examples and grammatical notes.\nEvaluated comprehension of standardized localized terminology through survey testing across 100 university engineering students.\nAwarded highest academic honors, with the faculty panel recommending publication of the specialized glossary for tech localizers.\nDefended the entire dissertation in fluent academic English before a distinguished panel of translation scholars."
   }
  ],
  "skills": {
   "technical": "الترجمة التحريرية المتخصصة (Legal, Financial & Technical Translation)، التعريب والتوطين (Website & App Localization)، أدوات الترجمة بمساعدة الحاسوب (CAT Tools - Trados & MemoQ)، الترجمة التتبعية والفورية (Consecutive & Simultaneous Interpreting)، التدقيق اللغوي وضبط الجودة (Proofreading & Linguistic QA)، إعداد القواميس وبنوك المصطلحات (Termbase Creation)",
   "tools": "برامج الترجمة (SDL Trados Studio, MemoQ, Smartcat)، برامج الفحص اللغوي (Grammarly, تدقيق Word المتقدم)، منصات إدارة المحتوى متعدد اللغات",
   "soft": "الدقة اللغوية والأمانة العلمية (Semantic Accuracy & Fidelity)، الفهم الثقافي العميق (Cross-Cultural Intelligence)، الالتزام الصارم بالمواعيد (Deadline Discipline)، التواصل الدبلوماسي الرفيع (Diplomatic Communication)",
   "languages": "العربية (اللغة الأم — طلاقة وبلاغة تامة)، الإنجليزية (طلاقة تامة تشبه اللغة الأم — C2 Proficient)، الفرنسية (مستوى متوسط — قراءة وترجمة بسيطة)"
  },
  "skillsEn": {
   "technical": "Specialized Translation (Legal, Business, Tech), Localization & Transcreation, CAT Tools (SDL Trados, MemoQ), Consecutive Interpreting, Bilingual Proofreading, Terminology Management, Corpus Analysis",
   "tools": "SDL Trados Studio, MemoQ, Smartcat, AntConc, Microsoft Office Suite, Grammarly Premium",
   "soft": "Semantic Precision, Cultural Sensitivity, Deadline Punctuality, Diplomatic Communication, Multitasking",
   "languages": "Arabic (Native - Native Fluency & Style), English (Native-level Fluency - C2 CEFR), French (Intermediate - B1)"
  },
  "certifications": [
   {
    "name": "شهادة الترجمة التحريرية المعتمدة (Certified Professional Translator)",
    "nameEn": "Certified Professional Translator Credential",
    "issuer": "جمعية المترجمين واللغويين الدولية",
    "issuerEn": "International Association of Professional Translators",
    "year": "2025"
   },
   {
    "name": "دورة إتقان برمجيات الترجمة بمساعدة الحاسوب (SDL Trados Masterclass)",
    "nameEn": "SDL Trados Studio CAT Tools Masterclass",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "فازت بالمركز الأول في مسابقة الترجمة الطلابية (مثال)\nأدارت نادي المحادثة الإنجليزية الأسبوعي لـ 20 طالباً\nنشرت ترجمتين أدبيتين في مجلة الجامعة (مثال)",
  "achievementsEn": "First place in the student translation competition (example)\nRan the weekly English conversation club for 20 students\nPublished two literary translations in the university magazine (example)",
  "website": "www.example.com/english-trans"
 },
 "plant_prod": {
  "id": "plant_prod",
  "collegeAr": "كلية الزراعة",
  "collegeEn": "Faculty of Agriculture",
  "majorAr": "الإنتاج النباتي والوقاية",
  "majorEn": "Prevention & Plant Production",
  "hours": 152,
  "nameAr": "حمزة عبد الرحمن ناصر الدين",
  "nameEn": "Hamza Abdulrahman Nasser El-Deen",
  "titleAr": "مهندس زراعي وأخصائي وقاية نبات",
  "titleEn": "Agricultural Engineer & Plant Protection Specialist",
  "email": "plant.prod.student@example.com",
  "phone": "0599001370",
  "cityAr": "قلقيلية",
  "cityEn": "Qalqilya",
  "countryAr": "فلسطين",
  "countryEn": "Palestine",
  "linkedin": "example.com/linkedin/plant-prod",
  "github": "example.com/portfolio/plant-prod",
  "summaryAr": "خريج متميز في تخصص الإنتاج النباتي والوقاية من جامعة القدس المفتوحة (152 ساعة معتمدة) بأساس علمي وتطبيقي متين في وقاية النبات وإدارة المحاصيل.\nأمتلك كفاءة عملية متقدمة في تشخيص الآفات والأمراض النباتية، تصميم وتطبيق برامج المكافحة المتكاملة (IPM)، وتقنيات الزراعة المائية والبيوت المحمية الحديثة.\nأتقن إدارة شبكات الري بالتنقيط الذكي، التسميد التخصصي، وتحليل التربة والمياه لضمان أعلى إنتاجية وأفضل جودة للمحاصيل مع ترشيد الموارد.\nأنجزت مشروع تخرج نوعي حول تقييم أثر استخدام الزراعة المائية (Hydroponics) في رفع إنتاجية الخضار وتوفير مياه الري بنسبة 72% مقارنة بالزراعة التقليدية.\nأمتلك إلماماً واسعاً بمعايير سلامة الأغذية العالمية (GlobalGAP وHACCP)، مع مهارات قيادية في إدارة العمليات الحقلية والمشاريع الزراعية التنموية.\nأتطلع للانضمام إلى شركة زراعية كبرى، منظمة تنموية دولية، أو مصنع أغذية للمساهمة في تحقيق الأمن الغذائي وتطبيق حلول الزراعة الذكية والمستدامة.",
  "summaryEn": "Results-oriented Prevention & Plant Production graduate from Al-Quds Open University (152 credit hours) with rigorous technical grounding in crop science, plant protection, and hydroponic systems.\nDemonstrates extensive field competency in plant pathology diagnosis, Integrated Pest Management (IPM), and controlled-environment greenhouse management.\nSkilled in calibrating automated drip-fertigation systems, soil and water testing, and implementing sustainable resource conservation practices.\nSuccessfully delivered an applied capstone project assessing closed-loop hydroponics, achieving a 72% reduction in water usage while boosting crop yield.\nVersed in international agricultural safety and traceability standards (GlobalGAP, HACCP, ISO 22000).\nSeeking an Agronomist, Greenhouse Operations Manager, or Quality Assurance Specialist position to drive sustainable crop productivity and agricultural innovation.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "الإنتاج النباتي والوقاية (152 ساعة معتمدة)",
    "majorEn": "Prevention & Plant Production (152 credit hours)",
    "year": "2022 – 2026",
    "gpa": "87.6% (جيد جداً)",
    "gpaEn": "87.6% (Very Good)",
    "courses": "وقاية النبات وتشخيص الآفات، الزراعة المائية والمحمية، أنظمة الري والتسميد الحديثة، سلامة الأغذية ومعايير HACCP، فيزيولوجيا النبات، إدارة المزارع والمشاريع الزراعية",
    "coursesEn": "Plant Pathology & Pest Management, Hydroponics & Controlled Agriculture, Irrigation & Fertigation Engineering, HACCP Food Safety, Plant Physiology, Farm Operations"
   }
  ],
  "experience": [
   {
    "company": "مجموعة المروج للحلول والإنتاج الزراعي الحديث",
    "companyEn": "Al-Murooj Agrotechnology & Greenhouse Farms",
    "role": "مهندس زراعي متدرب — إدارة المحاصيل المحمية",
    "roleEn": "Agronomy & Greenhouse Operations Intern",
    "city": "قلقيلية، فلسطين",
    "cityEn": "Qalqilya, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "الإشراف الميداني على 8 بيوت بلاستيكية ذكية بمساحة 4 دونمات وتطبيق جداول الري والتسميد المبرمجة بدقة.\nتشخيص ومعالجة الإصابات الحشرية والفطرية وتطبيق برنامج مكافحة متكاملة (IPM) قلص استخدام المبيدات الكيميائية بنسبة 35%.\nإجراء الفحوصات الدورية لملوحة وحموضة المياه والتربة (pH & EC) وتعديل خلطات الأسمدة الذائبة لضمان النمو الأمثل للمحصول.\nتدريب 15 عاملاً زراعياً على الممارسات الزراعية الجيدة (Good Agricultural Practices) وطرق القطف والتعبئة السليمة لتقليل الفاقد.\nمتابعة معايير سلامة الأغذية والتفتيش على مخازن المنتجات وفق اشتراطات شهادة GlobalGAP المعتمدة للتصدير.\nإعداد تقارير يومية وأسبوعية للإدارة عن معدلات الإنتاج وتكاليف المدخلات ونسب النضج وتوقعات الحصاد.",
    "detailsEn": "Managed agronomic operations across 8 automated greenhouse units (4 dunums), calibrating scheduled fertigation cycles.\nScouted, identified, and treated insect and fungal pathogens, applying IPM protocols that curtailed synthetic pesticide usage by 35%.\nConducted routine pH and Electrical Conductivity (EC) testing on irrigation water and substrate, adjusting nutrient formulations.\nTrained 15 field workers on Good Agricultural Practices (GAP), harvest handling, and post-harvest grading to minimize crop shrinkage.\nAudited on-site food safety procedures and storage protocols strictly adhering to export-grade GlobalGAP compliance standards.\nGenerated daily and weekly operational logs tracking production yields, input costs, and projected harvest windows."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: تقييم كفاءة استخدام تقنيات الزراعة المائية المغلقة في ترشيد المياه وزيادة إنتاجية الخضار",
    "nameEn": "Graduation Project: Performance Assessment of Closed-Loop Hydroponic Systems on Water Conservation & Vegetable Yield",
    "role": "مهندس المشروع والباحث التجريبي",
    "roleEn": "Lead Agronomist & Experimental Researcher",
    "tech": "NFT Hydroponic Systems, EC/pH Automated Sensors, Nutrient Solution Formulations, Data Loggers, SPSS",
    "details": "تصميم وبناء وحدة زراعة مائية مغلقة (NFT System) لزراعة محاصيل الخضار ومقارنتها تجريبياً بالزراعة الحقلية والتقليدية.\nقياس ومتابعة استهلاك المياه والعناصر الغذائية على مدار موسم زراعي كامل باستخدام أجهزة استشعار رقمية دقيقة.\nإثبات نجاح النظام في توفير 72% من مياه الري المستخدمة وزيادة الإنتاجية لكل متر مربع بنسبة 40% مع تسريع دورة النضج.\nتحليل جودة الثمار المنتجة مخبرياً ومقارنة نسب السكريات والصلابة وخلوها التام من المتبقيات الكيميائية.\nصياغة دراسة جدوى اقتصادية تفصيلية للمزارعين تثبت استرداد تكلفة إنشاء النظام المائي خلال موسمين زراعيين فقط.\nنيل علامة الامتياز مع إشادة خاصة من وزارة الزراعة الفلسطينية بجدوى المشروع وقابليته للتطبيق على نطاق تجاري واسع.",
    "detailsEn": "Designed and fabricated a closed-loop Nutrient Film Technique (NFT) hydroponic system comparing vegetable crops against traditional soil benchmarks.\nMonitored continuous water and macro/micronutrient uptake over a full harvest cycle using calibrated digital sensor arrays.\nValidated that closed-loop hydroponics reduced irrigation consumption by 72% while increasing square-meter yield by 40%.\nPerformed laboratory post-harvest quality tests confirming superior brix sweetness, firmness, and complete absence of chemical residues.\nAuthored a rigorous commercial feasibility model demonstrating full initial capital cost recovery within two harvest cycles.\nEarned top honors with special commendation from the Palestinian Ministry of Agriculture for practical commercial scalability."
   }
  ],
  "skills": {
   "technical": "المكافحة المتكاملة للآفات (Integrated Pest Management - IPM)، تقنيات الزراعة المائية والمحمية (Hydroponics & Greenhouse Tech)، أنظمة الري والتسميد الدقيق (Irrigation & Fertigation Engineering)، فحص التربة والمياه والتغذية النباتية (Soil & Water Chemistry)، معايير سلامة الأغذية والشهادات الدولية (GlobalGAP, HACCP & ISO 22000)، إدارة الإنتاج المحصولي وسلاسل الإمداد الزراعية (Crop Production Management)",
   "tools": "أجهزة قياس الحموضة والملوحة (pH & EC Meters)، أجهزة استشعار الري المؤتمتة، برمجيات إدارة المزارع والمحاسبة الزراعية، أدوات التحليل الإحصائي (SPSS)",
   "soft": "إدارة العمليات الحقلية والفرق العمالية (Field Team Leadership)، حل المشكلات الزراعية الطارئة (Practical Problem Solving)، التفكير البيئي المستدام (Sustainable Mindset)، التخطيط الموسمي والالتزام (Seasonal Planning)",
   "languages": "العربية (اللغة الأم — طلاقة تامة)، الإنجليزية (مهني متقدم — قراءة الأبحاث الزراعية والكتالوجات التقنية)"
  },
  "skillsEn": {
   "technical": "Integrated Pest Management (IPM), Hydroponics & Soilless Culture, Drip Irrigation & Fertigation, Soil & Water Analysis, GlobalGAP & HACCP Standards, Crop Physiology, Post-Harvest Quality Control",
   "tools": "Digital pH & EC Sensors, Climate Control Controllers, Farm Management Software, SPSS, Microsoft Office Suite",
   "soft": "Field Operations Leadership, Diagnostic Problem Solving, Environmental Stewardship, Seasonal Resource Planning",
   "languages": "Arabic (Native - Fluent), English (Professional Working Proficiency - Agronomic Research & Technical Manuals)"
  },
  "certifications": [
   {
    "name": "شهادة الممارسات الزراعية الجيدة (GlobalGAP Farm Assurance Certificate)",
    "nameEn": "GlobalGAP Farm Assurance & Food Safety Credential",
    "issuer": "المؤسسة الفلسطينية للمواصفات والمقاييس",
    "issuerEn": "Palestine Standards Institution",
    "year": "2025"
   },
   {
    "name": "دورة هندسة الزراعة المائية وتصميم أنظمة البيوت المحمية",
    "nameEn": "Hydroponic Engineering & Greenhouse System Design Training",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "المركز الأول في مسابقة المشاريع الزراعية الطلابية على مستوى الفرع (مثال)\nأقام حديقة تجريبية للخضار العضوية في الجامعة بمشاركة 15 طالباً (مثال)\nقدم ورشة عن الري الموفر للمياه لمزارعين محليين (مثال)",
  "achievementsEn": "First place in the branch student agricultural projects competition (example)\nBuilt a pilot organic vegetable garden at the university with 15 students (example)\nDelivered a water-saving irrigation workshop for local farmers (example)",
  "website": "www.example.com/plant-prod"
 },
 "ict": {
  "id": "ict",
  "collegeAr": "كلية التكنولوجيا والعلوم التطبيقية",
  "collegeEn": "Faculty of Technology & Applied Sciences",
  "majorAr": "تكنولوجيا المعلومات والاتصالات",
  "majorEn": "Information & Communication Technology",
  "hours": 132,
  "nameAr": "ريم عادل سليمان الشويكي",
  "nameEn": "Reem Adel Suleiman Al-Shweiki",
  "titleAr": "مهندسة شبكات ودعم تقني",
  "titleEn": "Network & IT Support Specialist",
  "cityAr": "الخليل",
  "cityEn": "Hebron",
  "summaryAr": "خريجة تكنولوجيا المعلومات والاتصالات من جامعة القدس المفتوحة، بخبرة تطبيقية في تصميم الشبكات المحلية وإدارتها ودعم المستخدمين.\nأتقن إعداد أجهزة التوجيه والمبدلات، وإدارة خوادم Windows وLinux، ومراقبة الأداء واستكشاف الأعطال وإصلاحها.\nنفذت مشروع تخرج لتصميم شبكة مؤسسية آمنة مع شبكات افتراضية VLAN وجدار حماية.\nأعمل بدقة وتوثيق منظم، وأبحث عن فرصة في فريق تقنية معلومات لرفع جاهزية الأنظمة واستمرارية الخدمة.",
  "summaryEn": "Information & Communication Technology graduate from Al-Quds Open University with hands-on experience in designing, configuring and supporting local area networks.\nProficient in router and switch configuration, Windows and Linux server administration, performance monitoring and troubleshooting.\nCompleted a capstone project designing a secure enterprise network with VLAN segmentation and a firewall.\nDetail-oriented with structured documentation habits, seeking an IT team role that improves system readiness and service continuity.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "تكنولوجيا المعلومات والاتصالات (132 ساعة معتمدة)",
    "majorEn": "Information & Communication Technology (132 credit hours)",
    "year": "2022 – 2026",
    "gpa": "84.7% (جيد جداً)",
    "gpaEn": "84.7% (Very Good)",
    "courses": "شبكات الحاسوب، أنظمة التشغيل، إدارة الخوادم، أمن الشبكات، الاتصالات الرقمية، قواعد البيانات",
    "coursesEn": "Computer Networks, Operating Systems, Server Administration, Network Security, Digital Communications, Databases"
   }
  ],
  "experience": [
   {
    "company": "شركة حلول الشبكات الفلسطينية (وهمية)",
    "companyEn": "Palestine Network Solutions (fictional)",
    "role": "متدربة شبكات ودعم فني",
    "roleEn": "Network & IT Support Intern",
    "city": "الخليل، فلسطين",
    "cityEn": "Hebron, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "إعداد وتهيئة 12 جهاز توجيه ومبدل ضمن مشاريع تمديد شبكات لمكاتب العملاء.\nالتعامل مع تذاكر الدعم الفني وحل الأعطال الشائعة في الشبكات والطابعات والحسابات.\nتوثيق مخططات الشبكات وعناوين IP في جداول مرجعية لتسهيل الصيانة.\nمراقبة أداء الشبكة بأدوات المراقبة ورفع تقارير أسبوعية للمشرف.",
    "detailsEn": "Configured 12 routers and switches for client office network rollouts.\nHandled support tickets and resolved common network, printer and account issues.\nDocumented network diagrams and IP allocations in reference sheets to simplify maintenance.\nMonitored network performance with monitoring tools and submitted weekly reports to the supervisor."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: تصميم شبكة مؤسسية آمنة لمؤسسة تعليمية",
    "nameEn": "Graduation Project: Secure Enterprise Network Design for an Educational Institution",
    "role": "مصممة الشبكة ومنفذة الإعدادات",
    "roleEn": "Network Designer & Configuration Lead",
    "tech": "Cisco Packet Tracer, VLAN, OSPF, ACL, Windows Server, Linux",
    "details": "تصميم طبقات الشبكة وتقسيمها إلى شبكات افتراضية للإدارة والمعلمين والطلاب.\nإعداد قوائم التحكم بالوصول وجدار الحماية لتقييد الوصول بين الشبكات.\nاختبار الاتصال والأداء وتوثيق النتائج في تقرير فني ومخطط شبكة نهائي.",
    "detailsEn": "Designed the network layers and segmented them into VLANs for administration, teachers and students.\nConfigured access control lists and a firewall to restrict traffic between segments.\nTested connectivity and performance and documented results in a technical report and final network diagram."
   }
  ],
  "skills": {
   "technical": "تصميم الشبكات، بروتوكولات التوجيه (OSPF, RIP)، شبكات VLAN، TCP/IP، إدارة الخوادم، أساسيات أمن الشبكات",
   "tools": "Cisco Packet Tracer، Wireshark، Windows Server، Linux، VMware، Microsoft Office",
   "soft": "حل المشكلات، التوثيق الدقيق، العمل ضمن فريق، التواصل مع المستخدمين، إدارة الوقت",
   "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً — قراءة التوثيق التقني)"
  },
  "skillsEn": {
   "technical": "Network design, routing protocols (OSPF, RIP), VLANs, TCP/IP, server administration, network security fundamentals",
   "tools": "Cisco Packet Tracer, Wireshark, Windows Server, Linux, VMware, Microsoft Office",
   "soft": "Problem solving, accurate documentation, teamwork, user communication, time management",
   "languages": "Arabic (native), English (very good — technical documentation)"
  },
  "certifications": [
   {
    "name": "شهادة أساسيات الشبكات (CCNA Introduction)",
    "nameEn": "Networking Fundamentals (CCNA Introduction)",
    "issuer": "أكاديمية سيسكو",
    "issuerEn": "Cisco Networking Academy",
    "year": "2025"
   },
   {
    "name": "دورة إدارة خوادم لينكس",
    "nameEn": "Linux Server Administration Course",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "المركز الأول في مسابقة تصميم الشبكات الطلابية على مستوى الفرع (مثال)\nتطوعت في صيانة مختبر الحاسوب بالفرع خلال فصل دراسي كامل\nقدمت ورشة تعريفية عن أمن الشبكات لزملاء الدفعة",
  "achievementsEn": "First place in the branch student network design competition (example)\nVolunteered to maintain the branch computer lab for a full semester\nDelivered an introductory network security workshop for classmates",
  "email": "ict.student@example.com",
  "phone": "0599001407",
  "linkedin": "example.com/linkedin/ict",
  "github": "example.com/github/ict",
  "website": "www.example.com/ict",
  "countryAr": "فلسطين",
  "countryEn": "Palestine"
 },
 "math": {
  "id": "math",
  "collegeAr": "كلية التكنولوجيا والعلوم التطبيقية",
  "collegeEn": "Faculty of Technology & Applied Sciences",
  "majorAr": "الرياضيات",
  "majorEn": "Mathematics",
  "hours": 132,
  "nameAr": "إبراهيم نبيل محمود العملة",
  "nameEn": "Ibrahim Nabil Mahmoud Al-Amleh",
  "titleAr": "محلل بيانات ومدرس رياضيات",
  "titleEn": "Data Analyst & Mathematics Tutor",
  "cityAr": "بيت لحم",
  "cityEn": "Bethlehem",
  "summaryAr": "خريج رياضيات من جامعة القدس المفتوحة، بخلفية قوية في التحليل الرياضي والإحصاء والجبر الخطي والنمذجة.\nأطبق المفاهيم الرياضية في تحليل البيانات وبناء النماذج الإحصائية باستخدام Python وExcel.\nعملت مدرساً خصوصياً ومساعد تدريس وحققت تحسناً ملموساً في نتائج الطلاب.\nأبحث عن وظيفة في تحليل البيانات أو التعليم أو البحث الكمي تقدّر الدقة والتفكير المنطقي.",
  "summaryEn": "Mathematics graduate from Al-Quds Open University with a strong background in mathematical analysis, statistics, linear algebra and modeling.\nApplies mathematical concepts to data analysis and statistical modeling using Python and Excel.\nWorked as a private tutor and teaching assistant and helped students improve their results.\nSeeking a data analysis, education or quantitative research role that values accuracy and logical thinking.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "الرياضيات (132 ساعة معتمدة)",
    "majorEn": "Mathematics (132 credit hours)",
    "year": "2022 – 2026",
    "gpa": "87.3% (ممتاز)",
    "gpaEn": "87.3% (Excellent)",
    "courses": "التفاضل والتكامل، الجبر الخطي، الاحتمالات والإحصاء، المعادلات التفاضلية، التحليل العددي، الرياضيات المتقطعة",
    "coursesEn": "Calculus, Linear Algebra, Probability & Statistics, Differential Equations, Numerical Analysis, Discrete Mathematics"
   }
  ],
  "experience": [
   {
    "company": "مركز الأفق للتعليم الإضافي (وهمي)",
    "companyEn": "Al-Ufuq Tutoring Center (fictional)",
    "role": "مدرس رياضيات ومساعد تدريس",
    "roleEn": "Mathematics Tutor & Teaching Assistant",
    "city": "بيت لحم، فلسطين",
    "cityEn": "Bethlehem, Palestine",
    "date": "09/2024 – 05/2025",
    "details": "تدريس الرياضيات لـ 25 طالباً من المرحلتين الإعدادية والثانوية في مجموعات صغيرة.\nإعداد أوراق عمل واختبارات قصيرة وتحليل نتائجها لتحديد نقاط الضعف.\nتبسيط مفاهيم الجبر والهندسة بأمثلة تطبيقية ورسوم توضيحية.\nمتابعة تقدم الطلاب وتزويد أولياء الأمور بتقارير شهرية.",
    "detailsEn": "Taught mathematics to 25 middle and high school students in small groups.\nPrepared worksheets and short quizzes and analyzed results to identify weak areas.\nSimplified algebra and geometry concepts with applied examples and visual explanations.\nTracked student progress and provided monthly reports to parents."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: نمذجة انتشار المعلومات في الشبكات الاجتماعية باستخدام المعادلات التفاضلية",
    "nameEn": "Graduation Project: Modeling Information Spread in Social Networks Using Differential Equations",
    "role": "باحث ومنفذ النمذجة العددية",
    "roleEn": "Researcher & Numerical Modeling Lead",
    "tech": "Python, NumPy, SciPy, Matplotlib, MATLAB",
    "details": "بناء نموذج رياضي لانتشار المعلومات وحل معادلاته عددياً بطرق أويلر ورانج كوتا.\nمقارنة نتائج النموذج مع بيانات مبسطة ومعايرة المعاملات لتحسين الدقة.\nعرض النتائج برسوم بيانية وكتابة تقرير أكاديمي ومناقشته أمام لجنة.",
    "detailsEn": "Built a mathematical model of information spread and solved its equations numerically using Euler and Runge-Kutta methods.\nCompared model results with simplified data and calibrated parameters to improve accuracy.\nPresented results with charts and wrote and defended an academic report before a committee."
   }
  ],
  "skills": {
   "technical": "التحليل الرياضي، الإحصاء والاحتمالات، الجبر الخطي، النمذجة الرياضية، التحليل العددي، تحليل البيانات",
   "tools": "Python (NumPy, Pandas, SciPy)، MATLAB، Excel، R، LaTeX، Jupyter Notebook",
   "soft": "التفكير المنطقي، الشرح المبسط، الصبر، الدقة، العمل المستقل",
   "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً — قراءة المراجع العلمية)"
  },
  "skillsEn": {
   "technical": "Mathematical analysis, statistics and probability, linear algebra, mathematical modeling, numerical analysis, data analysis",
   "tools": "Python (NumPy, Pandas, SciPy), MATLAB, Excel, R, LaTeX, Jupyter Notebook",
   "soft": "Logical thinking, clear explanation, patience, accuracy, independent work",
   "languages": "Arabic (native), English (very good — reading scientific references)"
  },
  "certifications": [
   {
    "name": "شهادة تحليل البيانات باستخدام Python",
    "nameEn": "Data Analysis with Python Certificate",
    "issuer": "منصة تعليمية إلكترونية",
    "issuerEn": "Online Learning Platform",
    "year": "2025"
   },
   {
    "name": "دورة الإحصاء التطبيقي باستخدام R",
    "nameEn": "Applied Statistics with R Course",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "تقدير الامتياز في مقرر التحليل العددي (مثال)\nنشر ملخصات رياضية مجانية لطلاب الدفعة\nالمشاركة في فريق حل المسائل ببطولة رياضيات جامعية",
  "achievementsEn": "Distinction in the Numerical Analysis course (example)\nPublished free math summaries for cohort students\nTook part in a university mathematics problem-solving team",
  "email": "math.student@example.com",
  "phone": "0599001444",
  "linkedin": "example.com/linkedin/math",
  "github": "example.com/github/math",
  "website": "www.example.com/math",
  "countryAr": "فلسطين",
  "countryEn": "Palestine"
 },
 "cs": {
  "id": "cs",
  "collegeAr": "كلية التكنولوجيا والعلوم التطبيقية",
  "collegeEn": "Faculty of Technology & Applied Sciences",
  "majorAr": "علم الحاسوب",
  "majorEn": "Computer Science",
  "hours": 130,
  "nameAr": "يوسف هاني عبد الكريم الدويك",
  "nameEn": "Yousef Hani Abdel-Karim Al-Dweik",
  "titleAr": "مهندس برمجيات (خلفية وخوارزميات)",
  "titleEn": "Software Engineer (Backend & Algorithms)",
  "cityAr": "رام الله",
  "cityEn": "Ramallah",
  "summaryAr": "خريج علم الحاسوب من جامعة القدس المفتوحة بأساس متين في الخوارزميات وهياكل البيانات وهندسة البرمجيات.\nأطور خدمات خلفية باستخدام Python وJava مع واجهات REST وقواعد بيانات SQL وكتابة اختبارات آلية.\nنفذت مشروع تخرج لمحرك بحث مبسط للمستندات العربية مع فهرسة وترتيب النتائج.\nأبحث عن دور مهندس برمجيات مبتدئ في فريق يتبع ممارسات المراجعة والاختبار والتوثيق.",
  "summaryEn": "Computer Science graduate from Al-Quds Open University with a solid foundation in algorithms, data structures and software engineering.\nBuilds backend services in Python and Java with REST APIs, SQL databases and automated tests.\nCompleted a capstone project on a simple Arabic document search engine with indexing and result ranking.\nSeeking a junior software engineer role in a team that follows code review, testing and documentation practices.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "علم الحاسوب (130 ساعة معتمدة)",
    "majorEn": "Computer Science (130 credit hours)",
    "year": "2022 – 2026",
    "gpa": "85.9% (ممتاز)",
    "gpaEn": "85.9% (Excellent)",
    "courses": "الخوارزميات وهياكل البيانات، البرمجة الكائنية، قواعد البيانات، نظم التشغيل، هندسة البرمجيات، شبكات الحاسوب",
    "coursesEn": "Algorithms & Data Structures, Object-Oriented Programming, Databases, Operating Systems, Software Engineering, Computer Networks"
   }
  ],
  "experience": [
   {
    "company": "شركة برمجيات فلسطينية ناشئة (وهمية)",
    "companyEn": "Palestinian Software Startup (fictional)",
    "role": "متدرب مطور برمجيات",
    "roleEn": "Software Developer Intern",
    "city": "رام الله، فلسطين",
    "cityEn": "Ramallah, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "تطوير 6 نقاط نهاية REST بلغة Python وإطار Flask مع توثيقها بـ OpenAPI.\nكتابة اختبارات وحدة رفعت تغطية الاختبارات في الوحدة المسندة إلى 70%.\nتحسين استعلامات SQL بطيئة مما قلل زمن الاستجابة في أحد التقارير.\nالمشاركة في مراجعات الشيفرة واجتماعات Scrum الأسبوعية.",
    "detailsEn": "Developed 6 REST endpoints in Python with Flask and documented them with OpenAPI.\nWrote unit tests that raised test coverage of the assigned module to 70%.\nOptimized slow SQL queries, reducing response time for one report.\nParticipated in code reviews and weekly Scrum meetings."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: محرك بحث للمستندات العربية",
    "nameEn": "Graduation Project: Arabic Document Search Engine",
    "role": "مطور رئيسي",
    "roleEn": "Lead Developer",
    "tech": "Python, Elasticsearch, Flask, SQL, Docker",
    "details": "بناء مفهرس للمستندات مع معالجة أولية للنص العربي (تطبيع وإزالة الكلمات الشائعة).\nتنفيذ ترتيب النتائج بخوارزمية TF-IDF وتقييم الجودة على عينة اختبار.\nتطوير واجهة ويب بسيطة وحزمة تشغيل عبر Docker وتوثيق التثبيت.",
    "detailsEn": "Built a document indexer with Arabic text preprocessing (normalization and stop-word removal).\nImplemented result ranking with TF-IDF and evaluated quality on a test sample.\nDeveloped a simple web interface and a Docker package with installation documentation."
   }
  ],
  "skills": {
   "technical": "الخوارزميات وهياكل البيانات، البرمجة الكائنية، تصميم واجهات REST، قواعد البيانات العلائقية، الاختبار الآلي",
   "tools": "Python، Java، SQL، Git وGitHub، Docker، Linux، VS Code",
   "soft": "التفكير التحليلي، حل المشكلات، العمل الجماعي، التعلم الذاتي، الالتزام بالمواعيد",
   "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً — قراءة التوثيق التقني)"
  },
  "skillsEn": {
   "technical": "Algorithms and data structures, object-oriented programming, REST API design, relational databases, automated testing",
   "tools": "Python, Java, SQL, Git and GitHub, Docker, Linux, VS Code",
   "soft": "Analytical thinking, problem solving, teamwork, self-learning, meeting deadlines",
   "languages": "Arabic (native), English (very good — technical documentation)"
  },
  "certifications": [
   {
    "name": "شهادة هياكل البيانات والخوارزميات",
    "nameEn": "Data Structures & Algorithms Certificate",
    "issuer": "منصة تعليمية إلكترونية",
    "issuerEn": "Online Learning Platform",
    "year": "2025"
   },
   {
    "name": "دورة تطوير واجهات REST بلغة Python",
    "nameEn": "Python REST API Development Course",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "حل أكثر من 150 مسألة برمجية على منصات التدريب التنافسي (مثال)\nشارك في هاكاثون جامعي وحصل على المركز الثالث (مثال)\nعمل مرشداً لطلبة السنة الأولى في مقرر مقدمة في البرمجة",
  "achievementsEn": "Solved more than 150 programming problems on competitive practice platforms (example)\nTook third place in a university hackathon (example)\nMentored first-year students in the Introduction to Programming course",
  "email": "cs.student@example.com",
  "phone": "0599001481",
  "linkedin": "example.com/linkedin/cs",
  "github": "example.com/github/cs",
  "website": "www.example.com/cs",
  "countryAr": "فلسطين",
  "countryEn": "Palestine"
 },
 "animal_prod": {
  "id": "animal_prod",
  "collegeAr": "كلية الزراعة",
  "collegeEn": "Faculty of Agricultural Engineering",
  "majorAr": "الإنتاج الحيواني",
  "majorEn": "Animal Production",
  "hours": 152,
  "nameAr": "محمد سامر عيسى الجبارين",
  "nameEn": "Mohammad Samer Issa Al-Jabareen",
  "titleAr": "مهندس إنتاج حيواني ومشرف مزرعة",
  "titleEn": "Animal Production Engineer & Farm Supervisor",
  "cityAr": "يطا",
  "cityEn": "Yatta",
  "summaryAr": "خريج الإنتاج الحيواني من جامعة القدس المفتوحة، بخبرة عملية في تغذية المواشي والدواجن وإدارة القطعان والرعاية الصحية الوقائية.\nأجيد إعداد العلائق وتتبع السجلات الإنتاجية ومؤشرات النمو وتطبيق برامج التحصين.\nنفذت مشروع تخرج لتحسين كفاءة تغذية الأغنام العواسي في بيئة محلية.\nأبحث عن عمل في مزرعة أو شركة أعلاف أو مشروع إنتاج حيواني يقدّر الدقة والالتزام بالسلامة الحيوية.",
  "summaryEn": "Animal Production graduate from Al-Quds Open University with hands-on experience in livestock and poultry feeding, herd management and preventive health care.\nSkilled in ration formulation, production record keeping, growth indicators and vaccination programs.\nCompleted a capstone project improving feed efficiency for Awassi sheep in a local setting.\nSeeking a role in a farm, feed company or livestock project that values accuracy and biosecurity compliance.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "الإنتاج الحيواني (152 ساعة معتمدة)",
    "majorEn": "Animal Production (152 credit hours)",
    "year": "2022 – 2026",
    "gpa": "83.5% (جيد جداً)",
    "gpaEn": "83.5% (Very Good)",
    "courses": "تغذية الحيوان، فسيولوجيا الحيوان، تربية الأغنام والماعز، إنتاج الدواجن، صحة القطيع، إدارة المزارع",
    "coursesEn": "Animal Nutrition, Animal Physiology, Sheep & Goat Breeding, Poultry Production, Herd Health, Farm Management"
   }
  ],
  "experience": [
   {
    "company": "مزرعة الريان لإنتاج الأغنام والألبان (وهمية)",
    "companyEn": "Al-Rayyan Sheep & Dairy Farm (fictional)",
    "role": "متدرب إنتاج حيواني",
    "roleEn": "Animal Production Intern",
    "city": "يطا، فلسطين",
    "cityEn": "Yatta, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "مساعدة في إعداد العلائق اليومية لقطيع من 300 رأس وفق احتياجات كل مرحلة إنتاجية.\nتسجيل أوزان المواليد وإنتاج الحليب في جداول متابعة أسبوعية.\nالمشاركة في برنامج التحصين والفحص الدوري بإشراف الطبيب البيطري.\nتطبيق إجراءات النظافة والسلامة الحيوية في الحظائر ومناطق الحلب.",
    "detailsEn": "Assisted in preparing daily rations for a 300-head herd according to each production stage.\nRecorded newborn weights and milk yield in weekly tracking sheets.\nTook part in vaccination and routine checks under veterinary supervision.\nApplied hygiene and biosecurity procedures in pens and milking areas."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: تحسين كفاءة التغذية في الأغنام العواسي",
    "nameEn": "Graduation Project: Improving Feed Efficiency in Awassi Sheep",
    "role": "منفذ التجربة وجامع البيانات",
    "roleEn": "Trial Lead & Data Collector",
    "tech": "Excel, SPSS, Feed Formulation, Growth Monitoring",
    "details": "تصميم تجربة تغذية على مجموعتين من الحملان ومقارنة معدل النمو اليومي ومعامل التحويل الغذائي.\nجمع بيانات الوزن والاستهلاك أسبوعياً وتحليلها إحصائياً.\nإعداد توصيات عملية لتقليل كلفة العلف مع الحفاظ على النمو.",
    "detailsEn": "Designed a feeding trial on two groups of lambs and compared daily growth rate and feed conversion ratio.\nCollected weight and intake data weekly and analyzed it statistically.\nPrepared practical recommendations to reduce feed cost while maintaining growth."
   }
  ],
  "skills": {
   "technical": "تغذية الحيوان وإعداد العلائق، إدارة القطعان، الرعاية الصحية الوقائية، تحليل البيانات الإنتاجية، السلامة الحيوية",
   "tools": "Excel، SPSS، برامج إدارة المزارع، أجهزة قياس الوزن والحرارة",
   "soft": "تحمل العمل الميداني، الدقة في التسجيل، المسؤولية، العمل الجماعي، التواصل مع المربين",
   "languages": "العربية (اللغة الأم)، الإنجليزية (جيد — قراءة النشرات الزراعية)"
  },
  "skillsEn": {
   "technical": "Animal nutrition and ration formulation, herd management, preventive health care, production data analysis, biosecurity",
   "tools": "Excel, SPSS, farm management software, weighing and temperature devices",
   "soft": "Field resilience, accurate record keeping, responsibility, teamwork, communicating with farmers",
   "languages": "Arabic (native), English (good — reading agricultural bulletins)"
  },
  "certifications": [
   {
    "name": "دورة السلامة الحيوية في مزارع الدواجن",
    "nameEn": "Biosecurity in Poultry Farms Course",
    "issuer": "مديرية الزراعة (مثال)",
    "issuerEn": "Directorate of Agriculture (example)",
    "year": "2025"
   },
   {
    "name": "دورة تغذية المجترات",
    "nameEn": "Ruminant Nutrition Course",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "تقدير الامتياز في مشروع التخرج (مثال)\nشارك في حملة تحصين ميدانية لمربي الأغنام بالتعاون مع جهة محلية (مثال)\nأعد دليلاً مبسطاً للسلامة الحيوية للمربين",
  "achievementsEn": "Distinction for the graduation project (example)\nTook part in a field vaccination campaign for sheep herders with a local body (example)\nPrepared a simple biosecurity guide for farmers",
  "email": "animal.prod.student@example.com",
  "phone": "0599001518",
  "linkedin": "example.com/linkedin/animal-prod",
  "github": "example.com/portfolio/animal-prod",
  "website": "www.example.com/animal-prod",
  "countryAr": "فلسطين",
  "countryEn": "Palestine"
 },
 "nutrition": {
  "id": "nutrition",
  "collegeAr": "كلية الزراعة",
  "collegeEn": "Faculty of Agricultural Engineering",
  "majorAr": "التغذية والتصنيع الغذائي",
  "majorEn": "Nutrition & Food Processing",
  "hours": 152,
  "nameAr": "ديما رائد خليل الحروب",
  "nameEn": "Dima Raed Khalil Al-Harroub",
  "titleAr": "أخصائية تصنيع غذائي وضبط جودة",
  "titleEn": "Food Processing & Quality Control Specialist",
  "cityAr": "الخليل",
  "cityEn": "Hebron",
  "summaryAr": "خريجة التغذية والتصنيع الغذائي من جامعة القدس المفتوحة، بخبرة تطبيقية في خطوط الإنتاج الغذائي وضبط الجودة وسلامة الغذاء.\nأطبق نظام تحليل المخاطر ونقاط التحكم الحرجة HACCP والممارسات التصنيعية الجيدة GMP.\nنفذت مشروع تخرج لتطوير منتج غذائي مجفف بقيمة غذائية محسّنة.\nأبحث عن وظيفة في مصنع أغذية أو مختبر جودة أو مؤسسة تغذية تقدّر الدقة والتوثيق.",
  "summaryEn": "Nutrition & Food Processing graduate from Al-Quds Open University with applied experience in food production lines, quality control and food safety.\nApplies HACCP and Good Manufacturing Practices (GMP).\nCompleted a capstone project developing a dried food product with improved nutritional value.\nSeeking a role in a food factory, quality lab or nutrition organization that values accuracy and documentation.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "التغذية والتصنيع الغذائي (152 ساعة معتمدة)",
    "majorEn": "Nutrition & Food Processing (152 credit hours)",
    "year": "2022 – 2026",
    "gpa": "86.1% (ممتاز)",
    "gpaEn": "86.1% (Excellent)",
    "courses": "كيمياء الأغذية، ميكروبيولوجيا الأغذية، تصنيع الأغذية، ضبط جودة الأغذية، التغذية الإنسانية، سلامة الغذاء",
    "coursesEn": "Food Chemistry, Food Microbiology, Food Processing, Food Quality Control, Human Nutrition, Food Safety"
   }
  ],
  "experience": [
   {
    "company": "مصنع الأغذية الوطنية (وهمي)",
    "companyEn": "National Foods Factory (fictional)",
    "role": "متدربة ضبط جودة وتصنيع غذائي",
    "roleEn": "Quality Control & Food Processing Intern",
    "city": "الخليل، فلسطين",
    "cityEn": "Hebron, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "إجراء فحوص حسية وفيزيائية وكيميائية لعينات خط الإنتاج وتسجيل النتائج في نماذج الجودة.\nالمشاركة في تدقيق الالتزام بنظام HACCP ومراقبة نقاط التحكم الحرجة.\nمتابعة درجات الحرارة وتواريخ الصلاحية وإجراءات النظافة في مناطق التصنيع.\nإعداد تقارير أسبوعية عن العينات غير المطابقة والإجراءات التصحيحية المقترحة.",
    "detailsEn": "Performed sensory, physical and chemical tests on production line samples and logged results in quality forms.\nTook part in auditing HACCP compliance and monitoring critical control points.\nTracked temperatures, expiry dates and hygiene procedures in processing areas.\nPrepared weekly reports on non-conforming samples and suggested corrective actions."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: تطوير منتج تمور مجففة غنية بالألياف",
    "nameEn": "Graduation Project: Developing a Fiber-Enriched Dried Date Product",
    "role": "مطورة المنتج ومحللة الجودة",
    "roleEn": "Product Developer & Quality Analyst",
    "tech": "Food Analysis, Sensory Evaluation, Shelf-Life Testing, Excel",
    "details": "تطوير وصفة المنتج وتجربة ثلاث تركيبات وتقييمها حسياً مع مجموعة متذوقين.\nقياس الرطوبة والنشاط المائي واختبار مدة الصلاحية في ظروف تخزين مختلفة.\nإعداد بطاقة بيانات غذائية وتقرير فني بالنتائج.",
    "detailsEn": "Developed the product recipe, tested three formulations and evaluated them sensorially with a taster group.\nMeasured moisture and water activity and tested shelf life under different storage conditions.\nPrepared a nutrition facts label and a technical results report."
   }
  ],
  "skills": {
   "technical": "ضبط جودة الأغذية، HACCP وGMP، التحليل الحسي، ميكروبيولوجيا الأغذية، تطوير المنتجات الغذائية، التقييم الغذائي",
   "tools": "أجهزة قياس الرطوبة وpH، Excel، برامج التحليل الغذائي، أدوات المختبر",
   "soft": "الدقة، الالتزام بالنظافة والسلامة، التوثيق، العمل الجماعي، إدارة الوقت",
   "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً — قراءة المواصفات الغذائية)"
  },
  "skillsEn": {
   "technical": "Food quality control, HACCP and GMP, sensory analysis, food microbiology, food product development, nutritional assessment",
   "tools": "Moisture and pH meters, Excel, nutrient analysis software, laboratory equipment",
   "soft": "Accuracy, hygiene and safety compliance, documentation, teamwork, time management",
   "languages": "Arabic (native), English (very good — reading food specifications)"
  },
  "certifications": [
   {
    "name": "شهادة أساسيات HACCP",
    "nameEn": "HACCP Fundamentals Certificate",
    "issuer": "جهة تدريب معتمدة (مثال)",
    "issuerEn": "Accredited Training Body (example)",
    "year": "2025"
   },
   {
    "name": "دورة سلامة وجودة الأغذية",
    "nameEn": "Food Safety & Quality Course",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "تقدير الامتياز في مقرر ضبط جودة الأغذية (مثال)\nنظمت يوماً توعوياً عن التغذية السليمة لطلبة مدرسة محلية (مثال)\nشاركت في معرض المنتجات الغذائية الجامعي",
  "achievementsEn": "Distinction in the Food Quality Control course (example)\nOrganized a healthy nutrition awareness day for a local school (example)\nParticipated in the university food products fair",
  "email": "nutrition.student@example.com",
  "phone": "0599001555",
  "linkedin": "example.com/linkedin/nutrition",
  "github": "example.com/portfolio/nutrition",
  "website": "www.example.com/nutrition",
  "countryAr": "فلسطين",
  "countryEn": "Palestine"
 },
 "community_dev": {
  "id": "community_dev",
  "collegeAr": "كلية التنمية الاجتماعية والأسرية",
  "collegeEn": "Faculty of Social & Family Development",
  "majorAr": "تنمية المجتمع المحلي",
  "majorEn": "Local Community Development",
  "hours": 132,
  "nameAr": "خالد أيمن موسى أبو سنينة",
  "nameEn": "Khaled Ayman Musa Abu Sneineh",
  "titleAr": "منسق مشاريع تنمية مجتمعية",
  "titleEn": "Community Development Project Coordinator",
  "cityAr": "الخليل",
  "cityEn": "Hebron",
  "summaryAr": "خريج تنمية المجتمع المحلي من جامعة القدس المفتوحة، بخبرة ميدانية في تقييم احتياجات المجتمعات المحلية وتصميم مبادرات تنموية صغيرة.\nأجيد جمع البيانات عبر الاستبانات والمقابلات وإعداد خطط المشاريع وتقارير المتابعة والتقييم.\nنفذت مشروع تخرج لتقييم احتياجات الشباب في تجمع سكني وتصميم مبادرة تدريب مهني.\nأبحث عن دور في مؤسسة أهلية أو تنموية أعمل فيه مع المجتمع وأحقق نتائج قابلة للقياس.",
  "summaryEn": "Local Community Development graduate from Al-Quds Open University with field experience in assessing community needs and designing small development initiatives.\nSkilled in data collection through surveys and interviews and in preparing project plans and monitoring reports.\nCompleted a capstone project assessing youth needs in a residential community and designing a vocational training initiative.\nSeeking a role in a civil society or development organization working with communities and delivering measurable results.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "تنمية المجتمع المحلي (132 ساعة معتمدة)",
    "majorEn": "Local Community Development (132 credit hours)",
    "year": "2022 – 2026",
    "gpa": "85.2% (ممتاز)",
    "gpaEn": "85.2% (Excellent)",
    "courses": "تنمية المجتمع المحلي، تقييم الاحتياجات، تخطيط وإدارة المشاريع، مهارات التنظيم المجتمعي، الإحصاء الاجتماعي، السياسات الاجتماعية",
    "coursesEn": "Community Development, Needs Assessment, Project Planning & Management, Community Organizing, Social Statistics, Social Policy"
   }
  ],
  "experience": [
   {
    "company": "جمعية التنمية المجتمعية (وهمية)",
    "companyEn": "Community Development Association (fictional)",
    "role": "متدرب تنسيق مشاريع",
    "roleEn": "Project Coordination Intern",
    "city": "الخليل، فلسطين",
    "cityEn": "Hebron, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "المشاركة في تنفيذ استبانة لتقييم الاحتياجات شملت 120 أسرة وإدخال البيانات وتحليلها.\nمساعدة في تنظيم 4 ورش مجتمعية وتسجيل الحضور وإعداد تقارير الأنشطة.\nمتابعة جداول المشاريع والميزانيات البسيطة مع منسق المشاريع.\nالتواصل مع المتطوعين ومجموعات الشباب وتنسيق مواعيد اللقاءات.",
    "detailsEn": "Helped carry out a needs assessment survey covering 120 households, including data entry and analysis.\nAssisted in organizing 4 community workshops, recording attendance and preparing activity reports.\nTracked project schedules and simple budgets with the project coordinator.\nCommunicated with volunteers and youth groups and coordinated meeting times."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: تقييم احتياجات الشباب وتصميم مبادرة تدريب مهني",
    "nameEn": "Graduation Project: Youth Needs Assessment and Vocational Training Initiative Design",
    "role": "باحث ومصمم المبادرة",
    "roleEn": "Researcher & Initiative Designer",
    "tech": "Needs Assessment, SPSS, Excel, Logical Framework",
    "details": "جمع بيانات من 80 شاباً عبر استبانة ومجموعتين نقاشيتين وتحليلها.\nتصميم مبادرة تدريب مهني مع إطار منطقي ومؤشرات نجاح وميزانية تقديرية.\nعرض النتائج على ممثلين من المجتمع المحلي وجمع ملاحظاتهم.",
    "detailsEn": "Collected data from 80 young people through a survey and two focus groups and analyzed it.\nDesigned a vocational training initiative with a logical framework, success indicators and an estimated budget.\nPresented results to local community representatives and collected their feedback."
   }
  ],
  "skills": {
   "technical": "تقييم الاحتياجات، تخطيط المشاريع، الإطار المنطقي، المتابعة والتقييم، التنظيم المجتمعي، كتابة التقارير",
   "tools": "Excel، SPSS، Microsoft Word، Google Forms، PowerPoint",
   "soft": "التواصل مع المجتمع، العمل الجماعي، التسهيل والحوار، المسؤولية، حل المشكلات",
   "languages": "العربية (اللغة الأم)، الإنجليزية (جيد — كتابة تقارير بسيطة)"
  },
  "skillsEn": {
   "technical": "Needs assessment, project planning, logical framework, monitoring and evaluation, community organizing, report writing",
   "tools": "Excel, SPSS, Microsoft Word, Google Forms, PowerPoint",
   "soft": "Community communication, teamwork, facilitation and dialogue, responsibility, problem solving",
   "languages": "Arabic (native), English (good — writing basic reports)"
  },
  "certifications": [
   {
    "name": "دورة إدارة المشاريع التنموية",
    "nameEn": "Development Project Management Course",
    "issuer": "مؤسسة تدريب أهلية (مثال)",
    "issuerEn": "Civil Training Institution (example)",
    "year": "2025"
   },
   {
    "name": "دورة المتابعة والتقييم",
    "nameEn": "Monitoring & Evaluation Course",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "قاد مبادرة تطوعية لتنظيف حديقة الحي بمشاركة 40 متطوعاً (مثال)\nنظم ورشة عن كتابة المشاريع لطلبة الفرع\nعضو في مجلس الطلبة لدورة واحدة",
  "achievementsEn": "Led a volunteer neighborhood park clean-up with 40 volunteers (example)\nOrganized a proposal-writing workshop for branch students\nStudent council member for one term",
  "email": "community.dev.student@example.com",
  "phone": "0599001592",
  "linkedin": "example.com/linkedin/community-dev",
  "github": "example.com/portfolio/community-dev",
  "website": "www.example.com/community-dev",
  "countryAr": "فلسطين",
  "countryEn": "Palestine"
 },
 "childcare": {
  "id": "childcare",
  "collegeAr": "كلية التنمية الاجتماعية والأسرية",
  "collegeEn": "Faculty of Social & Family Development",
  "majorAr": "رعاية الطفل",
  "majorEn": "Childcare",
  "hours": 132,
  "nameAr": "آية وليد صالح القواسمة",
  "nameEn": "Aya Walid Saleh Al-Qawasmeh",
  "titleAr": "أخصائية رعاية وتنمية الطفولة المبكرة",
  "titleEn": "Early Childhood Care & Development Specialist",
  "cityAr": "الخليل",
  "cityEn": "Hebron",
  "summaryAr": "خريجة رعاية الطفل من جامعة القدس المفتوحة، بخبرة تطبيقية في رعاية الأطفال وتنظيم أنشطة النمو والتعلم باللعب في الحضانات ورياض الأطفال.\nأتقن ملاحظة سلوك الطفل وتوثيق تطوره وإعداد خطط أنشطة تناسب كل مرحلة عمرية.\nنفذت مشروع تخرج لبرنامج أنشطة لتنمية المهارات الاجتماعية لأطفال ما قبل المدرسة.\nأبحث عن عمل في حضانة أو روضة أو مؤسسة طفولة أوفر فيها بيئة آمنة وداعمة وأتواصل بفاعلية مع الأسر.",
  "summaryEn": "Childcare graduate from Al-Quds Open University with applied experience in child care and organizing developmental and play-based learning activities in nurseries and kindergartens.\nSkilled in observing child behavior, documenting development and preparing activity plans for each age stage.\nCompleted a capstone project on an activity program that builds social skills for preschool children.\nSeeking a role in a nursery, kindergarten or child organization providing a safe, supportive environment and communicating effectively with families.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "رعاية الطفل (132 ساعة معتمدة)",
    "majorEn": "Childcare (132 credit hours)",
    "year": "2022 – 2026",
    "gpa": "88.0% (ممتاز)",
    "gpaEn": "88.0% (Excellent)",
    "courses": "نمو الطفل، رعاية الطفولة المبكرة، التغذية والصحة للطفل، اللعب والتعلم، الإرشاد الأسري، السلامة والإسعافات الأولية",
    "coursesEn": "Child Development, Early Childhood Care, Child Health & Nutrition, Play & Learning, Family Counseling, Safety & First Aid"
   }
  ],
  "experience": [
   {
    "company": "روضة نجوم الأمل (وهمية)",
    "companyEn": "Stars of Hope Kindergarten (fictional)",
    "role": "متدربة مساعدة معلمة رياض أطفال",
    "roleEn": "Kindergarten Assistant Teacher Intern",
    "city": "الخليل، فلسطين",
    "cityEn": "Hebron, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "المشاركة في رعاية مجموعة من 22 طفلاً بعمر 4 إلى 5 سنوات وتنظيم الروتين اليومي.\nإعداد وتنفيذ أنشطة لعب وفنون وقصص ترتبط بمهارات اللغة والحركة.\nتوثيق ملاحظات يومية عن سلوك الأطفال ومشاركتها مع المعلمة والأهالي.\nتطبيق إجراءات السلامة والنظافة والإسعافات الأولية الأساسية.",
    "detailsEn": "Helped care for a group of 22 children aged 4 to 5 and organized the daily routine.\nPrepared and delivered play, art and storytelling activities linked to language and movement skills.\nDocumented daily behavior notes and shared them with the teacher and parents.\nApplied safety, hygiene and basic first aid procedures."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: برنامج أنشطة لتنمية المهارات الاجتماعية لأطفال ما قبل المدرسة",
    "nameEn": "Graduation Project: Activity Program for Preschool Social Skills",
    "role": "مصممة البرنامج ومنفذته",
    "roleEn": "Program Designer & Facilitator",
    "tech": "Observation Checklists, Activity Planning, Parent Surveys",
    "details": "تصميم 12 نشاطاً جماعياً لتنمية التعاون والمشاركة والتعبير عن المشاعر.\nتطبيق البرنامج على مجموعة من 18 طفلاً وقياس التغير باستمارات ملاحظة قبل وبعد.\nجمع آراء الأهالي بالاستبانة وإعداد تقرير بالنتائج والتوصيات.",
    "detailsEn": "Designed 12 group activities to build cooperation, participation and emotional expression.\nApplied the program with 18 children and measured change using before and after observation checklists.\nCollected parent feedback by survey and prepared a report of results and recommendations."
   }
  ],
  "skills": {
   "technical": "نمو الطفل، تخطيط الأنشطة التعليمية، ملاحظة السلوك وتوثيقه، الإسعافات الأولية، التواصل مع الأسر",
   "tools": "Microsoft Office، Canva لتصميم الوسائل التعليمية، نماذج الملاحظة، أدوات الأنشطة الفنية",
   "soft": "الصبر، الإبداع، التواصل اللطيف، تحمل المسؤولية، العمل الجماعي",
   "languages": "العربية (اللغة الأم)، الإنجليزية (جيد — أغاني وقصص الأطفال والتواصل البسيط)"
  },
  "skillsEn": {
   "technical": "Child development, learning activity planning, behavior observation and documentation, first aid, family communication",
   "tools": "Microsoft Office, Canva for learning materials, observation forms, art activity tools",
   "soft": "Patience, creativity, gentle communication, responsibility, teamwork",
   "languages": "Arabic (native), English (good — children songs, stories and basic communication)"
  },
  "certifications": [
   {
    "name": "دورة الإسعافات الأولية للأطفال",
    "nameEn": "Pediatric First Aid Course",
    "issuer": "جمعية الهلال الأحمر (مثال)",
    "issuerEn": "Red Crescent Society (example)",
    "year": "2025"
   },
   {
    "name": "دورة التعلم باللعب في الطفولة المبكرة",
    "nameEn": "Play-Based Learning in Early Childhood Course",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "نظمت يوماً مفتوحاً للأطفال والأهالي في الروضة (مثال)\nأعدت مجموعة وسائل تعليمية يدوية استخدمتها الروضة\nتطوعت في مبادرة قراءة قصص للأطفال في مكتبة محلية",
  "achievementsEn": "Organized an open day for children and parents at the kindergarten (example)\nMade a set of handmade learning aids used by the kindergarten\nVolunteered in a children story-reading initiative at a local library",
  "email": "childcare.student@example.com",
  "phone": "0599001629",
  "linkedin": "example.com/linkedin/childcare",
  "github": "example.com/portfolio/childcare",
  "website": "www.example.com/childcare",
  "countryAr": "فلسطين",
  "countryEn": "Palestine"
 },
 "business_admin": {
  "id": "business_admin",
  "collegeAr": "كلية العلوم الإدارية والاقتصادية",
  "collegeEn": "Faculty of Administrative & Economic Sciences",
  "majorAr": "إدارة الأعمال",
  "majorEn": "Business Administration",
  "hours": 132,
  "nameAr": "علي ناصر محمد الشرباتي",
  "nameEn": "Ali Nasser Mohammad Al-Sharbati",
  "titleAr": "منسق عمليات وإدارة أعمال",
  "titleEn": "Business Operations Coordinator",
  "cityAr": "الخليل",
  "cityEn": "Hebron",
  "summaryAr": "خريج إدارة الأعمال من جامعة القدس المفتوحة بمعرفة تطبيقية في التخطيط والتنظيم وإدارة العمليات والموارد البشرية والتسويق.\nأجيد إعداد التقارير الإدارية وجداول المتابعة وتحليل مؤشرات الأداء باستخدام Excel.\nنفذت مشروع تخرج لدراسة أثر الحوافز على رضا الموظفين في شركات صغيرة ومتوسطة.\nأبحث عن وظيفة في الإدارة أو العمليات تتيح لي تحسين العمل وتنسيق الفرق وتحقيق أهداف الشركة.",
  "summaryEn": "Business Administration graduate from Al-Quds Open University with applied knowledge in planning, organizing, operations management, human resources and marketing.\nSkilled in preparing management reports, tracking sheets and analyzing performance indicators with Excel.\nCompleted a capstone project on the effect of incentives on employee satisfaction in small and medium companies.\nSeeking an administration or operations role to improve work processes, coordinate teams and help achieve company goals.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "إدارة الأعمال (132 ساعة معتمدة)",
    "majorEn": "Business Administration (132 credit hours)",
    "year": "2022 – 2026",
    "gpa": "84.3% (جيد جداً)",
    "gpaEn": "84.3% (Very Good)",
    "courses": "مبادئ الإدارة، السلوك التنظيمي، إدارة الموارد البشرية، إدارة العمليات، مبادئ التسويق، الإدارة المالية",
    "coursesEn": "Principles of Management, Organizational Behavior, Human Resource Management, Operations Management, Marketing Principles, Financial Management"
   }
  ],
  "experience": [
   {
    "company": "شركة التجارة الحديثة (وهمية)",
    "companyEn": "Modern Trading Company (fictional)",
    "role": "متدرب إدارة وعمليات",
    "roleEn": "Management & Operations Intern",
    "city": "الخليل، فلسطين",
    "cityEn": "Hebron, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "إعداد جداول متابعة للمبيعات والمخزون وتحديثها أسبوعياً لإدارة الشركة.\nالمساعدة في تنسيق جدول عمل 15 موظفاً وتنظيم اجتماعات الفريق.\nتحليل شكاوى العملاء الشائعة واقتراح 3 تحسينات على إجراءات الطلب.\nإعداد عروض تقديمية بسيطة لنتائج الأداء الشهرية.",
    "detailsEn": "Prepared sales and inventory tracking sheets and updated them weekly for company management.\nHelped coordinate the work schedule of 15 employees and organize team meetings.\nAnalyzed common customer complaints and proposed 3 improvements to the ordering process.\nPrepared simple presentations of monthly performance results."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: أثر نظام الحوافز على رضا الموظفين في الشركات الصغيرة والمتوسطة",
    "nameEn": "Graduation Project: Effect of Incentive Systems on Employee Satisfaction in SMEs",
    "role": "باحث رئيسي",
    "roleEn": "Lead Researcher",
    "tech": "SPSS, Excel, Survey Design, Statistical Analysis",
    "details": "تصميم استبانة وتوزيعها على 90 موظفاً في 8 شركات.\nتحليل النتائج إحصائياً وتحديد العلاقة بين الحوافز المعنوية والمادية والرضا الوظيفي.\nصياغة توصيات عملية للإدارات وعرضها أمام لجنة المناقشة.",
    "detailsEn": "Designed a survey and distributed it to 90 employees in 8 companies.\nAnalyzed results statistically and identified the relationship between moral and material incentives and job satisfaction.\nDrafted practical recommendations for management and presented them to the examination committee."
   }
  ],
  "skills": {
   "technical": "التخطيط والتنظيم، إدارة العمليات، تحليل مؤشرات الأداء، إدارة الفرق، كتابة التقارير الإدارية، أساسيات الموارد البشرية",
   "tools": "Excel، PowerPoint، Word، Google Workspace، SPSS، أدوات إدارة المهام",
   "soft": "القيادة، التواصل، تنظيم الوقت، حل المشكلات، التفاوض",
   "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً — مراسلات أعمال)"
  },
  "skillsEn": {
   "technical": "Planning and organizing, operations management, performance indicator analysis, team coordination, management reporting, HR fundamentals",
   "tools": "Excel, PowerPoint, Word, Google Workspace, SPSS, task management tools",
   "soft": "Leadership, communication, time management, problem solving, negotiation",
   "languages": "Arabic (native), English (very good — business correspondence)"
  },
  "certifications": [
   {
    "name": "دورة إدارة المشاريع (أساسيات)",
    "nameEn": "Project Management Fundamentals Course",
    "issuer": "منصة تدريب إلكترونية (مثال)",
    "issuerEn": "Online Training Platform (example)",
    "year": "2025"
   },
   {
    "name": "دورة مهارات الاتصال الإداري",
    "nameEn": "Business Communication Skills Course",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "رئيس لجنة الأنشطة في اتحاد الطلبة بالفرع لدورة واحدة (مثال)\nنظم يوماً مهنياً لطلبة الإدارة بمشاركة 5 شركات محلية (مثال)\nفاز بالمركز الثاني في مسابقة خطط الأعمال الطلابية (مثال)",
  "achievementsEn": "Chair of the activities committee in the branch student union for one term (example)\nOrganized a career day for business students with 5 local companies (example)\nSecond place in a student business plan competition (example)",
  "email": "business.admin.student@example.com",
  "phone": "0599001666",
  "linkedin": "example.com/linkedin/business-admin",
  "github": "example.com/portfolio/business-admin",
  "website": "www.example.com/business-admin",
  "countryAr": "فلسطين",
  "countryEn": "Palestine"
 },
 "banking_finance": {
  "id": "banking_finance",
  "collegeAr": "كلية العلوم الإدارية والاقتصادية",
  "collegeEn": "Faculty of Administrative & Economic Sciences",
  "majorAr": "العلوم المالية والمصرفية",
  "majorEn": "Banking & Financial Sciences",
  "hours": 132,
  "nameAr": "لانا محمد أحمد الحلاق",
  "nameEn": "Lana Mohammad Ahmad Al-Hallaq",
  "titleAr": "موظفة خدمات مصرفية ومحللة مالية",
  "titleEn": "Banking Services Officer & Financial Analyst",
  "cityAr": "الخليل",
  "cityEn": "Hebron",
  "summaryAr": "خريجة العلوم المالية والمصرفية من جامعة القدس المفتوحة، بمعرفة بالعمل المصرفي والتحليل المالي وإدارة المخاطر والائتمان.\nأحلل القوائم المالية والنسب وأعد دراسات جدوى مبسطة وتقارير مالية دورية.\nنفذت مشروع تخرج لتقييم مخاطر الائتمان للمشاريع الصغيرة في البنوك المحلية.\nأبحث عن وظيفة في بنك أو مؤسسة إقراض أو شركة مالية أقدم فيها خدمة دقيقة وأحافظ على السرية والامتثال.",
  "summaryEn": "Banking & Financial Sciences graduate from Al-Quds Open University with knowledge of banking operations, financial analysis, risk and credit management.\nAnalyzes financial statements and ratios and prepares basic feasibility studies and periodic financial reports.\nCompleted a capstone project assessing credit risk of small enterprises in local banks.\nSeeking a role in a bank, lending institution or financial company providing accurate service while maintaining confidentiality and compliance.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "العلوم المالية والمصرفية (132 ساعة معتمدة)",
    "majorEn": "Banking & Financial Sciences (132 credit hours)",
    "year": "2022 – 2026",
    "gpa": "86.8% (ممتاز)",
    "gpaEn": "86.8% (Excellent)",
    "courses": "العمليات المصرفية، التحليل المالي، إدارة المخاطر، الأسواق المالية، الائتمان المصرفي، الاقتصاد النقدي",
    "coursesEn": "Banking Operations, Financial Analysis, Risk Management, Financial Markets, Bank Credit, Monetary Economics"
   }
  ],
  "experience": [
   {
    "company": "فرع بنكي محلي (وهمي)",
    "companyEn": "Local Bank Branch (fictional)",
    "role": "متدربة خدمات مصرفية",
    "roleEn": "Banking Services Intern",
    "city": "الخليل، فلسطين",
    "cityEn": "Hebron, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "مساعدة في استقبال العملاء والإجابة عن الاستفسارات حول الحسابات والخدمات المصرفية.\nمراجعة اكتمال مستندات طلبات الحسابات والتسهيلات الصغيرة قبل رفعها للموظف المسؤول.\nإدخال بيانات العمليات وتدقيقها وتسوية الفروقات اليومية البسيطة.\nإعداد ملخص أسبوعي لعدد الطلبات المقدمة وحالتها.",
    "detailsEn": "Helped receive customers and answer inquiries about accounts and banking services.\nChecked document completeness for account and small facility applications before passing them to the responsible officer.\nEntered and verified transaction data and reconciled simple daily differences.\nPrepared a weekly summary of submitted applications and their status."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: تقييم مخاطر الائتمان للمشاريع الصغيرة في البنوك المحلية",
    "nameEn": "Graduation Project: Credit Risk Assessment for Small Enterprises in Local Banks",
    "role": "باحثة رئيسية ومحللة بيانات",
    "roleEn": "Lead Researcher & Data Analyst",
    "tech": "Excel, SPSS, Financial Ratios, Credit Scoring",
    "details": "جمع بيانات مالية لعينة من 40 مشروعاً صغيراً وحساب النسب المالية الرئيسية.\nبناء نموذج تقييم ائتماني مبسط وتجربته على بيانات تاريخية.\nإعداد توصيات للبنوك لتحسين معايير منح التسهيلات.",
    "detailsEn": "Collected financial data for a sample of 40 small enterprises and calculated key financial ratios.\nBuilt a simplified credit scoring model and tested it on historical data.\nPrepared recommendations for banks to improve facility approval criteria."
   }
  ],
  "skills": {
   "technical": "التحليل المالي، النسب المالية، تقييم المخاطر والائتمان، العمليات المصرفية، إعداد التقارير المالية، الامتثال",
   "tools": "Excel المتقدم، SPSS، Power BI (أساسيات)، Word، أنظمة مصرفية تدريبية",
   "soft": "الدقة، السرية والأمانة، خدمة العملاء، التواصل، إدارة الوقت",
   "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً — مصطلحات مالية ومصرفية)"
  },
  "skillsEn": {
   "technical": "Financial analysis, financial ratios, risk and credit assessment, banking operations, financial reporting, compliance",
   "tools": "Advanced Excel, SPSS, Power BI (basics), Word, training banking systems",
   "soft": "Accuracy, confidentiality and integrity, customer service, communication, time management",
   "languages": "Arabic (native), English (very good — financial and banking terminology)"
  },
  "certifications": [
   {
    "name": "شهادة أساسيات التحليل المالي",
    "nameEn": "Financial Analysis Fundamentals Certificate",
    "issuer": "منصة تعليمية إلكترونية",
    "issuerEn": "Online Learning Platform",
    "year": "2025"
   },
   {
    "name": "دورة مكافحة غسل الأموال (توعوية)",
    "nameEn": "Anti-Money Laundering Awareness Course",
    "issuer": "معهد التدريب المصرفي (مثال)",
    "issuerEn": "Banking Training Institute (example)",
    "year": "2024"
   }
  ],
  "achievementsAr": "تقدير الامتياز في مقرر التحليل المالي (مثال)\nشاركت في مسابقة طلابية لمحاكاة الاستثمار في الأسهم (مثال)\nقدمت جلسة توعية مالية للطلبة حول الادخار وإدارة الميزانية الشخصية",
  "achievementsEn": "Distinction in the Financial Analysis course (example)\nTook part in a student stock investment simulation competition (example)\nDelivered a financial awareness session for students on saving and personal budgeting",
  "email": "banking.finance.student@example.com",
  "phone": "0599001703",
  "linkedin": "example.com/linkedin/banking-finance",
  "github": "example.com/portfolio/banking-finance",
  "website": "www.example.com/banking-finance",
  "countryAr": "فلسطين",
  "countryEn": "Palestine"
 },
 "digital_marketing": {
  "id": "digital_marketing",
  "collegeAr": "كلية العلوم الإدارية والاقتصادية",
  "collegeEn": "Faculty of Administrative & Economic Sciences",
  "majorAr": "التسويق الرقمي",
  "majorEn": "Digital Marketing",
  "hours": 132,
  "nameAr": "شهد سامي عبد الله الزغير",
  "nameEn": "Shahd Sami Abdullah Al-Zughayyer",
  "titleAr": "أخصائية تسويق رقمي ومحتوى",
  "titleEn": "Digital Marketing & Content Specialist",
  "cityAr": "نابلس",
  "cityEn": "Nablus",
  "summaryAr": "خريجة التسويق الرقمي من جامعة القدس المفتوحة، بخبرة عملية في إدارة حسابات التواصل الاجتماعي وإنتاج المحتوى وتحليل أداء الحملات.\nأعد خطط محتوى وحملات إعلانية مدفوعة وأتابع المؤشرات مثل الوصول والتفاعل والتحويلات.\nنفذت مشروع تخرج لحملة تسويق رقمي متكاملة لمتجر محلي مع تقرير نتائج.\nأبحث عن دور في وكالة أو شركة تحتاج إلى أخصائية تسويق رقمي تعتمد على البيانات وتهتم بالإبداع.",
  "summaryEn": "Digital Marketing graduate from Al-Quds Open University with hands-on experience in managing social media accounts, producing content and analyzing campaign performance.\nPrepares content plans and paid advertising campaigns and tracks metrics such as reach, engagement and conversions.\nCompleted a capstone project running an integrated digital marketing campaign for a local store with a results report.\nSeeking an agency or company role as a data-driven and creative digital marketing specialist.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "التسويق الرقمي (132 ساعة معتمدة)",
    "majorEn": "Digital Marketing (132 credit hours)",
    "year": "2022 – 2026",
    "gpa": "87.5% (ممتاز)",
    "gpaEn": "87.5% (Excellent)",
    "courses": "التسويق الرقمي، سلوك المستهلك، تحسين محركات البحث SEO، التسويق عبر وسائل التواصل، تحليلات الويب، كتابة المحتوى التسويقي",
    "coursesEn": "Digital Marketing, Consumer Behavior, SEO, Social Media Marketing, Web Analytics, Marketing Copywriting"
   }
  ],
  "experience": [
   {
    "company": "وكالة تسويق رقمي محلية (وهمية)",
    "companyEn": "Local Digital Marketing Agency (fictional)",
    "role": "متدربة تسويق رقمي",
    "roleEn": "Digital Marketing Intern",
    "city": "نابلس، فلسطين",
    "cityEn": "Nablus, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "إدارة جدول نشر على 3 حسابات تواصل اجتماعي لعملاء الوكالة وإعداد 30 منشوراً شهرياً.\nالمشاركة في إعداد حملتين إعلانيتين مدفوعتين ومتابعة تكلفة النقرة ومعدل التحويل.\nإعداد تقرير أداء شهري يوضح الوصول والتفاعل والتوصيات.\nإجراء بحث كلمات مفتاحية لتحسين محتوى مدونة أحد العملاء.",
    "detailsEn": "Managed a posting schedule across 3 social media accounts for agency clients and prepared 30 posts monthly.\nHelped set up two paid advertising campaigns and tracked cost per click and conversion rate.\nPrepared a monthly performance report showing reach, engagement and recommendations.\nConducted keyword research to improve a client blog content."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: حملة تسويق رقمي متكاملة لمتجر ملابس محلي",
    "nameEn": "Graduation Project: Integrated Digital Marketing Campaign for a Local Clothing Store",
    "role": "مديرة الحملة",
    "roleEn": "Campaign Manager",
    "tech": "Meta Ads, Google Analytics, Canva, SEO, Email Marketing",
    "details": "تحليل الجمهور المستهدف والمنافسين ووضع أهداف قابلة للقياس للحملة.\nتنفيذ حملة على فيسبوك وإنستغرام لمدة 4 أسابيع وإعداد التصاميم والنصوص.\nقياس النتائج وتحسين الإعلانات اعتماداً على أداء كل نسخة وتقديم تقرير ختامي.",
    "detailsEn": "Analyzed the target audience and competitors and set measurable campaign goals.\nRan a 4-week Facebook and Instagram campaign and prepared the designs and copy.\nMeasured results, optimized ads based on the performance of each version and submitted a final report."
   }
  ],
  "skills": {
   "technical": "التسويق عبر وسائل التواصل، الإعلانات المدفوعة، تحسين محركات البحث SEO، تحليلات الويب، كتابة المحتوى، التسويق بالبريد",
   "tools": "Meta Ads Manager، Google Analytics، Canva، Mailchimp، Excel، CapCut",
   "soft": "الإبداع، التحليل، التواصل، العمل ضمن مواعيد، الاستماع للعملاء",
   "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً — كتابة محتوى وقراءة تقارير)"
  },
  "skillsEn": {
   "technical": "Social media marketing, paid advertising, SEO, web analytics, content writing, email marketing",
   "tools": "Meta Ads Manager, Google Analytics, Canva, Mailchimp, Excel, CapCut",
   "soft": "Creativity, analysis, communication, working to deadlines, listening to clients",
   "languages": "Arabic (native), English (very good — content writing and report reading)"
  },
  "certifications": [
   {
    "name": "شهادة أساسيات التسويق الرقمي",
    "nameEn": "Digital Marketing Fundamentals Certificate",
    "issuer": "منصة تعليمية إلكترونية",
    "issuerEn": "Online Learning Platform",
    "year": "2025"
   },
   {
    "name": "شهادة أساسيات Google Analytics",
    "nameEn": "Google Analytics Fundamentals Certificate",
    "issuer": "جهة تدريب عالمية (مثال)",
    "issuerEn": "Global Training Provider (example)",
    "year": "2025"
   }
  ],
  "achievementsAr": "رفعت تفاعل صفحة نادي الطلبة بنسبة 35% خلال فصل دراسي (مثال)\nأنتجت 10 مقاطع قصيرة للتعريف بتخصصات الفرع (مثال)\nشاركت في مسابقة طلابية للتسويق الإبداعي (مثال)",
  "achievementsEn": "Raised engagement on the student club page by 35% during a semester (example)\nProduced 10 short clips introducing branch majors (example)\nTook part in a student creative marketing competition (example)",
  "email": "digital.marketing.student@example.com",
  "phone": "0599001740",
  "linkedin": "example.com/linkedin/digital-marketing",
  "github": "example.com/github/digital-marketing",
  "website": "www.example.com/digital-marketing",
  "countryAr": "فلسطين",
  "countryEn": "Palestine"
 },
 "health_mgmt": {
  "id": "health_mgmt",
  "collegeAr": "كلية العلوم الإدارية والاقتصادية",
  "collegeEn": "Faculty of Administrative & Economic Sciences",
  "majorAr": "الإدارة الصحية",
  "majorEn": "Health Management",
  "hours": 135,
  "nameAr": "هبة جمال يوسف الأطرش",
  "nameEn": "Heba Jamal Yousef Al-Atrash",
  "titleAr": "منسقة إدارة خدمات صحية",
  "titleEn": "Health Services Administration Coordinator",
  "cityAr": "الخليل",
  "cityEn": "Hebron",
  "summaryAr": "خريجة الإدارة الصحية من جامعة القدس المفتوحة، بمعرفة في تنظيم الخدمات الصحية وإدارة المرضى والسجلات الطبية وجودة الرعاية.\nأجيد تنسيق المواعيد والملفات وإعداد تقارير الإشغال والمؤشرات الإدارية في المراكز الصحية.\nنفذت مشروع تخرج لتحسين زمن الانتظار في عيادة رعاية أولية.\nأبحث عن دور إداري في مستشفى أو مركز صحي أدعم فيه تجربة المريض وكفاءة العمل مع الالتزام بالخصوصية.",
  "summaryEn": "Health Management graduate from Al-Quds Open University with knowledge of organizing health services, patient administration, medical records and quality of care.\nSkilled in coordinating appointments and files and preparing occupancy and administrative indicator reports in health centers.\nCompleted a capstone project on reducing waiting time in a primary care clinic.\nSeeking an administrative role in a hospital or health center supporting patient experience and operational efficiency while protecting privacy.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "الإدارة الصحية (135 ساعة معتمدة)",
    "majorEn": "Health Management (135 credit hours)",
    "year": "2022 – 2026",
    "gpa": "85.6% (ممتاز)",
    "gpaEn": "85.6% (Excellent)",
    "courses": "إدارة المستشفيات، نظم المعلومات الصحية، جودة الرعاية الصحية، الاقتصاد الصحي، السجلات الطبية، أخلاقيات المهن الصحية",
    "coursesEn": "Hospital Management, Health Information Systems, Healthcare Quality, Health Economics, Medical Records, Health Professions Ethics"
   }
  ],
  "experience": [
   {
    "company": "مركز الرعاية الصحية الأولية (وهمي)",
    "companyEn": "Primary Healthcare Center (fictional)",
    "role": "متدربة إدارة صحية",
    "roleEn": "Health Administration Intern",
    "city": "الخليل، فلسطين",
    "cityEn": "Hebron, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "تنظيم مواعيد المرضى وتحديث ملفاتهم في النظام الإلكتروني بدقة عالية.\nجمع بيانات زمن الانتظار لمدة أسبوعين وإعداد تقرير بنقاط الازدحام.\nالمساعدة في إعداد تقارير شهرية عن عدد المراجعين وأنواع الخدمات.\nالالتزام بإجراءات سرية بيانات المرضى والتواصل المهذب مع المراجعين.",
    "detailsEn": "Scheduled patient appointments and updated their files in the electronic system accurately.\nCollected waiting time data for two weeks and prepared a report on congestion points.\nHelped prepare monthly reports on visitor numbers and service types.\nFollowed patient data confidentiality procedures and communicated politely with visitors."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: تحسين زمن الانتظار في عيادة رعاية أولية",
    "nameEn": "Graduation Project: Reducing Waiting Time in a Primary Care Clinic",
    "role": "باحثة ومحللة عمليات",
    "roleEn": "Researcher & Process Analyst",
    "tech": "Excel, Process Mapping, Surveys, Quality Indicators",
    "details": "رسم مسار المريض من التسجيل حتى الخروج وتحديد 3 نقاط تأخير رئيسية.\nاستطلاع رأي 60 مراجعاً ومقارنة النتائج مع زمن الانتظار الفعلي.\nاقتراح تعديلات على توزيع المواعيد وتنظيم الاستقبال وعرضها على إدارة المركز.",
    "detailsEn": "Mapped the patient journey from registration to exit and identified 3 main delay points.\nSurveyed 60 visitors and compared results with actual waiting time.\nProposed changes to appointment distribution and reception organization and presented them to center management."
   }
  ],
  "skills": {
   "technical": "إدارة الخدمات الصحية، السجلات الطبية، تحليل العمليات، مؤشرات الجودة، جدولة المواعيد، إعداد التقارير",
   "tools": "Excel، Word، أنظمة معلومات صحية تدريبية، Google Forms",
   "soft": "السرية، التعاطف، التنظيم، التواصل مع المرضى، العمل تحت الضغط",
   "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً — مصطلحات طبية وإدارية)"
  },
  "skillsEn": {
   "technical": "Health services management, medical records, process analysis, quality indicators, appointment scheduling, reporting",
   "tools": "Excel, Word, training health information systems, Google Forms",
   "soft": "Confidentiality, empathy, organization, patient communication, working under pressure",
   "languages": "Arabic (native), English (very good — medical and administrative terms)"
  },
  "certifications": [
   {
    "name": "دورة إدارة الجودة في الرعاية الصحية",
    "nameEn": "Quality Management in Healthcare Course",
    "issuer": "جهة تدريب صحية (مثال)",
    "issuerEn": "Health Training Body (example)",
    "year": "2025"
   },
   {
    "name": "دورة الإسعافات الأولية",
    "nameEn": "First Aid Course",
    "issuer": "جمعية الهلال الأحمر (مثال)",
    "issuerEn": "Red Crescent Society (example)",
    "year": "2024"
   }
  ],
  "achievementsAr": "تقدير الامتياز في مقرر جودة الرعاية الصحية (مثال)\nتطوعت في حملة فحص مجاني ضمن فريق التنظيم (مثال)\nأعدت دليل إرشادات مبسط لمراجعي المركز الصحي",
  "achievementsEn": "Distinction in the Healthcare Quality course (example)\nVolunteered in a free screening campaign within the organizing team (example)\nPrepared a simple guidance leaflet for health center visitors",
  "email": "health.mgmt.student@example.com",
  "phone": "0599001777",
  "linkedin": "example.com/linkedin/health-mgmt",
  "github": "example.com/portfolio/health-mgmt",
  "website": "www.example.com/health-mgmt",
  "countryAr": "فلسطين",
  "countryEn": "Palestine"
 },
 "tourism": {
  "id": "tourism",
  "collegeAr": "كلية العلوم الإدارية والاقتصادية",
  "collegeEn": "Faculty of Administrative & Economic Sciences",
  "majorAr": "الإدارة السياحية التطبيقية",
  "majorEn": "Applied Tourism Management",
  "hours": 138,
  "nameAr": "سيف الدين رامي نصار الفاخوري",
  "nameEn": "Saifuddin Rami Nassar Al-Fakhouri",
  "titleAr": "منسق رحلات وإدارة سياحية",
  "titleEn": "Tour Operations Coordinator",
  "cityAr": "بيت لحم",
  "cityEn": "Bethlehem",
  "summaryAr": "خريج الإدارة السياحية التطبيقية من جامعة القدس المفتوحة، بخبرة في تخطيط الرحلات وخدمة الزوار وتنسيق الحجوزات.\nأجيد إعداد برامج رحلات وتسعيرها وتنظيم الجداول مع الفنادق والنقل والمرشدين.\nنفذت مشروع تخرج لتصميم مسار سياحي ثقافي يربط مواقع تراثية في المحافظة.\nأبحث عن عمل في شركة سياحة أو فندق أو جهة تراثية أقدم فيها خدمة ضيافة منظمة ومعلومات دقيقة للزوار.",
  "summaryEn": "Applied Tourism Management graduate from Al-Quds Open University with experience in trip planning, visitor service and booking coordination.\nSkilled in preparing and pricing trip programs and organizing schedules with hotels, transport and guides.\nCompleted a capstone project designing a cultural tourism route linking heritage sites in the governorate.\nSeeking a role in a travel company, hotel or heritage organization providing organized hospitality and accurate visitor information.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "الإدارة السياحية التطبيقية (138 ساعة معتمدة)",
    "majorEn": "Applied Tourism Management (138 credit hours)",
    "year": "2022 – 2026",
    "gpa": "83.9% (جيد جداً)",
    "gpaEn": "83.9% (Very Good)",
    "courses": "مبادئ السياحة، إدارة الفنادق، تخطيط الرحلات، التسويق السياحي، السياحة الثقافية والتراثية، خدمة الزوار",
    "coursesEn": "Tourism Principles, Hotel Management, Trip Planning, Tourism Marketing, Cultural & Heritage Tourism, Visitor Service"
   }
  ],
  "experience": [
   {
    "company": "شركة رحلات الأرض المقدسة (وهمية)",
    "companyEn": "Holy Land Tours Company (fictional)",
    "role": "متدرب تنسيق رحلات",
    "roleEn": "Tour Coordination Intern",
    "city": "بيت لحم، فلسطين",
    "cityEn": "Bethlehem, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "المشاركة في إعداد 10 برامج رحلات يومية وتنسيق الحجوزات مع الفنادق وشركات النقل.\nمرافقة مجموعات صغيرة ومساعدة المرشد في تنظيم الدخول والمواعيد.\nالرد على استفسارات العملاء بالعربية والإنجليزية وتحديث جداول الأسعار.\nجمع تقييمات الزوار وإعداد ملخص بالملاحظات.",
    "detailsEn": "Helped prepare 10 day-trip programs and coordinated bookings with hotels and transport companies.\nAccompanied small groups and assisted the guide with entry and timing arrangements.\nAnswered customer inquiries in Arabic and English and updated price lists.\nCollected visitor ratings and prepared a summary of feedback."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: تصميم مسار سياحي ثقافي يربط المواقع التراثية",
    "nameEn": "Graduation Project: Designing a Cultural Tourism Route Linking Heritage Sites",
    "role": "مصمم المسار",
    "roleEn": "Route Designer",
    "tech": "Google Maps, Excel, Market Survey, Pricing",
    "details": "دراسة 8 مواقع تراثية وتحديد ساعات الزيارة وإمكانية الوصول والخدمات المتوفرة.\nتصميم برنامج ليوم واحد ونصف يوم مع تسعير تقديري وخيارات الضيافة.\nاستطلاع رأي 50 زائراً محتملاً لتقييم جاذبية البرنامج وتعديله.",
    "detailsEn": "Studied 8 heritage sites and identified visiting hours, accessibility and available services.\nDesigned a one and a half day program with estimated pricing and hospitality options.\nSurveyed 50 potential visitors to assess the appeal of the program and refined it."
   }
  ],
  "skills": {
   "technical": "تخطيط الرحلات، التسعير، تنسيق الحجوزات، خدمة العملاء السياحية، التسويق السياحي، معرفة المواقع التراثية",
   "tools": "Excel، Canva، Google Maps، أنظمة حجز تدريبية، Word",
   "soft": "الضيافة، التواصل متعدد الثقافات، التنظيم، حل المشكلات السريعة، الصبر",
   "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً — التواصل مع الزوار)، الفرنسية (مبتدئ)"
  },
  "skillsEn": {
   "technical": "Trip planning, pricing, booking coordination, tourism customer service, tourism marketing, heritage site knowledge",
   "tools": "Excel, Canva, Google Maps, training booking systems, Word",
   "soft": "Hospitality, intercultural communication, organization, quick problem solving, patience",
   "languages": "Arabic (native), English (very good — communicating with visitors), French (beginner)"
  },
  "certifications": [
   {
    "name": "دورة الإرشاد السياحي (أساسيات)",
    "nameEn": "Tour Guiding Fundamentals Course",
    "issuer": "جهة تدريب سياحية (مثال)",
    "issuerEn": "Tourism Training Body (example)",
    "year": "2025"
   },
   {
    "name": "دورة اللغة الإنجليزية للضيافة",
    "nameEn": "English for Hospitality Course",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "نظم زيارة ميدانية لطلبة الفرع إلى موقع تراثي (مثال)\nتطوع كمرشد في فعالية ثقافية محلية (مثال)\nأعد خريطة مبسطة للمواقع التراثية في المنطقة",
  "achievementsEn": "Organized a field visit for branch students to a heritage site (example)\nVolunteered as a guide at a local cultural event (example)\nPrepared a simple map of heritage sites in the area",
  "email": "tourism.student@example.com",
  "phone": "0599001814",
  "linkedin": "example.com/linkedin/tourism",
  "github": "example.com/portfolio/tourism",
  "website": "www.example.com/tourism",
  "countryAr": "فلسطين",
  "countryEn": "Palestine"
 },
 "insurance": {
  "id": "insurance",
  "collegeAr": "كلية العلوم الإدارية والاقتصادية",
  "collegeEn": "Faculty of Administrative & Economic Sciences",
  "majorAr": "علوم التأمين",
  "majorEn": "Insurance Sciences",
  "hours": 138,
  "nameAr": "عمرو باسم خليل الرجوب",
  "nameEn": "Amr Basem Khalil Al-Rajoub",
  "titleAr": "أخصائي تأمين وتقييم مخاطر",
  "titleEn": "Insurance & Risk Assessment Specialist",
  "cityAr": "الخليل",
  "cityEn": "Hebron",
  "summaryAr": "خريج علوم التأمين من جامعة القدس المفتوحة، بمعرفة في أنواع التأمين وتقييم المخاطر وإدارة المطالبات.\nأجيد قراءة وثائق التأمين وحساب الأقساط الأساسية وتحليل بيانات المطالبات باستخدام Excel.\nنفذت مشروع تخرج لتحليل اتجاهات مطالبات التأمين الصحي في شركة محلية.\nأبحث عن وظيفة في شركة تأمين أو وساطة أو إدارة مخاطر أقدم فيها خدمة دقيقة وأحافظ على الامتثال والنزاهة.",
  "summaryEn": "Insurance Sciences graduate from Al-Quds Open University with knowledge of insurance types, risk assessment and claims management.\nSkilled in reading insurance policies, calculating basic premiums and analyzing claims data with Excel.\nCompleted a capstone project analyzing health insurance claim trends at a local company.\nSeeking a role in an insurance company, brokerage or risk management providing accurate service while maintaining compliance and integrity.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "علوم التأمين (138 ساعة معتمدة)",
    "majorEn": "Insurance Sciences (138 credit hours)",
    "year": "2022 – 2026",
    "gpa": "84.8% (جيد جداً)",
    "gpaEn": "84.8% (Very Good)",
    "courses": "مبادئ التأمين، التأمين الصحي، تأمين المركبات، إدارة المخاطر، الرياضيات الاكتوارية (مقدمة)، قانون التأمين",
    "coursesEn": "Insurance Principles, Health Insurance, Motor Insurance, Risk Management, Actuarial Mathematics (Introduction), Insurance Law"
   }
  ],
  "experience": [
   {
    "company": "شركة التأمين الوطنية (وهمية)",
    "companyEn": "National Insurance Company (fictional)",
    "role": "متدرب مطالبات وإصدار وثائق",
    "roleEn": "Claims & Policy Issuance Intern",
    "city": "الخليل، فلسطين",
    "cityEn": "Hebron, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "المساعدة في إصدار وثائق التأمين وتدقيق بيانات الأطراف والمبالغ قبل الاعتماد.\nمراجعة مستندات 80 مطالبة والتأكد من اكتمالها وتصنيفها حسب النوع.\nإعداد جدول متابعة لحالة المطالبات المفتوحة وتحديثه أسبوعياً.\nالتواصل مع العملاء لاستكمال النواقص بأسلوب مهذب وواضح.",
    "detailsEn": "Assisted in issuing insurance policies and verifying party details and amounts before approval.\nReviewed documents of 80 claims, checked completeness and classified them by type.\nPrepared a tracking sheet for open claim status and updated it weekly.\nContacted customers to complete missing items politely and clearly."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: تحليل اتجاهات مطالبات التأمين الصحي",
    "nameEn": "Graduation Project: Analysis of Health Insurance Claim Trends",
    "role": "محلل بيانات",
    "roleEn": "Data Analyst",
    "tech": "Excel, SPSS, Pivot Tables, Descriptive Statistics",
    "details": "تنظيف بيانات 500 مطالبة (بعد إخفاء الهويات) وتصنيفها حسب الفئة العمرية ونوع الخدمة.\nتحديد الفئات الأعلى كلفة وحساب متوسط قيمة المطالبة ونسبة الرفض.\nاقتراح إجراءات لتحسين التسعير والرقابة على المطالبات.",
    "detailsEn": "Cleaned data of 500 claims (identities anonymized) and classified them by age group and service type.\nIdentified the highest cost categories and calculated average claim value and rejection ratio.\nProposed actions to improve pricing and claims control."
   }
  ],
  "skills": {
   "technical": "تقييم المخاطر، إدارة المطالبات، إصدار الوثائق، حساب الأقساط الأساسية، تحليل البيانات، الامتثال والنزاهة",
   "tools": "Excel المتقدم، SPSS، Word، أنظمة تأمين تدريبية",
   "soft": "الدقة، الأمانة، التفاوض، خدمة العملاء، حل المشكلات",
   "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً — وثائق التأمين)"
  },
  "skillsEn": {
   "technical": "Risk assessment, claims management, policy issuance, basic premium calculation, data analysis, compliance and integrity",
   "tools": "Advanced Excel, SPSS, Word, training insurance systems",
   "soft": "Accuracy, integrity, negotiation, customer service, problem solving",
   "languages": "Arabic (native), English (very good — insurance documents)"
  },
  "certifications": [
   {
    "name": "دورة أساسيات التأمين",
    "nameEn": "Insurance Fundamentals Course",
    "issuer": "معهد تدريب مالي (مثال)",
    "issuerEn": "Financial Training Institute (example)",
    "year": "2025"
   },
   {
    "name": "دورة Excel لتحليل البيانات",
    "nameEn": "Excel for Data Analysis Course",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "تقدير الامتياز في مقرر إدارة المخاطر (مثال)\nشارك في ورشة عن التأمين الصحي للطلبة (مثال)\nأعد ملخصاً مبسطاً لأنواع التأمين لزملاء الدفعة",
  "achievementsEn": "Distinction in the Risk Management course (example)\nParticipated in a health insurance workshop for students (example)\nPrepared a simple summary of insurance types for cohort colleagues",
  "email": "insurance.student@example.com",
  "phone": "0599001851",
  "linkedin": "example.com/linkedin/insurance",
  "github": "example.com/portfolio/insurance",
  "website": "www.example.com/insurance",
  "countryAr": "فلسطين",
  "countryEn": "Palestine"
 },
 "public_admin": {
  "id": "public_admin",
  "collegeAr": "كلية العلوم الإدارية والاقتصادية",
  "collegeEn": "Faculty of Administrative & Economic Sciences",
  "majorAr": "الإدارة والسياسات العامة",
  "majorEn": "Administration & Public Policy",
  "hours": 132,
  "nameAr": "رنا عبد الرحمن سعيد الجعبة",
  "nameEn": "Rana Abdel-Rahman Saeed Al-Jabaa",
  "titleAr": "محللة سياسات وإدارة عامة",
  "titleEn": "Public Policy & Administration Analyst",
  "cityAr": "رام الله",
  "cityEn": "Ramallah",
  "summaryAr": "خريجة الإدارة والسياسات العامة من جامعة القدس المفتوحة، بخلفية في تحليل السياسات وإدارة المؤسسات العامة والحوكمة.\nأجيد كتابة أوراق السياسات والملخصات التنفيذية وتحليل البيانات المؤسسية باستخدام Excel.\nنفذت مشروع تخرج لتقييم تطبيق الخدمات الحكومية الإلكترونية في بلدية محلية.\nأبحث عن دور في مؤسسة عامة أو بلدية أو منظمة بحثية أدعم فيها القرار بالتحليل والشفافية.",
  "summaryEn": "Administration & Public Policy graduate from Al-Quds Open University with a background in policy analysis, public institution management and governance.\nSkilled in writing policy papers and executive summaries and analyzing institutional data with Excel.\nCompleted a capstone project evaluating e-government service implementation in a local municipality.\nSeeking a role in a public institution, municipality or research organization supporting decisions with analysis and transparency.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "الإدارة والسياسات العامة (132 ساعة معتمدة)",
    "majorEn": "Administration & Public Policy (132 credit hours)",
    "year": "2022 – 2026",
    "gpa": "86.0% (ممتاز)",
    "gpaEn": "86.0% (Excellent)",
    "courses": "الإدارة العامة، تحليل السياسات العامة، الحوكمة والنزاهة، التخطيط الاستراتيجي، الموازنات العامة، مناهج البحث",
    "coursesEn": "Public Administration, Public Policy Analysis, Governance & Integrity, Strategic Planning, Public Budgeting, Research Methods"
   }
  ],
  "experience": [
   {
    "company": "بلدية محلية (وهمية)",
    "companyEn": "Local Municipality (fictional)",
    "role": "متدربة إدارة وتخطيط",
    "roleEn": "Administration & Planning Intern",
    "city": "رام الله، فلسطين",
    "cityEn": "Ramallah, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "المساعدة في تجميع بيانات الشكاوى والخدمات ومعالجتها في تقارير ربعية للإدارة.\nإعداد ملخص تنفيذي من صفحتين عن مقترح لتحسين خدمة جمع النفايات.\nدعم تنظيم لقاءين مع المواطنين وتدوين المحاضر والتوصيات.\nمراجعة نماذج الخدمات واقتراح تبسيط خطواتها.",
    "detailsEn": "Helped compile complaint and service data and process it into quarterly reports for management.\nPrepared a two-page executive summary on a proposal to improve waste collection service.\nSupported organizing two citizen meetings and recorded minutes and recommendations.\nReviewed service forms and proposed simplifying their steps."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: تقييم تطبيق الخدمات الحكومية الإلكترونية في البلديات",
    "nameEn": "Graduation Project: Evaluating E-Government Service Implementation in Municipalities",
    "role": "باحثة ومحللة سياسات",
    "roleEn": "Researcher & Policy Analyst",
    "tech": "Survey Design, Excel, SPSS, Policy Brief Writing",
    "details": "استطلاع آراء 100 مواطن حول سهولة الخدمات الإلكترونية ورضاهم عنها.\nمقابلة 5 موظفين لتحديد معيقات التطبيق الإدارية والتقنية.\nكتابة ورقة سياسات بتوصيات عملية قابلة للتنفيذ.",
    "detailsEn": "Surveyed 100 citizens on ease of use and satisfaction with electronic services.\nInterviewed 5 employees to identify administrative and technical barriers.\nWrote a policy paper with practical, implementable recommendations."
   }
  ],
  "skills": {
   "technical": "تحليل السياسات العامة، كتابة أوراق السياسات، التخطيط الاستراتيجي، الحوكمة، مناهج البحث، الموازنات العامة",
   "tools": "Excel، SPSS، Word، PowerPoint، Google Forms",
   "soft": "التفكير النقدي، الكتابة المهنية، النزاهة، التواصل، العمل المؤسسي",
   "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً — قراءة الأوراق والتقارير)"
  },
  "skillsEn": {
   "technical": "Public policy analysis, policy paper writing, strategic planning, governance, research methods, public budgeting",
   "tools": "Excel, SPSS, Word, PowerPoint, Google Forms",
   "soft": "Critical thinking, professional writing, integrity, communication, institutional teamwork",
   "languages": "Arabic (native), English (very good — reading papers and reports)"
  },
  "certifications": [
   {
    "name": "دورة كتابة أوراق السياسات",
    "nameEn": "Policy Paper Writing Course",
    "issuer": "مركز أبحاث (مثال)",
    "issuerEn": "Research Center (example)",
    "year": "2025"
   },
   {
    "name": "دورة الحوكمة والنزاهة",
    "nameEn": "Governance & Integrity Course",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "شاركت في نموذج محاكاة للمجلس البلدي ضمن فعالية جامعية (مثال)\nنشرت مقالاً مبسطاً عن الشفافية في الخدمات العامة في نشرة الفرع (مثال)\nعضو في نادي النقاش الطلابي",
  "achievementsEn": "Took part in a municipal council simulation at a university event (example)\nPublished a short article on transparency in public services in the branch bulletin (example)\nMember of the student debate club",
  "email": "public.admin.student@example.com",
  "phone": "0599001888",
  "linkedin": "example.com/linkedin/public-admin",
  "github": "example.com/portfolio/public-admin",
  "website": "www.example.com/public-admin",
  "countryAr": "فلسطين",
  "countryEn": "Palestine"
 },
 "edtech": {
  "id": "edtech",
  "collegeAr": "كلية العلوم التربوية",
  "collegeEn": "Faculty of Educational Sciences",
  "majorAr": "مصادر التعلم وتكنولوجيا التعليم",
  "majorEn": "Creative Learning & Educational Technology",
  "hours": 134,
  "nameAr": "منى فادي إبراهيم أبو عيشة",
  "nameEn": "Mona Fadi Ibrahim Abu Aisheh",
  "titleAr": "مصممة تعليم إلكتروني ومعلمة",
  "titleEn": "E-Learning Designer & Teacher",
  "cityAr": "الخليل",
  "cityEn": "Hebron",
  "summaryAr": "خريجة مصادر التعلم وتكنولوجيا التعليم من جامعة القدس المفتوحة، بخبرة في تصميم محتوى تعليمي رقمي وإدارة الصفوف الإلكترونية.\nأستخدم أدوات التأليف والمنصات التعليمية لإنتاج دروس تفاعلية وتقييمات وفق أهداف تعلم واضحة.\nنفذت مشروع تخرج لبناء وحدة تعلم إلكترونية تفاعلية لمادة العلوم للصف السابع.\nأبحث عن عمل في مدرسة أو مركز تدريب أو شركة تعليم إلكتروني أطور فيه تجارب تعلم ممتعة وقابلة للقياس.",
  "summaryEn": "Creative Learning & Educational Technology graduate from Al-Quds Open University with experience designing digital learning content and managing online classrooms.\nUses authoring tools and learning platforms to produce interactive lessons and assessments aligned with clear learning objectives.\nCompleted a capstone project building an interactive e-learning unit for seventh grade science.\nSeeking a role in a school, training center or e-learning company developing engaging and measurable learning experiences.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "مصادر التعلم وتكنولوجيا التعليم (134 ساعة معتمدة)",
    "majorEn": "Creative Learning & Educational Technology (134 credit hours)",
    "year": "2022 – 2026",
    "gpa": "88.4% (ممتاز)",
    "gpaEn": "88.4% (Excellent)",
    "courses": "تصميم التعليم، إنتاج الوسائط التعليمية، التعلم الإلكتروني، طرق التدريس، القياس والتقويم، التفكير الإبداعي",
    "coursesEn": "Instructional Design, Educational Media Production, E-Learning, Teaching Methods, Assessment & Evaluation, Creative Thinking"
   }
  ],
  "experience": [
   {
    "company": "مركز التعلم الذكي (وهمي)",
    "companyEn": "Smart Learning Center (fictional)",
    "role": "متدربة مصممة تعليم إلكتروني",
    "roleEn": "E-Learning Design Intern",
    "city": "الخليل، فلسطين",
    "cityEn": "Hebron, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "إنتاج 8 دروس تفاعلية قصيرة مع أسئلة تقييم فورية باستخدام أدوات التأليف.\nتحويل محتوى ورقي إلى عروض ومقاطع مصورة مناسبة للتعلم عن بعد.\nإدارة صف إلكتروني لمجموعة من 25 طالباً وتتبع التسليمات والتقدم.\nجمع ملاحظات الطلاب وتحسين الدروس بناءً عليها.",
    "detailsEn": "Produced 8 short interactive lessons with instant assessment questions using authoring tools.\nConverted paper content into presentations and videos suitable for remote learning.\nManaged an online classroom of 25 students and tracked submissions and progress.\nCollected student feedback and improved lessons accordingly."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: وحدة تعلم إلكترونية تفاعلية لمادة العلوم للصف السابع",
    "nameEn": "Graduation Project: Interactive E-Learning Unit for Seventh Grade Science",
    "role": "مصممة تعليمية ومنتجة محتوى",
    "roleEn": "Instructional Designer & Content Producer",
    "tech": "Articulate/H5P, Canva, Moodle, Google Classroom, Video Editing",
    "details": "تحديد أهداف التعلم وبناء مخطط الوحدة وتصميم 6 أنشطة تفاعلية.\nتجربة الوحدة على 20 طالباً وقياس التحسن باختبار قبلي وبعدي.\nإعداد دليل للمعلم وتقرير يتضمن التحسينات المقترحة.",
    "detailsEn": "Defined learning objectives, built the unit outline and designed 6 interactive activities.\nPiloted the unit with 20 students and measured improvement with pre and post tests.\nPrepared a teacher guide and a report with suggested improvements."
   }
  ],
  "skills": {
   "technical": "تصميم التعليم، إعداد أهداف التعلم، تصميم أنشطة تفاعلية، القياس والتقويم، إدارة الصفوف الإلكترونية، إنتاج الوسائط",
   "tools": "Moodle، Google Classroom، H5P، Canva، Kahoot، تحرير الفيديو",
   "soft": "الإبداع، التواصل التربوي، الصبر، التخطيط، التعاون",
   "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً — قراءة المصادر التربوية)"
  },
  "skillsEn": {
   "technical": "Instructional design, learning objectives, interactive activity design, assessment, online classroom management, media production",
   "tools": "Moodle, Google Classroom, H5P, Canva, Kahoot, video editing",
   "soft": "Creativity, educational communication, patience, planning, collaboration",
   "languages": "Arabic (native), English (very good — reading educational sources)"
  },
  "certifications": [
   {
    "name": "دورة التعلم الإلكتروني وتصميم المحتوى",
    "nameEn": "E-Learning & Content Design Course",
    "issuer": "منصة تعليمية إلكترونية",
    "issuerEn": "Online Learning Platform",
    "year": "2025"
   },
   {
    "name": "دورة التقويم الإلكتروني",
    "nameEn": "Online Assessment Course",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "قدمت ورشة عن أدوات التعلم التفاعلي لـ 30 معلماً وطالباً (مثال)\nأنتجت مكتبة دروس تفاعلية مفتوحة لزملاء الدفعة\nشاركت في مسابقة ابتكار تعليمي على مستوى الفرع (مثال)",
  "achievementsEn": "Delivered a workshop on interactive learning tools for 30 teachers and students (example)\nProduced an open library of interactive lessons for cohort colleagues\nTook part in a branch-level educational innovation competition (example)",
  "email": "edtech.student@example.com",
  "phone": "0599001925",
  "linkedin": "example.com/linkedin/edtech",
  "github": "example.com/portfolio/edtech",
  "website": "www.example.com/edtech",
  "countryAr": "فلسطين",
  "countryEn": "Palestine"
 },
 "islamic_edu": {
  "id": "islamic_edu",
  "collegeAr": "كلية العلوم التربوية",
  "collegeEn": "Faculty of Educational Sciences",
  "majorAr": "تعليم التربية الإسلامية",
  "majorEn": "Teaching Islamic Education",
  "hours": 135,
  "nameAr": "عبد الله محمود يوسف النتشة",
  "nameEn": "Abdullah Mahmoud Yousef Al-Natsheh",
  "titleAr": "معلم تربية إسلامية",
  "titleEn": "Islamic Education Teacher",
  "cityAr": "الخليل",
  "cityEn": "Hebron",
  "summaryAr": "خريج تعليم التربية الإسلامية من جامعة القدس المفتوحة، بخلفية في الدراسات الشرعية وطرق التدريس وإدارة الصف.\nأخطط للدروس بأهداف واضحة وأستخدم أساليب تفاعلية وتقويماً متنوعاً يراعي الفروق بين الطلاب.\nنفذت مشروع تخرج لتصميم وحدة تعليمية في السيرة النبوية بأنشطة تعلم نشط.\nأبحث عن وظيفة معلم في مدرسة أو مركز تحفيظ أقدم فيها قدوة حسنة وتعليماً يربط القيم بالحياة اليومية.",
  "summaryEn": "Teaching Islamic Education graduate from Al-Quds Open University with a background in Islamic studies, teaching methods and classroom management.\nPlans lessons with clear objectives and uses interactive methods and varied assessment that respects individual differences.\nCompleted a capstone project designing a Prophetic biography unit with active learning activities.\nSeeking a teacher role in a school or Quran center providing a good role model and teaching that links values to daily life.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "تعليم التربية الإسلامية (135 ساعة معتمدة)",
    "majorEn": "Teaching Islamic Education (135 credit hours)",
    "year": "2022 – 2026",
    "gpa": "87.0% (ممتاز)",
    "gpaEn": "87.0% (Excellent)",
    "courses": "علوم القرآن والتجويد، الفقه وأصوله، الحديث وعلومه، العقيدة، طرق تدريس التربية الإسلامية، علم النفس التربوي",
    "coursesEn": "Quranic Sciences & Tajweed, Fiqh & Its Principles, Hadith Sciences, Creed, Islamic Education Teaching Methods, Educational Psychology"
   }
  ],
  "experience": [
   {
    "company": "مدرسة الأمل الأساسية (وهمية)",
    "companyEn": "Al-Amal Basic School (fictional)",
    "role": "معلم متدرب تربية إسلامية",
    "roleEn": "Islamic Education Student Teacher",
    "city": "الخليل، فلسطين",
    "cityEn": "Hebron, Palestine",
    "date": "02/2025 – 05/2025",
    "details": "تخطيط وتنفيذ 40 حصة صفية للصفين الخامس والسادس بإشراف المعلم المتعاون.\nاستخدام القصص والأسئلة والعمل الجماعي لزيادة مشاركة الطلاب.\nإعداد اختبارات قصيرة وتحليل النتائج لتحديد الدعم المطلوب.\nالمشاركة في الإذاعة المدرسية وتنظيم مسابقة حفظ قصار السور.",
    "detailsEn": "Planned and delivered 40 classes for fifth and sixth grades under a cooperating teacher.\nUsed stories, questions and group work to increase student participation.\nPrepared short quizzes and analyzed results to determine required support.\nTook part in the school broadcast and organized a short surahs memorization contest."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: وحدة تعليمية في السيرة النبوية بالتعلم النشط",
    "nameEn": "Graduation Project: Prophetic Biography Unit Using Active Learning",
    "role": "معد الوحدة ومنفذها",
    "roleEn": "Unit Designer & Facilitator",
    "tech": "Lesson Planning, Active Learning, Rubrics, Pre/Post Tests",
    "details": "تصميم 8 دروس بأهداف سلوكية وأنشطة قصصية ومسرحية قصيرة.\nتطبيق الوحدة على صف من 28 طالباً وقياس النتائج باختبار قبلي وبعدي.\nإعداد دليل للمعلم وأوراق عمل ومعايير تقييم.",
    "detailsEn": "Designed 8 lessons with behavioral objectives and short storytelling and drama activities.\nApplied the unit with a class of 28 students and measured results with pre and post tests.\nPrepared a teacher guide, worksheets and assessment rubrics."
   }
  ],
  "skills": {
   "technical": "تخطيط الدروس، التعلم النشط، التجويد وتلاوة القرآن، شرح الأحكام الشرعية المبسطة، التقويم التربوي، إدارة الصف",
   "tools": "PowerPoint، Canva، Google Classroom، السبورة التفاعلية، Word",
   "soft": "القدوة، الصبر، الإلقاء الواضح، الحكمة في التوجيه، التواصل مع الأهالي",
   "languages": "العربية (اللغة الأم — فصاحة وتجويد)، الإنجليزية (جيد — قراءة المراجع)"
  },
  "skillsEn": {
   "technical": "Lesson planning, active learning, Tajweed and Quran recitation, simplified explanation of rulings, educational assessment, classroom management",
   "tools": "PowerPoint, Canva, Google Classroom, interactive whiteboard, Word",
   "soft": "Role modeling, patience, clear delivery, wisdom in guidance, communicating with parents",
   "languages": "Arabic (native — fluent with Tajweed), English (good — reading references)"
  },
  "certifications": [
   {
    "name": "إجازة في تلاوة القرآن الكريم (مثال)",
    "nameEn": "Quran Recitation Ijazah (example)",
    "issuer": "مركز تحفيظ معتمد (مثال)",
    "issuerEn": "Accredited Quran Center (example)",
    "year": "2024"
   },
   {
    "name": "دورة استراتيجيات التعلم النشط",
    "nameEn": "Active Learning Strategies Course",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2025"
   }
  ],
  "achievementsAr": "أشرف على حلقة تحفيظ أسبوعية لـ 15 طالباً (مثال)\nفاز بالمركز الأول في مسابقة تلاوة على مستوى الفرع (مثال)\nأعد مجموعة بطاقات تعليمية لأحكام التجويد",
  "achievementsEn": "Supervised a weekly memorization circle for 15 students (example)\nFirst place in a branch-level recitation contest (example)\nPrepared a set of flashcards for Tajweed rules",
  "email": "islamic.edu.student@example.com",
  "phone": "0599001962",
  "linkedin": "example.com/linkedin/islamic-edu",
  "github": "example.com/portfolio/islamic-edu",
  "website": "www.example.com/islamic-edu",
  "countryAr": "فلسطين",
  "countryEn": "Palestine"
 },
 "social_studies": {
  "id": "social_studies",
  "collegeAr": "كلية العلوم التربوية",
  "collegeEn": "Faculty of Educational Sciences",
  "majorAr": "تعليم الاجتماعيات",
  "majorEn": "Teaching Social Science",
  "hours": 134,
  "nameAr": "سلمى حاتم خالد دعنا",
  "nameEn": "Salma Hatem Khaled Dana",
  "titleAr": "معلمة اجتماعيات",
  "titleEn": "Social Studies Teacher",
  "cityAr": "الخليل",
  "cityEn": "Hebron",
  "summaryAr": "خريجة تعليم الاجتماعيات من جامعة القدس المفتوحة، بخلفية في التاريخ والجغرافيا والتربية الوطنية وطرق تدريسها.\nأربط الدروس بالخرائط والمصادر والأحداث الواقعية لتنمية التفكير الناقد لدى الطلاب.\nنفذت مشروع تخرج لتصميم مشروع تعلم قائم على التاريخ المحلي للمدينة.\nأبحث عن وظيفة معلمة في مدرسة تهتم بالتعلم النشط وتنمية مهارات البحث والحوار.",
  "summaryEn": "Teaching Social Science graduate from Al-Quds Open University with a background in history, geography, civic education and their teaching methods.\nConnects lessons with maps, sources and real events to develop students critical thinking.\nCompleted a capstone project designing a learning project based on the local history of the city.\nSeeking a teacher role in a school that values active learning and developing research and dialogue skills.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "تعليم الاجتماعيات (134 ساعة معتمدة)",
    "majorEn": "Teaching Social Science (134 credit hours)",
    "year": "2022 – 2026",
    "gpa": "85.4% (ممتاز)",
    "gpaEn": "85.4% (Excellent)",
    "courses": "تاريخ فلسطين، الجغرافيا البشرية، التربية الوطنية والمدنية، طرق تدريس الاجتماعيات، الخرائط ونظم المعلومات الجغرافية، القياس والتقويم",
    "coursesEn": "History of Palestine, Human Geography, Civic Education, Social Studies Teaching Methods, Maps & GIS, Assessment"
   }
  ],
  "experience": [
   {
    "company": "مدرسة الإبداع الأساسية (وهمية)",
    "companyEn": "Al-Ibdaa Basic School (fictional)",
    "role": "معلمة متدربة اجتماعيات",
    "roleEn": "Social Studies Student Teacher",
    "city": "الخليل، فلسطين",
    "cityEn": "Hebron, Palestine",
    "date": "02/2025 – 05/2025",
    "details": "تنفيذ 36 حصة للصفين السابع والثامن بأهداف واضحة وأنشطة خرائط ونقاش.\nتصميم أوراق عمل ولوحات خرائط ومخططات زمنية لتبسيط الأحداث التاريخية.\nإجراء تقويم تكويني أسبوعي وتعديل الخطة حسب النتائج.\nتنظيم رحلة تعليمية مصغرة لموقع تاريخي قريب.",
    "detailsEn": "Delivered 36 classes for seventh and eighth grades with clear objectives, map activities and discussions.\nDesigned worksheets, map boards and timelines to simplify historical events.\nConducted weekly formative assessment and adjusted the plan based on results.\nOrganized a mini educational visit to a nearby historical site."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: مشروع تعلم قائم على التاريخ المحلي للمدينة",
    "nameEn": "Graduation Project: Local History Project-Based Learning Unit",
    "role": "مصممة المشروع ومنفذته",
    "roleEn": "Project Designer & Facilitator",
    "tech": "Project-Based Learning, Maps, Rubrics, Interviews",
    "details": "تصميم مشروع يجمع فيه الطلاب مصادر ومقابلات عن معالم المدينة ويعدون عرضاً.\nتطبيق المشروع على 24 طالباً وتقييمه بمعايير أداء واضحة.\nإعداد دليل للمعلم وعرض ختامي أمام أولياء الأمور.",
    "detailsEn": "Designed a project where students collect sources and interviews about city landmarks and prepare a presentation.\nApplied the project with 24 students and assessed it with clear performance rubrics.\nPrepared a teacher guide and a final presentation for parents."
   }
  ],
  "skills": {
   "technical": "تخطيط الدروس، التعلم القائم على المشاريع، قراءة الخرائط، تحليل المصادر التاريخية، التقويم التربوي، إدارة الصف",
   "tools": "Google Earth، PowerPoint، Canva، Google Classroom، Word",
   "soft": "التفكير الناقد، الإلقاء، تنظيم الوقت، الحوار، التعاون",
   "languages": "العربية (اللغة الأم)، الإنجليزية (جيد — قراءة المصادر)"
  },
  "skillsEn": {
   "technical": "Lesson planning, project-based learning, map reading, historical source analysis, educational assessment, classroom management",
   "tools": "Google Earth, PowerPoint, Canva, Google Classroom, Word",
   "soft": "Critical thinking, public speaking, time management, dialogue, collaboration",
   "languages": "Arabic (native), English (good — reading sources)"
  },
  "certifications": [
   {
    "name": "دورة استراتيجيات التدريس الحديثة",
    "nameEn": "Modern Teaching Strategies Course",
    "issuer": "مديرية التربية (مثال)",
    "issuerEn": "Directorate of Education (example)",
    "year": "2025"
   },
   {
    "name": "دورة نظم المعلومات الجغرافية للمعلمين",
    "nameEn": "GIS for Teachers Course",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "نظمت معرضاً مدرسياً عن تراث المدينة شارك فيه 60 طالباً (مثال)\nأعدت أطلساً مصوراً مبسطاً للصف الثامن\nمتطوعة في مبادرة دعم الطلاب المتأخرين دراسياً",
  "achievementsEn": "Organized a school exhibition on city heritage with 60 students (example)\nPrepared a simple illustrated atlas for eighth grade\nVolunteer in a support initiative for students falling behind",
  "email": "social.studies.student@example.com",
  "phone": "0599001999",
  "linkedin": "example.com/linkedin/social-studies",
  "github": "example.com/portfolio/social-studies",
  "website": "www.example.com/social-studies",
  "countryAr": "فلسطين",
  "countryEn": "Palestine"
 },
 "special_edu": {
  "id": "special_edu",
  "collegeAr": "كلية العلوم التربوية",
  "collegeEn": "Faculty of Educational Sciences",
  "majorAr": "التربية الخاصة",
  "majorEn": "Special Education",
  "hours": 134,
  "nameAr": "إسراء ماهر أحمد الشلالدة",
  "nameEn": "Isra Maher Ahmad Al-Shalaldeh",
  "titleAr": "معلمة تربية خاصة وغرفة مصادر",
  "titleEn": "Special Education & Resource Room Teacher",
  "cityAr": "الخليل",
  "cityEn": "Hebron",
  "summaryAr": "خريجة التربية الخاصة من جامعة القدس المفتوحة، بخبرة تطبيقية في تقييم احتياجات الطلاب ذوي الإعاقة وصعوبات التعلم وإعداد الخطط التربوية الفردية.\nأستخدم استراتيجيات تعليمية متنوعة وأدوات مساندة وأتعاون مع الأسرة والمعلمين لدعم الدمج.\nنفذت مشروع تخرج لبرنامج تدخل لتحسين مهارات القراءة لدى طلاب لديهم صعوبات تعلم.\nأبحث عن عمل في مدرسة أو مركز تأهيل أقدم فيه دعماً فردياً محترماً يراعي كرامة الطالب وقدراته.",
  "summaryEn": "Special Education graduate from Al-Quds Open University with applied experience assessing needs of students with disabilities and learning difficulties and preparing individualized education plans.\nUses varied teaching strategies and assistive tools and collaborates with families and teachers to support inclusion.\nCompleted a capstone project on an intervention program to improve reading skills for students with learning difficulties.\nSeeking a role in a school or rehabilitation center providing respectful, individual support that honors student dignity and abilities.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "التربية الخاصة (134 ساعة معتمدة)",
    "majorEn": "Special Education (134 credit hours)",
    "year": "2022 – 2026",
    "gpa": "89.2% (ممتاز)",
    "gpaEn": "89.2% (Excellent)",
    "courses": "صعوبات التعلم، الإعاقة العقلية والتوحد، التقييم والتشخيص، الخطة التربوية الفردية IEP، تعديل السلوك، الدمج التربوي",
    "coursesEn": "Learning Difficulties, Intellectual Disability & Autism, Assessment & Diagnosis, Individualized Education Plan (IEP), Behavior Modification, Inclusive Education"
   }
  ],
  "experience": [
   {
    "company": "مركز التأهيل والتعليم الخاص (وهمي)",
    "companyEn": "Special Education & Rehabilitation Center (fictional)",
    "role": "متدربة تربية خاصة",
    "roleEn": "Special Education Intern",
    "city": "الخليل، فلسطين",
    "cityEn": "Hebron, Palestine",
    "date": "02/2025 – 05/2025",
    "details": "العمل مع 6 طلاب في جلسات فردية وجماعية على مهارات القراءة والحساب والتواصل.\nالمشاركة في إعداد خطط تربوية فردية بأهداف قصيرة المدى وقابلة للقياس.\nتوثيق تقدم الطلاب أسبوعياً بقوائم ملاحظة ومشاركة الملخص مع الأسرة.\nإعداد وسائل تعليمية حسية وبصرية مناسبة لاحتياجات كل طالب.",
    "detailsEn": "Worked with 6 students in individual and group sessions on reading, math and communication skills.\nHelped prepare individualized education plans with short-term, measurable goals.\nDocumented student progress weekly with observation checklists and shared summaries with families.\nPrepared sensory and visual learning aids matching each student needs."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: برنامج تدخل لتحسين مهارات القراءة لدى طلاب صعوبات التعلم",
    "nameEn": "Graduation Project: Reading Intervention Program for Students with Learning Difficulties",
    "role": "مصممة البرنامج ومنفذته",
    "roleEn": "Program Designer & Facilitator",
    "tech": "IEP, Reading Assessments, Behavior Charts, Multisensory Methods",
    "details": "تقييم مهارات القراءة لدى 8 طلاب قبل البرنامج وتحديد نقاط القوة والضعف.\nتنفيذ 16 جلسة بأساليب متعددة الحواس وألعاب تعليمية.\nقياس التحسن بعد البرنامج وإعداد تقرير للأسرة والمعلمين.",
    "detailsEn": "Assessed reading skills of 8 students before the program and identified strengths and needs.\nDelivered 16 sessions using multisensory methods and learning games.\nMeasured improvement after the program and prepared a report for families and teachers."
   }
  ],
  "skills": {
   "technical": "إعداد الخطط التربوية الفردية، التقييم التربوي، استراتيجيات صعوبات التعلم، تعديل السلوك، التعليم متعدد الحواس، الدمج",
   "tools": "أدوات الملاحظة، Word، Canva للوسائل التعليمية، تطبيقات تعليمية مساندة",
   "soft": "الصبر، التعاطف، التواصل مع الأسر، التنظيم، العمل الجماعي",
   "languages": "العربية (اللغة الأم)، الإنجليزية (جيد — قراءة المراجع المتخصصة)، أساسيات لغة الإشارة"
  },
  "skillsEn": {
   "technical": "IEP development, educational assessment, learning difficulty strategies, behavior modification, multisensory teaching, inclusion",
   "tools": "Observation tools, Word, Canva for learning aids, assistive learning apps",
   "soft": "Patience, empathy, family communication, organization, teamwork",
   "languages": "Arabic (native), English (good — reading specialized references), basic sign language"
  },
  "certifications": [
   {
    "name": "دورة أساسيات لغة الإشارة",
    "nameEn": "Sign Language Fundamentals Course",
    "issuer": "جمعية الصم (مثال)",
    "issuerEn": "Association for the Deaf (example)",
    "year": "2025"
   },
   {
    "name": "دورة التدخل المبكر لذوي التوحد",
    "nameEn": "Early Intervention for Autism Course",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "نظمت يوماً توعوياً حول الدمج لطلبة مدرسة محلية (مثال)\nأعدت حقيبة وسائل تعليمية حسية استخدمها المركز\nمتطوعة في أنشطة صيفية لأطفال ذوي اضطراب التوحد",
  "achievementsEn": "Organized an inclusion awareness day for a local school (example)\nPrepared a sensory learning aids kit used by the center\nVolunteer in summer activities for children with autism",
  "email": "special.edu.student@example.com",
  "phone": "0599002036",
  "linkedin": "example.com/linkedin/special-edu",
  "github": "example.com/portfolio/special-edu",
  "website": "www.example.com/special-edu",
  "countryAr": "فلسطين",
  "countryEn": "Palestine"
 },
 "sharia_judiciary": {
  "id": "sharia_judiciary",
  "collegeAr": "كلية العلوم التربوية",
  "collegeEn": "Faculty of Educational Sciences",
  "majorAr": "القضاء والسياسة الشرعية",
  "majorEn": "Sharia Judiciary and Politics",
  "hours": 135,
  "nameAr": "أحمد فؤاد حسين الجعبري",
  "nameEn": "Ahmad Fouad Hussein Al-Jabari",
  "titleAr": "باحث شرعي وكاتب محكمة",
  "titleEn": "Sharia Researcher & Court Clerk",
  "cityAr": "الخليل",
  "cityEn": "Hebron",
  "summaryAr": "خريج القضاء والسياسة الشرعية من جامعة القدس المفتوحة، بخلفية في الفقه وأصوله والقضاء وأحكام الأسرة والإجراءات القضائية.\nأجيد صياغة المذكرات والتقارير الشرعية وتوثيق الوقائع والبحث في المصادر الفقهية والقانونية.\nنفذت مشروع تخرج عن إجراءات التقاضي في قضايا الأسرة ودور الصلح.\nأبحث عن عمل في محكمة أو مكتب قانوني أو مؤسسة إرشاد أسري أتحلى فيه بالنزاهة والدقة والسرية.",
  "summaryEn": "Sharia Judiciary and Politics graduate from Al-Quds Open University with a background in jurisprudence and its principles, judiciary, family law and judicial procedures.\nSkilled in drafting memoranda and Sharia reports, documenting facts and researching jurisprudential and legal sources.\nCompleted a capstone project on litigation procedures in family cases and the role of reconciliation.\nSeeking a role in a court, legal office or family counseling institution with integrity, accuracy and confidentiality.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "القضاء والسياسة الشرعية (135 ساعة معتمدة)",
    "majorEn": "Sharia Judiciary and Politics (135 credit hours)",
    "year": "2022 – 2026",
    "gpa": "86.5% (ممتاز)",
    "gpaEn": "86.5% (Excellent)",
    "courses": "أصول الفقه، فقه الأحوال الشخصية، القضاء والإثبات، الإجراءات القضائية، السياسة الشرعية، المواريث",
    "coursesEn": "Principles of Jurisprudence, Personal Status Jurisprudence, Judiciary & Evidence, Judicial Procedures, Sharia Politics, Inheritance"
   }
  ],
  "experience": [
   {
    "company": "محكمة شرعية (وهمية)",
    "companyEn": "Sharia Court (fictional)",
    "role": "متدرب كتابة وإجراءات قضائية",
    "roleEn": "Judicial Procedures & Clerk Intern",
    "city": "الخليل، فلسطين",
    "cityEn": "Hebron, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "المساعدة في ترتيب ملفات القضايا وفهرستها وفق التسلسل الإجرائي.\nكتابة محاضر الجلسات بإشراف الكاتب الأول وتدقيق البيانات قبل الاعتماد.\nإعداد مسودات مذكرات مختصرة بعد مراجعة النصوص الفقهية والتنظيمية.\nاستقبال المراجعين وتوجيههم للإجراءات الصحيحة مع الحفاظ على السرية.",
    "detailsEn": "Helped organize and index case files according to procedural sequence.\nWrote hearing minutes under the senior clerk and verified details before approval.\nPrepared short memorandum drafts after reviewing jurisprudential and regulatory texts.\nReceived visitors and directed them to correct procedures while keeping confidentiality."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: إجراءات التقاضي في قضايا الأسرة ودور الصلح",
    "nameEn": "Graduation Project: Litigation Procedures in Family Cases and the Role of Reconciliation",
    "role": "باحث رئيسي",
    "roleEn": "Lead Researcher",
    "tech": "Legal Research, Case Analysis, Document Drafting",
    "details": "تحليل المصادر الفقهية والنصوص التنظيمية المتعلقة بقضايا الأسرة.\nدراسة 15 حالة (بعد إخفاء الهويات) لتحديد أثر الصلح على سرعة إنجاز القضايا.\nكتابة بحث من 60 صفحة بتوصيات لتحسين الإجراءات وتبسيط التبليغات.",
    "detailsEn": "Analyzed jurisprudential sources and regulatory texts related to family cases.\nStudied 15 cases (identities anonymized) to determine the effect of reconciliation on case completion speed.\nWrote a 60-page research paper with recommendations to improve procedures and simplify notifications."
   }
  ],
  "skills": {
   "technical": "البحث الفقهي والقانوني، صياغة المذكرات، تحليل القضايا، الإجراءات القضائية، التوثيق، أحكام الأسرة والمواريث",
   "tools": "Word، Excel، قواعد بيانات التشريعات، البحث الإلكتروني، PowerPoint",
   "soft": "النزاهة، السرية، الدقة، الإنصات، الإلقاء الواضح",
   "languages": "العربية (اللغة الأم — فصاحة وصياغة قانونية)، الإنجليزية (جيد — قراءة النصوص)"
  },
  "skillsEn": {
   "technical": "Jurisprudential and legal research, memo drafting, case analysis, judicial procedures, documentation, family and inheritance rulings",
   "tools": "Word, Excel, legislation databases, online research, PowerPoint",
   "soft": "Integrity, confidentiality, accuracy, listening, clear delivery",
   "languages": "Arabic (native — fluent with legal drafting), English (good — reading texts)"
  },
  "certifications": [
   {
    "name": "دورة الصياغة القانونية",
    "nameEn": "Legal Drafting Course",
    "issuer": "معهد حقوقي (مثال)",
    "issuerEn": "Legal Institute (example)",
    "year": "2025"
   },
   {
    "name": "دورة الصلح والوساطة الأسرية",
    "nameEn": "Family Mediation & Reconciliation Course",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "فاز بمسابقة المناظرات الشرعية على مستوى الفرع (مثال)\nقدم ورشة عن الوصية والمواريث لطلبة الفرع (مثال)\nعضو في لجنة التوعية القانونية الطلابية",
  "achievementsEn": "Won the branch Sharia debate competition (example)\nDelivered a workshop on wills and inheritance for branch students (example)\nMember of the student legal awareness committee",
  "email": "sharia.judiciary.student@example.com",
  "phone": "0599002073",
  "linkedin": "example.com/linkedin/sharia-judiciary",
  "github": "example.com/portfolio/sharia-judiciary",
  "website": "www.example.com/sharia-judiciary",
  "countryAr": "فلسطين",
  "countryEn": "Palestine"
 },
 "counseling": {
  "id": "counseling",
  "collegeAr": "كلية العلوم التربوية",
  "collegeEn": "Faculty of Educational Sciences",
  "majorAr": "الإرشاد والصحة النفسية",
  "majorEn": "Counseling and Mental Health",
  "hours": 135,
  "nameAr": "لينا أسامة عبد الله القواسمي",
  "nameEn": "Lina Osama Abdullah Al-Qawasmi",
  "titleAr": "مرشدة نفسية وتربوية",
  "titleEn": "Psychological & School Counselor",
  "cityAr": "الخليل",
  "cityEn": "Hebron",
  "summaryAr": "خريجة الإرشاد والصحة النفسية من جامعة القدس المفتوحة، بخبرة تطبيقية في الاستماع والإرشاد الفردي والجماعي وتقديم الدعم النفسي الأولي.\nأجيد استخدام أدوات الملاحظة والمقاييس النفسية البسيطة وإعداد خطط إرشادية وتوثيق الجلسات مع الالتزام بأخلاقيات المهنة.\nنفذت مشروع تخرج لبرنامج إرشاد جماعي لخفض قلق الامتحانات لدى طلبة الثانوية.\nأبحث عن عمل في مدرسة أو مركز دعم نفسي أو مؤسسة مجتمعية أقدم فيه خدمة آمنة وسرية ومحترمة.",
  "summaryEn": "Counseling and Mental Health graduate from Al-Quds Open University with applied experience in listening, individual and group counseling and providing initial psychosocial support.\nSkilled in observation tools, simple psychological scales, preparing counseling plans and documenting sessions in line with professional ethics.\nCompleted a capstone project on a group counseling program to reduce exam anxiety among high school students.\nSeeking a role in a school, psychosocial support center or community organization providing safe, confidential and respectful service.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "الإرشاد والصحة النفسية (135 ساعة معتمدة)",
    "majorEn": "Counseling and Mental Health (135 credit hours)",
    "year": "2022 – 2026",
    "gpa": "88.7% (ممتاز)",
    "gpaEn": "88.7% (Excellent)",
    "courses": "نظريات الإرشاد، علم النفس النمو، الصحة النفسية، الإرشاد المدرسي، القياس النفسي، أخلاقيات الإرشاد",
    "coursesEn": "Counseling Theories, Developmental Psychology, Mental Health, School Counseling, Psychological Measurement, Counseling Ethics"
   }
  ],
  "experience": [
   {
    "company": "مدرسة الأقصى الثانوية للبنات (وهمية)",
    "companyEn": "Al-Aqsa Girls Secondary School (fictional)",
    "role": "متدربة إرشاد مدرسي",
    "roleEn": "School Counseling Intern",
    "city": "الخليل، فلسطين",
    "cityEn": "Hebron, Palestine",
    "date": "02/2025 – 05/2025",
    "details": "المشاركة في جلسات إرشاد فردية وجماعية مع الطالبات تحت إشراف المرشدة الأولى.\nتطبيق استبانة مبسطة لتحديد الاحتياجات النفسية والدراسية لـ 60 طالبة.\nتنفيذ 5 أنشطة إرشادية عن إدارة الوقت والتوتر ومهارات التواصل.\nتوثيق الحالات ضمن الملفات السرية وإحالة الحالات التي تحتاج تدخلاً متخصصاً.",
    "detailsEn": "Took part in individual and group counseling sessions with students under the senior counselor.\nApplied a simple questionnaire to identify psychological and study needs of 60 students.\nDelivered 5 counseling activities on time management, stress and communication skills.\nDocumented cases in confidential files and referred cases needing specialized intervention."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: برنامج إرشاد جماعي لخفض قلق الامتحانات",
    "nameEn": "Graduation Project: Group Counseling Program to Reduce Exam Anxiety",
    "role": "مصممة البرنامج ومنفذته",
    "roleEn": "Program Designer & Facilitator",
    "tech": "Counseling Techniques, Anxiety Scale, SPSS, Pre/Post Assessment",
    "details": "تصميم برنامج من 8 جلسات يشمل الاسترخاء وإعادة البناء المعرفي وإدارة الوقت.\nتطبيق البرنامج على مجموعة من 12 طالبة وقياس مستوى القلق قبله وبعده.\nتحليل النتائج وإعداد تقرير يوضح الانخفاض في مستوى القلق وتوصيات للمدرسة.",
    "detailsEn": "Designed an 8-session program covering relaxation, cognitive restructuring and time management.\nApplied the program with a group of 12 students and measured anxiety level before and after.\nAnalyzed results and prepared a report showing the decrease in anxiety level and recommendations for the school."
   }
  ],
  "skills": {
   "technical": "الإرشاد الفردي والجماعي، الدعم النفسي الأولي، مهارات الاستماع، المقاييس النفسية الأساسية، إعداد الخطط الإرشادية، الإحالة",
   "tools": "SPSS، Word، Excel، نماذج الملاحظة، أدوات الأنشطة الجماعية",
   "soft": "التعاطف، السرية، الإنصات، الصبر، التواصل",
   "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً — قراءة المراجع النفسية)"
  },
  "skillsEn": {
   "technical": "Individual and group counseling, psychological first aid, listening skills, basic psychological scales, counseling plan preparation, referral",
   "tools": "SPSS, Word, Excel, observation forms, group activity tools",
   "soft": "Empathy, confidentiality, listening, patience, communication",
   "languages": "Arabic (native), English (very good — reading psychology references)"
  },
  "certifications": [
   {
    "name": "دورة الإسعاف النفسي الأولي",
    "nameEn": "Psychological First Aid Course",
    "issuer": "مؤسسة صحة نفسية (مثال)",
    "issuerEn": "Mental Health Organization (example)",
    "year": "2025"
   },
   {
    "name": "دورة مهارات الإرشاد الجماعي",
    "nameEn": "Group Counseling Skills Course",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "نظمت أسبوع التوعية بالصحة النفسية في الفرع (مثال)\nأعدت دليلاً مبسطاً لإدارة قلق الامتحانات للطلبة\nمتطوعة في خط دعم نفسي طلابي بإشراف متخصص (مثال)",
  "achievementsEn": "Organized the mental health awareness week at the branch (example)\nPrepared a simple guide to managing exam anxiety for students\nVolunteer in a student psychosocial support line under specialist supervision (example)",
  "email": "counseling.student@example.com",
  "phone": "0599002110",
  "linkedin": "example.com/linkedin/counseling",
  "github": "example.com/portfolio/counseling",
  "website": "www.example.com/counseling",
  "countryAr": "فلسطين",
  "countryEn": "Palestine"
 },
 "pr_ads": {
  "id": "pr_ads",
  "collegeAr": "كلية الإعلام",
  "collegeEn": "Faculty of Media",
  "majorAr": "العلاقات العامة والإعلان",
  "majorEn": "Public Relations & Advertising",
  "hours": 133,
  "nameAr": "جود عماد فخري أبو رميلة",
  "nameEn": "Joud Emad Fakhri Abu Rmeileh",
  "titleAr": "أخصائية علاقات عامة وإعلان",
  "titleEn": "Public Relations & Advertising Specialist",
  "cityAr": "الخليل",
  "cityEn": "Hebron",
  "summaryAr": "خريجة العلاقات العامة والإعلان من جامعة القدس المفتوحة، بخبرة في كتابة البيانات الصحفية وتنظيم الفعاليات وإعداد الحملات الإعلانية.\nأجيد صياغة الرسائل الاتصالية وإدارة علاقات الجمهور ورصد التغطية الإعلامية وتحليل صورة المؤسسة.\nنفذت مشروع تخرج لحملة علاقات عامة وإعلان لمبادرة مجتمعية مع قياس الأثر.\nأبحث عن عمل في مؤسسة أو وكالة أطور فيه الصورة الذهنية وأبني علاقات مهنية مع الإعلام والجمهور.",
  "summaryEn": "Public Relations & Advertising graduate from Al-Quds Open University with experience in writing press releases, organizing events and preparing advertising campaigns.\nSkilled in drafting communication messages, managing public relations, monitoring media coverage and analyzing organizational image.\nCompleted a capstone project on a public relations and advertising campaign for a community initiative with impact measurement.\nSeeking a role in an organization or agency developing brand image and building professional relationships with media and audiences.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "العلاقات العامة والإعلان (133 ساعة معتمدة)",
    "majorEn": "Public Relations & Advertising (133 credit hours)",
    "year": "2022 – 2026",
    "gpa": "86.3% (ممتاز)",
    "gpaEn": "86.3% (Excellent)",
    "courses": "مبادئ العلاقات العامة، الإعلان، كتابة الخبر والبيان الصحفي، إدارة الأزمات، تنظيم الفعاليات، بحوث الجمهور",
    "coursesEn": "Principles of PR, Advertising, News & Press Release Writing, Crisis Management, Event Management, Audience Research"
   }
  ],
  "experience": [
   {
    "company": "شركة اتصال وفعاليات (وهمية)",
    "companyEn": "Communication & Events Company (fictional)",
    "role": "متدربة علاقات عامة",
    "roleEn": "Public Relations Intern",
    "city": "الخليل، فلسطين",
    "cityEn": "Hebron, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "كتابة 12 بياناً صحفياً وخبراً للعملاء ومتابعة نشرها في وسائل الإعلام المحلية.\nالمساعدة في تنظيم 3 فعاليات وإدارة قوائم الدعوات وتسجيل الحضور.\nرصد التغطية الإعلامية يومياً وإعداد ملخص أسبوعي.\nالمشاركة في إعداد تصاميم ونصوص إعلانية لحملة على مواقع التواصل.",
    "detailsEn": "Wrote 12 press releases and news items for clients and followed their publication in local media.\nHelped organize 3 events, managing invitation lists and attendance registration.\nMonitored media coverage daily and prepared a weekly summary.\nHelped prepare ad designs and copy for a social media campaign."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: حملة علاقات عامة وإعلان لمبادرة مجتمعية",
    "nameEn": "Graduation Project: PR & Advertising Campaign for a Community Initiative",
    "role": "مديرة الحملة",
    "roleEn": "Campaign Manager",
    "tech": "Press Releases, Canva, Social Media, Surveys, Media Monitoring",
    "details": "تحديد الجمهور المستهدف وصياغة الرسائل الرئيسية وخطة قنوات الاتصال.\nتنفيذ حملة لمدة 3 أسابيع تشمل بياناً صحفياً وفعالية افتتاحية ومحتوى رقمياً.\nقياس الأثر بالاستبانة ومؤشرات التفاعل وإعداد تقرير ختامي.",
    "detailsEn": "Identified the target audience, drafted key messages and a communication channel plan.\nRan a 3-week campaign including a press release, an opening event and digital content.\nMeasured impact with a survey and engagement indicators and prepared a final report."
   }
  ],
  "skills": {
   "technical": "كتابة البيانات الصحفية، تخطيط الحملات، تنظيم الفعاليات، رصد وسائل الإعلام، الاتصال المؤسسي، إدارة الأزمات",
   "tools": "Canva، Meta Business Suite، Excel، PowerPoint، Google Forms",
   "soft": "الإقناع، الإلقاء، بناء العلاقات، الإبداع، العمل تحت الضغط",
   "languages": "العربية (اللغة الأم — صياغة إعلامية)، الإنجليزية (جيد جداً — كتابة وترجمة بيانات)"
  },
  "skillsEn": {
   "technical": "Press release writing, campaign planning, event management, media monitoring, corporate communication, crisis management",
   "tools": "Canva, Meta Business Suite, Excel, PowerPoint, Google Forms",
   "soft": "Persuasion, public speaking, relationship building, creativity, working under pressure",
   "languages": "Arabic (native — media writing), English (very good — writing and translating statements)"
  },
  "certifications": [
   {
    "name": "دورة كتابة البيان الصحفي",
    "nameEn": "Press Release Writing Course",
    "issuer": "مؤسسة إعلامية (مثال)",
    "issuerEn": "Media Institution (example)",
    "year": "2025"
   },
   {
    "name": "دورة تنظيم الفعاليات",
    "nameEn": "Event Management Course",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "قادت فريق تنظيم يوم الإعلام في الفرع بحضور 200 طالب (مثال)\nنشرت 5 تقارير عن أنشطة الفرع في مواقع إخبارية محلية (مثال)\nفازت بجائزة أفضل حملة طلابية (مثال)",
  "achievementsEn": "Led the organizing team of the branch media day with 200 students attending (example)\nPublished 5 reports on branch activities on local news sites (example)\nWon best student campaign award (example)",
  "email": "pr.ads.student@example.com",
  "phone": "0599002147",
  "linkedin": "example.com/linkedin/pr-ads",
  "github": "example.com/portfolio/pr-ads",
  "website": "www.example.com/pr-ads",
  "countryAr": "فلسطين",
  "countryEn": "Palestine"
 },
 "turkish": {
  "id": "turkish",
  "collegeAr": "كلية الآداب",
  "collegeEn": "Faculty of Arts",
  "majorAr": "اللغة التركية وآدابها",
  "majorEn": "Turkish Language & Literature",
  "hours": 132,
  "nameAr": "بشرى طارق أحمد الشريف",
  "nameEn": "Bushra Tareq Ahmad Al-Sharif",
  "titleAr": "مترجمة ومدرسة لغة تركية",
  "titleEn": "Turkish Translator & Language Teacher",
  "cityAr": "الخليل",
  "cityEn": "Hebron",
  "summaryAr": "خريجة اللغة التركية وآدابها من جامعة القدس المفتوحة، بكفاءة في التحدث والكتابة والترجمة بين التركية والعربية.\nأدرّس مستويات اللغة الأساسية وأترجم الوثائق والمراسلات العامة وأفهم الثقافة والأدب التركي.\nنفذت مشروع تخرج لترجمة مختارات قصصية قصيرة مع دراسة تحليلية لتحديات الترجمة.\nأبحث عن عمل في الترجمة أو التدريس أو السياحة أو شركة تتعامل مع السوق التركي بدقة لغوية وحس ثقافي.",
  "summaryEn": "Turkish Language & Literature graduate from Al-Quds Open University proficient in speaking, writing and translating between Turkish and Arabic.\nTeaches basic language levels, translates general documents and correspondence and understands Turkish culture and literature.\nCompleted a capstone project translating selected short stories with an analytical study of translation challenges.\nSeeking a translation, teaching, tourism or company role dealing with the Turkish market with linguistic accuracy and cultural sensitivity.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "اللغة التركية وآدابها (132 ساعة معتمدة)",
    "majorEn": "Turkish Language & Literature (132 credit hours)",
    "year": "2022 – 2026",
    "gpa": "87.8% (ممتاز)",
    "gpaEn": "87.8% (Excellent)",
    "courses": "قواعد اللغة التركية، المحادثة والكتابة، الأدب التركي، الترجمة التركية العربية، علم اللغة، الثقافة التركية",
    "coursesEn": "Turkish Grammar, Conversation & Writing, Turkish Literature, Turkish-Arabic Translation, Linguistics, Turkish Culture"
   }
  ],
  "experience": [
   {
    "company": "مركز لغات الشرق (وهمي)",
    "companyEn": "Al-Sharq Language Center (fictional)",
    "role": "متدربة تدريس لغة تركية وترجمة",
    "roleEn": "Turkish Teaching & Translation Intern",
    "city": "الخليل، فلسطين",
    "cityEn": "Hebron, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "مساعدة في تدريس مستوى المبتدئين لمجموعة من 15 متعلماً وتحضير تمارين محادثة.\nترجمة 20 صفحة من نصوص ومراسلات عامة من التركية إلى العربية وبالعكس.\nمراجعة النصوص المترجمة وتصحيح المصطلحات وفق قاموس موحد.\nمرافقة وفد صغير كمترجمة في لقاء تعريفي (مثال).",
    "detailsEn": "Helped teach a beginner level to a group of 15 learners and prepared conversation exercises.\nTranslated 20 pages of general texts and correspondence from Turkish to Arabic and vice versa.\nReviewed translated texts and corrected terminology according to a unified glossary.\nAccompanied a small delegation as an interpreter at an introductory meeting (example)."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: ترجمة مختارات قصصية تركية مع دراسة تحليلية",
    "nameEn": "Graduation Project: Translation of Turkish Short Stories with an Analytical Study",
    "role": "مترجمة وباحثة",
    "roleEn": "Translator & Researcher",
    "tech": "Translation, CAT Tools, Terminology Glossaries, Literary Analysis",
    "details": "ترجمة 6 قصص قصيرة من التركية إلى العربية مع الحفاظ على الأسلوب والبيئة الثقافية.\nتوثيق 40 حالة صعبة في الترجمة (تعابير ثقافية وأمثال) وتحليل الحلول.\nكتابة دراسة تحليلية وعرضها أمام لجنة المناقشة.",
    "detailsEn": "Translated 6 short stories from Turkish to Arabic while preserving style and cultural setting.\nDocumented 40 difficult translation cases (cultural expressions and proverbs) and analyzed solutions.\nWrote an analytical study and presented it before the examination committee."
   }
  ],
  "skills": {
   "technical": "الترجمة التركية العربية، التدريس اللغوي، الكتابة الأكاديمية، المحادثة، المراجعة اللغوية، الأدب التركي",
   "tools": "Microsoft Word، أدوات الترجمة بمساعدة الحاسوب (CAT)، قواميس إلكترونية، Canva، Google Meet",
   "soft": "الحس الثقافي، الدقة اللغوية، التواصل، الصبر في التدريس، إدارة الوقت",
   "languages": "العربية (اللغة الأم)، التركية (متقدم — B2/C1)، الإنجليزية (جيد جداً)"
  },
  "skillsEn": {
   "technical": "Turkish-Arabic translation, language teaching, academic writing, conversation, proofreading, Turkish literature",
   "tools": "Microsoft Word, computer-assisted translation (CAT) tools, electronic dictionaries, Canva, Google Meet",
   "soft": "Cultural sensitivity, linguistic accuracy, communication, teaching patience, time management",
   "languages": "Arabic (native), Turkish (advanced — B2/C1), English (very good)"
  },
  "certifications": [
   {
    "name": "شهادة اللغة التركية للأجانب (مستوى B2) — مثال",
    "nameEn": "Turkish for Foreigners Certificate (B2) — example",
    "issuer": "مركز لغات معتمد (مثال)",
    "issuerEn": "Accredited Language Center (example)",
    "year": "2025"
   },
   {
    "name": "دورة الترجمة التحريرية",
    "nameEn": "Written Translation Course",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "فازت بالمركز الأول في مسابقة الإلقاء التركي على مستوى الفرع (مثال)\nأسست نادي المحادثة التركية للطلبة (مثال)\nنشرت ترجمة مقالة ثقافية في مجلة الجامعة",
  "achievementsEn": "Won first place in the branch Turkish recitation competition (example)\nFounded the Turkish conversation club for students (example)\nPublished a translated cultural article in the university magazine",
  "email": "turkish.student@example.com",
  "phone": "0599002184",
  "linkedin": "example.com/linkedin/turkish",
  "github": "example.com/portfolio/turkish",
  "website": "www.example.com/turkish",
  "countryAr": "فلسطين",
  "countryEn": "Palestine"
 },
 "arabic_lang": {
  "id": "arabic_lang",
  "collegeAr": "كلية الآداب",
  "collegeEn": "Faculty of Arts",
  "majorAr": "اللغة العربية وآدابها",
  "majorEn": "Arabic Language & Literature",
  "hours": 132,
  "nameAr": "ياسمين مروان سليم الحمامدة",
  "nameEn": "Yasmin Marwan Salim Al-Hamamdeh",
  "titleAr": "معلمة لغة عربية ومحررة لغوية",
  "titleEn": "Arabic Teacher & Language Editor",
  "cityAr": "الخليل",
  "cityEn": "Hebron",
  "summaryAr": "خريجة اللغة العربية وآدابها من جامعة القدس المفتوحة، بخبرة في تدريس النحو والبلاغة والأدب والتحرير اللغوي.\nأحرر النصوص وأدققها لغوياً وأكتب محتوى سليماً وواضحاً للمؤسسات والمنصات التعليمية.\nنفذت مشروع تخرج لدراسة تحليلية في الصورة الفنية في شعر المقاومة الفلسطيني الحديث.\nأبحث عن عمل في التدريس أو التحرير أو صناعة المحتوى أقدم فيه لغة دقيقة وأسلوباً مؤثراً.",
  "summaryEn": "Arabic Language & Literature graduate from Al-Quds Open University with experience teaching grammar, rhetoric and literature and in language editing.\nEdits and proofreads texts and writes clear, correct content for institutions and educational platforms.\nCompleted a capstone project analyzing artistic imagery in modern Palestinian resistance poetry.\nSeeking a teaching, editing or content role providing precise language and an engaging style.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "اللغة العربية وآدابها (132 ساعة معتمدة)",
    "majorEn": "Arabic Language & Literature (132 credit hours)",
    "year": "2022 – 2026",
    "gpa": "88.9% (ممتاز)",
    "gpaEn": "88.9% (Excellent)",
    "courses": "النحو والصرف، البلاغة، الأدب الحديث، النقد الأدبي، علم اللغة، مهارات الكتابة والتحرير",
    "coursesEn": "Grammar & Morphology, Rhetoric, Modern Literature, Literary Criticism, Linguistics, Writing & Editing Skills"
   }
  ],
  "experience": [
   {
    "company": "مدرسة المنار الثانوية (وهمية)",
    "companyEn": "Al-Manar Secondary School (fictional)",
    "role": "معلمة متدربة لغة عربية",
    "roleEn": "Arabic Student Teacher",
    "city": "الخليل، فلسطين",
    "cityEn": "Hebron, Palestine",
    "date": "02/2025 – 05/2025",
    "details": "تنفيذ 38 حصة في النحو والتعبير والأدب لطلبة الصفين التاسع والعاشر.\nإعداد خطط دروس وأوراق عمل وأنشطة كتابة إبداعية.\nتصحيح 120 موضوع تعبير بتغذية راجعة فردية.\nالإشراف على مجلة الحائط المدرسية ونشر 15 نصاً طلابياً.",
    "detailsEn": "Delivered 38 classes in grammar, composition and literature for ninth and tenth grades.\nPrepared lesson plans, worksheets and creative writing activities.\nMarked 120 composition assignments with individual feedback.\nSupervised the school wall magazine and published 15 student texts."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: الصورة الفنية في شعر المقاومة الفلسطيني الحديث",
    "nameEn": "Graduation Project: Artistic Imagery in Modern Palestinian Resistance Poetry",
    "role": "باحثة رئيسية",
    "roleEn": "Lead Researcher",
    "tech": "Literary Analysis, Rhetorical Analysis, Academic Writing, Citation",
    "details": "تحليل 30 قصيدة لثلاثة شعراء وتصنيف أنماط الصورة الفنية.\nمقارنة التحولات الأسلوبية بين مرحلتين زمنيتين وتوثيق الأمثلة.\nكتابة بحث محكّم الأسلوب بتوثيق دقيق ومناقشته أمام لجنة.",
    "detailsEn": "Analyzed 30 poems by three poets and classified patterns of artistic imagery.\nCompared stylistic shifts between two periods and documented examples.\nWrote a research paper in an academic style with accurate citation and defended it before a committee."
   }
  ],
  "skills": {
   "technical": "تدريس النحو والبلاغة، التحرير والتدقيق اللغوي، التحليل الأدبي، الكتابة الإبداعية، الإلقاء، إعداد المناهج والأنشطة",
   "tools": "Microsoft Word، Google Docs، المعاجم الإلكترونية، Canva، Google Classroom",
   "soft": "الدقة اللغوية، الإبداع، الصبر، الإقناع، التنظيم",
   "languages": "العربية (اللغة الأم — فصاحة تامة)، الإنجليزية (جيد — قراءة النقد الأدبي)"
  },
  "skillsEn": {
   "technical": "Teaching grammar and rhetoric, editing and proofreading, literary analysis, creative writing, public speaking, activity design",
   "tools": "Microsoft Word, Google Docs, electronic dictionaries, Canva, Google Classroom",
   "soft": "Linguistic accuracy, creativity, patience, persuasion, organization",
   "languages": "Arabic (native — full fluency), English (good — reading literary criticism)"
  },
  "certifications": [
   {
    "name": "دورة التحرير اللغوي",
    "nameEn": "Language Editing Course",
    "issuer": "مؤسسة ثقافية (مثال)",
    "issuerEn": "Cultural Institution (example)",
    "year": "2025"
   },
   {
    "name": "دورة الكتابة الإبداعية",
    "nameEn": "Creative Writing Course",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "فازت بالمركز الأول في مسابقة الإلقاء الشعري على مستوى الفرع (مثال)\nأشرفت على نادي القراءة الشهري للطلبة\nنشرت 4 مقالات أدبية في مجلة الجامعة (مثال)",
  "achievementsEn": "Won first place in the branch poetry recitation competition (example)\nSupervised the monthly student reading club\nPublished 4 literary articles in the university magazine (example)",
  "email": "arabic.lang.student@example.com",
  "phone": "0599002221",
  "linkedin": "example.com/linkedin/arabic-lang",
  "github": "example.com/portfolio/arabic-lang",
  "website": "www.example.com/arabic-lang",
  "countryAr": "فلسطين",
  "countryEn": "Palestine"
 },
 "hebrew": {
  "id": "hebrew",
  "collegeAr": "كلية الآداب",
  "collegeEn": "Faculty of Arts",
  "majorAr": "اللغة العبرية وآدابها",
  "majorEn": "Hebrew Language & Literature",
  "hours": 132,
  "nameAr": "مجد وسيم إبراهيم القاضي",
  "nameEn": "Majd Waseem Ibrahim Al-Qadi",
  "titleAr": "مترجم ومحلل إعلام عبري",
  "titleEn": "Translator & Hebrew Media Analyst",
  "cityAr": "الخليل",
  "cityEn": "Hebron",
  "summaryAr": "خريج اللغة العبرية وآدابها من جامعة القدس المفتوحة، بكفاءة في قراءة وكتابة العبرية وترجمة النصوص الإعلامية والعامة إلى العربية.\nأتابع الإعلام العبري وأحلل المصطلحات والسياقات وأعد ملخصات وتقارير دقيقة وموثقة المصدر.\nنفذت مشروع تخرج لدراسة مصطلحات الأخبار السياسية في الصحافة العبرية وترجمتها.\nأبحث عن عمل في الترجمة أو الرصد الإعلامي أو البحث أقدم فيه دقة لغوية وأمانة في نقل المعنى.",
  "summaryEn": "Hebrew Language & Literature graduate from Al-Quds Open University proficient in reading and writing Hebrew and translating media and general texts into Arabic.\nFollows Hebrew media, analyzes terminology and context and prepares accurate, source-referenced summaries and reports.\nCompleted a capstone project studying political news terminology in the Hebrew press and its translation.\nSeeking a translation, media monitoring or research role providing linguistic accuracy and faithful meaning transfer.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "اللغة العبرية وآدابها (132 ساعة معتمدة)",
    "majorEn": "Hebrew Language & Literature (132 credit hours)",
    "year": "2022 – 2026",
    "gpa": "85.7% (ممتاز)",
    "gpaEn": "85.7% (Excellent)",
    "courses": "قواعد اللغة العبرية، القراءة والكتابة، الأدب العبري، الترجمة العبرية العربية، الإعلام العبري، علم اللغة المقارن",
    "coursesEn": "Hebrew Grammar, Reading & Writing, Hebrew Literature, Hebrew-Arabic Translation, Hebrew Media, Comparative Linguistics"
   }
  ],
  "experience": [
   {
    "company": "مركز رصد وترجمة إعلامي (وهمي)",
    "companyEn": "Media Monitoring & Translation Center (fictional)",
    "role": "متدرب ترجمة ورصد إعلامي",
    "roleEn": "Translation & Media Monitoring Intern",
    "city": "الخليل، فلسطين",
    "cityEn": "Hebron, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "ترجمة 40 مقالاً وخبراً من العبرية إلى العربية مع توثيق المصدر والتاريخ.\nإعداد ملخصات يومية موجزة للأخبار المهمة وفق قالب محدد.\nبناء قاموس مصطلحات داخلي من 150 مصطلحاً سياسياً وإعلامياً.\nمراجعة ترجمات الزملاء وتصحيح الفروق في المعنى.",
    "detailsEn": "Translated 40 articles and news items from Hebrew to Arabic with source and date documentation.\nPrepared short daily summaries of key news using a set template.\nBuilt an internal glossary of 150 political and media terms.\nReviewed colleagues' translations and corrected differences in meaning."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: مصطلحات الأخبار السياسية في الصحافة العبرية وترجمتها",
    "nameEn": "Graduation Project: Political News Terminology in the Hebrew Press and Its Translation",
    "role": "باحث رئيسي ومترجم",
    "roleEn": "Lead Researcher & Translator",
    "tech": "Corpus Analysis, Glossaries, Translation Analysis, Academic Writing",
    "details": "جمع عينة من 200 خبر سياسي وتصنيف المصطلحات المتكررة.\nمقارنة خيارات الترجمة العربية وتحديد أدقها ومشكلات الالتباس.\nإعداد معجم مصغر وتقرير بالنتائج والتوصيات للمترجمين.",
    "detailsEn": "Collected a sample of 200 political news items and classified recurring terms.\nCompared Arabic translation options and identified the most accurate option and the sources of ambiguity.\nPrepared a mini glossary and a report of results and recommendations for translators."
   }
  ],
  "skills": {
   "technical": "الترجمة العبرية العربية، الرصد الإعلامي، التحليل اللغوي، إعداد الملخصات، بناء المعاجم، البحث المصدري",
   "tools": "Microsoft Word، أدوات CAT، قواميس إلكترونية، Excel، أدوات رصد الأخبار",
   "soft": "الأمانة في النقل، الدقة، الصبر، سرعة القراءة، تنظيم الوقت",
   "languages": "العربية (اللغة الأم)، العبرية (متقدم)، الإنجليزية (جيد جداً)"
  },
  "skillsEn": {
   "technical": "Hebrew-Arabic translation, media monitoring, linguistic analysis, summary writing, glossary building, source research",
   "tools": "Microsoft Word, CAT tools, electronic dictionaries, Excel, news monitoring tools",
   "soft": "Faithful transfer, accuracy, patience, reading speed, time management",
   "languages": "Arabic (native), Hebrew (advanced), English (very good)"
  },
  "certifications": [
   {
    "name": "دورة الترجمة الإعلامية",
    "nameEn": "Media Translation Course",
    "issuer": "معهد ترجمة (مثال)",
    "issuerEn": "Translation Institute (example)",
    "year": "2025"
   },
   {
    "name": "دورة المصطلحات السياسية",
    "nameEn": "Political Terminology Course",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "تقدير الامتياز في مقرر الترجمة العبرية العربية (مثال)\nأعد قاموساً مصغراً للمصطلحات الإعلامية لزملاء الدفعة\nشارك في ندوة عن اللغات والإعلام في الجامعة (مثال)",
  "achievementsEn": "Distinction in the Hebrew-Arabic Translation course (example)\nPrepared a mini media terminology dictionary for cohort colleagues\nTook part in a languages and media seminar at the university (example)",
  "email": "hebrew.student@example.com",
  "phone": "0599002258",
  "linkedin": "example.com/linkedin/hebrew",
  "github": "example.com/portfolio/hebrew",
  "website": "www.example.com/hebrew",
  "countryAr": "فلسطين",
  "countryEn": "Palestine"
 },
 "digital_diplomacy": {
  "id": "digital_diplomacy",
  "collegeAr": "كلية الآداب",
  "collegeEn": "Faculty of Arts",
  "majorAr": "الدبلوماسية الرقمية والعلاقات الدولية",
  "majorEn": "Digital Diplomacy & International Relations",
  "hours": 135,
  "nameAr": "ندى سامر خليل أبو غوش",
  "nameEn": "Nada Samer Khalil Abu Ghosh",
  "titleAr": "محللة علاقات دولية ومنسقة اتصال دبلوماسي",
  "titleEn": "International Relations Analyst & Diplomatic Communication Coordinator",
  "cityAr": "رام الله",
  "cityEn": "Ramallah",
  "summaryAr": "خريجة الدبلوماسية الرقمية والعلاقات الدولية من جامعة القدس المفتوحة، بخلفية في العلاقات الدولية والقانون الدولي والاتصال الدبلوماسي الرقمي.\nأحلل التطورات السياسية وأكتب أوراق موقف وملخصات إعلامية وأدير محتوى مؤسسي بلغتين.\nنفذت مشروع تخرج لتحليل استخدام المنصات الرقمية في الدبلوماسية العامة لدولة صغيرة.\nأبحث عن دور في مؤسسة دولية أو دبلوماسية أو بحثية أقدم فيه تحليلاً موثقاً واتصالاً مهنياً.",
  "summaryEn": "Digital Diplomacy & International Relations graduate from Al-Quds Open University with a background in international relations, international law and digital diplomatic communication.\nAnalyzes political developments, writes position papers and media briefs and manages bilingual institutional content.\nCompleted a capstone project analyzing use of digital platforms in public diplomacy of a small state.\nSeeking a role in an international, diplomatic or research institution providing documented analysis and professional communication.",
  "education": [
   {
    "school": "جامعة القدس المفتوحة — فرع الخليل",
    "schoolEn": "Al-Quds Open University — Hebron Branch",
    "degree": "بكالوريوس",
    "degreeEn": "Bachelor",
    "major": "الدبلوماسية الرقمية والعلاقات الدولية (135 ساعة معتمدة)",
    "majorEn": "Digital Diplomacy & International Relations (135 credit hours)",
    "year": "2022 – 2026",
    "gpa": "89.0% (ممتاز)",
    "gpaEn": "89.0% (Excellent)",
    "courses": "نظريات العلاقات الدولية، القانون الدولي، الدبلوماسية العامة والرقمية، السياسة الخارجية، أمن المعلومات للدبلوماسيين، كتابة التقارير السياسية",
    "coursesEn": "International Relations Theories, International Law, Public & Digital Diplomacy, Foreign Policy, Information Security for Diplomats, Political Report Writing"
   }
  ],
  "experience": [
   {
    "company": "مركز دراسات السياسات الدولية (وهمي)",
    "companyEn": "International Policy Studies Center (fictional)",
    "role": "متدربة بحث سياسي واتصال",
    "roleEn": "Political Research & Communication Intern",
    "city": "رام الله، فلسطين",
    "cityEn": "Ramallah, Palestine",
    "date": "06/2025 – 09/2025",
    "details": "إعداد 10 ملخصات إعلامية أسبوعية عن تطورات سياسية إقليمية ودولية بالعربية والإنجليزية.\nالمساعدة في كتابة ورقة موقف عن المنظمات الدولية وحقوق الإنسان.\nإدارة محتوى منصات المركز الرقمية ورصد التفاعل الأسبوعي.\nدعم تنظيم ندوة عبر الإنترنت بمشاركة 80 مشاركاً.",
    "detailsEn": "Prepared 10 weekly media briefs on regional and international political developments in Arabic and English.\nHelped write a position paper on international organizations and human rights.\nManaged the center digital platform content and monitored weekly engagement.\nSupported organizing an online seminar with 80 participants."
   }
  ],
  "projects": [
   {
    "name": "مشروع التخرج: الدبلوماسية العامة الرقمية للدول الصغيرة",
    "nameEn": "Graduation Project: Digital Public Diplomacy of Small States",
    "role": "باحثة رئيسية",
    "roleEn": "Lead Researcher",
    "tech": "Content Analysis, Case Study, Social Media Analytics, Policy Writing",
    "details": "تحليل محتوى حسابات رسمية لثلاث وزارات خارجية على 6 أشهر وتصنيف الرسائل.\nمقارنة أثر المحتوى بمؤشرات التفاعل وتحديد الممارسات الأكثر نجاحاً.\nإعداد ورقة سياسات بتوصيات لتحسين الاتصال الدبلوماسي الرقمي.",
    "detailsEn": "Analyzed content from official accounts of three foreign ministries over 6 months and classified messages.\nCompared content impact with engagement indicators and identified the most successful practices.\nPrepared a policy paper with recommendations to improve digital diplomatic communication."
   }
  ],
  "skills": {
   "technical": "تحليل السياسات الدولية، كتابة أوراق الموقف، الاتصال الدبلوماسي، القانون الدولي (أساسيات)، تحليل المحتوى الرقمي، الأمن الرقمي الأساسي",
   "tools": "Excel، Canva، أدوات تحليل وسائل التواصل، Word، PowerPoint",
   "soft": "التفكير النقدي، الحياد المهني، التواصل، الكتابة الواضحة، العمل بين ثقافات",
   "languages": "العربية (اللغة الأم)، الإنجليزية (متقدم — C1)، الفرنسية (أساسي)"
  },
  "skillsEn": {
   "technical": "International policy analysis, position paper writing, diplomatic communication, international law (basics), digital content analysis, basic digital security",
   "tools": "Excel, Canva, social media analytics tools, Word, PowerPoint",
   "soft": "Critical thinking, professional neutrality, communication, clear writing, cross-cultural work",
   "languages": "Arabic (native), English (advanced — C1), French (basic)"
  },
  "certifications": [
   {
    "name": "دورة الدبلوماسية الرقمية",
    "nameEn": "Digital Diplomacy Course",
    "issuer": "معهد دراسات دولية (مثال)",
    "issuerEn": "International Studies Institute (example)",
    "year": "2025"
   },
   {
    "name": "دورة كتابة أوراق السياسات",
    "nameEn": "Policy Paper Writing Course",
    "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "issuerEn": "Continuing Education Center — Al-Quds Open University",
    "year": "2024"
   }
  ],
  "achievementsAr": "شاركت في نموذج محاكاة الأمم المتحدة وحصلت على جائزة أفضل ورقة موقف (مثال)\nأدارت حساب نادي العلاقات الدولية الطلابي\nقدمت ندوة عن الدبلوماسية الرقمية لطلبة الفرع (مثال)",
  "achievementsEn": "Took part in a Model UN and received best position paper (example)\nManaged the student international relations club account\nDelivered a seminar on digital diplomacy for branch students (example)",
  "email": "digital.diplomacy.student@example.com",
  "phone": "0599002295",
  "linkedin": "example.com/linkedin/digital-diplomacy",
  "github": "example.com/portfolio/digital-diplomacy",
  "website": "www.example.com/digital-diplomacy",
  "countryAr": "فلسطين",
  "countryEn": "Palestine"
 }
};
  return CATALOG;
});
