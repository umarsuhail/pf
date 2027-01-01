import type { Locale } from "./config";
import { getYearsOfExperience } from "../data/profile";

// Counted from the career start date, so the copy cannot go stale the way a
// hard-coded "7+" did in search results.
const YEARS = getYearsOfExperience();

const en = {
  language: "Language",
  sections: {
    home: "Hello",
    skills: "Skills",
    projects: "Projects",
    experience: "Experience",
    contact: "Contact",
    dashboards: "Dashboards",
    about: "About",
  },
  common: {
    readMore: "Read more",
    showLess: "Show less",
    next: "Next",
    restart: "Restart",
    call: "Call",
    email: "Email",
    phone: "Phone",
    details: "Details",
    hide: "Hide",
    all: "All",
  },
  loader: {
    cabin: "Cabin systems",
    instruments: "Instruments",
    starChart: "Star chart",
    cleared: "Cleared for departure",
    loaded: "Loaded",
    loading: "Loading",
    line: "Loading his world. thanks for visiting.",
  },
  flight: {
    iBuild: "I build",
    phrases: ["live dashboards", "reliable apps", "modern products", "fast interfaces", "scalable systems", "clear experiences"],
    meta: ["Senior Frontend Engineer", `${YEARS}+ years · React & Next.js`, "Abu Dhabi · Open to senior & lead roles"],
    flyTo: "Fly to",
    thanks: "Thank you for flying",
    keepScrolling: "Keep scrolling to come back around",
    closing: "YOUR IMAGINATION, YOUR IDEAS AND VISION.",
    createdBy: "GET IT CREATED BY",
    toolkit: "Toolkit",
    aboutMe: "About me",
    needDashboard: "Need a dashboard?",
    nexus: "See my UI work: NEX.US",
    hireMe: "Hiring? Let's talk",
    resume: "Résumé (PDF)",
    contactMe: "Contact",
    whatsapp: "WhatsApp",
    quickContact: "Contact Umar Suhail",
  },
  navigation: {
    journeyMap: "Journey route map",
    otherSections: "Other sections",
    backToFlight: "Back to the flight",
    previous: "Previous",
    next: "Next",
    switchLanguage: "Change language",
  },
  home: {
    greeting: "Hi, I'm",
    role: "Senior Frontend Engineer",
    experience: `${YEARS}+ Years Experience`,
    intro:
      "I'm based in Abu Dhabi. I lead frontend development for enterprise web apps with React, Next.js and TypeScript, from accessible design systems to real-time biometric and operations dashboards.",
    viewWork: "View My Work",
    downloadCv: "Download CV",
    whatIDo: "What I Do",
    tech: "Tech I Work With",
    stats: ["Years Experience", "Projects Delivered", "Transactions Monitored", "Tenant Configurations"],
  },
  projects: {
    selectedWork: "Selected work",
    missionLog: "Mission log",
    intro: "Project files covering product interfaces, enterprise systems, and frontend architecture.",
    filter: "Filter project files",
    openDossier: "Open mission dossier",
    openLive: "Open live project",
    featured: "Featured / UI work",
    nexusLede: "Motion and interface tools for web and phone — the UI work, as apps you can open and use.",
    openNexus: "Enter NEX.US",
    screenshots: "Screenshots",
    projectDossier: "Project dossier",
    status: "Status",
    technology: "Technology",
    systemsUsed: "Systems used",
    endMission: "End of mission",
    return: "Return to projects",
    mission: "Mission",
  },
  skills: {
    everything: "Everything",
    filter: "Filter skills by discipline",
    layover: "Skills layover",
    tools: "Tools I use to ship",
    frontend: "Frontend Development",
    design: "UI/UX Design",
    backend: "Backend & Tooling",
    expert: "Expert",
    intermediate: "Intermediate",
  },
  experience: {
    timeline: "Career Timeline",
    workedOn: "Worked on",
    started: "Started",
  },
  contact: {
    callback: "Request Callback",
    name: "Your name",
    phone: "Phone number",
    email: "Email (optional)",
    time: "Preferred time (optional)",
    message: "What would you like to discuss? (optional)",
    required: "Please enter your name and phone number.",
    sending: "Sending...",
    success: "Request submitted — Umar will reach out soon.",
    failed: "Unable to submit request.",
  },
  metadata: {
    title: "Umar Suhail | Senior Frontend Engineer (React, Next.js), Abu Dhabi",
    description:
      `Senior frontend engineer in Abu Dhabi, UAE, with ${YEARS}+ years in React, Next.js and TypeScript, including team lead experience. Builds enterprise dashboards at Emirates Face Recognition. Open to senior and lead roles.`,
  },
} as const;

export type Messages = {
  language: string;
  sections: Record<string, string>;
  common: Record<string, string>;
  loader: Record<string, string>;
  flight: Record<Exclude<keyof typeof en.flight, "phrases" | "meta">, string> & {
    phrases: readonly string[];
    meta: readonly string[];
  };
  navigation: Record<string, string>;
  home: Record<Exclude<keyof typeof en.home, "stats">, string> & {
    stats: readonly string[];
  };
  projects: Record<string, string>;
  skills: Record<string, string>;
  experience: Record<string, string>;
  contact: Record<string, string>;
  metadata: Record<string, string>;
};

const de: Messages = {
  language: "Sprache",
  sections: { home: "Hallo", skills: "Kenntnisse", projects: "Projekte", experience: "Erfahrung", contact: "Kontakt", dashboards: "Dashboards", about: "Über mich" },
  common: { readMore: "Mehr lesen", showLess: "Weniger anzeigen", next: "Weiter", restart: "Neu starten", call: "Anrufen", email: "E-Mail", phone: "Telefon", details: "Details", hide: "Ausblenden", all: "Alle" },
  loader: { cabin: "Kabinen­systeme", instruments: "Instrumente", starChart: "Sternenkarte", cleared: "Startfreigabe erteilt", loaded: "Geladen", loading: "Wird geladen", line: "Seine Welt wird geladen. Danke für deinen Besuch." },
  flight: {
    iBuild: "Ich entwickle",
    phrases: ["Live-Dashboards", "zuverlässige Apps", "moderne Produkte", "schnelle Oberflächen", "skalierbare Systeme", "klare Erlebnisse"],
    meta: ["Senior Frontend Engineer", `${YEARS}+ Jahre · React & Next.js`, "Abu Dhabi · Offen für Senior- & Lead-Rollen"],
    flyTo: "Fliege zu",
    thanks: "Danke fürs Mitfliegen",
    keepScrolling: "Scrolle weiter, um zum Anfang zurückzukehren",
    closing: "DEINE VORSTELLUNGSKRAFT, DEINE IDEEN UND DEINE VISION.",
    createdBy: "LASS SIE UMSETZEN VON",
    toolkit: "Werkzeugkasten",
    aboutMe: "Über mich",
    needDashboard: "Dashboard gesucht?",
    nexus: "Meine UI-Arbeiten: NEX.US",
    hireMe: "Du stellst ein? Sprechen wir",
    resume: "Lebenslauf (PDF)",
    contactMe: "Kontakt",
    whatsapp: "WhatsApp",
    quickContact: "Umar Suhail kontaktieren",
  },
  navigation: { journeyMap: "Routenkarte der Reise", otherSections: "Weitere Bereiche", backToFlight: "Zurück zum Flug", previous: "Zurück", next: "Weiter", switchLanguage: "Sprache ändern" },
  home: {
    greeting: "Hallo, ich bin",
    role: "Senior Frontend Engineer",
    experience: `${YEARS}+ Jahre Erfahrung`,
    intro: "Ich lebe in Abu Dhabi und leite die Frontend-Entwicklung für Unternehmensanwendungen mit React, Next.js und TypeScript. Dazu gehören barrierefreie Designsysteme sowie Echtzeit-Dashboards für biometrische Anwendungen und Betriebsabläufe.",
    viewWork: "Meine Arbeit ansehen",
    downloadCv: "Lebenslauf herunterladen",
    whatIDo: "Was ich mache",
    tech: "Technologien, mit denen ich arbeite",
    stats: ["Jahre Erfahrung", "Realisierte Projekte", "Überwachte Transaktionen", "Mandantenkonfigurationen"],
  },
  projects: { selectedWork: "Ausgewählte Arbeiten", missionLog: "Missionslogbuch", intro: "Projektakten zu Produktoberflächen, Unternehmenssystemen und Frontend-Architektur.", filter: "Projektakten filtern", openDossier: "Missionsakte öffnen", openLive: "Live-Projekt öffnen", featured: "Highlight / UI-Arbeiten", nexusLede: "Motion- und Interface-Werkzeuge für Web und Smartphone — die UI-Arbeiten als Apps zum Öffnen und Ausprobieren.", openNexus: "NEX.US betreten", screenshots: "Screenshots", projectDossier: "Projektakte", status: "Status", technology: "Technologie", systemsUsed: "Eingesetzte Systeme", endMission: "Ende der Mission", return: "Zurück zu den Projekten", mission: "Mission" },
  skills: { everything: "Alles", filter: "Kenntnisse nach Disziplin filtern", layover: "Zwischenstopp: Kenntnisse", tools: "Werkzeuge, mit denen ich ausliefere", frontend: "Frontend-Entwicklung", design: "UI/UX-Design", backend: "Backend und Werkzeuge", expert: "Experte", intermediate: "Fortgeschritten" },
  experience: { timeline: "Beruflicher Werdegang", workedOn: "Projekte", started: "Beginn" },
  contact: { callback: "Rückruf anfordern", name: "Dein Name", phone: "Telefonnummer", email: "E-Mail (optional)", time: "Bevorzugte Uhrzeit (optional)", message: "Worüber möchtest du sprechen? (optional)", required: "Bitte gib deinen Namen und deine Telefonnummer ein.", sending: "Wird gesendet...", success: "Anfrage gesendet — Umar meldet sich in Kürze.", failed: "Die Anfrage konnte nicht gesendet werden." },
  metadata: { title: "Umar Suhail | Senior Frontend Engineer (React, Next.js), Abu Dhabi", description: `Senior Frontend Engineer in Abu Dhabi, VAE, mit ${YEARS}+ Jahren Erfahrung in React, Next.js und TypeScript, auch als Teamleiter. Entwickelt Unternehmens-Dashboards bei Emirates Face Recognition. Offen für Senior- und Lead-Rollen.` },
};

const ar: Messages = {
  language: "اللغة",
  sections: { home: "مرحباً", skills: "المهارات", projects: "المشاريع", experience: "الخبرة", contact: "التواصل", dashboards: "لوحات المعلومات", about: "نبذة عني" },
  common: { readMore: "اقرأ المزيد", showLess: "عرض أقل", next: "التالي", restart: "إعادة البدء", call: "اتصال", email: "البريد الإلكتروني", phone: "الهاتف", details: "التفاصيل", hide: "إخفاء", all: "الكل" },
  loader: { cabin: "أنظمة المقصورة", instruments: "الأجهزة", starChart: "خريطة النجوم", cleared: "جاهز للانطلاق", loaded: "اكتمل التحميل", loading: "جارٍ التحميل", line: "جارٍ تحميل عالمه. شكراً لزيارتك." },
  flight: {
    iBuild: "أنا أبني",
    phrases: ["لوحات معلومات", "تطبيقات موثوقة", "منتجات حديثة", "واجهات سريعة", "أنظمة قابلة للتوسع", "تجارب واضحة"],
    meta: ["مهندس واجهات أمامية أول", `أكثر من ${YEARS} سنوات · React وNext.js`, "أبوظبي · منفتح على فرص العمل"],
    flyTo: "انتقل إلى",
    thanks: "شكراً لمرافقتك في الرحلة",
    keepScrolling: "تابع التمرير للعودة إلى البداية",
    closing: "خيالك وأفكارك ورؤيتك.",
    createdBy: "حوّلها إلى واقع مع",
    toolkit: "مجموعة الأدوات",
    aboutMe: "نبذة عني",
    needDashboard: "تحتاج إلى لوحة معلومات؟",
    nexus: "أعمالي في الواجهات: NEX.US",
    hireMe: "توظّف؟ لنتحدث",
    resume: "السيرة الذاتية (PDF)",
    contactMe: "تواصل",
    whatsapp: "واتساب",
    quickContact: "تواصل مع عمر سهيل",
  },
  navigation: { journeyMap: "خريطة مسار الرحلة", otherSections: "الأقسام الأخرى", backToFlight: "العودة إلى الرحلة", previous: "السابق", next: "التالي", switchLanguage: "تغيير اللغة" },
  home: {
    greeting: "مرحباً، أنا",
    role: "مهندس واجهات أمامية أول",
    experience: `أكثر من ${YEARS} سنوات من الخبرة`,
    intro: "أقيم في أبوظبي وأقود تطوير واجهات تطبيقات الويب للمؤسسات باستخدام React وNext.js وTypeScript، من أنظمة التصميم المراعية لإمكانية الوصول إلى لوحات المراقبة اللحظية للمعاملات الحيوية والعمليات.",
    viewWork: "شاهد أعمالي",
    downloadCv: "تنزيل السيرة الذاتية",
    whatIDo: "ما الذي أقدمه",
    tech: "التقنيات التي أعمل بها",
    stats: ["سنوات الخبرة", "مشاريع منجزة", "معاملات تمت مراقبتها", "إعدادات المستأجرين"],
  },
  projects: { selectedWork: "أعمال مختارة", missionLog: "سجل المهام", intro: "ملفات مشاريع تشمل واجهات المنتجات وأنظمة المؤسسات وهندسة الواجهات الأمامية.", filter: "تصفية ملفات المشاريع", openDossier: "فتح ملف المهمة", openLive: "فتح المشروع المباشر", featured: "مميز / أعمال الواجهات", nexusLede: "أدوات للحركة والواجهات على الويب والهاتف — أعمال الواجهات كتطبيقات يمكنك فتحها واستخدامها.", openNexus: "ادخل إلى NEX.US", screenshots: "لقطات الشاشة", projectDossier: "ملف المشروع", status: "الحالة", technology: "التقنية", systemsUsed: "الأنظمة المستخدمة", endMission: "نهاية المهمة", return: "العودة إلى المشاريع", mission: "المهمة" },
  skills: { everything: "الكل", filter: "تصفية المهارات حسب التخصص", layover: "محطة المهارات", tools: "أدوات أستخدمها لإنجاز المنتجات", frontend: "تطوير الواجهات الأمامية", design: "تصميم UI/UX", backend: "الخلفية والأدوات", expert: "خبير", intermediate: "متوسط" },
  experience: { timeline: "المسار المهني", workedOn: "عملت على", started: "بدأت في" },
  contact: { callback: "طلب معاودة الاتصال", name: "اسمك", phone: "رقم الهاتف", email: "البريد الإلكتروني (اختياري)", time: "الوقت المفضل (اختياري)", message: "ما الذي تود مناقشته؟ (اختياري)", required: "يرجى إدخال اسمك ورقم هاتفك.", sending: "جارٍ الإرسال...", success: "تم إرسال الطلب — سيتواصل معك عمر قريباً.", failed: "تعذر إرسال الطلب." },
  metadata: { title: "عمر سهيل | مهندس واجهات أمامية أول (React وNext.js)، أبوظبي", description: `مهندس واجهات أمامية أول في أبوظبي، الإمارات، بخبرة تزيد على ${YEARS} سنوات في React وNext.js وTypeScript، منها قيادة فرق. يطوّر لوحات معلومات مؤسسية في Emirates Face Recognition. منفتح على الأدوار الأولى والقيادية.` },
};

export const messages: Record<Locale, Messages> = { en, de, ar };
