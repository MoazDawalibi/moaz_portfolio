import type { Locale } from './prototype';

export type Localized = Record<Locale, string>;
export type ProjectCategory = 'platform' | 'education' | 'website' | 'systems';
export type ProjectMedia = { kind: 'diagram' | 'image'; src?: string; alt?: Localized };
export type Project = {
  id: string;
  slug: string;
  title: Localized;
  category: ProjectCategory;
  summary: Localized;
  overview: Localized;
  value: Localized;
  attribution: Localized;
  technologies: readonly string[];
  featured: boolean;
  media: ProjectMedia;
  challenge?: Localized;
  solution?: Localized;
  features?: readonly Localized[];
  outcome?: Localized;
  externalUrl?: string;
};
export type JourneyMilestone = { id: string; title: Localized; description: Localized; date?: Localized };
export type InquiryInput = {
  fullName: string; company: string; email: string; phone: string;
  contactMethod: 'email' | 'phone'; category: string; title: string;
  description: string; objective: string; reference: string;
  services: string[]; budget: string; timeline: string; requirements: string;
  attachment: File | null; consent: boolean;
};
export type WebsiteSettings = { siteUrl?: string; publicEmail?: string; publicPhone?: string; socialLinks: readonly { label: string; url: string }[] };

const t = (en: string, ar: string): Localized => ({ en, ar });
export const settings: WebsiteSettings = { socialLinks: [] };

// Local editorial fixtures. Project existence and product scope are documented in
// CONTENT_INVENTORY.md; individual contribution and media publication need approval.
export const projects: readonly Project[] = [
  {
    id: 'templates-platform', slug: 'basma-templates-platform', title: t('BASMA Templates Platform', 'منصة قوالب بصمة'),
    category: 'platform', featured: true, technologies: ['React', 'Express', 'PostgreSQL'],
    summary: t('A shared software platform configured for distinct merchant experiences.', 'منصة برمجية مشتركة تُهيَّأ لتجارب تجار مختلفة.'),
    overview: t('The platform combines a storefront, administration tools and an API around tenant-specific configuration.', 'تجمع المنصة واجهة متجر وأدوات إدارة وواجهة برمجية حول إعدادات خاصة بكل جهة.'),
    value: t('A product model for delivering tailored storefronts through one platform.', 'نموذج منتج يتيح تقديم متاجر مهيّأة من خلال منصة واحدة.'),
    attribution: t('BASMA product. Moaz’s personal implementation contribution awaits confirmation.', 'منتج بصمة. مساهمة معاذ التنفيذية الفردية بانتظار التوثيق.'),
    media: { kind: 'diagram' },
    challenge: t('Support distinct merchant identities without duplicating the platform for each tenant.', 'دعم هويات تجارية مختلفة دون تكرار المنصة لكل عميل.'),
    solution: t('A shared application with tenant-specific configuration, as described in the project documentation.', 'تطبيق مشترك بإعدادات خاصة بكل جهة، وفق توثيق المشروع.'),
    features: [t('Storefront and administration surfaces', 'واجهات المتجر والإدارة'), t('Tenant-specific configuration', 'إعدادات خاصة بكل جهة')],
  },
  {
    id: 'study-mate', slug: 'study-mate', title: t('Study Mate', 'ستدي ميت'),
    category: 'education', featured: true, technologies: ['React', 'TypeScript', 'Express', 'SQLite'],
    summary: t('A student-facing website with an editorial workflow.', 'موقع موجّه للطلاب مع آلية لإدارة المحتوى.'),
    overview: t('Study Mate is documented as a custom client project with a student website and lightweight CMS.', 'ستدي ميت مشروع عميل مخصص يضم موقعًا للطلاب ونظامًا خفيفًا لإدارة المحتوى وفق توثيقه.'),
    value: t('Student content and its publishing workflow live in one focused product.', 'يجمع محتوى الطلاب ومسار نشره في منتج واحد واضح.'),
    attribution: t('BASMA custom client project. Moaz’s role and client publication permission await confirmation.', 'مشروع عميل مخصص لدى بصمة. دور معاذ وإذن العميل بالنشر بانتظار التأكيد.'),
    media: { kind: 'diagram' },
    features: [t('Student-facing content', 'محتوى موجّه للطلاب'), t('Lightweight content management', 'إدارة محتوى خفيفة')],
  },
  {
    id: 'basma-website', slug: 'basma-company-website', title: t('BASMA Company Website', 'موقع شركة بصمة'),
    category: 'website', featured: true, technologies: ['React', 'TypeScript', 'Vite'],
    summary: t('A digital home for BASMA’s software services and products.', 'واجهة رقمية لخدمات بصمة البرمجية ومنتجاتها.'),
    overview: t('The company website presents BASMA’s custom development and template product work.', 'يعرّف موقع الشركة بخدمات التطوير المخصص ومنتجات القوالب لدى بصمة.'),
    value: t('A clear entry point to BASMA’s Custom × Template model.', 'مدخل واضح لنموذج بصمة: مخصص × قالب.'),
    attribution: t('Moaz is BASMA’s founder. His specific contribution to this website awaits confirmation.', 'معاذ مؤسس بصمة. مساهمته المحددة في تنفيذ هذا الموقع بانتظار التوثيق.'),
    media: { kind: 'diagram' },
  },
  {
    id: 'dayflow', slug: 'dayflow', title: t('DayFlow', 'داي فلو'),
    category: 'systems', featured: false, technologies: ['PostgreSQL'],
    summary: t('A private productivity product for notes, tasks and focus sessions.', 'منتج إنتاجية خاص للملاحظات والمهام وجلسات التركيز.'),
    overview: t('The project documentation describes a personal workspace that brings notes, tasks and focus sessions together.', 'يصف توثيق المشروع مساحة شخصية تجمع الملاحظات والمهام وجلسات التركيز.'),
    value: t('One coherent place for everyday planning and focused work.', 'مكان واحد للتخطيط اليومي والعمل المركّز.'),
    attribution: t('Personal project. Detailed contribution and public demonstration need owner review.', 'مشروع شخصي. تفاصيل المساهمة والعرض العام بحاجة إلى مراجعة المالك.'),
    media: { kind: 'diagram' },
  },
];

export const milestones: readonly JourneyMilestone[] = [
  { id: 'education', title: t('Information Technology Engineering', 'هندسة تكنولوجيا المعلومات'), description: t('Studies at Syrian Private University. Qualification and completion date need confirmation.', 'دراسة في الجامعة السورية الخاصة. المؤهل وتاريخ الإتمام بانتظار التأكيد.') },
  { id: 'practice', title: t('Software practice', 'الخبرة البرمجية'), description: t('Documented web, interface and system work across earlier professional roles.', 'أعمال موثّقة في الويب والواجهات والأنظمة ضمن خبرات مهنية سابقة.') },
  { id: 'basma', title: t('Founded BASMA', 'تأسيس بصمة'), description: t('A software company working across custom solutions and template products.', 'شركة برمجيات تعمل في الحلول المخصصة ومنتجات القوالب.') },
  { id: 'academy', title: t('Founded BASMA Academy', 'تأسيس أكاديمية بصمة'), description: t('An educational initiative for technology learning and awareness.', 'مبادرة تعليمية لنشر المعرفة والوعي التقني.') },
];

export const ui = {
  en: {
    viewAll: 'View all projects', viewProject: 'Explore project', selected: 'Selected work', selectedHeading: 'Built for distinct needs.',
    selectedIntro: 'A selection of products and client work. Roles and publication material remain under editorial review.',
    aboutIndex: 'About & expertise', aboutLead: 'From the interface to the system behind it.',
    aboutText: 'I work across the parts that make software useful: clear interfaces, reliable application logic and the architecture that connects them.',
    capabilities: 'What I build', capabilityItems: ['Web applications', 'Business systems', 'Mobile applications', 'Software architecture & database design', 'Deployment & project leadership'],
    technology: 'Selected technologies', beyond: 'Beyond development', beyondHeading: 'Building. Then sharing.',
    basmaText: 'Through BASMA, I bring together custom software solutions and template-based products for businesses.',
    academyText: 'Through BASMA Academy, I share technology education, programming and AI awareness, with guidance for students exploring IT and informatics.',
    founder: 'Founder', journey: 'My journey', journeyHeading: 'A practice shaped by building and teaching.',
    journeyNote: 'Dates and qualifications awaiting confirmation are intentionally omitted.',
    resume: 'View my resume', contact: 'Let’s work together', contactHeading: 'Bring the problem. We can shape the solution.',
    contactText: 'Web applications, mobile products and business systems begin with a clear conversation.',
    categories: 'Web applications / Mobile applications / Business systems / Custom software',
    privacy: 'Privacy policy', localPreview: 'Local development preview · content and publication rights under review',
    allProjects: 'Projects', projectsLead: 'Different products. Specific problems.',
    projectsIntro: 'Explore documented product scope. Individual roles and public media are identified where still awaiting approval.',
    search: 'Search projects', searchPlaceholder: 'Search by name or purpose', category: 'Category', technologyFilter: 'Technology',
    allCategories: 'All categories', allTechnologies: 'All technologies', featured: 'Featured', results: 'projects shown',
    emptyProjects: 'No projects match these filters.', clearFilters: 'Clear filters', backToProjects: 'All projects',
    projectOverview: 'Overview', projectValue: 'Purpose', projectRole: 'Attribution', projectChallenge: 'Challenge',
    projectSolution: 'Approach', projectFeatures: 'Documented features', projectOutcome: 'Outcome', projectTechnology: 'Technology',
    related: 'Related work', projectStatus: 'Editorial review', projectMedia: 'Conceptual product diagram; not a screenshot',
    resumeHeading: 'A practice across software and education.', resumeIntro: 'Full-stack software developer, technology entrepreneur and founder of BASMA and BASMA Academy.',
    resumeSummary: 'Profile', resumeEducation: 'Education', resumeExperience: 'Professional practice', resumeEnterprise: 'Entrepreneurship',
    resumeSkills: 'Technical focus', resumeLanguages: 'Languages', resumeProjects: 'Selected projects',
    resumePrint: 'Print resume', resumePdf: 'PDF download will be available when a current approved file is supplied.',
    resumeReview: 'Dates, qualification status, current employment and language proficiency remain under review.',
    inquiryHeading: 'Tell me what you’re building.', inquiryIntro: 'Shape a project brief in four steps. Submission is unavailable in this local frontend until secure storage is connected.',
    stepNames: ['Contact', 'Project', 'Scope', 'Review'], next: 'Continue', previous: 'Back', review: 'Review your brief',
    fullName: 'Full name', companyName: 'Company (optional)', email: 'Email address', phone: 'Phone or WhatsApp (optional)',
    contactMethod: 'Preferred contact method', byEmail: 'Email', byPhone: 'Phone', projectCategory: 'Project category',
    projectTitle: 'Project title', description: 'Project description', objective: 'Business objective',
    reference: 'Existing website or references (optional)', services: 'Required services', budget: 'Estimated budget',
    timeline: 'Expected timeline', requirements: 'Additional requirements (optional)', attachment: 'Attachment (optional)',
    attachmentNote: 'Files stay in this browser; upload is not connected.', consent: 'I agree to the use of these details to discuss my project.',
    unavailable: 'Submission is unavailable during local development. No information has been sent.',
    submitUnavailable: 'Submission unavailable', required: 'Please complete this field.', invalidEmail: 'Enter a valid email address.',
    invalidUrl: 'Enter a valid http or https URL.', minDescription: 'Please provide at least 20 characters.',
    contactError: 'Choose a contact method you can use.', consentError: 'Consent is required before submission.',
    flexible: 'Flexible / not decided', lessThan5: 'Below $5k', fiveTo20: '$5k–$20k', above20: 'Above $20k',
    soon: 'As soon as practical', quarter: 'Within 3 months', later: 'Later / flexible',
    privacyHeading: 'Privacy, in plain language.', privacyIntro: 'This local preview does not send project inquiries or attachments.',
    privacySections: [
      ['Project inquiries', 'The planned form asks for contact and project details so a future inquiry can be reviewed and answered. Submission and storage are not active in this phase.'],
      ['Attachments', 'Optional files are selected locally in the browser. No file upload service is connected in this phase.'],
      ['Before publication', 'Retention period, hosting, analytics, storage provider, contact details and data handling need owner confirmation. This policy must be reviewed before production use.'],
    ],
  },
  ar: {
    viewAll: 'عرض كل المشاريع', viewProject: 'استكشف المشروع', selected: 'أعمال مختارة', selectedHeading: 'حلول لاحتياجات مختلفة.',
    selectedIntro: 'مجموعة من المنتجات وأعمال العملاء. ما زالت الأدوار الفردية ومواد النشر قيد المراجعة.',
    aboutIndex: 'نبذة وخبرات', aboutLead: 'من الواجهة إلى النظام الذي يدعمها.',
    aboutText: 'أعمل على العناصر التي تجعل البرمجيات مفيدة: واجهات واضحة، ومنطق تطبيق موثوق، وبنية تربط الأجزاء ببعضها.',
    capabilities: 'ما الذي أبنيه', capabilityItems: ['تطبيقات الويب', 'أنظمة الأعمال', 'تطبيقات الجوال', 'هندسة البرمجيات وتصميم قواعد البيانات', 'النشر وقيادة المشاريع'],
    technology: 'تقنيات مختارة', beyond: 'أبعد من التطوير', beyondHeading: 'أبني المعرفة وأشاركها.',
    basmaText: 'من خلال بصمة، أجمع بين الحلول البرمجية المخصصة والمنتجات المبنية على القوالب لخدمة الأعمال.',
    academyText: 'ومن خلال أكاديمية بصمة، أشارك تعليم التقنية والبرمجة والوعي بالذكاء الاصطناعي، وأرشد الطلاب في مجالات المعلوماتية وتكنولوجيا المعلومات.',
    founder: 'مؤسّس', journey: 'رحلتي', journeyHeading: 'مسيرة تصوغها التجربة والتعليم.',
    journeyNote: 'حُذفت التواريخ والمؤهلات التي لم تُحسم بعد.',
    resume: 'اطّلع على سيرتي', contact: 'لنعمل معًا', contactHeading: 'أخبرني بالتحدّي. ونصوغ الحل معًا.',
    contactText: 'تبدأ تطبيقات الويب والجوال وأنظمة الأعمال بمحادثة واضحة عن الهدف.',
    categories: 'تطبيقات الويب / تطبيقات الجوال / أنظمة الأعمال / برمجيات مخصصة',
    privacy: 'سياسة الخصوصية', localPreview: 'معاينة تطوير محلية · المحتوى وحقوق النشر قيد المراجعة',
    allProjects: 'المشاريع', projectsLead: 'منتجات مختلفة. تحديات محددة.',
    projectsIntro: 'تعرّف إلى نطاق المنتجات الموثّق. نبيّن الأدوار الفردية والوسائط التي تنتظر الاعتماد.',
    search: 'ابحث في المشاريع', searchPlaceholder: 'ابحث بالاسم أو الغرض', category: 'التصنيف', technologyFilter: 'التقنية',
    allCategories: 'كل التصنيفات', allTechnologies: 'كل التقنيات', featured: 'مميّز', results: 'مشاريع معروضة',
    emptyProjects: 'لا توجد مشاريع تطابق عوامل التصفية.', clearFilters: 'إزالة عوامل التصفية', backToProjects: 'كل المشاريع',
    projectOverview: 'نظرة عامة', projectValue: 'الغاية', projectRole: 'نسبة العمل', projectChallenge: 'التحدّي',
    projectSolution: 'النهج', projectFeatures: 'خصائص موثّقة', projectOutcome: 'النتيجة', projectTechnology: 'التقنيات',
    related: 'أعمال ذات صلة', projectStatus: 'قيد المراجعة التحريرية', projectMedia: 'رسم مفاهيمي للمنتج، وليس لقطة شاشة',
    resumeHeading: 'خبرة تجمع البرمجيات والتعليم.', resumeIntro: 'مطوّر برمجيات متكاملة ورائد أعمال تقنية ومؤسّس بصمة وأكاديمية بصمة.',
    resumeSummary: 'نبذة', resumeEducation: 'التعليم', resumeExperience: 'العمل المهني', resumeEnterprise: 'ريادة الأعمال',
    resumeSkills: 'مجالات تقنية', resumeLanguages: 'اللغات', resumeProjects: 'مشاريع مختارة',
    resumePrint: 'اطبع السيرة', resumePdf: 'يتوفر تنزيل PDF عند تقديم نسخة حديثة ومعتمدة.',
    resumeReview: 'التواريخ وحالة المؤهل والعمل الحالي ومستوى اللغات ما زالت قيد المراجعة.',
    inquiryHeading: 'حدّثني عمّا تريد بناءه.', inquiryIntro: 'صغ فكرة مشروعك في أربع خطوات. الإرسال غير متاح في هذه الواجهة المحلية حتى ربط خدمة حفظ آمنة.',
    stepNames: ['التواصل', 'المشروع', 'النطاق', 'المراجعة'], next: 'متابعة', previous: 'رجوع', review: 'راجع طلبك',
    fullName: 'الاسم الكامل', companyName: 'الشركة (اختياري)', email: 'البريد الإلكتروني', phone: 'الهاتف أو واتساب (اختياري)',
    contactMethod: 'طريقة التواصل المفضلة', byEmail: 'البريد الإلكتروني', byPhone: 'الهاتف', projectCategory: 'نوع المشروع',
    projectTitle: 'عنوان المشروع', description: 'وصف المشروع', objective: 'الهدف التجاري',
    reference: 'موقع أو مراجع (اختياري)', services: 'الخدمات المطلوبة', budget: 'الميزانية التقديرية',
    timeline: 'الجدول الزمني المتوقع', requirements: 'متطلبات إضافية (اختياري)', attachment: 'ملف مرفق (اختياري)',
    attachmentNote: 'تبقى الملفات في هذا المتصفح؛ خدمة الرفع غير متصلة.', consent: 'أوافق على استخدام هذه البيانات لمناقشة مشروعي.',
    unavailable: 'الإرسال غير متاح خلال التطوير المحلي. لم تُرسل أي معلومات.',
    submitUnavailable: 'الإرسال غير متاح', required: 'يرجى ملء هذا الحقل.', invalidEmail: 'أدخل بريدًا إلكترونيًا صالحًا.',
    invalidUrl: 'أدخل رابطًا صالحًا يبدأ بـ http أو https.', minDescription: 'يرجى كتابة ٢٠ حرفًا على الأقل.',
    contactError: 'اختر وسيلة تواصل يمكنك استخدامها.', consentError: 'الموافقة مطلوبة قبل الإرسال.',
    flexible: 'مرنة / لم أحدد بعد', lessThan5: 'أقل من ٥ آلاف دولار', fiveTo20: '٥–٢٠ ألف دولار', above20: 'أكثر من ٢٠ ألف دولار',
    soon: 'في أقرب وقت مناسب', quarter: 'خلال ٣ أشهر', later: 'لاحقًا / بمرونة',
    privacyHeading: 'الخصوصية بوضوح.', privacyIntro: 'هذه المعاينة المحلية لا ترسل طلبات المشاريع أو الملفات.',
    privacySections: [
      ['طلبات المشاريع', 'تطلب الاستمارة المخطط لها بيانات التواصل وتفاصيل المشروع لمراجعة الطلب والرد عليه مستقبلًا. الإرسال والتخزين غير مفعلين في هذه المرحلة.'],
      ['الملفات المرفقة', 'تُحدد الملفات اختياريًا داخل المتصفح. لا توجد خدمة رفع متصلة في هذه المرحلة.'],
      ['قبل النشر', 'يلزم تأكيد مدة الاحتفاظ والجهة المستضيفة والتحليلات ومزوّد التخزين وبيانات التواصل وآلية التعامل مع البيانات. تحتاج هذه السياسة إلى مراجعة قبل الاستخدام الإنتاجي.'],
    ],
  },
} as const;

export const categoryNames: Record<ProjectCategory, Localized> = {
  platform: t('Platform', 'منصة'), education: t('Education', 'تعليم'),
  website: t('Website', 'موقع'), systems: t('Business system', 'نظام أعمال'),
};
