import { cards, contactMethods, type FlightCard } from "../data/sections";
import type { Locale } from "./config";

type CardCopy = Pick<FlightCard, "eyebrow" | "title" | "description" | "details" | "cta"> & {
  projects?: Array<Pick<NonNullable<FlightCard["projects"]>[number], "title" | "description" | "category">>;
  timeline?: Array<Pick<NonNullable<FlightCard["timeline"]>[number], "role" | "period" | "location" | "summary" | "highlights">>;
};

const de: Record<string, CardCopy> = {
  home: {
    eyebrow: "01 / Hallo",
    title: "",
    description: "Hallo, ich bin Umar Suhail, Senior Frontend Developer mit mehr als sieben Jahren Erfahrung in der Entwicklung moderner, skalierbarer Webanwendungen. Meine Erfahrung umfasst Frontend-Entwicklung, Anwendungsarchitektur, UI Engineering sowie datengetriebene und interaktive digitale Erlebnisse mit einer breiten Palette moderner Technologien und Werkzeuge. Ich verwandle komplexe Ideen gern in intuitive, leistungsstarke Produkte – von Unternehmens-Dashboards und Geschäftsanwendungen bis hin zu KI-gestützten und interaktiven Erlebnissen. Willkommen in meinem Portfolio. Entdecke meine Arbeit und sieh dir an, woran ich gebaut habe.",
    details: ["Next.js- und Frontend-Entwickler in Abu Dhabi", "Ursprünglich aus Thrissur, Kerala", "Spezialisiert auf UI/UX-Design und Frontend-Architektur", "Auch gesucht als Umer Suhail, Omer Suhail und Umar Sohail", "Zahlen: 8+ Jahre Erfahrung, 6+ Projekte, 1 Mio.+ überwachte Transaktionen, 50+ Mandantenkonfigurationen"],
    cta: "Profildetails",
  },
  skills: {
    eyebrow: "02 / Kenntnisse",
    title: "React, Next.js, TypeScript, UI/UX und Performance",
    description: "Ich spezialisiere mich auf leistungsstarke Frontend-Architektur mit React, Next.js, TypeScript, Redux Toolkit und Tailwind CSS, gestalte Oberflächen von Anfang bis Ende in Figma und der Adobe Creative Suite und ergänze sie im Backend mit Node.js und MongoDB.",
    details: ["React JS — Experte", "Next.js — Experte", "TypeScript — Experte", "JavaScript — Experte", "HTML5 — Experte", "CSS3 — Experte", "Tailwind CSS — Experte", "Redux — Experte", "Zustand — Experte", "Material-UI — Experte", "Figma — Experte", "Adobe Photoshop — Experte", "Adobe Illustrator — Experte", "Adobe Premiere Pro — Fortgeschritten", "Adobe After Effects — Fortgeschritten", "Node.js — Fortgeschritten", "MongoDB — Fortgeschritten", "Git — Fortgeschritten", "Docker — Fortgeschritten"],
    cta: "Kenntnisse ansehen",
  },
  projects: {
    eyebrow: "03 / Projekte",
    title: "Unternehmensprodukte, intelligente Plattformen und digitale Erlebnisse",
    description: "Eine Auswahl von Produkten, die ich für Unternehmens-Dashboards, Biometrie- und Identitätsplattformen, KI-Anwendungen, Workflow-Systeme und Entwicklerwerkzeuge entworfen und gebaut habe – mit skalierbarer Frontend-Architektur und durchdachten, leistungsstarken Nutzererlebnissen.",
    details: ["UAE ICP Dashboard: Mandantenfähiges RHServ-Monitoring für Banken, Telekommunikation und Partner", "Kurier-Dashboard: Lieferungen zuweisen, live verfolgen und per Gesichtserkennung verifizieren", "Dashboard v2: Migration eines Angular-Dashboards zu Next.js und TypeScript", "KI-Chatbots und Echtzeit-Monitoring für Unfallbewertung", "Loyalty Platform: leistungsstarke Next.js-App zur Kundenbindung", "Get-Life: dynamische UI-Komponenten für GetLife Insurance UK", "US-Versicherungsplattform: Oberflächen für ein führendes Versicherungsunternehmen", "Portfolio: interaktives, scrollgesteuertes Portfolio"],
    cta: "Projektdetails",
    projects: [
      { title: "UAE ICP Dashboard", description: "Ein mandantenfähiges RHServ-Dashboard für UAE ICP – ein Zugang für mehr als 50 Banken, Telekommunikationsunternehmen und Partner – in sehr kurzer Zeit umgesetzt.", category: "Dashboards" },
      { title: "Kurier-Monitoring-Dashboard", description: "Echtzeit-Dashboard für Lieferungen: Auftrag einem Kurier zuweisen, die Fahrt live verfolgen, Identität per Gesichtserkennung (KYC) prüfen und bis zur Zustellung nachverfolgen.", category: "Dashboards" },
      { title: "Enterprise Dashboard – Transaktions- und Umsatzmonitoring", description: "Mandantenfähige Echtzeit-Analysen für Transaktionen, Umsätze und erweiterte Berichte.", category: "Dashboards" },
      { title: "Telekommunikations-Dashboard", description: "Echtzeit-Monitoring für Telekommunikationstransaktionen, Verkaufs- und Umsatztrends sowie operative Kennzahlen.", category: "Dashboards" },
      { title: "Biometrische Identitäts- und Erkennungsplattform", description: "KI-gestützte Gesichtserkennung mit Echtzeit-Monitoring, Computer-Vision-Integrationen und moderner UI/UX.", category: "KI/ML" },
      { title: "KI-gestützter visueller Assistent", description: "Echtzeit-Dashboard zur automatisierten Unfallbewertung mit Computer Vision und visueller Berichterstattung.", category: "KI/ML" },
      { title: "Mandanten- und Konfigurationsplattform", description: "Dynamische Plattform für Onboarding, Konfigurations-Workflows und rollenbasierte Zugriffssteuerung.", category: "Unternehmen" },
      { title: "KI-Chatbot- und Monitoringsysteme", description: "KI-Chatbots kombiniert mit Echtzeit-Monitoring für operative Berichte.", category: "Produktivität" },
      { title: "Lebenslauf- und Karrierewerkzeuge", description: "ATS-freundlicher Lebenslauf-Editor mit Live-Bearbeitung, Styling, Vorschau sowie PDF- und TeX-Export.", category: "Werkzeuge" },
    ],
  },
  experience: {
    eyebrow: "04 / Erfahrung",
    title: "Berufserfahrung in den VAE und Indien",
    description: "Nachweisbare Erfolge bei Frontend-Lösungen für biometrische Systeme, große SaaS-Plattformen, Unternehmensanwendungen und wiederverwendbare Komponentenbibliotheken.",
    details: ["Emirates Face Recognition, Application Developer, seit Nov. 2024, Abu Dhabi", "EFR: biometrische Gesichtserkennungsplattform für Behörden- und Unternehmenskunden in den VAE; initiale Bundle-Größe um über 30 % reduziert; wiederverwendbare React-Komponentenbibliothek und Design Tokens", "Epixel Solutions, Development Team Lead, Nov. 2022 bis Mai 2024, Kochi", "Epixel: Frontend-Team mit 5+ Entwicklern für Retyn, eine SaaS-Plattform mit Tausenden gleichzeitigen Nutzern geleitet; Jenkins-CI verkürzte Regressionszyklen um ~40 %; Mentoring und Coding-Standards", "Aspire Systems, Software Engineer, Nov. 2020 bis Okt. 2022, Kochi: React/Next.js-Neuentwicklung der Altanwendung eines US-Versicherers (WCAG 2.1 AA); über 80 % Testabdeckung der Kernmodule", "Uvionics Tech India, UI Developer, Aug. 2018 bis Nov. 2020, Koratty: industrielle IoT-Dashboards mit Echtzeit-Sensordaten, Diagrammen und Alarmen in React"],
    cta: "Zeitleiste ansehen",
    timeline: [
      { role: "Application Developer", period: "Nov. 2024 – heute", location: "Abu Dhabi", summary: "Frontend einer biometrischen Gesichtserkennungsplattform für Behörden- und Unternehmenskunden in den VAE: mandantenfähige Dashboards, Echtzeit-Monitoring und eine gemeinsame React-Komponentenbibliothek.", highlights: ["Initiale Bundle-Größe durch Code-Splitting, Lazy Loading und Memoisierung um über 30 % reduziert.", "Mandantenfähige Dashboards für 50+ Mandanten aus einer Anwendung, mit biometrischem Transaktionsmonitoring in Echtzeit.", "Wiederverwendbare React-Komponentenbibliotheken und Design Tokens für mehrere Produktoberflächen entworfen.", "Echtzeit-Datenströme und REST-APIs mit robuster Fehlerbehandlung und optimistischer UI integriert."] },
      { role: "Development Team Lead", period: "Nov. 2022 – Mai 2024", location: "Kochi", summary: "Leitung eines Frontend-Teams mit 5+ Entwicklern für Retyn, eine große Plattform für Kundenbeziehungen mit gestuften Zugriffsrechten über drei Hierarchieebenen und Tausenden gleichzeitigen Nutzern.", highlights: ["Jenkins-CI für Linting, Unit-Tests und Build-Prüfung eingeführt und Regressionszyklen um ~40 % verkürzt.", "Frontend-Architektur verantwortet: Redux-Toolkit-State, Routing-Konventionen und gemeinsames Komponentensystem.", "Kritische Dashboard-Module in Next.js (SSR und SSG) neu gebaut, mit besserem SEO und schnellerer Time-to-Interactive.", "Code-Reviews geleitet, Coding-Standards gesetzt und Entwickler in TypeScript und Testing begleitet."] },
      { role: "Software Engineer", period: "Nov. 2020 – Okt. 2022", location: "Kochi", summary: "React-Unternehmensanwendungen für internationale Kunden, darunter die Frontend-Neuentwicklung der Altanwendung eines US-Versicherers.", highlights: ["Frontend-Neuentwicklung der Altanwendung eines US-Versicherers in React und Next.js geleitet, nach WCAG 2.1 AA.", "Unit- und Integrationstestabdeckung der Kernmodule mit Jest und React Testing Library über 80 % gehalten.", "Wiederverwendbare Material-UI-Komponenten gebaut, die die Feature-Entwicklung projektübergreifend beschleunigten."] },
      { role: "UI Developer", period: "Aug. 2018 – Nov. 2020", location: "Koratty", summary: "Responsive Weboberflächen für industrielle IoT-Dashboards, vom Design-Entwurf bis zu React.", highlights: ["Echtzeit-Sensordaten, Diagramme und Alarme aus REST-APIs in React dargestellt.", "Mit Embedded-Entwicklern sichergestellt, dass die UI den Gerätezustand korrekt abbildet.", "UI/UX-Entwürfe in Photoshop und Illustrator gestaltet und anschließend umgesetzt."] },
    ],
  },
  contact: {
    eyebrow: "05 / Kontakt",
    title: "Du suchst einen Senior oder Lead Frontend Engineer? Lass uns sprechen.",
    description: "Ich bin offen für Senior- und Lead-Frontend-Rollen sowie für Dashboard- und Web-App-Projekte. Ich lebe in Abu Dhabi. Ruf an, schreib eine E-Mail oder eine Nachricht auf LinkedIn – mein Lebenslauf ist einen Klick entfernt.",
    details: ["E-Mail: umarsuhail112@gmail.com", "Telefon: +971 551 912 074", "Telefon: +971 568 323 258", "Telefon: +91 949 765 6243", "LinkedIn: linkedin.com/in/umar-suhail", "GitHub: github.com/umarsuhail", "Instagram: instagram.com/umarsuhail__", "Werte: Innovation, Zusammenarbeit, Exzellenz, Lernen", "Interessen: Cricket, Musik, Fotografie"],
    cta: "Kontakt aufnehmen",
  },
};

const ar: Record<string, CardCopy> = {
  home: {
    eyebrow: "01 / مرحباً",
    title: "",
    description: "مرحباً، أنا عمر سهيل، مطوّر واجهات أمامية أول أمتلك أكثر من سبع سنوات من الخبرة في بناء تطبيقات ويب حديثة وقابلة للتوسع. تشمل خبرتي تطوير الواجهات الأمامية وهندسة التطبيقات وهندسة واجهات المستخدم وبناء تجارب رقمية تفاعلية قائمة على البيانات باستخدام مجموعة واسعة من التقنيات والأدوات الحديثة. أستمتع بتحويل الأفكار المعقدة إلى منتجات سهلة الاستخدام وعالية الأداء، من لوحات معلومات المؤسسات وتطبيقات الأعمال إلى التجارب التفاعلية المدعومة بالذكاء الاصطناعي. أهلاً بك في معرض أعمالي. استكشف أعمالي وتعرّف إلى ما بنيته.",
    details: ["مطوّر Next.js وواجهات أمامية في أبوظبي", "من مدينة ثريسور في كيرالا", "متخصص في تصميم UI/UX وهندسة الواجهات الأمامية", "يُبحث عنه أيضاً باسم Umer Suhail وOmer Suhail وUmar Sohail", "الأرقام: أكثر من 8 سنوات خبرة، وأكثر من 6 مشاريع، وأكثر من مليون معاملة مراقبة، وأكثر من 50 إعداداً للمستأجرين"],
    cta: "تفاصيل الملف الشخصي",
  },
  skills: {
    eyebrow: "02 / المهارات",
    title: "React وNext.js وTypeScript وتصميم UI/UX والأداء",
    description: "أتخصص في هندسة واجهات أمامية عالية الأداء باستخدام React وNext.js وTypeScript وRedux Toolkit وTailwind CSS، وأصمم الواجهات من البداية إلى النهاية في Figma وحزمة Adobe Creative Suite، وأكملها في الخلفية باستخدام Node.js وMongoDB.",
    details: ["React JS — خبير", "Next.js — خبير", "TypeScript — خبير", "JavaScript — خبير", "HTML5 — خبير", "CSS3 — خبير", "Tailwind CSS — خبير", "Redux — خبير", "Zustand — خبير", "Material-UI — خبير", "Figma — خبير", "Adobe Photoshop — خبير", "Adobe Illustrator — خبير", "Adobe Premiere Pro — متوسط", "Adobe After Effects — متوسط", "Node.js — متوسط", "MongoDB — متوسط", "Git — متوسط", "Docker — متوسط"],
    cta: "تفاصيل المهارات",
  },
  projects: {
    eyebrow: "03 / المشاريع",
    title: "منتجات مؤسسات ومنصات ذكية وتجارب رقمية",
    description: "مجموعة من المنتجات التي صممتها وبنيتها، تشمل لوحات معلومات المؤسسات ومنصات الهوية والقياسات الحيوية وتطبيقات الذكاء الاصطناعي وأنظمة سير العمل وأدوات المطورين، وتجمع بين هندسة واجهات قابلة للتوسع وتجارب استخدام مدروسة وعالية الأداء.",
    details: ["لوحة UAE ICP: مراقبة RHServ متعددة المستأجرين للبنوك والاتصالات والشركاء", "لوحة مراقبة التوصيل: إسناد الشحنات ومتابعتها مباشرة والتحقق بالتعرّف على الوجه", "لوحة المعلومات v2: ترحيل نظام Angular قديم إلى Next.js وTypeScript", "روبوتات محادثة بالذكاء الاصطناعي ومراقبة فورية لتقييم الحوادث", "منصة ولاء عالية الأداء مبنية بـ Next.js", "Get-Life: مكونات وصفحات ديناميكية لشركة GetLife Insurance UK", "منصة تأمين أمريكية: مكونات وصفحات لشركة تأمين رائدة", "معرض الأعمال: تجربة تفاعلية تعتمد على التمرير"],
    cta: "تفاصيل المشاريع",
    projects: [
      { title: "لوحة معلومات UAE ICP", description: "لوحة RHServ متعددة المستأجرين لـ UAE ICP، بمدخل واحد لأكثر من 50 بنكاً وشركة اتصالات وشريكاً، أُنجزت خلال وقت قصير جداً.", category: "لوحات المعلومات" },
      { title: "لوحة مراقبة التوصيل", description: "لوحة فورية لعمليات التوصيل: إسناد المهمة إلى مندوب، ومتابعة رحلته مباشرة، والتحقق من الهوية عبر KYC بالتعرّف على الوجه، وتتبعها حتى التسليم.", category: "لوحات المعلومات" },
      { title: "لوحة المؤسسات لمراقبة المعاملات والإيرادات", description: "تحليلات متعددة المستأجرين لمراقبة المعاملات والإيرادات والتقارير المتقدمة في الوقت الفعلي.", category: "لوحات المعلومات" },
      { title: "لوحة مراقبة معاملات الاتصالات", description: "مراقبة فورية لحجم المعاملات واتجاهات المبيعات والإيرادات ومؤشرات الأداء التشغيلية.", category: "لوحات المعلومات" },
      { title: "منصة الهوية والتعرّف الحيوي", description: "نظام تعرّف على الوجوه بالذكاء الاصطناعي مع مراقبة فورية وتكاملات رؤية حاسوبية وواجهة حديثة.", category: "الذكاء الاصطناعي" },
      { title: "مساعد بصري بالذكاء الاصطناعي", description: "لوحة مراقبة فورية للتقييم الآلي للحوادث تجمع بين الرؤية الحاسوبية والتقارير البصرية.", category: "الذكاء الاصطناعي" },
      { title: "منصة إدارة المستأجرين والإعدادات", description: "منصة ديناميكية لضم المستأجرين وسير عمل الإعدادات وإدارة الوصول حسب الأدوار.", category: "المؤسسات" },
      { title: "أنظمة المحادثة والمراقبة بالذكاء الاصطناعي", description: "واجهات محادثة ذكية مع لوحة مراقبة فورية للتقارير التشغيلية.", category: "الإنتاجية" },
      { title: "أدوات السيرة الذاتية والمسار المهني", description: "منشئ سيرة ذاتية متوافق مع ATS يدعم التحرير والتنسيق والمعاينة والتصدير إلى PDF وTeX.", category: "الأدوات" },
    ],
  },
  experience: {
    eyebrow: "04 / الخبرة",
    title: "خبرة مهنية في الإمارات والهند",
    description: "سجل من تقديم حلول واجهات أمامية مؤثرة عبر أنظمة القياسات الحيوية ومنصات SaaS الكبيرة وتطبيقات المؤسسات ومكتبات مكونات واجهة قابلة لإعادة الاستخدام.",
    details: ["Emirates Face Recognition، مطوّر تطبيقات، منذ نوفمبر 2024، أبوظبي", "EFR: منصة تعرّف حيوي على الوجه لعملاء حكوميين ومؤسسات في الإمارات؛ تقليص حجم الحزمة الأولية بأكثر من 30%؛ مكتبة مكونات React ورموز تصميم قابلة لإعادة الاستخدام", "Epixel Solutions، قائد فريق التطوير، نوفمبر 2022 إلى مايو 2024، كوتشي", "Epixel: قيادة فريق واجهات من أكثر من 5 مهندسين لمنصة Retyn، وهي منصة SaaS تخدم آلاف المستخدمين المتزامنين؛ تقليص دورات الانحدار بنحو 40% عبر Jenkins CI؛ توجيه المطورين ووضع المعايير", "Aspire Systems، مهندس برمجيات، نوفمبر 2020 إلى أكتوبر 2022، كوتشي: قيادة إعادة بناء تطبيق قديم لشركة تأمين أمريكية بـ React وNext.js وفق WCAG 2.1 AA؛ تغطية اختبارات تفوق 80%", "Uvionics Tech India، مطوّر واجهات، أغسطس 2018 إلى نوفمبر 2020، كوراتي: لوحات IoT صناعية ببيانات حساسات ورسوم بيانية وتنبيهات فورية في React"],
    cta: "عرض المسار المهني",
    timeline: [
      { role: "مطوّر تطبيقات", period: "نوفمبر 2024 – حتى الآن", location: "أبوظبي", summary: "الواجهة الأمامية لمنصة تعرّف حيوي على الوجه يستخدمها عملاء حكوميون ومؤسسات في الإمارات: لوحات متعددة المستأجرين ومراقبة فورية ومكتبة مكونات React مشتركة.", highlights: ["تقليص حجم الحزمة الأولية بأكثر من 30% عبر تقسيم الشفرة والتحميل الكسول والتخزين المؤقت للنتائج.", "لوحات متعددة المستأجرين تخدم أكثر من 50 مستأجراً من تطبيق واحد، مع مراقبة فورية للمعاملات الحيوية.", "تصميم مكتبات مكونات React ورموز تصميم قابلة لإعادة الاستخدام عبر واجهات المنتج.", "دمج تدفقات البيانات الفورية وواجهات REST مع معالجة قوية للأخطاء وواجهة متفائلة."] },
      { role: "قائد فريق التطوير", period: "نوفمبر 2022 – مايو 2024", location: "كوتشي", summary: "قيادة فريق واجهات أمامية من أكثر من 5 مهندسين لمنصة Retyn، وهي منصة كبيرة لإدارة علاقات العملاء بمستويات وصول متدرجة عبر ثلاثة مستويات هرمية، تخدم آلاف المستخدمين المتزامنين.", highlights: ["إدخال Jenkins CI للتدقيق واختبارات الوحدات والتحقق من البناء، ما قلّص دورات الانحدار بنحو 40%.", "تولّي هندسة الواجهة: إدارة الحالة بـ Redux Toolkit وأعراف التوجيه ونظام المكونات المشترك.", "إعادة بناء وحدات لوحات حيوية بـ Next.js (SSR وSSG) لتحسين SEO وسرعة التفاعل.", "إدارة مراجعات الشفرة ووضع معايير البرمجة وتوجيه المطورين في TypeScript والاختبارات."] },
      { role: "مهندس برمجيات", period: "نوفمبر 2020 – أكتوبر 2022", location: "كوتشي", summary: "تطبيقات React للمؤسسات لعملاء دوليين، منها إعادة بناء الواجهة الأمامية لتطبيق قديم لشركة تأمين أمريكية.", highlights: ["قيادة إعادة بناء الواجهة الأمامية لتطبيق قديم لشركة تأمين أمريكية بـ React وNext.js وفق WCAG 2.1 AA.", "الحفاظ على تغطية اختبارات تفوق 80% للوحدات الأساسية باستخدام Jest وReact Testing Library.", "بناء مكونات Material-UI قابلة لإعادة الاستخدام سرّعت تسليم الميزات عبر المشاريع."] },
      { role: "مطوّر واجهات", period: "أغسطس 2018 – نوفمبر 2020", location: "كوراتي", summary: "واجهات ويب متجاوبة للوحات IoT الصناعية، من نماذج التصميم إلى React.", highlights: ["عرض بيانات الحساسات والرسوم البيانية والتنبيهات الفورية من واجهات REST في React.", "العمل مع مهندسي الأنظمة المدمجة لتعكس الواجهة حالة الأجهزة بدقة.", "تصميم نماذج UI/UX في Photoshop وIllustrator ثم بناؤها."] },
    ],
  },
  contact: {
    eyebrow: "05 / التواصل",
    title: "تبحث عن مهندس واجهات أمامية أول أو قائد؟ لنتحدث.",
    description: "أنا منفتح على أدوار الواجهات الأمامية الأولى والقيادية، وعلى مشاريع لوحات المعلومات وتطبيقات الويب. أقيم في أبوظبي. اتصل بي أو راسلني عبر البريد الإلكتروني أو LinkedIn، وسيرتي الذاتية على بُعد نقرة واحدة.",
    details: ["البريد الإلكتروني: umarsuhail112@gmail.com", "الهاتف: +971 551 912 074", "الهاتف: +971 568 323 258", "الهاتف: +91 949 765 6243", "LinkedIn: linkedin.com/in/umar-suhail", "GitHub: github.com/umarsuhail", "Instagram: instagram.com/umarsuhail__", "القيم: الابتكار والتعاون والتميّز والتعلّم", "الاهتمامات: الكريكيت والموسيقى والتصوير"],
    cta: "تواصل معي",
  },
};

const translations: Partial<Record<Locale, Record<string, CardCopy>>> = { de, ar };

export function getLocalizedCards(locale: Locale): FlightCard[] {
  const localeCards = translations[locale];
  if (!localeCards) return cards;

  return cards.map((card) => {
    const copy = localeCards[card.id];
    if (!copy) return card;
    return {
      ...card,
      ...copy,
      projects: card.projects?.map((project, index) => ({
        ...project,
        ...(copy.projects?.[index] ?? {}),
      })),
      timeline: card.timeline?.map((job, index) => ({
        ...job,
        ...(copy.timeline?.[index] ?? {}),
      })),
    };
  });
}

export function getLocalizedContactMethods(locale: Locale) {
  const email = locale === "de" ? "E-Mail" : locale === "ar" ? "البريد الإلكتروني" : "Email";
  const phone = locale === "de" ? "Telefon" : locale === "ar" ? "الهاتف" : "Phone";
  return contactMethods.map((method) => ({
    ...method,
    label: method.label === "Email" ? email : method.label === "Phone" ? phone : method.label,
  }));
}
