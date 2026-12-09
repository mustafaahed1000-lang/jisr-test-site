/**
 * دليل وقوالب التخصصات الأكاديمية الكامل لجامعة القدس المفتوحة (101 برنامجاً)
 * يغطي: 35 بكالوريوس قائم (B1–B35) + 14 تخصصاً فرعياً (S1–S14) + 9 تخصصات مجمدة (F1–F9)
 *      + 22 ماجستير (M1–M22) + 3 دكتوراه (D1–D3) + 4 دبلومات تأهيل تربوي (DQ1–DQ4) + 14 دبلوماً مهنياً (DP1–DP14)
 */
(function (root, factory) {
  const result = factory();
  if (typeof module === 'object' && module.exports) { module.exports = result; }
  if (typeof root === 'object' && root !== null) { root.QOU_MAJORS_CATALOG = result; }
  if (typeof window !== 'undefined') { window.QOU_MAJORS_CATALOG = result; }
  if (typeof globalThis !== 'undefined') { globalThis.QOU_MAJORS_CATALOG = result; }
})(typeof globalThis !== 'undefined' ? globalThis : typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const CATALOG = {
  "cis": {
    "id": "cis",
    "programId": "B1",
    "groupKey": "bac_tech",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B1",
      "program_name_ar": "أنظمة المعلومات والتطبيقات الحاسوبية",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية التكنولوجيا والعلوم التطبيقية",
    "collegeEn": "Faculty of Technology & Applied Sciences",
    "majorAr": "أنظمة المعلومات والتطبيقات الحاسوبية",
    "majorEn": "Computer Information Systems & Applications",
    "nameAr": "أحمد إبراهيم عوض",
    "nameEn": "Ahmad Ibrahim Awad",
    "titleAr": "مطور تطبيقات ومحلل نظم معلومات",
    "titleEn": "Application Developer & Systems Analyst",
    "email": "cis@example.com",
    "phone": "0592100100",
    "cityAr": "رام الله",
    "cityEn": "Ramallah",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/cis-qou",
    "github": "github.com/cis-qou",
    "website": "",
    "summaryAr": "خريج في تخصص أنظمة المعلومات والتطبيقات الحاسوبية من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في تحليل وتصميم النظم و قواعد بيانات SQL. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على VS Code لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Computer Information Systems & Applications from Al-Quds Open University with strong academic and hands-on competence in Systems Analysis & Design and SQL Databases. Completed an applied capstone project and applies VS Code to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع رام الله",
        "schoolEn": "Al-Quds Open University — Ramallah Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Science",
        "major": "أنظمة المعلومات والتطبيقات الحاسوبية",
        "majorEn": "Computer Information Systems & Applications",
        "year": "2022 – 2026",
        "gpa": "89.1% (ممتاز)",
        "gpaEn": "89.1% (Excellent)",
        "courses": "تحليل وتصميم النظم، قواعد البيانات المتقدمة، هندسة البرمجيات، تطوير تطبيقات الويب، شبكات الحاسوب، أمن المعلومات",
        "coursesEn": "Systems Analysis & Design, Advanced Databases, Software Engineering, Web Applications, Computer Networks, Information Security"
      }
    ],
    "experience": [
      {
        "company": "شركة برمجيات في رام الله",
        "companyEn": "Software Company in Ramallah",
        "role": "متدرب تطوير نظم وقواعد بيانات",
        "roleEn": "Systems & Database Development Intern",
        "city": "رام الله، فلسطين",
        "cityEn": "Ramallah, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام تحليل وتصميم النظم وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف VS Code في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core systems analysis & design workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized VS Code to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "نظام معلومات لإدارة المواعيد والسجلات لمؤسسة محلية",
        "nameEn": "Appointment & Records Information System for a Local Institution",
        "role": "مطور تطبيقات",
        "roleEn": "Application Developer",
        "tech": "JavaScript, Node.js, SQL, HTML5, CSS3",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (نظام معلومات لإدارة المواعيد والسجلات لمؤسسة محلية) باستخدام JavaScript, Node.js, SQL, HTML5, CSS3.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Appointment & Records Information System for a Local Institution) leveraging JavaScript, Node.js, SQL, HTML5, CSS3.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تحليل وتصميم النظم، قواعد بيانات SQL، تطوير الويب (HTML/CSS/JavaScript)، البرمجة بـ Java وPython وC#، أساسيات الشبكات",
      "tools": "VS Code، Visual Studio، MySQL، SQL Server، Git & GitHub، Postman",
      "soft": "التفكير التحليلي، حل المشكلات، العمل الجماعي، التوثيق الفني",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Systems Analysis & Design, SQL Databases, Web Development (HTML/CSS/JS), Java, Python, C#, Networking Fundamentals",
      "tools": "VS Code, Visual Studio, MySQL, SQL Server, Git & GitHub, Postman",
      "soft": "Analytical Thinking, Problem Solving, Teamwork, Technical Documentation",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة تطوير تطبيقات الويب المتكاملة",
        "nameEn": "Full-Stack Web Development Certificate",
        "issuer": "مركز تدريب تقني معتمد",
        "issuerEn": "Accredited Technical Training Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال أنظمة المعلومات والتطبيقات الحاسوبية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Computer Information Systems & Applications.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "ict": {
    "id": "ict",
    "programId": "B2",
    "groupKey": "bac_tech",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B2",
      "program_name_ar": "تكنولوجيا المعلومات والاتصالات",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية التكنولوجيا والعلوم التطبيقية",
    "collegeEn": "Faculty of Technology & Applied Sciences",
    "majorAr": "تكنولوجيا المعلومات والاتصالات",
    "majorEn": "Information & Communication Technology",
    "nameAr": "محمود خليل سليمان",
    "nameEn": "Mahmoud Khalil Suleiman",
    "titleAr": "مسؤول شبكات ودعم فني لأنظمة المعلومات",
    "titleEn": "Network Administrator & IT Support Specialist",
    "email": "ict@example.com",
    "phone": "0592108019",
    "cityAr": "الخليل",
    "cityEn": "Hebron",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/ict-qou",
    "github": "github.com/ict-qou",
    "website": "",
    "summaryAr": "خريج في تخصص تكنولوجيا المعلومات والاتصالات من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في شبكات الحاسوب (TCP/IP و التوجيه والتبديل). أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على Cisco Packet Tracer لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Information & Communication Technology from Al-Quds Open University with strong academic and hands-on competence in Computer Networks (TCP/IP and Routing & Switching). Completed an applied capstone project and applies Cisco Packet Tracer to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع الخليل",
        "schoolEn": "Al-Quds Open University — Hebron Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Science",
        "major": "تكنولوجيا المعلومات والاتصالات",
        "majorEn": "Information & Communication Technology",
        "year": "2022 – 2026",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "شبكات الحاسوب المتقدمة، إدارة أنظمة التشغيل، أمن الشبكات، الاتصالات الرقمية، البنية التحتية لتقنية المعلومات",
        "coursesEn": "Advanced Computer Networks, Operating Systems Admin, Network Security, Digital Communications, IT Infrastructure"
      }
    ],
    "experience": [
      {
        "company": "قسم تقنية المعلومات في شركة اتصالات محلية",
        "companyEn": "IT Department at a Local Telecom Company",
        "role": "متدرب شبكات ودعم فني",
        "roleEn": "Networking & IT Support Intern",
        "city": "الخليل، فلسطين",
        "cityEn": "Hebron, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام شبكات الحاسوب (TCP/IP وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف Cisco Packet Tracer في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core computer networks (tcp/ip workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Cisco Packet Tracer to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تصميم بنية شبكية ومراقبة أداء الخوادم لمؤسسة محلية",
        "nameEn": "Enterprise Network Topology & Server Monitoring Setup",
        "role": "مسؤول شبكات",
        "roleEn": "Network Administrator",
        "tech": "TCP/IP, Cisco Packet Tracer, Linux, Windows Server",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تصميم بنية شبكية ومراقبة أداء الخوادم لمؤسسة محلية) باستخدام TCP/IP, Cisco Packet Tracer, Linux, Windows Server.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Enterprise Network Topology & Server Monitoring Setup) leveraging TCP/IP, Cisco Packet Tracer, Linux, Windows Server.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "شبكات الحاسوب (TCP/IP، التوجيه والتبديل)، إدارة أنظمة Windows وLinux، أساسيات أمن المعلومات، الدعم الفني، أساسيات الحوسبة السحابية",
      "tools": "Cisco Packet Tracer، Windows Server، Linux Ubuntu، أدوات مراقبة الشبكات، Wireshark",
      "soft": "تشخيص الأعطال بسرعة، خدمة المستخدمين، تنظيم المهام، التواصل التقني",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Computer Networks (TCP/IP, Routing & Switching), Windows & Linux Administration, Information Security Fundamentals, IT Support, Cloud Basics",
      "tools": "Cisco Packet Tracer, Windows Server, Linux Ubuntu, Network Monitoring Tools, Wireshark",
      "soft": "Rapid Troubleshooting, User Support, Task Organization, Technical Communication",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة إعداد شبكات الحاسوب (CCNA التمهيدية)",
        "nameEn": "Network Fundamentals & Routing Training (CCNA Prep)",
        "issuer": "أكاديمية شبكات وتقنية معلومات",
        "issuerEn": "Networking & IT Training Academy",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال تكنولوجيا المعلومات والاتصالات.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Information & Communication Technology.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "math": {
    "id": "math",
    "programId": "B3",
    "groupKey": "bac_tech",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B3",
      "program_name_ar": "الرياضيات",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية التكنولوجيا والعلوم التطبيقية",
    "collegeEn": "Faculty of Technology & Applied Sciences",
    "majorAr": "الرياضيات",
    "majorEn": "Mathematics",
    "nameAr": "خالد جمال زهران",
    "nameEn": "Khaled Jamal Zahran",
    "titleAr": "محلل بيانات مبتدئ ومساعد إحصاء ورياضيات",
    "titleEn": "Junior Data Analyst & Statistical Assistant",
    "email": "math@example.com",
    "phone": "0592115938",
    "cityAr": "نابلس",
    "cityEn": "Nablus",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/math-qou",
    "github": "github.com/math-qou",
    "website": "",
    "summaryAr": "خريج في تخصص الرياضيات من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في الرياضيات التطبيقية والإحصاء الرياضي و التحليل الكمي. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على Microsoft Excel المتقدم لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Mathematics from Al-Quds Open University with strong academic and hands-on competence in Applied Mathematics and Mathematical Statistics. Completed an applied capstone project and applies Advanced Microsoft Excel to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع نابلس",
        "schoolEn": "Al-Quds Open University — Nablus Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Science",
        "major": "الرياضيات",
        "majorEn": "Mathematics",
        "year": "2022 – 2026",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "التحليل الرياضي، الإحصاء والاحتمالات، الجبر الخطي، المعادلات التفاضلية، التحليل العددي، بحوث العمليات",
        "coursesEn": "Mathematical Analysis, Probability & Statistics, Linear Algebra, Differential Equations, Numerical Analysis, Operations Research"
      }
    ],
    "experience": [
      {
        "company": "مركز إحصاء وأبحاث محلي في رام الله",
        "companyEn": "Local Statistics & Research Center in Ramallah",
        "role": "مساعد تحليل إحصائي وبيانات",
        "roleEn": "Statistical & Data Analysis Assistant",
        "city": "نابلس، فلسطين",
        "cityEn": "Nablus, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام الرياضيات التطبيقية والإحصاء الرياضي وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف Microsoft Excel المتقدم في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core applied mathematics workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Advanced Microsoft Excel to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تحليل إحصائي ونمذجة رياضية لمؤشرات سوق العمل المحلي",
        "nameEn": "Statistical Analysis & Mathematical Modeling of Local Labor Indicators",
        "role": "محلل بيانات مبتدئ",
        "roleEn": "Junior Data Analyst",
        "tech": "Excel, SPSS, Python, GeoGebra",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تحليل إحصائي ونمذجة رياضية لمؤشرات سوق العمل المحلي) باستخدام Excel, SPSS, Python, GeoGebra.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Statistical Analysis & Mathematical Modeling of Local Labor Indicators) leveraging Excel, SPSS, Python, GeoGebra.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "الرياضيات التطبيقية والإحصاء الرياضي، التحليل الكمي، النمذجة الرياضية، تحليل البيانات، أساسيات البرمجة بلغة Python، إعداد التقارير الرقمية",
      "tools": "Microsoft Excel المتقدم، SPSS، R الأساسي، GeoGebra، Power BI الأساسي",
      "soft": "الدقة الرقمية، التفكير المنطقي، العرض والشرح، حل المشكلات المعقدة",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Applied Mathematics, Mathematical Statistics, Quantitative Analysis, Mathematical Modeling, Python Basics, Quantitative Reporting",
      "tools": "Advanced Microsoft Excel, SPSS, R Basics, GeoGebra, Power BI Basics",
      "soft": "Numerical Accuracy, Logical Reasoning, Presentation Skills, Complex Problem Solving",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة تحليل البيانات والإحصاء التطبيقي",
        "nameEn": "Applied Statistics & Data Analysis Course",
        "issuer": "مركز تدريب إحصائي ومهني",
        "issuerEn": "Statistical & Professional Training Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الرياضيات.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Mathematics.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "ai_apps": {
    "id": "ai_apps",
    "programId": "B4",
    "groupKey": "bac_tech",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B4",
      "program_name_ar": "الذكاء الاصطناعي وتطبيقاته",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية التكنولوجيا والعلوم التطبيقية",
    "collegeEn": "Faculty of Technology & Applied Sciences",
    "majorAr": "الذكاء الاصطناعي وتطبيقاته",
    "majorEn": "Artificial Intelligence & Its Applications",
    "nameAr": "عمر عادل الزعبي",
    "nameEn": "Omar Adel Al-Zoubi",
    "titleAr": "مهندس ذكاء اصطناعي وتعلم آلي مبتدئ",
    "titleEn": "Junior Artificial Intelligence & Machine Learning Engineer",
    "email": "ai-apps@example.com",
    "phone": "0592123857",
    "cityAr": "بيت لحم",
    "cityEn": "Bethlehem",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/ai-apps-qou",
    "github": "github.com/ai-apps-qou",
    "website": "",
    "summaryAr": "خريج في تخصص الذكاء الاصطناعي وتطبيقاته من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في برمجة Python و أساسيات التعلم الآلي والتعلم العميق. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على NumPy لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Artificial Intelligence & Its Applications from Al-Quds Open University with strong academic and hands-on competence in Python Programming and Machine Learning & Deep Learning Fundamentals. Completed an applied capstone project and applies NumPy to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع بيت لحم",
        "schoolEn": "Al-Quds Open University — Bethlehem Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Science",
        "major": "الذكاء الاصطناعي وتطبيقاته",
        "majorEn": "Artificial Intelligence & Its Applications",
        "year": "2022 – 2026",
        "gpa": "89.1% (ممتاز)",
        "gpaEn": "89.1% (Excellent)",
        "courses": "تعلم الآلة، الشبكات العصبية، معالجة اللغة العربية آلياً، الرؤية الحاسوبية، تنقيب البيانات، الإحصاء التطبيقي",
        "coursesEn": "Machine Learning, Neural Networks, Arabic NLP, Computer Vision, Data Mining, Applied Statistics"
      }
    ],
    "experience": [
      {
        "company": "شركة برمجيات ناشئة في رام الله",
        "companyEn": "Tech Startup in Ramallah",
        "role": "متدرب تعلم آلي وعلوم بيانات",
        "roleEn": "Machine Learning & Data Science Intern",
        "city": "بيت لحم، فلسطين",
        "cityEn": "Bethlehem, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام برمجة Python وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف NumPy في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core python programming workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized NumPy to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تطبيق ذكاء اصطناعي لتصنيف النصوص والصور لخدمة المجتمع المحلي",
        "nameEn": "AI Text & Image Classification System for Local Community Services",
        "role": "مهندس ذكاء اصطناعي",
        "roleEn": "Junior Artificial Intelligence",
        "tech": "Python, scikit-learn, Pandas, Jupyter, TensorFlow",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تطبيق ذكاء اصطناعي لتصنيف النصوص والصور لخدمة المجتمع المحلي) باستخدام Python, scikit-learn, Pandas, Jupyter, TensorFlow.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (AI Text & Image Classification System for Local Community Services) leveraging Python, scikit-learn, Pandas, Jupyter, TensorFlow.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "برمجة Python، أساسيات التعلم الآلي والتعلم العميق، معالجة البيانات وتنظيفها، الرياضيات للذكاء الاصطناعي، أساسيات معالجة اللغة الطبيعية (NLP)",
      "tools": "NumPy، Pandas، scikit-learn، Jupyter Notebook، TensorFlow، PyTorch، Git",
      "soft": "البحث العلمي التطبيقي، التحليل النقدي، التعلم الذاتي السريع، العمل ضمن فرق هندسية",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Python Programming, Machine Learning & Deep Learning Fundamentals, Data Preprocessing, Mathematics for AI, NLP Fundamentals",
      "tools": "NumPy, Pandas, scikit-learn, Jupyter Notebook, TensorFlow, PyTorch, Git",
      "soft": "Applied Research, Critical Analysis, Rapid Self-Learning, Engineering Teamwork",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة تعلم الآلة وعلوم البيانات بلغة Python",
        "nameEn": "Machine Learning & Python Data Science Certificate",
        "issuer": "أكاديمية الذكاء الاصطناعي والبيانات",
        "issuerEn": "AI & Data Engineering Academy",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الذكاء الاصطناعي وتطبيقاته.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Artificial Intelligence & Its Applications.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "cs": {
    "id": "cs",
    "programId": "B5",
    "groupKey": "bac_tech",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B5",
      "program_name_ar": "علم الحاسوب",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية التكنولوجيا والعلوم التطبيقية",
    "collegeEn": "Faculty of Technology & Applied Sciences",
    "majorAr": "علم الحاسوب",
    "majorEn": "Computer Science",
    "nameAr": "طارق منير كيلاني",
    "nameEn": "Tariq Munir Kilani",
    "titleAr": "مطور برمجيات ومختبر جودة أنظمة (QA)",
    "titleEn": "Junior Software Developer & QA Engineer",
    "email": "cs@example.com",
    "phone": "0592131776",
    "cityAr": "جنين",
    "cityEn": "Jenin",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/cs-qou",
    "github": "github.com/cs-qou",
    "website": "",
    "summaryAr": "خريج في تخصص علم الحاسوب من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في الخوارزميات وبنى البيانات و البرمجة بلغة Python وJava. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على VS Code لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Computer Science from Al-Quds Open University with strong academic and hands-on competence in Algorithms & Data Structures and Python & Java Programming. Completed an applied capstone project and applies VS Code to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع جنين",
        "schoolEn": "Al-Quds Open University — Jenin Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Science",
        "major": "علم الحاسوب",
        "majorEn": "Computer Science",
        "year": "2022 – 2026",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "تراكيب البيانات والخوارزميات، هندسة البرمجيات، أنظمة التشغيل، قواعد البيانات، البرمجة الكائنية، شبكات الحاسوب",
        "coursesEn": "Data Structures & Algorithms, Software Engineering, Operating Systems, Databases, Object-Oriented Programming, Computer Networks"
      }
    ],
    "experience": [
      {
        "company": "شركة تطوير برمجيات في الخليل",
        "companyEn": "Software Development Company in Hebron",
        "role": "متدرب تطوير واختبار برمجيات",
        "roleEn": "Software Development & QA Intern",
        "city": "جنين، فلسطين",
        "cityEn": "Jenin, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام الخوارزميات وبنى البيانات وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف VS Code في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core algorithms & data structures workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized VS Code to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تطبيق متعدد المنصات لإدارة المهام وحل مشكلات الجدولة الخوارزمية",
        "nameEn": "Cross-Platform Task & Algorithmic Scheduling Application",
        "role": "مطور برمجيات",
        "roleEn": "Junior Software Developer",
        "tech": "Python, Java, MySQL, Linux, Git",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تطبيق متعدد المنصات لإدارة المهام وحل مشكلات الجدولة الخوارزمية) باستخدام Python, Java, MySQL, Linux, Git.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Cross-Platform Task & Algorithmic Scheduling Application) leveraging Python, Java, MySQL, Linux, Git.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "الخوارزميات وبنى البيانات، البرمجة بلغة Python وJava، أنظمة التشغيل، قواعد البيانات العلائقية، أساسيات هندسة البرمجيات واختبارها",
      "tools": "VS Code، Git & GitHub، Linux، MySQL، أدوات اختبار البرمجيات",
      "soft": "التفكير الخوارزمي، كتابة كود نظيف، التعاون البرمجي، إدارة الوقت",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Algorithms & Data Structures, Python & Java Programming, Operating Systems, Relational Databases, Software Engineering & Testing",
      "tools": "VS Code, Git & GitHub, Linux, MySQL, Software Testing Tools",
      "soft": "Algorithmic Thinking, Clean Code Practices, Collaborative Coding, Time Management",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة تطوير التطبيقات وضمان جودة البرمجيات",
        "nameEn": "Application Development & Software QA Course",
        "issuer": "معهد التدريب البرمجي المهني",
        "issuerEn": "Professional Coding Training Institute",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال علم الحاسوب.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Computer Science.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "sciences": {
    "id": "sciences",
    "programId": "B35",
    "groupKey": "bac_tech",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B35",
      "program_name_ar": "العلوم",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية التكنولوجيا والعلوم التطبيقية",
    "collegeEn": "Faculty of Technology & Applied Sciences",
    "majorAr": "العلوم",
    "majorEn": "General Sciences",
    "nameAr": "يوسف سعيد حمدان",
    "nameEn": "Yousef Saeed Hamdan",
    "titleAr": "مساعد مختبر علوم وفني تحليل مخبري",
    "titleEn": "Science Laboratory Assistant & Lab Technician",
    "email": "sciences@example.com",
    "phone": "0592139695",
    "cityAr": "طولكرم",
    "cityEn": "Tulkarm",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/sciences-qou",
    "github": "github.com/sciences-qou",
    "website": "",
    "summaryAr": "خريج في تخصص العلوم من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في مبادئ الفيزياء والكيمياء والأحياء و إجراءات السلامة المخبرية. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على أجهزة القياس المخبرية لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in General Sciences from Al-Quds Open University with strong academic and hands-on competence in Physics and Chemistry & Biology Principles. Completed an applied capstone project and applies Laboratory Instruments to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع طولكرم",
        "schoolEn": "Al-Quds Open University — Tulkarm Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Science",
        "major": "العلوم",
        "majorEn": "General Sciences",
        "year": "2022 – 2026",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "الكيمياء العامة والتحليلية، الفيزياء العامة، الأحياء العامة، منهجية البحث العلمي، تقنيات المختبرات العلمية",
        "coursesEn": "General & Analytical Chemistry, General Physics, General Biology, Scientific Research Methods, Lab Techniques"
      }
    ],
    "experience": [
      {
        "company": "مختبر فحص وتحاليل علمية في نابلس",
        "companyEn": "Scientific Testing Laboratory in Nablus",
        "role": "متدرب مساعد مختبر علمي",
        "roleEn": "Science Lab Assistant Intern",
        "city": "طولكرم، فلسطين",
        "cityEn": "Tulkarm, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام مبادئ الفيزياء والكيمياء والأحياء وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أجهزة القياس المخبرية في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core physics workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Laboratory Instruments to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "دليل تجارب مخبرية وتحليل قياسات جودة المياه المحلية",
        "nameEn": "Laboratory Experiment Guide & Local Water Quality Analysis",
        "role": "مساعد مختبر علوم",
        "roleEn": "Science Laboratory Assistant",
        "tech": "Lab Instruments, Excel, Scientific Documentation",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (دليل تجارب مخبرية وتحليل قياسات جودة المياه المحلية) باستخدام Lab Instruments, Excel, Scientific Documentation.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Laboratory Experiment Guide & Local Water Quality Analysis) leveraging Lab Instruments, Excel, Scientific Documentation.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "مبادئ الفيزياء والكيمياء والأحياء، إجراءات السلامة المخبرية، تحضير العينات والمحاليل، تسجيل وتحليل النتائج العلمية، توثيق التجارب",
      "tools": "أجهزة القياس المخبرية، المجاهر الضوئية، Microsoft Excel، برامج الرسوم البيانية العلمية",
      "soft": "الدقة المخبرية، الالتزام بمعايير السلامة، التنظيم، العمل التعاوني",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Physics, Chemistry & Biology Principles, Lab Safety Procedures, Sample & Solution Preparation, Scientific Data Analysis, Experiment Documentation",
      "tools": "Laboratory Instruments, Optical Microscopes, Microsoft Excel, Scientific Graphing Software",
      "soft": "Laboratory Precision, Safety Compliance, Organization, Collaborative Work",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة السلامة المخبرية وإدارة المختبرات العلمية",
        "nameEn": "Laboratory Safety & Scientific Lab Management Course",
        "issuer": "مركز العلوم والتدريب المخبري",
        "issuerEn": "Science & Laboratory Training Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال العلوم.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in General Sciences.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "plant_prod": {
    "id": "plant_prod",
    "programId": "B6",
    "groupKey": "bac_agri",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B6",
      "program_name_ar": "الإنتاج النباتي والوقاية",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية الزراعة",
    "collegeEn": "Faculty of Agriculture",
    "majorAr": "الإنتاج النباتي والوقاية",
    "majorEn": "Plant Production & Protection",
    "nameAr": "بلال يوسف أبو عيشة",
    "nameEn": "Bilal Yousef Abu Aisha",
    "titleAr": "مهندس زراعي — إنتاج نباتي ووقاية مزروعات",
    "titleEn": "Agricultural Engineer — Plant Production & Protection",
    "email": "plant-prod@example.com",
    "phone": "0592147614",
    "cityAr": "قلقيلية",
    "cityEn": "Qalqilya",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/plant-prod-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص الإنتاج النباتي والوقاية من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في إدارة المحاصيل الحقلية والمحمية و تشخيص الآفات والأمراض النباتية. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على برامج إدارة المزارع لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Plant Production & Protection from Al-Quds Open University with strong academic and hands-on competence in Field & Protected Crop Management and Pest & Plant Disease Diagnosis. Completed an applied capstone project and applies Farm Management Software to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع قلقيلية",
        "schoolEn": "Al-Quds Open University — Qalqilya Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Science",
        "major": "الإنتاج النباتي والوقاية",
        "majorEn": "Plant Production & Protection",
        "year": "2022 – 2026",
        "gpa": "89.1% (ممتاز)",
        "gpaEn": "89.1% (Excellent)",
        "courses": "وقاية النبات، أمراض النبات، أنظمة الري الحديثة، خصوبة التربة، الزراعة المحمية، المكافحة المتكاملة للآفات",
        "coursesEn": "Plant Protection, Plant Pathology, Modern Irrigation, Soil Fertility, Greenhouse Farming, Integrated Pest Management"
      }
    ],
    "experience": [
      {
        "company": "مؤسسة إرشاد وخدمات زراعية في طولكرم",
        "companyEn": "Agricultural Extension Institution in Tulkarm",
        "role": "متدرب مهندس إنتاج نباتي ووقاية",
        "roleEn": "Plant Production & Protection Intern",
        "city": "قلقيلية، فلسطين",
        "cityEn": "Qalqilya, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام إدارة المحاصيل الحقلية والمحمية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف برامج إدارة المزارع في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core field & protected crop management workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Farm Management Software to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "خطة إنتاج ومكافحة متكاملة لآفة زراعية محلية في البيوت البلاستيكية",
        "nameEn": "Crop Production & Integrated Pest Management Plan for Local Greenhouses",
        "role": "مهندس زراعي — إنتاج نباتي",
        "roleEn": "Agricultural Engineer — Plant Production",
        "tech": "Modern Irrigation, IPM, Soil Testing, Excel",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (خطة إنتاج ومكافحة متكاملة لآفة زراعية محلية في البيوت البلاستيكية) باستخدام Modern Irrigation, IPM, Soil Testing, Excel.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Crop Production & Integrated Pest Management Plan for Local Greenhouses) leveraging Modern Irrigation, IPM, Soil Testing, Excel.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "إدارة المحاصيل الحقلية والمحمية، تشخيص الآفات والأمراض النباتية، تصميم أنظمة الري الحديث، خصوبة التربة والتسميد، السلامة في استخدام المبيدات",
      "tools": "برامج إدارة المزارع، Microsoft Excel، تطبيقات تشخيص الآفات النباتية، أجهزة قياس رطوبة التربة",
      "soft": "العمل الميداني، الإرشاد الزراعي، التواصل مع المزارعين، حل المشكلات الحقلية",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Field & Protected Crop Management, Pest & Plant Disease Diagnosis, Modern Irrigation Systems, Soil Fertility, Safe Pesticide Handling",
      "tools": "Farm Management Software, Microsoft Excel, Pest Diagnostic Apps, Soil Moisture Meters",
      "soft": "Fieldwork Readiness, Agricultural Extension, Farmer Communication, Field Problem Solving",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة المكافحة المتكاملة للآفات والري الحديث",
        "nameEn": "Integrated Pest Management & Modern Irrigation Course",
        "issuer": "مركز التدريب والإرشاد الزراعي",
        "issuerEn": "Agricultural Extension & Training Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الإنتاج النباتي والوقاية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Plant Production & Protection.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "animal_prod": {
    "id": "animal_prod",
    "programId": "B7",
    "groupKey": "bac_agri",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B7",
      "program_name_ar": "الإنتاج الحيواني",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية الزراعة",
    "collegeEn": "Faculty of Agriculture",
    "majorAr": "الإنتاج الحيواني",
    "majorEn": "Animal Production",
    "nameAr": "رامي كمال درويش",
    "nameEn": "Rami Kamal Darwish",
    "titleAr": "مهندس زراعي — إنتاج حيواني وإدارة مزارع",
    "titleEn": "Agricultural Engineer — Animal Production & Farm Management",
    "email": "animal-prod@example.com",
    "phone": "0592155533",
    "cityAr": "أريحا",
    "cityEn": "Jericho",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/animal-prod-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص الإنتاج الحيواني من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في التغذية الحيوانية وتصميم علائق الأعلاف و إدارة قطعان الأغنام والأبقار. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على برامج إدارة القطعان لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Animal Production from Al-Quds Open University with strong academic and hands-on competence in Animal Nutrition & Feed Formulation and Livestock Herd Management. Completed an applied capstone project and applies Herd Management Software to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع أريحا",
        "schoolEn": "Al-Quds Open University — Jericho Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Science",
        "major": "الإنتاج الحيواني",
        "majorEn": "Animal Production",
        "year": "2022 – 2026",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "تغذية الحيوان، إنتاج الدواجن، فسيولوجيا الحيوان، إدارة مزارع الألبان، الصحة والوقاية الحيوانية، تصنيع الأعلاف",
        "coursesEn": "Animal Nutrition, Poultry Production, Animal Physiology, Dairy Farm Management, Animal Biosecurity, Feed Processing"
      }
    ],
    "experience": [
      {
        "company": "مزرعة دواجن وإنتاج حيواني في الخليل",
        "companyEn": "Poultry & Livestock Farm in Hebron",
        "role": "متدرب إشراف إنتاج حيواني وتغذية",
        "roleEn": "Animal Production & Nutrition Intern",
        "city": "أريحا، فلسطين",
        "cityEn": "Jericho, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام التغذية الحيوانية وتصميم علائق الأعلاف وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف برامج إدارة القطعان في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core animal nutrition & feed formulation workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Herd Management Software to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "خطة تحسين كفاءة التحويل الغذائي وإدارة مزرعة دواجن محلية",
        "nameEn": "Feed Conversion Efficiency & Local Poultry Farm Management Plan",
        "role": "مهندس زراعي — إنتاج حيواني",
        "roleEn": "Agricultural Engineer — Animal Production",
        "tech": "Feed Formulation, Herd Logs, Excel, Biosecurity",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (خطة تحسين كفاءة التحويل الغذائي وإدارة مزرعة دواجن محلية) باستخدام Feed Formulation, Herd Logs, Excel, Biosecurity.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Feed Conversion Efficiency & Local Poultry Farm Management Plan) leveraging Feed Formulation, Herd Logs, Excel, Biosecurity.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "التغذية الحيوانية وتصميم علائق الأعلاف، إدارة قطعان الأغنام والأبقار، إدارة مزارع الدواجن والألبان، الصحة الحيوانية الأساسية والوقاية الحيوية",
      "tools": "برامج إدارة القطعان، Microsoft Excel، سجلات الإنتاج والتحويل الغذائي، أدوات مراقبة حرارة الحظائر",
      "soft": "المتابعة الميدانية اليومية، الإشراف على العمال، الانضباط التشغيلي، تحليل الإنتاجية",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Animal Nutrition & Feed Formulation, Livestock Herd Management, Poultry & Dairy Farm Operations, Basic Animal Health & Biosecurity",
      "tools": "Herd Management Software, Microsoft Excel, Feed Conversion & Production Logs, Barn Climate Monitors",
      "soft": "Daily Field Monitoring, Crew Supervision, Operational Discipline, Productivity Analysis",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة إدارة مزارع الدواجن والصحة الحيوانية",
        "nameEn": "Poultry Farm Management & Animal Health Certificate",
        "issuer": "مركز الإرشاد الزراعي والبيطري",
        "issuerEn": "Agricultural & Veterinary Extension Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الإنتاج الحيواني.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Animal Production.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "nutrition": {
    "id": "nutrition",
    "programId": "B8",
    "groupKey": "bac_agri",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B8",
      "program_name_ar": "التغذية والتصنيع الغذائي",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية الزراعة",
    "collegeEn": "Faculty of Agriculture",
    "majorAr": "التغذية والتصنيع الغذائي",
    "majorEn": "Nutrition & Food Processing",
    "nameAr": "سامي مازن صباح",
    "nameEn": "Sami Mazen Sabbah",
    "titleAr": "أخصائي جودة وسلامة غذائية وتصنيع غذائي",
    "titleEn": "Food Quality, Safety & Processing Specialist",
    "email": "nutrition@example.com",
    "phone": "0592163452",
    "cityAr": "سلفيت",
    "cityEn": "Salfit",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/nutrition-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص التغذية والتصنيع الغذائي من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في سلامة وجودة الغذاء و تقنيات التصنيع والحفظ الغذائي. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على أدوات مختبرات التحليل الغذائي لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Nutrition & Food Processing from Al-Quds Open University with strong academic and hands-on competence in Food Safety & Quality Assurance and Food Processing & Preservation. Completed an applied capstone project and applies Food Analysis Lab Instruments to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع سلفيت",
        "schoolEn": "Al-Quds Open University — Salfit Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Science",
        "major": "التغذية والتصنيع الغذائي",
        "majorEn": "Nutrition & Food Processing",
        "year": "2022 – 2026",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "سلامة الأغذية ونظام HACCP، تكنولوجيا حفظ الأغذية، كيمياء الغذاء، التغذية البشرية، ضبط جودة التصنيع الغذائي",
        "coursesEn": "Food Safety & HACCP, Food Preservation Technology, Food Chemistry, Human Nutrition, Food Manufacturing QA"
      }
    ],
    "experience": [
      {
        "company": "مصنع أغذية ومنتجات غذائية في نابلس",
        "companyEn": "Food Processing Factory in Nablus",
        "role": "متدرب مراقبة جودة وسلامة غذائية",
        "roleEn": "Food Quality Control & Safety Intern",
        "city": "سلفيت، فلسطين",
        "cityEn": "Salfit, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام سلامة وجودة الغذاء وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أدوات مختبرات التحليل الغذائي في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core food safety & quality assurance workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Food Analysis Lab Instruments to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "خطة ضبط جودة وتحسين مدة صلاحية منتج غذائي تراثي محلي",
        "nameEn": "Quality Assurance & Shelf-Life Optimization Plan for a Local Heritage Food Product",
        "role": "أخصائي جودة",
        "roleEn": "Food Quality, Safety",
        "tech": "HACCP, ISO 22000 Basics, Food Lab Analysis, Excel",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (خطة ضبط جودة وتحسين مدة صلاحية منتج غذائي تراثي محلي) باستخدام HACCP, ISO 22000 Basics, Food Lab Analysis, Excel.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Quality Assurance & Shelf-Life Optimization Plan for a Local Heritage Food Product) leveraging HACCP, ISO 22000 Basics, Food Lab Analysis, Excel.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "سلامة وجودة الغذاء، تقنيات التصنيع والحفظ الغذائي، التحليل الكيميائي والميكروبي للأغذية، أساسيات نظام HACCP، التقييم الحسي للمنتجات",
      "tools": "أدوات مختبرات التحليل الغذائي، Microsoft Excel، نماذج وبرامج إدارة الجودة والسلامة",
      "soft": "الدقة في الرقابة، الالتزام بالمعايير الصحية، كتابة تقارير الجودة، العمل ضمن خطوط الإنتاج",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Food Safety & Quality Assurance, Food Processing & Preservation, Nutritional & Microbiological Analysis, HACCP Fundamentals, Sensory Evaluation",
      "tools": "Food Analysis Lab Instruments, Microsoft Excel, Quality & Safety Management Systems",
      "soft": "Inspection Rigor, Health Standard Compliance, Quality Reporting, Production Line Teamwork",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة نظام تحليل المخاطر HACCP وسلامة الغذاء",
        "nameEn": "HACCP & Food Safety Management Training",
        "issuer": "معهد الجودة وسلامة الأغذية",
        "issuerEn": "Food Quality & Safety Institute",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال التغذية والتصنيع الغذائي.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Nutrition & Food Processing.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "social_work": {
    "id": "social_work",
    "programId": "B9",
    "groupKey": "bac_social",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B9",
      "program_name_ar": "الخدمة الاجتماعية",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية التنمية الاجتماعية والأسرية",
    "collegeEn": "Faculty of Social & Family Development",
    "majorAr": "الخدمة الاجتماعية",
    "majorEn": "Social Work",
    "nameAr": "فادي فؤاد نصر الله",
    "nameEn": "Fadi Fuad Nasrallah",
    "titleAr": "أخصائي خدمة اجتماعية ومنسق إدارة حالات",
    "titleEn": "Social Worker & Case Management Coordinator",
    "email": "social-work@example.com",
    "phone": "0592171371",
    "cityAr": "طوباس",
    "cityEn": "Tubas",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/social-work-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص الخدمة الاجتماعية من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في دراسة الحالة الاجتماعية و المقابلات المهنية. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على نماذج دراسة الحالة المعتمدة لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Social Work from Al-Quds Open University with strong academic and hands-on competence in Social Case Studies and Professional Interviewing. Completed an applied capstone project and applies Standard Case Study Forms to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع طوباس",
        "schoolEn": "Al-Quds Open University — Tubas Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "الخدمة الاجتماعية",
        "majorEn": "Social Work",
        "year": "2022 – 2026",
        "gpa": "89.1% (ممتاز)",
        "gpaEn": "89.1% (Excellent)",
        "courses": "مبادئ الخدمة الاجتماعية، خدمة الفرد والأسرة، إدارة الحالة، حماية الطفولة، العمل الميداني الاجتماعي، علم النفس الاجتماعي",
        "coursesEn": "Principles of Social Work, Individual & Family Work, Case Management, Child Protection, Social Fieldwork, Social Psychology"
      }
    ],
    "experience": [
      {
        "company": "مؤسسة أهلية للخدمات الاجتماعية في بيت لحم",
        "companyEn": "Community Social Services NGO in Bethlehem",
        "role": "متدرب أخصائي اجتماعي وإدارة حالات",
        "roleEn": "Social Work & Case Management Intern",
        "city": "طوباس، فلسطين",
        "cityEn": "Tubas, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام دراسة الحالة الاجتماعية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف نماذج دراسة الحالة المعتمدة في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core social case studies workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Standard Case Study Forms to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "دراسة ميدانية وخطة تدخل اجتماعي لدعم الأسر في المجتمع المحلي",
        "nameEn": "Field Study & Social Intervention Plan for Local Family Support",
        "role": "أخصائي خدمة اجتماعية",
        "roleEn": "Social Worker",
        "tech": "Case Management, Field Surveys, Excel, Social Reporting",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (دراسة ميدانية وخطة تدخل اجتماعي لدعم الأسر في المجتمع المحلي) باستخدام Case Management, Field Surveys, Excel, Social Reporting.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Field Study & Social Intervention Plan for Local Family Support) leveraging Case Management, Field Surveys, Excel, Social Reporting.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "دراسة الحالة الاجتماعية، المقابلات المهنية، إدارة الحالة وخطط التدخل، الإحالة والمتابعة الميدانية، كتابة التقارير الاجتماعية بدقة وسرية",
      "tools": "نماذج دراسة الحالة المعتمدة، أنظمة إدارة الحالات، Microsoft Excel، أدوات التوثيق الميداني",
      "soft": "الإصغاء الفعال، التعاطف المهني، السرية والأخلاقيات، إدارة الأزمات الأسرية",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Social Case Studies, Professional Interviewing, Case Management & Intervention Planning, Field Referrals & Follow-Up, Confidential Social Reporting",
      "tools": "Standard Case Study Forms, Case Management Systems, Microsoft Excel, Field Documentation Tools",
      "soft": "Active Listening, Professional Empathy, Confidentiality & Ethics, Family Crisis Support",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة إدارة الحالة والإسعاف النفسي الأولي وحماية الطفولة",
        "nameEn": "Case Management, Psychological First Aid & Child Protection Training",
        "issuer": "مركز تنمية قدرات الأخصائيين الاجتماعيين",
        "issuerEn": "Social Workers Capacity Building Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الخدمة الاجتماعية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Social Work.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "community_dev": {
    "id": "community_dev",
    "programId": "B10",
    "groupKey": "bac_social",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B10",
      "program_name_ar": "تنمية المجتمع المحلي",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية التنمية الاجتماعية والأسرية",
    "collegeEn": "Faculty of Social & Family Development",
    "majorAr": "تنمية المجتمع المحلي",
    "majorEn": "Local Community Development",
    "nameAr": "زيد محمود منصور",
    "nameEn": "Zaid Mahmoud Mansour",
    "titleAr": "منسق مشاريع مجتمعية وتطوير برامج تنموية",
    "titleEn": "Community Projects Coordinator & Development Officer",
    "email": "community-dev@example.com",
    "phone": "0592179290",
    "cityAr": "القدس",
    "cityEn": "Jerusalem",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/community-dev-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص تنمية المجتمع المحلي من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في إدارة المشاريع المجتمعية و تقييم احتياجات المجتمع المحلي. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على أدوات تخطيط ومتابعة المشاريع لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Local Community Development from Al-Quds Open University with strong academic and hands-on competence in Community Project Management and Local Needs Assessment. Completed an applied capstone project and applies Project Planning & Monitoring Tools to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع القدس",
        "schoolEn": "Al-Quds Open University — Jerusalem Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "تنمية المجتمع المحلي",
        "majorEn": "Local Community Development",
        "year": "2022 – 2026",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "التنمية المحلية، إدارة المشاريع التنموية، تقييم الاحتياجات المجتمعية، العمل التطوعي، السياسات الاجتماعية",
        "coursesEn": "Local Development, Development Project Management, Community Needs Assessment, Volunteer Mobilization, Social Policy"
      }
    ],
    "experience": [
      {
        "company": "مؤسسة تنموية أهلية في جنين",
        "companyEn": "Community Development NGO in Jenin",
        "role": "متدرب تنسيق برامج ومبادرات مجتمعية",
        "roleEn": "Community Programs & Initiatives Intern",
        "city": "القدس، فلسطين",
        "cityEn": "Jerusalem, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام إدارة المشاريع المجتمعية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أدوات تخطيط ومتابعة المشاريع في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core community project management workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Project Planning & Monitoring Tools to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "خطة تنموية ودراسة احتياجات شبابية لبلدة محلية",
        "nameEn": "Youth Needs Assessment & Local Community Development Plan",
        "role": "منسق مشاريع مجتمعية",
        "roleEn": "Community Projects Coordinator",
        "tech": "PMD, Needs Assessment, Proposal Writing, Excel",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (خطة تنموية ودراسة احتياجات شبابية لبلدة محلية) باستخدام PMD, Needs Assessment, Proposal Writing, Excel.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Youth Needs Assessment & Local Community Development Plan) leveraging PMD, Needs Assessment, Proposal Writing, Excel.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "إدارة المشاريع المجتمعية، تقييم احتياجات المجتمع المحلي، كتابة مقترحات المشاريع، تيسير الورشات واللقاءات، المناصرة والتشبيك المجتمعي",
      "tools": "أدوات تخطيط ومتابعة المشاريع، Microsoft Excel، نماذج الاستبانات والتقييم (Kobo/Forms)",
      "soft": "التيسير والقيادة المجتمعية، بناء الشراكات، التواصل مع الهيئات المحلية، التخطيط التشاركي",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Community Project Management, Local Needs Assessment, Proposal Writing, Workshop Facilitation, Advocacy & Community Networking",
      "tools": "Project Planning & Monitoring Tools, Microsoft Excel, Survey & Evaluation Tools (Kobo/Forms)",
      "soft": "Community Facilitation, Partnership Building, Local Governance Liaison, Participatory Planning",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة إدارة المشاريع التنموية (PMD) وكتابة المقترحات",
        "nameEn": "Development Project Management (PMD) & Proposal Writing Certificate",
        "issuer": "أكاديمية العمل الأهلي والتنموي",
        "issuerEn": "Civil Society & Development Academy",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال تنمية المجتمع المحلي.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Local Community Development.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "childcare": {
    "id": "childcare",
    "programId": "B11",
    "groupKey": "bac_social",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B11",
      "program_name_ar": "رعاية الطفل",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية التنمية الاجتماعية والأسرية",
    "collegeEn": "Faculty of Social & Family Development",
    "majorAr": "رعاية الطفل",
    "majorEn": "Child Care & Development",
    "nameAr": "سجى حسن التميمي",
    "nameEn": "Saja Hasan Al-Tamimi",
    "titleAr": "أخصائية رعاية طفولة مبكرة ومنسقة أنشطة أطفال",
    "titleEn": "Early Childhood Care Specialist & Activities Coordinator",
    "email": "childcare@example.com",
    "phone": "0592187209",
    "cityAr": "غزة",
    "cityEn": "Gaza",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/childcare-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريجة في تخصص رعاية الطفل من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في فهم مراحل نمو وتطور الطفل و تخطيط الأنشطة التعليمية باللعب. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على خطط الأنشطة التفاعلية لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Child Care & Development from Al-Quds Open University with strong academic and hands-on competence in Child Growth & Development and Play-Based Activity Planning. Completed an applied capstone project and applies Interactive Activity Plans to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع غزة",
        "schoolEn": "Al-Quds Open University — Gaza Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "رعاية الطفل",
        "majorEn": "Child Care & Development",
        "year": "2022 – 2026",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "نمو الطفل وتطوره، الطفولة المبكرة، التعلم باللعب، حماية الطفل، التغذية الصحية للأطفال، إرشاد الأسرة",
        "coursesEn": "Child Development, Early Childhood Care, Play-Based Learning, Child Protection, Child Nutrition, Family Guidance"
      }
    ],
    "experience": [
      {
        "company": "مركز طفولة وروضة أطفال في قلقيلية",
        "companyEn": "Early Childhood Center & Kindergarten in Qalqilya",
        "role": "متدربة رعاية طفولة وأنشطة تعليمية",
        "roleEn": "Early Childhood Care & Activities Intern",
        "city": "غزة، فلسطين",
        "cityEn": "Gaza, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام فهم مراحل نمو وتطور الطفل وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف خطط الأنشطة التفاعلية في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core child growth & development workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Interactive Activity Plans to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "حقيبة أنشطة إثرائية باللعب لتنمية المهارات الحركية واللغوية للأطفال",
        "nameEn": "Play-Based Enrichment Toolkit for Early Motor & Language Development",
        "role": "أخصائية رعاية طفولة مبكرة",
        "roleEn": "Early Childhood Care Specialist",
        "tech": "Activity Design, Observation Logs, Child Protection",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (حقيبة أنشطة إثرائية باللعب لتنمية المهارات الحركية واللغوية للأطفال) باستخدام Activity Design, Observation Logs, Child Protection.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Play-Based Enrichment Toolkit for Early Motor & Language Development) leveraging Activity Design, Observation Logs, Child Protection.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "فهم مراحل نمو وتطور الطفل، تخطيط الأنشطة التعليمية باللعب، سلامة وحماية الطفل، التواصل البناء مع الأهل، الملاحظة والتقييم النمائي",
      "tools": "خطط الأنشطة التفاعلية، سجلات الملاحظة اليومية، تصميم الوسائل التعليمية اليدوية",
      "soft": "الصبر والمرونة، التواصل مع الأطفال والأسر، الإبداع التربوي، العمل بروح الفريق",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Child Growth & Development, Play-Based Activity Planning, Child Safety & Protection, Parent Engagement, Developmental Observation",
      "tools": "Interactive Activity Plans, Daily Observation Logs, Hands-On Educational Aids Design",
      "soft": "Patience & Adaptability, Child & Family Communication, Pedagogical Creativity, Teamwork",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة الإسعافات الأولية للأطفال وحماية الطفولة المبكرة",
        "nameEn": "Pediatric First Aid & Early Childhood Protection Certificate",
        "issuer": "مركز تدريب الطفولة والأسرة",
        "issuerEn": "Childhood & Family Training Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال رعاية الطفل.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Child Care & Development.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "business_admin": {
    "id": "business_admin",
    "programId": "B12",
    "groupKey": "bac_admin",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B12",
      "program_name_ar": "إدارة الأعمال",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم الإدارية والاقتصادية",
    "collegeEn": "Faculty of Administrative & Economic Sciences",
    "majorAr": "إدارة الأعمال",
    "majorEn": "Business Administration",
    "nameAr": "معاذ ناصر عبيد",
    "nameEn": "Moath Nasser Obeid",
    "titleAr": "منسق عمليات إدارية ومساعد إدارة أعمال",
    "titleEn": "Operations Coordinator & Business Administration Assistant",
    "email": "business-admin@example.com",
    "phone": "0592195128",
    "cityAr": "رام الله",
    "cityEn": "Ramallah",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/business-admin-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص إدارة الأعمال من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في التخطيط والتنظيم الإداري و تنسيق فرق العمل. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على Microsoft Excel لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Business Administration from Al-Quds Open University with strong academic and hands-on competence in Administrative Planning & Organization and Team Coordination. Completed an applied capstone project and applies Microsoft Excel to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع رام الله",
        "schoolEn": "Al-Quds Open University — Ramallah Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "إدارة الأعمال",
        "majorEn": "Business Administration",
        "year": "2022 – 2026",
        "gpa": "89.1% (ممتاز)",
        "gpaEn": "89.1% (Excellent)",
        "courses": "مبادئ الإدارة، السلوك التنظيمي، إدارة العمليات، إدارة الموارد البشرية، الإدارة الاستراتيجية، ريادة الأعمال",
        "coursesEn": "Principles of Management, Organizational Behavior, Operations Management, HRM, Strategic Management, Entrepreneurship"
      }
    ],
    "experience": [
      {
        "company": "شركة تجارية وإدارية في رام الله",
        "companyEn": "Commercial & Services Company in Ramallah",
        "role": "متدرب تنسيق إداري وعمليات",
        "roleEn": "Business Operations & Admin Intern",
        "city": "رام الله، فلسطين",
        "cityEn": "Ramallah, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام التخطيط والتنظيم الإداري وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف Microsoft Excel في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core administrative planning & organization workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Microsoft Excel to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "خطة عمل ودراسة جدوى وتحليل أداء تشغيلي لمشروع تجاري محلي",
        "nameEn": "Business Plan, Feasibility Study & Operational Analysis for a Local Venture",
        "role": "منسق عمليات إدارية",
        "roleEn": "Operations Coordinator",
        "tech": "Excel, PowerPoint, Business Planning, KPI Tracking",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (خطة عمل ودراسة جدوى وتحليل أداء تشغيلي لمشروع تجاري محلي) باستخدام Excel, PowerPoint, Business Planning, KPI Tracking.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Business Plan, Feasibility Study & Operational Analysis for a Local Venture) leveraging Excel, PowerPoint, Business Planning, KPI Tracking.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "التخطيط والتنظيم الإداري، تنسيق فرق العمل، مبادئ التسويق والمالية، تحليل العمليات التجارية، إعداد خطط العمل ودراسات الجدوى",
      "tools": "Microsoft Excel، PowerPoint، Word، أنظمة إدارة المهام والمبيعات",
      "soft": "القيادة التنظيمية، التفاوض، خدمة العملاء، اتخاذ القرار وإدارة الوقت",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Administrative Planning & Organization, Team Coordination, Marketing & Finance Fundamentals, Business Operations Analysis, Feasibility Studies",
      "tools": "Microsoft Excel, PowerPoint, Word, Task & Sales Management Tools",
      "soft": "Organizational Leadership, Negotiation, Customer Service, Decision Making & Time Management",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة إدارة المشاريع وخدمة العملاء والمهارات الإدارية",
        "nameEn": "Project Management & Customer Operations Certificate",
        "issuer": "مركز تطوير الأعمال والإدارة",
        "issuerEn": "Business & Management Development Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال إدارة الأعمال.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Business Administration.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "accounting": {
    "id": "accounting",
    "programId": "B13",
    "groupKey": "bac_admin",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B13",
      "program_name_ar": "المحاسبة",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم الإدارية والاقتصادية",
    "collegeEn": "Faculty of Administrative & Economic Sciences",
    "majorAr": "المحاسبة",
    "majorEn": "Accounting",
    "nameAr": "شهد وليد البيطار",
    "nameEn": "Shahd Walid Al-Bitar",
    "titleAr": "محاسب مالي ومساعد تدقيق حسابات",
    "titleEn": "Financial Accountant & Audit Assistant",
    "email": "accounting@example.com",
    "phone": "0592203047",
    "cityAr": "الخليل",
    "cityEn": "Hebron",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/accounting-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريجة في تخصص المحاسبة من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في إعداد القيود اليومية والتقارير المالية و ضريبة القيمة المضافة والامتثال الضريبي. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على برامج المحاسبة (ERP وأنظمة المحاسبة المحلية) لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Accounting from Al-Quds Open University with strong academic and hands-on competence in Journal Entries & Financial Reporting and VAT & Tax Compliance. Completed an applied capstone project and applies Accounting ERP & Local Accounting Software to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع الخليل",
        "schoolEn": "Al-Quds Open University — Hebron Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "المحاسبة",
        "majorEn": "Accounting",
        "year": "2022 – 2026",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "المحاسبة المالية المتقدمة، معايير المحاسبة الدولية IFRS، تدقيق الحسابات، محاسبة التكاليف، المحاسبة الضريبية، نظم المعلومات المحاسبية",
        "coursesEn": "Advanced Financial Accounting, IFRS Standards, Auditing, Cost Accounting, Tax Accounting, Accounting Information Systems"
      }
    ],
    "experience": [
      {
        "company": "مكتب تدقيق حسابات واستشارات مالية في الخليل",
        "companyEn": "Auditing & Financial Advisory Office in Hebron",
        "role": "متدربة محاسبة مالية وتدقيق حسابات",
        "roleEn": "Financial Accounting & Audit Intern",
        "city": "الخليل، فلسطين",
        "cityEn": "Hebron, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام إعداد القيود اليومية والتقارير المالية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف برامج المحاسبة (ERP وأنظمة المحاسبة المحلية) في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core journal entries & financial reporting workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Accounting ERP & Local Accounting Software to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد قوائم مالية كاملة وتحليل نسب مالية لشركة تجارية",
        "nameEn": "Full Financial Statements Preparation & Financial Ratio Analysis",
        "role": "محاسب مالي",
        "roleEn": "Financial Accountant",
        "tech": "Excel, ERP Accounting, IFRS, Bank Reconciliation",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد قوائم مالية كاملة وتحليل نسب مالية لشركة تجارية) باستخدام Excel, ERP Accounting, IFRS, Bank Reconciliation.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Full Financial Statements Preparation & Financial Ratio Analysis) leveraging Excel, ERP Accounting, IFRS, Bank Reconciliation.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "إعداد القيود اليومية والتقارير المالية، ضريبة القيمة المضافة والامتثال الضريبي، أساسيات التدقيق المالي، التسويات البنكية، إدارة الذمم والرواتب",
      "tools": "برامج المحاسبة (ERP وأنظمة المحاسبة المحلية)، Microsoft Excel المتقدم (الجداول المحورية والمعادلات المالية)",
      "soft": "الدقة الرقمية العالية، النزاهة والسرية المالية، التنظيم، الالتزام بالمواعيد الختامية",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Journal Entries & Financial Reporting, VAT & Tax Compliance, Auditing Fundamentals, Bank Reconciliations, Receivables & Payroll Accounting",
      "tools": "Accounting ERP & Local Accounting Software, Advanced Microsoft Excel (PivotTables & Financial Formulas)",
      "soft": "High Numerical Accuracy, Financial Integrity, Organization, Deadline Discipline",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة المحاسبة المحوسبة والضرائب الفلسطينية",
        "nameEn": "Computerized Accounting & Palestinian Tax Compliance Course",
        "issuer": "أكاديمية المحاسبة والتدقيق المالي",
        "issuerEn": "Accounting & Auditing Training Academy",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال المحاسبة.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Accounting.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "banking_finance": {
    "id": "banking_finance",
    "programId": "B14",
    "groupKey": "bac_admin",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B14",
      "program_name_ar": "العلوم المالية والمصرفية",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم الإدارية والاقتصادية",
    "collegeEn": "Faculty of Administrative & Economic Sciences",
    "majorAr": "العلوم المالية والمصرفية",
    "majorEn": "Finance & Banking Sciences",
    "nameAr": "أنس سمير جرار",
    "nameEn": "Anas Samir Jarrar",
    "titleAr": "محلل مالي مبتدئ وموظف خدمات مصرفية وائتمان",
    "titleEn": "Junior Financial Analyst & Banking Credit Officer",
    "email": "banking-finance@example.com",
    "phone": "0592210966",
    "cityAr": "نابلس",
    "cityEn": "Nablus",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/banking-finance-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص العلوم المالية والمصرفية من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في التحليل المالي وتقييم الأداء و أساسيات الائتمان وإدارة المخاطر المصرفية. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على Microsoft Excel للتحليل المالي لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Finance & Banking Sciences from Al-Quds Open University with strong academic and hands-on competence in Financial Analysis and Credit Evaluation & Banking Risk Fundamentals. Completed an applied capstone project and applies Microsoft Excel Financial Modeling to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع نابلس",
        "schoolEn": "Al-Quds Open University — Nablus Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "العلوم المالية والمصرفية",
        "majorEn": "Finance & Banking Sciences",
        "year": "2022 – 2026",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "إدارة المصارف، التحليل المالي، الأسواق والمؤسسات المالية، الائتمان المصرفي، إدارة المخاطر المالية، التمويل الإسلامي",
        "coursesEn": "Bank Management, Financial Analysis, Financial Markets, Banking Credit, Financial Risk Management, Islamic Finance"
      }
    ],
    "experience": [
      {
        "company": "مؤسسة تمويل وخدمات مالية في نابلس",
        "companyEn": "Financial Services & Microfinance Institution in Nablus",
        "role": "متدرب ائتمان وعمليات مصرفية",
        "roleEn": "Credit & Banking Operations Intern",
        "city": "نابلس، فلسطين",
        "cityEn": "Nablus, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام التحليل المالي وتقييم الأداء وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف Microsoft Excel للتحليل المالي في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core financial analysis workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Microsoft Excel Financial Modeling to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "دراسة تحليل ائتماني وتقييم مؤشرات الأداء لمؤسسة إقراض محلية",
        "nameEn": "Credit Analysis & Performance Evaluation Study for a Local Lending Institution",
        "role": "محلل مالي مبتدئ",
        "roleEn": "Junior Financial Analyst",
        "tech": "Financial Ratios, Excel, Credit Risk Analysis",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (دراسة تحليل ائتماني وتقييم مؤشرات الأداء لمؤسسة إقراض محلية) باستخدام Financial Ratios, Excel, Credit Risk Analysis.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Credit Analysis & Performance Evaluation Study for a Local Lending Institution) leveraging Financial Ratios, Excel, Credit Risk Analysis.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "التحليل المالي وتقييم الأداء، أساسيات الائتمان وإدارة المخاطر المصرفية، العمليات المصرفية وخدمة العملاء، أساسيات الامتثال ومكافحة غسل الأموال",
      "tools": "Microsoft Excel للتحليل المالي، أنظمة البنوك والتمويل، أدوات إعداد التقارير المالية",
      "soft": "الدقة التحليلية، لباقة خدمة العملاء، الأمانة المهنية، العمل تحت الضغط",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Financial Analysis, Credit Evaluation & Banking Risk Fundamentals, Banking Operations & Client Service, Compliance & AML Basics",
      "tools": "Microsoft Excel Financial Modeling, Banking Operations Systems, Financial Reporting Tools",
      "soft": "Analytical Rigor, Client Service Etiquette, Professional Integrity, Working Under Pressure",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة مبادئ العمل المصرفي ومكافحة غسل الأموال (AML)",
        "nameEn": "Banking Operations & Anti-Money Laundering (AML) Course",
        "issuer": "معهد الدراسات المصرفية والمالية",
        "issuerEn": "Banking & Financial Studies Institute",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال العلوم المالية والمصرفية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Finance & Banking Sciences.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "digital_marketing": {
    "id": "digital_marketing",
    "programId": "B15",
    "groupKey": "bac_admin",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B15",
      "program_name_ar": "التسويق الرقمي",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم الإدارية والاقتصادية",
    "collegeEn": "Faculty of Administrative & Economic Sciences",
    "majorAr": "التسويق الرقمي",
    "majorEn": "Digital Marketing",
    "nameAr": "بيان نبيل صلاح",
    "nameEn": "Bayan Nabil Salah",
    "titleAr": "أخصائي تسويق رقمي وإدارة حملات ومحتوى",
    "titleEn": "Digital Marketing & Campaigns Specialist",
    "email": "digital-marketing@example.com",
    "phone": "0592218885",
    "cityAr": "بيت لحم",
    "cityEn": "Bethlehem",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/digital-marketing-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريجة في تخصص التسويق الرقمي من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في إدارة الإعلانات المدفوعة و تحسين محركات البحث (SEO). أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على Meta Ads Manager لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Digital Marketing from Al-Quds Open University with strong academic and hands-on competence in Paid Advertising and Search Engine Optimization (SEO). Completed an applied capstone project and applies Meta Ads Manager to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع بيت لحم",
        "schoolEn": "Al-Quds Open University — Bethlehem Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "التسويق الرقمي",
        "majorEn": "Digital Marketing",
        "year": "2022 – 2026",
        "gpa": "89.1% (ممتاز)",
        "gpaEn": "89.1% (Excellent)",
        "courses": "التسويق الرقمي، سلوك المستهلك الإلكتروني، استراتيجيات التواصل الاجتماعي، تحليلات الويب، التجارة الإلكترونية، إدارة العلامة التجارية",
        "coursesEn": "Digital Marketing, Online Consumer Behavior, Social Media Strategy, Web Analytics, E-Commerce, Brand Management"
      }
    ],
    "experience": [
      {
        "company": "وكالة إعلان وتسويق رقمي في رام الله",
        "companyEn": "Digital Marketing Agency in Ramallah",
        "role": "متدربة تسويق رقمي وإدارة حسابات",
        "roleEn": "Digital Marketing & Social Media Intern",
        "city": "بيت لحم، فلسطين",
        "cityEn": "Bethlehem, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام إدارة الإعلانات المدفوعة وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف Meta Ads Manager في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core paid advertising workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Meta Ads Manager to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "استراتيجية تسويق رقمي وحملة إعلانية متكاملة لمتجر محلي",
        "nameEn": "Integrated Digital Marketing Strategy & Paid Campaign for a Local Store",
        "role": "أخصائي تسويق رقمي",
        "roleEn": "Digital Marketing",
        "tech": "Meta Ads, Google Analytics, SEO, Canva",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (استراتيجية تسويق رقمي وحملة إعلانية متكاملة لمتجر محلي) باستخدام Meta Ads, Google Analytics, SEO, Canva.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Integrated Digital Marketing Strategy & Paid Campaign for a Local Store) leveraging Meta Ads, Google Analytics, SEO, Canva.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "إدارة الإعلانات المدفوعة، تحسين محركات البحث (SEO)، تحليل أداء الحملات الرقمية، كتابة المحتوى التسويقي، التسويق عبر البريد الإلكتروني ومنصات التواصل",
      "tools": "Meta Ads Manager، Google Analytics، Canva، Google Search Console، أدوات جدولة المحتوى",
      "soft": "الإبداع التسويقي، قراءة البيانات، سرعة الاستجابة للجمهور، إدارة الحملات",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Paid Advertising, Search Engine Optimization (SEO), Campaign Analytics, Marketing Copywriting, Email & Social Media Marketing",
      "tools": "Meta Ads Manager, Google Analytics, Canva, Google Search Console, Content Scheduling Tools",
      "soft": "Marketing Creativity, Data Interpretation, Audience Engagement, Campaign Execution",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة أساسيات التسويق الرقمي وتحليلات الحملات",
        "nameEn": "Digital Marketing Fundamentals & Analytics Certificate",
        "issuer": "أكاديمية التسويق الرقمي والإعلام",
        "issuerEn": "Digital Marketing Training Academy",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال التسويق الرقمي.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Digital Marketing.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "health_admin": {
    "id": "health_admin",
    "programId": "B16",
    "groupKey": "bac_admin",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B16",
      "program_name_ar": "الإدارة الصحية",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم الإدارية والاقتصادية",
    "collegeEn": "Faculty of Administrative & Economic Sciences",
    "majorAr": "الإدارة الصحية",
    "majorEn": "Health Management",
    "nameAr": "لؤي إبراهيم بركات",
    "nameEn": "Loay Ibrahim Barakat",
    "titleAr": "منسق خدمات صحية ومساعد إدارة جودة المستشفيات",
    "titleEn": "Healthcare Services Coordinator & Hospital Quality Assistant",
    "email": "health-admin@example.com",
    "phone": "0592226804",
    "cityAr": "جنين",
    "cityEn": "Jenin",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/health-admin-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص الإدارة الصحية من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في إدارة المرافق والعيادات الصحية و تنظيم السجلات الطبية. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على أنظمة السجلات الصحية الإلكترونية (HIS) لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Health Management from Al-Quds Open University with strong academic and hands-on competence in Healthcare Facility Administration and Medical Records Organization. Completed an applied capstone project and applies Hospital Information Systems (HIS) to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع جنين",
        "schoolEn": "Al-Quds Open University — Jenin Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "الإدارة الصحية",
        "majorEn": "Health Management",
        "year": "2022 – 2026",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "إدارة المستشفيات، جودة الخدمات الصحية، السجلات الطبية، اقتصاديات الصحة، التأمين الصحي، السلامة المهنية في المرافق الصحية",
        "coursesEn": "Hospital Administration, Healthcare Quality, Medical Records, Health Economics, Health Insurance, Healthcare Occupational Safety"
      }
    ],
    "experience": [
      {
        "company": "مركز طبي ومستشفى أهلي في الخليل",
        "companyEn": "Community Medical Center & Hospital in Hebron",
        "role": "متدرب إدارة خدمات صحية وتسجيل مرضى",
        "roleEn": "Healthcare Operations & Patient Registration Intern",
        "city": "جنين، فلسطين",
        "cityEn": "Jenin, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام إدارة المرافق والعيادات الصحية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أنظمة السجلات الصحية الإلكترونية (HIS) في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core healthcare facility administration workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Hospital Information Systems (HIS) to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "دراسة رضا المرضى وتحسين تدفق الانتظار في عيادة خارجية",
        "nameEn": "Patient Satisfaction Study & Outpatient Waiting-Flow Improvement",
        "role": "منسق خدمات صحية",
        "roleEn": "Healthcare Services Coordinator",
        "tech": "HIS, Quality Metrics, Excel, Patient Flow Analysis",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (دراسة رضا المرضى وتحسين تدفق الانتظار في عيادة خارجية) باستخدام HIS, Quality Metrics, Excel, Patient Flow Analysis.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Patient Satisfaction Study & Outpatient Waiting-Flow Improvement) leveraging HIS, Quality Metrics, Excel, Patient Flow Analysis.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "إدارة المرافق والعيادات الصحية، تنظيم السجلات الطبية، معايير الجودة وسلامة المرضى، تنسيق المواعيد، أساسيات التأمين الصحي والفوترة",
      "tools": "أنظمة السجلات الصحية الإلكترونية (HIS)، Microsoft Excel، نماذج تقييم رضا المرضى",
      "soft": "اللباقة والرحمة في التعامل، الدقة التنظيمية، السرية الطبية، إدارة ضغط العمل",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Healthcare Facility Administration, Medical Records Organization, Patient Safety & Quality Standards, Scheduling Coordination, Health Insurance Basics",
      "tools": "Hospital Information Systems (HIS), Microsoft Excel, Patient Satisfaction Survey Tools",
      "soft": "Compassionate Communication, Organizational Precision, Medical Confidentiality, Stress Management",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة إدارة الجودة الصحية وسلامة المرضى",
        "nameEn": "Healthcare Quality Management & Patient Safety Course",
        "issuer": "مركز التدريب الإداري والصحي",
        "issuerEn": "Health Administration Training Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الإدارة الصحية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Health Management.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "tourism_admin": {
    "id": "tourism_admin",
    "programId": "B17",
    "groupKey": "bac_admin",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B17",
      "program_name_ar": "الإدارة السياحية التطبيقية",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم الإدارية والاقتصادية",
    "collegeEn": "Faculty of Administrative & Economic Sciences",
    "majorAr": "الإدارة السياحية التطبيقية",
    "majorEn": "Applied Tourism Management",
    "nameAr": "ملاك خليل الشريف",
    "nameEn": "Malak Khalil Al-Sharif",
    "titleAr": "منسق برامج سياحية وحجوزات وخدمات ضيافة",
    "titleEn": "Tourism Programs, Reservations & Hospitality Coordinator",
    "email": "tourism-admin@example.com",
    "phone": "0592234723",
    "cityAr": "طولكرم",
    "cityEn": "Tulkarm",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/tourism-admin-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريجة في تخصص الإدارة السياحية التطبيقية من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في تنظيم البرامج والرحلات السياحية و خدمة العملاء والضيافة. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على أنظمة الحجوزات السياحية (GDS) لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Applied Tourism Management from Al-Quds Open University with strong academic and hands-on competence in Tour Program Planning and Hospitality & Guest Services. Completed an applied capstone project and applies Travel Reservation Systems (GDS) to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع طولكرم",
        "schoolEn": "Al-Quds Open University — Tulkarm Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "الإدارة السياحية التطبيقية",
        "majorEn": "Applied Tourism Management",
        "year": "2022 – 2026",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "إدارة مكاتب السياحة والسفر، التسويق السياحي، إدارة الضيافة والفنادق، السياحة الثقافية والتراثية، أنظمة الحجز الإلكتروني",
        "coursesEn": "Travel Agency Management, Tourism Marketing, Hospitality & Hotel Operations, Cultural Heritage Tourism, E-Booking Systems"
      }
    ],
    "experience": [
      {
        "company": "مكتب سياحة وسفر في بيت لحم",
        "companyEn": "Travel & Tourism Agency in Bethlehem",
        "role": "متدربة حجوزات وتنسيق رحلات سياحية",
        "roleEn": "Tour Coordination & Reservations Intern",
        "city": "طولكرم، فلسطين",
        "cityEn": "Tulkarm, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام تنظيم البرامج والرحلات السياحية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أنظمة الحجوزات السياحية (GDS) في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core tour program planning workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Travel Reservation Systems (GDS) to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تطوير مسار سياحي ثقافي وتراثي داخلي مع برنامج حجوزات متكامل",
        "nameEn": "Domestic Cultural Heritage Trail & Integrated Tour Itinerary Plan",
        "role": "منسق برامج سياحية",
        "roleEn": "Tourism Programs, Reservations",
        "tech": "GDS Booking, Itinerary Design, Tourism Marketing",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تطوير مسار سياحي ثقافي وتراثي داخلي مع برنامج حجوزات متكامل) باستخدام GDS Booking, Itinerary Design, Tourism Marketing.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Domestic Cultural Heritage Trail & Integrated Tour Itinerary Plan) leveraging GDS Booking, Itinerary Design, Tourism Marketing.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تنظيم البرامج والرحلات السياحية، خدمة العملاء والضيافة، إدارة الحجوزات الفندقية وتذاكر السفر، التسويق السياحي التراثي، التواصل متعدد اللغات",
      "tools": "أنظمة الحجوزات السياحية (GDS)، برامج تنظيم الرحلات، Microsoft Office، Canva للترويج السياحي",
      "soft": "اللباقة والضيافة، حل المشكلات الميدانية، الوعي الثقافي والتراثي، التنظيم الدقيق",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Tour Program Planning, Hospitality & Guest Services, Hotel & Travel Reservations, Heritage Tourism Marketing, Multilingual Communication",
      "tools": "Travel Reservation Systems (GDS), Itinerary Planning Tools, Microsoft Office, Canva",
      "soft": "Hospitality Etiquette, On-Site Problem Solving, Cultural & Heritage Awareness, Detail Orientation",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة أنظمة الحجوزات السياحية وإدارة الضيافة",
        "nameEn": "Travel Reservation Systems & Hospitality Management Course",
        "issuer": "معهد التدريب السياحي والفندقي",
        "issuerEn": "Tourism & Hospitality Training Institute",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الإدارة السياحية التطبيقية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Applied Tourism Management.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "insurance": {
    "id": "insurance",
    "programId": "B18",
    "groupKey": "bac_admin",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B18",
      "program_name_ar": "علوم التأمين",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم الإدارية والاقتصادية",
    "collegeEn": "Faculty of Administrative & Economic Sciences",
    "majorAr": "علوم التأمين",
    "majorEn": "Insurance Sciences",
    "nameAr": "إياد جمال عودة",
    "nameEn": "Eyad Jamal Odeh",
    "titleAr": "منسق وثائق تأمين ومقيّم مطالبات مبتدئ",
    "titleEn": "Insurance Policy Coordinator & Junior Claims Assessor",
    "email": "insurance@example.com",
    "phone": "0592242642",
    "cityAr": "قلقيلية",
    "cityEn": "Qalqilya",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/insurance-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص علوم التأمين من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في أنواع التأمين (مركبات و صحي. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على أنظمة إدارة وثائق التأمين لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Insurance Sciences from Al-Quds Open University with strong academic and hands-on competence in Insurance Lines (Motor and Health. Completed an applied capstone project and applies Insurance Policy Management Systems to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع قلقيلية",
        "schoolEn": "Al-Quds Open University — Qalqilya Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "علوم التأمين",
        "majorEn": "Insurance Sciences",
        "year": "2022 – 2026",
        "gpa": "89.1% (ممتاز)",
        "gpaEn": "89.1% (Excellent)",
        "courses": "مبادئ التأمين، إدارة المخاطر، تأمين الممتلكات والمسؤوليات، التأمين الصحي والاجتماعي، تسوية المطالبات، التشريعات التأمينية",
        "coursesEn": "Principles of Insurance, Risk Management, Property & Liability Insurance, Health Insurance, Claims Settlement, Insurance Law"
      }
    ],
    "experience": [
      {
        "company": "شركة تأمين وخدمات مالية في رام الله",
        "companyEn": "Insurance & Financial Services Company in Ramallah",
        "role": "متدرب مطالبات ووثائق تأمين",
        "roleEn": "Insurance Claims & Policies Intern",
        "city": "قلقيلية، فلسطين",
        "cityEn": "Qalqilya, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام أنواع التأمين (مركبات وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أنظمة إدارة وثائق التأمين في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core insurance lines (motor workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Insurance Policy Management Systems to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تحليل بيانات مطالبات المركبات ودراسة اتجاهات سوق التأمين المحلي",
        "nameEn": "Motor Claims Analytics & Local Insurance Market Study",
        "role": "منسق",
        "roleEn": "Insurance Policy Coordinator",
        "tech": "Excel, Risk Assessment, Claims Workflow",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تحليل بيانات مطالبات المركبات ودراسة اتجاهات سوق التأمين المحلي) باستخدام Excel, Risk Assessment, Claims Workflow.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Motor Claims Analytics & Local Insurance Market Study) leveraging Excel, Risk Assessment, Claims Workflow.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "أنواع التأمين (مركبات، صحي، ممتلكات، حياة)، تقييم المخاطر والاكتتاب الأساسي، معالجة وتدقيق المطالبات، خدمة المؤمَّن لهم، متابعة الوثائق والتجديدات",
      "tools": "أنظمة إدارة وثائق التأمين، Microsoft Excel، قواعد بيانات المطالبات",
      "soft": "التحليل الدقيق للمخاطر، التفاوض، الأمانة المهنية، خدمة العملاء بوضوح",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Insurance Lines (Motor, Health, Property, Life), Risk Assessment & Basic Underwriting, Claims Processing & Review, Policyholder Service, Renewals",
      "tools": "Insurance Policy Management Systems, Microsoft Excel, Claims Tracking Databases",
      "soft": "Risk Analysis Rigor, Negotiation, Ethical Accountability, Clear Client Service",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة مبادئ التأمين وإدارة المخاطر وتسوية المطالبات",
        "nameEn": "Insurance Fundamentals, Risk Management & Claims Course",
        "issuer": "أكاديمية التأمين والعلوم المالية",
        "issuerEn": "Insurance & Financial Academy",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال علوم التأمين.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Insurance Sciences.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "public_admin": {
    "id": "public_admin",
    "programId": "B19",
    "groupKey": "bac_admin",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B19",
      "program_name_ar": "الإدارة والسياسات العامة",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم الإدارية والاقتصادية",
    "collegeEn": "Faculty of Administrative & Economic Sciences",
    "majorAr": "الإدارة والسياسات العامة",
    "majorEn": "Public Administration & Public Policy",
    "nameAr": "باسل عادل الخطيب",
    "nameEn": "Basel Adel Al-Khatib",
    "titleAr": "منسق إداري وباحث سياسات عامة مبتدئ",
    "titleEn": "Public Administration Coordinator & Junior Policy Researcher",
    "email": "public-admin@example.com",
    "phone": "0592250561",
    "cityAr": "أريحا",
    "cityEn": "Jericho",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/public-admin-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص الإدارة والسياسات العامة من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في تحليل السياسات العامة و إعداد التقارير والأوراق الإدارية. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على Microsoft Word وExcel لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Public Administration & Public Policy from Al-Quds Open University with strong academic and hands-on competence in Public Policy Analysis and Administrative Reporting. Completed an applied capstone project and applies Microsoft Word & Excel to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع أريحا",
        "schoolEn": "Al-Quds Open University — Jericho Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "الإدارة والسياسات العامة",
        "majorEn": "Public Administration & Public Policy",
        "year": "2022 – 2026",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "مبادئ الإدارة العامة، تحليل السياسات العامة، الإدارة المحلية والبلديات، القانون الإداري، المالية العامة والموازنات، الحوكمة الرشيدة",
        "coursesEn": "Public Administration, Public Policy Analysis, Local Governance, Administrative Law, Public Finance & Budgeting, Good Governance"
      }
    ],
    "experience": [
      {
        "company": "بلدية وهيئة محلية في نابلس",
        "companyEn": "Municipality & Local Governance Body in Nablus",
        "role": "متدرب إدارة عامة ومتابعة خدمات",
        "roleEn": "Public Administration & Services Intern",
        "city": "أريحا، فلسطين",
        "cityEn": "Jericho, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام تحليل السياسات العامة وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف Microsoft Word وExcel في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core public policy analysis workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Microsoft Word & Excel to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "ورقة سياسات وتقييم كفاءة تقديم الخدمات الإدارية في هيئة محلية",
        "nameEn": "Policy Brief & Public Service Delivery Assessment for a Local Authority",
        "role": "منسق إداري",
        "roleEn": "Public Administration Coordinator",
        "tech": "Policy Analysis, Administrative Reporting, Excel",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (ورقة سياسات وتقييم كفاءة تقديم الخدمات الإدارية في هيئة محلية) باستخدام Policy Analysis, Administrative Reporting, Excel.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Policy Brief & Public Service Delivery Assessment for a Local Authority) leveraging Policy Analysis, Administrative Reporting, Excel.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تحليل السياسات العامة، إعداد التقارير والأوراق الإدارية، مبادئ الإدارة العامة والحوكمة، أساسيات القانون الإداري، التخطيط المؤسسي وتقييم الخدمات",
      "tools": "Microsoft Word وExcel، أدوات تحليل السياسات والاستبانات، قواعد البيانات الإدارية",
      "soft": "الكتابة الرسمية المتقنة، التحليل المؤسسي، الشفافية والنزاهة، التنسيق بين الدوائر",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Public Policy Analysis, Administrative Reporting, Public Governance & Administration, Administrative Law Basics, Institutional Planning",
      "tools": "Microsoft Word & Excel, Policy Analysis & Survey Tools, Administrative Databases",
      "soft": "Formal Policy Writing, Institutional Analysis, Integrity & Transparency, Inter-Departmental Liaison",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة الإدارة الحكومية وكتابة أوراق السياسات العامة",
        "nameEn": "Public Sector Management & Policy Brief Writing Course",
        "issuer": "معهد الإدارة العامة والسياسات",
        "issuerEn": "Institute of Public Administration & Policy",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الإدارة والسياسات العامة.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Public Administration & Public Policy.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "digital_biz": {
    "id": "digital_biz",
    "programId": "B20",
    "groupKey": "bac_admin",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B20",
      "program_name_ar": "إدارة الأعمال الرقمية",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم الإدارية والاقتصادية",
    "collegeEn": "Faculty of Administrative & Economic Sciences",
    "majorAr": "إدارة الأعمال الرقمية",
    "majorEn": "Digital Business Management",
    "nameAr": "جهاد منير النجار",
    "nameEn": "Jihad Munir Al-Najjar",
    "titleAr": "محلل أعمال رقمية ومنسق تجارة إلكترونية",
    "titleEn": "Digital Business Analyst & E-Commerce Coordinator",
    "email": "digital-biz@example.com",
    "phone": "0592258480",
    "cityAr": "سلفيت",
    "cityEn": "Salfit",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/digital-biz-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص إدارة الأعمال الرقمية من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في إدارة عمليات التجارة الإلكترونية و أدوات التحول الرقمي للمؤسسات. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على منصات التجارة الإلكترونية لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Digital Business Management from Al-Quds Open University with strong academic and hands-on competence in E-Commerce Operations and Digital Transformation Workflows. Completed an applied capstone project and applies E-Commerce Platforms to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع سلفيت",
        "schoolEn": "Al-Quds Open University — Salfit Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "إدارة الأعمال الرقمية",
        "majorEn": "Digital Business Management",
        "year": "2022 – 2026",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "إدارة الأعمال الإلكترونية، التحول الرقمي، تحليلات الأعمال، أنظمة المعلومات الإدارية، التسويق الإلكتروني، إدارة علاقات العملاء",
        "coursesEn": "E-Business Management, Digital Transformation, Business Analytics, MIS, Digital Marketing, Customer Relationship Management"
      }
    ],
    "experience": [
      {
        "company": "شركة تجارة إلكترونية وخدمات رقمية في رام الله",
        "companyEn": "E-Commerce & Digital Services Company in Ramallah",
        "role": "متدرب عمليات أعمال رقمية وتجارة إلكترونية",
        "roleEn": "Digital Business & E-Commerce Intern",
        "city": "سلفيت، فلسطين",
        "cityEn": "Salfit, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام إدارة عمليات التجارة الإلكترونية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف منصات التجارة الإلكترونية في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core e-commerce operations workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized E-Commerce Platforms to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "خطة تحول رقمي وإطلاق متجر إلكتروني متكامل لشركة محلية",
        "nameEn": "Digital Transformation Roadmap & E-Commerce Store Launch Plan",
        "role": "محلل أعمال رقمية",
        "roleEn": "Digital Business Analyst",
        "tech": "E-Commerce, CRM, Google Analytics, Excel",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (خطة تحول رقمي وإطلاق متجر إلكتروني متكامل لشركة محلية) باستخدام E-Commerce, CRM, Google Analytics, Excel.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Digital Transformation Roadmap & E-Commerce Store Launch Plan) leveraging E-Commerce, CRM, Google Analytics, Excel.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "إدارة عمليات التجارة الإلكترونية، أدوات التحول الرقمي للمؤسسات، تحليل بيانات العملاء والمبيعات، إدارة المنتجات الرقمية، أنظمة علاقات العملاء (CRM)",
      "tools": "منصات التجارة الإلكترونية، Google Analytics، أنظمة CRM، Microsoft Excel، Trello/Notion",
      "soft": "التفكير الريادي الرقمي، حل مشكلات الأعمال، التنسيق بين الفرق التقنية والإدارية، التركيز على تجربة العميل",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "E-Commerce Operations, Digital Transformation Workflows, Sales & Customer Analytics, Digital Product Coordination, CRM Management",
      "tools": "E-Commerce Platforms, Google Analytics, CRM Systems, Microsoft Excel, Trello/Notion",
      "soft": "Digital Entrepreneurship, Business Problem Solving, Tech-Business Liaison, Customer Experience Focus",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة إدارة التجارة الإلكترونية وتحليل بيانات الأعمال",
        "nameEn": "E-Commerce Management & Business Data Analytics Certificate",
        "issuer": "مركز ريادة الأعمال الرقمية",
        "issuerEn": "Digital Entrepreneurship Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال إدارة الأعمال الرقمية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Digital Business Management.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "elementary_edu": {
    "id": "elementary_edu",
    "programId": "B21",
    "groupKey": "bac_edu",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B21",
      "program_name_ar": "المرحلة الأساسية الأولى (معلم صف)",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم التربوية",
    "collegeEn": "Faculty of Educational Sciences",
    "majorAr": "المرحلة الأساسية الأولى (معلم صف)",
    "majorEn": "Primary Education (Grades 1–4 Class Teacher)",
    "nameAr": "سلمى سعيد العملة",
    "nameEn": "Salma Saeed Al-Amleh",
    "titleAr": "معلمة صف للمرحلة الأساسية الأولى (الصفوف 1–4)",
    "titleEn": "Primary School Class Teacher (Grades 1–4)",
    "email": "elementary-edu@example.com",
    "phone": "0592266399",
    "cityAr": "طوباس",
    "cityEn": "Tubas",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/elementary-edu-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريجة في تخصص المرحلة الأساسية الأولى (معلم صف) من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في إدارة الصف التفاعلية و تخطيط الدروس اليومية والفصلية. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على الوسائل التعليمية التفاعلية لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Primary Education (Grades 1–4 Class Teacher) from Al-Quds Open University with strong academic and hands-on competence in Interactive Classroom Management and Daily & Unit Lesson Planning. Completed an applied capstone project and applies Interactive Teaching Aids to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع طوباس",
        "schoolEn": "Al-Quds Open University — Tubas Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "المرحلة الأساسية الأولى (معلم صف)",
        "majorEn": "Primary Education (Grades 1–4 Class Teacher)",
        "year": "2022 – 2026",
        "gpa": "89.1% (ممتاز)",
        "gpaEn": "89.1% (Excellent)",
        "courses": "طرق تدريس المرحلة الأساسية، علم النفس التربوي، إدارة الصف، صعوبات التعلم المبكرة، تكنولوجيا التعليم، التربية العملية",
        "coursesEn": "Primary Teaching Methods, Educational Psychology, Classroom Management, Early Learning Difficulties, EdTech, Teaching Practicum"
      }
    ],
    "experience": [
      {
        "company": "مدرسة أساسية في الخليل",
        "companyEn": "Primary School in Hebron",
        "role": "متدربة تربية عملية (معلمة صف)",
        "roleEn": "Primary Classroom Teaching Practicum Intern",
        "city": "طوباس، فلسطين",
        "cityEn": "Tubas, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام إدارة الصف التفاعلية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف الوسائل التعليمية التفاعلية في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core interactive classroom management workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Interactive Teaching Aids to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تصميم وحدة تعليمية تفاعلية ودراسة أثر التعلم النشط في تحصيل الطلبة",
        "nameEn": "Interactive Instructional Unit & Active Learning Achievement Study",
        "role": "معلمة صف للمرحلة الأساسية الأولى (الصفوف 1–4)",
        "roleEn": "Primary School Class Teacher (Grades 1–4)",
        "tech": "Lesson Planning, Active Learning, Formative Assessment",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تصميم وحدة تعليمية تفاعلية ودراسة أثر التعلم النشط في تحصيل الطلبة) باستخدام Lesson Planning, Active Learning, Formative Assessment.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Interactive Instructional Unit & Active Learning Achievement Study) leveraging Lesson Planning, Active Learning, Formative Assessment.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "إدارة الصف التفاعلية، تخطيط الدروس اليومية والفصلية، القياس والتقويم التربوي، تعليم القراءة والكتابة والحساب المبكر، استراتيجيات التعلم النشط",
      "tools": "الوسائل التعليمية التفاعلية، PowerPoint، Canva للأنشطة الصفية، أدوات التقويم التشخيصي",
      "soft": "التواصل التربوي الدافئ، الصبر والتحفيز، مراعاة الفروق الفردية، التعاون مع أولياء الأمور",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Interactive Classroom Management, Daily & Unit Lesson Planning, Educational Assessment, Early Literacy & Numeracy Instruction, Active Learning",
      "tools": "Interactive Teaching Aids, PowerPoint, Canva Classroom Activities, Diagnostic Assessment Tools",
      "soft": "Warm Pedagogical Communication, Patience & Motivation, Differentiated Instruction, Parent Collaboration",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة استراتيجيات التعلم النشط وإدارة الصف الفاعل",
        "nameEn": "Active Learning Strategies & Classroom Management Certificate",
        "issuer": "مركز التطوير التربوي وتدريب المعلمين",
        "issuerEn": "Educational Development & Teacher Training Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال المرحلة الأساسية الأولى (معلم صف).\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Primary Education (Grades 1–4 Class Teacher).\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "islamic_edu": {
    "id": "islamic_edu",
    "programId": "B22",
    "groupKey": "bac_edu",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B22",
      "program_name_ar": "تعليم التربية الإسلامية",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم التربوية",
    "collegeEn": "Faculty of Educational Sciences",
    "majorAr": "تعليم التربية الإسلامية",
    "majorEn": "Islamic Education Teaching",
    "nameAr": "علاء يوسف موسى",
    "nameEn": "Alaa Yousef Mousa",
    "titleAr": "معلم تربية إسلامية ومناهج شرعية",
    "titleEn": "Islamic Education Teacher",
    "email": "islamic-edu@example.com",
    "phone": "0592274318",
    "cityAr": "القدس",
    "cityEn": "Jerusalem",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/islamic-edu-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص تعليم التربية الإسلامية من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في تدريس العلوم الشرعية والتربية الإسلامية و أحكام التلاوة والتجويد. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على العروض التعليمية التفاعلية لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Islamic Education Teaching from Al-Quds Open University with strong academic and hands-on competence in Islamic Studies Instruction and Quran Recitation & Tajweed. Completed an applied capstone project and applies Interactive Educational Presentations to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع القدس",
        "schoolEn": "Al-Quds Open University — Jerusalem Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "تعليم التربية الإسلامية",
        "majorEn": "Islamic Education Teaching",
        "year": "2022 – 2026",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "طرق تدريس التربية الإسلامية، التفسير وعلوم القرآن، الحديث الشريف، الفقه وأصوله، السيرة النبوية، القياس والتقويم التربوي",
        "coursesEn": "Islamic Teaching Methodology, Quranic Studies, Hadith, Islamic Jurisprudence, Prophetic Biography, Educational Evaluation"
      }
    ],
    "experience": [
      {
        "company": "مدرسة أساسية وثانوية في نابلس",
        "companyEn": "Primary & Secondary School in Nablus",
        "role": "متدرب تدريس تربية إسلامية (تربية عملية)",
        "roleEn": "Islamic Education Teaching Intern",
        "city": "القدس، فلسطين",
        "cityEn": "Jerusalem, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام تدريس العلوم الشرعية والتربية الإسلامية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف العروض التعليمية التفاعلية في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core islamic studies instruction workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Interactive Educational Presentations to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تصميم وحدة تعليمية رقمية وتوظيف الوسائط التفاعلية في تدريس التربية الإسلامية",
        "nameEn": "Digital Instructional Unit Integrating Multimedia in Islamic Education",
        "role": "معلم تربية إسلامية",
        "roleEn": "Islamic Education Teacher",
        "tech": "Lesson Design, Educational Multimedia, Assessment",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تصميم وحدة تعليمية رقمية وتوظيف الوسائط التفاعلية في تدريس التربية الإسلامية) باستخدام Lesson Design, Educational Multimedia, Assessment.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Digital Instructional Unit Integrating Multimedia in Islamic Education) leveraging Lesson Design, Educational Multimedia, Assessment.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تدريس العلوم الشرعية والتربية الإسلامية، أحكام التلاوة والتجويد، تخطيط الدروس والوحدات التعليمية، التقويم التربوي وبناء الاختبارات، القيم التربوية",
      "tools": "العروض التعليمية التفاعلية، Microsoft Word وPowerPoint، المنصات التعليمية الرقمية",
      "soft": "القدوة التربوية، فصاحة الإلقاء، إدارة الحوار الصفي، التواصل مع الطلبة والأسر",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Islamic Studies Instruction, Quran Recitation & Tajweed, Lesson & Unit Planning, Educational Assessment, Values Education",
      "tools": "Interactive Educational Presentations, Microsoft Word & PowerPoint, Digital Learning Platforms",
      "soft": "Educational Role Modeling, Clear Oratory, Classroom Dialogue Facilitation, Student & Parent Communication",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة طرائق التدريس الحديثة وأحكام التلاوة والتجويد",
        "nameEn": "Modern Teaching Methods & Tajweed Certificate",
        "issuer": "مركز التأهيل التربوي والشرعي",
        "issuerEn": "Educational & Sharia Training Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال تعليم التربية الإسلامية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Islamic Education Teaching.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "social_studies": {
    "id": "social_studies",
    "programId": "B23",
    "groupKey": "bac_edu",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B23",
      "program_name_ar": "تعليم الاجتماعيات",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم التربوية",
    "collegeEn": "Faculty of Educational Sciences",
    "majorAr": "تعليم الاجتماعيات",
    "majorEn": "Social Studies Teaching",
    "nameAr": "نضال كمال الريماوي",
    "nameEn": "Nidal Kamal Al-Rimawi",
    "titleAr": "معلم اجتماعيات (تاريخ وجغرافيا وتربية وطنية)",
    "titleEn": "Social Studies Teacher (History, Geography & Civic Education)",
    "email": "social-studies@example.com",
    "phone": "0592282237",
    "cityAr": "غزة",
    "cityEn": "Gaza",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/social-studies-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص تعليم الاجتماعيات من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في تدريس التاريخ والجغرافيا والتربية الوطنية و توظيف الخرائط والوثائق التاريخية. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على الخرائط الرقمية التفاعلية لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Social Studies Teaching from Al-Quds Open University with strong academic and hands-on competence in History and Geography & Civic Instruction. Completed an applied capstone project and applies Interactive Digital Maps to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع غزة",
        "schoolEn": "Al-Quds Open University — Gaza Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "تعليم الاجتماعيات",
        "majorEn": "Social Studies Teaching",
        "year": "2022 – 2026",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "أساليب تدريس الاجتماعيات، تاريخ فلسطين الحديث، الجغرافيا الطبيعية والبشرية، التربية المدنية، تقنيات التعليم، التربية العملية",
        "coursesEn": "Social Studies Methods, Modern History of Palestine, Physical & Human Geography, Civic Education, EdTech, Teaching Practicum"
      }
    ],
    "experience": [
      {
        "company": "مدرسة حكومية في طولكرم",
        "companyEn": "Public School in Tulkarm",
        "role": "متدرب تدريس اجتماعيات (تربية عملية)",
        "roleEn": "Social Studies Teaching Intern",
        "city": "غزة، فلسطين",
        "cityEn": "Gaza, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام تدريس التاريخ والجغرافيا والتربية الوطنية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف الخرائط الرقمية التفاعلية في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core history workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Interactive Digital Maps to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تطوير وحدة دراسية تفاعلية بالخرائط والوثائق حول التاريخ والجغرافيا المحلية",
        "nameEn": "Interactive Map & Archive Learning Unit on Local History and Geography",
        "role": "معلم اجتماعيات (تاريخ",
        "roleEn": "Social Studies Teacher (History, Geography",
        "tech": "Digital Maps, Cooperative Learning, PowerPoint",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تطوير وحدة دراسية تفاعلية بالخرائط والوثائق حول التاريخ والجغرافيا المحلية) باستخدام Digital Maps, Cooperative Learning, PowerPoint.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Interactive Map & Archive Learning Unit on Local History and Geography) leveraging Digital Maps, Cooperative Learning, PowerPoint.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تدريس التاريخ والجغرافيا والتربية الوطنية، توظيف الخرائط والوثائق التاريخية، التخطيط الدراسي، استراتيجيات التعلم التعاوني، التقويم التربوي",
      "tools": "الخرائط الرقمية التفاعلية، PowerPoint، Canva، أدوات إعداد الأنشطة والاختبارات",
      "soft": "السرد التعليمي المشوق، إدارة النقاش الصفي، التفكير النقدي، التواصل الفعال",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "History, Geography & Civic Instruction, Map & Historical Document Integration, Lesson Planning, Cooperative Learning, Assessment",
      "tools": "Interactive Digital Maps, PowerPoint, Canva, Assessment & Activity Tools",
      "soft": "Engaging Storytelling, Classroom Discussion Leadership, Critical Thinking, Effective Communication",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة التعلم النشط وتوظيف تقنيات التعليم في الاجتماعيات",
        "nameEn": "Active Learning & EdTech in Social Studies Course",
        "issuer": "مركز تدريب وتأهيل المعلمين",
        "issuerEn": "Teacher Training & Qualification Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال تعليم الاجتماعيات.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Social Studies Teaching.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "special_edu": {
    "id": "special_edu",
    "programId": "B24",
    "groupKey": "bac_edu",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B24",
      "program_name_ar": "التربية الخاصة",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم التربوية",
    "collegeEn": "Faculty of Educational Sciences",
    "majorAr": "التربية الخاصة",
    "majorEn": "Special Education",
    "nameAr": "ندى مازن عوض",
    "nameEn": "Nada Mazen Awad",
    "titleAr": "أخصائية تربية خاصة ودعم صعوبات التعلم",
    "titleEn": "Special Education Teacher & Learning Support Specialist",
    "email": "special-edu@example.com",
    "phone": "0592290156",
    "cityAr": "رام الله",
    "cityEn": "Ramallah",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/special-edu-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريجة في تخصص التربية الخاصة من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في إعداد الخطط التربوية الفردية (IEP) و استراتيجيات تعديل السلوك. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على أدوات التقييم التربوي والتشخيصي لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Special Education from Al-Quds Open University with strong academic and hands-on competence in Individualized Education Plans (IEP) and Behavior Modification. Completed an applied capstone project and applies Diagnostic Educational Assessments to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع رام الله",
        "schoolEn": "Al-Quds Open University — Ramallah Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "التربية الخاصة",
        "majorEn": "Special Education",
        "year": "2022 – 2026",
        "gpa": "89.1% (ممتاز)",
        "gpaEn": "89.1% (Excellent)",
        "courses": "مقدمة في التربية الخاصة، صعوبات التعلم، اضطراب طيف التوحد، تعديل السلوك، تصميم الخطط التربوية الفردية، التدخل المبكر",
        "coursesEn": "Intro to Special Education, Learning Disabilities, Autism Spectrum, Behavior Modification, IEP Design, Early Intervention"
      }
    ],
    "experience": [
      {
        "company": "مركز تربية خاصة ومدرسة دمج في بيت لحم",
        "companyEn": "Special Education & Inclusion Center in Bethlehem",
        "role": "متدربة تربية خاصة ودعم فردي",
        "roleEn": "Special Education & Individual Support Intern",
        "city": "رام الله، فلسطين",
        "cityEn": "Ramallah, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام إعداد الخطط التربوية الفردية (IEP) وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أدوات التقييم التربوي والتشخيصي في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core individualized education plans (iep) workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Diagnostic Educational Assessments to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد خطة تربوية فردية (IEP) وبرنامج تدخل لصعوبات القراءة والانتباه",
        "nameEn": "Individualized Education Plan (IEP) & Reading-Attention Intervention Program",
        "role": "أخصائية تربية خاصة",
        "roleEn": "Special Education Teacher",
        "tech": "IEP Design, Behavior Tracking, Multisensory Tools",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد خطة تربوية فردية (IEP) وبرنامج تدخل لصعوبات القراءة والانتباه) باستخدام IEP Design, Behavior Tracking, Multisensory Tools.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Individualized Education Plan (IEP) & Reading-Attention Intervention Program) leveraging IEP Design, Behavior Tracking, Multisensory Tools.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "إعداد الخطط التربوية الفردية (IEP)، استراتيجيات تعديل السلوك، تقييم وتشخيص صعوبات التعلم، الدمج التربوي، الإرشاد والتعاون مع الأهل",
      "tools": "أدوات التقييم التربوي والتشخيصي، وسائل تعليمية حسية وتفاعلية، سجلات المتابعة الفردية",
      "soft": "الصبر والتعاطف العالي، الملاحظة الدقيقة، التكيف مع احتياجات كل طالب، العمل متعدد التخصصات",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Individualized Education Plans (IEP), Behavior Modification, Learning Disabilities Assessment, Inclusive Education, Family Collaboration",
      "tools": "Diagnostic Educational Assessments, Multisensory Teaching Aids, Individual Progress Logs",
      "soft": "High Patience & Empathy, Keen Observation, Individualized Adaptation, Multidisciplinary Teamwork",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة استراتيجيات التعامل مع صعوبات التعلم والتوحد ولغة الإشارة",
        "nameEn": "Learning Disabilities, Autism Support & Sign Language Training",
        "issuer": "مركز التربية الخاصة والتأهيل الشامل",
        "issuerEn": "Special Education & Rehabilitation Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال التربية الخاصة.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Special Education.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "creative_edtech": {
    "id": "creative_edtech",
    "programId": "B25",
    "groupKey": "bac_edu",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B25",
      "program_name_ar": "التعلم الإبداعي وتكنولوجيا التعليم",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم التربوية",
    "collegeEn": "Faculty of Educational Sciences",
    "majorAr": "التعلم الإبداعي وتكنولوجيا التعليم",
    "majorEn": "Creative Learning & Educational Technology",
    "nameAr": "رائد فؤاد سليمان",
    "nameEn": "Raed Fuad Suleiman",
    "titleAr": "مصمم تعليمي ومنسق تعلم إلكتروني وتكنولوجيا تعليم",
    "titleEn": "Instructional Designer & E-Learning Coordinator",
    "email": "creative-edtech@example.com",
    "phone": "0592298075",
    "cityAr": "الخليل",
    "cityEn": "Hebron",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/creative-edtech-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص التعلم الإبداعي وتكنولوجيا التعليم من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في التصميم التعليمي للمقررات الرقمية و إدارة أنظمة التعلم الإلكتروني (Moodle). أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على Moodle لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Creative Learning & Educational Technology from Al-Quds Open University with strong academic and hands-on competence in Instructional Design and Learning Management Systems (Moodle). Completed an applied capstone project and applies Moodle to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع الخليل",
        "schoolEn": "Al-Quds Open University — Hebron Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "التعلم الإبداعي وتكنولوجيا التعليم",
        "majorEn": "Creative Learning & Educational Technology",
        "year": "2022 – 2026",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "التصميم التعليمي، إنتاج الوسائط المتعددة التعليمية، التعلم الإلكتروني، التفكير الإبداعي، تقنيات التعليم الحديثة",
        "coursesEn": "Instructional Design, Educational Multimedia Production, E-Learning Systems, Creative Thinking, Modern EdTech"
      }
    ],
    "experience": [
      {
        "company": "مركز تعلم إلكتروني وتدريب في رام الله",
        "companyEn": "E-Learning & Training Center in Ramallah",
        "role": "متدرب تصميم تعليمي وتقنيات تعلم",
        "roleEn": "Instructional Design & EdTech Intern",
        "city": "الخليل، فلسطين",
        "cityEn": "Hebron, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام التصميم التعليمي للمقررات الرقمية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف Moodle في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core instructional design workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Moodle to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "بناء مقرر إلكتروني تفاعلي متكامل بأنشطة H5P واختبارات إلكترونية على Moodle",
        "nameEn": "Interactive E-Learning Course with H5P Activities & Moodle Assessments",
        "role": "مصمم تعليمي",
        "roleEn": "Instructional Designer",
        "tech": "Moodle, H5P, Canva, Instructional Design",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (بناء مقرر إلكتروني تفاعلي متكامل بأنشطة H5P واختبارات إلكترونية على Moodle) باستخدام Moodle, H5P, Canva, Instructional Design.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Interactive E-Learning Course with H5P Activities & Moodle Assessments) leveraging Moodle, H5P, Canva, Instructional Design.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "التصميم التعليمي للمقررات الرقمية، إدارة أنظمة التعلم الإلكتروني (Moodle)، إنتاج الوسائط التفاعلية، استراتيجيات التعلم الإبداعي والرقمي، التقويم الإلكتروني",
      "tools": "Moodle، Articulate / H5P، Canva، أدوات إنتاج الفيديو التعليمي، Google Classroom",
      "soft": "الابتكار التربوي، حل المشكلات التقنية التعليمية، التدريب وتيسير الورشات، التنظيم البصري",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Instructional Design, Learning Management Systems (Moodle), Interactive Media Production, Creative Digital Learning, E-Assessment",
      "tools": "Moodle, Articulate / H5P, Canva, Educational Video Tools, Google Classroom",
      "soft": "Pedagogical Innovation, EdTech Troubleshooting, Workshop Facilitation, Visual Organization",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة التصميم التعليمي وتأليف المحتوى الإلكتروني التفاعلي",
        "nameEn": "Instructional Design & Interactive E-Content Authoring Course",
        "issuer": "أكاديمية تكنولوجيا التعليم والتعلم الرقمي",
        "issuerEn": "EdTech & Digital Learning Academy",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال التعلم الإبداعي وتكنولوجيا التعليم.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Creative Learning & Educational Technology.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "counseling": {
    "id": "counseling",
    "programId": "B26",
    "groupKey": "bac_edu",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B26",
      "program_name_ar": "الإرشاد والصحة النفسية",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم التربوية",
    "collegeEn": "Faculty of Educational Sciences",
    "majorAr": "الإرشاد والصحة النفسية",
    "majorEn": "Counseling & Mental Health",
    "nameAr": "جنى محمود زهران",
    "nameEn": "Jana Mahmoud Zahran",
    "titleAr": "مرشدة تربوية وأخصائية دعم نفسي واجتماعي",
    "titleEn": "Educational Counselor & Psychosocial Support Specialist",
    "email": "counseling@example.com",
    "phone": "0592305994",
    "cityAr": "نابلس",
    "cityEn": "Nablus",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/counseling-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريجة في تخصص الإرشاد والصحة النفسية من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في الإرشاد الفردي والجمعي و تطبيق الاختبارات والمقاييس النفسية الأساسية. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على المقاييس والاختبارات النفسية التربوية لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Counseling & Mental Health from Al-Quds Open University with strong academic and hands-on competence in Individual & Group Counseling and Basic Psychological Testing. Completed an applied capstone project and applies Educational Psychological Scales to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع نابلس",
        "schoolEn": "Al-Quds Open University — Nablus Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "الإرشاد والصحة النفسية",
        "majorEn": "Counseling & Mental Health",
        "year": "2022 – 2026",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "نظريات الإرشاد النفسي، الصحة النفسية، القياس النفسي، الإرشاد المدرسي والأسري، تعديل السلوك، التدريب الميداني الإرشادي",
        "coursesEn": "Counseling Theories, Mental Health, Psychological Measurement, School & Family Counseling, Behavior Modification, Counseling Practicum"
      }
    ],
    "experience": [
      {
        "company": "مدرسة ومركز دعم نفسي مجتمعي في جنين",
        "companyEn": "School & Community Mental Health Center in Jenin",
        "role": "متدربة إرشاد تربوي ودعم نفسي",
        "roleEn": "Educational Counseling & Psychosocial Intern",
        "city": "نابلس، فلسطين",
        "cityEn": "Nablus, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام الإرشاد الفردي والجمعي وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف المقاييس والاختبارات النفسية التربوية في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core individual & group counseling workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Educational Psychological Scales to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تصميم برنامج إرشاد جمعي لتعزيز مهارات التكيف وخفض قلق الامتحانات لدى الطلبة",
        "nameEn": "Group Counseling Program for Student Coping Skills & Exam Anxiety Reduction",
        "role": "مرشدة تربوية",
        "roleEn": "Educational Counselor",
        "tech": "Group Counseling, Psychological Scales, Case Plans",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تصميم برنامج إرشاد جمعي لتعزيز مهارات التكيف وخفض قلق الامتحانات لدى الطلبة) باستخدام Group Counseling, Psychological Scales, Case Plans.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Group Counseling Program for Student Coping Skills & Exam Anxiety Reduction) leveraging Group Counseling, Psychological Scales, Case Plans.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "الإرشاد الفردي والجمعي، تطبيق الاختبارات والمقاييس النفسية الأساسية، الدعم النفسي الأولي، إدارة الأزمات المدرسية، الالتزام التام بالسرية المهنية",
      "tools": "المقاييس والاختبارات النفسية التربوية، نماذج دراسة الحالة، أدوات التوثيق الإرشادي الآمن",
      "soft": "الإصغاء العميق، الاتزان الانفعالي، بناء الثقة، أخلاقيات المهنة الإرشادية",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Individual & Group Counseling, Basic Psychological Testing, Psychological First Aid, School Crisis Support, Strict Professional Confidentiality",
      "tools": "Educational Psychological Scales, Case Study Protocols, Secure Counseling Documentation",
      "soft": "Deep Listening, Emotional Composure, Trust Building, Counseling Ethics",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة الإسعاف النفسي الأولي ومهارات الإرشاد الأسري والمدرسي",
        "nameEn": "Psychological First Aid & School-Family Counseling Certificate",
        "issuer": "مركز الصحة النفسية والتدريب الإرشادي",
        "issuerEn": "Mental Health & Counseling Training Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الإرشاد والصحة النفسية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Counseling & Mental Health.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "sharia_judiciary": {
    "id": "sharia_judiciary",
    "programId": "B27",
    "groupKey": "bac_edu",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B27",
      "program_name_ar": "القضاء والسياسة الشرعية",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم التربوية",
    "collegeEn": "Faculty of Educational Sciences",
    "majorAr": "القضاء والسياسة الشرعية",
    "majorEn": "Sharia Judiciary & Islamic Policy",
    "nameAr": "وائل حسن الزعبي",
    "nameEn": "Wael Hasan Al-Zoubi",
    "titleAr": "باحث شرعي ومساعد توثيق وإجراءات محاكم شرعية",
    "titleEn": "Sharia Legal Researcher & Sharia Court Documentation Assistant",
    "email": "sharia-judiciary@example.com",
    "phone": "0592313913",
    "cityAr": "بيت لحم",
    "cityEn": "Bethlehem",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/sharia-judiciary-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص القضاء والسياسة الشرعية من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في فقه وأحكام الأسرة والأحوال الشخصية و صياغة اللوائح والمذكرات الشرعية. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على قواعد البيانات الفقهية والقانونية لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Sharia Judiciary & Islamic Policy from Al-Quds Open University with strong academic and hands-on competence in Family Jurisprudence & Personal Status Law and Legal & Sharia Drafting. Completed an applied capstone project and applies Legal & Jurisprudential Databases to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع بيت لحم",
        "schoolEn": "Al-Quds Open University — Bethlehem Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "القضاء والسياسة الشرعية",
        "majorEn": "Sharia Judiciary & Islamic Policy",
        "year": "2022 – 2026",
        "gpa": "89.1% (ممتاز)",
        "gpaEn": "89.1% (Excellent)",
        "courses": "أحكام الأحوال الشخصية، أصول المحاكمات الشرعية، السياسة الشرعية، الفقه المقارن، القضاء والإثبات، صياغة اللوائح والقرارات",
        "coursesEn": "Personal Status Law, Sharia Court Procedures, Islamic Legal Policy, Comparative Fiqh, Judicial Evidence, Legal Drafting"
      }
    ],
    "experience": [
      {
        "company": "مكتب استشارات قانونية وشرعية في الخليل",
        "companyEn": "Legal & Sharia Advisory Office in Hebron",
        "role": "متدرب بحث شرعي وتوثيق معاملات",
        "roleEn": "Sharia Research & Legal Documentation Intern",
        "city": "بيت لحم، فلسطين",
        "cityEn": "Bethlehem, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام فقه وأحكام الأسرة والأحوال الشخصية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف قواعد البيانات الفقهية والقانونية في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core family jurisprudence & personal status law workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Legal & Jurisprudential Databases to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "بحث شرعي قانوني تطبيقي في إجراءات الإثبات والتوثيق في قضايا الأحوال الشخصية",
        "nameEn": "Applied Sharia-Legal Study on Documentation & Evidence in Personal Status Cases",
        "role": "باحث شرعي",
        "roleEn": "Sharia Legal Researcher",
        "tech": "Legal Research, Sharia Drafting, Judicial Archiving",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (بحث شرعي قانوني تطبيقي في إجراءات الإثبات والتوثيق في قضايا الأحوال الشخصية) باستخدام Legal Research, Sharia Drafting, Judicial Archiving.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Applied Sharia-Legal Study on Documentation & Evidence in Personal Status Cases) leveraging Legal Research, Sharia Drafting, Judicial Archiving.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "فقه وأحكام الأسرة والأحوال الشخصية، صياغة اللوائح والمذكرات الشرعية، البحث القانوني والشرعي المقارن، التوثيق والأرشفة القضائية، أصول المحاكمات الشرعية",
      "tools": "قواعد البيانات الفقهية والقانونية، Microsoft Word للتنسيق القضائي، أنظمة الأرشفة",
      "soft": "الدقة اللغوية والقانونية، الأمانة والحياد، التحليل المنطقي للنصوص، الالتزام الإجرائي",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Family Jurisprudence & Personal Status Law, Legal & Sharia Drafting, Comparative Legal-Sharia Research, Judicial Documentation, Sharia Court Procedures",
      "tools": "Legal & Jurisprudential Databases, Microsoft Word Legal Formatting, Archiving Systems",
      "soft": "Legal & Linguistic Precision, Impartiality & Integrity, Textual Logic, Procedural Discipline",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة قانون الأحوال الشخصية وأصول الصياغة القضائية الشرعية",
        "nameEn": "Personal Status Law & Sharia Legal Drafting Course",
        "issuer": "معهد الدراسات القضائية والشرعية",
        "issuerEn": "Judicial & Sharia Studies Institute",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال القضاء والسياسة الشرعية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Sharia Judiciary & Islamic Policy.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "new_media": {
    "id": "new_media",
    "programId": "B28",
    "groupKey": "bac_media",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B28",
      "program_name_ar": "الإعلام الجديد",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية الإعلام",
    "collegeEn": "Faculty of Media",
    "majorAr": "الإعلام الجديد",
    "majorEn": "New Media",
    "nameAr": "يزن ناصر كيلاني",
    "nameEn": "Yazan Nasser Kilani",
    "titleAr": "صحفي رقمي ومحرر محتوى ومنتج فيديو",
    "titleEn": "Digital Journalist, Content Editor & Video Producer",
    "email": "new-media@example.com",
    "phone": "0592321832",
    "cityAr": "جنين",
    "cityEn": "Jenin",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/new-media-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص الإعلام الجديد من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في الكتابة والتحرير الصحفي الرقمي و التصوير والمونتاج. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على Adobe Premiere Pro لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in New Media from Al-Quds Open University with strong academic and hands-on competence in Digital Journalism & Copyediting and Video Shooting & Editing. Completed an applied capstone project and applies Adobe Premiere Pro to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع جنين",
        "schoolEn": "Al-Quds Open University — Jenin Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "الإعلام الجديد",
        "majorEn": "New Media",
        "year": "2022 – 2026",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "الصحافة الرقمية، إنتاج الفيديو والوسائط المتعددة، التحقق من المعلومات، كتابة المحتوى الرقمي، أخلاقيات وتشريعات الإعلام",
        "coursesEn": "Digital Journalism, Video & Multimedia Production, Fact-Checking, Digital Content Writing, Media Ethics & Law"
      }
    ],
    "experience": [
      {
        "company": "منصة إخبارية وإذاعة محلية في رام الله",
        "companyEn": "Local News Platform & Radio Station in Ramallah",
        "role": "متدرب تحرير رقمي وإنتاج تقارير مصورة",
        "roleEn": "Digital Editorial & Video Reporting Intern",
        "city": "جنين، فلسطين",
        "cityEn": "Jenin, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام الكتابة والتحرير الصحفي الرقمي وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف Adobe Premiere Pro في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core digital journalism & copyediting workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Adobe Premiere Pro to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "بناء منصة إخبارية رقمية وإنتاج فيلم وثائقي قصير حول المبادرات المجتمعية",
        "nameEn": "Digital News Portal & Short Documentary on Local Community Initiatives",
        "role": "صحفي رقمي",
        "roleEn": "Digital Journalist, Content Editor",
        "tech": "Premiere Pro, CapCut, WordPress, Photoshop",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (بناء منصة إخبارية رقمية وإنتاج فيلم وثائقي قصير حول المبادرات المجتمعية) باستخدام Premiere Pro, CapCut, WordPress, Photoshop.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Digital News Portal & Short Documentary on Local Community Initiatives) leveraging Premiere Pro, CapCut, WordPress, Photoshop.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "الكتابة والتحرير الصحفي الرقمي، التصوير والمونتاج، إدارة منصات التواصل الاجتماعي، التحقق من الأخبار والمصادر، السرد القصصي متعدد الوسائط",
      "tools": "Adobe Premiere Pro، CapCut، Photoshop، WordPress، أدوات التحقق الرقمي",
      "soft": "سرعة التغطية الدقيقة، أخلاقيات الصحافة، الإبداع البصري، العمل تحت ضغط المواعيد",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Digital Journalism & Copyediting, Video Shooting & Editing, Social Media Management, Fact-Checking & Verification, Multimedia Storytelling",
      "tools": "Adobe Premiere Pro, CapCut, Photoshop, WordPress, Digital Verification Tools",
      "soft": "Accurate Fast Reporting, Journalism Ethics, Visual Creativity, Deadline Performance",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة الصحافة الرقمية والتحقق من الأخبار وإنتاج الفيديو",
        "nameEn": "Digital Journalism, Fact-Checking & Video Production Certificate",
        "issuer": "مركز تطوير الإعلام والصحافة الرقمية",
        "issuerEn": "Media Development & Digital Journalism Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الإعلام الجديد.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in New Media.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "pr_ads": {
    "id": "pr_ads",
    "programId": "B29",
    "groupKey": "bac_media",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B29",
      "program_name_ar": "العلاقات العامة والإعلان",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية الإعلام",
    "collegeEn": "Faculty of Media",
    "majorAr": "العلاقات العامة والإعلان",
    "majorEn": "Public Relations & Advertising",
    "nameAr": "فرح وليد حمدان",
    "nameEn": "Farah Walid Hamdan",
    "titleAr": "أخصائية علاقات عامة وتنظيم فعاليات وحملات إعلانية",
    "titleEn": "Public Relations, Events & Advertising Specialist",
    "email": "pr-ads@example.com",
    "phone": "0592329751",
    "cityAr": "طولكرم",
    "cityEn": "Tulkarm",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/pr-ads-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريجة في تخصص العلاقات العامة والإعلان من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في صياغة البيانات الصحفية و تنظيم المؤتمرات والفعاليات. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على Canva لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Public Relations & Advertising from Al-Quds Open University with strong academic and hands-on competence in Press Release Writing and Event & Conference Organization. Completed an applied capstone project and applies Canva to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع طولكرم",
        "schoolEn": "Al-Quds Open University — Tulkarm Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "العلاقات العامة والإعلان",
        "majorEn": "Public Relations & Advertising",
        "year": "2022 – 2026",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "مبادئ العلاقات العامة، تخطيط الحملات الإعلانية، الكتابة للعلاقات العامة، إدارة الأزمات الإعلامية، سلوك الجمهور، تنظيم الفعاليات",
        "coursesEn": "PR Principles, Advertising Campaign Planning, PR Writing, Media Crisis Management, Audience Behavior, Event Management"
      }
    ],
    "experience": [
      {
        "company": "وكالة علاقات عامة وإعلان في نابلس",
        "companyEn": "Public Relations & Advertising Agency in Nablus",
        "role": "متدربة علاقات عامة وتنسيق حملات إعلانية",
        "roleEn": "PR & Advertising Campaigns Intern",
        "city": "طولكرم، فلسطين",
        "cityEn": "Tulkarm, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام صياغة البيانات الصحفية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف Canva في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core press release writing workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Canva to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تخطيط وتنفيذ حملة إعلانية وعلاقات عامة متكاملة لمؤسسة خدمات محلية",
        "nameEn": "Integrated PR & Advertising Campaign for a Local Services Organization",
        "role": "أخصائية علاقات عامة",
        "roleEn": "Public Relations, Events",
        "tech": "Canva, Photoshop, Press Releases, Event Planning",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تخطيط وتنفيذ حملة إعلانية وعلاقات عامة متكاملة لمؤسسة خدمات محلية) باستخدام Canva, Photoshop, Press Releases, Event Planning.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Integrated PR & Advertising Campaign for a Local Services Organization) leveraging Canva, Photoshop, Press Releases, Event Planning.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "صياغة البيانات الصحفية، تنظيم المؤتمرات والفعاليات، تصميم وتنفيذ الحملات الإعلانية، إدارة السمعة المؤسسية، التواصل مع الجمهور ووسائل الإعلام",
      "tools": "Canva، Adobe Photoshop، أدوات الرصد الإعلامي، Microsoft Office، منصات التواصل",
      "soft": "اللباقة والبروتوكول، الإقناع والتفاوض، التنظيم الدقيق للفعاليات، العمل تحت الضغط",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Press Release Writing, Event & Conference Organization, Advertising Campaign Execution, Corporate Reputation Management, Media Relations",
      "tools": "Canva, Adobe Photoshop, Media Monitoring Tools, Microsoft Office, Social Platforms",
      "soft": "Protocol & Diplomacy, Persuasion & Negotiation, Event Precision, Composure Under Pressure",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة تخطيط حملات العلاقات العامة وتصميم الإعلانات",
        "nameEn": "PR Campaign Planning & Advertising Design Course",
        "issuer": "أكاديمية الإعلام والعلاقات العامة",
        "issuerEn": "Media & Public Relations Academy",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال العلاقات العامة والإعلان.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Public Relations & Advertising.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "arabic_lang": {
    "id": "arabic_lang",
    "programId": "B30",
    "groupKey": "bac_arts",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B30",
      "program_name_ar": "اللغة العربية وآدابها",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية الآداب",
    "collegeEn": "Faculty of Arts",
    "majorAr": "اللغة العربية وآدابها",
    "majorEn": "Arabic Language & Literature",
    "nameAr": "أحمد سمير أبو عيشة",
    "nameEn": "Ahmad Samir Abu Aisha",
    "titleAr": "مدقق لغوي ومحرر نصوص ومعلم لغة عربية",
    "titleEn": "Arabic Proofreader, Text Editor & Arabic Language Specialist",
    "email": "arabic-lang@example.com",
    "phone": "0592337670",
    "cityAr": "قلقيلية",
    "cityEn": "Qalqilya",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/arabic-lang-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص اللغة العربية وآدابها من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في النحو والصرف والبلاغة العربية و التدقيق اللغوي والإملائي. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على المعاجم الرقمية لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Arabic Language & Literature from Al-Quds Open University with strong academic and hands-on competence in Arabic Grammar & Rhetoric and Proofreading & Copyediting. Completed an applied capstone project and applies Digital Arabic Dictionaries to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع قلقيلية",
        "schoolEn": "Al-Quds Open University — Qalqilya Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "اللغة العربية وآدابها",
        "majorEn": "Arabic Language & Literature",
        "year": "2022 – 2026",
        "gpa": "89.1% (ممتاز)",
        "gpaEn": "89.1% (Excellent)",
        "courses": "النحو العربي، البلاغة والنقد الأدبي، علم الصرف، الأدب العربي الحديث، فقه اللغة، التحرير والتدقيق اللغوي",
        "coursesEn": "Arabic Syntax, Rhetoric & Literary Criticism, Morphology, Modern Arabic Literature, Philology, Proofreading & Editing"
      }
    ],
    "experience": [
      {
        "company": "دار نشر وتحرير ثقافي في رام الله",
        "companyEn": "Publishing & Editorial House in Ramallah",
        "role": "متدرب تدقيق لغوي وتحرير نصوص",
        "roleEn": "Arabic Proofreading & Editorial Intern",
        "city": "قلقيلية، فلسطين",
        "cityEn": "Qalqilya, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام النحو والصرف والبلاغة العربية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف المعاجم الرقمية في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core arabic grammar & rhetoric workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Digital Arabic Dictionaries to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تحقيق وتدقيق نص أدبي وإعداد دليل أسلوب للتحرير العربي المعاصر",
        "nameEn": "Literary Text Verification & Modern Arabic Editorial Style Guide",
        "role": "مدقق لغوي",
        "roleEn": "Arabic Proofreader, Text Editor",
        "tech": "Arabic Proofreading, MS Word, Editorial Standards",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تحقيق وتدقيق نص أدبي وإعداد دليل أسلوب للتحرير العربي المعاصر) باستخدام Arabic Proofreading, MS Word, Editorial Standards.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Literary Text Verification & Modern Arabic Editorial Style Guide) leveraging Arabic Proofreading, MS Word, Editorial Standards.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "النحو والصرف والبلاغة العربية، التدقيق اللغوي والإملائي، الكتابة الإبداعية والتحرير الصحفي والأكاديمي، تحليل النصوص الأدبية، مهارات التدريس",
      "tools": "المعاجم الرقمية، Microsoft Word المتقدم للتدقيق والتنسيق، أدوات التحرير والنشر",
      "soft": "الدقة اللغوية الفائقة، الفصاحة وحسن البيان، الأمانة النصية، الالتزام بمواعيد النشر",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Arabic Grammar & Rhetoric, Proofreading & Copyediting, Creative & Academic Writing, Literary Text Analysis, Language Instruction",
      "tools": "Digital Arabic Dictionaries, Advanced Microsoft Word Editing, Publishing Tools",
      "soft": "Exceptional Linguistic Precision, Eloquence, Textual Fidelity, Publishing Deadlines",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة التدقيق اللغوي والتحرير الإبداعي والصحفي",
        "nameEn": "Arabic Proofreading & Editorial Craft Certificate",
        "issuer": "مركز اللغة العربية والتحرير الثقافي",
        "issuerEn": "Arabic Language & Editorial Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال اللغة العربية وآدابها.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Arabic Language & Literature.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "english_lit": {
    "id": "english_lit",
    "programId": "B31",
    "groupKey": "bac_arts",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B31",
      "program_name_ar": "اللغة الإنجليزية وآدابها",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية الآداب",
    "collegeEn": "Faculty of Arts",
    "majorAr": "اللغة الإنجليزية وآدابها",
    "majorEn": "English Language & Literature",
    "nameAr": "لينا نبيل درويش",
    "nameEn": "Lina Nabil Darwish",
    "titleAr": "مترجمة ومنسقة محتوى ومعلمة لغة إنجليزية",
    "titleEn": "English Translator, Content Coordinator & Language Instructor",
    "email": "english-lit@example.com",
    "phone": "0592345589",
    "cityAr": "أريحا",
    "cityEn": "Jericho",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/english-lit-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريجة في تخصص اللغة الإنجليزية وآدابها من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في الكتابة الأكاديمية والمهنية بالإنجليزية و الترجمة بين العربية والإنجليزية. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على أدوات الترجمة بمساعدة الحاسوب (CAT Tools) لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in English Language & Literature from Al-Quds Open University with strong academic and hands-on competence in Academic & Professional English Writing and Arabic–English Translation. Completed an applied capstone project and applies CAT Tools to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع أريحا",
        "schoolEn": "Al-Quds Open University — Jericho Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "اللغة الإنجليزية وآدابها",
        "majorEn": "English Language & Literature",
        "year": "2022 – 2026",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "الأدب الإنجليزي، اللغويات التطبيقية، الكتابة المتقدمة، الترجمة التحريرية، الصوتيات، مناهج البحث الأدبي",
        "coursesEn": "English Literature, Applied Linguistics, Advanced Composition, Written Translation, Phonetics, Literary Research Methods"
      }
    ],
    "experience": [
      {
        "company": "مركز لغات وترجمة في بيت لحم",
        "companyEn": "Languages & Translation Center in Bethlehem",
        "role": "متدربة ترجمة وتنسيق محتوى ثنائي اللغة",
        "roleEn": "Bilingual Translation & Content Intern",
        "city": "أريحا، فلسطين",
        "cityEn": "Jericho, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام الكتابة الأكاديمية والمهنية بالإنجليزية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أدوات الترجمة بمساعدة الحاسوب (CAT Tools) في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core academic & professional english writing workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized CAT Tools to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "ترجمة وتحرير مجموعة نصوص ثقافية ومؤسسية مع مسرد مصطلحات متكامل",
        "nameEn": "Bilingual Institutional & Cultural Translation Portfolio with Glossary",
        "role": "مترجمة",
        "roleEn": "English Translator, Content Coordinator",
        "tech": "CAT Tools, Bilingual Editing, Academic English",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (ترجمة وتحرير مجموعة نصوص ثقافية ومؤسسية مع مسرد مصطلحات متكامل) باستخدام CAT Tools, Bilingual Editing, Academic English.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Bilingual Institutional & Cultural Translation Portfolio with Glossary) leveraging CAT Tools, Bilingual Editing, Academic English.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "الكتابة الأكاديمية والمهنية بالإنجليزية، الترجمة بين العربية والإنجليزية، التحليل الأدبي والنقدي، تدريس مهارات اللغة، التحرير والتدقيق اللغوي",
      "tools": "أدوات الترجمة بمساعدة الحاسوب (CAT Tools)، Grammarly، Microsoft Office، القواميس المتخصصة",
      "soft": "الطلاقة التواصلية، الدقة الثقافية في الترجمة، البحث والتحرير، إدارة الوقت",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Academic & Professional English Writing, Arabic–English Translation, Literary Analysis, English Instruction, Copyediting & Proofreading",
      "tools": "CAT Tools, Grammarly, Microsoft Office, Specialized Bilingual Dictionaries",
      "soft": "Communication Fluency, Cultural Nuance in Translation, Research & Editing, Time Management",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة متقدمة في مهارات اللغة الإنجليزية والترجمة التحريرية",
        "nameEn": "Advanced English Proficiency & Written Translation Certificate",
        "issuer": "معهد اللغات والترجمة المعتمد",
        "issuerEn": "Accredited Languages & Translation Institute",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال اللغة الإنجليزية وآدابها.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in English Language & Literature.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "hebrew": {
    "id": "hebrew",
    "programId": "B32",
    "groupKey": "bac_arts",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B32",
      "program_name_ar": "اللغة العبرية وآدابها",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية الآداب",
    "collegeEn": "Faculty of Arts",
    "majorAr": "اللغة العبرية وآدابها",
    "majorEn": "Hebrew Language & Literature",
    "nameAr": "خالد إبراهيم صباح",
    "nameEn": "Khaled Ibrahim Sabbah",
    "titleAr": "مترجم لغة عبرية وباحث رصد إعلامي وتواصل",
    "titleEn": "Hebrew Translator & Media Monitoring Researcher",
    "email": "hebrew@example.com",
    "phone": "0592353508",
    "cityAr": "سلفيت",
    "cityEn": "Salfit",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/hebrew-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص اللغة العبرية وآدابها من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في الترجمة التحريرية والشفوية (عبري/عربي) و فهم وتحليل الإعلام العبري. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على القواميس العبرية المتخصصة لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Hebrew Language & Literature from Al-Quds Open University with strong academic and hands-on competence in Hebrew–Arabic Written & Oral Translation and Hebrew Media Analysis. Completed an applied capstone project and applies Specialized Hebrew Dictionaries to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع سلفيت",
        "schoolEn": "Al-Quds Open University — Salfit Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "اللغة العبرية وآدابها",
        "majorEn": "Hebrew Language & Literature",
        "year": "2022 – 2026",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "قواعد اللغة العبرية، الترجمة الإعلامية والقانونية، الأدب العبري الحديث، المحادثة والاستماع، تحليل النصوص الصحفية",
        "coursesEn": "Hebrew Grammar, Media & Legal Translation, Modern Hebrew Literature, Conversation, Press Text Analysis"
      }
    ],
    "experience": [
      {
        "company": "مركز أبحاث ودراسات إعلامية في رام الله",
        "companyEn": "Media & Policy Research Center in Ramallah",
        "role": "متدرب ترجمة ورصد إعلامي عبري",
        "roleEn": "Hebrew Translation & Media Monitoring Intern",
        "city": "سلفيت، فلسطين",
        "cityEn": "Salfit, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام الترجمة التحريرية والشفوية (عبري/عربي) وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف القواميس العبرية المتخصصة في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core hebrew–arabic written & oral translation workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Specialized Hebrew Dictionaries to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "ترجمة وتحليل ملف مقالات إعلامية وإعداد معجم مصطلحات صحفية عبري–عربي",
        "nameEn": "Translated Media Dossier & Hebrew–Arabic Press Terminology Glossary",
        "role": "مترجم لغة عبرية",
        "roleEn": "Hebrew Translator",
        "tech": "Hebrew-Arabic Translation, Media Monitoring, MS Word",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (ترجمة وتحليل ملف مقالات إعلامية وإعداد معجم مصطلحات صحفية عبري–عربي) باستخدام Hebrew-Arabic Translation, Media Monitoring, MS Word.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Translated Media Dossier & Hebrew–Arabic Press Terminology Glossary) leveraging Hebrew-Arabic Translation, Media Monitoring, MS Word.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "الترجمة التحريرية والشفوية (عبري/عربي)، فهم وتحليل الإعلام العبري، الصياغة والتقارير، تدريس أساسيات اللغة العبرية، التدقيق المصطلحي",
      "tools": "القواميس العبرية المتخصصة، أدوات الرصد والترجمة، Microsoft Word وExcel",
      "soft": "الموضوعية التحليلية، الدقة في نقل المعنى، سرعة القراءة والتلخيص، العمل البحثي",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)، العبرية (متقدم)"
    },
    "skillsEn": {
      "technical": "Hebrew–Arabic Written & Oral Translation, Hebrew Media Analysis, Report Drafting, Hebrew Language Instruction, Terminology Verification",
      "tools": "Specialized Hebrew Dictionaries, Media Monitoring & Translation Tools, MS Word & Excel",
      "soft": "Analytical Objectivity, Fidelity of Meaning, Rapid Reading & Summarization, Research Discipline",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency), Hebrew (Advanced)"
    },
    "certifications": [
      {
        "name": "دورة الترجمة الإعلامية والصحفية من اللغة العبرية",
        "nameEn": "Hebrew Media & Press Translation Course",
        "issuer": "مركز اللغات والترجمة المتخصصة",
        "issuerEn": "Specialized Languages & Translation Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال اللغة العبرية وآدابها.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Hebrew Language & Literature.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "turkish": {
    "id": "turkish",
    "programId": "B33",
    "groupKey": "bac_arts",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B33",
      "program_name_ar": "اللغة التركية وآدابها",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية الآداب",
    "collegeEn": "Faculty of Arts",
    "majorAr": "اللغة التركية وآدابها",
    "majorEn": "Turkish Language & Literature",
    "nameAr": "دانا خليل نصر الله",
    "nameEn": "Dana Khalil Nasrallah",
    "titleAr": "مترجمة لغة تركية ومنسقة مراسلات تجارية",
    "titleEn": "Turkish Translator & Commercial Correspondence Coordinator",
    "email": "turkish@example.com",
    "phone": "0592361427",
    "cityAr": "طوباس",
    "cityEn": "Tubas",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/turkish-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريجة في تخصص اللغة التركية وآدابها من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في الترجمة بين التركية والعربية و المراسلات التجارية والاستيراد والتصدير. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على القواميس التركية المتخصصة لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Turkish Language & Literature from Al-Quds Open University with strong academic and hands-on competence in Turkish–Arabic Translation and Trade & Import-Export Correspondence. Completed an applied capstone project and applies Specialized Turkish Dictionaries to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع طوباس",
        "schoolEn": "Al-Quds Open University — Tubas Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "اللغة التركية وآدابها",
        "majorEn": "Turkish Language & Literature",
        "year": "2022 – 2026",
        "gpa": "89.1% (ممتاز)",
        "gpaEn": "89.1% (Excellent)",
        "courses": "قواعد اللغة التركية، الترجمة التجارية والأدبية، المحادثة بالتركية، الأدب والثقافة التركية، المراسلات المهنية",
        "coursesEn": "Turkish Grammar, Commercial & Literary Translation, Turkish Conversation, Turkish Literature & Culture, Professional Correspondence"
      }
    ],
    "experience": [
      {
        "company": "شركة استيراد وتصدير وتبادل تجاري في الخليل",
        "companyEn": "Import-Export & Trade Company in Hebron",
        "role": "متدربة ترجمة ومراسلات تجارية تركية",
        "roleEn": "Turkish Translation & Trade Liaison Intern",
        "city": "طوباس، فلسطين",
        "cityEn": "Tubas, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام الترجمة بين التركية والعربية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف القواميس التركية المتخصصة في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core turkish–arabic translation workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Specialized Turkish Dictionaries to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد دليل مصطلحات ومراسلات تجارية تركي–عربي لقطاع الاستيراد والتصدير",
        "nameEn": "Turkish–Arabic Commercial Correspondence & Trade Terminology Guide",
        "role": "مترجمة لغة تركية",
        "roleEn": "Turkish Translator",
        "tech": "Turkish-Arabic Translation, Trade Docs, MS Office",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد دليل مصطلحات ومراسلات تجارية تركي–عربي لقطاع الاستيراد والتصدير) باستخدام Turkish-Arabic Translation, Trade Docs, MS Office.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Turkish–Arabic Commercial Correspondence & Trade Terminology Guide) leveraging Turkish-Arabic Translation, Trade Docs, MS Office.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "الترجمة بين التركية والعربية، المراسلات التجارية والاستيراد والتصدير، التواصل السياحي والثقافي، تدريس أساسيات اللغة التركية، إعداد المسارد التجارية",
      "tools": "القواميس التركية المتخصصة، Microsoft Office، أدوات الترجمة والمراسلات التجارية",
      "soft": "التواصل بين الثقافات، اللباقة التجارية، الدقة اللغوية، التنظيم والمتابعة",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)، التركية (متقدم)"
    },
    "skillsEn": {
      "technical": "Turkish–Arabic Translation, Trade & Import-Export Correspondence, Tourism & Cultural Liaison, Basic Turkish Teaching, Commercial Glossaries",
      "tools": "Specialized Turkish Dictionaries, Microsoft Office, Trade Correspondence & Translation Tools",
      "soft": "Intercultural Communication, Commercial Etiquette, Linguistic Accuracy, Follow-Up Organization",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency), Turkish (Advanced)"
    },
    "certifications": [
      {
        "name": "شهادة إتقان اللغة التركية والترجمة التجارية",
        "nameEn": "Turkish Language Proficiency & Commercial Translation Certificate",
        "issuer": "مركز تعليم اللغة التركية والترجمة",
        "issuerEn": "Turkish Language & Translation Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال اللغة التركية وآدابها.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Turkish Language & Literature.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "digital_diplomacy": {
    "id": "digital_diplomacy",
    "programId": "B34",
    "groupKey": "bac_arts",
    "level": "bachelor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "B34",
      "program_name_ar": "الدبلوماسية الرقمية والعلاقات الدولية",
      "level": "bachelor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية الآداب",
    "collegeEn": "Faculty of Arts",
    "majorAr": "الدبلوماسية الرقمية والعلاقات الدولية",
    "majorEn": "Digital Diplomacy & International Relations",
    "nameAr": "طارق جمال منصور",
    "nameEn": "Tariq Jamal Mansour",
    "titleAr": "باحث علاقات دولية ومنسق إعلام دبلوماسي رقمي",
    "titleEn": "International Relations Researcher & Digital Diplomacy Coordinator",
    "email": "digital-diplomacy@example.com",
    "phone": "0592369346",
    "cityAr": "القدس",
    "cityEn": "Jerusalem",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/digital-diplomacy-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص الدبلوماسية الرقمية والعلاقات الدولية من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في التحليل السياسي والعلاقات الدولية و كتابة تقارير وأوراق المواقف. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على أدوات الرصد الإعلامي الدولي لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Digital Diplomacy & International Relations from Al-Quds Open University with strong academic and hands-on competence in Political & International Relations Analysis and Policy Briefs & Reporting. Completed an applied capstone project and applies International Media Monitoring Tools to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع القدس",
        "schoolEn": "Al-Quds Open University — Jerusalem Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "الدبلوماسية الرقمية والعلاقات الدولية",
        "majorEn": "Digital Diplomacy & International Relations",
        "year": "2022 – 2026",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "العلاقات الدولية، الدبلوماسية الرقمية، القانون الدولي العام، المنظمات الدولية، البروتوكول والإتيكيت الدبلوماسي، كتابة التقارير السياسية",
        "coursesEn": "International Relations, Digital Diplomacy, Public International Law, International Organizations, Diplomatic Protocol, Policy Writing"
      }
    ],
    "experience": [
      {
        "company": "مركز أبحاث علاقات دولية ومؤسسة حقوقية في رام الله",
        "companyEn": "International Relations Research & Rights Center in Ramallah",
        "role": "متدرب أبحاث دولية وإعلام دبلوماسي",
        "roleEn": "International Relations & Digital Diplomacy Intern",
        "city": "القدس، فلسطين",
        "cityEn": "Jerusalem, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام التحليل السياسي والعلاقات الدولية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أدوات الرصد الإعلامي الدولي في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core political & international relations analysis workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized International Media Monitoring Tools to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد ورقة سياسات واستراتيجية تواصل دبلوماسي رقمي لمبادرة دولية",
        "nameEn": "Policy Paper & Digital Public Diplomacy Communication Strategy",
        "role": "باحث علاقات دولية",
        "roleEn": "International Relations Researcher",
        "tech": "Policy Writing, Media Monitoring, Protocol, Digital Strategy",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد ورقة سياسات واستراتيجية تواصل دبلوماسي رقمي لمبادرة دولية) باستخدام Policy Writing, Media Monitoring, Protocol, Digital Strategy.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Policy Paper & Digital Public Diplomacy Communication Strategy) leveraging Policy Writing, Media Monitoring, Protocol, Digital Strategy.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "التحليل السياسي والعلاقات الدولية، كتابة تقارير وأوراق المواقف، إدارة الحسابات والخطاب الرقمي الرسمي، أساسيات البروتوكول والمراسم، الدبلوماسية العامة",
      "tools": "أدوات الرصد الإعلامي الدولي، منصات التواصل المؤسسي، Microsoft Office، قواعد بيانات الأبحاث",
      "soft": "الاتزان الدبلوماسي، الصياغة المحكمة، التواصل متعدد الثقافات، التحليل الاستراتيجي",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Political & International Relations Analysis, Policy Briefs & Reporting, Official Digital Communications, Protocol Fundamentals, Public Diplomacy",
      "tools": "International Media Monitoring Tools, Institutional Social Platforms, MS Office, Research Databases",
      "soft": "Diplomatic Poise, Concise Drafting, Intercultural Communication, Strategic Analysis",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة الدبلوماسية العامة وإدارة الخطاب الرقمي الدولي",
        "nameEn": "Public Diplomacy & Digital International Communications Course",
        "issuer": "معهد الدراسات الدبلوماسية والدولية",
        "issuerEn": "Diplomatic & International Studies Institute",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الدبلوماسية الرقمية والعلاقات الدولية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Digital Diplomacy & International Relations.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "minor_multimedia": {
    "id": "minor_multimedia",
    "programId": "S1",
    "groupKey": "minors",
    "level": "minor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "S1",
      "program_name_ar": "أنظمة المعلومات والتطبيقات الحاسوبية مع فرعي الوسائط المتعددة والتصميم الجرافيكي",
      "level": "minor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية التكنولوجيا والعلوم التطبيقية",
    "collegeEn": "Faculty of Technology & Applied Sciences",
    "majorAr": "أنظمة المعلومات والتطبيقات الحاسوبية مع فرعي الوسائط المتعددة والتصميم الجرافيكي",
    "majorEn": "Computer Information Systems (Minor: Multimedia & Graphic Design)",
    "nameAr": "يوسف عادل التميمي",
    "nameEn": "Yousef Adel Al-Tamimi",
    "titleAr": "مصمم جرافيك ووسائط متعددة ومطور واجهات بصرية",
    "titleEn": "Graphic & Multimedia Designer and Visual UI Specialist",
    "email": "minor-multimedia@example.com",
    "phone": "0592377265",
    "cityAr": "غزة",
    "cityEn": "Gaza",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/minor-multimedia-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص أنظمة المعلومات والتطبيقات الحاسوبية مع فرعي الوسائط المتعددة والتصميم الجرافيكي من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في التصميم الجرافيكي و بناء الهويات البصرية. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على Adobe Photoshop لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Computer Information Systems (Minor: Multimedia & Graphic Design) from Al-Quds Open University with strong academic and hands-on competence in Graphic Design and Visual Brand Identity. Completed an applied capstone project and applies Adobe Photoshop to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع غزة",
        "schoolEn": "Al-Quds Open University — Gaza Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "أنظمة المعلومات والتطبيقات الحاسوبية مع فرعي الوسائط المتعددة والتصميم الجرافيكي",
        "majorEn": "Computer Information Systems (Minor: Multimedia & Graphic Design)",
        "year": "2022 – 2026",
        "gpa": "85.8% (جيد جداً)",
        "gpaEn": "85.8% (Very Good)",
        "courses": "تصميم الجرافيك، إنتاج الوسائط المتعددة، تحرير الفيديو الرقمي، التصميم التفاعلي، أنظمة المعلومات",
        "coursesEn": "Graphic Design, Multimedia Production, Digital Video Editing, Interactive Design, Information Systems"
      }
    ],
    "experience": [
      {
        "company": "وكالة إعلان وتصميم بصري في رام الله",
        "companyEn": "Advertising & Visual Design Agency in Ramallah",
        "role": "متدرب تصميم جرافيك ووسائط متعددة",
        "roleEn": "Graphic & Multimedia Design Intern",
        "city": "غزة، فلسطين",
        "cityEn": "Gaza, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام التصميم الجرافيكي وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف Adobe Photoshop في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core graphic design workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Adobe Photoshop to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تصميم هوية بصرية كاملة ومواد إعلانية وفيديو تعريفي لمتجر محلي",
        "nameEn": "Complete Visual Brand Identity & Promotional Video Package for a Local Store",
        "role": "مصمم جرافيك",
        "roleEn": "Graphic",
        "tech": "Photoshop, Illustrator, Premiere Pro, Figma",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تصميم هوية بصرية كاملة ومواد إعلانية وفيديو تعريفي لمتجر محلي) باستخدام Photoshop, Illustrator, Premiere Pro, Figma.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Complete Visual Brand Identity & Promotional Video Package for a Local Store) leveraging Photoshop, Illustrator, Premiere Pro, Figma.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "التصميم الجرافيكي، بناء الهويات البصرية، المونتاج وتحرير الفيديو، تصميم واجهات ومحتوى رقمي، تطوير الويب الأساسي",
      "tools": "Adobe Photoshop، Adobe Illustrator، Adobe Premiere Pro، Figma، Canva",
      "soft": "الحس البصري الرفيع، الإبداع التصميمي، الالتزام بالهوية البصرية، إدارة المشاريع الإبداعية",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Graphic Design, Visual Brand Identity, Video Editing & Motion, Digital Content Design, Foundational Web Development",
      "tools": "Adobe Photoshop, Adobe Illustrator, Adobe Premiere Pro, Figma, Canva",
      "soft": "Visual Aesthetics, Creative Problem Solving, Brand Consistency, Creative Project Delivery",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة التصميم الجرافيكي وبناء الهويات البصرية (Adobe)",
        "nameEn": "Adobe Graphic Design & Visual Identity Course",
        "issuer": "أكاديمية التصميم والوسائط الرقمية",
        "issuerEn": "Design & Digital Media Academy",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال أنظمة المعلومات والتطبيقات الحاسوبية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Computer Information Systems.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "minor_web_tech": {
    "id": "minor_web_tech",
    "programId": "S2",
    "groupKey": "minors",
    "level": "minor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "S2",
      "program_name_ar": "علم الحاسوب مع فرعي تقنيات الويب",
      "level": "minor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية التكنولوجيا والعلوم التطبيقية",
    "collegeEn": "Faculty of Technology & Applied Sciences",
    "majorAr": "علم الحاسوب مع فرعي تقنيات الويب",
    "majorEn": "Computer Science (Minor: Web Technologies)",
    "nameAr": "بلال منير عبيد",
    "nameEn": "Bilal Munir Obeid",
    "titleAr": "مطور واجهات ومواقع ويب متجاوبة",
    "titleEn": "Responsive Web & Front-End Developer",
    "email": "minor-web-tech@example.com",
    "phone": "0592385184",
    "cityAr": "رام الله",
    "cityEn": "Ramallah",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/minor-web-tech-qou",
    "github": "github.com/minor-web-tech-qou",
    "website": "",
    "summaryAr": "خريج في تخصص علم الحاسوب مع فرعي تقنيات الويب من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في تطوير الويب (HTML5 و CSS3. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على VS Code لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Computer Science (Minor: Web Technologies) from Al-Quds Open University with strong academic and hands-on competence in Web Development (HTML5 and CSS3. Completed an applied capstone project and applies VS Code to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع رام الله",
        "schoolEn": "Al-Quds Open University — Ramallah Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "علم الحاسوب مع فرعي تقنيات الويب",
        "majorEn": "Computer Science (Minor: Web Technologies)",
        "year": "2022 – 2026",
        "gpa": "85.8% (جيد جداً)",
        "gpaEn": "85.8% (Very Good)",
        "courses": "تقنيات الويب المتقدمة، تطوير واجهات المستخدم، أنظمة إدارة المحتوى، قواعد البيانات، تراكيب البيانات",
        "coursesEn": "Advanced Web Technologies, UI Development, CMS Platforms, Databases, Data Structures"
      }
    ],
    "experience": [
      {
        "company": "شركة تصميم وتطوير مواقع في نابلس",
        "companyEn": "Web Design & Development Studio in Nablus",
        "role": "متدرب تطوير مواقع وواجهات ويب",
        "roleEn": "Web Development Intern",
        "city": "رام الله، فلسطين",
        "cityEn": "Ramallah, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام تطوير الويب (HTML5 وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف VS Code في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core web development (html5 workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized VS Code to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تطوير موقع تعريفي وحجز مواعيد متجاوب لعيادة طبية محلية",
        "nameEn": "Responsive Informational & Appointment Website for a Local Clinic",
        "role": "مطور",
        "roleEn": "Responsive Web",
        "tech": "HTML5, CSS3, JavaScript, WordPress, SEO",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تطوير موقع تعريفي وحجز مواعيد متجاوب لعيادة طبية محلية) باستخدام HTML5, CSS3, JavaScript, WordPress, SEO.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Responsive Informational & Appointment Website for a Local Clinic) leveraging HTML5, CSS3, JavaScript, WordPress, SEO.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تطوير الويب (HTML5، CSS3، JavaScript)، بناء مواقع WordPress، التصميم المتجاوب لجميع الشاشات، أساسيات تحسين محركات البحث (SEO)",
      "tools": "VS Code، WordPress، Git & GitHub، Chrome DevTools، Figma",
      "soft": "الاهتمام بتجربة المستخدم، الدقة البرمجية، تسليم المواقع في موعدها، التواصل مع العملاء",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Web Development (HTML5, CSS3, JavaScript), WordPress Development, Responsive Design, Technical SEO Fundamentals",
      "tools": "VS Code, WordPress, Git & GitHub, Chrome DevTools, Figma",
      "soft": "UX Attention, Coding Precision, On-Time Delivery, Client Communication",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة تطوير المواقع المتجاوبة وتقنيات الواجهة الأمامية",
        "nameEn": "Responsive Web & Front-End Engineering Course",
        "issuer": "مركز التدريب التقني وتطوير الويب",
        "issuerEn": "Web Engineering Training Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال علم الحاسوب.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Computer Science.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "minor_infosec": {
    "id": "minor_infosec",
    "programId": "S3",
    "groupKey": "minors",
    "level": "minor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "S3",
      "program_name_ar": "تكنولوجيا المعلومات والاتصالات مع فرعي أمن المعلومات",
      "level": "minor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية التكنولوجيا والعلوم التطبيقية",
    "collegeEn": "Faculty of Technology & Applied Sciences",
    "majorAr": "تكنولوجيا المعلومات والاتصالات مع فرعي أمن المعلومات",
    "majorEn": "ICT (Minor: Information Security)",
    "nameAr": "رامي سعيد البيطار",
    "nameEn": "Rami Saeed Al-Bitar",
    "titleAr": "محلل أمن معلومات مبتدئ ومسؤول حماية شبكات",
    "titleEn": "Junior Information Security & Network Protection Analyst",
    "email": "minor-infosec@example.com",
    "phone": "0592393103",
    "cityAr": "الخليل",
    "cityEn": "Hebron",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/minor-infosec-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص تكنولوجيا المعلومات والاتصالات مع فرعي أمن المعلومات من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في أساسيات أمن الشبكات و التقييم الأولي للثغرات. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على Wireshark لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in ICT (Minor: Information Security) from Al-Quds Open University with strong academic and hands-on competence in Network Security Fundamentals and Initial Vulnerability Assessment. Completed an applied capstone project and applies Wireshark to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع الخليل",
        "schoolEn": "Al-Quds Open University — Hebron Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "تكنولوجيا المعلومات والاتصالات مع فرعي أمن المعلومات",
        "majorEn": "ICT (Minor: Information Security)",
        "year": "2022 – 2026",
        "gpa": "85.8% (جيد جداً)",
        "gpaEn": "85.8% (Very Good)",
        "courses": "أمن المعلومات، أمن الشبكات، التشفير التطبيقي، إدارة مخاطر أمن المعلومات، شبكات الحاسوب",
        "coursesEn": "Information Security, Network Security, Applied Cryptography, InfoSec Risk Management, Computer Networks"
      }
    ],
    "experience": [
      {
        "company": "قسم أمن وتقنية المعلومات في مؤسسة مالية في رام الله",
        "companyEn": "IT & Security Unit at a Financial Institution in Ramallah",
        "role": "متدرب أمن معلومات وحماية شبكات",
        "roleEn": "Information Security Intern",
        "city": "الخليل، فلسطين",
        "cityEn": "Hebron, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام أساسيات أمن الشبكات وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف Wireshark في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core network security fundamentals workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Wireshark to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد تقرير تقييم مخاطر وسياسة أمن معلومات لشبكة مكتب محلي",
        "nameEn": "Risk Assessment Report & InfoSec Policy for a Small Office Network",
        "role": "محلل أمن معلومات مبتدئ",
        "roleEn": "Junior Information Security",
        "tech": "Network Security, Wireshark, Risk Policies, Linux",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد تقرير تقييم مخاطر وسياسة أمن معلومات لشبكة مكتب محلي) باستخدام Network Security, Wireshark, Risk Policies, Linux.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Risk Assessment Report & InfoSec Policy for a Small Office Network) leveraging Network Security, Wireshark, Risk Policies, Linux.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "أساسيات أمن الشبكات، التقييم الأولي للثغرات، إعداد وتطبيق سياسات أمن المعلومات، حماية الأنظمة والصلاحيات، التوعية الأمنية",
      "tools": "Wireshark، Nmap الأساسي، Linux، أدوات فحص الشبكات، Windows Server",
      "soft": "السرية والموثوقية، اليقظة التحليلية، التوثيق المنهجي للمخاطر، الالتزام بالمعايير",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Network Security Fundamentals, Initial Vulnerability Assessment, Information Security Policies, Access Control, Security Awareness",
      "tools": "Wireshark, Basic Nmap, Linux, Network Auditing Tools, Windows Server",
      "soft": "Confidentiality & Trust, Analytical Vigilance, Systematic Risk Documentation, Compliance",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة أساسيات أمن المعلومات والشبكات (Security+ التمهيدية)",
        "nameEn": "Information Security Fundamentals Training (Security+ Prep)",
        "issuer": "أكاديمية أمن المعلومات والشبكات",
        "issuerEn": "Information Security Training Academy",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال تكنولوجيا المعلومات والاتصالات.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in ICT.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "minor_gender_dev": {
    "id": "minor_gender_dev",
    "programId": "S4",
    "groupKey": "minors",
    "level": "minor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "S4",
      "program_name_ar": "تنمية المجتمع المحلي مع فرعي النوع الاجتماعي وقضايا التنمية",
      "level": "minor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية التنمية الاجتماعية والأسرية",
    "collegeEn": "Faculty of Social & Family Development",
    "majorAr": "تنمية المجتمع المحلي مع فرعي النوع الاجتماعي وقضايا التنمية",
    "majorEn": "Local Community Development (Minor: Gender & Development Issues)",
    "nameAr": "رنا يوسف جرار",
    "nameEn": "Rana Yousef Jarrar",
    "titleAr": "منسقة برامج تنمية ومناصرة وتحليل نوع اجتماعي",
    "titleEn": "Development, Advocacy & Gender Analysis Coordinator",
    "email": "minor-gender-dev@example.com",
    "phone": "0592401022",
    "cityAr": "نابلس",
    "cityEn": "Nablus",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/minor-gender-dev-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريجة في تخصص تنمية المجتمع المحلي مع فرعي النوع الاجتماعي وقضايا التنمية من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في تحليل النوع الاجتماعي في المشاريع و المناصرة المجتمعية. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على أدوات تحليل النوع الاجتماعي لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Local Community Development (Minor: Gender & Development Issues) from Al-Quds Open University with strong academic and hands-on competence in Gender Analysis in Projects and Community Advocacy. Completed an applied capstone project and applies Gender Analysis Frameworks to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع نابلس",
        "schoolEn": "Al-Quds Open University — Nablus Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "تنمية المجتمع المحلي مع فرعي النوع الاجتماعي وقضايا التنمية",
        "majorEn": "Local Community Development (Minor: Gender & Development Issues)",
        "year": "2022 – 2026",
        "gpa": "85.8% (جيد جداً)",
        "gpaEn": "85.8% (Very Good)",
        "courses": "النوع الاجتماعي والتنمية، قضايا المرأة والمجتمع، تخطيط البرامج التنموية، حقوق الإنسان، العمل المجتمعي",
        "coursesEn": "Gender & Development, Social Inclusion, Development Program Planning, Human Rights, Community Organizing"
      }
    ],
    "experience": [
      {
        "company": "مؤسسة أهلية تنموية في بيت لحم",
        "companyEn": "Community Development NGO in Bethlehem",
        "role": "متدربة تيسير ورشات وبرامج تنمية ومناصرة",
        "roleEn": "Gender & Development Programs Intern",
        "city": "نابلس، فلسطين",
        "cityEn": "Nablus, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام تحليل النوع الاجتماعي في المشاريع وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أدوات تحليل النوع الاجتماعي في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core gender analysis in projects workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Gender Analysis Frameworks to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تصميم وتنفيذ سلسلة ورشات توعية وتمكين مجتمعي لمجموعات شبابية",
        "nameEn": "Youth Community Awareness & Inclusion Workshop Series",
        "role": "منسقة برامج تنمية",
        "roleEn": "Development, Advocacy",
        "tech": "Gender Analysis, Workshop Facilitation, M&E Surveys",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تصميم وتنفيذ سلسلة ورشات توعية وتمكين مجتمعي لمجموعات شبابية) باستخدام Gender Analysis, Workshop Facilitation, M&E Surveys.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Youth Community Awareness & Inclusion Workshop Series) leveraging Gender Analysis, Workshop Facilitation, M&E Surveys.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تحليل النوع الاجتماعي في المشاريع، المناصرة المجتمعية، تصميم وتنفيذ الورشات التوعوية، تقييم الاحتياجات التنموية، كتابة التقارير الميدانية",
      "tools": "أدوات تحليل النوع الاجتماعي، Microsoft Office، نماذج الاستبانات والتقييم المجتمعي",
      "soft": "الحساسية الثقافية والمجتمعية، التيسير الحواري، كتابة المقترحات، التشبيك المؤسسي",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Gender Analysis in Projects, Community Advocacy, Awareness Workshop Facilitation, Needs Assessment, Field Reporting",
      "tools": "Gender Analysis Frameworks, Microsoft Office, Community Survey & M&E Forms",
      "soft": "Cultural Sensitivity, Inclusive Facilitation, Proposal Drafting, Institutional Networking",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة إدماج النوع الاجتماعي في المشاريع التنموية والمناصرة",
        "nameEn": "Gender Mainstreaming & Advocacy in Development Course",
        "issuer": "مركز التنمية المجتمعية وحقوق الإنسان",
        "issuerEn": "Community Development & Human Rights Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال تنمية المجتمع المحلي.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Local Community Development.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "minor_education": {
    "id": "minor_education",
    "programId": "S5",
    "groupKey": "minors",
    "level": "minor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "S5",
      "program_name_ar": "الرياضيات مع فرعي تربية",
      "level": "minor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم التربوية",
    "collegeEn": "Faculty of Educational Sciences",
    "majorAr": "الرياضيات مع فرعي تربية",
    "majorEn": "Mathematics (Minor: Education)",
    "nameAr": "فادي كمال صلاح",
    "nameEn": "Fadi Kamal Salah",
    "titleAr": "معلم رياضيات وتخطيط تربوي للصفوف الأساسية والثانوية",
    "titleEn": "Mathematics Teacher & Curriculum Planner",
    "email": "minor-education@example.com",
    "phone": "0592408941",
    "cityAr": "بيت لحم",
    "cityEn": "Bethlehem",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/minor-education-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص الرياضيات مع فرعي تربية من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في طرائق التدريس الحديثة و إدارة الصف. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على GeoGebra لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Mathematics (Minor: Education) from Al-Quds Open University with strong academic and hands-on competence in Modern Teaching Methods and Classroom Management. Completed an applied capstone project and applies GeoGebra to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع بيت لحم",
        "schoolEn": "Al-Quds Open University — Bethlehem Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "الرياضيات مع فرعي تربية",
        "majorEn": "Mathematics (Minor: Education)",
        "year": "2022 – 2026",
        "gpa": "85.8% (جيد جداً)",
        "gpaEn": "85.8% (Very Good)",
        "courses": "مبادئ التربية، طرق التدريس العامة، القياس والتقويم التربوي، علم النفس التربوي، التحليل الرياضي والإحصاء",
        "coursesEn": "Principles of Education, General Teaching Methods, Educational Assessment, Educational Psychology, Math & Statistics"
      }
    ],
    "experience": [
      {
        "company": "مدرسة حكومية في الخليل",
        "companyEn": "Public School in Hebron",
        "role": "متدرب تدريس رياضيات وتخطيط دروس",
        "roleEn": "Mathematics Teaching & Lesson Planning Intern",
        "city": "بيت لحم، فلسطين",
        "cityEn": "Bethlehem, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام طرائق التدريس الحديثة وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف GeoGebra في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core modern teaching methods workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized GeoGebra to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد خطة وحدة دراسية تفاعلية في الجبر والهندسة مع أوراق عمل وتقويم",
        "nameEn": "Interactive Algebra & Geometry Instructional Unit with Assessments",
        "role": "معلم رياضيات",
        "roleEn": "Mathematics Teacher",
        "tech": "Lesson Planning, GeoGebra, Active Learning",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد خطة وحدة دراسية تفاعلية في الجبر والهندسة مع أوراق عمل وتقويم) باستخدام Lesson Planning, GeoGebra, Active Learning.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Interactive Algebra & Geometry Instructional Unit with Assessments) leveraging Lesson Planning, GeoGebra, Active Learning.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "طرائق التدريس الحديثة، إدارة الصف، تخطيط الدروس والوحدات، بناء الاختبارات والتقويم التربوي، تبسيط المفاهيم الرياضية",
      "tools": "GeoGebra، Microsoft PowerPoint، أدوات التقويم الصفي والمنصات التعليمية",
      "soft": "الشرح المبسط، الصبر التربوي، تحفيز الطلبة، التواصل مع أولياء الأمور",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Modern Teaching Methods, Classroom Management, Lesson & Unit Planning, Assessment Design, Simplifying Mathematical Concepts",
      "tools": "GeoGebra, Microsoft PowerPoint, Classroom Assessment & LMS Tools",
      "soft": "Clear Explanation, Pedagogical Patience, Student Motivation, Parent Communication",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة استراتيجيات التدريس الفاعل وإدارة الصف",
        "nameEn": "Effective Teaching Strategies & Classroom Management Course",
        "issuer": "مركز التطوير التربوي للمعلمين",
        "issuerEn": "Teacher Educational Development Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الرياضيات.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Mathematics.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "minor_special_edu": {
    "id": "minor_special_edu",
    "programId": "S6",
    "groupKey": "minors",
    "level": "minor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "S6",
      "program_name_ar": "الخدمة الاجتماعية مع فرعي تربية خاصة",
      "level": "minor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم التربوية",
    "collegeEn": "Faculty of Educational Sciences",
    "majorAr": "الخدمة الاجتماعية مع فرعي تربية خاصة",
    "majorEn": "Social Work (Minor: Special Education)",
    "nameAr": "حنين مازن بركات",
    "nameEn": "Haneen Mazen Barakat",
    "titleAr": "أخصائية دمج ودعم صعوبات تعلم وحالات أسرية",
    "titleEn": "Inclusive Support & Learning Disabilities Specialist",
    "email": "minor-special-edu@example.com",
    "phone": "0592416860",
    "cityAr": "جنين",
    "cityEn": "Jenin",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/minor-special-edu-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريجة في تخصص الخدمة الاجتماعية مع فرعي تربية خاصة من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في التعرف على صعوبات التعلم و استراتيجيات الدمج التربوي. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على نماذج التقييم التربوي والاجتماعي لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Social Work (Minor: Special Education) from Al-Quds Open University with strong academic and hands-on competence in Learning Difficulties Identification and Inclusive Education Strategies. Completed an applied capstone project and applies Social & Educational Assessment Forms to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع جنين",
        "schoolEn": "Al-Quds Open University — Jenin Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "الخدمة الاجتماعية مع فرعي تربية خاصة",
        "majorEn": "Social Work (Minor: Special Education)",
        "year": "2022 – 2026",
        "gpa": "85.8% (جيد جداً)",
        "gpaEn": "85.8% (Very Good)",
        "courses": "مقدمة في التربية الخاصة، صعوبات التعلم، الدمج التربوي، خدمة الفرد والأسرة، التدخل المبكر",
        "coursesEn": "Special Education Fundamentals, Learning Disabilities, Educational Inclusion, Casework, Early Intervention"
      }
    ],
    "experience": [
      {
        "company": "مركز دمج وتأهيل تربوي في نابلس",
        "companyEn": "Inclusive Education & Rehabilitation Center in Nablus",
        "role": "متدربة دمج ودعم تعليمي فردي",
        "roleEn": "Inclusion & Individual Support Intern",
        "city": "جنين، فلسطين",
        "cityEn": "Jenin, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام التعرف على صعوبات التعلم وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف نماذج التقييم التربوي والاجتماعي في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core learning difficulties identification workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Social & Educational Assessment Forms to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "دراسة حالة وتصميم خطة تدخل مبكر مبسطة لدمج طالب في الصف العادي",
        "nameEn": "Early Intervention Case Study & Classroom Inclusion Plan",
        "role": "أخصائية دمج",
        "roleEn": "Inclusive Support",
        "tech": "Simplified IEP, Case Study, Inclusion Strategies",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (دراسة حالة وتصميم خطة تدخل مبكر مبسطة لدمج طالب في الصف العادي) باستخدام Simplified IEP, Case Study, Inclusion Strategies.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Early Intervention Case Study & Classroom Inclusion Plan) leveraging Simplified IEP, Case Study, Inclusion Strategies.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "التعرف على صعوبات التعلم، استراتيجيات الدمج التربوي، إعداد خطط تعليم فردية مبسطة، دعم الأسر، دراسة الحالة والمتابعة",
      "tools": "نماذج التقييم التربوي والاجتماعي، بطاقات الأنشطة الفردية، Microsoft Office",
      "soft": "التعاطف والمرونة، التواصل الأسري الداعم، الملاحظة السلوكية الدقيقة، التعاون المدرسي",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Learning Difficulties Identification, Inclusive Education Strategies, Simplified IEP Planning, Family Support, Case Follow-Up",
      "tools": "Social & Educational Assessment Forms, Individual Activity Kits, Microsoft Office",
      "soft": "Empathy & Flexibility, Supportive Family Liaison, Behavioral Observation, School Collaboration",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة الدمج التربوي والتدخل المبكر لصعوبات التعلم",
        "nameEn": "Educational Inclusion & Early Intervention Training",
        "issuer": "مركز التأهيل التربوي والدمج",
        "issuerEn": "Educational Inclusion Training Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الخدمة الاجتماعية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Social Work.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "minor_ai_edu": {
    "id": "minor_ai_edu",
    "programId": "S7",
    "groupKey": "minors",
    "level": "minor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "S7",
      "program_name_ar": "التعلم الإبداعي وتكنولوجيا التعليم مع فرعي الذكاء الاصطناعي في التعليم والتعلم",
      "level": "minor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم التربوية",
    "collegeEn": "Faculty of Educational Sciences",
    "majorAr": "التعلم الإبداعي وتكنولوجيا التعليم مع فرعي الذكاء الاصطناعي في التعليم والتعلم",
    "majorEn": "Creative Learning & EdTech (Minor: AI in Teaching & Learning)",
    "nameAr": "نديم فؤاد الشريف",
    "nameEn": "Nadeem Fuad Al-Sharif",
    "titleAr": "أخصائي توظيف الذكاء الاصطناعي في التعليم والتصميم التعليمي",
    "titleEn": "AI in Education & Instructional Technology Specialist",
    "email": "minor-ai-edu@example.com",
    "phone": "0592424779",
    "cityAr": "طولكرم",
    "cityEn": "Tulkarm",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/minor-ai-edu-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص التعلم الإبداعي وتكنولوجيا التعليم مع فرعي الذكاء الاصطناعي في التعليم والتعلم من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في توظيف أدوات الذكاء الاصطناعي في التدريس و هندسة الأوامر التعليمية (Prompt Engineering). أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على Moodle لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Creative Learning & EdTech (Minor: AI in Teaching & Learning) from Al-Quds Open University with strong academic and hands-on competence in AI Tools Integration in Teaching and Educational Prompt Engineering. Completed an applied capstone project and applies Moodle to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع طولكرم",
        "schoolEn": "Al-Quds Open University — Tulkarm Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "التعلم الإبداعي وتكنولوجيا التعليم مع فرعي الذكاء الاصطناعي في التعليم والتعلم",
        "majorEn": "Creative Learning & EdTech (Minor: AI in Teaching & Learning)",
        "year": "2022 – 2026",
        "gpa": "85.8% (جيد جداً)",
        "gpaEn": "85.8% (Very Good)",
        "courses": "الذكاء الاصطناعي في التعليم، هندسة الأوامر التربوية، أخلاقيات التقنية التعليمية، التصميم التعليمي، التعلم الإلكتروني",
        "coursesEn": "AI in Education, Educational Prompt Engineering, EdTech Ethics, Instructional Design, E-Learning"
      }
    ],
    "experience": [
      {
        "company": "مؤسسة تعليمية ومركز تدريب معلمين في رام الله",
        "companyEn": "Educational Institution & Teacher Hub in Ramallah",
        "role": "متدرب تقنيات ذكاء اصطناعي تعليمية",
        "roleEn": "Educational AI & EdTech Intern",
        "city": "طولكرم، فلسطين",
        "cityEn": "Tulkarm, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام توظيف أدوات الذكاء الاصطناعي في التدريس وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف Moodle في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core ai tools integration in teaching workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Moodle to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد دليل أنشطة صفية معززة بالذكاء الاصطناعي وضوابط استخدامه الأخلاقي للمعلمين",
        "nameEn": "Teacher Guide for AI-Enhanced Classroom Activities & Academic Ethics",
        "role": "أخصائي توظيف الذكاء الاصطناعي في التعليم",
        "roleEn": "AI in Education",
        "tech": "Prompt Engineering, Moodle, H5P, AI Ethics",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد دليل أنشطة صفية معززة بالذكاء الاصطناعي وضوابط استخدامه الأخلاقي للمعلمين) باستخدام Prompt Engineering, Moodle, H5P, AI Ethics.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Teacher Guide for AI-Enhanced Classroom Activities & Academic Ethics) leveraging Prompt Engineering, Moodle, H5P, AI Ethics.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "توظيف أدوات الذكاء الاصطناعي في التدريس، هندسة الأوامر التعليمية (Prompt Engineering)، أخلاقيات الاستخدام الأكاديمي للذكاء الاصطناعي، تصميم أنشطة صفية ذكية",
      "tools": "Moodle، H5P، أدوات الذكاء الاصطناعي التوليدي التعليمية، Canva، Google Workspace for Education",
      "soft": "التجديد التربوي، التفكير النقدي في التقنية، تدريب المعلمين، التوجيه الأخلاقي الرقمي",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "AI Tools Integration in Teaching, Educational Prompt Engineering, Academic AI Ethics, Smart Classroom Activity Design",
      "tools": "Moodle, H5P, Generative AI Teaching Tools, Canva, Google Workspace for Education",
      "soft": "Pedagogical Innovation, Critical Tech Evaluation, Teacher Coaching, Digital Ethics Guidance",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة توظيف الذكاء الاصطناعي وتصميم الأنشطة التفاعلية في التعليم",
        "nameEn": "AI Integration & Interactive Lesson Design Certificate",
        "issuer": "أكاديمية الابتكار وتكنولوجيا التعليم",
        "issuerEn": "EdTech & Innovation Academy",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال التعلم الإبداعي وتكنولوجيا التعليم.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Creative Learning & EdTech.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "minor_diplomatic_media": {
    "id": "minor_diplomatic_media",
    "programId": "S8",
    "groupKey": "minors",
    "level": "minor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "S8",
      "program_name_ar": "العلاقات العامة والإعلان مع فرعي الإعلام الدبلوماسي",
      "level": "minor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية الإعلام",
    "collegeEn": "Faculty of Media",
    "majorAr": "العلاقات العامة والإعلان مع فرعي الإعلام الدبلوماسي",
    "majorEn": "PR & Advertising (Minor: Diplomatic Media)",
    "nameAr": "معاذ محمود عودة",
    "nameEn": "Moath Mahmoud Odeh",
    "titleAr": "منسق إعلام دبلوماسي وصياغة بيانات رسمية",
    "titleEn": "Diplomatic Media & Official Communications Coordinator",
    "email": "minor-diplomatic-media@example.com",
    "phone": "0592432698",
    "cityAr": "قلقيلية",
    "cityEn": "Qalqilya",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/minor-diplomatic-media-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص العلاقات العامة والإعلان مع فرعي الإعلام الدبلوماسي من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في صياغة البيانات الرسمية والصحفية و المراقبة والرصد الإعلامي الدولي. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على أدوات الرصد الإعلامي الدولي لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in PR & Advertising (Minor: Diplomatic Media) from Al-Quds Open University with strong academic and hands-on competence in Official Statement & Press Release Drafting and International Media Monitoring. Completed an applied capstone project and applies International Media Monitoring Tools to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع قلقيلية",
        "schoolEn": "Al-Quds Open University — Qalqilya Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "العلاقات العامة والإعلان مع فرعي الإعلام الدبلوماسي",
        "majorEn": "PR & Advertising (Minor: Diplomatic Media)",
        "year": "2022 – 2026",
        "gpa": "85.8% (جيد جداً)",
        "gpaEn": "85.8% (Very Good)",
        "courses": "الإعلام الدبلوماسي، الرأي العام الدولي، الكتابة الإعلامية الرسمية، العلاقات العامة الدولية، الرصد الإعلامي",
        "coursesEn": "Diplomatic Media, International Public Opinion, Official Media Writing, International PR, Media Monitoring"
      }
    ],
    "experience": [
      {
        "company": "مؤسسة حقوقية وإعلامية في رام الله",
        "companyEn": "Human Rights & Media Organization in Ramallah",
        "role": "متدرب رصد إعلامي وصياغة بيانات",
        "roleEn": "Media Monitoring & Official Drafting Intern",
        "city": "قلقيلية، فلسطين",
        "cityEn": "Qalqilya, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام صياغة البيانات الرسمية والصحفية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أدوات الرصد الإعلامي الدولي في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core official statement & press release drafting workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized International Media Monitoring Tools to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد نشرة مراقبة إعلامية دولية أسبوعية وملف بيانات رسمية ثنائية اللغة",
        "nameEn": "Weekly International Media Monitoring Bulletin & Bilingual Press Kit",
        "role": "منسق إعلام دبلوماسي",
        "roleEn": "Diplomatic Media",
        "tech": "Media Monitoring, Official Statements, PR Strategy",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد نشرة مراقبة إعلامية دولية أسبوعية وملف بيانات رسمية ثنائية اللغة) باستخدام Media Monitoring, Official Statements, PR Strategy.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Weekly International Media Monitoring Bulletin & Bilingual Press Kit) leveraging Media Monitoring, Official Statements, PR Strategy.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "صياغة البيانات الرسمية والصحفية، المراقبة والرصد الإعلامي الدولي، إدارة الرسائل المؤسسية في الأزمات، التحليل الإعلامي، التواصل مع الجهات الدولية",
      "tools": "أدوات الرصد الإعلامي الدولي، Microsoft Office، منصات النشر المؤسسي",
      "soft": "اللباقة الدبلوماسية، الدقة في انتقاء المصطلحات، التحليل الهادئ، العمل تحت الضغط",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Official Statement & Press Release Drafting, International Media Monitoring, Institutional Crisis Messaging, Media Analysis, International Liaison",
      "tools": "International Media Monitoring Tools, Microsoft Office, Institutional Publishing Platforms",
      "soft": "Diplomatic Tact, Terminological Precision, Calm Analysis, Performance Under Pressure",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة الإعلام الدبلوماسي وصياغة البيانات المؤسسية",
        "nameEn": "Diplomatic Media & Official Communications Course",
        "issuer": "معهد الإعلام والدراسات الدبلوماسية",
        "issuerEn": "Media & Diplomatic Studies Institute",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال العلاقات العامة والإعلان.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in PR & Advertising.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "minor_mobile_cinema": {
    "id": "minor_mobile_cinema",
    "programId": "S9",
    "groupKey": "minors",
    "level": "minor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "S9",
      "program_name_ar": "الإعلام الجديد مع فرعي سينما الهاتف المحمول",
      "level": "minor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية الإعلام",
    "collegeEn": "Faculty of Media",
    "majorAr": "الإعلام الجديد مع فرعي سينما الهاتف المحمول",
    "majorEn": "New Media (Minor: Mobile Cinema)",
    "nameAr": "حسام حسن الخطيب",
    "nameEn": "Hossam Hasan Al-Khatib",
    "titleAr": "منتج محتوى بصري وصانع أفلام قصيرة بالهاتف المحمول",
    "titleEn": "Mobile Filmmaker & Visual Content Producer",
    "email": "minor-mobile-cinema@example.com",
    "phone": "0592440617",
    "cityAr": "أريحا",
    "cityEn": "Jericho",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/minor-mobile-cinema-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص الإعلام الجديد مع فرعي سينما الهاتف المحمول من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في التصوير السينمائي بالهاتف المحمول و السرد البصري وكتابة السيناريو القصير. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على CapCut لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in New Media (Minor: Mobile Cinema) from Al-Quds Open University with strong academic and hands-on competence in Mobile Cinematography and Visual Storytelling & Short Scripting. Completed an applied capstone project and applies CapCut to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع أريحا",
        "schoolEn": "Al-Quds Open University — Jericho Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "الإعلام الجديد مع فرعي سينما الهاتف المحمول",
        "majorEn": "New Media (Minor: Mobile Cinema)",
        "year": "2022 – 2026",
        "gpa": "85.8% (جيد جداً)",
        "gpaEn": "85.8% (Very Good)",
        "courses": "سينما الهاتف المحمول، التصوير الرقمي، المونتاج والسرد البصري، الإنتاج الإعلامي الجديد، الإضاءة والصوت",
        "coursesEn": "Mobile Cinema, Digital Cinematography, Video Editing & Storytelling, New Media Production, Lighting & Audio"
      }
    ],
    "experience": [
      {
        "company": "منصة محتوى رقمي وإنتاج مرئي في بيت لحم",
        "companyEn": "Digital Content & Video Production Platform in Bethlehem",
        "role": "متدرب تصوير ومونتاج سينما الهاتف",
        "roleEn": "Mobile Cinema & Video Production Intern",
        "city": "أريحا، فلسطين",
        "cityEn": "Jericho, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام التصوير السينمائي بالهاتف المحمول وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف CapCut في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core mobile cinematography workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized CapCut to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إخراج وتصوير ومونتاج فيلم قصير بالهاتف المحمول يوثق حرفاً محلية",
        "nameEn": "Short Documentary Shot & Edited Entirely on Mobile Depicting Local Crafts",
        "role": "منتج محتوى بصري",
        "roleEn": "Mobile Filmmaker",
        "tech": "Mobile Cinema, CapCut, Premiere Pro, Visual Storytelling",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إخراج وتصوير ومونتاج فيلم قصير بالهاتف المحمول يوثق حرفاً محلية) باستخدام Mobile Cinema, CapCut, Premiere Pro, Visual Storytelling.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Short Documentary Shot & Edited Entirely on Mobile Depicting Local Crafts) leveraging Mobile Cinema, CapCut, Premiere Pro, Visual Storytelling.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "التصوير السينمائي بالهاتف المحمول، السرد البصري وكتابة السيناريو القصير، المونتاج وتصحيح الألوان، هندسة الصوت الميداني، إنتاج قصص لمنصات المحتوى",
      "tools": "CapCut، Adobe Premiere Pro، تطبيقات التصوير الاحترافي بالهاتف، أدوات الإضاءة والتثبيت (Gimbal)",
      "soft": "الرؤية البصرية الإبداعية، سرعة التنفيذ الميداني، سرد القصص الإنسانية، العمل الجماعي",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Mobile Cinematography, Visual Storytelling & Short Scripting, Video Editing & Color Grading, Field Audio Basics, Social Video Production",
      "tools": "CapCut, Adobe Premiere Pro, Pro Mobile Camera Apps, Gimbal & Lighting Gear",
      "soft": "Creative Visual Eye, Agile Field Execution, Human-Centered Storytelling, Teamwork",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة صناعة الأفلام القصيرة والتصوير الاحترافي بالهاتف المحمول",
        "nameEn": "Mobile Filmmaking & Visual Storytelling Certificate",
        "issuer": "مركز الفنون البصرية والإعلام الرقمي",
        "issuerEn": "Visual Arts & Digital Media Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الإعلام الجديد.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in New Media.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "minor_french": {
    "id": "minor_french",
    "programId": "S10",
    "groupKey": "minors",
    "level": "minor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "S10",
      "program_name_ar": "الإدارة السياحية التطبيقية مع فرعي اللغة الفرنسية",
      "level": "minor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية الآداب",
    "collegeEn": "Faculty of Arts",
    "majorAr": "الإدارة السياحية التطبيقية مع فرعي اللغة الفرنسية",
    "majorEn": "Applied Tourism Management (Minor: French Language)",
    "nameAr": "ياسمين ناصر النجار",
    "nameEn": "Yasmine Nasser Al-Najjar",
    "titleAr": "منسقة تواصل سياحي ومراسلات باللغة الفرنسية",
    "titleEn": "Tourism Liaison & French Correspondence Coordinator",
    "email": "minor-french@example.com",
    "phone": "0592448536",
    "cityAr": "سلفيت",
    "cityEn": "Salfit",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/minor-french-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريجة في تخصص الإدارة السياحية التطبيقية مع فرعي اللغة الفرنسية من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في المراسلات المهنية باللغة الفرنسية و الترجمة العملية بين العربية والفرنسية. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على القواميس الفرنسية المتخصصة لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Applied Tourism Management (Minor: French Language) from Al-Quds Open University with strong academic and hands-on competence in Professional French Correspondence and Practical Arabic–French Translation. Completed an applied capstone project and applies Specialized French Dictionaries to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع سلفيت",
        "schoolEn": "Al-Quds Open University — Salfit Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "الإدارة السياحية التطبيقية مع فرعي اللغة الفرنسية",
        "majorEn": "Applied Tourism Management (Minor: French Language)",
        "year": "2022 – 2026",
        "gpa": "85.8% (جيد جداً)",
        "gpaEn": "85.8% (Very Good)",
        "courses": "قواعد اللغة الفرنسية، المحادثة والكتابة بالفرنسية، الترجمة العملية، الإدارة السياحية، التواصل الثقافي",
        "coursesEn": "French Grammar, French Conversation & Composition, Practical Translation, Tourism Management, Cultural Communication"
      }
    ],
    "experience": [
      {
        "company": "مركز ثقافي ومكتب سياحة في بيت لحم",
        "companyEn": "Cultural Center & Tourism Office in Bethlehem",
        "role": "متدربة مراسلات وتنسيق برامج بالفرنسية",
        "roleEn": "French Correspondence & Tourism Liaison Intern",
        "city": "سلفيت، فلسطين",
        "cityEn": "Salfit, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام المراسلات المهنية باللغة الفرنسية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف القواميس الفرنسية المتخصصة في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core professional french correspondence workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Specialized French Dictionaries to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد دليل سياحي وتراثي ثنائي اللغة (عربي–فرنسي) لمواقع تاريخية محلية",
        "nameEn": "Bilingual (Arabic–French) Cultural & Heritage Tourism Guide",
        "role": "منسقة تواصل سياحي",
        "roleEn": "Tourism Liaison",
        "tech": "French Correspondence, Bilingual Translation, Tourism Planning",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد دليل سياحي وتراثي ثنائي اللغة (عربي–فرنسي) لمواقع تاريخية محلية) باستخدام French Correspondence, Bilingual Translation, Tourism Planning.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Bilingual (Arabic–French) Cultural & Heritage Tourism Guide) leveraging French Correspondence, Bilingual Translation, Tourism Planning.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "المراسلات المهنية باللغة الفرنسية، الترجمة العملية بين العربية والفرنسية، التواصل السياحي والثقافي مع الوفود الفرنكوفونية، تنظيم البرامج والإرشاد المساعد",
      "tools": "القواميس الفرنسية المتخصصة، Microsoft Office، أنظمة الحجوزات السياحية",
      "soft": "اللباقة متعددة الثقافات، التواصل السلس، التنظيم والضيافة، المرونة اللغوية",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)، الفرنسية (جيد جداً)"
    },
    "skillsEn": {
      "technical": "Professional French Correspondence, Practical Arabic–French Translation, Francophone Tourism & Cultural Liaison, Tour Coordination",
      "tools": "Specialized French Dictionaries, Microsoft Office, Tourism Booking Systems",
      "soft": "Multicultural Etiquette, Smooth Communication, Hospitality Organization, Linguistic Adaptability",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency), French (Upper-Intermediate)"
    },
    "certifications": [
      {
        "name": "دورة اللغة الفرنسية للتواصل المهني والسياحي",
        "nameEn": "French for Professional & Tourism Communication Course",
        "issuer": "مركز اللغات والتبادل الثقافي",
        "issuerEn": "Languages & Cultural Exchange Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الإدارة السياحية التطبيقية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Applied Tourism Management.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "minor_eng_trans": {
    "id": "minor_eng_trans",
    "programId": "S11",
    "groupKey": "minors",
    "level": "minor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "S11",
      "program_name_ar": "اللغة الإنجليزية وآدابها مع فرعي الترجمة في اللغة الإنجليزية",
      "level": "minor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية الآداب",
    "collegeEn": "Faculty of Arts",
    "majorAr": "اللغة الإنجليزية وآدابها مع فرعي الترجمة في اللغة الإنجليزية",
    "majorEn": "English Language & Literature (Minor: English Translation)",
    "nameAr": "كريم وليد العملة",
    "nameEn": "Kareem Walid Al-Amleh",
    "titleAr": "مترجم تحريري (عربي / إنجليزي) ومدقق نصوص",
    "titleEn": "Arabic–English Written Translator & Proofreader",
    "email": "minor-eng-trans@example.com",
    "phone": "0592456455",
    "cityAr": "طوباس",
    "cityEn": "Tubas",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/minor-eng-trans-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص اللغة الإنجليزية وآدابها مع فرعي الترجمة في اللغة الإنجليزية من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في الترجمة التحريرية (عربي/إنجليزي وإنجليزي/عربي) و التدقيق والمراجعة اللغوية. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على SDL Trados / OmegaT (CAT Tools) لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in English Language & Literature (Minor: English Translation) from Al-Quds Open University with strong academic and hands-on competence in Bidirectional Arabic–English Translation and Bilingual Proofreading & QA. Completed an applied capstone project and applies SDL Trados / OmegaT (CAT Tools) to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع طوباس",
        "schoolEn": "Al-Quds Open University — Tubas Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "اللغة الإنجليزية وآدابها مع فرعي الترجمة في اللغة الإنجليزية",
        "majorEn": "English Language & Literature (Minor: English Translation)",
        "year": "2022 – 2026",
        "gpa": "85.8% (جيد جداً)",
        "gpaEn": "85.8% (Very Good)",
        "courses": "نظريات الترجمة، الترجمة القانونية والإعلامية، الترجمة بمساعدة الحاسوب (CAT)، التحرير والتدقيق، اللغويات المقارنة",
        "coursesEn": "Translation Theories, Legal & Media Translation, Computer-Assisted Translation (CAT), Editing, Contrastive Linguistics"
      }
    ],
    "experience": [
      {
        "company": "مكتب ترجمة معتمد في رام الله",
        "companyEn": "Accredited Translation Office in Ramallah",
        "role": "متدرب ترجمة تحريرية ومراجعة لغوية",
        "roleEn": "Written Translation & QA Intern",
        "city": "طوباس، فلسطين",
        "cityEn": "Tubas, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام الترجمة التحريرية (عربي/إنجليزي وإنجليزي/عربي) وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف SDL Trados / OmegaT (CAT Tools) في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core bidirectional arabic–english translation workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized SDL Trados / OmegaT (CAT Tools) to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "ترجمة ومراجعة نشرة تعريفية وتقرير سنوي ثنائي اللغة لمؤسسة أهلية",
        "nameEn": "Bilingual Translation & Proofreading of an NGO Annual Report & Brochure",
        "role": "مترجم تحريري (عربي / إنجليزي)",
        "roleEn": "Arabic–English Written Translator",
        "tech": "CAT Tools, Arabic-English Translation, Proofreading",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (ترجمة ومراجعة نشرة تعريفية وتقرير سنوي ثنائي اللغة لمؤسسة أهلية) باستخدام CAT Tools, Arabic-English Translation, Proofreading.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Bilingual Translation & Proofreading of an NGO Annual Report & Brochure) leveraging CAT Tools, Arabic-English Translation, Proofreading.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "الترجمة التحريرية (عربي/إنجليزي وإنجليزي/عربي)، التدقيق والمراجعة اللغوية، بناء مسارد المصطلحات، الترجمة المؤسسية والإعلامية، استخدام أدوات CAT",
      "tools": "SDL Trados / OmegaT (CAT Tools)، Microsoft Word، القواميس والمعاجم المتخصصة",
      "soft": "الأمانة في نقل المعنى، الدقة النحوية والأسلوبية، البحث المصطلحي، الالتزام بالمواعيد",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Bidirectional Arabic–English Translation, Bilingual Proofreading & QA, Terminology Glossaries, Institutional & Media Translation, CAT Tools",
      "tools": "SDL Trados / OmegaT (CAT Tools), Microsoft Word, Specialized Dictionaries",
      "soft": "Meaning Fidelity, Stylistic & Grammatical Accuracy, Terminology Research, Deadline Reliability",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة الترجمة الاحترافية واستخدام أدوات الترجمة المساعدة (CAT)",
        "nameEn": "Professional Translation & CAT Tools Certificate",
        "issuer": "معهد الترجمة واللغات التطبيقية",
        "issuerEn": "Applied Translation & Languages Institute",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال اللغة الإنجليزية وآدابها.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in English Language & Literature.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "minor_economics": {
    "id": "minor_economics",
    "programId": "S12",
    "groupKey": "minors",
    "level": "minor",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "S12",
      "program_name_ar": "إدارة الأعمال مع فرعي الاقتصاد",
      "level": "minor",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم الإدارية والاقتصادية",
    "collegeEn": "Faculty of Administrative & Economic Sciences",
    "majorAr": "إدارة الأعمال مع فرعي الاقتصاد",
    "majorEn": "Business Administration (Minor: Economics)",
    "nameAr": "لؤي سمير موسى",
    "nameEn": "Loay Samir Mousa",
    "titleAr": "محلل أعمال ومؤشرات اقتصادية مبتدئ",
    "titleEn": "Junior Business & Economic Indicators Analyst",
    "email": "minor-economics@example.com",
    "phone": "0592464374",
    "cityAr": "القدس",
    "cityEn": "Jerusalem",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/minor-economics-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص إدارة الأعمال مع فرعي الاقتصاد من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في مبادئ الاقتصاد الجزئي والكلي و الإحصاء الاقتصادي. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على Microsoft Excel المتقدم لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Business Administration (Minor: Economics) from Al-Quds Open University with strong academic and hands-on competence in Microeconomics & Macroeconomics and Economic Statistics. Completed an applied capstone project and applies Advanced Microsoft Excel to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع القدس",
        "schoolEn": "Al-Quds Open University — Jerusalem Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "إدارة الأعمال مع فرعي الاقتصاد",
        "majorEn": "Business Administration (Minor: Economics)",
        "year": "2022 – 2026",
        "gpa": "85.8% (جيد جداً)",
        "gpaEn": "85.8% (Very Good)",
        "courses": "الاقتصاد الجزئي، الاقتصاد الكلي، الإحصاء الاقتصادي، التحليل المالي، إدارة الأعمال، دراسات الجدوى",
        "coursesEn": "Microeconomics, Macroeconomics, Economic Statistics, Financial Analysis, Business Administration, Feasibility Studies"
      }
    ],
    "experience": [
      {
        "company": "شركة استشارات اقتصادية وإدارية في رام الله",
        "companyEn": "Economic & Business Advisory Firm in Ramallah",
        "role": "متدرب تحليل بيانات ومؤشرات اقتصادية",
        "roleEn": "Economic Indicators & Business Analysis Intern",
        "city": "القدس، فلسطين",
        "cityEn": "Jerusalem, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام مبادئ الاقتصاد الجزئي والكلي وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف Microsoft Excel المتقدم في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core microeconomics & macroeconomics workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Advanced Microsoft Excel to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تحليل تغيرات أسعار السلة الغذائية الأساسية واتجاهات الإنفاق في مدينة محلية",
        "nameEn": "Basic Food Basket Price Trends & Household Spending Analysis",
        "role": "محلل أعمال",
        "roleEn": "Junior Business",
        "tech": "Excel, SPSS, Micro/Macro Analysis, Reporting",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تحليل تغيرات أسعار السلة الغذائية الأساسية واتجاهات الإنفاق في مدينة محلية) باستخدام Excel, SPSS, Micro/Macro Analysis, Reporting.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Basic Food Basket Price Trends & Household Spending Analysis) leveraging Excel, SPSS, Micro/Macro Analysis, Reporting.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "مبادئ الاقتصاد الجزئي والكلي، الإحصاء الاقتصادي، تحليل الأسعار والأسواق، إعداد التقارير المالية والإدارية، استخدام جداول البيانات في التحليل",
      "tools": "Microsoft Excel المتقدم، SPSS الأساسي، PowerPoint لعرض المؤشرات الاقتصادية",
      "soft": "التفكير الاقتصادي التحليلي، قراءة اتجاهات السوق، الدقة البيانية، إعداد التقارير",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Microeconomics & Macroeconomics, Economic Statistics, Price & Market Analysis, Business & Economic Reporting, Spreadsheet Analysis",
      "tools": "Advanced Microsoft Excel, Basic SPSS, PowerPoint Economic Dashboards",
      "soft": "Analytical Economic Thinking, Market Trend Reading, Data Precision, Structured Reporting",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة التحليل الاقتصادي الإحصائي باستخدام Excel",
        "nameEn": "Economic Data Analysis with Excel Course",
        "issuer": "مركز الدراسات الاقتصادية والإدارية",
        "issuerEn": "Economic & Management Studies Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال إدارة الأعمال.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Business Administration.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "minor_creative_edtech": {
    "id": "minor_creative_edtech",
    "programId": "S13",
    "groupKey": "minors",
    "level": "minor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "S13",
      "program_name_ar": "اللغة العربية وآدابها مع فرعي التعلم الإبداعي وتكنولوجيا التعليم",
      "level": "minor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم التربوية",
    "collegeEn": "Faculty of Educational Sciences",
    "majorAr": "اللغة العربية وآدابها مع فرعي التعلم الإبداعي وتكنولوجيا التعليم",
    "majorEn": "Arabic Language & Literature (Minor: Creative Learning & EdTech)",
    "nameAr": "ملاك نبيل الريماوي",
    "nameEn": "Malak Nabil Al-Rimawi",
    "titleAr": "مصممة أنشطة تعلم تفاعلية ومحتوى تعليمي عربي",
    "titleEn": "Interactive Learning Activities & Arabic EdTech Designer",
    "email": "minor-creative-edtech@example.com",
    "phone": "0592472293",
    "cityAr": "غزة",
    "cityEn": "Gaza",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/minor-creative-edtech-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريجة في تخصص اللغة العربية وآدابها مع فرعي التعلم الإبداعي وتكنولوجيا التعليم من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في تصميم أنشطة التعلم النشط و توظيف أدوات العرض التفاعلي. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على Canva لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Arabic Language & Literature (Minor: Creative Learning & EdTech) from Al-Quds Open University with strong academic and hands-on competence in Active Learning Activity Design and Interactive Presentation Tools. Completed an applied capstone project and applies Canva to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع غزة",
        "schoolEn": "Al-Quds Open University — Gaza Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "اللغة العربية وآدابها مع فرعي التعلم الإبداعي وتكنولوجيا التعليم",
        "majorEn": "Arabic Language & Literature (Minor: Creative Learning & EdTech)",
        "year": "2022 – 2026",
        "gpa": "85.8% (جيد جداً)",
        "gpaEn": "85.8% (Very Good)",
        "courses": "تكنولوجيا التعليم، تصميم الأنشطة التفاعلية، التعلم الإبداعي، النحو والأدب العربي، طرائق التدريس",
        "coursesEn": "Educational Technology, Interactive Activity Design, Creative Learning, Arabic Grammar & Literature, Teaching Methods"
      }
    ],
    "experience": [
      {
        "company": "مدرسة ومركز تطوير محتوى تعليمي في نابلس",
        "companyEn": "School & Educational Content Studio in Nablus",
        "role": "متدربة تصميم وحدات تعلم تفاعلية",
        "roleEn": "Interactive Learning Unit Design Intern",
        "city": "غزة، فلسطين",
        "cityEn": "Gaza, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام تصميم أنشطة التعلم النشط وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف Canva في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core active learning activity design workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Canva to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تصميم وحدة درس تفاعلية رقمية في مهارات القراءة والكتابة العربية",
        "nameEn": "Interactive Digital Lesson Unit for Arabic Literacy Skills",
        "role": "مصممة أنشطة تعلم تفاعلية",
        "roleEn": "Interactive Learning Activities",
        "tech": "H5P, Canva, Moodle, Active Learning",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تصميم وحدة درس تفاعلية رقمية في مهارات القراءة والكتابة العربية) باستخدام H5P, Canva, Moodle, Active Learning.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Interactive Digital Lesson Unit for Arabic Literacy Skills) leveraging H5P, Canva, Moodle, Active Learning.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تصميم أنشطة التعلم النشط، توظيف أدوات العرض التفاعلي، بناء وحدات درس رقمية، دمج التكنولوجيا في تدريس اللغة، التحرير التعليمي",
      "tools": "Canva، H5P، PowerPoint التفاعلي، Moodle، أدوات الاختبارات الرقمية",
      "soft": "الإبداع في تبسيط الدروس، التنظيم البصري، التواصل التربوي، العمل التشاركي",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Active Learning Activity Design, Interactive Presentation Tools, Digital Lesson Units, Language EdTech Integration, Educational Editing",
      "tools": "Canva, H5P, Interactive PowerPoint, Moodle, Digital Quiz Tools",
      "soft": "Creative Lesson Simplification, Visual Clarity, Pedagogical Communication, Collaboration",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة تصميم الأنشطة التعليمية الرقمية والتعلم النشط",
        "nameEn": "Digital Learning Activities & Active Learning Course",
        "issuer": "مركز الابتكار التربوي والتقني",
        "issuerEn": "Educational Innovation Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال اللغة العربية وآدابها.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Arabic Language & Literature.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "minor_cybersecurity": {
    "id": "minor_cybersecurity",
    "programId": "S14",
    "groupKey": "minors",
    "level": "minor",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "S14",
      "program_name_ar": "أنظمة المعلومات والتطبيقات الحاسوبية مع فرعي الأمن السيبراني",
      "level": "minor",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية التكنولوجيا والعلوم التطبيقية",
    "collegeEn": "Faculty of Technology & Applied Sciences",
    "majorAr": "أنظمة المعلومات والتطبيقات الحاسوبية مع فرعي الأمن السيبراني",
    "majorEn": "Computer Information Systems (Minor: Cybersecurity)",
    "nameAr": "إياد إبراهيم عوض",
    "nameEn": "Eyad Ibrahim Awad",
    "titleAr": "محلل أمن سيبراني مبتدئ وأمن تطبيقات الويب",
    "titleEn": "Junior Cybersecurity & Web Application Security Analyst",
    "email": "minor-cybersecurity@example.com",
    "phone": "0592480212",
    "cityAr": "رام الله",
    "cityEn": "Ramallah",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/minor-cybersecurity-qou",
    "github": "github.com/minor-cybersecurity-qou",
    "website": "",
    "summaryAr": "خريج في تخصص أنظمة المعلومات والتطبيقات الحاسوبية مع فرعي الأمن السيبراني من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في أمن تطبيقات الويب (OWASP) و أساسيات اختبار الاختراق الأخلاقي. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على Burp Suite الأساسي لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Computer Information Systems (Minor: Cybersecurity) from Al-Quds Open University with strong academic and hands-on competence in Web Application Security (OWASP) and Ethical Penetration Testing Fundamentals. Completed an applied capstone project and applies Basic Burp Suite to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع رام الله",
        "schoolEn": "Al-Quds Open University — Ramallah Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "أنظمة المعلومات والتطبيقات الحاسوبية مع فرعي الأمن السيبراني",
        "majorEn": "Computer Information Systems (Minor: Cybersecurity)",
        "year": "2022 – 2026",
        "gpa": "85.8% (جيد جداً)",
        "gpaEn": "85.8% (Very Good)",
        "courses": "الأمن السيبراني، أمن تطبيقات الويب، أساسيات اختبار الاختراق، تحليل السجلات الأمنية، قواعد البيانات، هندسة البرمجيات",
        "coursesEn": "Cybersecurity, Web Application Security, Penetration Testing Basics, Security Log Analysis, Databases, Software Engineering"
      }
    ],
    "experience": [
      {
        "company": "شركة حلول تقنية وأمن سيبراني في رام الله",
        "companyEn": "Technology & Cybersecurity Solutions Firm in Ramallah",
        "role": "متدرب أمن تطبيقات ويب وفحص ثغرات",
        "roleEn": "Web Security & Vulnerability Assessment Intern",
        "city": "رام الله، فلسطين",
        "cityEn": "Ramallah, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام أمن تطبيقات الويب (OWASP) وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف Burp Suite الأساسي في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core web application security (owasp) workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Basic Burp Suite to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "مراجعة أمنية شاملة وتقرير معالجة ثغرات لتطبيق ويب مؤسسي",
        "nameEn": "Comprehensive Web Application Security Review & Remediation Report",
        "role": "محلل أمن سيبراني مبتدئ",
        "roleEn": "Junior Cybersecurity",
        "tech": "OWASP, Burp Suite, Linux, Wireshark, SQL",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (مراجعة أمنية شاملة وتقرير معالجة ثغرات لتطبيق ويب مؤسسي) باستخدام OWASP, Burp Suite, Linux, Wireshark, SQL.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Comprehensive Web Application Security Review & Remediation Report) leveraging OWASP, Burp Suite, Linux, Wireshark, SQL.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "أمن تطبيقات الويب (OWASP)، أساسيات اختبار الاختراق الأخلاقي، تحليل السجلات والتنبيهات الأمنية، تقوية قواعد البيانات والخوادم، تطوير أنظمة آمنة",
      "tools": "Burp Suite الأساسي، Wireshark، Linux، أدوات تحليل السجلات، Git، SQL",
      "soft": "التفكير الدفاعي التحليلي، الأمانة المهنية، التوثيق الأمني الدقيق، التعلم المستمر",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Web Application Security (OWASP), Ethical Penetration Testing Fundamentals, Log & Alert Analysis, Database & Server Hardening, Secure Development",
      "tools": "Basic Burp Suite, Wireshark, Linux, Log Analysis Tools, Git, SQL",
      "soft": "Defensive Analytical Mindset, Ethical Integrity, Precise Security Reporting, Continuous Learning",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة أمن تطبيقات الويب وأساسيات اختبار الاختراق الأخلاقي",
        "nameEn": "Web App Security & Ethical Hacking Fundamentals Course",
        "issuer": "أكاديمية الأمن السيبراني التطبيقي",
        "issuerEn": "Applied Cybersecurity Academy",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال أنظمة المعلومات والتطبيقات الحاسوبية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Computer Information Systems.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "frozen_library_it": {
    "id": "frozen_library_it",
    "programId": "F1",
    "groupKey": "frozen",
    "level": "bachelor",
    "status": "frozen",
    "meta": {
      "mode": "demo",
      "program_id": "F1",
      "program_name_ar": "المكتبات وتقنية المعلومات",
      "level": "bachelor",
      "status": "frozen",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية التكنولوجيا والعلوم التطبيقية",
    "collegeEn": "Faculty of Technology & Applied Sciences",
    "majorAr": "المكتبات وتقنية المعلومات",
    "majorEn": "Library & Information Technology",
    "nameAr": "باسل خليل سليمان",
    "nameEn": "Basel Khalil Suleiman",
    "titleAr": "أمين مكتبة وأخصائي فهرسة وأرشفة رقمية",
    "titleEn": "Librarian & Digital Archiving Specialist",
    "email": "frozen-library-it@example.com",
    "phone": "0592488131",
    "cityAr": "الخليل",
    "cityEn": "Hebron",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/frozen-library-it-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج سابق في تخصص المكتبات وتقنية المعلومات من جامعة القدس المفتوحة، بأساس أكاديمي وميداني متين في الفهرسة والتصنيف المكتبي و إدارة أنظمة المكتبات الآلية. أمتلك خبرة عملية في استخدام أنظمة إدارة المكتبات (Koha) وتنفيذ الأعمال التخصصية بجودة وتنظيم عالٍ.",
    "summaryEn": "Former graduate in Library & Information Technology from Al-Quds Open University with solid academic and field foundation in Cataloging & Library Classification and Integrated Library Systems. Experienced in applying Integrated Library Systems (Koha) to execute specialized workflows with high accuracy and discipline.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع الخليل",
        "schoolEn": "Al-Quds Open University — Hebron Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "المكتبات وتقنية المعلومات",
        "majorEn": "Library & Information Technology",
        "year": "2017 – 2021",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "الفهرسة والتصنيف، أنظمة المعلومات المكتبية، الأرشفة الإلكترونية، مصادر المعلومات، إدارة المكتبات الرقمية",
        "coursesEn": "Cataloging & Classification, Library Information Systems, Electronic Archiving, Information Sources, Digital Libraries"
      }
    ],
    "experience": [
      {
        "company": "مكتبة بلدية ومركز أرشيف في نابلس",
        "companyEn": "Municipal Library & Archive Center in Nablus",
        "role": "مساعد أمين مكتبة وفهرسة رقمية",
        "roleEn": "Assistant Librarian & Digital Cataloging Officer",
        "city": "الخليل، فلسطين",
        "cityEn": "Hebron, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام الفهرسة والتصنيف المكتبي وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أنظمة إدارة المكتبات (Koha) في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core cataloging & library classification workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Integrated Library Systems (Koha) to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "فهرسة مجموعة كتب ووثائق محلية وبناء قاعدة بحث إلكترونية للمستفيدين",
        "nameEn": "Cataloging Local Collection & Building a Searchable Digital Library Database",
        "role": "أمين مكتبة",
        "roleEn": "Librarian",
        "tech": "Koha ILS, Digital Archiving, Cataloging Standards",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (فهرسة مجموعة كتب ووثائق محلية وبناء قاعدة بحث إلكترونية للمستفيدين) باستخدام Koha ILS, Digital Archiving, Cataloging Standards.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Cataloging Local Collection & Building a Searchable Digital Library Database) leveraging Koha ILS, Digital Archiving, Cataloging Standards.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "الفهرسة والتصنيف المكتبي، إدارة أنظمة المكتبات الآلية، الأرشفة الرقمية وتنظيم الوثائق، استرجاع المعلومات وبناء قواعد البيانات الببليوغرافية",
      "tools": "أنظمة إدارة المكتبات (Koha)، أدوات الفهرسة والأرشفة الرقمية، Microsoft Access وExcel",
      "soft": "التنظيم الدقيق، مساعدة الباحثين والمستفيدين، الصبر والترتيب، الأمانة التوثيقية",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Cataloging & Library Classification, Integrated Library Systems, Digital Archiving & Records Management, Information Retrieval & Bibliographic Databases",
      "tools": "Integrated Library Systems (Koha), Digital Archiving Tools, Microsoft Access & Excel",
      "soft": "Meticulous Organization, Researcher Support, Orderliness, Documentary Integrity",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة الأرشفة الإلكترونية وإدارة أنظمة المكتبات الحديثة",
        "nameEn": "Electronic Archiving & Modern Library Systems Course",
        "issuer": "مركز علوم المكتبات والمعلومات",
        "issuerEn": "Library & Information Science Center",
        "year": "2021"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال المكتبات وتقنية المعلومات.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Library & Information Technology.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "frozen_agri_marketing": {
    "id": "frozen_agri_marketing",
    "programId": "F2",
    "groupKey": "frozen",
    "level": "bachelor",
    "status": "frozen",
    "meta": {
      "mode": "demo",
      "program_id": "F2",
      "program_name_ar": "التسويق والإرشاد الزراعي",
      "level": "bachelor",
      "status": "frozen",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية الزراعة",
    "collegeEn": "Faculty of Agriculture",
    "majorAr": "التسويق والإرشاد الزراعي",
    "majorEn": "Agricultural Marketing & Extension",
    "nameAr": "جهاد جمال زهران",
    "nameEn": "Jihad Jamal Zahran",
    "titleAr": "مرشد زراعي ومنسق تسويق محاصيل ومنتجات زراعية",
    "titleEn": "Agricultural Extension Officer & Agribusiness Marketing Coordinator",
    "email": "frozen-agri-marketing@example.com",
    "phone": "0592496050",
    "cityAr": "نابلس",
    "cityEn": "Nablus",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/frozen-agri-marketing-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج سابق في تخصص التسويق والإرشاد الزراعي من جامعة القدس المفتوحة، بأساس أكاديمي وميداني متين في إرشاد وتدريب المزارعين و تسويق المحاصيل والمنتجات الزراعية. أمتلك خبرة عملية في استخدام Microsoft Excel وتنفيذ الأعمال التخصصية بجودة وتنظيم عالٍ.",
    "summaryEn": "Former graduate in Agricultural Marketing & Extension from Al-Quds Open University with solid academic and field foundation in Farmer Extension & Training and Agricultural Crop Marketing. Experienced in applying Microsoft Excel to execute specialized workflows with high accuracy and discipline.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع نابلس",
        "schoolEn": "Al-Quds Open University — Nablus Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "التسويق والإرشاد الزراعي",
        "majorEn": "Agricultural Marketing & Extension",
        "year": "2017 – 2021",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "التسويق الزراعي، الإرشاد الزراعي، التعاونيات الزراعية، اقتصاديات الإنتاج الزراعي، إدارة المشاريع الزراعية",
        "coursesEn": "Agricultural Marketing, Agricultural Extension, Agricultural Cooperatives, Farm Economics, Agribusiness Management"
      }
    ],
    "experience": [
      {
        "company": "جمعية وتعاونية تسويق زراعي في طولكرم",
        "companyEn": "Agricultural Marketing Cooperative in Tulkarm",
        "role": "مرشد ومنسق تسويق منتجات زراعية",
        "roleEn": "Agricultural Extension & Produce Marketing Officer",
        "city": "نابلس، فلسطين",
        "cityEn": "Nablus, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام إرشاد وتدريب المزارعين وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف Microsoft Excel في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core farmer extension & training workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Microsoft Excel to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد خطة تسويق موسمية وربط مزارعي تعاونية زراعية بالأسواق المحلية",
        "nameEn": "Seasonal Crop Marketing Plan & Local Market Linkage for a Farmers Cooperative",
        "role": "مرشد زراعي",
        "roleEn": "Agricultural Extension Officer",
        "tech": "Agri-Marketing, Extension Workshops, Excel",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد خطة تسويق موسمية وربط مزارعي تعاونية زراعية بالأسواق المحلية) باستخدام Agri-Marketing, Extension Workshops, Excel.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Seasonal Crop Marketing Plan & Local Market Linkage for a Farmers Cooperative) leveraging Agri-Marketing, Extension Workshops, Excel.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "إرشاد وتدريب المزارعين، تسويق المحاصيل والمنتجات الزراعية، تنظيم سلاسل الإمداد الزراعي، دراسة أسعار السوق الزراعي، العمل مع التعاونيات",
      "tools": "Microsoft Excel، نماذج تتبع الإنتاج والتسويق، أدوات إعداد نشرات الإرشاد الزراعي",
      "soft": "التواصل الميداني مع المزارعين، التفاوض التجاري، التنظيم اللوجستي، الإقناع",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Farmer Extension & Training, Agricultural Crop Marketing, Agri-Supply Chain Coordination, Agricultural Market Pricing, Cooperative Support",
      "tools": "Microsoft Excel, Crop Production & Marketing Trackers, Extension Bulletin Tools",
      "soft": "Field Communication with Farmers, Commercial Negotiation, Logistics Organization, Persuasion",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة سلاسل القيمة والتسويق التعاوني للمنتجات الزراعية",
        "nameEn": "Agricultural Value Chains & Cooperative Marketing Course",
        "issuer": "مركز الإرشاد والتسويق الزراعي",
        "issuerEn": "Agricultural Extension & Marketing Center",
        "year": "2021"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال التسويق والإرشاد الزراعي.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Agricultural Marketing & Extension.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "frozen_rural_dev": {
    "id": "frozen_rural_dev",
    "programId": "F3",
    "groupKey": "frozen",
    "level": "bachelor",
    "status": "frozen",
    "meta": {
      "mode": "demo",
      "program_id": "F3",
      "program_name_ar": "التنمية الريفية",
      "level": "bachelor",
      "status": "frozen",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية الزراعة",
    "collegeEn": "Faculty of Agriculture",
    "majorAr": "التنمية الريفية",
    "majorEn": "Rural Development",
    "nameAr": "شادي عادل الزعبي",
    "nameEn": "Shadi Adel Al-Zoubi",
    "titleAr": "منسق تنمية ريفية وبرامج دعم التجمعات الزراعية",
    "titleEn": "Rural Development & Community Livelihoods Coordinator",
    "email": "frozen-rural-dev@example.com",
    "phone": "0592503969",
    "cityAr": "بيت لحم",
    "cityEn": "Bethlehem",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/frozen-rural-dev-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج سابق في تخصص التنمية الريفية من جامعة القدس المفتوحة، بأساس أكاديمي وميداني متين في تقييم احتياجات التجمعات الريفية و تخطيط ومتابعة المشاريع الريفية الصغيرة. أمتلك خبرة عملية في استخدام أدوات المسح الميداني وتنفيذ الأعمال التخصصية بجودة وتنظيم عالٍ.",
    "summaryEn": "Former graduate in Rural Development from Al-Quds Open University with solid academic and field foundation in Rural Community Needs Assessment and Small Rural Project Management. Experienced in applying Field Survey Tools to execute specialized workflows with high accuracy and discipline.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع بيت لحم",
        "schoolEn": "Al-Quds Open University — Bethlehem Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "التنمية الريفية",
        "majorEn": "Rural Development",
        "year": "2016 – 2020",
        "gpa": "89.1% (ممتاز)",
        "gpaEn": "89.1% (Excellent)",
        "courses": "التنمية الريفية المستدامة، تقييم الاحتياجات المجتمعية، إدارة المشاريع الريفية، التعاونيات، الإرشاد الريفي",
        "coursesEn": "Sustainable Rural Development, Needs Assessment, Rural Project Management, Cooperatives, Rural Extension"
      }
    ],
    "experience": [
      {
        "company": "مؤسسة تنمية ريفية وأهلية في جنين",
        "companyEn": "Rural Development NGO in Jenin",
        "role": "منسق ميداني لمشاريع التنمية الريفية",
        "roleEn": "Rural Development Field Coordinator",
        "city": "بيت لحم، فلسطين",
        "cityEn": "Bethlehem, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام تقييم احتياجات التجمعات الريفية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أدوات المسح الميداني في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core rural community needs assessment workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Field Survey Tools to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "دراسة احتياجات تنموية شاملة ومقترح مشاريع إنتاجية أسرية لقرية ريفية",
        "nameEn": "Comprehensive Rural Needs Assessment & Family Livelihood Proposal",
        "role": "منسق تنمية ريفية",
        "roleEn": "Rural Development",
        "tech": "Needs Assessment, Rural M&E, Excel, Proposal Writing",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (دراسة احتياجات تنموية شاملة ومقترح مشاريع إنتاجية أسرية لقرية ريفية) باستخدام Needs Assessment, Rural M&E, Excel, Proposal Writing.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Comprehensive Rural Needs Assessment & Family Livelihood Proposal) leveraging Needs Assessment, Rural M&E, Excel, Proposal Writing.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تقييم احتياجات التجمعات الريفية، تخطيط ومتابعة المشاريع الريفية الصغيرة، دعم سبل العيش والزراعة الأسرية، التنسيق مع المجالس القروية والجمعيات",
      "tools": "أدوات المسح الميداني، Microsoft Excel، نماذج المتابعة والتقييم التنموي (M&E)",
      "soft": "العمل الميداني الريفي، التيسير المجتمعي، كتابة التقارير التنموية، بناء الثقة",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Rural Community Needs Assessment, Small Rural Project Management, Family Farming & Livelihoods Support, Village Council Liaison",
      "tools": "Field Survey Tools, Microsoft Excel, Development M&E Frameworks",
      "soft": "Rural Fieldwork, Community Facilitation, Development Reporting, Trust Building",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة إدارة مشاريع التنمية الريفية المستدامة",
        "nameEn": "Sustainable Rural Development Project Management Course",
        "issuer": "مركز التنمية الريفية والزراعية",
        "issuerEn": "Rural & Agricultural Development Center",
        "year": "2021"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال التنمية الريفية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Rural Development.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "frozen_economics": {
    "id": "frozen_economics",
    "programId": "F4",
    "groupKey": "frozen",
    "level": "bachelor",
    "status": "frozen",
    "meta": {
      "mode": "demo",
      "program_id": "F4",
      "program_name_ar": "الاقتصاد",
      "level": "bachelor",
      "status": "frozen",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم الإدارية والاقتصادية",
    "collegeEn": "Faculty of Administrative & Economic Sciences",
    "majorAr": "الاقتصاد",
    "majorEn": "Economics",
    "nameAr": "علاء منير كيلاني",
    "nameEn": "Alaa Munir Kilani",
    "titleAr": "محلل اقتصادي وإحصائي مبتدئ",
    "titleEn": "Junior Economic & Statistical Analyst",
    "email": "frozen-economics@example.com",
    "phone": "0592511888",
    "cityAr": "جنين",
    "cityEn": "Jenin",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/frozen-economics-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج سابق في تخصص الاقتصاد من جامعة القدس المفتوحة، بأساس أكاديمي وميداني متين في التحليل الاقتصادي الجزئي والكلي و الإحصاء والقياس الاقتصادي. أمتلك خبرة عملية في استخدام Microsoft Excel المتقدم وتنفيذ الأعمال التخصصية بجودة وتنظيم عالٍ.",
    "summaryEn": "Former graduate in Economics from Al-Quds Open University with solid academic and field foundation in Micro & Macroeconomic Analysis and Economic Statistics & Econometrics. Experienced in applying Advanced Microsoft Excel to execute specialized workflows with high accuracy and discipline.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع جنين",
        "schoolEn": "Al-Quds Open University — Jenin Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "الاقتصاد",
        "majorEn": "Economics",
        "year": "2017 – 2021",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "النظرية الاقتصادية الجزئية والكلية، الاقتصاد القياسي، الإحصاء التطبيقي، المالية العامة، التجارة الدولية، اقتصاديات التنمية",
        "coursesEn": "Micro & Macroeconomic Theory, Econometrics, Applied Statistics, Public Finance, International Trade, Development Economics"
      }
    ],
    "experience": [
      {
        "company": "وحدة دراسات اقتصادية ومالية في رام الله",
        "companyEn": "Economic & Financial Studies Unit in Ramallah",
        "role": "باحث ومحلل اقتصادي مساعد",
        "roleEn": "Assistant Economic Analyst",
        "city": "جنين، فلسطين",
        "cityEn": "Jenin, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام التحليل الاقتصادي الجزئي والكلي وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف Microsoft Excel المتقدم في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core micro & macroeconomic analysis workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Advanced Microsoft Excel to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد تقرير تحليلي حول مؤشرات التضخم والقدرة الشرائية في السوق المحلي",
        "nameEn": "Analytical Report on Local Inflation Trends & Purchasing Power",
        "role": "محلل اقتصادي",
        "roleEn": "Junior Economic",
        "tech": "Excel, SPSS, Econometrics, Macroeconomic Reporting",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد تقرير تحليلي حول مؤشرات التضخم والقدرة الشرائية في السوق المحلي) باستخدام Excel, SPSS, Econometrics, Macroeconomic Reporting.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Analytical Report on Local Inflation Trends & Purchasing Power) leveraging Excel, SPSS, Econometrics, Macroeconomic Reporting.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "التحليل الاقتصادي الجزئي والكلي، الإحصاء والقياس الاقتصادي، تحليل مؤشرات التضخم والأسواق، إعداد التقارير الاقتصادية ودراسات الجدوى",
      "tools": "Microsoft Excel المتقدم، SPSS، أدوات عرض البيانات والرسوم الإحصائية",
      "soft": "التفكير النقدي الكمي، الدقة في قراءة البيانات، الصياغة التحليلية، العرض المهني",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Micro & Macroeconomic Analysis, Economic Statistics & Econometrics, Inflation & Market Indicators Analysis, Economic & Feasibility Reporting",
      "tools": "Advanced Microsoft Excel, SPSS, Statistical Visualization Tools",
      "soft": "Quantitative Critical Thinking, Data Interpretation, Analytical Writing, Professional Presentation",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة التحليل الاقتصادي والقياس الإحصائي باستخدام SPSS وExcel",
        "nameEn": "Economic Analysis & Statistics with SPSS and Excel Course",
        "issuer": "معهد الدراسات الاقتصادية والمالية",
        "issuerEn": "Economic & Financial Studies Institute",
        "year": "2021"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الاقتصاد.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Economics.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "frozen_accounting_en": {
    "id": "frozen_accounting_en",
    "programId": "F5",
    "groupKey": "frozen",
    "level": "bachelor",
    "status": "frozen",
    "meta": {
      "mode": "demo",
      "program_id": "F5",
      "program_name_ar": "المحاسبة (مسار لغة إنجليزية)",
      "level": "bachelor",
      "status": "frozen",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم الإدارية والاقتصادية",
    "collegeEn": "Faculty of Administrative & Economic Sciences",
    "majorAr": "المحاسبة (مسار لغة إنجليزية)",
    "majorEn": "Accounting (English Track)",
    "nameAr": "نضال سعيد حمدان",
    "nameEn": "Nidal Saeed Hamdan",
    "titleAr": "محاسب مالي وتقارير دولية (مسار إنجليزي)",
    "titleEn": "Financial Accountant & IFRS Reporting Specialist",
    "email": "frozen-accounting-en@example.com",
    "phone": "0592519807",
    "cityAr": "طولكرم",
    "cityEn": "Tulkarm",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/frozen-accounting-en-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج سابق في تخصص المحاسبة (مسار لغة إنجليزية) من جامعة القدس المفتوحة، بأساس أكاديمي وميداني متين في المحاسبة المالية باللغة الإنجليزية و إعداد القوائم المالية وفق IFRS. أمتلك خبرة عملية في استخدام برامج المحاسبة (ERP) وتنفيذ الأعمال التخصصية بجودة وتنظيم عالٍ.",
    "summaryEn": "Former graduate in Accounting (English Track) from Al-Quds Open University with solid academic and field foundation in Financial Accounting in English and IFRS Financial Statements. Experienced in applying Accounting ERP Systems to execute specialized workflows with high accuracy and discipline.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع طولكرم",
        "schoolEn": "Al-Quds Open University — Tulkarm Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "المحاسبة (مسار لغة إنجليزية)",
        "majorEn": "Accounting (English Track)",
        "year": "2018 – 2022",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "Financial Accounting, Managerial Accounting, Auditing & Assurance, IFRS Standards, Cost Accounting, Financial Statement Analysis",
        "coursesEn": "Financial Accounting, Managerial Accounting, Auditing & Assurance, IFRS Standards, Cost Accounting, Financial Statement Analysis"
      }
    ],
    "experience": [
      {
        "company": "شركة تدقيق ومحاسبة دولية في رام الله",
        "companyEn": "Accounting & Audit Firm in Ramallah",
        "role": "محاسب مالي وتقارير بالإنجليزية",
        "roleEn": "English-Track Financial Accountant",
        "city": "طولكرم، فلسطين",
        "cityEn": "Tulkarm, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام المحاسبة المالية باللغة الإنجليزية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف برامج المحاسبة (ERP) في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core financial accounting in english workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Accounting ERP Systems to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تنفيذ دورة محاسبية كاملة وإعداد قوائم مالية سنوية باللغة الإنجليزية لشركة خدمات",
        "nameEn": "End-to-End Accounting Cycle & Annual IFRS Statements in English",
        "role": "محاسب مالي",
        "roleEn": "Financial Accountant",
        "tech": "IFRS, Excel Financial Modeling, ERP, English Reporting",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تنفيذ دورة محاسبية كاملة وإعداد قوائم مالية سنوية باللغة الإنجليزية لشركة خدمات) باستخدام IFRS, Excel Financial Modeling, ERP, English Reporting.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (End-to-End Accounting Cycle & Annual IFRS Statements in English) leveraging IFRS, Excel Financial Modeling, ERP, English Reporting.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "المحاسبة المالية باللغة الإنجليزية، إعداد القوائم المالية وفق IFRS، تسوية الحسابات والذمم، تحليل التكاليف والموازنات، استخدام الأنظمة المحاسبية",
      "tools": "برامج المحاسبة (ERP)، Microsoft Excel المتقدم، QuickBooks الأساسي",
      "soft": "الطلاقة المحاسبية بالإنجليزية، الدقة الرقمية، الأمانة المهنية، الالتزام بالمواعيد",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Financial Accounting in English, IFRS Financial Statements, Reconciliations & Receivables, Cost & Budget Analysis, Accounting ERP Systems",
      "tools": "Accounting ERP Systems, Advanced Microsoft Excel, QuickBooks Basics",
      "soft": "Bilingual Accounting Fluency, Numerical Precision, Ethical Integrity, Deadline Discipline",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة إعداد التقارير المالية وفق المعايير الدولية (IFRS)",
        "nameEn": "International Financial Reporting Standards (IFRS) Training",
        "issuer": "أكاديمية المحاسبة المهنية الدولية",
        "issuerEn": "International Professional Accounting Academy",
        "year": "2021"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال المحاسبة (مسار لغة إنجليزية).\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Accounting (English Track).\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "frozen_arabic_teaching": {
    "id": "frozen_arabic_teaching",
    "programId": "F6",
    "groupKey": "frozen",
    "level": "bachelor",
    "status": "frozen",
    "meta": {
      "mode": "demo",
      "program_id": "F6",
      "program_name_ar": "اللغة العربية وأساليب تدريسها",
      "level": "bachelor",
      "status": "frozen",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم التربوية",
    "collegeEn": "Faculty of Educational Sciences",
    "majorAr": "اللغة العربية وأساليب تدريسها",
    "majorEn": "Arabic Language & Teaching Methods",
    "nameAr": "ندى يوسف أبو عيشة",
    "nameEn": "Nada Yousef Abu Aisha",
    "titleAr": "معلمة لغة عربية وأساليب تدريس وتقويم تربوي",
    "titleEn": "Arabic Language Teacher & Pedagogy Specialist",
    "email": "frozen-arabic-teaching@example.com",
    "phone": "0592527726",
    "cityAr": "قلقيلية",
    "cityEn": "Qalqilya",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/frozen-arabic-teaching-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريجة سابقة في تخصص اللغة العربية وأساليب تدريسها من جامعة القدس المفتوحة، بأساس أكاديمي وميداني متين في تدريس النحو والبلاغة والتعبير و تخطيط الدروس والوحدات النحوية والأدبية. أمتلك خبرة عملية في استخدام الوسائل التعليمية اللغوية وتنفيذ الأعمال التخصصية بجودة وتنظيم عالٍ.",
    "summaryEn": "Former graduate in Arabic Language & Teaching Methods from Al-Quds Open University with solid academic and field foundation in Arabic Grammar and Rhetoric & Composition Instruction. Experienced in applying Language Teaching Aids to execute specialized workflows with high accuracy and discipline.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع قلقيلية",
        "schoolEn": "Al-Quds Open University — Qalqilya Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "اللغة العربية وأساليب تدريسها",
        "majorEn": "Arabic Language & Teaching Methods",
        "year": "2017 – 2021",
        "gpa": "89.1% (ممتاز)",
        "gpaEn": "89.1% (Excellent)",
        "courses": "طرق تدريس اللغة العربية، النحو والصرف، البلاغة العربية، القياس والتقويم، علم النفس التربوي، التربية العملية",
        "coursesEn": "Arabic Teaching Methods, Syntax & Morphology, Arabic Rhetoric, Assessment, Educational Psychology, Teaching Practicum"
      }
    ],
    "experience": [
      {
        "company": "مدرسة أساسية وثانوية في الخليل",
        "companyEn": "Primary & Secondary School in Hebron",
        "role": "معلمة لغة عربية",
        "roleEn": "Arabic Language Teacher",
        "city": "قلقيلية، فلسطين",
        "cityEn": "Qalqilya, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام تدريس النحو والبلاغة والتعبير وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف الوسائل التعليمية اللغوية في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core arabic grammar workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Language Teaching Aids to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تصميم خطة وحدة نحوية تفاعلية وأوراق تقويم لتنمية مهارات الإعراب والتعبير",
        "nameEn": "Interactive Arabic Grammar Instructional Unit & Assessment Pack",
        "role": "معلمة لغة عربية",
        "roleEn": "Arabic Language Teacher",
        "tech": "Arabic Pedagogy, Lesson Planning, Formative Assessment",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تصميم خطة وحدة نحوية تفاعلية وأوراق تقويم لتنمية مهارات الإعراب والتعبير) باستخدام Arabic Pedagogy, Lesson Planning, Formative Assessment.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Interactive Arabic Grammar Instructional Unit & Assessment Pack) leveraging Arabic Pedagogy, Lesson Planning, Formative Assessment.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تدريس النحو والبلاغة والتعبير، تخطيط الدروس والوحدات النحوية والأدبية، التقويم التشخيصي والختامي، معالجة ضعف القراءة والكتابة",
      "tools": "الوسائل التعليمية اللغوية، Microsoft Word وPowerPoint، أوراق العمل التفاعلية",
      "soft": "فصاحة التعبير، إدارة الصف، الصبر التربوي، التواصل الفعال مع الطلبة والأهل",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Arabic Grammar, Rhetoric & Composition Instruction, Unit & Lesson Planning, Diagnostic & Summative Assessment, Literacy Remediation",
      "tools": "Language Teaching Aids, MS Word & PowerPoint, Interactive Worksheets",
      "soft": "Linguistic Eloquence, Classroom Management, Patience, Effective Student-Parent Liaison",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة أساليب تدريس اللغة العربية والتقويم التربوي الحديث",
        "nameEn": "Modern Arabic Pedagogy & Assessment Certificate",
        "issuer": "مركز تدريب المعلمين والتطوير التربوي",
        "issuerEn": "Teacher Training & Development Center",
        "year": "2021"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال اللغة العربية وأساليب تدريسها.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Arabic Language & Teaching Methods.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "frozen_english_teaching": {
    "id": "frozen_english_teaching",
    "programId": "F7",
    "groupKey": "frozen",
    "level": "bachelor",
    "status": "frozen",
    "meta": {
      "mode": "demo",
      "program_id": "F7",
      "program_name_ar": "اللغة الإنجليزية وأساليب تدريسها",
      "level": "bachelor",
      "status": "frozen",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم التربوية",
    "collegeEn": "Faculty of Educational Sciences",
    "majorAr": "اللغة الإنجليزية وأساليب تدريسها",
    "majorEn": "English Language & Teaching Methods",
    "nameAr": "رائد كمال درويش",
    "nameEn": "Raed Kamal Darwish",
    "titleAr": "معلم لغة إنجليزية وأساليب تدريس المهارات الأربع",
    "titleEn": "English Language Teacher (TEFL Pedagogy)",
    "email": "frozen-english-teaching@example.com",
    "phone": "0592535645",
    "cityAr": "أريحا",
    "cityEn": "Jericho",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/frozen-english-teaching-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج سابق في تخصص اللغة الإنجليزية وأساليب تدريسها من جامعة القدس المفتوحة، بأساس أكاديمي وميداني متين في تدريس مهارات اللغة الإنجليزية الأربع (القراءة و الكتابة. أمتلك خبرة عملية في استخدام الوسائل السمعية والبصرية وتنفيذ الأعمال التخصصية بجودة وتنظيم عالٍ.",
    "summaryEn": "Former graduate in English Language & Teaching Methods from Al-Quds Open University with solid academic and field foundation in Teaching Four English Skills (Reading and Writing. Experienced in applying Audio-Visual Teaching Aids to execute specialized workflows with high accuracy and discipline.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع أريحا",
        "schoolEn": "Al-Quds Open University — Jericho Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "اللغة الإنجليزية وأساليب تدريسها",
        "majorEn": "English Language & Teaching Methods",
        "year": "2017 – 2021",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "أساليب تدريس اللغة الإنجليزية (TEFL)، اللغويات التطبيقية، الصوتيات، القياس والتقويم، إدارة الصف، التربية العملية",
        "coursesEn": "TEFL Methodology, Applied Linguistics, Phonetics, Language Testing, Classroom Management, Practicum"
      }
    ],
    "experience": [
      {
        "company": "مدرسة ومركز لغات في بيت لحم",
        "companyEn": "School & Language Center in Bethlehem",
        "role": "معلم لغة إنجليزية للمرحلتين الأساسية والثانوية",
        "roleEn": "English Language Teacher",
        "city": "أريحا، فلسطين",
        "cityEn": "Jericho, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام تدريس مهارات اللغة الإنجليزية الأربع (القراءة وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف الوسائل السمعية والبصرية في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core teaching four english skills (reading workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Audio-Visual Teaching Aids to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تصميم وحدة محادثة تفاعلية وأنشطة استماع لتطوير الطلاقة الشفوية للطلبة",
        "nameEn": "Communicative Speaking & Listening Unit for Student Oral Fluency",
        "role": "معلم لغة إنجليزية",
        "roleEn": "English Language Teacher (TEFL Pedagogy)",
        "tech": "TEFL, Lesson Planning, Communicative Activities",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تصميم وحدة محادثة تفاعلية وأنشطة استماع لتطوير الطلاقة الشفوية للطلبة) باستخدام TEFL, Lesson Planning, Communicative Activities.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Communicative Speaking & Listening Unit for Student Oral Fluency) leveraging TEFL, Lesson Planning, Communicative Activities.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تدريس مهارات اللغة الإنجليزية الأربع (القراءة، الكتابة، الاستماع، المحادثة)، تخطيط الدروس التواصلية، بناء الاختبارات وتقويم الأداء اللغوي، إدارة الصف التفاعلي",
      "tools": "الوسائل السمعية والبصرية، PowerPoint، بطاقات المحادثة، المنصات التعليمية الرقمية",
      "soft": "الطلاقة التدريسية، تشجيع المشاركة الصفية، مراعاة الفروق الفردية، التواصل الإيجابي",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Teaching Four English Skills (Reading, Writing, Listening, Speaking), Communicative Lesson Planning, Language Assessment, Interactive Classroom Management",
      "tools": "Audio-Visual Teaching Aids, PowerPoint, Conversation Flashcards, Digital LMS",
      "soft": "Instructional Fluency, Student Engagement, Differentiated Teaching, Positive Communication",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة طرائق تدريس اللغة الإنجليزية التفاعلية (TEFL)",
        "nameEn": "Communicative English Teaching (TEFL) Course",
        "issuer": "مركز اللغات والتطوير التربوي",
        "issuerEn": "Languages & Educational Development Center",
        "year": "2021"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال اللغة الإنجليزية وأساليب تدريسها.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in English Language & Teaching Methods.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "frozen_science_teaching": {
    "id": "frozen_science_teaching",
    "programId": "F8",
    "groupKey": "frozen",
    "level": "bachelor",
    "status": "frozen",
    "meta": {
      "mode": "demo",
      "program_id": "F8",
      "program_name_ar": "تعليم العلوم",
      "level": "bachelor",
      "status": "frozen",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم التربوية",
    "collegeEn": "Faculty of Educational Sciences",
    "majorAr": "تعليم العلوم",
    "majorEn": "Science Teaching",
    "nameAr": "جنى مازن صباح",
    "nameEn": "Jana Mazen Sabbah",
    "titleAr": "معلمة علوم وتجارب مخبرية مدرسية",
    "titleEn": "Science Teacher & School Lab Instructor",
    "email": "frozen-science-teaching@example.com",
    "phone": "0592543564",
    "cityAr": "سلفيت",
    "cityEn": "Salfit",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/frozen-science-teaching-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريجة سابقة في تخصص تعليم العلوم من جامعة القدس المفتوحة، بأساس أكاديمي وميداني متين في تدريس العلوم العامة والفيزياء والكيمياء والأحياء المدرسية و إعداد وتنفيذ التجارب المخبرية الآمنة. أمتلك خبرة عملية في استخدام أدوات ومختبرات العلوم المدرسية وتنفيذ الأعمال التخصصية بجودة وتنظيم عالٍ.",
    "summaryEn": "Former graduate in Science Teaching from Al-Quds Open University with solid academic and field foundation in General Science Instruction and Safe School Lab Experiments. Experienced in applying School Science Lab Apparatus to execute specialized workflows with high accuracy and discipline.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع سلفيت",
        "schoolEn": "Al-Quds Open University — Salfit Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "تعليم العلوم",
        "majorEn": "Science Teaching",
        "year": "2016 – 2020",
        "gpa": "86.4% (جيد جداً)",
        "gpaEn": "86.4% (Very Good)",
        "courses": "طرق تدريس العلوم، تقنيات المختبرات المدرسية، الفيزياء والكيمياء والأحياء العامة، القياس والتقويم، التربية العملية",
        "coursesEn": "Science Teaching Methods, School Lab Techniques, General Physics/Chemistry/Biology, Assessment, Practicum"
      }
    ],
    "experience": [
      {
        "company": "مدرسة أساسية وثانوية في نابلس",
        "companyEn": "Primary & Secondary School in Nablus",
        "role": "معلمة علوم ومشرفة مختبر مدرسي",
        "roleEn": "Science Teacher & School Lab Supervisor",
        "city": "سلفيت، فلسطين",
        "cityEn": "Salfit, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام تدريس العلوم العامة والفيزياء والكيمياء والأحياء المدرسية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أدوات ومختبرات العلوم المدرسية في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core general science instruction workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized School Science Lab Apparatus to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد دليل تجارب صفية ومخبرية آمنة لمناهج العلوم الأساسية",
        "nameEn": "Safe Classroom & Lab Experiments Guide for Primary Science",
        "role": "معلمة علوم",
        "roleEn": "Science Teacher",
        "tech": "Inquiry-Based Learning, School Labs, Safety Protocols",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد دليل تجارب صفية ومخبرية آمنة لمناهج العلوم الأساسية) باستخدام Inquiry-Based Learning, School Labs, Safety Protocols.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Safe Classroom & Lab Experiments Guide for Primary Science) leveraging Inquiry-Based Learning, School Labs, Safety Protocols.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تدريس العلوم العامة والفيزياء والكيمياء والأحياء المدرسية، إعداد وتنفيذ التجارب المخبرية الآمنة، تخطيط الدروس الاستقصائية، القياس والتقويم العملي",
      "tools": "أدوات ومختبرات العلوم المدرسية، المحاكاة التفاعلية للتجارب، PowerPoint",
      "soft": "إثارة الفضول العلمي، السلامة المخبرية، التبسيط العملي، التنظيم الصفي",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "General Science Instruction, Safe School Lab Experiments, Inquiry-Based Lesson Planning, Practical & Written Assessment",
      "tools": "School Science Lab Apparatus, Interactive Lab Simulations, PowerPoint",
      "soft": "Scientific Curiosity Building, Lab Safety, Practical Simplification, Classroom Organization",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة الاستقصاء العلمي وإدارة المختبرات المدرسية",
        "nameEn": "Scientific Inquiry & School Lab Management Course",
        "issuer": "مركز التطوير التربوي والعلمي",
        "issuerEn": "Science & Educational Development Center",
        "year": "2021"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال تعليم العلوم.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Science Teaching.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "frozen_math_teaching": {
    "id": "frozen_math_teaching",
    "programId": "F9",
    "groupKey": "frozen",
    "level": "bachelor",
    "status": "frozen",
    "meta": {
      "mode": "demo",
      "program_id": "F9",
      "program_name_ar": "الرياضيات وأساليب تدريسها",
      "level": "bachelor",
      "status": "frozen",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم التربوية",
    "collegeEn": "Faculty of Educational Sciences",
    "majorAr": "الرياضيات وأساليب تدريسها",
    "majorEn": "Mathematics & Teaching Methods",
    "nameAr": "وائل فؤاد نصر الله",
    "nameEn": "Wael Fuad Nasrallah",
    "titleAr": "معلم رياضيات وتصميم أنشطة هندسية تفاعلية",
    "titleEn": "Mathematics Teacher & Interactive Geometry Educator",
    "email": "frozen-math-teaching@example.com",
    "phone": "0592551483",
    "cityAr": "طوباس",
    "cityEn": "Tubas",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/frozen-math-teaching-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج سابق في تخصص الرياضيات وأساليب تدريسها من جامعة القدس المفتوحة، بأساس أكاديمي وميداني متين في تدريس مسائل الرياضيات والجبر والهندسة و تبسيط المفاهيم المجردة. أمتلك خبرة عملية في استخدام GeoGebra وتنفيذ الأعمال التخصصية بجودة وتنظيم عالٍ.",
    "summaryEn": "Former graduate in Mathematics & Teaching Methods from Al-Quds Open University with solid academic and field foundation in Algebra and Geometry & Problem-Solving Instruction. Experienced in applying GeoGebra to execute specialized workflows with high accuracy and discipline.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — فرع طوباس",
        "schoolEn": "Al-Quds Open University — Tubas Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor of Arts",
        "major": "الرياضيات وأساليب تدريسها",
        "majorEn": "Mathematics & Teaching Methods",
        "year": "2017 – 2021",
        "gpa": "89.1% (ممتاز)",
        "gpaEn": "89.1% (Excellent)",
        "courses": "طرق تدريس الرياضيات، الجبر والهندسة، التفاضل والتكامل، القياس والتقويم، تكنولوجيا التعليم، التربية العملية",
        "coursesEn": "Math Teaching Methods, Algebra & Geometry, Calculus, Assessment, EdTech, Teaching Practicum"
      }
    ],
    "experience": [
      {
        "company": "مدرسة ثانوية وأساسية في جنين",
        "companyEn": "Secondary & Primary School in Jenin",
        "role": "معلم رياضيات",
        "roleEn": "Mathematics Teacher",
        "city": "طوباس، فلسطين",
        "cityEn": "Tubas, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام تدريس مسائل الرياضيات والجبر والهندسة وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف GeoGebra في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core algebra workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized GeoGebra to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تصميم سلسلة أنشطة هندسية تفاعلية عبر GeoGebra لتعزيز الفهم البصري للطلبة",
        "nameEn": "Interactive GeoGebra Geometry Activities for Visual Conceptual Mastery",
        "role": "معلم رياضيات",
        "roleEn": "Mathematics Teacher",
        "tech": "GeoGebra, Math Pedagogy, Diagnostic Assessment",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تصميم سلسلة أنشطة هندسية تفاعلية عبر GeoGebra لتعزيز الفهم البصري للطلبة) باستخدام GeoGebra, Math Pedagogy, Diagnostic Assessment.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Interactive GeoGebra Geometry Activities for Visual Conceptual Mastery) leveraging GeoGebra, Math Pedagogy, Diagnostic Assessment.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تدريس مسائل الرياضيات والجبر والهندسة، تبسيط المفاهيم المجردة، توظيف البرمجيات الهندسية التفاعلية، تخطيط الدروس وبناء الاختبارات التشخيصية",
      "tools": "GeoGebra، Microsoft PowerPoint، أوراق عمل تفاعلية، أدوات التقويم الرياضي",
      "soft": "التفكير المنطقي المنظم، الصبر في الشرح، تحفيز مهارات حل المسائل، التواصل التربوي",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Algebra, Geometry & Problem-Solving Instruction, Concept Simplification, Interactive Geometry Software, Lesson Planning & Diagnostic Testing",
      "tools": "GeoGebra, Microsoft PowerPoint, Interactive Worksheets, Math Assessment Tools",
      "soft": "Structured Logical Thinking, Patient Instruction, Problem-Solving Coaching, Pedagogical Communication",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة توظيف GeoGebra واستراتيجيات حل المسائل في تدريس الرياضيات",
        "nameEn": "GeoGebra & Problem-Solving Math Pedagogy Course",
        "issuer": "مركز تدريب معلمي الرياضيات والعلوم",
        "issuerEn": "Math & Science Teachers Training Center",
        "year": "2021"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الرياضيات وأساليب تدريسها.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Mathematics & Teaching Methods.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "m_sharia_judiciary": {
    "id": "m_sharia_judiciary",
    "programId": "M1",
    "groupKey": "masters",
    "level": "master",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "M1",
      "program_name_ar": "القضاء الشرعي والسياسة الشرعية",
      "level": "master",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects",
        "research"
      ],
      "missing": []
    },
    "collegeAr": "عمادة الدراسات العليا والبحث العلمي",
    "collegeEn": "Deanship of Graduate Studies & Scientific Research",
    "majorAr": "القضاء الشرعي والسياسة الشرعية",
    "majorEn": "Sharia Judiciary & Islamic Policy",
    "nameAr": "يزن محمود منصور",
    "nameEn": "Yazan Mahmoud Mansour",
    "titleAr": "باحث شرعي ومستشار أسري متخصص في المحاكم الشرعية",
    "titleEn": "Senior Sharia Legal Researcher & Family Advisory Specialist",
    "email": "m-sharia-judiciary@example.com",
    "phone": "0592559402",
    "cityAr": "القدس",
    "cityEn": "Jerusalem",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/m-sharia-judiciary-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصل على درجة الماجستير في القضاء الشرعي والسياسة الشرعية من جامعة القدس المفتوحة، مع خبرة تطبيقية في صياغة لوائح الدعاوى والمذكرات القانونية و أصول المحاكمات الشرعية. أوظّف أدوات قواعد البيانات الفقهية والقضائية ومنهجيات التحليل المتقدمة لتطوير الأداء المؤسسي وتقديم حلول عملية قابلة للقياس.",
    "summaryEn": "Master’s graduate in Sharia Judiciary & Islamic Policy from Al-Quds Open University with applied expertise in Legal Pleadings & Memoranda Drafting and Sharia Court Procedures. Applies Jurisprudential & Judicial Databases and structured analytical frameworks to strengthen institutional outcomes and deliver measurable value.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — عمادة الدراسات العليا",
        "schoolEn": "Al-Quds Open University — Deanship of Graduate Studies",
        "degree": "ماجستير",
        "degreeEn": "Master Degree",
        "major": "القضاء الشرعي والسياسة الشرعية",
        "majorEn": "Sharia Judiciary & Islamic Policy",
        "year": "2023 – 2025",
        "gpa": "89.5% (ممتاز)",
        "gpaEn": "89.5% (Excellent)",
        "courses": "أصول المحاكمات الشرعية المتقدمة، السياسة الشرعية، فقه الأسرة المقارن، مناهج البحث الفقهي والقضائي",
        "coursesEn": "Advanced Sharia Court Procedures, Islamic Legal Policy, Comparative Family Fiqh, Legal Research Methodology"
      },
      {
        "school": "جامعة القدس المفتوحة — فرع القدس",
        "schoolEn": "Al-Quds Open University — Jerusalem Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "القضاء والسياسة الشرعية",
        "majorEn": "Sharia Judiciary & Islamic Policy",
        "year": "2018 – 2022",
        "gpa": "85.2% (جيد جداً)",
        "gpaEn": "85.2% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "مكتب استشارات قانونية وشرعية في الخليل",
        "companyEn": "Sharia Legal Advisory Office in Hebron",
        "role": "باحث شرعي ومساعد مستشار أسري",
        "roleEn": "Sharia Legal Researcher & Family Advisor",
        "city": "القدس، فلسطين",
        "cityEn": "Jerusalem, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام صياغة لوائح الدعاوى والمذكرات القانونية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف قواعد البيانات الفقهية والقضائية في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core legal pleadings & memoranda drafting workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Jurisprudential & Judicial Databases to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "دراسة حالة بحثية في إجراءات الإثبات والنفقة في القضاء الشرعي المعاصر",
        "nameEn": "Applied Research Case Study on Evidence & Maintenance Procedures in Sharia Courts",
        "role": "باحث شرعي",
        "roleEn": "Senior Sharia Legal Researcher",
        "tech": "Comparative Fiqh, Legal Drafting, Court Procedures",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (دراسة حالة بحثية في إجراءات الإثبات والنفقة في القضاء الشرعي المعاصر) باستخدام Comparative Fiqh, Legal Drafting, Court Procedures.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Applied Research Case Study on Evidence & Maintenance Procedures in Sharia Courts) leveraging Comparative Fiqh, Legal Drafting, Court Procedures.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "صياغة لوائح الدعاوى والمذكرات القانونية، أصول المحاكمات الشرعية، البحث الفقهي المقارن، الاستشارات الأسرية، التحليل القضائي والسياسة الشرعية",
      "tools": "قواعد البيانات الفقهية والقضائية، Microsoft Word، أدوات الأرشفة والبحث الأكاديمي",
      "soft": "الحياد والرزانة القضائية، الصياغة القانونية الدقيقة، مهارات الإصلاح الأسري، التحليل المقارن",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Legal Pleadings & Memoranda Drafting, Sharia Court Procedures, Comparative Fiqh Research, Family Legal Advisory, Judicial Policy Analysis",
      "tools": "Jurisprudential & Judicial Databases, Microsoft Word, Academic Research Tools",
      "soft": "Judicial Composure, Legal Drafting Precision, Family Mediation, Comparative Analysis",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة متقدمة في صياغة المذكرات القضائية والوساطة الأسرية",
        "nameEn": "Advanced Judicial Drafting & Family Mediation Course",
        "issuer": "معهد الدراسات القضائية والشرعية",
        "issuerEn": "Judicial & Sharia Studies Institute",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال القضاء الشرعي والسياسة الشرعية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Sharia Judiciary & Islamic Policy.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "m_child_care": {
    "id": "m_child_care",
    "programId": "M2",
    "groupKey": "masters",
    "level": "master",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "M2",
      "program_name_ar": "رعاية الطفل وتنميته",
      "level": "master",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects",
        "research"
      ],
      "missing": []
    },
    "collegeAr": "عمادة الدراسات العليا والبحث العلمي",
    "collegeEn": "Deanship of Graduate Studies & Scientific Research",
    "majorAr": "رعاية الطفل وتنميته",
    "majorEn": "Child Care & Development",
    "nameAr": "فرح حسن التميمي",
    "nameEn": "Farah Hasan Al-Tamimi",
    "titleAr": "منسقة برامج طفولة ومديرة مركز تنمية طفل",
    "titleEn": "Childhood Programs Coordinator & Child Development Center Manager",
    "email": "m-child-care@example.com",
    "phone": "0592567321",
    "cityAr": "غزة",
    "cityEn": "Gaza",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/m-child-care-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصلة على درجة الماجستير في رعاية الطفل وتنميته من جامعة القدس المفتوحة، مع خبرة تطبيقية في تقييم نمو الطفل الشامل و تصميم برامج التدخل المبكر. أوظّف أدوات مقاييس النمو المبكر ومنهجيات التحليل المتقدمة لتطوير الأداء المؤسسي وتقديم حلول عملية قابلة للقياس.",
    "summaryEn": "Master’s graduate in Child Care & Development from Al-Quds Open University with applied expertise in Comprehensive Child Development Assessment and Early Intervention Program Design. Applies Early Development Scales and structured analytical frameworks to strengthen institutional outcomes and deliver measurable value.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — عمادة الدراسات العليا",
        "schoolEn": "Al-Quds Open University — Deanship of Graduate Studies",
        "degree": "ماجستير",
        "degreeEn": "Master Degree",
        "major": "رعاية الطفل وتنميته",
        "majorEn": "Child Care & Development",
        "year": "2023 – 2025",
        "gpa": "89.5% (ممتاز)",
        "gpaEn": "89.5% (Excellent)",
        "courses": "نظريات نمو الطفل المتقدمة، التدخل المبكر، حماية الطفولة، إدارة برامج الطفولة، مناهج البحث التربوي",
        "coursesEn": "Advanced Child Development Theories, Early Intervention, Child Protection, Program Management, Research Methods"
      },
      {
        "school": "جامعة القدس المفتوحة — فرع غزة",
        "schoolEn": "Al-Quds Open University — Gaza Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "رعاية الطفل",
        "majorEn": "Child Care",
        "year": "2018 – 2022",
        "gpa": "85.2% (جيد جداً)",
        "gpaEn": "85.2% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "مؤسسة أهلية لبرامج الطفولة في بيت لحم",
        "companyEn": "Childhood Programs NGO in Bethlehem",
        "role": "منسقة برامج طفولة وتدخل مبكر",
        "roleEn": "Childhood & Early Intervention Coordinator",
        "city": "غزة، فلسطين",
        "cityEn": "Gaza, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام تقييم نمو الطفل الشامل وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف مقاييس النمو المبكر في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core comprehensive child development assessment workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Early Development Scales to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تصميم برنامج دعم نفسي اجتماعي وتدخل مبكر لأطفال الحضانات والأسر",
        "nameEn": "Psychosocial Support & Early Intervention Program for Nursery Children & Families",
        "role": "منسقة برامج طفولة",
        "roleEn": "Childhood Programs Coordinator",
        "tech": "Early Intervention, Child Protection, Program M&E",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تصميم برنامج دعم نفسي اجتماعي وتدخل مبكر لأطفال الحضانات والأسر) باستخدام Early Intervention, Child Protection, Program M&E.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Psychosocial Support & Early Intervention Program for Nursery Children & Families) leveraging Early Intervention, Child Protection, Program M&E.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تقييم نمو الطفل الشامل، تصميم برامج التدخل المبكر، العمل الإرشادي مع الأسر، سياسات حماية الطفل، إدارة مراكز الطفولة والفرق التربوية",
      "tools": "مقاييس النمو المبكر، أدوات المتابعة والتقييم (M&E)، Microsoft Office",
      "soft": "القيادة التربوية، التخطيط البرامجي، التشبيك مع المؤسسات، الحساسية لاحتياجات الطفل",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Comprehensive Child Development Assessment, Early Intervention Program Design, Family Engagement, Child Protection Policy, Center Management",
      "tools": "Early Development Scales, Program M&E Tools, Microsoft Office",
      "soft": "Pedagogical Leadership, Program Planning, Institutional Networking, Child-Centered Sensitivity",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة إدارة برامج الطفولة المبكرة وحماية الطفل",
        "nameEn": "Early Childhood Program Management & Protection Certificate",
        "issuer": "مركز تنمية الطفولة والأسرة",
        "issuerEn": "Childhood & Family Development Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال رعاية الطفل وتنميته.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Child Care & Development.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "m_english_lit": {
    "id": "m_english_lit",
    "programId": "M3",
    "groupKey": "masters",
    "level": "master",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "M3",
      "program_name_ar": "الأدب الإنجليزي",
      "level": "master",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects",
        "research"
      ],
      "missing": []
    },
    "collegeAr": "عمادة الدراسات العليا والبحث العلمي",
    "collegeEn": "Deanship of Graduate Studies & Scientific Research",
    "majorAr": "الأدب الإنجليزي",
    "majorEn": "English Literature",
    "nameAr": "سارة ناصر عبيد",
    "nameEn": "Sara Nasser Obeid",
    "titleAr": "محاضرة لغة وأدب إنجليزي ومترجمة ومحررة أكاديمية",
    "titleEn": "English Language & Literature Lecturer and Academic Editor",
    "email": "m-english-lit@example.com",
    "phone": "0592575240",
    "cityAr": "رام الله",
    "cityEn": "Ramallah",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/m-english-lit-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصلة على درجة الماجستير في الأدب الإنجليزي من جامعة القدس المفتوحة، مع خبرة تطبيقية في النقد الأدبي الحديث و الكتابة الأكاديمية والبحثية بالإنجليزية. أوظّف أدوات قواعد البيانات البحثية (JSTOR/MLA) ومنهجيات التحليل المتقدمة لتطوير الأداء المؤسسي وتقديم حلول عملية قابلة للقياس.",
    "summaryEn": "Master’s graduate in English Literature from Al-Quds Open University with applied expertise in Modern Literary Criticism and Academic Writing & Research. Applies Academic Databases (JSTOR/MLA) and structured analytical frameworks to strengthen institutional outcomes and deliver measurable value.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — عمادة الدراسات العليا",
        "schoolEn": "Al-Quds Open University — Deanship of Graduate Studies",
        "degree": "ماجستير",
        "degreeEn": "Master Degree",
        "major": "الأدب الإنجليزي",
        "majorEn": "English Literature",
        "year": "2023 – 2025",
        "gpa": "89.5% (ممتاز)",
        "gpaEn": "89.5% (Excellent)",
        "courses": "النقد الأدبي المعاصر، الأدب المقارن، الرواية والشعر الإنجليزي الحديث، مناهج البحث الأدبي",
        "coursesEn": "Contemporary Literary Criticism, Comparative Literature, Modern English Fiction & Poetry, Literary Research Methods"
      },
      {
        "school": "جامعة القدس المفتوحة — فرع رام الله",
        "schoolEn": "Al-Quds Open University — Ramallah Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "اللغة الإنجليزية وآدابها",
        "majorEn": "English Language & Literature",
        "year": "2018 – 2022",
        "gpa": "85.2% (جيد جداً)",
        "gpaEn": "85.2% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "مركز لغات وتدريب جامعي في رام الله",
        "companyEn": "University Languages & Training Center in Ramallah",
        "role": "محاضرة لغة إنجليزية ومحررة محتوى أكاديمي",
        "roleEn": "English Instructor & Academic Content Editor",
        "city": "رام الله، فلسطين",
        "cityEn": "Ramallah, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام النقد الأدبي الحديث وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف قواعد البيانات البحثية (JSTOR/MLA) في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core modern literary criticism workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Academic Databases (JSTOR/MLA) to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "دراسة بحثية تحليلية حول تمثيلات الهوية الثقافية في الرواية الفلسطينية المترجمة",
        "nameEn": "Research Paper on Cultural Identity Representation in Translated Palestinian Fiction",
        "role": "محاضرة لغة",
        "roleEn": "English Language",
        "tech": "Literary Criticism, Academic Writing, MLA, Translation",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (دراسة بحثية تحليلية حول تمثيلات الهوية الثقافية في الرواية الفلسطينية المترجمة) باستخدام Literary Criticism, Academic Writing, MLA, Translation.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Research Paper on Cultural Identity Representation in Translated Palestinian Fiction) leveraging Literary Criticism, Academic Writing, MLA, Translation.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "النقد الأدبي الحديث، الكتابة الأكاديمية والبحثية بالإنجليزية، التحرير والمراجعة النصية، الترجمة الأدبية، تدريس الأدب ومهارات الكتابة الجامعية",
      "tools": "قواعد البيانات البحثية (JSTOR/MLA)، أدوات التحرير الأكاديمي، أنظمة التعلم الإلكتروني",
      "soft": "التحليل النقدي العميق، البلاغة الأكاديمية، الإرشاد الطلابي، الإلقاء الجامعي",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Modern Literary Criticism, Academic Writing & Research, Textual Editing, Literary Translation, University-Level Literature & Composition Instruction",
      "tools": "Academic Databases (JSTOR/MLA), Academic Editing Tools, LMS Platforms",
      "soft": "Deep Critical Analysis, Academic Eloquence, Student Mentoring, Lecturing",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة تصميم المساقات الجامعية والتحرير الأكاديمي بالإنجليزية",
        "nameEn": "University Course Design & Academic English Editing Course",
        "issuer": "معهد الدراسات الأدبية واللغوية",
        "issuerEn": "Institute of Literary & Linguistic Studies",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الأدب الإنجليزي.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in English Literature.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "m_csr_sustainability": {
    "id": "m_csr_sustainability",
    "programId": "M4",
    "groupKey": "masters",
    "level": "master",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "M4",
      "program_name_ar": "المسؤولية المجتمعية والتنمية المستدامة",
      "level": "master",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects",
        "research"
      ],
      "missing": []
    },
    "collegeAr": "عمادة الدراسات العليا والبحث العلمي",
    "collegeEn": "Deanship of Graduate Studies & Scientific Research",
    "majorAr": "المسؤولية المجتمعية والتنمية المستدامة",
    "majorEn": "Corporate Social Responsibility & Sustainable Development",
    "nameAr": "محمود وليد البيطار",
    "nameEn": "Mahmoud Walid Al-Bitar",
    "titleAr": "منسق مسؤولية مجتمعية واستدامة مؤسسية (CSR / ESG)",
    "titleEn": "CSR & Corporate Sustainability Coordinator",
    "email": "m-csr-sustainability@example.com",
    "phone": "0592583159",
    "cityAr": "الخليل",
    "cityEn": "Hebron",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/m-csr-sustainability-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصل على درجة الماجستير في المسؤولية المجتمعية والتنمية المستدامة من جامعة القدس المفتوحة، مع خبرة تطبيقية في تقييم الأثر الاجتماعي و إعداد تقارير الاستدامة. أوظّف أدوات أطر تقارير الاستدامة (GRI/SDGs) ومنهجيات التحليل المتقدمة لتطوير الأداء المؤسسي وتقديم حلول عملية قابلة للقياس.",
    "summaryEn": "Master’s graduate in Corporate Social Responsibility & Sustainable Development from Al-Quds Open University with applied expertise in Social Impact Assessment and Sustainability Reporting. Applies Sustainability Reporting Frameworks (GRI/SDGs) and structured analytical frameworks to strengthen institutional outcomes and deliver measurable value.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — عمادة الدراسات العليا",
        "schoolEn": "Al-Quds Open University — Deanship of Graduate Studies",
        "degree": "ماجستير",
        "degreeEn": "Master Degree",
        "major": "المسؤولية المجتمعية والتنمية المستدامة",
        "majorEn": "Corporate Social Responsibility & Sustainable Development",
        "year": "2023 – 2025",
        "gpa": "89.5% (ممتاز)",
        "gpaEn": "89.5% (Excellent)",
        "courses": "المسؤولية المجتمعية للمؤسسات، التنمية المستدامة ومؤشرات SDGs، تقييم الأثر الاجتماعي، الحوكمة البيئية والاجتماعية",
        "coursesEn": "Corporate Social Responsibility, Sustainable Development & SDGs, Social Impact Evaluation, ESG Governance"
      },
      {
        "school": "جامعة القدس المفتوحة — فرع الخليل",
        "schoolEn": "Al-Quds Open University — Hebron Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "إدارة الأعمال",
        "majorEn": "Business Administration",
        "year": "2018 – 2022",
        "gpa": "85.2% (جيد جداً)",
        "gpaEn": "85.2% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "مؤسسة خدمات وشركة وطنية في رام الله",
        "companyEn": "Corporate & Services Organization in Ramallah",
        "role": "منسق برامج مسؤولية مجتمعية واستدامة",
        "roleEn": "CSR & Sustainability Programs Coordinator",
        "city": "الخليل، فلسطين",
        "cityEn": "Hebron, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام تقييم الأثر الاجتماعي وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أطر تقارير الاستدامة (GRI/SDGs) في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core social impact assessment workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Sustainability Reporting Frameworks (GRI/SDGs) to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد تقرير قياس أثر اجتماعي ومبادرة استدامة متوافقة مع أهداف التنمية المستدامة",
        "nameEn": "Social Impact Assessment Report & SDG-Aligned Corporate Initiative",
        "role": "منسق مسؤولية مجتمعية",
        "roleEn": "CSR",
        "tech": "SDG Indicators, Social Impact, GRI Reporting, Partnerships",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد تقرير قياس أثر اجتماعي ومبادرة استدامة متوافقة مع أهداف التنمية المستدامة) باستخدام SDG Indicators, Social Impact, GRI Reporting, Partnerships.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Social Impact Assessment Report & SDG-Aligned Corporate Initiative) leveraging SDG Indicators, Social Impact, GRI Reporting, Partnerships.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تقييم الأثر الاجتماعي، إعداد تقارير الاستدامة، إدارة الشراكات المجتمعية، مواءمة مؤشرات أهداف التنمية المستدامة (SDGs)، حوكمة المبادرات",
      "tools": "أطر تقارير الاستدامة (GRI/SDGs)، Microsoft Excel وPowerPoint، أدوات قياس الأثر",
      "soft": "بناء الشراكات الاستراتيجية، التواصل المؤسسي، القيادة المجتمعية، التفكير المستدام",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Social Impact Assessment, Sustainability Reporting, Community Partnership Management, SDG Indicators Alignment, Initiative Governance",
      "tools": "Sustainability Reporting Frameworks (GRI/SDGs), MS Excel & PowerPoint, Impact Measurement Tools",
      "soft": "Strategic Partnerships, Corporate Communications, Community Leadership, Sustainability Mindset",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة إعداد تقارير الاستدامة وتقييم الأثر الاجتماعي",
        "nameEn": "Sustainability Reporting & Social Impact Assessment Course",
        "issuer": "مركز الحوكمة والتنمية المستدامة",
        "issuerEn": "Governance & Sustainable Development Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال المسؤولية المجتمعية والتنمية المستدامة.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Corporate Social Responsibility & Sustainable Development.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "m_digital_biz": {
    "id": "m_digital_biz",
    "programId": "M5",
    "groupKey": "masters",
    "level": "master",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "M5",
      "program_name_ar": "إدارة الأعمال الرقمية",
      "level": "master",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects",
        "research"
      ],
      "missing": []
    },
    "collegeAr": "عمادة الدراسات العليا والبحث العلمي",
    "collegeEn": "Deanship of Graduate Studies & Scientific Research",
    "majorAr": "إدارة الأعمال الرقمية",
    "majorEn": "Digital Business Management",
    "nameAr": "خالد سمير جرار",
    "nameEn": "Khaled Samir Jarrar",
    "titleAr": "أخصائي تحول رقمي وإدارة منتجات ومنصات رقمية",
    "titleEn": "Digital Transformation & Digital Product Specialist",
    "email": "m-digital-biz@example.com",
    "phone": "0592591078",
    "cityAr": "نابلس",
    "cityEn": "Nablus",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/m-digital-biz-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصل على درجة الماجستير في إدارة الأعمال الرقمية من جامعة القدس المفتوحة، مع خبرة تطبيقية في تصميم نماذج الأعمال الرقمية و تحليلات البيانات والأداء. أوظّف أدوات Google Analytics ومنهجيات التحليل المتقدمة لتطوير الأداء المؤسسي وتقديم حلول عملية قابلة للقياس.",
    "summaryEn": "Master’s graduate in Digital Business Management from Al-Quds Open University with applied expertise in Digital Business Models and Business & Product Analytics. Applies Google Analytics and structured analytical frameworks to strengthen institutional outcomes and deliver measurable value.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — عمادة الدراسات العليا",
        "schoolEn": "Al-Quds Open University — Deanship of Graduate Studies",
        "degree": "ماجستير",
        "degreeEn": "Master Degree",
        "major": "إدارة الأعمال الرقمية",
        "majorEn": "Digital Business Management",
        "year": "2023 – 2025",
        "gpa": "89.5% (ممتاز)",
        "gpaEn": "89.5% (Excellent)",
        "courses": "استراتيجيات التحول الرقمي، نماذج الأعمال الرقمية، تحليلات الأعمال المتقدمة، إدارة الابتكار الرقمي، القيادة الرقمية",
        "coursesEn": "Digital Transformation Strategy, Digital Business Models, Advanced Business Analytics, Digital Innovation, Digital Leadership"
      },
      {
        "school": "جامعة القدس المفتوحة — فرع نابلس",
        "schoolEn": "Al-Quds Open University — Nablus Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "إدارة الأعمال الرقمية",
        "majorEn": "Digital Business Management",
        "year": "2018 – 2022",
        "gpa": "85.2% (جيد جداً)",
        "gpaEn": "85.2% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "شركة حلول رقمية وخدمات مالية في رام الله",
        "companyEn": "Digital Solutions & Financial Services Firm in Ramallah",
        "role": "منسق تحول رقمي وتطوير منتجات",
        "roleEn": "Digital Transformation & Product Coordinator",
        "city": "نابلس، فلسطين",
        "cityEn": "Nablus, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام تصميم نماذج الأعمال الرقمية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف Google Analytics في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core digital business models workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Google Analytics to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد خارطة طريق رقمنة وتحول تجاري متكاملة لشركة متوسطة الحجم",
        "nameEn": "End-to-End Digital Transformation Roadmap for a Mid-Sized Enterprise",
        "role": "أخصائي تحول رقمي",
        "roleEn": "Digital Transformation",
        "tech": "Agile, Power BI, Digital Strategy, CRM, E-Commerce",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد خارطة طريق رقمنة وتحول تجاري متكاملة لشركة متوسطة الحجم) باستخدام Agile, Power BI, Digital Strategy, CRM, E-Commerce.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (End-to-End Digital Transformation Roadmap for a Mid-Sized Enterprise) leveraging Agile, Power BI, Digital Strategy, CRM, E-Commerce.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تصميم نماذج الأعمال الرقمية، تحليلات البيانات والأداء، إدارة العمل بمنهجية Agile، إدارة منصات التجارة الإلكترونية، قيادة مبادرات التحول الرقمي",
      "tools": "Google Analytics، Power BI، Jira / Trello، أنظمة CRM ومنصات التجارة الإلكترونية",
      "soft": "الرؤية الرقمية الاستراتيجية، قيادة الفرق متعددة التخصصات، حل المشكلات المعقدة، التوجيه نحو العميل",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Digital Business Models, Business & Product Analytics, Agile Delivery, E-Commerce Platform Management, Digital Transformation Leadership",
      "tools": "Google Analytics, Power BI, Jira / Trello, CRM & E-Commerce Platforms",
      "soft": "Strategic Digital Vision, Cross-Functional Leadership, Complex Problem Solving, Customer Focus",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة إدارة المنتجات الرقمية ومنهجيات Agile",
        "nameEn": "Digital Product Management & Agile Delivery Certificate",
        "issuer": "أكاديمية التحول الرقمي والأعمال",
        "issuerEn": "Digital Transformation & Business Academy",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال إدارة الأعمال الرقمية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Digital Business Management.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "m_family_counseling": {
    "id": "m_family_counseling",
    "programId": "M6",
    "groupKey": "masters",
    "level": "master",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "M6",
      "program_name_ar": "الإرشاد الأسري",
      "level": "master",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects",
        "research"
      ],
      "missing": []
    },
    "collegeAr": "عمادة الدراسات العليا والبحث العلمي",
    "collegeEn": "Deanship of Graduate Studies & Scientific Research",
    "majorAr": "الإرشاد الأسري",
    "majorEn": "Family Counseling",
    "nameAr": "دانا نبيل صلاح",
    "nameEn": "Dana Nabil Salah",
    "titleAr": "مرشدة أسرية وزواجية وإدارة أزمات أسرية",
    "titleEn": "Family & Marital Counselor",
    "email": "m-family-counseling@example.com",
    "phone": "0592598997",
    "cityAr": "بيت لحم",
    "cityEn": "Bethlehem",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/m-family-counseling-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصلة على درجة الماجستير في الإرشاد الأسري من جامعة القدس المفتوحة، مع خبرة تطبيقية في الإرشاد الزواجي والأسري و إدارة الأزمات الأسرية. أوظّف أدوات بروتوكولات المقابلة الإرشادية ومنهجيات التحليل المتقدمة لتطوير الأداء المؤسسي وتقديم حلول عملية قابلة للقياس.",
    "summaryEn": "Master’s graduate in Family Counseling from Al-Quds Open University with applied expertise in Marital & Family Counseling and Family Crisis Management. Applies Counseling Interview Protocols and structured analytical frameworks to strengthen institutional outcomes and deliver measurable value.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — عمادة الدراسات العليا",
        "schoolEn": "Al-Quds Open University — Deanship of Graduate Studies",
        "degree": "ماجستير",
        "degreeEn": "Master Degree",
        "major": "الإرشاد الأسري",
        "majorEn": "Family Counseling",
        "year": "2023 – 2025",
        "gpa": "89.5% (ممتاز)",
        "gpaEn": "89.5% (Excellent)",
        "courses": "نظريات الإرشاد الأسري، الإرشاد الزواجي، إدارة الأزمات الأسرية، التشريعات الأسرية، التدريب الإكلينيكي الميداني",
        "coursesEn": "Family Counseling Theories, Marital Counseling, Family Crisis Intervention, Family Regulations, Clinical Practicum"
      },
      {
        "school": "جامعة القدس المفتوحة — فرع بيت لحم",
        "schoolEn": "Al-Quds Open University — Bethlehem Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "الإرشاد والصحة النفسية",
        "majorEn": "Counseling & Mental Health",
        "year": "2018 – 2022",
        "gpa": "85.2% (جيد جداً)",
        "gpaEn": "85.2% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "مركز إرشاد ودعم أسري في نابلس",
        "companyEn": "Family Counseling & Support Center in Nablus",
        "role": "مرشدة أسرية ومنسقة جلسات دعم",
        "roleEn": "Family Counselor & Support Coordinator",
        "city": "بيت لحم، فلسطين",
        "cityEn": "Bethlehem, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام الإرشاد الزواجي والأسري وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف بروتوكولات المقابلة الإرشادية في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core marital & family counseling workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Counseling Interview Protocols to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تصميم برنامج إرشادي جمعي لتعزيز مهارات التواصل وحل الخلافات الأسرية",
        "nameEn": "Group Family Counseling Program for Healthy Communication & Conflict Resolution",
        "role": "مرشدة أسرية",
        "roleEn": "Family",
        "tech": "Family Counseling, Crisis Intervention, Assessment Scales",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تصميم برنامج إرشادي جمعي لتعزيز مهارات التواصل وحل الخلافات الأسرية) باستخدام Family Counseling, Crisis Intervention, Assessment Scales.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Group Family Counseling Program for Healthy Communication & Conflict Resolution) leveraging Family Counseling, Crisis Intervention, Assessment Scales.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "الإرشاد الزواجي والأسري، إدارة الأزمات الأسرية، إجراء المقابلات الإرشادية المتخصصة، الإحالة والتشبيك، تصميم برامج التوعية والوقاية الأسرية",
      "tools": "بروتوكولات المقابلة الإرشادية، مقاييس التوافق الأسري، أنظمة التوثيق الآمن للحالات",
      "soft": "الاحتواء والحياد المهني، السرية التامة، مهارات التوسط الأسري، الاتزان النفسي",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Marital & Family Counseling, Family Crisis Management, Clinical Counseling Interviews, Referral & Coordination, Preventive Family Programs",
      "tools": "Counseling Interview Protocols, Family Adjustment Scales, Confidential Case Documentation",
      "soft": "Professional Neutrality, Strict Confidentiality, Family Mediation, Emotional Balance",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة متقدمة في الإرشاد الزواجي وإدارة الأزمات الأسرية",
        "nameEn": "Advanced Marital Counseling & Family Crisis Training",
        "issuer": "معهد الإرشاد والصحة الأسرية",
        "issuerEn": "Family Counseling & Health Institute",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الإرشاد الأسري.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Family Counseling.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "m_edtech_elearning": {
    "id": "m_edtech_elearning",
    "programId": "M7",
    "groupKey": "masters",
    "level": "master",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "M7",
      "program_name_ar": "تكنولوجيا التعليم والتعلم الإلكتروني",
      "level": "master",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects",
        "research"
      ],
      "missing": []
    },
    "collegeAr": "عمادة الدراسات العليا والبحث العلمي",
    "collegeEn": "Deanship of Graduate Studies & Scientific Research",
    "majorAr": "تكنولوجيا التعليم والتعلم الإلكتروني",
    "majorEn": "Educational Technology & E-Learning",
    "nameAr": "طارق إبراهيم بركات",
    "nameEn": "Tariq Ibrahim Barakat",
    "titleAr": "مصمم تعليمي أول ومدير أنظمة تعلم إلكتروني",
    "titleEn": "Senior Instructional Designer & E-Learning Manager",
    "email": "m-edtech-elearning@example.com",
    "phone": "0592606916",
    "cityAr": "جنين",
    "cityEn": "Jenin",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/m-edtech-elearning-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصل على درجة الماجستير في تكنولوجيا التعليم والتعلم الإلكتروني من جامعة القدس المفتوحة، مع خبرة تطبيقية في تطبيق نموذج ADDIE للتصميم التعليمي و إدارة وتطوير منصات Moodle. أوظّف أدوات Moodle ومنهجيات التحليل المتقدمة لتطوير الأداء المؤسسي وتقديم حلول عملية قابلة للقياس.",
    "summaryEn": "Master’s graduate in Educational Technology & E-Learning from Al-Quds Open University with applied expertise in ADDIE Instructional Design and Moodle LMS Administration. Applies Moodle and structured analytical frameworks to strengthen institutional outcomes and deliver measurable value.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — عمادة الدراسات العليا",
        "schoolEn": "Al-Quds Open University — Deanship of Graduate Studies",
        "degree": "ماجستير",
        "degreeEn": "Master Degree",
        "major": "تكنولوجيا التعليم والتعلم الإلكتروني",
        "majorEn": "Educational Technology & E-Learning",
        "year": "2023 – 2025",
        "gpa": "89.5% (ممتاز)",
        "gpaEn": "89.5% (Excellent)",
        "courses": "نماذج التصميم التعليمي، إدارة بيئات التعلم الإلكتروني، تصميم الوسائط التفاعلية، التقويم الإلكتروني، مناهج البحث التربوي",
        "coursesEn": "Instructional Design Models, E-Learning Environments, Interactive Media Design, E-Assessment, Educational Research"
      },
      {
        "school": "جامعة القدس المفتوحة — فرع جنين",
        "schoolEn": "Al-Quds Open University — Jenin Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "التعلم الإبداعي وتكنولوجيا التعليم",
        "majorEn": "Creative Learning & EdTech",
        "year": "2018 – 2022",
        "gpa": "85.2% (جيد جداً)",
        "gpaEn": "85.2% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "مركز تعلم إلكتروني وتطوير مهني في رام الله",
        "companyEn": "E-Learning & Professional Development Center in Ramallah",
        "role": "مصمم تعليمي ومطور مقررات إلكترونية",
        "roleEn": "Instructional Designer & E-Course Developer",
        "city": "جنين، فلسطين",
        "cityEn": "Jenin, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام تطبيق نموذج ADDIE للتصميم التعليمي وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف Moodle في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core addie instructional design workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Moodle to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تصميم وبناء مقرر إلكتروني متكامل وفق نموذج ADDIE مع تقييمات تفاعلية",
        "nameEn": "Full ADDIE-Based Interactive E-Learning Course with Automated Assessments",
        "role": "مصمم تعليمي أول",
        "roleEn": "Senior Instructional Designer",
        "tech": "ADDIE, Moodle, Articulate, H5P, Learning Analytics",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تصميم وبناء مقرر إلكتروني متكامل وفق نموذج ADDIE مع تقييمات تفاعلية) باستخدام ADDIE, Moodle, Articulate, H5P, Learning Analytics.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Full ADDIE-Based Interactive E-Learning Course with Automated Assessments) leveraging ADDIE, Moodle, Articulate, H5P, Learning Analytics.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تطبيق نموذج ADDIE للتصميم التعليمي، إدارة وتطوير منصات Moodle، تأليف المقررات الإلكترونية التفاعلية، تصميم أنظمة التقويم الإلكتروني، تدريب الهيئات التدريسية",
      "tools": "Moodle، Articulate Storyline / Rise، H5P، Adobe Captivate، Canva، أدوات تحليل التعلم",
      "soft": "القيادة التربوية الرقمية، الإبداع البصري التعليمي، إدارة المشاريع التدريبية، التواصل التقني",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "ADDIE Instructional Design, Moodle LMS Administration, Interactive E-Course Authoring, E-Assessment Systems, Faculty Training",
      "tools": "Moodle, Articulate Storyline / Rise, H5P, Adobe Captivate, Canva, Learning Analytics",
      "soft": "Digital Pedagogical Leadership, Visual Instructional Craft, Training Project Management, Tech Liaison",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة التصميم التعليمي المتقدم وإدارة أنظمة التعلم (LMS)",
        "nameEn": "Advanced Instructional Design & LMS Management Certificate",
        "issuer": "أكاديمية التعلم الإلكتروني والتقنيات",
        "issuerEn": "E-Learning & EdTech Academy",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال تكنولوجيا التعليم والتعلم الإلكتروني.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Educational Technology & E-Learning.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "m_political_science": {
    "id": "m_political_science",
    "programId": "M8",
    "groupKey": "masters",
    "level": "master",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "M8",
      "program_name_ar": "العلوم السياسية",
      "level": "master",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects",
        "research"
      ],
      "missing": []
    },
    "collegeAr": "عمادة الدراسات العليا والبحث العلمي",
    "collegeEn": "Deanship of Graduate Studies & Scientific Research",
    "majorAr": "العلوم السياسية",
    "majorEn": "Political Science",
    "nameAr": "يوسف خليل الشريف",
    "nameEn": "Yousef Khalil Al-Sharif",
    "titleAr": "باحث سياسات ومحلل شؤون سياسية وعلاقات دولية",
    "titleEn": "Policy Researcher & Political Affairs Analyst",
    "email": "m-political-science@example.com",
    "phone": "0592614835",
    "cityAr": "طولكرم",
    "cityEn": "Tulkarm",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/m-political-science-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصل على درجة الماجستير في العلوم السياسية من جامعة القدس المفتوحة، مع خبرة تطبيقية في تحليل السياسات العامة والدولية و منهجية البحث السياسي. أوظّف أدوات قواعد البيانات البحثية ومنهجيات التحليل المتقدمة لتطوير الأداء المؤسسي وتقديم حلول عملية قابلة للقياس.",
    "summaryEn": "Master’s graduate in Political Science from Al-Quds Open University with applied expertise in Public & International Policy Analysis and Political Research Methodology. Applies Academic & Policy Research Databases and structured analytical frameworks to strengthen institutional outcomes and deliver measurable value.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — عمادة الدراسات العليا",
        "schoolEn": "Al-Quds Open University — Deanship of Graduate Studies",
        "degree": "ماجستير",
        "degreeEn": "Master Degree",
        "major": "العلوم السياسية",
        "majorEn": "Political Science",
        "year": "2023 – 2025",
        "gpa": "89.5% (ممتاز)",
        "gpaEn": "89.5% (Excellent)",
        "courses": "النظرية السياسية المعاصرة، العلاقات الدولية، تحليل السياسات، منهجية البحث السياسي، تحليل الخطاب، النظم السياسية المقارنة",
        "coursesEn": "Contemporary Political Theory, International Relations, Policy Analysis, Political Research Methods, Discourse Analysis, Comparative Politics"
      },
      {
        "school": "جامعة القدس المفتوحة — فرع طولكرم",
        "schoolEn": "Al-Quds Open University — Tulkarm Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "الدبلوماسية الرقمية والعلاقات الدولية",
        "majorEn": "Digital Diplomacy & International Relations",
        "year": "2018 – 2022",
        "gpa": "85.2% (جيد جداً)",
        "gpaEn": "85.2% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "مركز أبحاث ودراسات سياسية في رام الله",
        "companyEn": "Political Studies & Policy Research Center in Ramallah",
        "role": "باحث ومحلل سياسات",
        "roleEn": "Policy Researcher & Analyst",
        "city": "طولكرم، فلسطين",
        "cityEn": "Tulkarm, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام تحليل السياسات العامة والدولية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف قواعد البيانات البحثية في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core public & international policy analysis workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Academic & Policy Research Databases to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد ورقة سياسات تحليلية حول آليات تعزيز المشاركة المجتمعية والحوكمة المحلية",
        "nameEn": "Policy Paper on Strengthening Civic Participation & Local Governance",
        "role": "باحث سياسات",
        "roleEn": "Policy Researcher",
        "tech": "Policy Analysis, Discourse Analysis, Research Methodology",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد ورقة سياسات تحليلية حول آليات تعزيز المشاركة المجتمعية والحوكمة المحلية) باستخدام Policy Analysis, Discourse Analysis, Research Methodology.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Policy Paper on Strengthening Civic Participation & Local Governance) leveraging Policy Analysis, Discourse Analysis, Research Methodology.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تحليل السياسات العامة والدولية، منهجية البحث السياسي، كتابة أوراق الموقف والتقارير التحليلية، تحليل الخطاب السياسي والإعلامي، دراسات النظم السياسية",
      "tools": "قواعد البيانات البحثية، أدوات تحليل المحتوى والخطاب، Microsoft Office",
      "soft": "التفكير النقدي الموضوعي، الصياغة التحليلية المحكمة، العرض البحثي، إدارة الندوات",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Public & International Policy Analysis, Political Research Methodology, Position Papers & Analytical Briefs, Discourse Analysis, Political Systems",
      "tools": "Academic & Policy Research Databases, Content & Discourse Analysis Tools, MS Office",
      "soft": "Objective Critical Thinking, Concise Policy Writing, Research Presentation, Seminar Moderation",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة كتابة أوراق السياسات ومنهجيات البحث السياسي المتقدمة",
        "nameEn": "Policy Paper Writing & Political Research Methods Course",
        "issuer": "معهد السياسات والدراسات الدولية",
        "issuerEn": "Institute of Politics & International Studies",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال العلوم السياسية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Political Science.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "m_applied_marketing": {
    "id": "m_applied_marketing",
    "programId": "M9",
    "groupKey": "masters",
    "level": "master",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "M9",
      "program_name_ar": "إدارة التسويق التطبيقية",
      "level": "master",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects",
        "research"
      ],
      "missing": []
    },
    "collegeAr": "عمادة الدراسات العليا والبحث العلمي",
    "collegeEn": "Deanship of Graduate Studies & Scientific Research",
    "majorAr": "إدارة التسويق التطبيقية",
    "majorEn": "Applied Marketing Management",
    "nameAr": "آية جمال عودة",
    "nameEn": "Aya Jamal Odeh",
    "titleAr": "أخصائية استراتيجية تسويق وأبحاث سوق وإدارة علامة",
    "titleEn": "Marketing Strategy, Market Research & Brand Manager",
    "email": "m-applied-marketing@example.com",
    "phone": "0592622754",
    "cityAr": "قلقيلية",
    "cityEn": "Qalqilya",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/m-applied-marketing-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصلة على درجة الماجستير في إدارة التسويق التطبيقية من جامعة القدس المفتوحة، مع خبرة تطبيقية في بناء استراتيجيات التسويق و تصميم وتنفيذ أبحاث السوق. أوظّف أدوات Google Analytics ومنهجيات التحليل المتقدمة لتطوير الأداء المؤسسي وتقديم حلول عملية قابلة للقياس.",
    "summaryEn": "Master’s graduate in Applied Marketing Management from Al-Quds Open University with applied expertise in Marketing Strategy and Market Research & Consumer Insights. Applies Google Analytics and structured analytical frameworks to strengthen institutional outcomes and deliver measurable value.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — عمادة الدراسات العليا",
        "schoolEn": "Al-Quds Open University — Deanship of Graduate Studies",
        "degree": "ماجستير",
        "degreeEn": "Master Degree",
        "major": "إدارة التسويق التطبيقية",
        "majorEn": "Applied Marketing Management",
        "year": "2023 – 2025",
        "gpa": "89.5% (ممتاز)",
        "gpaEn": "89.5% (Excellent)",
        "courses": "إدارة التسويق الاستراتيجي، أبحاث التسويق التطبيقية، إدارة العلامة التجارية، التسويق الرقمي المتقدم، سلوك المستهلك",
        "coursesEn": "Strategic Marketing Management, Applied Market Research, Brand Management, Advanced Digital Marketing, Consumer Behavior"
      },
      {
        "school": "جامعة القدس المفتوحة — فرع قلقيلية",
        "schoolEn": "Al-Quds Open University — Qalqilya Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "التسويق الرقمي",
        "majorEn": "Digital Marketing",
        "year": "2018 – 2022",
        "gpa": "85.2% (جيد جداً)",
        "gpaEn": "85.2% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "شركة خدمات وتسويق تجاري في رام الله",
        "companyEn": "Commercial Services & Marketing Firm in Ramallah",
        "role": "منسقة استراتيجيات تسويق وأبحاث سوق",
        "roleEn": "Marketing Strategy & Research Coordinator",
        "city": "قلقيلية، فلسطين",
        "cityEn": "Qalqilya, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام بناء استراتيجيات التسويق وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف Google Analytics في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core marketing strategy workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Google Analytics to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد خطة تسويق استراتيجية شاملة بميزانية ومؤشرات أداء لإطلاق منتج محلي",
        "nameEn": "Comprehensive Go-To-Market Strategy, Budget & KPI Plan for a Local Product",
        "role": "أخصائية استراتيجية تسويق",
        "roleEn": "Marketing Strategy, Market Research",
        "tech": "Market Research, Brand Strategy, Google Analytics, SPSS",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد خطة تسويق استراتيجية شاملة بميزانية ومؤشرات أداء لإطلاق منتج محلي) باستخدام Market Research, Brand Strategy, Google Analytics, SPSS.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Comprehensive Go-To-Market Strategy, Budget & KPI Plan for a Local Product) leveraging Market Research, Brand Strategy, Google Analytics, SPSS.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "بناء استراتيجيات التسويق، تصميم وتنفيذ أبحاث السوق، إدارة التسويق الرقمي والتقليدي، بناء وإدارة العلامة التجارية، تخطيط ميزانيات التسويق وقياس العائد",
      "tools": "Google Analytics، Meta Ads، SPSS لأبحاث السوق، Power BI، Microsoft Excel",
      "soft": "التفكير الاستراتيجي التجاري، القيادة الإبداعية، الإقناع والتقديم، تحليل سلوك السوق",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Marketing Strategy, Market Research & Consumer Insights, Integrated Digital Marketing, Brand Management, Marketing Budgeting & ROI",
      "tools": "Google Analytics, Meta Ads, SPSS Market Research, Power BI, Microsoft Excel",
      "soft": "Commercial Strategy, Creative Leadership, Persuasive Pitching, Market Intelligence",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة التخطيط التسويقي الاستراتيجي وتحليل السوق",
        "nameEn": "Strategic Marketing Planning & Market Analytics Certificate",
        "issuer": "أكاديمية إدارة الأعمال والتسويق",
        "issuerEn": "Business & Marketing Management Academy",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال إدارة التسويق التطبيقية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Applied Marketing Management.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "m_special_edu": {
    "id": "m_special_edu",
    "programId": "M10",
    "groupKey": "masters",
    "level": "master",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "M10",
      "program_name_ar": "التربية الخاصة",
      "level": "master",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects",
        "research"
      ],
      "missing": []
    },
    "collegeAr": "عمادة الدراسات العليا والبحث العلمي",
    "collegeEn": "Deanship of Graduate Studies & Scientific Research",
    "majorAr": "التربية الخاصة",
    "majorEn": "Special Education",
    "nameAr": "مريم عادل الخطيب",
    "nameEn": "Mariam Adel Al-Khatib",
    "titleAr": "منسقة تربية خاصة ومشرفة برامج دمج وتدريب معلمين",
    "titleEn": "Special Education Coordinator & Inclusion Supervisor",
    "email": "m-special-edu@example.com",
    "phone": "0592630673",
    "cityAr": "أريحا",
    "cityEn": "Jericho",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/m-special-edu-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصلة على درجة الماجستير في التربية الخاصة من جامعة القدس المفتوحة، مع خبرة تطبيقية في التقييم التربوي الشامل و تصميم ومراجعة الخطط التربوية الفردية (IEP). أوظّف أدوات بطاريات التقييم التربوي ومنهجيات التحليل المتقدمة لتطوير الأداء المؤسسي وتقديم حلول عملية قابلة للقياس.",
    "summaryEn": "Master’s graduate in Special Education from Al-Quds Open University with applied expertise in Comprehensive Educational Assessment and IEP Supervision. Applies Educational Assessment Batteries and structured analytical frameworks to strengthen institutional outcomes and deliver measurable value.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — عمادة الدراسات العليا",
        "schoolEn": "Al-Quds Open University — Deanship of Graduate Studies",
        "degree": "ماجستير",
        "degreeEn": "Master Degree",
        "major": "التربية الخاصة",
        "majorEn": "Special Education",
        "year": "2023 – 2025",
        "gpa": "89.5% (ممتاز)",
        "gpaEn": "89.5% (Excellent)",
        "courses": "التقييم والتشخيص في التربية الخاصة، استراتيجيات الدمج المتقدمة، تعديل السلوك التطبيقي، إدارة برامج التربية الخاصة",
        "coursesEn": "Assessment & Diagnosis in Special Education, Advanced Inclusion Strategies, Applied Behavior Analysis, Program Administration"
      },
      {
        "school": "جامعة القدس المفتوحة — فرع أريحا",
        "schoolEn": "Al-Quds Open University — Jericho Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "التربية الخاصة",
        "majorEn": "Special Education",
        "year": "2018 – 2022",
        "gpa": "85.2% (جيد جداً)",
        "gpaEn": "85.2% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "مركز تربية خاصة ومؤسسة تعليمية دامجة في الخليل",
        "companyEn": "Special Education & Inclusive School Network in Hebron",
        "role": "منسقة برامج دمج ومشرفة خطط فردية",
        "roleEn": "Inclusion Program & IEP Coordinator",
        "city": "أريحا، فلسطين",
        "cityEn": "Jericho, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام التقييم التربوي الشامل وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف بطاريات التقييم التربوي في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core comprehensive educational assessment workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Educational Assessment Batteries to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد دليل عملي شامل لتطبيق الدمج التربوي وتدريب المعلمين في المدارس الأساسية",
        "nameEn": "Comprehensive School Inclusion Implementation & Teacher Coaching Guide",
        "role": "منسقة تربية خاصة",
        "roleEn": "Special Education Coordinator",
        "tech": "IEP Supervision, Inclusion Frameworks, Teacher Training",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد دليل عملي شامل لتطبيق الدمج التربوي وتدريب المعلمين في المدارس الأساسية) باستخدام IEP Supervision, Inclusion Frameworks, Teacher Training.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Comprehensive School Inclusion Implementation & Teacher Coaching Guide) leveraging IEP Supervision, Inclusion Frameworks, Teacher Training.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "التقييم التربوي الشامل، تصميم ومراجعة الخطط التربوية الفردية (IEP)، استراتيجيات الدمج المدرسي، تدريب وتأهيل المعلمين، الإشراف على فرق الدعم",
      "tools": "بطاريات التقييم التربوي، أدوات تخطيط برامج الدمج، Microsoft Office",
      "soft": "القيادة التربوية الشاملة، الإشراف المهني، التدريب والتوجيه، التعاون الأسري والمؤسسي",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Comprehensive Educational Assessment, IEP Supervision, School Inclusion Frameworks, Teacher Coaching & Training, Support Team Leadership",
      "tools": "Educational Assessment Batteries, Inclusion Program Planning Tools, MS Office",
      "soft": "Inclusive Educational Leadership, Professional Supervision, Coaching, Institutional Collaboration",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة الإشراف التربوي وتطوير برامج الدمج المدرسي الشامل",
        "nameEn": "Educational Supervision & Inclusive School Programs Course",
        "issuer": "مركز التربية الخاصة والقيادة التربوية",
        "issuerEn": "Special Education & Leadership Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال التربية الخاصة.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Special Education.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "m_social_studies_prisoners": {
    "id": "m_social_studies_prisoners",
    "programId": "M11",
    "groupKey": "masters",
    "level": "master",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "M11",
      "program_name_ar": "تعليم الاجتماعيات (للأسرى الفلسطينيين)",
      "level": "master",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects",
        "research"
      ],
      "missing": []
    },
    "collegeAr": "عمادة الدراسات العليا والبحث العلمي",
    "collegeEn": "Deanship of Graduate Studies & Scientific Research",
    "majorAr": "تعليم الاجتماعيات (للأسرى الفلسطينيين)",
    "majorEn": "Teaching Social Studies (Palestinian Prisoners Program)",
    "nameAr": "سامي منير النجار",
    "nameEn": "Sami Munir Al-Najjar",
    "titleAr": "معلم اجتماعيات وباحث تطوير مناهج دراسية",
    "titleEn": "Social Studies Educator & Curriculum Analysis Specialist",
    "email": "m-social-studies-prisoners@example.com",
    "phone": "0592638592",
    "cityAr": "سلفيت",
    "cityEn": "Salfit",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/m-social-studies-prisoners-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصل على درجة الماجستير في تعليم الاجتماعيات (للأسرى الفلسطينيين) من جامعة القدس المفتوحة، مع خبرة تطبيقية في تخطيط الدروس والوحدات التعليمية في التاريخ والجغرافيا و تحليل وتقويم المناهج المدرسية. أوظّف أدوات أدوات التخطيط التربوي ومنهجيات التحليل المتقدمة لتطوير الأداء المؤسسي وتقديم حلول عملية قابلة للقياس.",
    "summaryEn": "Master’s graduate in Teaching Social Studies (Palestinian Prisoners Program) from Al-Quds Open University with applied expertise in History & Geography Unit Planning and Curriculum Analysis & Evaluation. Applies Instructional Planning Tools and structured analytical frameworks to strengthen institutional outcomes and deliver measurable value.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — عمادة الدراسات العليا",
        "schoolEn": "Al-Quds Open University — Deanship of Graduate Studies",
        "degree": "ماجستير",
        "degreeEn": "Master Degree",
        "major": "تعليم الاجتماعيات (للأسرى الفلسطينيين)",
        "majorEn": "Teaching Social Studies (Palestinian Prisoners Program)",
        "year": "2023 – 2025",
        "gpa": "89.5% (ممتاز)",
        "gpaEn": "89.5% (Excellent)",
        "courses": "تحليل مناهج الاجتماعيات، طرائق تدريس الاجتماعيات المتقدمة، القياس والتقويم التربوي، مناهج البحث التربوي",
        "coursesEn": "Social Studies Curriculum Analysis, Advanced Social Studies Pedagogy, Educational Evaluation, Educational Research Methods"
      },
      {
        "school": "جامعة القدس المفتوحة — فرع سلفيت",
        "schoolEn": "Al-Quds Open University — Salfit Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "تعليم الاجتماعيات",
        "majorEn": "Social Studies Teaching",
        "year": "2018 – 2022",
        "gpa": "85.2% (جيد جداً)",
        "gpaEn": "85.2% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "مؤسسة تعليمية ومدرسة في نابلس",
        "companyEn": "Educational Institution & School in Nablus",
        "role": "معلم اجتماعيات ومنسق أنشطة تعليمية",
        "roleEn": "Social Studies Teacher & Instructional Coordinator",
        "city": "سلفيت، فلسطين",
        "cityEn": "Salfit, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام تخطيط الدروس والوحدات التعليمية في التاريخ والجغرافيا وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أدوات التخطيط التربوي في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core history & geography unit planning workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Instructional Planning Tools to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تطوير وحدة دراسية تحليلية متكاملة في الاجتماعيات مع أدوات تقويم متنوعة",
        "nameEn": "Comprehensive Social Studies Instructional Unit & Assessment Framework",
        "role": "معلم اجتماعيات",
        "roleEn": "Social Studies Educator",
        "tech": "Curriculum Analysis, Lesson Design, Educational Assessment",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تطوير وحدة دراسية تحليلية متكاملة في الاجتماعيات مع أدوات تقويم متنوعة) باستخدام Curriculum Analysis, Lesson Design, Educational Assessment.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Comprehensive Social Studies Instructional Unit & Assessment Framework) leveraging Curriculum Analysis, Lesson Design, Educational Assessment.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تخطيط الدروس والوحدات التعليمية في التاريخ والجغرافيا، تحليل وتقويم المناهج المدرسية، بناء أدوات التقويم التربوي، تصميم استراتيجيات التعلم النشط",
      "tools": "أدوات التخطيط التربوي، الخرائط والوثائق التعليمية، Microsoft Office",
      "soft": "الالتزام التربوي، تحليل المحتوى التعليمي، التنظيم الأكاديمي، التواصل الواضح",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "History & Geography Unit Planning, Curriculum Analysis & Evaluation, Educational Assessment Design, Active Learning Pedagogy",
      "tools": "Instructional Planning Tools, Educational Maps & Documents, MS Office",
      "soft": "Pedagogical Commitment, Curriculum Content Analysis, Academic Discipline, Clear Communication",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة تحليل المناهج وتصميم استراتيجيات التقويم التربوي",
        "nameEn": "Curriculum Analysis & Educational Assessment Course",
        "issuer": "مركز التطوير التربوي والمناهج",
        "issuerEn": "Curriculum & Educational Development Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال تعليم الاجتماعيات (للأسرى الفلسطينيين).\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Teaching Social Studies (Palestinian Prisoners Program).\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "m_it": {
    "id": "m_it",
    "programId": "M12",
    "groupKey": "masters",
    "level": "master",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "M12",
      "program_name_ar": "تكنولوجيا المعلومات",
      "level": "master",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects",
        "research"
      ],
      "missing": []
    },
    "collegeAr": "عمادة الدراسات العليا والبحث العلمي",
    "collegeEn": "Deanship of Graduate Studies & Scientific Research",
    "majorAr": "تكنولوجيا المعلومات",
    "majorEn": "Information Technology",
    "nameAr": "فادي سعيد العملة",
    "nameEn": "Fadi Saeed Al-Amleh",
    "titleAr": "مهندس أنظمة وبنية تحتية سحابية وأمن شبكات",
    "titleEn": "Systems, Cloud Infrastructure & Network Security Engineer",
    "email": "m-it@example.com",
    "phone": "0592646511",
    "cityAr": "طوباس",
    "cityEn": "Tubas",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/m-it-qou",
    "github": "github.com/m-it-qou",
    "website": "",
    "summaryAr": "حاصل على درجة الماجستير في تكنولوجيا المعلومات من جامعة القدس المفتوحة، مع خبرة تطبيقية في هندسة الشبكات والخوادم و إدارة البنية التحتية السحابية. أوظّف أدوات Linux Server ومنهجيات التحليل المتقدمة لتطوير الأداء المؤسسي وتقديم حلول عملية قابلة للقياس.",
    "summaryEn": "Master’s graduate in Information Technology from Al-Quds Open University with applied expertise in Network & Server Architecture and Cloud Infrastructure Management. Applies Linux Server and structured analytical frameworks to strengthen institutional outcomes and deliver measurable value.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — عمادة الدراسات العليا",
        "schoolEn": "Al-Quds Open University — Deanship of Graduate Studies",
        "degree": "ماجستير",
        "degreeEn": "Master Degree",
        "major": "تكنولوجيا المعلومات",
        "majorEn": "Information Technology",
        "year": "2023 – 2025",
        "gpa": "89.5% (ممتاز)",
        "gpaEn": "89.5% (Excellent)",
        "courses": "أمن الشبكات المتقدم، الحوسبة السحابية، إدارة مشاريع تقنية المعلومات، نظم المعلومات الموزعة، مناهج البحث العلمي",
        "coursesEn": "Advanced Network Security, Cloud Computing, IT Project Management, Distributed Systems, Scientific Research Methods"
      },
      {
        "school": "جامعة القدس المفتوحة — فرع طوباس",
        "schoolEn": "Al-Quds Open University — Tubas Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "تكنولوجيا المعلومات والاتصالات",
        "majorEn": "ICT",
        "year": "2018 – 2022",
        "gpa": "85.2% (جيد جداً)",
        "gpaEn": "85.2% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "شركة اتصالات وبنية تحتية تقنية في رام الله",
        "companyEn": "Telecom & IT Infrastructure Company in Ramallah",
        "role": "مهندس أنظمة وشبكات ومشاريع تقنية",
        "roleEn": "Systems, Networks & IT Projects Engineer",
        "city": "طوباس، فلسطين",
        "cityEn": "Tubas, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام هندسة الشبكات والخوادم وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف Linux Server في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core network & server architecture workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Linux Server to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تصميم بنية شبكية وسحابية آمنة عالية التوافر لمؤسسة متعددة الفروع",
        "nameEn": "High-Availability Secure Network & Cloud Architecture for a Multi-Branch Institution",
        "role": "مهندس أنظمة",
        "roleEn": "Systems, Cloud Infrastructure",
        "tech": "Linux, Cloud, Network Security, Docker, IT Management",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تصميم بنية شبكية وسحابية آمنة عالية التوافر لمؤسسة متعددة الفروع) باستخدام Linux, Cloud, Network Security, Docker, IT Management.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (High-Availability Secure Network & Cloud Architecture for a Multi-Branch Institution) leveraging Linux, Cloud, Network Security, Docker, IT Management.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "هندسة الشبكات والخوادم، إدارة البنية التحتية السحابية، أمن المعلومات والشبكات، إدارة مشاريع تقنية المعلومات، استمرارية الأعمال والنسخ الاحتياطي",
      "tools": "Linux Server، Windows Server، Docker، أدوات السحابة (AWS/Azure الأساسيات)، Cisco، Git",
      "soft": "القيادة التقنية، حل المشكلات المعمارية، إدارة المشاريع والفرق، التوثيق الهندسي",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Network & Server Architecture, Cloud Infrastructure Management, Information & Network Security, IT Project Management, Business Continuity",
      "tools": "Linux Server, Windows Server, Docker, Cloud Platforms (AWS/Azure), Cisco, Git",
      "soft": "Technical Leadership, Architectural Problem Solving, IT Project Delivery, Engineering Documentation",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة إدارة مشاريع تقنية المعلومات وأمن البنية التحتية",
        "nameEn": "IT Infrastructure Security & Project Management Certificate",
        "issuer": "معهد الهندسة وتقنية المعلومات",
        "issuerEn": "Engineering & IT Institute",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال تكنولوجيا المعلومات.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Information Technology.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "m_islamic_dawa_ir": {
    "id": "m_islamic_dawa_ir",
    "programId": "M13",
    "groupKey": "masters",
    "level": "master",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "M13",
      "program_name_ar": "الدعوة الإسلامية والعلاقات الدولية في الإسلام",
      "level": "master",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects",
        "research"
      ],
      "missing": []
    },
    "collegeAr": "عمادة الدراسات العليا والبحث العلمي",
    "collegeEn": "Deanship of Graduate Studies & Scientific Research",
    "majorAr": "الدعوة الإسلامية والعلاقات الدولية في الإسلام",
    "majorEn": "Islamic Dawa & International Relations in Islam",
    "nameAr": "زيد يوسف موسى",
    "nameEn": "Zaid Yousef Mousa",
    "titleAr": "باحث شرعي ومنسق علاقات ثقافية وحوار حضاري",
    "titleEn": "Islamic Studies Researcher & Intercultural Relations Coordinator",
    "email": "m-islamic-dawa-ir@example.com",
    "phone": "0592654430",
    "cityAr": "القدس",
    "cityEn": "Jerusalem",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/m-islamic-dawa-ir-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصل على درجة الماجستير في الدعوة الإسلامية والعلاقات الدولية في الإسلام من جامعة القدس المفتوحة، مع خبرة تطبيقية في البحث الشرعي الأكاديمي و مهارات الخطابة والتوجيه الثقافي. أوظّف أدوات قواعد البيانات الشرعية والبحثية ومنهجيات التحليل المتقدمة لتطوير الأداء المؤسسي وتقديم حلول عملية قابلة للقياس.",
    "summaryEn": "Master’s graduate in Islamic Dawa & International Relations in Islam from Al-Quds Open University with applied expertise in Academic Islamic Research and Public Speaking & Cultural Guidance. Applies Islamic & Academic Research Databases and structured analytical frameworks to strengthen institutional outcomes and deliver measurable value.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — عمادة الدراسات العليا",
        "schoolEn": "Al-Quds Open University — Deanship of Graduate Studies",
        "degree": "ماجستير",
        "degreeEn": "Master Degree",
        "major": "الدعوة الإسلامية والعلاقات الدولية في الإسلام",
        "majorEn": "Islamic Dawa & International Relations in Islam",
        "year": "2023 – 2025",
        "gpa": "89.5% (ممتاز)",
        "gpaEn": "89.5% (Excellent)",
        "courses": "العلاقات الدولية في الإسلام، منهجية الدعوة المعاصرة، حوار الحضارات، الفقه الدولي المقارن، مناهج البحث العلمي",
        "coursesEn": "International Relations in Islam, Contemporary Dawa Methodology, Civilizational Dialogue, Comparative International Fiqh, Research Methods"
      },
      {
        "school": "جامعة القدس المفتوحة — فرع القدس",
        "schoolEn": "Al-Quds Open University — Jerusalem Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "تعليم التربية الإسلامية",
        "majorEn": "Islamic Education",
        "year": "2018 – 2022",
        "gpa": "85.2% (جيد جداً)",
        "gpaEn": "85.2% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "مؤسسة ثقافية وبحثية إسلامية في القدس",
        "companyEn": "Islamic Cultural & Research Institution in Jerusalem",
        "role": "باحث شرعي ومنسق برامج ثقافية وعلاقات",
        "roleEn": "Islamic Researcher & Cultural Relations Coordinator",
        "city": "القدس، فلسطين",
        "cityEn": "Jerusalem, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام البحث الشرعي الأكاديمي وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف قواعد البيانات الشرعية والبحثية في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core academic islamic research workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Islamic & Academic Research Databases to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "ورقة بحثية محكمة في ضوابط العلاقات الدولية والتعايش الحضاري في الفكر الإسلامي",
        "nameEn": "Research Paper on International Relations Principles & Coexistence in Islamic Thought",
        "role": "باحث شرعي",
        "roleEn": "Islamic Studies Researcher",
        "tech": "Islamic Research, Intercultural Dialogue, Policy Analysis",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (ورقة بحثية محكمة في ضوابط العلاقات الدولية والتعايش الحضاري في الفكر الإسلامي) باستخدام Islamic Research, Intercultural Dialogue, Policy Analysis.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Research Paper on International Relations Principles & Coexistence in Islamic Thought) leveraging Islamic Research, Intercultural Dialogue, Policy Analysis.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "البحث الشرعي الأكاديمي، مهارات الخطابة والتوجيه الثقافي، حوار الأديان والثقافات، تحليل العلاقات الدولية من منظور فقهي وقانوني، إعداد الدراسات والتقارير",
      "tools": "قواعد البيانات الشرعية والبحثية، Microsoft Word وPowerPoint، أدوات التوثيق الأكاديمي",
      "soft": "الحكمة والحوار البناء، فصاحة الخطاب، الانفتاح الثقافي المنضبط، البحث المنهجي",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Academic Islamic Research, Public Speaking & Cultural Guidance, Interfaith & Intercultural Dialogue, International Relations Analysis, Research Reports",
      "tools": "Islamic & Academic Research Databases, MS Word & PowerPoint, Academic Citation Tools",
      "soft": "Constructive Dialogue, Eloquent Public Speaking, Grounded Cultural Openness, Methodical Research",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة مهارات التواصل الثقافي وإعداد الأوراق البحثية المحكمة",
        "nameEn": "Intercultural Communication & Academic Research Paper Course",
        "issuer": "مركز الدراسات الإسلامية والحضارية",
        "issuerEn": "Islamic & Civilizational Studies Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الدعوة الإسلامية والعلاقات الدولية في الإسلام.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Islamic Dawa & International Relations in Islam.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "m_applied_hr": {
    "id": "m_applied_hr",
    "programId": "M14",
    "groupKey": "masters",
    "level": "master",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "M14",
      "program_name_ar": "إدارة الموارد البشرية التطبيقية",
      "level": "master",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects",
        "research"
      ],
      "missing": []
    },
    "collegeAr": "عمادة الدراسات العليا والبحث العلمي",
    "collegeEn": "Deanship of Graduate Studies & Scientific Research",
    "majorAr": "إدارة الموارد البشرية التطبيقية",
    "majorEn": "Applied Human Resource Management",
    "nameAr": "سجى كمال الريماوي",
    "nameEn": "Saja Kamal Al-Rimawi",
    "titleAr": "أخصائية أولى موارد بشرية وتطوير تنظيمي",
    "titleEn": "Senior Human Resources & Organizational Development Specialist",
    "email": "m-applied-hr@example.com",
    "phone": "0592662349",
    "cityAr": "غزة",
    "cityEn": "Gaza",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/m-applied-hr-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصلة على درجة الماجستير في إدارة الموارد البشرية التطبيقية من جامعة القدس المفتوحة، مع خبرة تطبيقية في استقطاب واختيار الكفاءات و تصميم أنظمة تقييم الأداء. أوظّف أدوات أنظمة إدارة الموارد البشرية (HRIS) ومنهجيات التحليل المتقدمة لتطوير الأداء المؤسسي وتقديم حلول عملية قابلة للقياس.",
    "summaryEn": "Master’s graduate in Applied Human Resource Management from Al-Quds Open University with applied expertise in Talent Acquisition & Selection and Performance Appraisal Systems. Applies HR Information Systems (HRIS) and structured analytical frameworks to strengthen institutional outcomes and deliver measurable value.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — عمادة الدراسات العليا",
        "schoolEn": "Al-Quds Open University — Deanship of Graduate Studies",
        "degree": "ماجستير",
        "degreeEn": "Master Degree",
        "major": "إدارة الموارد البشرية التطبيقية",
        "majorEn": "Applied Human Resource Management",
        "year": "2023 – 2025",
        "gpa": "89.5% (ممتاز)",
        "gpaEn": "89.5% (Excellent)",
        "courses": "استراتيجيات الموارد البشرية، إدارة الأداء والتعويضات، قانون العمل وعلاقات الموظفين، التطوير التنظيمي، مناهج البحث الإداري",
        "coursesEn": "Strategic HRM, Performance & Compensation, Labor Law & Employee Relations, Organizational Development, Management Research"
      },
      {
        "school": "جامعة القدس المفتوحة — فرع غزة",
        "schoolEn": "Al-Quds Open University — Gaza Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "إدارة الأعمال",
        "majorEn": "Business Administration",
        "year": "2018 – 2022",
        "gpa": "85.2% (جيد جداً)",
        "gpaEn": "85.2% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "شركة خدمات ومؤسسة مالية في رام الله",
        "companyEn": "Financial & Corporate Services Firm in Ramallah",
        "role": "أخصائية موارد بشرية وتقييم أداء",
        "roleEn": "HR & Performance Management Specialist",
        "city": "غزة، فلسطين",
        "cityEn": "Gaza, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام استقطاب واختيار الكفاءات وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أنظمة إدارة الموارد البشرية (HRIS) في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core talent acquisition & selection workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized HR Information Systems (HRIS) to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تصميم نظام متكامل لتقييم الأداء ومؤشرات الكفاءة الوظيفية لشركة محلية",
        "nameEn": "Comprehensive Employee Performance Appraisal & KPI Framework",
        "role": "أخصائية أولى موارد بشرية",
        "roleEn": "Senior Human Resources",
        "tech": "HRIS, Performance Management, Labor Law, Excel",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تصميم نظام متكامل لتقييم الأداء ومؤشرات الكفاءة الوظيفية لشركة محلية) باستخدام HRIS, Performance Management, Labor Law, Excel.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Comprehensive Employee Performance Appraisal & KPI Framework) leveraging HRIS, Performance Management, Labor Law, Excel.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "استقطاب واختيار الكفاءات، تصميم أنظمة تقييم الأداء، إدارة الرواتب والتعويضات، صياغة سياسات ولوائح الموارد البشرية، تطبيق قانون العمل الفلسطيني",
      "tools": "أنظمة إدارة الموارد البشرية (HRIS)، Microsoft Excel المتقدم، أدوات التقييم الوظيفي",
      "soft": "العدالة والسرية المؤسسية، التفاوض وحل النزاعات، القيادة التنظيمية، تطوير الموظفين",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Talent Acquisition & Selection, Performance Appraisal Systems, Compensation & Payroll, HR Policy Drafting, Palestinian Labor Law Compliance",
      "tools": "HR Information Systems (HRIS), Advanced Microsoft Excel, Job Evaluation Tools",
      "soft": "Organizational Fairness & Confidentiality, Conflict Resolution, Leadership, Employee Development",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة إدارة الموارد البشرية التطبيقية وقانون العمل",
        "nameEn": "Applied HRM & Labor Law Compliance Certificate",
        "issuer": "أكاديمية الموارد البشرية والتطوير الإداري",
        "issuerEn": "HR & Management Development Academy",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال إدارة الموارد البشرية التطبيقية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Applied Human Resource Management.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "m_media_mgmt": {
    "id": "m_media_mgmt",
    "programId": "M15",
    "groupKey": "masters",
    "level": "master",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "M15",
      "program_name_ar": "إدارة المؤسسات الإعلامية",
      "level": "master",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects",
        "research"
      ],
      "missing": []
    },
    "collegeAr": "عمادة الدراسات العليا والبحث العلمي",
    "collegeEn": "Deanship of Graduate Studies & Scientific Research",
    "majorAr": "إدارة المؤسسات الإعلامية",
    "majorEn": "Media Institutions Management",
    "nameAr": "معاذ مازن عوض",
    "nameEn": "Moath Mazen Awad",
    "titleAr": "منسق تحرير وإدارة مؤسسات إعلامية وتحول رقمي",
    "titleEn": "Editorial Operations & Media Institution Manager",
    "email": "m-media-mgmt@example.com",
    "phone": "0592670268",
    "cityAr": "رام الله",
    "cityEn": "Ramallah",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/m-media-mgmt-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصل على درجة الماجستير في إدارة المؤسسات الإعلامية من جامعة القدس المفتوحة، مع خبرة تطبيقية في إدارة غرف الأخبار والفرق التحريرية و تطوير نماذج الإيرادات والاستدامة الإعلامية. أوظّف أدوات أدوات تحليلات الجمهور والمنصات ومنهجيات التحليل المتقدمة لتطوير الأداء المؤسسي وتقديم حلول عملية قابلة للقياس.",
    "summaryEn": "Master’s graduate in Media Institutions Management from Al-Quds Open University with applied expertise in Newsroom & Editorial Operations Management and Media Revenue & Sustainability Models. Applies Audience Analytics Platforms and structured analytical frameworks to strengthen institutional outcomes and deliver measurable value.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — عمادة الدراسات العليا",
        "schoolEn": "Al-Quds Open University — Deanship of Graduate Studies",
        "degree": "ماجستير",
        "degreeEn": "Master Degree",
        "major": "إدارة المؤسسات الإعلامية",
        "majorEn": "Media Institutions Management",
        "year": "2023 – 2025",
        "gpa": "89.5% (ممتاز)",
        "gpaEn": "89.5% (Excellent)",
        "courses": "إدارة المؤسسات الإعلامية، اقتصاديات الإعلام، التحول الرقمي في غرف الأخبار، أخلاقيات الإعلام، أبحاث الجمهور",
        "coursesEn": "Media Institutions Management, Media Economics, Newsroom Digital Transformation, Media Ethics, Audience Research"
      },
      {
        "school": "جامعة القدس المفتوحة — فرع رام الله",
        "schoolEn": "Al-Quds Open University — Ramallah Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "الإعلام الجديد",
        "majorEn": "New Media",
        "year": "2018 – 2022",
        "gpa": "85.2% (جيد جداً)",
        "gpaEn": "85.2% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "إذاعة ومنصة إعلامية محلية في نابلس",
        "companyEn": "Local Radio & Digital Media Network in Nablus",
        "role": "منسق إدارة تحرير ومشاريع إعلامية",
        "roleEn": "Editorial Operations & Media Projects Coordinator",
        "city": "رام الله، فلسطين",
        "cityEn": "Ramallah, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام إدارة غرف الأخبار والفرق التحريرية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أدوات تحليلات الجمهور والمنصات في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core newsroom & editorial operations management workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Audience Analytics Platforms to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد خطة تحول رقمي ونموذج استدامة لإذاعة ومنصة إخبارية محلية",
        "nameEn": "Digital Transformation & Sustainability Plan for a Local Radio Network",
        "role": "منسق تحرير",
        "roleEn": "Editorial Operations",
        "tech": "Newsroom Management, Audience Analytics, CMS, Strategy",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد خطة تحول رقمي ونموذج استدامة لإذاعة ومنصة إخبارية محلية) باستخدام Newsroom Management, Audience Analytics, CMS, Strategy.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Digital Transformation & Sustainability Plan for a Local Radio Network) leveraging Newsroom Management, Audience Analytics, CMS, Strategy.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "إدارة غرف الأخبار والفرق التحريرية، تطوير نماذج الإيرادات والاستدامة الإعلامية، أخلاقيات وتشريعات الإعلام، تحليل بيانات الجمهور، التخطيط الاستراتيجي الإعلامي",
      "tools": "أدوات تحليلات الجمهور والمنصات، أنظمة إدارة المحتوى (CMS)، Microsoft Excel وPowerPoint",
      "soft": "القيادة التحريرية، اتخاذ القرار السريع، إدارة الأزمات الإعلامية، التخطيط المالي للمحتوى",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Newsroom & Editorial Operations Management, Media Revenue & Sustainability Models, Media Ethics & Regulation, Audience Analytics, Media Strategy",
      "tools": "Audience Analytics Platforms, Content Management Systems (CMS), MS Excel & PowerPoint",
      "soft": "Editorial Leadership, Agile Decision Making, Media Crisis Handling, Content Budgeting",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة إدارة غرف الأخبار الرقمية واقتصاديات الإعلام الحديث",
        "nameEn": "Digital Newsroom Management & Media Economics Course",
        "issuer": "معهد الإدارة والتطوير الإعلامي",
        "issuerEn": "Media Management & Development Institute",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال إدارة المؤسسات الإعلامية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Media Institutions Management.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "m_social_work": {
    "id": "m_social_work",
    "programId": "M16",
    "groupKey": "masters",
    "level": "master",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "M16",
      "program_name_ar": "الخدمة الاجتماعية",
      "level": "master",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects",
        "research"
      ],
      "missing": []
    },
    "collegeAr": "عمادة الدراسات العليا والبحث العلمي",
    "collegeEn": "Deanship of Graduate Studies & Scientific Research",
    "majorAr": "الخدمة الاجتماعية",
    "majorEn": "Social Work",
    "nameAr": "حسام فؤاد سليمان",
    "nameEn": "Hossam Fuad Suleiman",
    "titleAr": "أخصائي اجتماعي أول ومدير برامج وحالات مجتمعية",
    "titleEn": "Senior Social Worker & Case Management Supervisor",
    "email": "m-social-work@example.com",
    "phone": "0592678187",
    "cityAr": "الخليل",
    "cityEn": "Hebron",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/m-social-work-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصل على درجة الماجستير في الخدمة الاجتماعية من جامعة القدس المفتوحة، مع خبرة تطبيقية في إدارة الحالات المعقدة و تقييم الاحتياجات المجتمعية. أوظّف أدوات أنظمة إدارة الحالات (CPIMS/Excel) ومنهجيات التحليل المتقدمة لتطوير الأداء المؤسسي وتقديم حلول عملية قابلة للقياس.",
    "summaryEn": "Master’s graduate in Social Work from Al-Quds Open University with applied expertise in Complex Case Management and Community Needs Assessment. Applies Case Management Systems (CPIMS/Excel) and structured analytical frameworks to strengthen institutional outcomes and deliver measurable value.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — عمادة الدراسات العليا",
        "schoolEn": "Al-Quds Open University — Deanship of Graduate Studies",
        "degree": "ماجستير",
        "degreeEn": "Master Degree",
        "major": "الخدمة الاجتماعية",
        "majorEn": "Social Work",
        "year": "2023 – 2025",
        "gpa": "89.5% (ممتاز)",
        "gpaEn": "89.5% (Excellent)",
        "courses": "الخدمة الاجتماعية الإكلينيكية، السياسات الاجتماعية، الإشراف في الخدمة الاجتماعية، إدارة البرامج الاجتماعية، مناهج البحث الاجتماعي",
        "coursesEn": "Clinical Social Work, Social Policy, Supervision in Social Work, Social Program Management, Social Research Methods"
      },
      {
        "school": "جامعة القدس المفتوحة — فرع الخليل",
        "schoolEn": "Al-Quds Open University — Hebron Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "الخدمة الاجتماعية",
        "majorEn": "Social Work",
        "year": "2018 – 2022",
        "gpa": "85.2% (جيد جداً)",
        "gpaEn": "85.2% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "مؤسسة حماية اجتماعية وأهلية في الخليل",
        "companyEn": "Social Protection NGO in Hebron",
        "role": "أخصائي اجتماعي أول ومشرف حالات",
        "roleEn": "Senior Social Worker & Case Supervisor",
        "city": "الخليل، فلسطين",
        "cityEn": "Hebron, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام إدارة الحالات المعقدة وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أنظمة إدارة الحالات (CPIMS/Excel) في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core complex case management workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Case Management Systems (CPIMS/Excel) to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تصميم وتقييم برنامج دعم وحماية اجتماعية شامل للأسر الهشة في المجتمع المحلي",
        "nameEn": "Comprehensive Social Support & Protection Program for Vulnerable Families",
        "role": "أخصائي اجتماعي أول",
        "roleEn": "Senior Social Worker",
        "tech": "Case Supervision, Social Protection, M&E, Reporting",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تصميم وتقييم برنامج دعم وحماية اجتماعية شامل للأسر الهشة في المجتمع المحلي) باستخدام Case Supervision, Social Protection, M&E, Reporting.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Comprehensive Social Support & Protection Program for Vulnerable Families) leveraging Case Supervision, Social Protection, M&E, Reporting.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "إدارة الحالات المعقدة، تقييم الاحتياجات المجتمعية، الإشراف الميداني على الأخصائيين، كتابة تقارير المتابعة والأثر، تنسيق شبكات الحماية الاجتماعية",
      "tools": "أنظمة إدارة الحالات (CPIMS/Excel)، أدوات التقييم الاجتماعي، نماذج الإشراف الميداني",
      "soft": "القيادة الإنسانية، إدارة الأزمات، السرية والأخلاقيات المهنية، بناء الشراكات الأهلية",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Complex Case Management, Community Needs Assessment, Field Supervision of Social Workers, Impact Reporting, Social Protection Networks",
      "tools": "Case Management Systems (CPIMS/Excel), Social Assessment Tools, Field Supervision Logs",
      "soft": "Humanitarian Leadership, Crisis Management, Ethical Confidentiality, NGO Partnerships",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة الإشراف المهني في إدارة الحالات والحماية الاجتماعية",
        "nameEn": "Professional Supervision in Case Management & Protection Certificate",
        "issuer": "مركز الدراسات والخدمات الاجتماعية",
        "issuerEn": "Social Studies & Services Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الخدمة الاجتماعية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Social Work.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "m_arabic_lit": {
    "id": "m_arabic_lit",
    "programId": "M17",
    "groupKey": "masters",
    "level": "master",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "M17",
      "program_name_ar": "اللغة العربية وآدابها",
      "level": "master",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects",
        "research"
      ],
      "missing": []
    },
    "collegeAr": "عمادة الدراسات العليا والبحث العلمي",
    "collegeEn": "Deanship of Graduate Studies & Scientific Research",
    "majorAr": "اللغة العربية وآدابها",
    "majorEn": "Arabic Language & Literature",
    "nameAr": "أنس محمود زهران",
    "nameEn": "Anas Mahmoud Zahran",
    "titleAr": "محاضر لغة عربية ومحقق نصوص ومدقق لغوي أول",
    "titleEn": "Arabic Language Lecturer, Textual Editor & Senior Proofreader",
    "email": "m-arabic-lit@example.com",
    "phone": "0592686106",
    "cityAr": "نابلس",
    "cityEn": "Nablus",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/m-arabic-lit-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصل على درجة الماجستير في اللغة العربية وآدابها من جامعة القدس المفتوحة، مع خبرة تطبيقية في تحقيق المخطوطات والنصوص التراثية و النقد الأدبي والتحليل الأسلوبي. أوظّف أدوات المعاجم والمكتبات الرقمية التراثية ومنهجيات التحليل المتقدمة لتطوير الأداء المؤسسي وتقديم حلول عملية قابلة للقياس.",
    "summaryEn": "Master’s graduate in Arabic Language & Literature from Al-Quds Open University with applied expertise in Manuscript & Heritage Text Editing and Literary Criticism & Stylistics. Applies Digital Heritage Libraries & Lexicons and structured analytical frameworks to strengthen institutional outcomes and deliver measurable value.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — عمادة الدراسات العليا",
        "schoolEn": "Al-Quds Open University — Deanship of Graduate Studies",
        "degree": "ماجستير",
        "degreeEn": "Master Degree",
        "major": "اللغة العربية وآدابها",
        "majorEn": "Arabic Language & Literature",
        "year": "2023 – 2025",
        "gpa": "89.5% (ممتاز)",
        "gpaEn": "89.5% (Excellent)",
        "courses": "مناهج تحقيق النصوص، النقد الأدبي الحديث، الدراسات اللغوية والنحوية العليا، الأدب العربي المقارن",
        "coursesEn": "Textual Editing Methodology, Modern Literary Criticism, Advanced Arabic Linguistics, Comparative Arabic Literature"
      },
      {
        "school": "جامعة القدس المفتوحة — فرع نابلس",
        "schoolEn": "Al-Quds Open University — Nablus Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "اللغة العربية وآدابها",
        "majorEn": "Arabic Language & Literature",
        "year": "2018 – 2022",
        "gpa": "85.2% (جيد جداً)",
        "gpaEn": "85.2% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "دار نشر ومركز أبحاث لغوية في رام الله",
        "companyEn": "Publishing House & Linguistic Center in Ramallah",
        "role": "محرر لغوي وباحث دراسات عربية",
        "roleEn": "Senior Arabic Editor & Linguistic Researcher",
        "city": "نابلس، فلسطين",
        "cityEn": "Nablus, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام تحقيق المخطوطات والنصوص التراثية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف المعاجم والمكتبات الرقمية التراثية في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core manuscript & heritage text editing workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Digital Heritage Libraries & Lexicons to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تحقيق ودراسة نص تراثي قصير مع فهارس لغوية وتحليل أسلوبي محكم",
        "nameEn": "Critical Edition & Stylistic Analysis of a Classical Arabic Manuscript Excerpt",
        "role": "محاضر لغة عربية",
        "roleEn": "Arabic Language Lecturer, Textual Editor",
        "tech": "Manuscript Editing, Literary Criticism, Proofreading",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تحقيق ودراسة نص تراثي قصير مع فهارس لغوية وتحليل أسلوبي محكم) باستخدام Manuscript Editing, Literary Criticism, Proofreading.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Critical Edition & Stylistic Analysis of a Classical Arabic Manuscript Excerpt) leveraging Manuscript Editing, Literary Criticism, Proofreading.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تحقيق المخطوطات والنصوص التراثية، النقد الأدبي والتحليل الأسلوبي، التحرير اللغوي المتقدم، تدريس اللغة العربية للأغراض الأكاديمية، البحث العلمي المحكم",
      "tools": "المعاجم والمكتبات الرقمية التراثية، Microsoft Word للنشر الأكاديمي، أدوات التوثيق",
      "soft": "التمكن اللغوي الرفيع، الدقة التوثيقية، الإلقاء الأكاديمي، الإشراف التحريري",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Manuscript & Heritage Text Editing, Literary Criticism & Stylistics, Senior Arabic Copyediting, University Arabic Instruction, Academic Research",
      "tools": "Digital Heritage Libraries & Lexicons, Academic Publishing in MS Word, Citation Tools",
      "soft": "Mastery of Arabic, Documentary Precision, Academic Delivery, Editorial Supervision",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة منهجية تحقيق النصوص والنشر الأكاديمي المحكم",
        "nameEn": "Manuscript Verification & Academic Publishing Course",
        "issuer": "مجمع الدراسات العربية والتراثية",
        "issuerEn": "Arabic & Heritage Studies Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال اللغة العربية وآدابها.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Arabic Language & Literature.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "m_psych_counseling": {
    "id": "m_psych_counseling",
    "programId": "M18",
    "groupKey": "masters",
    "level": "master",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "M18",
      "program_name_ar": "الإرشاد النفسي والتربوي",
      "level": "master",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects",
        "research"
      ],
      "missing": []
    },
    "collegeAr": "عمادة الدراسات العليا والبحث العلمي",
    "collegeEn": "Deanship of Graduate Studies & Scientific Research",
    "majorAr": "الإرشاد النفسي والتربوي",
    "majorEn": "Psychological & Educational Counseling",
    "nameAr": "بيان حسن الزعبي",
    "nameEn": "Bayan Hasan Al-Zoubi",
    "titleAr": "مرشدة نفسية أولى ومشرفة برامج وقاية وإرشاد",
    "titleEn": "Senior Psychological Counselor & Prevention Programs Supervisor",
    "email": "m-psych-counseling@example.com",
    "phone": "0592694025",
    "cityAr": "بيت لحم",
    "cityEn": "Bethlehem",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/m-psych-counseling-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصلة على درجة الماجستير في الإرشاد النفسي والتربوي من جامعة القدس المفتوحة، مع خبرة تطبيقية في الإرشاد الفردي والجمعي المتقدم و تطبيق وتفسير المقاييس النفسية. أوظّف أدوات المقاييس والاختبارات النفسية المقننة ومنهجيات التحليل المتقدمة لتطوير الأداء المؤسسي وتقديم حلول عملية قابلة للقياس.",
    "summaryEn": "Master’s graduate in Psychological & Educational Counseling from Al-Quds Open University with applied expertise in Advanced Individual & Group Counseling and Psychological Scale Administration. Applies Standardized Psychological Scales and structured analytical frameworks to strengthen institutional outcomes and deliver measurable value.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — عمادة الدراسات العليا",
        "schoolEn": "Al-Quds Open University — Deanship of Graduate Studies",
        "degree": "ماجستير",
        "degreeEn": "Master Degree",
        "major": "الإرشاد النفسي والتربوي",
        "majorEn": "Psychological & Educational Counseling",
        "year": "2023 – 2025",
        "gpa": "89.5% (ممتاز)",
        "gpaEn": "89.5% (Excellent)",
        "courses": "النظريات الإرشادية المتقدمة، القياس النفسي المقنن، العلاج المعرفي السلوكي، إدارة الأزمات المدرسية، مناهج البحث النفسي",
        "coursesEn": "Advanced Counseling Theories, Psychometrics, CBT Foundations, School Crisis Management, Psychological Research"
      },
      {
        "school": "جامعة القدس المفتوحة — فرع بيت لحم",
        "schoolEn": "Al-Quds Open University — Bethlehem Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "الإرشاد والصحة النفسية",
        "majorEn": "Counseling & Mental Health",
        "year": "2018 – 2022",
        "gpa": "85.2% (جيد جداً)",
        "gpaEn": "85.2% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "مركز إرشاد نفسي ومديرية تربية في نابلس",
        "companyEn": "Psychological Counseling & Education Hub in Nablus",
        "role": "مرشدة نفسية أولى ومنسقة برامج وقائية",
        "roleEn": "Senior Psychological Counselor & Prevention Coordinator",
        "city": "بيت لحم، فلسطين",
        "cityEn": "Bethlehem, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام الإرشاد الفردي والجمعي المتقدم وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف المقاييس والاختبارات النفسية المقننة في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core advanced individual & group counseling workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Standardized Psychological Scales to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تصميم وتقييم برنامج وقائي وإرشادي متكامل للحد من التنمر المدرسي",
        "nameEn": "Comprehensive School Anti-Bullying Prevention & Counseling Program",
        "role": "مرشدة نفسية أولى",
        "roleEn": "Senior Psychological Counselor",
        "tech": "CBT Foundations, Psychometrics, SPSS, Crisis Response",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تصميم وتقييم برنامج وقائي وإرشادي متكامل للحد من التنمر المدرسي) باستخدام CBT Foundations, Psychometrics, SPSS, Crisis Response.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Comprehensive School Anti-Bullying Prevention & Counseling Program) leveraging CBT Foundations, Psychometrics, SPSS, Crisis Response.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "الإرشاد الفردي والجمعي المتقدم، تطبيق وتفسير المقاييس النفسية، تصميم برامج الوقاية المدرسية، إدارة الأزمات النفسية والتربوية، الإشراف الإرشادي",
      "tools": "المقاييس والاختبارات النفسية المقننة، SPSS للتحليل النفسي، سجلات الجلسات السرية",
      "soft": "الاستبصار المهني، الاحتواء النفسي، السرية الأخلاقية الصارمة، القيادة الإرشادية",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Advanced Individual & Group Counseling, Psychological Scale Administration, School Prevention Programs, Crisis Intervention, Counseling Supervision",
      "tools": "Standardized Psychological Scales, SPSS Psychometrics, Confidential Session Logs",
      "soft": "Clinical Insight, Psychological Containment, Strict Ethical Confidentiality, Counseling Leadership",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة تطبيق المقاييس النفسية وإدارة الأزمات في البيئة المدرسية",
        "nameEn": "Psychological Testing & School Crisis Intervention Certificate",
        "issuer": "معهد الإرشاد النفسي والتربوي",
        "issuerEn": "Psychological & Educational Counseling Institute",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الإرشاد النفسي والتربوي.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Psychological & Educational Counseling.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "m_edu_admin": {
    "id": "m_edu_admin",
    "programId": "M19",
    "groupKey": "masters",
    "level": "master",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "M19",
      "program_name_ar": "الإدارة والإشراف التربوي",
      "level": "master",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects",
        "research"
      ],
      "missing": []
    },
    "collegeAr": "عمادة الدراسات العليا والبحث العلمي",
    "collegeEn": "Deanship of Graduate Studies & Scientific Research",
    "majorAr": "الإدارة والإشراف التربوي",
    "majorEn": "Educational Administration & Supervision",
    "nameAr": "لؤي ناصر كيلاني",
    "nameEn": "Loay Nasser Kilani",
    "titleAr": "مشرف تربوي ومنسق قيادة وتطوير مدرسي",
    "titleEn": "Educational Supervisor & School Development Coordinator",
    "email": "m-edu-admin@example.com",
    "phone": "0592701944",
    "cityAr": "جنين",
    "cityEn": "Jenin",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/m-edu-admin-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصل على درجة الماجستير في الإدارة والإشراف التربوي من جامعة القدس المفتوحة، مع خبرة تطبيقية في القيادة المدرسية الحديثة و التخطيط الاستراتيجي التربوي. أوظّف أدوات أدوات التخطيط التربوي ومؤشرات الأداء ومنهجيات التحليل المتقدمة لتطوير الأداء المؤسسي وتقديم حلول عملية قابلة للقياس.",
    "summaryEn": "Master’s graduate in Educational Administration & Supervision from Al-Quds Open University with applied expertise in Modern School Leadership and Educational Strategic Planning. Applies Educational KPI & Planning Tools and structured analytical frameworks to strengthen institutional outcomes and deliver measurable value.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — عمادة الدراسات العليا",
        "schoolEn": "Al-Quds Open University — Deanship of Graduate Studies",
        "degree": "ماجستير",
        "degreeEn": "Master Degree",
        "major": "الإدارة والإشراف التربوي",
        "majorEn": "Educational Administration & Supervision",
        "year": "2023 – 2025",
        "gpa": "89.5% (ممتاز)",
        "gpaEn": "89.5% (Excellent)",
        "courses": "القيادة التربوية، الإشراف التربوي المعاصر، التخطيط الاستراتيجي في التعليم، إدارة الجودة المدرسية، تشريعات التعليم",
        "coursesEn": "Educational Leadership, Contemporary Supervision, Strategic Planning in Education, School Quality Management, Education Law"
      },
      {
        "school": "جامعة القدس المفتوحة — فرع جنين",
        "schoolEn": "Al-Quds Open University — Jenin Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "المرحلة الأساسية الأولى",
        "majorEn": "Primary Education",
        "year": "2018 – 2022",
        "gpa": "85.2% (جيد جداً)",
        "gpaEn": "85.2% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "مؤسسة تعليمية ومدرسة رائدة في الخليل",
        "companyEn": "Leading Educational Institution & School in Hebron",
        "role": "منسق تطوير أكاديمي وإشراف تربوي",
        "roleEn": "Academic Development & Supervision Coordinator",
        "city": "جنين، فلسطين",
        "cityEn": "Jenin, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام القيادة المدرسية الحديثة وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أدوات التخطيط التربوي ومؤشرات الأداء في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core modern school leadership workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Educational KPI & Planning Tools to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد خطة تطوير مدرسية استراتيجية شاملة لرفع جودة التعلم وأداء الهيئات التدريسية",
        "nameEn": "Comprehensive School Improvement Strategic Plan & Faculty Quality Framework",
        "role": "مشرف تربوي",
        "roleEn": "Educational Supervisor",
        "tech": "School Leadership, Strategic Planning, Teacher Appraisal",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد خطة تطوير مدرسية استراتيجية شاملة لرفع جودة التعلم وأداء الهيئات التدريسية) باستخدام School Leadership, Strategic Planning, Teacher Appraisal.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Comprehensive School Improvement Strategic Plan & Faculty Quality Framework) leveraging School Leadership, Strategic Planning, Teacher Appraisal.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "القيادة المدرسية الحديثة، التخطيط الاستراتيجي التربوي، تقويم وتطوير أداء المعلمين، ضمان جودة التعليم، إدارة الموارد المدرسية",
      "tools": "أدوات التخطيط التربوي ومؤشرات الأداء، Microsoft Excel وPowerPoint، أنظمة الإدارة المدرسية",
      "soft": "القيادة التشاركية، التوجيه والإشراف المهني، حل المشكلات الإدارية، بناء ثقافة الجودة",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Modern School Leadership, Educational Strategic Planning, Teacher Performance Evaluation, Education Quality Assurance, School Resource Management",
      "tools": "Educational KPI & Planning Tools, MS Excel & PowerPoint, School Management Systems",
      "soft": "Participatory Leadership, Professional Supervision, Administrative Problem Solving, Quality Culture",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة القيادة المدرسية الفاعلة وضمان الجودة التربوية",
        "nameEn": "Effective School Leadership & Educational Quality Course",
        "issuer": "أكاديمية القيادة والإشراف التربوي",
        "issuerEn": "Educational Leadership & Supervision Academy",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الإدارة والإشراف التربوي.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Educational Administration & Supervision.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "m_public_policy": {
    "id": "m_public_policy",
    "programId": "M20",
    "groupKey": "masters",
    "level": "master",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "M20",
      "program_name_ar": "الإدارة والسياسات العامة",
      "level": "master",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects",
        "research"
      ],
      "missing": []
    },
    "collegeAr": "عمادة الدراسات العليا والبحث العلمي",
    "collegeEn": "Deanship of Graduate Studies & Scientific Research",
    "majorAr": "الإدارة والسياسات العامة",
    "majorEn": "Public Administration & Public Policy",
    "nameAr": "وسيم وليد حمدان",
    "nameEn": "Waseem Walid Hamdan",
    "titleAr": "محلل سياسات عامة ومنسق تقييم برامج وموازنات",
    "titleEn": "Public Policy Analyst & Program Evaluation Specialist",
    "email": "m-public-policy@example.com",
    "phone": "0592709863",
    "cityAr": "طولكرم",
    "cityEn": "Tulkarm",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/m-public-policy-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصل على درجة الماجستير في الإدارة والسياسات العامة من جامعة القدس المفتوحة، مع خبرة تطبيقية في تحليل وتصميم السياسات العامة و تحليل الموازنات العامة. أوظّف أدوات أدوات تقييم الأثر والبرامج ومنهجيات التحليل المتقدمة لتطوير الأداء المؤسسي وتقديم حلول عملية قابلة للقياس.",
    "summaryEn": "Master’s graduate in Public Administration & Public Policy from Al-Quds Open University with applied expertise in Public Policy Design & Analysis and Public Budget Analysis. Applies Program Impact Evaluation Tools and structured analytical frameworks to strengthen institutional outcomes and deliver measurable value.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — عمادة الدراسات العليا",
        "schoolEn": "Al-Quds Open University — Deanship of Graduate Studies",
        "degree": "ماجستير",
        "degreeEn": "Master Degree",
        "major": "الإدارة والسياسات العامة",
        "majorEn": "Public Administration & Public Policy",
        "year": "2023 – 2025",
        "gpa": "89.5% (ممتاز)",
        "gpaEn": "89.5% (Excellent)",
        "courses": "تحليل السياسات العامة المتقدم، الموازنة والمالية العامة، تقييم البرامج العامة، الإصلاح الإداري، مناهج البحث التطبيقي",
        "coursesEn": "Advanced Public Policy Analysis, Public Finance & Budgeting, Public Program Evaluation, Administrative Reform, Applied Research"
      },
      {
        "school": "جامعة القدس المفتوحة — فرع طولكرم",
        "schoolEn": "Al-Quds Open University — Tulkarm Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "الإدارة والسياسات العامة",
        "majorEn": "Public Administration & Policy",
        "year": "2018 – 2022",
        "gpa": "85.2% (جيد جداً)",
        "gpaEn": "85.2% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "هيئة عامة ومركز أبحاث سياسات في رام الله",
        "companyEn": "Public Agency & Policy Research Center in Ramallah",
        "role": "محلل سياسات وتقييم برامج عامة",
        "roleEn": "Public Policy & Program Evaluation Analyst",
        "city": "طولكرم، فلسطين",
        "cityEn": "Tulkarm, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام تحليل وتصميم السياسات العامة وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أدوات تقييم الأثر والبرامج في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core public policy design & analysis workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Program Impact Evaluation Tools to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "دراسة تقييمية شاملة لفعالية برنامج خدمات عامة ومؤشرات أدائه المالي والمجتمعي",
        "nameEn": "Comprehensive Evaluation Study of a Public Service Program & Budget Outcomes",
        "role": "محلل سياسات عامة",
        "roleEn": "Public Policy Analyst",
        "tech": "Policy Evaluation, Public Budgeting, Excel, SPSS",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (دراسة تقييمية شاملة لفعالية برنامج خدمات عامة ومؤشرات أدائه المالي والمجتمعي) باستخدام Policy Evaluation, Public Budgeting, Excel, SPSS.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Comprehensive Evaluation Study of a Public Service Program & Budget Outcomes) leveraging Policy Evaluation, Public Budgeting, Excel, SPSS.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تحليل وتصميم السياسات العامة، تحليل الموازنات العامة، تقييم البرامج والمشاريع الحكومية والأهلية، الحوكمة الرشيدة، إعداد الأوراق والتوصيات التنفيذية",
      "tools": "أدوات تقييم الأثر والبرامج، Microsoft Excel، SPSS الأساسي، أدوات إعداد التقارير",
      "soft": "التفكير المؤسسي الشامل، الموضوعية التحليلية، الصياغة الاستراتيجية، إدارة أصحاب المصلحة",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Public Policy Design & Analysis, Public Budget Analysis, Government & NGO Program Evaluation, Good Governance, Executive Policy Briefs",
      "tools": "Program Impact Evaluation Tools, MS Excel, Basic SPSS, Executive Reporting Tools",
      "soft": "Systems-Level Institutional Thinking, Analytical Objectivity, Strategic Drafting, Stakeholder Engagement",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة تقييم البرامج العامة وإعداد الموازنات المستجيبة للأداء",
        "nameEn": "Public Program Evaluation & Performance Budgeting Certificate",
        "issuer": "معهد السياسات العامة والحوكمة",
        "issuerEn": "Institute of Public Policy & Governance",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الإدارة والسياسات العامة.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Public Administration & Public Policy.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "m_strategic_mgmt": {
    "id": "m_strategic_mgmt",
    "programId": "M21",
    "groupKey": "masters",
    "level": "master",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "M21",
      "program_name_ar": "القيادة والإدارة الاستراتيجية",
      "level": "master",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects",
        "research"
      ],
      "missing": []
    },
    "collegeAr": "عمادة الدراسات العليا والبحث العلمي",
    "collegeEn": "Deanship of Graduate Studies & Scientific Research",
    "majorAr": "القيادة والإدارة الاستراتيجية",
    "majorEn": "Leadership & Strategic Management",
    "nameAr": "إياد سمير أبو عيشة",
    "nameEn": "Eyad Samir Abu Aisha",
    "titleAr": "أخصائي تخطيط استراتيجي وإدارة عمليات ومؤشرات أداء",
    "titleEn": "Strategic Planning, Operations & KPI Specialist",
    "email": "m-strategic-mgmt@example.com",
    "phone": "0592717782",
    "cityAr": "قلقيلية",
    "cityEn": "Qalqilya",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/m-strategic-mgmt-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصل على درجة الماجستير في القيادة والإدارة الاستراتيجية من جامعة القدس المفتوحة، مع خبرة تطبيقية في التخطيط الاستراتيجي المؤسسي و تطبيق بطاقة الأداء المتوازن (BSC). أوظّف أدوات بطاقة الأداء المتوازن (BSC) ومنهجيات التحليل المتقدمة لتطوير الأداء المؤسسي وتقديم حلول عملية قابلة للقياس.",
    "summaryEn": "Master’s graduate in Leadership & Strategic Management from Al-Quds Open University with applied expertise in Institutional Strategic Planning and Balanced Scorecard (BSC). Applies Balanced Scorecard (BSC) and structured analytical frameworks to strengthen institutional outcomes and deliver measurable value.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — عمادة الدراسات العليا",
        "schoolEn": "Al-Quds Open University — Deanship of Graduate Studies",
        "degree": "ماجستير",
        "degreeEn": "Master Degree",
        "major": "القيادة والإدارة الاستراتيجية",
        "majorEn": "Leadership & Strategic Management",
        "year": "2023 – 2025",
        "gpa": "89.5% (ممتاز)",
        "gpaEn": "89.5% (Excellent)",
        "courses": "الإدارة الاستراتيجية المتقدمة، القيادة التنظيمية، إدارة التغيير، بطاقة الأداء المتوازن، حوكمة المؤسسات",
        "coursesEn": "Advanced Strategic Management, Organizational Leadership, Change Management, Balanced Scorecard, Corporate Governance"
      },
      {
        "school": "جامعة القدس المفتوحة — فرع قلقيلية",
        "schoolEn": "Al-Quds Open University — Qalqilya Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "إدارة الأعمال",
        "majorEn": "Business Administration",
        "year": "2018 – 2022",
        "gpa": "85.2% (جيد جداً)",
        "gpaEn": "85.2% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "شركة استشارات إدارية وعمليات في رام الله",
        "companyEn": "Management & Operations Consulting Firm in Ramallah",
        "role": "منسق تخطيط استراتيجي ومؤشرات أداء",
        "roleEn": "Strategic Planning & KPI Coordinator",
        "city": "قلقيلية، فلسطين",
        "cityEn": "Qalqilya, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام التخطيط الاستراتيجي المؤسسي وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف بطاقة الأداء المتوازن (BSC) في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core institutional strategic planning workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Balanced Scorecard (BSC) to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "بناء خطة استراتيجية ثلاثية السنوات مع بطاقة أداء متوازن لمؤسسة خدمات محلية",
        "nameEn": "Three-Year Strategic Plan & Balanced Scorecard for a Local Services Institution",
        "role": "أخصائي تخطيط استراتيجي",
        "roleEn": "Strategic Planning, Operations",
        "tech": "Balanced Scorecard, KPIs, Change Management, Power BI",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (بناء خطة استراتيجية ثلاثية السنوات مع بطاقة أداء متوازن لمؤسسة خدمات محلية) باستخدام Balanced Scorecard, KPIs, Change Management, Power BI.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Three-Year Strategic Plan & Balanced Scorecard for a Local Services Institution) leveraging Balanced Scorecard, KPIs, Change Management, Power BI.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "التخطيط الاستراتيجي المؤسسي، تطبيق بطاقة الأداء المتوازن (BSC)، قيادة وإدارة التغيير التنظيمي، تصميم ومراقبة مؤشرات الأداء الرئيسية (KPIs)، تحسين العمليات",
      "tools": "بطاقة الأداء المتوازن (BSC)، Power BI، Microsoft Excel وProject، أدوات التخطيط الاستراتيجي",
      "soft": "القيادة التحويلية، اتخاذ القرار الاستراتيجي، إدارة التغيير، العرض التنفيذي أمام الإدارة العليا",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Institutional Strategic Planning, Balanced Scorecard (BSC), Organizational Change Management, KPI Design & Monitoring, Operations Excellence",
      "tools": "Balanced Scorecard (BSC), Power BI, MS Excel & Project, Strategic Planning Tools",
      "soft": "Transformational Leadership, Strategic Decision Making, Change Leadership, Executive Presentation",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة التخطيط الاستراتيجي وبطاقة الأداء المتوازن (BSC)",
        "nameEn": "Strategic Planning & Balanced Scorecard (BSC) Certificate",
        "issuer": "أكاديمية القيادة والإدارة الاستراتيجية",
        "issuerEn": "Leadership & Strategic Management Academy",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال القيادة والإدارة الاستراتيجية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Leadership & Strategic Management.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "m_accounting_finance": {
    "id": "m_accounting_finance",
    "programId": "M22",
    "groupKey": "masters",
    "level": "master",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "M22",
      "program_name_ar": "المحاسبة والتمويل",
      "level": "master",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects",
        "research"
      ],
      "missing": []
    },
    "collegeAr": "عمادة الدراسات العليا والبحث العلمي",
    "collegeEn": "Deanship of Graduate Studies & Scientific Research",
    "majorAr": "المحاسبة والتمويل",
    "majorEn": "Accounting & Finance",
    "nameAr": "باسل نبيل درويش",
    "nameEn": "Basel Nabil Darwish",
    "titleAr": "محاسب أول ومحلل مالي وتدقيق وفق معايير IFRS",
    "titleEn": "Senior Accountant, Financial Analyst & IFRS Auditor",
    "email": "m-accounting-finance@example.com",
    "phone": "0592725701",
    "cityAr": "أريحا",
    "cityEn": "Jericho",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/m-accounting-finance-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصل على درجة الماجستير في المحاسبة والتمويل من جامعة القدس المفتوحة، مع خبرة تطبيقية في إعداد التقارير المالية وفق المعايير الدولية (IFRS) و التحليل المالي وتقييم الشركات. أوظّف أدوات أنظمة ERP المالية ومنهجيات التحليل المتقدمة لتطوير الأداء المؤسسي وتقديم حلول عملية قابلة للقياس.",
    "summaryEn": "Master’s graduate in Accounting & Finance from Al-Quds Open University with applied expertise in IFRS Financial Reporting and Financial Analysis & Valuation. Applies Financial ERP Systems and structured analytical frameworks to strengthen institutional outcomes and deliver measurable value.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — عمادة الدراسات العليا",
        "schoolEn": "Al-Quds Open University — Deanship of Graduate Studies",
        "degree": "ماجستير",
        "degreeEn": "Master Degree",
        "major": "المحاسبة والتمويل",
        "majorEn": "Accounting & Finance",
        "year": "2023 – 2025",
        "gpa": "89.5% (ممتاز)",
        "gpaEn": "89.5% (Excellent)",
        "courses": "المعايير الدولية لإعداد التقارير المالية IFRS، التدقيق المتقدم، الإدارة المالية الاستراتيجية، تحليل القوائم المالية، حوكمة الشركات",
        "coursesEn": "International Financial Reporting Standards (IFRS), Advanced Auditing, Strategic Financial Management, Financial Statement Analysis, Corporate Governance"
      },
      {
        "school": "جامعة القدس المفتوحة — فرع أريحا",
        "schoolEn": "Al-Quds Open University — Jericho Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "المحاسبة",
        "majorEn": "Accounting",
        "year": "2018 – 2022",
        "gpa": "85.2% (جيد جداً)",
        "gpaEn": "85.2% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "مكتب تدقيق حسابات وشركة استشارات مالية في الخليل",
        "companyEn": "Auditing & Financial Advisory Firm in Hebron",
        "role": "محاسب أول ومحلل تقارير مالية",
        "roleEn": "Senior Accountant & Financial Reporting Analyst",
        "city": "أريحا، فلسطين",
        "cityEn": "Jericho, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام إعداد التقارير المالية وفق المعايير الدولية (IFRS) وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أنظمة ERP المالية في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core ifrs financial reporting workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Financial ERP Systems to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تحليل شامل للنسب والأداء المالي وهيكلة الموازنات لشركة صناعية محلية",
        "nameEn": "Comprehensive Financial Ratio, Valuation & Budgeting Analysis for a Local Firm",
        "role": "محاسب أول",
        "roleEn": "Senior Accountant, Financial Analyst",
        "tech": "IFRS, Financial Modeling, Auditing, ERP, Excel",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تحليل شامل للنسب والأداء المالي وهيكلة الموازنات لشركة صناعية محلية) باستخدام IFRS, Financial Modeling, Auditing, ERP, Excel.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Comprehensive Financial Ratio, Valuation & Budgeting Analysis for a Local Firm) leveraging IFRS, Financial Modeling, Auditing, ERP, Excel.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "إعداد التقارير المالية وفق المعايير الدولية (IFRS)، التحليل المالي وتقييم الشركات، التدقيق المالي وإدارة المخاطر، إعداد الموازنات التقديرية والرقابة المالية",
      "tools": "أنظمة ERP المالية، Microsoft Excel المتقدم للنمذجة المالية، Power BI المالي",
      "soft": "الدقة التحليلية العالية، القيادة المالية، الحوكمة والأمانة المهنية، تقديم التقارير التنفيذية",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "IFRS Financial Reporting, Financial Analysis & Valuation, Financial Auditing & Risk Control, Budgeting & Financial Variance Analysis",
      "tools": "Financial ERP Systems, Advanced Excel Financial Modeling, Financial Power BI",
      "soft": "High Analytical Rigor, Financial Stewardship, Governance & Integrity, Executive Reporting",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة متقدمة في المعايير الدولية للتقارير المالية (IFRS) والتحليل المالي",
        "nameEn": "Advanced IFRS & Financial Analysis Certificate",
        "issuer": "معهد المحاسبة والتمويل المهني",
        "issuerEn": "Professional Accounting & Finance Institute",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال المحاسبة والتمويل.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Accounting & Finance.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "phd_cs": {
    "id": "phd_cs",
    "programId": "D1",
    "groupKey": "phd",
    "level": "phd",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "D1",
      "program_name_ar": "علم الحاسوب (بالشراكة مع Georgia State University)",
      "level": "phd",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects",
        "research"
      ],
      "missing": []
    },
    "collegeAr": "عمادة الدراسات العليا والبحث العلمي",
    "collegeEn": "Deanship of Graduate Studies & Scientific Research",
    "majorAr": "علم الحاسوب (بالشراكة مع Georgia State University)",
    "majorEn": "Computer Science (in partnership with Georgia State University)",
    "nameAr": "جهاد إبراهيم صباح",
    "nameEn": "Jihad Ibrahim Sabbah",
    "titleAr": "باحث دكتوراه ومحاضر في علم الحاسوب والذكاء الاصطناعي",
    "titleEn": "PhD Researcher & Lecturer in Computer Science and AI",
    "email": "phd-cs@example.com",
    "phone": "0592733620",
    "cityAr": "سلفيت",
    "cityEn": "Salfit",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/phd-cs-qou",
    "github": "github.com/phd-cs-qou",
    "website": "",
    "summaryAr": "باحث دكتوراه في علم الحاسوب (بالشراكة مع Georgia State University) بجامعة القدس المفتوحة، بخبرة بحثية وتطبيقية في تصميم وتحليل الخوارزميات المتقدمة و تعلم الآلة ومعالجة اللغة العربية الطبيعية (Arabic NLP). أجمع بين المنهجية العلمية الصارمة والتطبيق الميداني باستخدام Python لإنتاج دراسات رصينة وتطوير مبادرات أكاديمية ومؤسسية ذات أثر مستدام.",
    "summaryEn": "PhD researcher in Computer Science (in partnership with Georgia State University) at Al-Quds Open University with academic and applied focus on Advanced Algorithms Analysis and Machine Learning & Arabic NLP. Combines rigorous research methodology with hands-on proficiency in Python to advance high-impact scholarly and institutional initiatives.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — عمادة الدراسات العليا",
        "schoolEn": "Al-Quds Open University — Deanship of Graduate Studies",
        "degree": "دكتوراه",
        "degreeEn": "Doctor of Philosophy (PhD)",
        "major": "علم الحاسوب (بالشراكة مع Georgia State University)",
        "majorEn": "Computer Science (in partnership with Georgia State University)",
        "year": "2023 – 2026",
        "gpa": "ممتاز",
        "gpaEn": "Excellent",
        "courses": "الخوارزميات المتقدمة، تعلم الآلة المتعمق، معالجة اللغات الطبيعية، تصميم التجارب الحاسوبية، مناهج البحث العلمي",
        "coursesEn": "Advanced Algorithms, Deep Machine Learning, Natural Language Processing, Experimental CS Design, Research Methodology"
      },
      {
        "school": "جامعة القدس المفتوحة",
        "schoolEn": "Al-Quds Open University",
        "degree": "ماجستير",
        "degreeEn": "Master Degree",
        "major": "تكنولوجيا المعلومات",
        "majorEn": "Information Technology",
        "year": "2020 – 2022",
        "gpa": "90.2% (ممتاز)",
        "gpaEn": "90.2% (Excellent)",
        "courses": "",
        "coursesEn": ""
      },
      {
        "school": "جامعة القدس المفتوحة",
        "schoolEn": "Al-Quds Open University",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "علم الحاسوب",
        "majorEn": "Computer Science",
        "year": "2015 – 2019",
        "gpa": "87.0% (جيد جداً)",
        "gpaEn": "87.0% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "قسم الحاسوب والبحث التطبيقي في مؤسسة جامعية في رام الله",
        "companyEn": "Computer Science & Applied Research Department in Ramallah",
        "role": "باحث ومحاضر مساعد في علم الحاسوب",
        "roleEn": "Computer Science Researcher & Teaching Fellow",
        "city": "سلفيت، فلسطين",
        "cityEn": "Salfit, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام تصميم وتحليل الخوارزميات المتقدمة وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف Python في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core advanced algorithms analysis workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Python to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "مقترح أطروحة دكتوراه في نماذج معالجة اللغة العربية الطبيعية وفهم النصوص الأكاديمية",
        "nameEn": "PhD Dissertation Proposal on Arabic Natural Language Processing & Academic Text Understanding",
        "role": "باحث دكتوراه",
        "roleEn": "PhD Researcher",
        "tech": "Python, PyTorch, Arabic NLP, LaTeX, Algorithms",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (مقترح أطروحة دكتوراه في نماذج معالجة اللغة العربية الطبيعية وفهم النصوص الأكاديمية) باستخدام Python, PyTorch, Arabic NLP, LaTeX, Algorithms.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (PhD Dissertation Proposal on Arabic Natural Language Processing & Academic Text Understanding) leveraging Python, PyTorch, Arabic NLP, LaTeX, Algorithms.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تصميم وتحليل الخوارزميات المتقدمة، تعلم الآلة ومعالجة اللغة العربية الطبيعية (Arabic NLP)، منهجية البحث العلمي التجريبي، الكتابة العلمية المحكمة، التدريس الجامعي",
      "tools": "Python، PyTorch، TensorFlow، LaTeX، Git، بيئات الحوسبة البحثية (Linux/GPU)",
      "soft": "القيادة البحثية، النقد العلمي الدقيق، الإشراف على مشاريع التخرج، العرض في المؤتمرات",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Advanced Algorithms Analysis, Machine Learning & Arabic NLP, Experimental Scientific Research Methodology, Peer-Reviewed Academic Writing, University Lecturing",
      "tools": "Python, PyTorch, TensorFlow, LaTeX, Git, Linux/GPU Research Computing",
      "soft": "Research Leadership, Scientific Rigor, Capstone Supervision, Conference Presentation",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة متقدمة في منهجيات البحث العلمي والنشر المحكم",
        "nameEn": "Advanced Scientific Research & Peer-Reviewed Publishing Certificate",
        "issuer": "أكاديمية البحث العلمي والحوسبة المتقدمة",
        "issuerEn": "Scientific Research & Advanced Computing Academy",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال علم الحاسوب (بالشراكة.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Computer Science (in partnership with Georgia State University).\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "phd_psych_counseling": {
    "id": "phd_psych_counseling",
    "programId": "D2",
    "groupKey": "phd",
    "level": "phd",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "D2",
      "program_name_ar": "الإرشاد التربوي والنفسي",
      "level": "phd",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects",
        "research"
      ],
      "missing": []
    },
    "collegeAr": "عمادة الدراسات العليا والبحث العلمي",
    "collegeEn": "Deanship of Graduate Studies & Scientific Research",
    "majorAr": "الإرشاد التربوي والنفسي",
    "majorEn": "Educational & Psychological Counseling",
    "nameAr": "سلمى خليل نصر الله",
    "nameEn": "Salma Khalil Nasrallah",
    "titleAr": "باحثة دكتوراه ومحاضرة في الإرشاد النفسي والقياسات السيكومترية",
    "titleEn": "PhD Researcher & Specialist in Psychological Counseling and Psychometrics",
    "email": "phd-psych-counseling@example.com",
    "phone": "0592741539",
    "cityAr": "طوباس",
    "cityEn": "Tubas",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/phd-psych-counseling-qou",
    "github": "",
    "website": "",
    "summaryAr": "باحثة دكتوراه في الإرشاد التربوي والنفسي بجامعة القدس المفتوحة، بخبرة بحثية وتطبيقية في بناء وتقنين المقاييس النفسية و التحليل الإحصائي المتقدم (SPSS). أجمع بين المنهجية العلمية الصارمة والتطبيق الميداني باستخدام SPSS المتقدم لإنتاج دراسات رصينة وتطوير مبادرات أكاديمية ومؤسسية ذات أثر مستدام.",
    "summaryEn": "PhD researcher in Educational & Psychological Counseling at Al-Quds Open University with academic and applied focus on Psychological Scale Construction & Validation and Advanced Statistical Analysis (SPSS). Combines rigorous research methodology with hands-on proficiency in Advanced SPSS to advance high-impact scholarly and institutional initiatives.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — عمادة الدراسات العليا",
        "schoolEn": "Al-Quds Open University — Deanship of Graduate Studies",
        "degree": "دكتوراه",
        "degreeEn": "Doctor of Philosophy (PhD)",
        "major": "الإرشاد التربوي والنفسي",
        "majorEn": "Educational & Psychological Counseling",
        "year": "2023 – 2026",
        "gpa": "ممتاز",
        "gpaEn": "Excellent",
        "courses": "بناء المقاييس النفسية والتربوية، الإحصاء الاستدلالي المتقدم، تصميم البرامج الإرشادية، الصحة النفسية المعاصرة",
        "coursesEn": "Psychometric Scale Construction, Advanced Inferential Statistics, Counseling Program Design, Contemporary Mental Health"
      },
      {
        "school": "جامعة القدس المفتوحة",
        "schoolEn": "Al-Quds Open University",
        "degree": "ماجستير",
        "degreeEn": "Master Degree",
        "major": "الإرشاد النفسي والتربوي",
        "majorEn": "Psychological & Educational Counseling",
        "year": "2020 – 2022",
        "gpa": "90.2% (ممتاز)",
        "gpaEn": "90.2% (Excellent)",
        "courses": "",
        "coursesEn": ""
      },
      {
        "school": "جامعة القدس المفتوحة",
        "schoolEn": "Al-Quds Open University",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "الإرشاد والصحة النفسية",
        "majorEn": "Counseling & Mental Health",
        "year": "2015 – 2019",
        "gpa": "87.0% (جيد جداً)",
        "gpaEn": "87.0% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "مركز أبحاث وإرشاد نفسي جامعي في نابلس",
        "companyEn": "University Counseling & Research Center in Nablus",
        "role": "باحثة ومحاضرة مساعدة في الإرشاد النفسي",
        "roleEn": "Psychological Counseling Researcher & Adjunct Lecturer",
        "city": "طوباس، فلسطين",
        "cityEn": "Tubas, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام بناء وتقنين المقاييس النفسية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف SPSS المتقدم في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core psychological scale construction & validation workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Advanced SPSS to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "مقترح أطروحة دكتوراه حول فاعلية برامج تعزيز الصحة النفسية والمرونة في المدارس",
        "nameEn": "PhD Dissertation Proposal on School Mental Health & Student Resilience Programs",
        "role": "باحثة دكتوراه",
        "roleEn": "PhD Researcher",
        "tech": "SPSS, Psychometrics, Counseling Programs, Quantitative Research",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (مقترح أطروحة دكتوراه حول فاعلية برامج تعزيز الصحة النفسية والمرونة في المدارس) باستخدام SPSS, Psychometrics, Counseling Programs, Quantitative Research.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (PhD Dissertation Proposal on School Mental Health & Student Resilience Programs) leveraging SPSS, Psychometrics, Counseling Programs, Quantitative Research.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "بناء وتقنين المقاييس النفسية، التحليل الإحصائي المتقدم (SPSS)، تصميم وتقييم البرامج الإرشادية، الإشراف الإكلينيكي والبحثي، الصحة النفسية المدرسية",
      "tools": "SPSS المتقدم، أدوات التحليل العاملي والسيكومتري، Microsoft Office، قواعد بيانات الأبحاث",
      "soft": "البحث الأكاديمي الرصين، القيادة الإرشادية، التوجيه والإشراف، أخلاقيات البحث النفسي",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Psychological Scale Construction & Validation, Advanced Statistical Analysis (SPSS), Counseling Program Design, Research & Clinical Supervision, School Mental Health",
      "tools": "Advanced SPSS, Factor & Psychometric Analysis Tools, MS Office, Research Databases",
      "soft": "Academic Research Rigor, Counseling Leadership, Mentoring & Supervision, Research Ethics",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة التحليل الإحصائي المتقدم وبناء المقاييس النفسية",
        "nameEn": "Advanced Statistical Analysis & Psychometrics Certificate",
        "issuer": "مركز القياس النفسي والبحث التربوي",
        "issuerEn": "Psychometrics & Educational Research Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الإرشاد التربوي والنفسي.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Educational & Psychological Counseling.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "phd_edu_leadership": {
    "id": "phd_edu_leadership",
    "programId": "D3",
    "groupKey": "phd",
    "level": "phd",
    "status": "unconfirmed",
    "meta": {
      "mode": "demo",
      "program_id": "D3",
      "program_name_ar": "القيادة التربوية وسياسات التعليم",
      "level": "phd",
      "status": "unconfirmed",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects",
        "research"
      ],
      "missing": []
    },
    "collegeAr": "عمادة الدراسات العليا والبحث العلمي",
    "collegeEn": "Deanship of Graduate Studies & Scientific Research",
    "majorAr": "القيادة التربوية وسياسات التعليم",
    "majorEn": "Educational Leadership & Education Policy",
    "nameAr": "علاء جمال منصور",
    "nameEn": "Alaa Jamal Mansour",
    "titleAr": "باحث سياسات تعليمية وقائد تطوير وحوكمة مؤسسات تربوية",
    "titleEn": "Education Policy Researcher & Educational Leadership Specialist",
    "email": "phd-edu-leadership@example.com",
    "phone": "0592749458",
    "cityAr": "القدس",
    "cityEn": "Jerusalem",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/phd-edu-leadership-qou",
    "github": "",
    "website": "",
    "summaryAr": "باحث دكتوراه في القيادة التربوية وسياسات التعليم بجامعة القدس المفتوحة، بخبرة بحثية وتطبيقية في تحليل السياسات التعليمية و منهجية البحث المختلط (الكمي والنوعي). أجمع بين المنهجية العلمية الصارمة والتطبيق الميداني باستخدام SPSS لإنتاج دراسات رصينة وتطوير مبادرات أكاديمية ومؤسسية ذات أثر مستدام.",
    "summaryEn": "PhD researcher in Educational Leadership & Education Policy at Al-Quds Open University with academic and applied focus on Education Policy Analysis and Mixed-Methods Research. Combines rigorous research methodology with hands-on proficiency in SPSS to advance high-impact scholarly and institutional initiatives.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — عمادة الدراسات العليا",
        "schoolEn": "Al-Quds Open University — Deanship of Graduate Studies",
        "degree": "دكتوراه",
        "degreeEn": "Doctor of Philosophy (PhD)",
        "major": "القيادة التربوية وسياسات التعليم",
        "majorEn": "Educational Leadership & Education Policy",
        "year": "2023 – 2026",
        "gpa": "ممتاز",
        "gpaEn": "Excellent",
        "courses": "سياسات التعليم المقارنة، حوكمة المؤسسات التربوية، قيادة التغيير التنظيمي، مناهج البحث المختلطة",
        "coursesEn": "Comparative Education Policy, Educational Governance, Organizational Change Leadership, Mixed-Methods Research"
      },
      {
        "school": "جامعة القدس المفتوحة",
        "schoolEn": "Al-Quds Open University",
        "degree": "ماجستير",
        "degreeEn": "Master Degree",
        "major": "الإدارة والإشراف التربوي",
        "majorEn": "Educational Administration & Supervision",
        "year": "2020 – 2022",
        "gpa": "90.2% (ممتاز)",
        "gpaEn": "90.2% (Excellent)",
        "courses": "",
        "coursesEn": ""
      },
      {
        "school": "جامعة القدس المفتوحة",
        "schoolEn": "Al-Quds Open University",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "الإدارة والسياسات العامة",
        "majorEn": "Public Administration & Policy",
        "year": "2015 – 2019",
        "gpa": "87.0% (جيد جداً)",
        "gpaEn": "87.0% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "مركز دراسات وتطوير سياسات تعليمية في رام الله",
        "companyEn": "Education Policy & Development Center in Ramallah",
        "role": "باحث سياسات تعليمية ومستشار تطوير مدرسي",
        "roleEn": "Education Policy Researcher & School Improvement Advisor",
        "city": "القدس، فلسطين",
        "cityEn": "Jerusalem, Palestine",
        "date": "2022 – 2025",
        "details": "تنفيذ مهام تحليل السياسات التعليمية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف SPSS في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core education policy analysis workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized SPSS to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "مقترح أطروحة دكتوراه في نماذج حوكمة المدارس وتحسين جودة القيادة التربوية",
        "nameEn": "PhD Dissertation Proposal on School Governance Models & Educational Leadership Quality",
        "role": "باحث سياسات تعليمية",
        "roleEn": "Education Policy Researcher",
        "tech": "Education Policy, Mixed-Methods Research, Governance, SPSS",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (مقترح أطروحة دكتوراه في نماذج حوكمة المدارس وتحسين جودة القيادة التربوية) باستخدام Education Policy, Mixed-Methods Research, Governance, SPSS.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (PhD Dissertation Proposal on School Governance Models & Educational Leadership Quality) leveraging Education Policy, Mixed-Methods Research, Governance, SPSS.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تحليل السياسات التعليمية، منهجية البحث المختلط (الكمي والنوعي)، قيادة التغيير التربوي، حوكمة المدارس والمؤسسات التعليمية، التخطيط الاستراتيجي للتعليم",
      "tools": "SPSS، أدوات التحليل النوعي للسياسات، بطاقات الأداء التربوي، Microsoft Office",
      "soft": "الرؤية القيادية التربوية، التحليل السياساتي العميق، بناء التوافق المؤسسي، الإشراف الأكاديمي",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Education Policy Analysis, Mixed-Methods Research, Educational Change Leadership, School Governance, Strategic Education Planning",
      "tools": "SPSS, Qualitative Policy Analysis Tools, Educational Scorecards, MS Office",
      "soft": "Educational Vision, Deep Policy Analysis, Institutional Consensus Building, Academic Supervision",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة تحليل السياسات التعليمية والحوكمة المدرسية",
        "nameEn": "Education Policy Analysis & School Governance Certificate",
        "issuer": "معهد القيادة التربوية والسياسات",
        "issuerEn": "Institute of Educational Leadership & Policy",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال القيادة التربوية وسياسات التعليم.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Educational Leadership & Education Policy.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "dq_edu_qual": {
    "id": "dq_edu_qual",
    "programId": "DQ1",
    "groupKey": "qual_diplomas",
    "level": "qualification-diploma",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "DQ1",
      "program_name_ar": "دبلوم التأهيل التربوي",
      "level": "qualification-diploma",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم التربوية",
    "collegeEn": "Faculty of Educational Sciences",
    "majorAr": "دبلوم التأهيل التربوي",
    "majorEn": "Educational Qualification Diploma",
    "nameAr": "نضال عادل التميمي",
    "nameEn": "Nidal Adel Al-Tamimi",
    "titleAr": "معلم مؤهل تربوياً لتخطيط الدروس والتقويم وتكنولوجيا التعليم",
    "titleEn": "Qualified Educator — Lesson Planning, Assessment & EdTech",
    "email": "dq-edu-qual@example.com",
    "phone": "0592757377",
    "cityAr": "غزة",
    "cityEn": "Gaza",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/dq-edu-qual-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص دبلوم التأهيل التربوي من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في تخطيط الدروس والوحدات التعليمية و القياس والتقويم التربوي. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على PowerPoint التعليمي لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Educational Qualification Diploma from Al-Quds Open University with strong academic and hands-on competence in Lesson & Unit Planning and Educational Measurement & Assessment. Completed an applied capstone project and applies Educational PowerPoint to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — كلية العلوم التربوية",
        "schoolEn": "Al-Quds Open University — Faculty of Educational Sciences",
        "degree": "دبلوم تأهيل تربوي",
        "degreeEn": "Educational Qualification Diploma",
        "major": "التأهيل التربوي",
        "majorEn": "Educational Qualification Diploma",
        "year": "2024 – 2025",
        "gpa": "88.0% (ممتاز)",
        "gpaEn": "88.0% (Excellent)",
        "courses": "طرائق التدريس العامة، القياس والتقويم التربوي، تكنولوجيا التعليم، علم النفس التربوي، التربية العملية الميدانية",
        "coursesEn": "General Teaching Methods, Educational Assessment, Educational Technology, Educational Psychology, Teaching Practicum"
      },
      {
        "school": "جامعة القدس المفتوحة — فرع غزة",
        "schoolEn": "Al-Quds Open University — Gaza Branch",
        "degree": "بكالوريوس",
        "degreeEn": "Bachelor Degree",
        "major": "الرياضيات",
        "majorEn": "Mathematics",
        "year": "2019 – 2023",
        "gpa": "84.6% (جيد جداً)",
        "gpaEn": "84.6% (Very Good)",
        "courses": "",
        "coursesEn": ""
      }
    ],
    "experience": [
      {
        "company": "مدرسة حكومية أساسية وثانوية في الخليل",
        "companyEn": "Public School in Hebron",
        "role": "متدرب تربية عملية وتدريس صفي",
        "roleEn": "Teaching Practicum & Classroom Intern",
        "city": "غزة، فلسطين",
        "cityEn": "Gaza, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام تخطيط الدروس والوحدات التعليمية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف PowerPoint التعليمي في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core lesson & unit planning workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Educational PowerPoint to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد خطة درس مصغر وتنفيذ وحدة تدريسية تفاعلية مع تقويم قبلي وبعدي",
        "nameEn": "Micro-Teaching Lesson Plan & Interactive Instructional Unit with Pre/Post Assessment",
        "role": "معلم مؤهل تربوياً لتخطيط الدروس",
        "roleEn": "Qualified Educator — Lesson Planning, Assessment",
        "tech": "Lesson Planning, Formative Assessment, EdTech",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد خطة درس مصغر وتنفيذ وحدة تدريسية تفاعلية مع تقويم قبلي وبعدي) باستخدام Lesson Planning, Formative Assessment, EdTech.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Micro-Teaching Lesson Plan & Interactive Instructional Unit with Pre/Post Assessment) leveraging Lesson Planning, Formative Assessment, EdTech.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تخطيط الدروس والوحدات التعليمية، القياس والتقويم التربوي، توظيف تكنولوجيا التعليم، إدارة الصف الفاعلة، استراتيجيات التعلم النشط",
      "tools": "PowerPoint التعليمي، أدوات التقويم التشخيصي، المنصات التعليمية التفاعلية",
      "soft": "الإلقاء التعليمي الواضح، إدارة الصف بحكمة، التفاعل مع الطلبة، العمل ضمن الهيئة التدريسية",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Lesson & Unit Planning, Educational Measurement & Assessment, EdTech Integration, Effective Classroom Management, Active Learning",
      "tools": "Educational PowerPoint, Diagnostic Assessment Tools, Interactive Learning Platforms",
      "soft": "Clear Instructional Delivery, Constructive Classroom Management, Student Engagement, Faculty Teamwork",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة استراتيجيات التعليم المصغر والتقويم التكويني",
        "nameEn": "Micro-Teaching & Formative Assessment Course",
        "issuer": "مركز التطوير التربوي للمعلمين",
        "issuerEn": "Teachers Educational Development Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال دبلوم التأهيل التربوي.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Educational Qualification Diploma.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "dq_special_edu": {
    "id": "dq_special_edu",
    "programId": "DQ2",
    "groupKey": "qual_diplomas",
    "level": "qualification-diploma",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "DQ2",
      "program_name_ar": "دبلوم التأهيل التربوي في مجال التربية الخاصة",
      "level": "qualification-diploma",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم التربوية",
    "collegeEn": "Faculty of Educational Sciences",
    "majorAr": "دبلوم التأهيل التربوي في مجال التربية الخاصة",
    "majorEn": "Educational Qualification Diploma in Special Education",
    "nameAr": "ندى منير عبيد",
    "nameEn": "Nada Munir Obeid",
    "titleAr": "أخصائية تأهيل تربوي لصعوبات التعلم والدمج المدرسي",
    "titleEn": "Special Education Qualification & Classroom Inclusion Specialist",
    "email": "dq-special-edu@example.com",
    "phone": "0592765296",
    "cityAr": "رام الله",
    "cityEn": "Ramallah",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/dq-special-edu-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريجة في تخصص دبلوم التأهيل التربوي في مجال التربية الخاصة من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في التعرف المبكر على صعوبات التعلم و تعديل ومواءمة المناهج الدراسية. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على نماذج الخطط التربوية الفردية (IEP) لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Educational Qualification Diploma in Special Education from Al-Quds Open University with strong academic and hands-on competence in Learning Difficulties Identification and Curriculum Adaptation. Completed an applied capstone project and applies IEP Planning Templates to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — كلية العلوم التربوية",
        "schoolEn": "Al-Quds Open University — Faculty of Educational Sciences",
        "degree": "دبلوم تأهيل تربوي",
        "degreeEn": "Educational Qualification Diploma",
        "major": "التأهيل التربوي في مجال التربية الخاصة",
        "majorEn": "Educational Qualification Diploma in Special Education",
        "year": "2024 – 2025",
        "gpa": "88.0% (ممتاز)",
        "gpaEn": "88.0% (Excellent)",
        "courses": "صعوبات التعلم، مواءمة المناهج، استراتيجيات الدمج التربوي، تعديل السلوك، التدريب العملي في التربية الخاصة",
        "coursesEn": "Learning Disabilities, Curriculum Modification, Educational Inclusion, Behavior Modification, Special Education Practicum"
      }
    ],
    "experience": [
      {
        "company": "مدرسة دمج ومركز دعم تربوي في نابلس",
        "companyEn": "Inclusive School & Learning Support Center in Nablus",
        "role": "متدربة تربية خاصة ومواءمة مناهج",
        "roleEn": "Special Education & Curriculum Adaptation Intern",
        "city": "رام الله، فلسطين",
        "cityEn": "Ramallah, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام التعرف المبكر على صعوبات التعلم وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف نماذج الخطط التربوية الفردية (IEP) في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core learning difficulties identification workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized IEP Planning Templates to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد خطة تربوية فردية ومواءمة أنشطة قراءة وحساب لطالب ذي صعوبات تعلم",
        "nameEn": "Individualized Learning Plan & Adapted Literacy-Numeracy Activities",
        "role": "أخصائية تأهيل تربوي لصعوبات التعلم",
        "roleEn": "Special Education Qualification",
        "tech": "IEP, Curriculum Adaptation, Inclusive Teaching",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد خطة تربوية فردية ومواءمة أنشطة قراءة وحساب لطالب ذي صعوبات تعلم) باستخدام IEP, Curriculum Adaptation, Inclusive Teaching.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Individualized Learning Plan & Adapted Literacy-Numeracy Activities) leveraging IEP, Curriculum Adaptation, Inclusive Teaching.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "التعرف المبكر على صعوبات التعلم، تعديل ومواءمة المناهج الدراسية، استراتيجيات الدمج التربوي، إعداد الخطط الفردية، متابعة تقدم الطلبة",
      "tools": "نماذج الخطط التربوية الفردية (IEP)، وسائل تعليمية مبسطة، سجلات الملاحظة",
      "soft": "الصبر والتشجيع المستمر، المرونة التربوية، التعاون مع المعلمين والأهالي، الدقة التوثيقية",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Learning Difficulties Identification, Curriculum Adaptation, Inclusive Classroom Strategies, Individualized Planning, Student Progress Tracking",
      "tools": "IEP Planning Templates, Adapted Learning Aids, Observation Records",
      "soft": "Patience & Encouragement, Pedagogical Flexibility, Teacher-Parent Collaboration, Documentation Accuracy",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة أساليب الدمج المدرسي ومواءمة الأنشطة التعليمية",
        "nameEn": "School Inclusion & Activity Adaptation Course",
        "issuer": "مركز التربية الخاصة والتأهيل",
        "issuerEn": "Special Education & Qualification Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال دبلوم التأهيل التربوي في مجال التربية الخاصة.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Educational Qualification Diploma in Special Education.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "dq_psych_counseling": {
    "id": "dq_psych_counseling",
    "programId": "DQ3",
    "groupKey": "qual_diplomas",
    "level": "qualification-diploma",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "DQ3",
      "program_name_ar": "دبلوم التأهيل التربوي في مجال الإرشاد التربوي والنفسي",
      "level": "qualification-diploma",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم التربوية",
    "collegeEn": "Faculty of Educational Sciences",
    "majorAr": "دبلوم التأهيل التربوي في مجال الإرشاد التربوي والنفسي",
    "majorEn": "Educational Qualification Diploma in Educational & Psychological Counseling",
    "nameAr": "رائد سعيد البيطار",
    "nameEn": "Raed Saeed Al-Bitar",
    "titleAr": "مرشد تربوي مؤهل لتنفيذ البرامج المدرسية والمقابلات الإرشادية",
    "titleEn": "Qualified Educational Counselor — School Programs & Counseling Interviews",
    "email": "dq-psych-counseling@example.com",
    "phone": "0592773215",
    "cityAr": "الخليل",
    "cityEn": "Hebron",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/dq-psych-counseling-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريج في تخصص دبلوم التأهيل التربوي في مجال الإرشاد التربوي والنفسي من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في إجراء المقابلات الإرشادية و آليات الإحالة والمتابعة. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على نماذج المقابلة والإحالة لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Educational Qualification Diploma in Educational & Psychological Counseling from Al-Quds Open University with strong academic and hands-on competence in Counseling Interviewing and Referral & Follow-Up Mechanisms. Completed an applied capstone project and applies Interview & Referral Protocols to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — كلية العلوم التربوية",
        "schoolEn": "Al-Quds Open University — Faculty of Educational Sciences",
        "degree": "دبلوم تأهيل تربوي",
        "degreeEn": "Educational Qualification Diploma",
        "major": "التأهيل التربوي في مجال الإرشاد التربوي والنفسي",
        "majorEn": "Educational Qualification Diploma in Educational & Psychological Counseling",
        "year": "2024 – 2025",
        "gpa": "88.0% (ممتاز)",
        "gpaEn": "88.0% (Excellent)",
        "courses": "مهارات المقابلة الإرشادية، الإرشاد المدرسي، المقاييس التربوية، الإرشاد الجمعي، التدريب الميداني الإرشادي",
        "coursesEn": "Counseling Interview Skills, School Counseling, Educational Scales, Group Counseling, Counseling Practicum"
      }
    ],
    "experience": [
      {
        "company": "مدرسة أساسية وثانوية في طولكرم",
        "companyEn": "Primary & Secondary School in Tulkarm",
        "role": "متدرب إرشاد تربوي وبرامج طلابية",
        "roleEn": "Educational Counseling & Student Programs Intern",
        "city": "الخليل، فلسطين",
        "cityEn": "Hebron, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام إجراء المقابلات الإرشادية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف نماذج المقابلة والإحالة في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core counseling interviewing workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Interview & Referral Protocols to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تصميم وتنفيذ برنامج إرشاد جمعي لتعزيز الدافعية والانضباط الإيجابي لدى الطلبة",
        "nameEn": "Group Counseling Program for Student Motivation & Positive Behavior",
        "role": "مرشد تربوي مؤهل لتنفيذ البرامج المدرسية",
        "roleEn": "Qualified Educational Counselor — School Programs",
        "tech": "Group Counseling, Referral Protocols, Educational Scales",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تصميم وتنفيذ برنامج إرشاد جمعي لتعزيز الدافعية والانضباط الإيجابي لدى الطلبة) باستخدام Group Counseling, Referral Protocols, Educational Scales.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Group Counseling Program for Student Motivation & Positive Behavior) leveraging Group Counseling, Referral Protocols, Educational Scales.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "إجراء المقابلات الإرشادية، آليات الإحالة والمتابعة، تصميم وتنفيذ البرامج الإرشادية المدرسية، استخدام المقاييس التربوية الأساسية، السرية المهنية",
      "tools": "نماذج المقابلة والإحالة، المقاييس النفسية التربوية الأساسية، Microsoft Office",
      "soft": "الإصغاء الفعال، بناء علاقة ثقة آمنة، الاتزان الانفعالي، التعاون مع الإدارة المدرسية والأسر",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Counseling Interviewing, Referral & Follow-Up Mechanisms, School Counseling Programs, Basic Educational Scales, Professional Confidentiality",
      "tools": "Interview & Referral Protocols, Basic Educational-Psychological Scales, MS Office",
      "soft": "Active Listening, Safe Trust Building, Emotional Composure, School-Family Coordination",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة مهارات المقابلة الإرشادية والتدخل المدرسي",
        "nameEn": "Counseling Interview Skills & School Intervention Course",
        "issuer": "مركز التأهيل الإرشادي والتربوي",
        "issuerEn": "Counseling & Educational Training Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال دبلوم التأهيل التربوي في مجال الإرشاد التربوي والنفسي.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Educational Qualification Diploma in Educational & Psychological Counseling.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "dq_childcare_educators": {
    "id": "dq_childcare_educators",
    "programId": "DQ4",
    "groupKey": "qual_diplomas",
    "level": "qualification-diploma",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "DQ4",
      "program_name_ar": "دبلوم تأهيل مربيات الأطفال",
      "level": "qualification-diploma",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "كلية العلوم التربوية",
    "collegeEn": "Faculty of Educational Sciences",
    "majorAr": "دبلوم تأهيل مربيات الأطفال",
    "majorEn": "Childcare Educators Qualification Diploma",
    "nameAr": "جنى يوسف جرار",
    "nameEn": "Jana Yousef Jarrar",
    "titleAr": "مربية أطفال مؤهلة للتعلم باللعب وتخطيط أنشطة رياض الأطفال",
    "titleEn": "Qualified Early Childhood Educator — Play-Based Learning & Kindergarten Activities",
    "email": "dq-childcare-educators@example.com",
    "phone": "0592781134",
    "cityAr": "نابلس",
    "cityEn": "Nablus",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/dq-childcare-educators-qou",
    "github": "",
    "website": "",
    "summaryAr": "خريجة في تخصص دبلوم تأهيل مربيات الأطفال من جامعة القدس المفتوحة، بأساس أكاديمي وتطبيقي متين في التعلم باللعب والتعلم النشط و تخطيط الأنشطة اليومية والأسبوعية لرياض الأطفال. أنجزت مشروعاً تطبيقياً متخصصاً وأتقن العمل على خطط الأنشطة الأسبوعية لتحقيق نتائج مهنية عملية وقابلة للقياس.",
    "summaryEn": "Graduate in Childcare Educators Qualification Diploma from Al-Quds Open University with strong academic and hands-on competence in Play-Based & Active Learning and Daily & Weekly Kindergarten Activity Planning. Completed an applied capstone project and applies Weekly Activity Plans to deliver reliable, measurable outcomes.",
    "education": [
      {
        "school": "جامعة القدس المفتوحة — كلية العلوم التربوية",
        "schoolEn": "Al-Quds Open University — Faculty of Educational Sciences",
        "degree": "دبلوم تأهيل تربوي",
        "degreeEn": "Educational Qualification Diploma",
        "major": "تأهيل مربيات الأطفال",
        "majorEn": "Childcare Educators Qualification Diploma",
        "year": "2024 – 2025",
        "gpa": "88.0% (ممتاز)",
        "gpaEn": "88.0% (Excellent)",
        "courses": "تأهيل مربيات الأطفال، التعلم باللعب، تخطيط أنشطة رياض الأطفال، صحة وسلامة الطفل، التواصل مع الأسرة",
        "coursesEn": "Childcare Educator Training, Play-Based Learning, Kindergarten Activity Planning, Child Health & Safety, Family Communication"
      }
    ],
    "experience": [
      {
        "company": "روضة أطفال في بيت لحم",
        "companyEn": "Kindergarten in Bethlehem",
        "role": "متدربة مربية رياض أطفال",
        "roleEn": "Kindergarten Educator Intern",
        "city": "نابلس، فلسطين",
        "cityEn": "Nablus, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام التعلم باللعب والتعلم النشط وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف خطط الأنشطة الأسبوعية في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core play-based & active learning workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Weekly Activity Plans to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد خطة أسبوع نشاط متكاملة بالتعلم باللعب والقصص التفاعلية لروضة أطفال",
        "nameEn": "Full Weekly Play-Based & Interactive Storytelling Activity Plan for Kindergarten",
        "role": "مربية أطفال مؤهلة للتعلم باللعب",
        "roleEn": "Qualified Early Childhood Educator — Play-Based Learning",
        "tech": "Play-Based Learning, Weekly Planning, Child Safety",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد خطة أسبوع نشاط متكاملة بالتعلم باللعب والقصص التفاعلية لروضة أطفال) باستخدام Play-Based Learning, Weekly Planning, Child Safety.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Full Weekly Play-Based & Interactive Storytelling Activity Plan for Kindergarten) leveraging Play-Based Learning, Weekly Planning, Child Safety.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "التعلم باللعب والتعلم النشط، تخطيط الأنشطة اليومية والأسبوعية لرياض الأطفال، التواصل التربوي مع الأهل، رعاية سلامة الأطفال وتنظيم البيئة الصفية",
      "tools": "خطط الأنشطة الأسبوعية، الوسائل التعليمية اليدوية والحسية، سجلات متابعة الأطفال",
      "soft": "الحنان والصبر، الإبداع في القصص والألعاب، التنظيم اليومي، التعاون مع أولياء الأمور",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Play-Based & Active Learning, Daily & Weekly Kindergarten Activity Planning, Parent Communication, Child Safety & Classroom Setup",
      "tools": "Weekly Activity Plans, Handmade & Sensory Teaching Aids, Child Progress Logs",
      "soft": "Warmth & Patience, Storytelling & Play Creativity, Daily Organization, Parent Partnership",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "دورة الإسعافات الأولية للأطفال وتصميم أركان التعلم في الروضة",
        "nameEn": "Child First Aid & Kindergarten Learning Corners Course",
        "issuer": "مركز تأهيل مربيات الطفولة المبكرة",
        "issuerEn": "Early Childhood Educators Training Center",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال دبلوم تأهيل مربيات الأطفال.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Childcare Educators Qualification Diploma.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "dp_insurance_risk": {
    "id": "dp_insurance_risk",
    "programId": "DP1",
    "groupKey": "prof_diplomas",
    "level": "professional-diploma",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "DP1",
      "program_name_ar": "الدبلوم المهني في التأمين وإدارة المخاطر",
      "level": "professional-diploma",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "collegeEn": "Continuing Education Center — Al-Quds Open University",
    "majorAr": "الدبلوم المهني في التأمين وإدارة المخاطر",
    "majorEn": "Professional Diploma in Insurance & Risk Management",
    "nameAr": "وائل كمال صلاح",
    "nameEn": "Wael Kamal Salah",
    "titleAr": "فني تأمين وإدارة مخاطر ومعالجة مطالبات",
    "titleEn": "Insurance, Risk Assessment & Claims Technician",
    "email": "dp-insurance-risk@example.com",
    "phone": "0592789053",
    "cityAr": "بيت لحم",
    "cityEn": "Bethlehem",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/dp-insurance-risk-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصل على الدبلوم المهني في التأمين وإدارة المخاطر من مركز التعليم المستمر في جامعة القدس المفتوحة، مع تدريب عملي مباشر في تقييم المخاطر الأساسية و متابعة ومعالجة المطالبات. أتمتّع بكفاءة تطبيقية في استخدام أنظمة وثائق التأمين وتنفيذ المهام اليومية بدقة والتزام مهني لخدمة فرق العمل والمؤسسات المحلية.",
    "summaryEn": "Holder of a Professional Diploma in Insurance & Risk Management from the Continuing Education Center at Al-Quds Open University, with practical training in Basic Risk Assessment and Claims Processing & Follow-Up. Skilled in applying Insurance Policy Systems to deliver accurate, organized day-to-day operational support for local institutions.",
    "education": [
      {
        "school": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "schoolEn": "Continuing Education Center — Al-Quds Open University",
        "degree": "دبلوم مهني",
        "degreeEn": "Professional Diploma",
        "major": "التأمين وإدارة المخاطر",
        "majorEn": "Insurance & Risk Management",
        "year": "2025 – 2026",
        "gpa": "جيد جداً",
        "gpaEn": "Very Good",
        "courses": "مبادئ التأمين، تقييم وإدارة المخاطر، معالجة المطالبات، أساسيات الاكتتاب، خدمة عملاء التأمين",
        "coursesEn": "Insurance Fundamentals, Risk Evaluation, Claims Processing, Underwriting Basics, Client Service"
      }
    ],
    "experience": [
      {
        "company": "مكتب خدمات تأمين محلي في رام الله",
        "companyEn": "Local Insurance Services Office in Ramallah",
        "role": "متدرب وثائق ومطالبات تأمين",
        "roleEn": "Insurance Policies & Claims Trainee",
        "city": "بيت لحم، فلسطين",
        "cityEn": "Bethlehem, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام تقييم المخاطر الأساسية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أنظمة وثائق التأمين في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core basic risk assessment workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Insurance Policy Systems to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد تقرير تقييم مخاطر وخطة تغطية تأمينية لمحل تجاري محلي",
        "nameEn": "Risk Assessment Report & Insurance Coverage Plan for a Local Retail Shop",
        "role": "فني تأمين",
        "roleEn": "Insurance, Risk Assessment",
        "tech": "Risk Assessment, Claims Forms, Excel",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد تقرير تقييم مخاطر وخطة تغطية تأمينية لمحل تجاري محلي) باستخدام Risk Assessment, Claims Forms, Excel.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Risk Assessment Report & Insurance Coverage Plan for a Local Retail Shop) leveraging Risk Assessment, Claims Forms, Excel.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تقييم المخاطر الأساسية، متابعة ومعالجة المطالبات، أساسيات الاكتتاب وتنظيم الوثائق، خدمة العملاء في قطاع التأمين",
      "tools": "أنظمة وثائق التأمين، Microsoft Excel، نماذج تقييم المخاطر",
      "soft": "الدقة في مراجعة الوثائق، اللباقة مع العملاء، الأمانة المهنية، التنظيم",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Basic Risk Assessment, Claims Processing & Follow-Up, Basic Underwriting & Policy Documentation, Insurance Customer Service",
      "tools": "Insurance Policy Systems, Microsoft Excel, Risk Assessment Checklists",
      "soft": "Document Review Accuracy, Client Courtesy, Professional Integrity, Organization",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة مهارات خدمة العملاء وتنظيم وثائق التأمين",
        "nameEn": "Customer Service & Insurance Policy Handling Certificate",
        "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "issuerEn": "Continuing Education Center — Al-Quds Open University",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الدبلوم المهني في التأمين وإدارة المخاطر.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Professional Diploma in Insurance & Risk Management.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "dp_ohs": {
    "id": "dp_ohs",
    "programId": "DP2",
    "groupKey": "prof_diplomas",
    "level": "professional-diploma",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "DP2",
      "program_name_ar": "الدبلوم المهني في الصحة والسلامة المهنية",
      "level": "professional-diploma",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "collegeEn": "Continuing Education Center — Al-Quds Open University",
    "majorAr": "الدبلوم المهني في الصحة والسلامة المهنية",
    "majorEn": "Professional Diploma in Occupational Health & Safety",
    "nameAr": "يزن مازن بركات",
    "nameEn": "Yazan Mazen Barakat",
    "titleAr": "فني صحة وسلامة مهنية وتفتيش مواقع عمل",
    "titleEn": "Occupational Health & Safety (OHS) Inspector & Technician",
    "email": "dp-ohs@example.com",
    "phone": "0592796972",
    "cityAr": "جنين",
    "cityEn": "Jenin",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/dp-ohs-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصل على الدبلوم المهني في الصحة والسلامة المهنية من مركز التعليم المستمر في جامعة القدس المفتوحة، مع تدريب عملي مباشر في التفتيش الميداني للسلامة المهنية و تحليل مخاطر مواقع العمل. أتمتّع بكفاءة تطبيقية في استخدام قوائم التفتيش المهنية وتنفيذ المهام اليومية بدقة والتزام مهني لخدمة فرق العمل والمؤسسات المحلية.",
    "summaryEn": "Holder of a Professional Diploma in Occupational Health & Safety from the Continuing Education Center at Al-Quds Open University, with practical training in Site Safety Inspection and Workplace Hazard & Risk Analysis. Skilled in applying Safety Inspection Checklists to deliver accurate, organized day-to-day operational support for local institutions.",
    "education": [
      {
        "school": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "schoolEn": "Continuing Education Center — Al-Quds Open University",
        "degree": "دبلوم مهني",
        "degreeEn": "Professional Diploma",
        "major": "الصحة والسلامة المهنية",
        "majorEn": "Occupational Health & Safety",
        "year": "2025 – 2026",
        "gpa": "جيد جداً",
        "gpaEn": "Very Good",
        "courses": "أساسيات الصحة والسلامة المهنية، تقييم مخاطر بيئة العمل، خطط الإخلاء والطوارئ، السلامة الكهربائية والإنشائية",
        "coursesEn": "OHS Fundamentals, Workplace Risk Assessment, Evacuation & Emergency Plans, Electrical & Site Safety"
      }
    ],
    "experience": [
      {
        "company": "مشغل وورشة صناعية في الخليل",
        "companyEn": "Industrial Workshop & Facility in Hebron",
        "role": "متدرب فحص سلامة مهنية ووقاية",
        "roleEn": "Occupational Safety Inspection Trainee",
        "city": "جنين، فلسطين",
        "cityEn": "Jenin, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام التفتيش الميداني للسلامة المهنية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف قوائم التفتيش المهنية في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core site safety inspection workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Safety Inspection Checklists to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد خطة سلامة مهنية وإخلاء طوارئ وسجل تفتيش دوري لورشة عمل",
        "nameEn": "Workplace Safety, Emergency Evacuation Plan & Periodic Inspection Log",
        "role": "فني صحة",
        "roleEn": "Occupational Health",
        "tech": "JSA Risk Analysis, Evacuation Plans, Safety Checklists",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد خطة سلامة مهنية وإخلاء طوارئ وسجل تفتيش دوري لورشة عمل) باستخدام JSA Risk Analysis, Evacuation Plans, Safety Checklists.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Workplace Safety, Emergency Evacuation Plan & Periodic Inspection Log) leveraging JSA Risk Analysis, Evacuation Plans, Safety Checklists.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "التفتيش الميداني للسلامة المهنية، تحليل مخاطر مواقع العمل، إعداد خطط الطوارئ والإخلاء، توثيق سجلات الحوادث والوقاية، التوعية بمعدات الوقاية الشخصية",
      "tools": "قوائم التفتيش المهنية، نماذج تحليل المخاطر (JSA)، Microsoft Excel، أدوات الإطفاء والإسعاف",
      "soft": "اليقظة الميدانية، الحزم الإيجابي في تطبيق السلامة، كتابة تقارير التفتيش، سرعة التصرف",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Site Safety Inspection, Workplace Hazard & Risk Analysis, Emergency & Evacuation Planning, Incident Log Management, PPE Awareness",
      "tools": "Safety Inspection Checklists, Job Safety Analysis (JSA) Forms, MS Excel, Emergency Equipment",
      "soft": "Field Vigilance, Positive Safety Enforcement, Inspection Reporting, Quick Response",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة الإسعاف الأولي ومكافحة الحرائق والسلامة المهنية",
        "nameEn": "First Aid, Fire Safety & OHS Certificate",
        "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "issuerEn": "Continuing Education Center — Al-Quds Open University",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الدبلوم المهني في الصحة والسلامة المهنية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Professional Diploma in Occupational Health & Safety.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "dp_elearning_design": {
    "id": "dp_elearning_design",
    "programId": "DP3",
    "groupKey": "prof_diplomas",
    "level": "professional-diploma",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "DP3",
      "program_name_ar": "الدبلوم المهني في التعلم الإلكتروني وتصميم التعليم",
      "level": "professional-diploma",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "collegeEn": "Continuing Education Center — Al-Quds Open University",
    "majorAr": "الدبلوم المهني في التعلم الإلكتروني وتصميم التعليم",
    "majorEn": "Professional Diploma in E-Learning & Instructional Design",
    "nameAr": "قيس فؤاد الشريف",
    "nameEn": "Qais Fuad Al-Sharif",
    "titleAr": "فني تصميم محتوى تعليمي إلكتروني وإدارة Moodle",
    "titleEn": "E-Learning Content Designer & Moodle Technician",
    "email": "dp-elearning-design@example.com",
    "phone": "0592804891",
    "cityAr": "طولكرم",
    "cityEn": "Tulkarm",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/dp-elearning-design-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصل على الدبلوم المهني في التعلم الإلكتروني وتصميم التعليم من مركز التعليم المستمر في جامعة القدس المفتوحة، مع تدريب عملي مباشر في إدارة مقررات Moodle و تصميم المحتوى التعليمي الرقمي. أتمتّع بكفاءة تطبيقية في استخدام Moodle وتنفيذ المهام اليومية بدقة والتزام مهني لخدمة فرق العمل والمؤسسات المحلية.",
    "summaryEn": "Holder of a Professional Diploma in E-Learning & Instructional Design from the Continuing Education Center at Al-Quds Open University, with practical training in Moodle Course Administration and Digital Learning Content Design. Skilled in applying Moodle to deliver accurate, organized day-to-day operational support for local institutions.",
    "education": [
      {
        "school": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "schoolEn": "Continuing Education Center — Al-Quds Open University",
        "degree": "دبلوم مهني",
        "degreeEn": "Professional Diploma",
        "major": "التعلم الإلكتروني وتصميم التعليم",
        "majorEn": "E-Learning & Instructional Design",
        "year": "2025 – 2026",
        "gpa": "جيد جداً",
        "gpaEn": "Very Good",
        "courses": "أساسيات التصميم التعليمي، إدارة منصة Moodle، إنتاج الفيديو التعليمي، بناء الاختبارات الرقمية",
        "coursesEn": "Instructional Design Basics, Moodle Administration, Educational Video Production, Digital Testing"
      }
    ],
    "experience": [
      {
        "company": "مركز تدريب وتعلم رقمي في نابلس",
        "companyEn": "Digital Training Center in Nablus",
        "role": "متدرب إنتاج محتوى تعلم إلكتروني",
        "roleEn": "E-Learning Content Production Trainee",
        "city": "طولكرم، فلسطين",
        "cityEn": "Tulkarm, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام إدارة مقررات Moodle وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف Moodle في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core moodle course administration workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Moodle to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تصميم وبناء وحدة تعلم إلكتروني قصيرة تضم فيديوهات تعليمية واختبارات تفاعلية",
        "nameEn": "Short E-Learning Module with Instructional Videos & Interactive Quizzes",
        "role": "فني تصميم محتوى تعليمي إلكتروني",
        "roleEn": "E-Learning Content Designer",
        "tech": "Moodle, H5P, OBS, Canva",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تصميم وبناء وحدة تعلم إلكتروني قصيرة تضم فيديوهات تعليمية واختبارات تفاعلية) باستخدام Moodle, H5P, OBS, Canva.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Short E-Learning Module with Instructional Videos & Interactive Quizzes) leveraging Moodle, H5P, OBS, Canva.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "إدارة مقررات Moodle، تصميم المحتوى التعليمي الرقمي، إنتاج وتعديل الفيديو التعليمي، بناء الاختبارات الإلكترونية التفاعلية",
      "tools": "Moodle، Canva، CapCut / OBS لتسجيل الدروس، H5P، Google Forms",
      "soft": "التنظيم البصري، الدقة التقنية، دعم المتعلمين والمدربين، سرعة التنفيذ",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Moodle Course Administration, Digital Learning Content Design, Educational Video Production, Interactive Online Assessments",
      "tools": "Moodle, Canva, CapCut / OBS Studio, H5P, Google Forms",
      "soft": "Visual Organization, Technical Accuracy, Learner & Trainer Support, Fast Execution",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة تطبيقية في إنتاج الوسائط التعليمية الرقمية",
        "nameEn": "Applied Digital Educational Media Certificate",
        "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "issuerEn": "Continuing Education Center — Al-Quds Open University",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الدبلوم المهني في التعلم الإلكتروني وتصميم التعليم.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Professional Diploma in E-Learning & Instructional Design.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "dp_secretarial": {
    "id": "dp_secretarial",
    "programId": "DP4",
    "groupKey": "prof_diplomas",
    "level": "professional-diploma",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "DP4",
      "program_name_ar": "الدبلوم المهني في السكرتاريا الحديثة وإدارة المكاتب",
      "level": "professional-diploma",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "collegeEn": "Continuing Education Center — Al-Quds Open University",
    "majorAr": "الدبلوم المهني في السكرتاريا الحديثة وإدارة المكاتب",
    "majorEn": "Professional Diploma in Modern Secretarial & Office Management",
    "nameAr": "سارة محمود عودة",
    "nameEn": "Sara Mahmoud Odeh",
    "titleAr": "سكرتيرة تنفيذية ومنسقة إدارة مكاتب وأرشفة",
    "titleEn": "Executive Secretary & Office Administration Coordinator",
    "email": "dp-secretarial@example.com",
    "phone": "0592812810",
    "cityAr": "قلقيلية",
    "cityEn": "Qalqilya",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/dp-secretarial-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصلة على الدبلوم المهني في السكرتاريا الحديثة وإدارة المكاتب من مركز التعليم المستمر في جامعة القدس المفتوحة، مع تدريب عملي مباشر في إتقان برامج Microsoft Office و تنظيم المواعيد والاجتماعات. أتمتّع بكفاءة تطبيقية في استخدام Microsoft Word وتنفيذ المهام اليومية بدقة والتزام مهني لخدمة فرق العمل والمؤسسات المحلية.",
    "summaryEn": "Holder of a Professional Diploma in Modern Secretarial & Office Management from the Continuing Education Center at Al-Quds Open University, with practical training in Microsoft Office Proficiency and Scheduling & Meeting Coordination. Skilled in applying Microsoft Word to deliver accurate, organized day-to-day operational support for local institutions.",
    "education": [
      {
        "school": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "schoolEn": "Continuing Education Center — Al-Quds Open University",
        "degree": "دبلوم مهني",
        "degreeEn": "Professional Diploma",
        "major": "السكرتاريا الحديثة وإدارة المكاتب",
        "majorEn": "Modern Secretarial & Office Management",
        "year": "2025 – 2026",
        "gpa": "جيد جداً",
        "gpaEn": "Very Good",
        "courses": "إدارة المكاتب الحديثة، المراسلات الإدارية، الأرشفة والتوثيق، تطبيقات الحاسوب المكتبية، تنظيم الاجتماعات",
        "coursesEn": "Modern Office Management, Business Correspondence, Archiving, Office Computing, Meeting Coordination"
      }
    ],
    "experience": [
      {
        "company": "مكتب إداري وخدمات مؤسسية في رام الله",
        "companyEn": "Corporate Administrative Office in Ramallah",
        "role": "متدربة سكرتاريا وإدارة مكتب",
        "roleEn": "Secretarial & Office Administration Trainee",
        "city": "قلقيلية، فلسطين",
        "cityEn": "Qalqilya, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام إتقان برامج Microsoft Office وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف Microsoft Word في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core microsoft office proficiency workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Microsoft Word to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تنظيم نظام أرشفة إلكتروني وورقي ونماذج مراسلات رسمية لمكتب خدمات محلي",
        "nameEn": "Digital & Physical Filing System and Formal Correspondence Templates",
        "role": "سكرتيرة تنفيذية",
        "roleEn": "Executive Secretary",
        "tech": "MS Office, Outlook, Digital Archiving, Minutes",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تنظيم نظام أرشفة إلكتروني وورقي ونماذج مراسلات رسمية لمكتب خدمات محلي) باستخدام MS Office, Outlook, Digital Archiving, Minutes.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Digital & Physical Filing System and Formal Correspondence Templates) leveraging MS Office, Outlook, Digital Archiving, Minutes.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "إتقان برامج Microsoft Office، تنظيم المواعيد والاجتماعات، الأرشفة الورقية والإلكترونية، صياغة المراسلات الرسمية والمحاضر، استقبال المراجعين والاتصالات",
      "tools": "Microsoft Word، Excel، PowerPoint، Outlook، أنظمة الأرشفة المكتبية",
      "soft": "اللباقة وحسن الاستقبال، السرية المكتبية، الترتيب وتعدد المهام، الالتزام بالمواعيد",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Microsoft Office Proficiency, Scheduling & Meeting Coordination, Physical & Digital Archiving, Formal Correspondence & Minutes, Front-Desk Reception",
      "tools": "Microsoft Word, Excel, PowerPoint, Outlook, Office Filing Systems",
      "soft": "Professional Reception, Office Confidentiality, Multitasking & Order, Punctuality",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة المهارات المكتبية المتقدمة وإدارة المراسلات",
        "nameEn": "Advanced Office Skills & Correspondence Certificate",
        "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "issuerEn": "Continuing Education Center — Al-Quds Open University",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الدبلوم المهني في السكرتاريا الحديثة وإدارة المكاتب.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Professional Diploma in Modern Secretarial & Office Management.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "dp_hospitality": {
    "id": "dp_hospitality",
    "programId": "DP5",
    "groupKey": "prof_diplomas",
    "level": "professional-diploma",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "DP5",
      "program_name_ar": "الدبلوم المهني في الفندقة",
      "level": "professional-diploma",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "collegeEn": "Continuing Education Center — Al-Quds Open University",
    "majorAr": "الدبلوم المهني في الفندقة",
    "majorEn": "Professional Diploma in Hospitality & Hotel Operations",
    "nameAr": "محمود حسن الخطيب",
    "nameEn": "Mahmoud Hasan Al-Khatib",
    "titleAr": "موظف استقبال وحجوزات وخدمات ضيافة فندقية",
    "titleEn": "Hotel Front-Desk, Reservations & Guest Services Officer",
    "email": "dp-hospitality@example.com",
    "phone": "0592820729",
    "cityAr": "أريحا",
    "cityEn": "Jericho",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/dp-hospitality-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصل على الدبلوم المهني في الفندقة من مركز التعليم المستمر في جامعة القدس المفتوحة، مع تدريب عملي مباشر في عمليات الاستقبال الفندقي (Check-in/Check-out) و إدارة الحجوزات. أتمتّع بكفاءة تطبيقية في استخدام أنظمة إدارة الفنادق (PMS) وتنفيذ المهام اليومية بدقة والتزام مهني لخدمة فرق العمل والمؤسسات المحلية.",
    "summaryEn": "Holder of a Professional Diploma in Hospitality & Hotel Operations from the Continuing Education Center at Al-Quds Open University, with practical training in Hotel Front-Desk Operations (Check-in/Check-out) and Reservations Handling. Skilled in applying Hotel Property Management Systems (PMS) to deliver accurate, organized day-to-day operational support for local institutions.",
    "education": [
      {
        "school": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "schoolEn": "Continuing Education Center — Al-Quds Open University",
        "degree": "دبلوم مهني",
        "degreeEn": "Professional Diploma",
        "major": "الفندقة",
        "majorEn": "Hospitality & Hotel Operations",
        "year": "2025 – 2026",
        "gpa": "جيد جداً",
        "gpaEn": "Very Good",
        "courses": "عمليات الاستقبال الفندقي، إدارة الحجوزات، خدمة النزلاء، إدارة الإشراف الداخلي، آداب الضيافة والاتصال",
        "coursesEn": "Front-Office Operations, Reservations, Guest Relations, Housekeeping Supervision, Hospitality Etiquette"
      }
    ],
    "experience": [
      {
        "company": "فندق ودار ضيافة محلية في بيت لحم",
        "companyEn": "Local Boutique Hotel & Guesthouse in Bethlehem",
        "role": "متدرب استقبال وحجوزات وخدمة نزلاء",
        "roleEn": "Front-Desk & Guest Services Trainee",
        "city": "أريحا، فلسطين",
        "cityEn": "Jericho, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام عمليات الاستقبال الفندقي (Check-in/Check-out) وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أنظمة إدارة الفنادق (PMS) في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core hotel front-desk operations (check-in/check-out) workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Hotel Property Management Systems (PMS) to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد دليل إجراءات استقبال وخدمة نزلاء وجدولة حجوزات لفندق محلي",
        "nameEn": "Front-Desk Guest Service SOP & Reservations Workflow for a Local Hotel",
        "role": "موظف استقبال",
        "roleEn": "Hotel Front-Desk, Reservations",
        "tech": "Hotel PMS, Guest Relations, Reservations, Floor Ops",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد دليل إجراءات استقبال وخدمة نزلاء وجدولة حجوزات لفندق محلي) باستخدام Hotel PMS, Guest Relations, Reservations, Floor Ops.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Front-Desk Guest Service SOP & Reservations Workflow for a Local Hotel) leveraging Hotel PMS, Guest Relations, Reservations, Floor Ops.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "عمليات الاستقبال الفندقي (Check-in/Check-out)، إدارة الحجوزات، خدمة النزلاء والضيافة، تنظيم وإدارة الطوابق والغرف، معايير الجودة الفندقية",
      "tools": "أنظمة إدارة الفنادق (PMS)، Microsoft Office، أدوات متابعة الحجوزات",
      "soft": "الابتسامة واللباقة العالية، حل شكاوى النزلاء بهدوء، الانضباط في المظهر والمواعيد، العمل ضمن فريق",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Hotel Front-Desk Operations (Check-in/Check-out), Reservations Handling, Guest Hospitality Services, Housekeeping & Floor Coordination, Hospitality Standards",
      "tools": "Hotel Property Management Systems (PMS), MS Office, Booking Coordination Tools",
      "soft": "Warm Hospitality, Calm Guest Issue Resolution, Professional Presentation, Teamwork",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة إتيكيت الضيافة وخدمة النزلاء الفندقية",
        "nameEn": "Hospitality Etiquette & Guest Service Certificate",
        "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "issuerEn": "Continuing Education Center — Al-Quds Open University",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الدبلوم المهني في الفندقة.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Professional Diploma in Hospitality & Hotel Operations.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "dp_admin_skills": {
    "id": "dp_admin_skills",
    "programId": "DP6",
    "groupKey": "prof_diplomas",
    "level": "professional-diploma",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "DP6",
      "program_name_ar": "الدبلوم المهني في المهارات الإدارية",
      "level": "professional-diploma",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "collegeEn": "Continuing Education Center — Al-Quds Open University",
    "majorAr": "الدبلوم المهني في المهارات الإدارية",
    "majorEn": "Professional Diploma in Administrative Skills",
    "nameAr": "خالد ناصر النجار",
    "nameEn": "Khaled Nasser Al-Najjar",
    "titleAr": "منسق إداري ومساعد تخطيط وتنظيم عمل الأقسام",
    "titleEn": "Administrative Coordinator & Department Operations Assistant",
    "email": "dp-admin-skills@example.com",
    "phone": "0592828648",
    "cityAr": "سلفيت",
    "cityEn": "Salfit",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/dp-admin-skills-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصل على الدبلوم المهني في المهارات الإدارية من مركز التعليم المستمر في جامعة القدس المفتوحة، مع تدريب عملي مباشر في التخطيط التشغيلي و تنسيق وقيادة فرق العمل الصغيرة. أتمتّع بكفاءة تطبيقية في استخدام Microsoft Office (Word وتنفيذ المهام اليومية بدقة والتزام مهني لخدمة فرق العمل والمؤسسات المحلية.",
    "summaryEn": "Holder of a Professional Diploma in Administrative Skills from the Continuing Education Center at Al-Quds Open University, with practical training in Operational Planning and Small-Team Coordination. Skilled in applying Microsoft Office (Word to deliver accurate, organized day-to-day operational support for local institutions.",
    "education": [
      {
        "school": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "schoolEn": "Continuing Education Center — Al-Quds Open University",
        "degree": "دبلوم مهني",
        "degreeEn": "Professional Diploma",
        "major": "المهارات الإدارية",
        "majorEn": "Administrative Skills",
        "year": "2025 – 2026",
        "gpa": "جيد جداً",
        "gpaEn": "Very Good",
        "courses": "مهارات التخطيط والتنظيم، قيادة فرق العمل، إدارة الاجتماعات، إدارة الوقت، مهارات الاتصال الإداري",
        "coursesEn": "Planning & Organization, Team Leadership, Meeting Management, Time Management, Business Communication"
      }
    ],
    "experience": [
      {
        "company": "شركة خدمات تجارية في جنين",
        "companyEn": "Commercial Services Company in Jenin",
        "role": "متدرب تنسيق إداري ومتابعة عمليات",
        "roleEn": "Administrative Operations Trainee",
        "city": "سلفيت، فلسطين",
        "cityEn": "Salfit, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام التخطيط التشغيلي وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف Microsoft Office (Word في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core operational planning workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Microsoft Office (Word to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد خطة تحسين إجراءات العمل اليومي وتوزيع المهام لقسم خدمات إدارية",
        "nameEn": "Departmental Workflow Improvement & Task Scheduling Plan",
        "role": "منسق إداري",
        "roleEn": "Administrative Coordinator",
        "tech": "Operational Planning, MS Excel, Task Tracking",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد خطة تحسين إجراءات العمل اليومي وتوزيع المهام لقسم خدمات إدارية) باستخدام Operational Planning, MS Excel, Task Tracking.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Departmental Workflow Improvement & Task Scheduling Plan) leveraging Operational Planning, MS Excel, Task Tracking.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "التخطيط التشغيلي، تنسيق وقيادة فرق العمل الصغيرة، تنظيم الاجتماعات ومتابعة قراراتها، إدارة الوقت والأولويات، إعداد التقارير الإدارية اليومية",
      "tools": "Microsoft Office (Word، Excel، PowerPoint)، أدوات تنظيم المهام والجدولة",
      "soft": "التنظيم والانضباط، التواصل الإداري الواضح، حل المشكلات اليومية، المبادرة",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Operational Planning, Small-Team Coordination, Meeting Organization & Action Tracking, Time & Priority Management, Daily Administrative Reporting",
      "tools": "Microsoft Office (Word, Excel, PowerPoint), Task & Schedule Management Tools",
      "soft": "Organization & Discipline, Clear Admin Communication, Day-to-Day Problem Solving, Initiative",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة المهارات الإدارية والاتصال المؤسسي",
        "nameEn": "Administrative & Institutional Communication Certificate",
        "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "issuerEn": "Continuing Education Center — Al-Quds Open University",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الدبلوم المهني في المهارات الإدارية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Professional Diploma in Administrative Skills.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "dp_hebrew": {
    "id": "dp_hebrew",
    "programId": "DP7",
    "groupKey": "prof_diplomas",
    "level": "professional-diploma",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "DP7",
      "program_name_ar": "الدبلوم المهني في اللغة العبرية",
      "level": "professional-diploma",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "collegeEn": "Continuing Education Center — Al-Quds Open University",
    "majorAr": "الدبلوم المهني في اللغة العبرية",
    "majorEn": "Professional Diploma in Hebrew Language",
    "nameAr": "عمر وليد العملة",
    "nameEn": "Omar Walid Al-Amleh",
    "titleAr": "منسق تواصل ومراسلات وترجمة عملية باللغة العبرية",
    "titleEn": "Practical Hebrew Communication, Correspondence & Translation Coordinator",
    "email": "dp-hebrew@example.com",
    "phone": "0592836567",
    "cityAr": "طوباس",
    "cityEn": "Tubas",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/dp-hebrew-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصل على الدبلوم المهني في اللغة العبرية من مركز التعليم المستمر في جامعة القدس المفتوحة، مع تدريب عملي مباشر في قراءة وكتابة اللغة العبرية و الترجمة العملية البسيطة بين العبرية والعربية. أتمتّع بكفاءة تطبيقية في استخدام القواميس العبرية العملية وتنفيذ المهام اليومية بدقة والتزام مهني لخدمة فرق العمل والمؤسسات المحلية.",
    "summaryEn": "Holder of a Professional Diploma in Hebrew Language from the Continuing Education Center at Al-Quds Open University, with practical training in Hebrew Reading & Writing and Practical Arabic–Hebrew Translation. Skilled in applying Practical Hebrew Dictionaries to deliver accurate, organized day-to-day operational support for local institutions.",
    "education": [
      {
        "school": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "schoolEn": "Continuing Education Center — Al-Quds Open University",
        "degree": "دبلوم مهني",
        "degreeEn": "Professional Diploma",
        "major": "اللغة العبرية",
        "majorEn": "Hebrew Language",
        "year": "2025 – 2026",
        "gpa": "جيد جداً",
        "gpaEn": "Very Good",
        "courses": "أساسيات قواعد اللغة العبرية، المحادثة المهنية، القراءة والكتابة العملية، المراسلات التجارية باللغة العبرية",
        "coursesEn": "Hebrew Grammar Basics, Workplace Conversation, Practical Reading & Writing, Business Hebrew Correspondence"
      }
    ],
    "experience": [
      {
        "company": "مؤسسة تجارية وخدماتية في طولكرم",
        "companyEn": "Commercial & Services Establishment in Tulkarm",
        "role": "متدرب تواصل ومراسلات باللغة العبرية",
        "roleEn": "Hebrew Workplace Communication Trainee",
        "city": "طوباس، فلسطين",
        "cityEn": "Tubas, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام قراءة وكتابة اللغة العبرية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف القواميس العبرية العملية في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core hebrew reading & writing workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Practical Hebrew Dictionaries to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد قاموس مصطلحات عمل ومجموعة نماذج مراسلات تجارية عربي–عبري",
        "nameEn": "Workplace Terminology Glossary & Bilingual Arabic–Hebrew Business Templates",
        "role": "منسق تواصل",
        "roleEn": "Practical Hebrew Communication, Correspondence",
        "tech": "Hebrew Correspondence, Practical Translation, MS Word",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد قاموس مصطلحات عمل ومجموعة نماذج مراسلات تجارية عربي–عبري) باستخدام Hebrew Correspondence, Practical Translation, MS Word.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Workplace Terminology Glossary & Bilingual Arabic–Hebrew Business Templates) leveraging Hebrew Correspondence, Practical Translation, MS Word.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "قراءة وكتابة اللغة العبرية، الترجمة العملية البسيطة بين العبرية والعربية، صياغة المراسلات التجارية والمهنية الأساسية، التواصل الشفوي في بيئة العمل",
      "tools": "القواميس العبرية العملية، Microsoft Word، أدوات تنسيق المراسلات ثنائية اللغة",
      "soft": "اللباقة التواصلية، الدقة في المصطلحات العملية، سرعة الاستجابة، التنظيم",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)، العبرية (متقدم)"
    },
    "skillsEn": {
      "technical": "Hebrew Reading & Writing, Practical Arabic–Hebrew Translation, Basic Commercial Correspondence, Workplace Oral Hebrew Communication",
      "tools": "Practical Hebrew Dictionaries, MS Word, Bilingual Correspondence Templates",
      "soft": "Communicative Tact, Practical Terminology Accuracy, Responsiveness, Organization",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency), Hebrew (Advanced)"
    },
    "certifications": [
      {
        "name": "شهادة المحادثة المهنية والمراسلات العملية باللغة العبرية",
        "nameEn": "Workplace Hebrew Conversation & Correspondence Certificate",
        "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "issuerEn": "Continuing Education Center — Al-Quds Open University",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الدبلوم المهني في اللغة العبرية.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Professional Diploma in Hebrew Language.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "dp_animal_poultry": {
    "id": "dp_animal_poultry",
    "programId": "DP8",
    "groupKey": "prof_diplomas",
    "level": "professional-diploma",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "DP8",
      "program_name_ar": "الدبلوم المهني في تكنولوجيا الإنتاج الحيواني والدواجن",
      "level": "professional-diploma",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "collegeEn": "Continuing Education Center — Al-Quds Open University",
    "majorAr": "الدبلوم المهني في تكنولوجيا الإنتاج الحيواني والدواجن",
    "majorEn": "Professional Diploma in Animal & Poultry Production Technology",
    "nameAr": "طارق سمير موسى",
    "nameEn": "Tariq Samir Mousa",
    "titleAr": "فني إدارة مزارع دواجن ورعاية قطعان وإنتاج حيواني",
    "titleEn": "Poultry Farm Operations & Livestock Care Technician",
    "email": "dp-animal-poultry@example.com",
    "phone": "0592844486",
    "cityAr": "القدس",
    "cityEn": "Jerusalem",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/dp-animal-poultry-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصل على الدبلوم المهني في تكنولوجيا الإنتاج الحيواني والدواجن من مركز التعليم المستمر في جامعة القدس المفتوحة، مع تدريب عملي مباشر في رعاية القطيع اليومية و تطبيق برامج التغذية والأعلاف. أتمتّع بكفاءة تطبيقية في استخدام سجلات الإنتاج اليومية وتنفيذ المهام اليومية بدقة والتزام مهني لخدمة فرق العمل والمؤسسات المحلية.",
    "summaryEn": "Holder of a Professional Diploma in Animal & Poultry Production Technology from the Continuing Education Center at Al-Quds Open University, with practical training in Daily Herd & Flock Care and Feeding & Ration Schedules. Skilled in applying Daily Production Logs to deliver accurate, organized day-to-day operational support for local institutions.",
    "education": [
      {
        "school": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "schoolEn": "Continuing Education Center — Al-Quds Open University",
        "degree": "دبلوم مهني",
        "degreeEn": "Professional Diploma",
        "major": "تكنولوجيا الإنتاج الحيواني والدواجن",
        "majorEn": "Animal & Poultry Production Technology",
        "year": "2025 – 2026",
        "gpa": "جيد جداً",
        "gpaEn": "Very Good",
        "courses": "تكنولوجيا تربية الدواجن، تغذية الحيوان، الوقاية والأمن الحيوي في المزارع، إدارة سجلات الإنتاج",
        "coursesEn": "Poultry Farming Technology, Animal Feeding, Farm Biosecurity, Production Recordkeeping"
      }
    ],
    "experience": [
      {
        "company": "مزرعة دواجن وإنتاج حيواني في الخليل",
        "companyEn": "Poultry & Livestock Farm in Hebron",
        "role": "متدرب إدارة وتشغيل مزرعة دواجن",
        "roleEn": "Poultry Farm Operations Trainee",
        "city": "القدس، فلسطين",
        "cityEn": "Jerusalem, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام رعاية القطيع اليومية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف سجلات الإنتاج اليومية في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core daily herd & flock care workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Daily Production Logs to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد خطة تشغيل وجدول تغذية وسجلات متابعة يومية لقن دواجن محلي",
        "nameEn": "Operational Plan, Feeding Schedule & Daily Tracking Logs for a Local Poultry Coop",
        "role": "فني إدارة مزارع دواجن",
        "roleEn": "Poultry Farm Operations",
        "tech": "Poultry Operations, Biosecurity, Production Logs, Excel",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد خطة تشغيل وجدول تغذية وسجلات متابعة يومية لقن دواجن محلي) باستخدام Poultry Operations, Biosecurity, Production Logs, Excel.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Operational Plan, Feeding Schedule & Daily Tracking Logs for a Local Poultry Coop) leveraging Poultry Operations, Biosecurity, Production Logs, Excel.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "رعاية القطيع اليومية، تطبيق برامج التغذية والأعلاف، إدارة مزارع الدواجن والتحكم بالبيئة الداخلية، توثيق سجلات الإنتاج والنفوق والتحصينات",
      "tools": "سجلات الإنتاج اليومية، Microsoft Excel، أجهزة قياس الحرارة والتهوية في الحظائر",
      "soft": "الالتزام الميداني اليومي، الدقة في مواعيد التغذية والوقاية، تحمل ظروف العمل الزراعي، الأمانة",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Daily Herd & Flock Care, Feeding & Ration Schedules, Poultry House Climate & Operations, Production, Mortality & Vaccination Recordkeeping",
      "tools": "Daily Production Logs, MS Excel, Poultry House Climate & Ventilation Monitors",
      "soft": "Daily Field Commitment, Feeding & Biosecurity Punctuality, Farm Resilience, Accountability",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة الأمن الحيوي وإدارة مزارع الدواجن الحديثة",
        "nameEn": "Farm Biosecurity & Modern Poultry Management Certificate",
        "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "issuerEn": "Continuing Education Center — Al-Quds Open University",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الدبلوم المهني في تكنولوجيا الإنتاج الحيواني والدواجن.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Professional Diploma in Animal & Poultry Production Technology.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "dp_plant_tech": {
    "id": "dp_plant_tech",
    "programId": "DP9",
    "groupKey": "prof_diplomas",
    "level": "professional-diploma",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "DP9",
      "program_name_ar": "الدبلوم المهني في تكنولوجيا الإنتاج النباتي",
      "level": "professional-diploma",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "collegeEn": "Continuing Education Center — Al-Quds Open University",
    "majorAr": "الدبلوم المهني في تكنولوجيا الإنتاج النباتي",
    "majorEn": "Professional Diploma in Plant Production Technology",
    "nameAr": "يوسف نبيل الريماوي",
    "nameEn": "Yousef Nabil Al-Rimawi",
    "titleAr": "فني زراعة محمية وري حديث وإنتاج نباتي",
    "titleEn": "Protected Agriculture, Irrigation & Plant Production Technician",
    "email": "dp-plant-tech@example.com",
    "phone": "0592852405",
    "cityAr": "غزة",
    "cityEn": "Gaza",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/dp-plant-tech-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصل على الدبلوم المهني في تكنولوجيا الإنتاج النباتي من مركز التعليم المستمر في جامعة القدس المفتوحة، مع تدريب عملي مباشر في إدارة الزراعة المحمية والبيوت البلاستيكية و تشغيل وصيانة شبكات الري بالتنقيط. أتمتّع بكفاءة تطبيقية في استخدام أنظمة الري بالتنقيط وتنفيذ المهام اليومية بدقة والتزام مهني لخدمة فرق العمل والمؤسسات المحلية.",
    "summaryEn": "Holder of a Professional Diploma in Plant Production Technology from the Continuing Education Center at Al-Quds Open University, with practical training in Greenhouse & Protected Farming and Drip Irrigation Operation & Maintenance. Skilled in applying Drip Irrigation Systems to deliver accurate, organized day-to-day operational support for local institutions.",
    "education": [
      {
        "school": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "schoolEn": "Continuing Education Center — Al-Quds Open University",
        "degree": "دبلوم مهني",
        "degreeEn": "Professional Diploma",
        "major": "تكنولوجيا الإنتاج النباتي",
        "majorEn": "Plant Production Technology",
        "year": "2025 – 2026",
        "gpa": "جيد جداً",
        "gpaEn": "Very Good",
        "courses": "تكنولوجيا الزراعة المحمية، شبكات الري الحديث، وقاية المزروعات، تخطيط المواسم الزراعية",
        "coursesEn": "Protected Agriculture Tech, Modern Irrigation Networks, Crop Protection, Seasonal Crop Planning"
      }
    ],
    "experience": [
      {
        "company": "مشتل ومزرعة بيوت محمية في أريحا",
        "companyEn": "Nursery & Greenhouse Farm in Jericho",
        "role": "متدرب تشغيل بيوت محمية وري حديث",
        "roleEn": "Greenhouse & Irrigation Operations Trainee",
        "city": "غزة، فلسطين",
        "cityEn": "Gaza, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام إدارة الزراعة المحمية والبيوت البلاستيكية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أنظمة الري بالتنقيط في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core greenhouse & protected farming workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Drip Irrigation Systems to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد خطة زراعة موسمية وبرنامج ري وتسميد لبيت بلاستيكي منتج",
        "nameEn": "Seasonal Planting, Drip Irrigation & Fertilization Plan for a Productive Greenhouse",
        "role": "فني زراعة محمية",
        "roleEn": "Protected Agriculture, Irrigation",
        "tech": "Greenhouse Farming, Drip Irrigation, Pest Control",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد خطة زراعة موسمية وبرنامج ري وتسميد لبيت بلاستيكي منتج) باستخدام Greenhouse Farming, Drip Irrigation, Pest Control.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Seasonal Planting, Drip Irrigation & Fertilization Plan for a Productive Greenhouse) leveraging Greenhouse Farming, Drip Irrigation, Pest Control.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "إدارة الزراعة المحمية والبيوت البلاستيكية، تشغيل وصيانة شبكات الري بالتنقيط، متابعة مكافحة الآفات الزراعية، تخطيط المواسم الزراعية والتسميد",
      "tools": "أنظمة الري بالتنقيط، جداول التسميد والمواسم، Microsoft Excel",
      "soft": "الجدية في العمل الميداني، الملاحظة المبكرة لصحة النبات، التنظيم الموسمي، التعاون",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Greenhouse & Protected Farming, Drip Irrigation Operation & Maintenance, Pest Monitoring & Control, Seasonal Crop & Fertilization Planning",
      "tools": "Drip Irrigation Systems, Seasonal Fertilization Charts, MS Excel",
      "soft": "Dedicated Fieldwork, Early Plant Health Observation, Seasonal Organization, Teamwork",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة إدارة البيوت المحمية وشبكات الري الحديثة",
        "nameEn": "Greenhouse Management & Modern Irrigation Certificate",
        "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "issuerEn": "Continuing Education Center — Al-Quds Open University",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الدبلوم المهني في تكنولوجيا الإنتاج النباتي.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Professional Diploma in Plant Production Technology.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "dp_social_youth": {
    "id": "dp_social_youth",
    "programId": "DP10",
    "groupKey": "prof_diplomas",
    "level": "professional-diploma",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "DP10",
      "program_name_ar": "الدبلوم المهني في الإرشاد والخدمة الاجتماعية (الأطفال والمراهقون)",
      "level": "professional-diploma",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "collegeEn": "Continuing Education Center — Al-Quds Open University",
    "majorAr": "الدبلوم المهني في الإرشاد والخدمة الاجتماعية (الأطفال والمراهقون)",
    "majorEn": "Professional Diploma in Counseling & Social Work (Children & Adolescents)",
    "nameAr": "آية إبراهيم عوض",
    "nameEn": "Aya Ibrahim Awad",
    "titleAr": "منسقة أنشطة دعم نفسي وإرشاد للأطفال والمراهقين",
    "titleEn": "Child & Adolescent Psychosocial Support and Activities Coordinator",
    "email": "dp-social-youth@example.com",
    "phone": "0592860324",
    "cityAr": "رام الله",
    "cityEn": "Ramallah",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/dp-social-youth-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصلة على الدبلوم المهني في الإرشاد والخدمة الاجتماعية (الأطفال والمراهقون) من مركز التعليم المستمر في جامعة القدس المفتوحة، مع تدريب عملي مباشر في مهارات مقابلة الأطفال والمراهقين و تنفيذ أنشطة الدعم النفسي والاجتماعي. أتمتّع بكفاءة تطبيقية في استخدام حقائب الأنشطة التفاعلية للشباب وتنفيذ المهام اليومية بدقة والتزام مهني لخدمة فرق العمل والمؤسسات المحلية.",
    "summaryEn": "Holder of a Professional Diploma in Counseling & Social Work (Children & Adolescents) from the Continuing Education Center at Al-Quds Open University, with practical training in Child & Adolescent Interviewing and Psychosocial Support Activities. Skilled in applying Youth Interactive Activity Kits to deliver accurate, organized day-to-day operational support for local institutions.",
    "education": [
      {
        "school": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "schoolEn": "Continuing Education Center — Al-Quds Open University",
        "degree": "دبلوم مهني",
        "degreeEn": "Professional Diploma",
        "major": "الإرشاد والخدمة الاجتماعية (الأطفال والمراهقون)",
        "majorEn": "Counseling & Social Work (Children & Adolescents)",
        "year": "2025 – 2026",
        "gpa": "جيد جداً",
        "gpaEn": "Very Good",
        "courses": "خصائص نمو الأطفال والمراهقين، مهارات المقابلة، أنشطة الدعم النفسي، التواصل الأسري وحماية اليافعين",
        "coursesEn": "Child & Adolescent Development, Interviewing Skills, Psychosocial Activities, Family Liaison & Protection"
      }
    ],
    "experience": [
      {
        "company": "مركز شبابي ومؤسسة رعاية في قلقيلية",
        "companyEn": "Youth & Community Care Center in Qalqilya",
        "role": "متدربة أنشطة دعم نفسي للمراهقين",
        "roleEn": "Adolescent Psychosocial Activities Trainee",
        "city": "رام الله، فلسطين",
        "cityEn": "Ramallah, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام مهارات مقابلة الأطفال والمراهقين وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف حقائب الأنشطة التفاعلية للشباب في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core child & adolescent interviewing workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Youth Interactive Activity Kits to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تصميم وتنفيذ برنامج أنشطة دعم نفسي ومهارات حياتية لمجموعة من المراهقين",
        "nameEn": "Psychosocial Support & Life-Skills Activity Program for Adolescents",
        "role": "منسقة أنشطة دعم نفسي",
        "roleEn": "Child",
        "tech": "Youth Facilitation, Psychosocial Support, Family Outreach",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تصميم وتنفيذ برنامج أنشطة دعم نفسي ومهارات حياتية لمجموعة من المراهقين) باستخدام Youth Facilitation, Psychosocial Support, Family Outreach.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Psychosocial Support & Life-Skills Activity Program for Adolescents) leveraging Youth Facilitation, Psychosocial Support, Family Outreach.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "مهارات مقابلة الأطفال والمراهقين، تنفيذ أنشطة الدعم النفسي والاجتماعي، التواصل الإيجابي مع الأسر، رصد السلوكيات والإحالة الأولية",
      "tools": "حقائب الأنشطة التفاعلية للشباب، نماذج الملاحظة والمتابعة، Microsoft Office",
      "soft": "القدرة على كسب ثقة اليافعين، الإصغاء والتفهم، السرية المهنية، العمل الميداني",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Child & Adolescent Interviewing, Psychosocial Support Activities, Positive Family Engagement, Behavioral Observation & Initial Referrals",
      "tools": "Youth Interactive Activity Kits, Observation & Follow-Up Forms, MS Office",
      "soft": "Youth Rapport Building, Empathetic Listening, Confidentiality, Field Readiness",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة الدعم النفسي الاجتماعي وحماية الأطفال والمراهقين",
        "nameEn": "Psychosocial Support & Child-Youth Protection Certificate",
        "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "issuerEn": "Continuing Education Center — Al-Quds Open University",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الدبلوم المهني في الإرشاد والخدمة الاجتماعية (الأطفال والمراهقون).\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Professional Diploma in Counseling & Social Work (Children & Adolescents).\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "dp_school_social": {
    "id": "dp_school_social",
    "programId": "DP11",
    "groupKey": "prof_diplomas",
    "level": "professional-diploma",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "DP11",
      "program_name_ar": "الدبلوم المهني في الإرشاد والخدمة الاجتماعية (الخدمة الاجتماعية المدرسية)",
      "level": "professional-diploma",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "collegeEn": "Continuing Education Center — Al-Quds Open University",
    "majorAr": "الدبلوم المهني في الإرشاد والخدمة الاجتماعية (الخدمة الاجتماعية المدرسية)",
    "majorEn": "Professional Diploma in Counseling & Social Work (School Social Work)",
    "nameAr": "رامي خليل سليمان",
    "nameEn": "Rami Khalil Suleiman",
    "titleAr": "مساعد خدمة اجتماعية مدرسية ومتابعة حالات طلبة",
    "titleEn": "School Social Work Assistant & Student Case Coordinator",
    "email": "dp-school-social@example.com",
    "phone": "0592868243",
    "cityAr": "الخليل",
    "cityEn": "Hebron",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/dp-school-social-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصل على الدبلوم المهني في الإرشاد والخدمة الاجتماعية (الخدمة الاجتماعية المدرسية) من مركز التعليم المستمر في جامعة القدس المفتوحة، مع تدريب عملي مباشر في متابعة حالات الطلبة الاجتماعية والدراسية و التعاون والتنسيق مع المعلمين والأسر. أتمتّع بكفاءة تطبيقية في استخدام سجلات متابعة الطلبة وتنفيذ المهام اليومية بدقة والتزام مهني لخدمة فرق العمل والمؤسسات المحلية.",
    "summaryEn": "Holder of a Professional Diploma in Counseling & Social Work (School Social Work) from the Continuing Education Center at Al-Quds Open University, with practical training in Student Social & Academic Case Follow-Up and Teacher & Parent Coordination. Skilled in applying Student Follow-Up Logs to deliver accurate, organized day-to-day operational support for local institutions.",
    "education": [
      {
        "school": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "schoolEn": "Continuing Education Center — Al-Quds Open University",
        "degree": "دبلوم مهني",
        "degreeEn": "Professional Diploma",
        "major": "الإرشاد والخدمة الاجتماعية (الخدمة الاجتماعية المدرسية)",
        "majorEn": "Counseling & Social Work (School Social Work)",
        "year": "2025 – 2026",
        "gpa": "جيد جداً",
        "gpaEn": "Very Good",
        "courses": "الخدمة الاجتماعية المدرسية، متابعة حالات الطلبة، الحد من التسرب المدرسي، التنسيق بين المدرسة والأسرة",
        "coursesEn": "School Social Work, Student Case Follow-Up, Dropout Prevention, School-Family Coordination"
      }
    ],
    "experience": [
      {
        "company": "مدرسة أساسية في سلفيت",
        "companyEn": "Primary School in Salfit",
        "role": "متدرب خدمة اجتماعية مدرسية",
        "roleEn": "School Social Work Trainee",
        "city": "الخليل، فلسطين",
        "cityEn": "Hebron, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام متابعة حالات الطلبة الاجتماعية والدراسية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف سجلات متابعة الطلبة في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core student social & academic case follow-up workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Student Follow-Up Logs to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تصميم برنامج توعية ومتابعة للحد من التسرب المدرسي ودعم انتظام الطلبة",
        "nameEn": "School Attendance Support & Dropout Prevention Awareness Program",
        "role": "مساعد خدمة اجتماعية مدرسية",
        "roleEn": "School Social Work Assistant",
        "tech": "Student Case Tracking, School Liaison, Reporting",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تصميم برنامج توعية ومتابعة للحد من التسرب المدرسي ودعم انتظام الطلبة) باستخدام Student Case Tracking, School Liaison, Reporting.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (School Attendance Support & Dropout Prevention Awareness Program) leveraging Student Case Tracking, School Liaison, Reporting.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "متابعة حالات الطلبة الاجتماعية والدراسية، التعاون والتنسيق مع المعلمين والأسر، كتابة التقارير الاجتماعية المدرسية، تنفيذ مبادرات الحد من التسرب المدرسي",
      "tools": "سجلات متابعة الطلبة، نماذج دراسة الحالة المدرسية، Microsoft Word وExcel",
      "soft": "التواصل المدرسي الداعم، السرية التامة، الملاحظة التربوية، العمل ضمن فريق المدرسة",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Student Social & Academic Case Follow-Up, Teacher & Parent Coordination, School Social Reporting, School Dropout Prevention Initiatives",
      "tools": "Student Follow-Up Logs, School Case Forms, MS Word & Excel",
      "soft": "Supportive School Liaison, Strict Confidentiality, Pedagogical Observation, School Teamwork",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة مهارات الخدمة الاجتماعية المدرسية ومتابعة الحالات",
        "nameEn": "School Social Work & Case Tracking Certificate",
        "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "issuerEn": "Continuing Education Center — Al-Quds Open University",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الدبلوم المهني في الإرشاد والخدمة الاجتماعية (الخدمة الاجتماعية المدرسية).\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Professional Diploma in Counseling & Social Work (School Social Work).\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "dp_warehouse_mgmt": {
    "id": "dp_warehouse_mgmt",
    "programId": "DP12",
    "groupKey": "prof_diplomas",
    "level": "professional-diploma",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "DP12",
      "program_name_ar": "الدبلوم المهني في إدارة المخازن والمستودعات",
      "level": "professional-diploma",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "collegeEn": "Continuing Education Center — Al-Quds Open University",
    "majorAr": "الدبلوم المهني في إدارة المخازن والمستودعات",
    "majorEn": "Professional Diploma in Warehouse & Inventory Management",
    "nameAr": "سامي جمال زهران",
    "nameEn": "Sami Jamal Zahran",
    "titleAr": "أمين مستودع وفني جرد وإدارة مخزون",
    "titleEn": "Warehouse Keeper & Inventory Control Technician",
    "email": "dp-warehouse-mgmt@example.com",
    "phone": "0592876162",
    "cityAr": "نابلس",
    "cityEn": "Nablus",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/dp-warehouse-mgmt-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصل على الدبلوم المهني في إدارة المخازن والمستودعات من مركز التعليم المستمر في جامعة القدس المفتوحة، مع تدريب عملي مباشر في إجراء الجرد الدوري والسنوي و إدارة مستويات المخزون. أتمتّع بكفاءة تطبيقية في استخدام أنظمة إدارة المخازن والجرد وتنفيذ المهام اليومية بدقة والتزام مهني لخدمة فرق العمل والمؤسسات المحلية.",
    "summaryEn": "Holder of a Professional Diploma in Warehouse & Inventory Management from the Continuing Education Center at Al-Quds Open University, with practical training in Periodic & Annual Stocktaking and Inventory Level Control. Skilled in applying Inventory Management Systems to deliver accurate, organized day-to-day operational support for local institutions.",
    "education": [
      {
        "school": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "schoolEn": "Continuing Education Center — Al-Quds Open University",
        "degree": "دبلوم مهني",
        "degreeEn": "Professional Diploma",
        "major": "إدارة المخازن والمستودعات",
        "majorEn": "Warehouse & Inventory Management",
        "year": "2025 – 2026",
        "gpa": "جيد جداً",
        "gpaEn": "Very Good",
        "courses": "إدارة المخازن والمستودعات، الرقابة على المخزون، إجراءات الجرد والترميز، السلامة المهنية في المستودعات",
        "coursesEn": "Warehouse Operations, Inventory Control, Stocktaking & Coding, Warehouse Safety"
      }
    ],
    "experience": [
      {
        "company": "شركة توزيع وتوريد تجاري في الخليل",
        "companyEn": "Commercial Distribution & Supply Company in Hebron",
        "role": "متدرب أمانة مستودع وإدارة مخزون",
        "roleEn": "Warehouse & Inventory Operations Trainee",
        "city": "نابلس، فلسطين",
        "cityEn": "Nablus, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام إجراء الجرد الدوري والسنوي وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف أنظمة إدارة المخازن والجرد في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core periodic & annual stocktaking workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Inventory Management Systems to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "بناء نظام ترميز أصناف وسجل حركة مخزون رقمي لتقليل أخطاء الجرد في مستودع تجاري",
        "nameEn": "Item Coding System & Digital Stock Movement Ledger for a Commercial Warehouse",
        "role": "أمين مستودع",
        "roleEn": "Warehouse Keeper",
        "tech": "Inventory Control, Stocktaking, Item Coding, Excel",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (بناء نظام ترميز أصناف وسجل حركة مخزون رقمي لتقليل أخطاء الجرد في مستودع تجاري) باستخدام Inventory Control, Stocktaking, Item Coding, Excel.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Item Coding System & Digital Stock Movement Ledger for a Commercial Warehouse) leveraging Inventory Control, Stocktaking, Item Coding, Excel.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "إجراء الجرد الدوري والسنوي، إدارة مستويات المخزون، توثيق سجلات حركة الإدخال والإخراج، تطبيق معايير سلامة وتنظيم المستودعات، ترميز الأصناف",
      "tools": "أنظمة إدارة المخازن والجرد، Microsoft Excel، أدوات ترميز الأصناف والباركود",
      "soft": "الأمانة والدقة الرقمية، التنظيم اللوجستي، الانضباط في التسليم والاستلام، الالتزام بالسلامة",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Periodic & Annual Stocktaking, Inventory Level Control, Inbound/Outbound Movement Logs, Warehouse Safety & Layout, Item Coding",
      "tools": "Inventory Management Systems, MS Excel, Item Coding & Barcode Tools",
      "soft": "Accountability & Numerical Precision, Logistics Organization, Dispatch Discipline, Safety Compliance",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة إدارة المخزون والسلامة اللوجستية في المستودعات",
        "nameEn": "Inventory Control & Warehouse Safety Certificate",
        "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "issuerEn": "Continuing Education Center — Al-Quds Open University",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الدبلوم المهني في إدارة المخازن والمستودعات.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Professional Diploma in Warehouse & Inventory Management.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "dp_child_nurseries": {
    "id": "dp_child_nurseries",
    "programId": "DP13",
    "groupKey": "prof_diplomas",
    "level": "professional-diploma",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "DP13",
      "program_name_ar": "الدبلوم المهني في حاضنات الأطفال",
      "level": "professional-diploma",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "collegeEn": "Continuing Education Center — Al-Quds Open University",
    "majorAr": "الدبلوم المهني في حاضنات الأطفال",
    "majorEn": "Professional Diploma in Child Daycare & Nurseries",
    "nameAr": "تالا عادل الزعبي",
    "nameEn": "Tala Adel Al-Zoubi",
    "titleAr": "حاضنة أطفال ومشرفة رعاية رضع وسلامة حضانة",
    "titleEn": "Infant & Toddler Daycare Specialist",
    "email": "dp-child-nurseries@example.com",
    "phone": "0592884081",
    "cityAr": "بيت لحم",
    "cityEn": "Bethlehem",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/dp-child-nurseries-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصلة على الدبلوم المهني في حاضنات الأطفال من مركز التعليم المستمر في جامعة القدس المفتوحة، مع تدريب عملي مباشر في الرعاية اليومية الآمنة للرضع والأطفال الصغار و تطبيق معايير النظافة والسلامة الصحية. أتمتّع بكفاءة تطبيقية في استخدام سجلات المتابعة اليومية للرضع وتنفيذ المهام اليومية بدقة والتزام مهني لخدمة فرق العمل والمؤسسات المحلية.",
    "summaryEn": "Holder of a Professional Diploma in Child Daycare & Nurseries from the Continuing Education Center at Al-Quds Open University, with practical training in Safe Daily Infant & Toddler Care and Hygiene & Health Safety Standards. Skilled in applying Daily Infant Care Logs to deliver accurate, organized day-to-day operational support for local institutions.",
    "education": [
      {
        "school": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "schoolEn": "Continuing Education Center — Al-Quds Open University",
        "degree": "دبلوم مهني",
        "degreeEn": "Professional Diploma",
        "major": "حاضنات الأطفال",
        "majorEn": "Child Daycare & Nurseries",
        "year": "2025 – 2026",
        "gpa": "جيد جداً",
        "gpaEn": "Very Good",
        "courses": "رعاية الرضع والأطفال الصغار، السلامة والوقاية في الحضانات، تغذية الأطفال، الأنشطة الحسية المبكرة",
        "coursesEn": "Infant & Toddler Care, Nursery Safety & Hygiene, Child Nutrition, Early Sensory Activities"
      }
    ],
    "experience": [
      {
        "company": "حضانة أطفال معتمدة في طوباس",
        "companyEn": "Licensed Child Nursery in Tubas",
        "role": "متدربة رعاية أطفال وحضانة",
        "roleEn": "Daycare & Infant Care Trainee",
        "city": "بيت لحم، فلسطين",
        "cityEn": "Bethlehem, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام الرعاية اليومية الآمنة للرضع والأطفال الصغار وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف سجلات المتابعة اليومية للرضع في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core safe daily infant & toddler care workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Daily Infant Care Logs to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "إعداد جدول رعاية يومي وقائمة فحص سلامة ونظافة لغرف حاضنات الأطفال",
        "nameEn": "Daily Infant Care Schedule & Nursery Safety-Hygiene Checklist",
        "role": "حاضنة أطفال",
        "roleEn": "Infant",
        "tech": "Infant Care, Nursery Safety, Sensory Play, Parent Logs",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (إعداد جدول رعاية يومي وقائمة فحص سلامة ونظافة لغرف حاضنات الأطفال) باستخدام Infant Care, Nursery Safety, Sensory Play, Parent Logs.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Daily Infant Care Schedule & Nursery Safety-Hygiene Checklist) leveraging Infant Care, Nursery Safety, Sensory Play, Parent Logs.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "الرعاية اليومية الآمنة للرضع والأطفال الصغار، تطبيق معايير النظافة والسلامة الصحية، تنظيم أوقات التغذية والنوم واللعب الحسي، التواصل اليومي مع الأهل",
      "tools": "سجلات المتابعة اليومية للرضع، قوائم السلامة والنظافة، ألعاب وأنشطة حسية آمنة",
      "soft": "الحنان والانتباه المستمر، الصبر العالي، النظافة والتنظيم، الأمانة التامة في الرعاية",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Safe Daily Infant & Toddler Care, Hygiene & Health Safety Standards, Feeding, Nap & Sensory Play Routines, Daily Parent Updates",
      "tools": "Daily Infant Care Logs, Safety & Hygiene Checklists, Safe Sensory Toys & Activities",
      "soft": "Warmth & Attentiveness, High Patience, Cleanliness & Order, Trustworthy Care",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة الإسعافات الأولية للرضع وسلامة الحضانات",
        "nameEn": "Infant First Aid & Nursery Safety Certificate",
        "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "issuerEn": "Continuing Education Center — Al-Quds Open University",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الدبلوم المهني في حاضنات الأطفال.\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Professional Diploma in Child Daycare & Nurseries.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  },
  "dp_kg_educators": {
    "id": "dp_kg_educators",
    "programId": "DP14",
    "groupKey": "prof_diplomas",
    "level": "professional-diploma",
    "status": "live",
    "meta": {
      "mode": "demo",
      "program_id": "DP14",
      "program_name_ar": "الدبلوم المهني في إعداد مربيات رياض الأطفال (ما قبل الخدمة)",
      "level": "professional-diploma",
      "status": "live",
      "demo_notice": "نموذج افتراضي استرشادي لجامعة القدس المفتوحة",
      "fabricated": [
        "name",
        "phone",
        "email",
        "experience",
        "projects"
      ],
      "missing": []
    },
    "collegeAr": "مركز التعليم المستمر — جامعة القدس المفتوحة",
    "collegeEn": "Continuing Education Center — Al-Quds Open University",
    "majorAr": "الدبلوم المهني في إعداد مربيات رياض الأطفال (ما قبل الخدمة)",
    "majorEn": "Professional Diploma in Pre-Service Kindergarten Educators Preparation",
    "nameAr": "حنين منير كيلاني",
    "nameEn": "Haneen Munir Kilani",
    "titleAr": "مربية رياض أطفال (ما قبل الخدمة) وتخطيط أنشطة تعلم باللعب",
    "titleEn": "Pre-Service Kindergarten Educator — Play-Based Learning",
    "email": "dp-kg-educators@example.com",
    "phone": "0592892000",
    "cityAr": "جنين",
    "cityEn": "Jenin",
    "countryAr": "فلسطين",
    "countryEn": "Palestine",
    "linkedin": "linkedin.com/in/dp-kg-educators-qou",
    "github": "",
    "website": "",
    "summaryAr": "حاصلة على الدبلوم المهني في إعداد مربيات رياض الأطفال (ما قبل الخدمة) من مركز التعليم المستمر في جامعة القدس المفتوحة، مع تدريب عملي مباشر في تخطيط الأنشطة اليومية والأركان التعليمية و التعلم باللعب. أتمتّع بكفاءة تطبيقية في استخدام بطاقات الأنشطة والقصص وتنفيذ المهام اليومية بدقة والتزام مهني لخدمة فرق العمل والمؤسسات المحلية.",
    "summaryEn": "Holder of a Professional Diploma in Pre-Service Kindergarten Educators Preparation from the Continuing Education Center at Al-Quds Open University, with practical training in Daily Activity & Learning Corner Planning and Play-Based Learning. Skilled in applying Activity & Story Cards to deliver accurate, organized day-to-day operational support for local institutions.",
    "education": [
      {
        "school": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "schoolEn": "Continuing Education Center — Al-Quds Open University",
        "degree": "دبلوم مهني",
        "degreeEn": "Professional Diploma",
        "major": "إعداد مربيات رياض الأطفال (ما قبل الخدمة)",
        "majorEn": "Pre-Service Kindergarten Educators Preparation",
        "year": "2025 – 2026",
        "gpa": "جيد جداً",
        "gpaEn": "Very Good",
        "courses": "أساليب التعلم باللعب، إدارة مجموعة الأطفال، تخطيط أنشطة رياض الأطفال، النمو اللغوي والاجتماعي للطفل",
        "coursesEn": "Play-Based Learning Methods, Group Management, Kindergarten Activity Planning, Early Social & Language Growth"
      }
    ],
    "experience": [
      {
        "company": "روضة أطفال محلية في رام الله",
        "companyEn": "Local Kindergarten in Ramallah",
        "role": "متدربة مربية رياض أطفال",
        "roleEn": "Pre-Service Kindergarten Educator Trainee",
        "city": "جنين، فلسطين",
        "cityEn": "Jenin, Palestine",
        "date": "06/2025 – 09/2025",
        "details": "تنفيذ مهام تخطيط الأنشطة اليومية والأركان التعليمية وتوثيق إجراءات العمل اليومية وفق المعايير المهنية المعتمدة مما رفع كفاءة الإنجاز بنسبة 25%.\nتوظيف بطاقات الأنشطة والقصص في تنظيم السجلات وتحليل البيانات وإعداد أكثر من 30 تقريراً دورياً بدقة عالية.\nالتعاون المستمر مع فريق العمل لمتابعة جودة المخرجات وتسليم المهام ضمن الجداول الزمنية المحددة.",
        "detailsEn": "Executed core daily activity & learning corner planning workflows and standardized daily documentation, improving task turnaround by 25%.\nUtilized Activity & Story Cards to organize records, analyze operational data, and deliver 30+ structured periodic reports.\nCollaborated closely across team members to verify deliverable quality and meet all scheduled milestones."
      }
    ],
    "projects": [
      {
        "name": "تصميم حقيبة أنشطة يومية لتنمية المهارات الحركية والتعاونية لأطفال الروضة",
        "nameEn": "Daily Activity Kit for Motor & Cooperative Skill Development in Kindergarten",
        "role": "مربية رياض أطفال (ما قبل الخدمة)",
        "roleEn": "Pre-Service Kindergarten Educator — Play-Based Learning",
        "tech": "Play-Based Learning, Group Management, Activity Design",
        "details": "تحليل المتطلبات وإعداد خطة تنفيذ متكاملة لمشروع (تصميم حقيبة أنشطة يومية لتنمية المهارات الحركية والتعاونية لأطفال الروضة) باستخدام Play-Based Learning, Group Management, Activity Design.\nتطبيق المنهجية التخصصية ومراجعة المخرجات عبر اختبارات جودة لضمان قابلية التطبيق العملي في البيئة المحلية.\nتوثيق كامل النتائج والتوصيات في تقرير فني منظم قابل للاستخدام المباشر.",
        "detailsEn": "Analyzed requirements and structured an end-to-end execution plan for (Daily Activity Kit for Motor & Cooperative Skill Development in Kindergarten) leveraging Play-Based Learning, Group Management, Activity Design.\nApplied domain best practices and quality checks to ensure practical applicability in local institutional settings.\nDocumented all findings, deliverables, and recommendations in a clear technical report."
      }
    ],
    "skills": {
      "technical": "تخطيط الأنشطة اليومية والأركان التعليمية، التعلم باللعب، إدارة مجموعات الأطفال بإيجابية، تنمية المهارات اللغوية والاجتماعية المبكرة، التواصل مع أولياء الأمور",
      "tools": "بطاقات الأنشطة والقصص، الوسائل اليدوية التعليمية، جداول الروتين اليومي للروضة",
      "soft": "الإبداع والحيوية، الصبر والاحتواء، التنظيم الصفي، العمل بروح الفريق في الروضة",
      "languages": "العربية (اللغة الأم)، الإنجليزية (جيد جداً قراءة وكتابة وتواصلاً مهنياً)"
    },
    "skillsEn": {
      "technical": "Daily Activity & Learning Corner Planning, Play-Based Learning, Positive Group Management, Early Language & Social Skills, Parent Communication",
      "tools": "Activity & Story Cards, Handmade Teaching Aids, Kindergarten Daily Routine Charts",
      "soft": "Creativity & Energy, Patience & Warmth, Classroom Organization, Kindergarten Teamwork",
      "languages": "Arabic (Native), English (Upper-Intermediate Professional Proficiency)"
    },
    "certifications": [
      {
        "name": "شهادة إعداد مربيات رياض الأطفال وأساليب التعلم النشط",
        "nameEn": "Kindergarten Educator Preparation & Active Learning Certificate",
        "issuer": "مركز التعليم المستمر — جامعة القدس المفتوحة",
        "issuerEn": "Continuing Education Center — Al-Quds Open University",
        "year": "2025"
      }
    ],
    "achievementsAr": "المشاركة الفاعلة في ورشات تخصصية وتدريب تطبيقي في مجال الدبلوم المهني في إعداد مربيات رياض الأطفال (ما قبل الخدمة).\nإنجاز وتسليم مشروع تطبيقي متكامل بتقييم مرتفع وتوثيق كامل لمراحله.\nتنظيم ومساعدة الزملاء في جلسات المراجعة والتطبيق العملي للمهارات الأساسية.",
    "achievementsEn": "Actively participated in specialized applied workshops in Professional Diploma in Pre-Service Kindergarten Educators Preparation.\nDelivered an applied capstone project with strong evaluation and full technical documentation.\nSupported peer study and practical skill-building sessions across core domain tools."
  }
};

  const LEGACY_ALIASES = {"cs_ai": "ai_apps", "cyber": "minor_cybersecurity", "english_trans": "minor_eng_trans", "arabic_lang": "arabic_lang", "turkish": "turkish", "hebrew": "hebrew", "digital_diplomacy": "digital_diplomacy"};
  Object.entries(LEGACY_ALIASES).forEach(([alias, target]) => {
    if (!CATALOG[alias] && CATALOG[target]) {
      Object.defineProperty(CATALOG, alias, { value: CATALOG[target], enumerable: false, configurable: true });
    }
  });

  const GROUPS = [["bac_tech", "كلية التكنولوجيا والعلوم التطبيقية (بكالوريوس قائم — 6)"], ["bac_agri", "كلية الزراعة (بكالوريوس قائم — 3)"], ["bac_social", "كلية التنمية الاجتماعية والأسرية (بكالوريوس قائم — 3)"], ["bac_admin", "كلية العلوم الإدارية والاقتصادية (بكالوريوس قائم — 9)"], ["bac_edu", "كلية العلوم التربوية (بكالوريوس قائم — 7)"], ["bac_media", "كلية الإعلام (بكالوريوس قائم — 2)"], ["bac_arts", "كلية الآداب (بكالوريوس قائم — 5)"], ["minors", "التخصصات الفرعية — تُدرس مع تخصص رئيسي (14)"], ["frozen", "تخصصات البكالوريوس المجمدة — نموذج خريج سابق فقط (9)"], ["masters", "برامج الماجستير — الدراسات العليا (22)"], ["phd", "برامج الدكتوراه — الدراسات العليا (3)"], ["qual_diplomas", "دبلومات التأهيل التربوي — كلية العلوم التربوية (4)"], ["prof_diplomas", "الدبلومات المهنية — مركز التعليم المستمر (14)"]];
  Object.defineProperty(CATALOG, '__GROUPS__', { value: GROUPS, enumerable: false });
  Object.defineProperty(CATALOG, '__COUNT__', { value: 101, enumerable: false });

  return CATALOG;
});
