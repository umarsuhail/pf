import type { Locale } from "./config";

// Copy for the two pages that sit outside the flight: /dashboards (what a
// client can hire Umar for) and /about. Kept out of messages.ts because that
// file is shipped to the browser on every route and only these pages read it.
//
// Every claim here traces back to profile.ts, sections.ts or resume.tex.
// Keep it that way: no invented clients, numbers, prices or timelines.

type Item = { title: string; body: string };

export type DashboardsCopy = {
  metaTitle: string;
  metaDescription: string;
  title: string;
  lead: string;
  start: string;
  whatsapp: string;
  imageAlt: string;
  stats: { value: string; label: string }[];
  layersTitle: string;
  layersLead: string;
  layers: (Item & { tools: string[] })[];
  workTitle: string;
  work: Item[];
  allWork: string;
  faqTitle: string;
  faq: { question: string; answer: string }[];
  formTitle: string;
  formLead: string;
  form: {
    phone: string;
    email: string;
    message: string;
    required: string;
    submit: string;
  };
  aboutLink: string;
};

export type AboutCopy = {
  metaTitle: string;
  metaDescription: string;
  title: string;
  lead: string;
  portraitAlt: string;
  dashboardsLink: string;
  contactLink: string;
  storyTitle: string;
  story: (Item & { period: string })[];
  skillsTitle: string;
  skills: Item[];
  personalTitle: string;
  personal: string;
};

export const PROJECT_WHATSAPP_URL = "https://wa.me/971568323258";

const layerTools = [
  ["React", "Next.js", "TypeScript", "Tailwind CSS"],
  ["Node.js", "Next.js", "REST"],
  ["MongoDB"],
  ["Docker", "IIS"],
];

const withTools = (layers: Item[]) =>
  layers.map((layer, index) => ({ ...layer, tools: layerTools[index] ?? [] }));

const enDashboards: DashboardsCopy = {
  metaTitle: "Dashboard Development, Frontend and Backend | Umar Suhail, Abu Dhabi",
  metaDescription:
    "Need a dashboard with a backend? Umar Suhail builds admin panels, analytics and monitoring dashboards with React, Next.js, Node.js and MongoDB. Based in Abu Dhabi, UAE.",
  title: "Dashboards, built with the backend behind them",
  lead:
    "I'm Umar Suhail, a developer in Abu Dhabi. I build admin panels, reporting tools and live monitoring dashboards: the screens your team uses, the API that feeds them and the database underneath.",
  start: "Tell me about your dashboard",
  whatsapp: "Message me on WhatsApp",
  imageAlt: "UAE ICP dashboard showing tenants, transaction trends and success rates",
  stats: [
    { value: "7+", label: "years building web applications" },
    { value: "50+", label: "tenants served from one dashboard" },
    { value: "1M+", label: "transactions monitored" },
  ],
  layersTitle: "What I build",
  layersLead: "You can hand me the whole thing, or only the parts you are missing.",
  layers: withTools([
    {
      title: "The screens",
      body: "Charts, sortable tables, filters, comparison views and KPIs, designed around the questions your team asks every day.",
    },
    {
      title: "The API",
      body: "Server routes that fetch and prepare the data. Exports and other heavy work run on the server, so the dashboard stays quick.",
    },
    {
      title: "Data and access",
      body: "A new database, or a connection to the system you already have. Roles and permissions decide who sees what, and each tenant's data stays separate.",
    },
    {
      title: "Getting it live",
      body: "Deployed in containers, or on a server inside your own network if the data can't leave it.",
    },
  ]),
  workTitle: "Dashboards I've worked on",
  work: [
    {
      title: "UAE ICP dashboard",
      body: "One application for 50+ banks, telecoms and partners. Each tenant monitors its own transactions, with its data kept separate from the rest.",
    },
    {
      title: "Courier monitoring",
      body: "Dispatchers assign a delivery to a courier and follow the journey live until it is delivered. Face recognition KYC confirms identity along the way.",
    },
    {
      title: "Transaction and revenue monitoring",
      body: "I led the move from a legacy Angular dashboard to Next.js, with role-based access, KYC workflows, billing analytics and server-side APIs for exports.",
    },
    {
      title: "Telecom onboarding analytics",
      body: "Interactive charts, multi-dimension filters and side-by-side comparison, deployed on-premise for networks with no internet access.",
    },
    {
      title: "This website",
      body: "The contact form and the assistant here run on API routes I wrote, with MongoDB storing the enquiries.",
    },
  ],
  allWork: "See all projects",
  faqTitle: "Common questions",
  faq: [
    {
      question: "Do you build the backend too?",
      answer:
        "Yes. For a new dashboard I build the API and database together with the screens, using Node.js and MongoDB. If you already have a backend, I connect the dashboard to it through its API.",
    },
    {
      question: "Can you replace our old dashboard?",
      answer:
        "Yes. I led the migration of a multi-tenant Angular dashboard to Next.js and TypeScript, so I know what moving a system people already depend on involves.",
    },
    {
      question: "Can each client or branch see only its own data?",
      answer:
        "Yes. I've worked on a dashboard that serves 50+ tenants from one application, with separate data and separate users for each.",
    },
    {
      question: "Can it run inside our own network?",
      answer:
        "Yes. I've delivered a telecom dashboard on-premise for an environment with no internet access.",
    },
    {
      question: "What will it cost?",
      answer:
        "It depends on the number of screens, data sources and user roles. Send me a rough idea of those three and we can work out the scope.",
    },
  ],
  formTitle: "Tell me about your dashboard",
  formLead: "A few lines are enough. Leave a phone number or an email so I can reply.",
  form: {
    phone: "Phone number",
    email: "Email",
    message: "What should it show, and where is the data today?",
    required: "Please enter your name and a phone number or email.",
    submit: "Send enquiry",
  },
  aboutLink: "More about me",
};

const enAbout: AboutCopy = {
  metaTitle: "About Umar Suhail, Dashboard and Web App Developer in Abu Dhabi",
  metaDescription:
    "Umar Suhail is a developer from Thrissur, Kerala, based in Abu Dhabi. 7+ years of web applications, from IoT sensor dashboards to multi-tenant biometric monitoring.",
  title: "I'm Umar. I turn business data into dashboards people can use.",
  lead:
    "I'm a software developer from Thrissur, Kerala, living in Abu Dhabi. I've been building web applications for more than seven years, and dashboards have been there from the start: sensor readings in my first job, biometric transactions today.",
  portraitAlt: "Portrait of Umar Suhail",
  dashboardsLink: "Need a dashboard?",
  contactLink: "Get in touch",
  storyTitle: "How I got here",
  story: [
    {
      period: "2018 – 2020",
      title: "Uvionics Tech, Koratty",
      body: "I started as a UI developer on industrial IoT dashboards, showing live sensor data, charts and alerts in the browser.",
    },
    {
      period: "2020 – 2022",
      title: "Aspire Systems, Kochi",
      body: "I built React applications for enterprise clients and led the frontend rebuild of a U.S. insurer's legacy system.",
    },
    {
      period: "2022 – 2024",
      title: "Epixel Solutions, Kochi",
      body: "I led a frontend team of more than five engineers on MLM software, and rebuilt its critical dashboard modules in Next.js.",
    },
    {
      period: "2024 – now",
      title: "Emirates Face Recognition, Abu Dhabi",
      body: "I work on biometric platforms and the dashboards that monitor them, including one that serves 50+ tenants from a single application.",
    },
  ],
  skillsTitle: "What I bring to a project",
  skills: [
    {
      title: "Frontend",
      body: "My deepest skill. React, Next.js and TypeScript, with attention to speed and accessibility.",
    },
    {
      title: "Backend",
      body: "APIs and data storage with Node.js and MongoDB, so a dashboard can arrive as one working product.",
    },
    {
      title: "Design",
      body: "I design in Figma before I build, and I'm a certified graphic designer.",
    },
  ],
  personalTitle: "Away from work",
  personal: "Cricket, music and photography.",
};

const deDashboards: DashboardsCopy = {
  metaTitle: "Dashboard-Entwicklung, Frontend und Backend | Umar Suhail, Abu Dhabi",
  metaDescription:
    "Du brauchst ein Dashboard mit Backend? Umar Suhail entwickelt Admin-Panels, Analyse- und Monitoring-Dashboards mit React, Next.js, Node.js und MongoDB. Standort: Abu Dhabi.",
  title: "Dashboards, samt dem Backend dahinter",
  lead:
    "Ich bin Umar Suhail, Entwickler in Abu Dhabi. Ich baue Admin-Panels, Reporting-Tools und Live-Monitoring: die Oberflächen für dein Team, die API, die sie versorgt, und die Datenbank darunter.",
  start: "Erzähl mir von deinem Dashboard",
  whatsapp: "Per WhatsApp schreiben",
  imageAlt: "UAE-ICP-Dashboard mit Mandanten, Transaktionsverlauf und Erfolgsquoten",
  stats: [
    { value: "7+", label: "Jahre Erfahrung mit Webanwendungen" },
    { value: "50+", label: "Mandanten in einem Dashboard" },
    { value: "1 Mio.+", label: "überwachte Transaktionen" },
  ],
  layersTitle: "Was ich baue",
  layersLead: "Du kannst mir das Ganze übergeben oder nur die Teile, die dir fehlen.",
  layers: withTools([
    {
      title: "Die Oberfläche",
      body: "Diagramme, sortierbare Tabellen, Filter, Vergleichsansichten und Kennzahlen, ausgerichtet an den Fragen, die dein Team täglich stellt.",
    },
    {
      title: "Die API",
      body: "Server-Routen, die Daten abrufen und aufbereiten. Exporte und andere aufwendige Aufgaben laufen auf dem Server, damit das Dashboard schnell bleibt.",
    },
    {
      title: "Daten und Zugriff",
      body: "Eine neue Datenbank oder die Anbindung an dein bestehendes System. Rollen und Rechte regeln, wer was sieht, und die Daten jedes Mandanten bleiben getrennt.",
    },
    {
      title: "Der Betrieb",
      body: "Bereitgestellt in Containern oder auf einem Server in deinem eigenen Netzwerk, wenn die Daten es nicht verlassen dürfen.",
    },
  ]),
  workTitle: "Dashboards, an denen ich gearbeitet habe",
  work: [
    {
      title: "UAE ICP Dashboard",
      body: "Eine Anwendung für mehr als 50 Banken, Telekommunikationsunternehmen und Partner. Jeder Mandant überwacht seine eigenen Transaktionen, getrennt von allen anderen.",
    },
    {
      title: "Kurier-Monitoring",
      body: "Lieferungen werden einem Kurier zugewiesen und live verfolgt, mit KYC-Prüfung per Gesichtserkennung auf dem Weg bis zur Zustellung.",
    },
    {
      title: "Transaktions- und Umsatzmonitoring",
      body: "Ich habe die Migration eines alten Angular-Dashboards zu Next.js geleitet, mit rollenbasiertem Zugriff, KYC-Workflows, Abrechnungsanalysen und serverseitigen APIs für Exporte.",
    },
    {
      title: "Analysen für das Telekom-Onboarding",
      body: "Interaktive Diagramme, mehrdimensionale Filter und direkter Vergleich, lokal betrieben in Netzwerken ohne Internetzugang.",
    },
    {
      title: "Diese Website",
      body: "Kontaktformular und Assistent laufen hier über API-Routen, die ich geschrieben habe. Die Anfragen speichert MongoDB.",
    },
  ],
  allWork: "Alle Projekte ansehen",
  faqTitle: "Häufige Fragen",
  faq: [
    {
      question: "Baust du auch das Backend?",
      answer:
        "Ja. Bei einem neuen Dashboard baue ich API und Datenbank zusammen mit der Oberfläche, mit Node.js und MongoDB. Wenn du schon ein Backend hast, binde ich das Dashboard über dessen API an.",
    },
    {
      question: "Kannst du unser altes Dashboard ersetzen?",
      answer:
        "Ja. Ich habe die Migration eines mandantenfähigen Angular-Dashboards zu Next.js und TypeScript geleitet und weiß, was es bedeutet, ein System umzuziehen, auf das sich Menschen bereits verlassen.",
    },
    {
      question: "Kann jeder Kunde oder Standort nur die eigenen Daten sehen?",
      answer:
        "Ja. Ich habe an einem Dashboard gearbeitet, das mehr als 50 Mandanten in einer Anwendung bedient, jeweils mit getrennten Daten und getrennten Benutzern.",
    },
    {
      question: "Kann es in unserem eigenen Netzwerk laufen?",
      answer:
        "Ja. Ich habe ein Telekom-Dashboard lokal in einer Umgebung ohne Internetzugang ausgeliefert.",
    },
    {
      question: "Was kostet das?",
      answer:
        "Das hängt von der Anzahl der Ansichten, Datenquellen und Benutzerrollen ab. Schick mir dazu eine grobe Vorstellung, dann können wir den Umfang klären.",
    },
  ],
  formTitle: "Erzähl mir von deinem Dashboard",
  formLead: "Ein paar Zeilen genügen. Hinterlass eine Telefonnummer oder E-Mail-Adresse, damit ich antworten kann.",
  form: {
    phone: "Telefonnummer",
    email: "E-Mail",
    message: "Was soll es zeigen, und wo liegen die Daten heute?",
    required: "Bitte gib deinen Namen und eine Telefonnummer oder E-Mail-Adresse ein.",
    submit: "Anfrage senden",
  },
  aboutLink: "Mehr über mich",
};

const deAbout: AboutCopy = {
  metaTitle: "Über Umar Suhail, Entwickler für Dashboards und Web-Apps in Abu Dhabi",
  metaDescription:
    "Umar Suhail ist Entwickler aus Thrissur, Kerala, und lebt in Abu Dhabi. Über 7 Jahre Webanwendungen, von IoT-Sensor-Dashboards bis zu mandantenfähigem Biometrie-Monitoring.",
  title: "Ich bin Umar. Ich mache aus Geschäftsdaten Dashboards, mit denen man arbeiten kann.",
  lead:
    "Ich bin Softwareentwickler aus Thrissur, Kerala, und lebe in Abu Dhabi. Seit mehr als sieben Jahren entwickle ich Webanwendungen, und Dashboards waren von Anfang an dabei: Sensordaten im ersten Job, biometrische Transaktionen heute.",
  portraitAlt: "Porträt von Umar Suhail",
  dashboardsLink: "Du brauchst ein Dashboard?",
  contactLink: "Kontakt aufnehmen",
  storyTitle: "Mein Weg hierher",
  story: [
    {
      period: "2018 – 2020",
      title: "Uvionics Tech, Koratty",
      body: "Angefangen habe ich als UI Developer für industrielle IoT-Dashboards, mit Live-Sensordaten, Diagrammen und Warnmeldungen im Browser.",
    },
    {
      period: "2020 – 2022",
      title: "Aspire Systems, Kochi",
      body: "Ich habe React-Anwendungen für Unternehmenskunden gebaut und den Frontend-Neubau des Altsystems eines US-Versicherers geleitet.",
    },
    {
      period: "2022 – 2024",
      title: "Epixel Solutions, Kochi",
      body: "Ich habe ein Frontend-Team mit mehr als fünf Entwicklern für MLM-Software geleitet und deren wichtigste Dashboard-Module in Next.js neu gebaut.",
    },
    {
      period: "2024 – heute",
      title: "Emirates Face Recognition, Abu Dhabi",
      body: "Ich arbeite an biometrischen Plattformen und den Dashboards, die sie überwachen. Eines davon bedient mehr als 50 Mandanten in einer einzigen Anwendung.",
    },
  ],
  skillsTitle: "Was ich in ein Projekt einbringe",
  skills: [
    {
      title: "Frontend",
      body: "Meine größte Stärke. React, Next.js und TypeScript, mit Blick auf Geschwindigkeit und Barrierefreiheit.",
    },
    {
      title: "Backend",
      body: "APIs und Datenspeicherung mit Node.js und MongoDB, damit ein Dashboard als ein fertiges Produkt ankommt.",
    },
    {
      title: "Design",
      body: "Ich gestalte in Figma, bevor ich baue, und bin zertifizierter Grafikdesigner.",
    },
  ],
  personalTitle: "Neben der Arbeit",
  personal: "Cricket, Musik und Fotografie.",
};

const arDashboards: DashboardsCopy = {
  metaTitle: "تطوير لوحات المعلومات، الواجهة والخلفية | عمر سهيل، أبوظبي",
  metaDescription:
    "هل تحتاج إلى لوحة معلومات مع نظام خلفي؟ يبني عمر سهيل لوحات الإدارة والتحليلات والمراقبة باستخدام React وNext.js وNode.js وMongoDB من أبوظبي، الإمارات.",
  title: "لوحات معلومات مع النظام الخلفي الذي يشغّلها",
  lead:
    "أنا عمر سهيل، مطوّر في أبوظبي. أبني لوحات الإدارة وأدوات التقارير ولوحات المراقبة المباشرة: الشاشات التي يستخدمها فريقك، وواجهة API التي تغذيها، وقاعدة البيانات التي تقف خلفها.",
  start: "حدّثني عن لوحتك",
  whatsapp: "راسلني عبر واتساب",
  imageAlt: "لوحة معلومات UAE ICP تعرض المستأجرين واتجاه المعاملات ومعدلات النجاح",
  stats: [
    { value: "+7", label: "سنوات في بناء تطبيقات الويب" },
    { value: "+50", label: "مستأجراً في لوحة واحدة" },
    { value: "+1M", label: "معاملة تمت مراقبتها" },
  ],
  layersTitle: "ما الذي أبنيه",
  layersLead: "يمكنك أن تسلّمني المشروع كاملاً، أو الأجزاء التي تنقصك فقط.",
  layers: withTools([
    {
      title: "الشاشات",
      body: "رسوم بيانية وجداول قابلة للفرز ومرشحات وعروض مقارنة ومؤشرات أداء، مصممة حول الأسئلة التي يطرحها فريقك كل يوم.",
    },
    {
      title: "واجهة API",
      body: "مسارات على الخادم تجلب البيانات وتجهزها. تعمل عمليات التصدير والمهام الثقيلة على الخادم لتبقى اللوحة سريعة.",
    },
    {
      title: "البيانات والصلاحيات",
      body: "قاعدة بيانات جديدة، أو ربط بالنظام الموجود لديك. تحدد الأدوار والصلاحيات من يرى ماذا، وتبقى بيانات كل مستأجر منفصلة.",
    },
    {
      title: "التشغيل",
      body: "نشر ضمن حاويات، أو على خادم داخل شبكتك إذا كان لا يُسمح للبيانات بمغادرتها.",
    },
  ]),
  workTitle: "لوحات معلومات عملت عليها",
  work: [
    {
      title: "لوحة معلومات UAE ICP",
      body: "تطبيق واحد لأكثر من 50 بنكاً وشركة اتصالات وشريكاً. يراقب كل مستأجر معاملاته الخاصة، وتبقى بياناته منفصلة عن غيره.",
    },
    {
      title: "مراقبة التوصيل",
      body: "تُسند كل شحنة إلى مندوب وتُتابع رحلته مباشرة، مع تحقق KYC بالتعرّف على الوجه وصولاً إلى التسليم.",
    },
    {
      title: "مراقبة المعاملات والإيرادات",
      body: "قدتُ ترحيل لوحة Angular قديمة إلى Next.js، مع وصول حسب الأدوار وسير عمل KYC وتحليلات للفوترة وواجهات API على الخادم لعمليات التصدير.",
    },
    {
      title: "تحليلات ضم عملاء الاتصالات",
      body: "رسوم بيانية تفاعلية ومرشحات متعددة الأبعاد ومقارنة جنباً إلى جنب، مع نشر داخلي لشبكات غير متصلة بالإنترنت.",
    },
    {
      title: "هذا الموقع",
      body: "يعمل نموذج التواصل والمساعد هنا عبر مسارات API كتبتها بنفسي، وتُحفظ الطلبات في MongoDB.",
    },
  ],
  allWork: "شاهد جميع المشاريع",
  faqTitle: "أسئلة شائعة",
  faq: [
    {
      question: "هل تبني النظام الخلفي أيضاً؟",
      answer:
        "نعم. في اللوحات الجديدة أبني واجهة API وقاعدة البيانات مع الشاشات، باستخدام Node.js وMongoDB. وإذا كان لديك نظام خلفي، أربط اللوحة به عبر واجهة API الخاصة به.",
    },
    {
      question: "هل يمكنك استبدال لوحتنا القديمة؟",
      answer:
        "نعم. قدتُ ترحيل لوحة Angular متعددة المستأجرين إلى Next.js وTypeScript، وأعرف ما يتطلبه نقل نظام يعتمد عليه الناس بالفعل.",
    },
    {
      question: "هل يمكن أن يرى كل عميل أو فرع بياناته فقط؟",
      answer:
        "نعم. عملت على لوحة تخدم أكثر من 50 مستأجراً من تطبيق واحد، لكل منهم بيانات ومستخدمون منفصلون.",
    },
    {
      question: "هل يمكن تشغيلها داخل شبكتنا؟",
      answer:
        "نعم. سلّمتُ لوحة لقطاع الاتصالات تعمل داخلياً في بيئة غير متصلة بالإنترنت.",
    },
    {
      question: "كم التكلفة؟",
      answer:
        "يعتمد ذلك على عدد الشاشات ومصادر البيانات وأدوار المستخدمين. أرسل لي فكرة تقريبية عنها لنحدد نطاق العمل معاً.",
    },
  ],
  formTitle: "حدّثني عن لوحتك",
  formLead: "تكفي بضعة أسطر. اترك رقم هاتف أو بريداً إلكترونياً لأتمكن من الرد.",
  form: {
    phone: "رقم الهاتف",
    email: "البريد الإلكتروني",
    message: "ما الذي يجب أن تعرضه اللوحة، وأين توجد البيانات اليوم؟",
    required: "يرجى إدخال اسمك ورقم هاتف أو بريد إلكتروني.",
    submit: "إرسال الطلب",
  },
  aboutLink: "المزيد عني",
};

const arAbout: AboutCopy = {
  metaTitle: "عن عمر سهيل، مطوّر لوحات معلومات وتطبيقات ويب في أبوظبي",
  metaDescription:
    "عمر سهيل مطوّر من ثريسور في كيرالا ويقيم في أبوظبي. أكثر من 7 سنوات في تطبيقات الويب، من لوحات مستشعرات إنترنت الأشياء إلى المراقبة الحيوية متعددة المستأجرين.",
  title: "أنا عمر. أحوّل بيانات الأعمال إلى لوحات معلومات سهلة الاستخدام.",
  lead:
    "أنا مطوّر برمجيات من ثريسور في كيرالا وأعيش في أبوظبي. أبني تطبيقات الويب منذ أكثر من سبع سنوات، وكانت لوحات المعلومات حاضرة منذ البداية: قراءات المستشعرات في وظيفتي الأولى، والمعاملات الحيوية اليوم.",
  portraitAlt: "صورة عمر سهيل",
  dashboardsLink: "هل تحتاج إلى لوحة معلومات؟",
  contactLink: "تواصل معي",
  storyTitle: "كيف وصلت إلى هنا",
  story: [
    {
      period: "2018 – 2020",
      title: "Uvionics Tech، كوراتي",
      body: "بدأت مطوّر واجهات للوحات إنترنت الأشياء الصناعية، أعرض بيانات المستشعرات المباشرة والرسوم البيانية والتنبيهات في المتصفح.",
    },
    {
      period: "2020 – 2022",
      title: "Aspire Systems، كوتشي",
      body: "بنيت تطبيقات React لعملاء من المؤسسات، وقدتُ إعادة بناء واجهة نظام قديم لشركة تأمين أمريكية.",
    },
    {
      period: "2022 – 2024",
      title: "Epixel Solutions، كوتشي",
      body: "قدتُ فريق واجهات يضم أكثر من خمسة مهندسين لتطوير برامج MLM، وأعدتُ بناء وحدات لوحة المعلومات الأساسية باستخدام Next.js.",
    },
    {
      period: "2024 – الآن",
      title: "Emirates Face Recognition، أبوظبي",
      body: "أعمل على المنصات الحيوية ولوحات المعلومات التي تراقبها، ومنها لوحة تخدم أكثر من 50 مستأجراً من تطبيق واحد.",
    },
  ],
  skillsTitle: "ما الذي أقدمه للمشروع",
  skills: [
    {
      title: "الواجهة الأمامية",
      body: "أقوى مهاراتي. React وNext.js وTypeScript، مع اهتمام بالسرعة وسهولة الوصول.",
    },
    {
      title: "الخلفية",
      body: "واجهات API وتخزين البيانات باستخدام Node.js وMongoDB، لتصلك اللوحة منتجاً واحداً متكاملاً.",
    },
    {
      title: "التصميم",
      body: "أصمم في Figma قبل أن أبدأ البناء، وأحمل شهادة في التصميم الجرافيكي.",
    },
  ],
  personalTitle: "خارج العمل",
  personal: "الكريكيت والموسيقى والتصوير.",
};

export const dashboardsCopy: Record<Locale, DashboardsCopy> = {
  en: enDashboards,
  de: deDashboards,
  ar: arDashboards,
};

export const aboutCopy: Record<Locale, AboutCopy> = {
  en: enAbout,
  de: deAbout,
  ar: arAbout,
};
