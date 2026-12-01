export type Locale = 'en' | 'ar';
export function isLocale(value: unknown): value is Locale { return value === 'en' || value === 'ar'; }

// Owner-supplied identity. Phase 1 fixtures, replaced by published CMS content later.
export const content = {
  en: {
    name: 'Moaz Dawalibi', firstName: 'Moaz', lastName: 'Dawalibi',
    title: 'Moaz Dawalibi — Software, enterprise & education',
    description: 'Full-Stack Software Developer, technology entrepreneur, and founder of BASMA and BASMA Academy.',
    skip: 'Skip to content', navigation: 'Main navigation', home: 'Home', about: 'About', projects: 'Projects', journey: 'Journey', contact: 'Contact',
    start: 'Start a Project', explore: 'Explore My Work', menu: 'Menu', close: 'Close menu',
    discipline: 'Software. Enterprise. Education.', role: 'Full-Stack Software Developer',
    introduction: 'I build software for businesses. And share what I learn with the people building what comes next.',
    founder: 'Founder of', company: 'BASMA', academy: 'BASMA Academy', and: '&',
    portraitAlt: 'Moaz Dawalibi seated in a dark suit in a studio portrait.',
    scroll: 'From identity to connected systems',
    pause: 'Pause motion', play: 'Enable motion', static: 'Static artwork',
    aboutEyebrow: 'The thinking behind the work', aboutTitle: ['Good software.', 'Human purpose.'],
    aboutCopy: 'From an interface to the systems behind it, I connect design, engineering and the needs of a business.',
    aboutFoot: 'Building through BASMA. Sharing through BASMA Academy.',
    errorLabel: 'Navigation', back: 'Back to home',
    notFound: 'This page could not be found.', error: 'The page could not load.', errorHelp: 'Return home and try again.',
  },
  ar: {
    name: 'معاذ دواليبي', firstName: 'معاذ', lastName: 'دواليبي',
    title: 'معاذ دواليبي — برمجيات وريادة وتعليم',
    description: 'مطوّر برمجيات متكاملة، ورائد أعمال تقنية، ومؤسّس بصمة وأكاديمية بصمة.',
    skip: 'انتقل إلى المحتوى', navigation: 'التنقّل الرئيسي', home: 'الرئيسية', about: 'نبذة', projects: 'الأعمال', journey: 'رحلتي', contact: 'تواصل',
    start: 'لنبدأ مشروعك', explore: 'استكشف أعمالي', menu: 'القائمة', close: 'أغلق القائمة',
    discipline: 'برمجيات. ريادة. تعليم.', role: 'مطوّر برمجيات متكاملة',
    introduction: 'أطوّر برمجيات تخدم الأعمال، وأشارك ما أتعلّمه مع من يبنون مستقبل التقنية.',
    founder: 'مؤسّس', company: 'بصمة', academy: 'أكاديمية بصمة', and: 'و',
    portraitAlt: 'معاذ دواليبي جالس ببدلة داكنة في صورة استوديو شخصية.',
    scroll: 'من الهوية إلى أنظمة مترابطة', pause: 'أوقف الحركة', play: 'فعّل الحركة', static: 'تكوين ثابت',
    aboutEyebrow: 'الفكرة وراء العمل', aboutTitle: ['برمجيات متقنة.', 'لأهداف إنسانية.'],
    aboutCopy: 'من الواجهة إلى الأنظمة التي تدعمها، أربط التصميم والهندسة باحتياجات العمل.',
    aboutFoot: 'أبني من خلال بصمة، وأشارك المعرفة عبر أكاديمية بصمة.',
    errorLabel: 'التنقّل', back: 'العودة إلى الرئيسية',
    notFound: 'تعذّر العثور على هذه الصفحة.', error: 'تعذّر تحميل الصفحة.', errorHelp: 'عُد إلى الرئيسية وحاول مجدّدًا.',
  },
} as const;
export type Copy = (typeof content)[Locale];
