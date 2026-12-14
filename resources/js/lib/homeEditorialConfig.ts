import { CURRICULUM_PHASES, CURRICULUM_STAGES, type ProgramPhaseNumber } from './curriculum';

/**
 * Replaceable Photography Registry (`HOME_EDITORIAL_MEDIA`):
 * All homepage visual storytelling images are centralized here with explicit slot IDs,
 * aspect ratios, and archival captions. When real photographs from the center are ready,
 * replacing the `src` path in this registry updates the entire homepage without touching JSX.
 */
export interface EditorialMediaAsset {
    slotId: string;
    src: string;
    alt: string;
    figureNumberFa: string;
    captionTitle: string;
    captionMeta: string;
    aspectHint: '16:9' | '4:3' | '3:4' | '1:1';
    isReplaceablePlaceholder: true;
}

export const HOME_EDITORIAL_MEDIA: Record<string, EditorialMediaAsset> = {
    heroArchPrimary: {
        slotId: 'hero-arch-primary',
        src: '/src/assets/images/editorial_workshop_makers_1794744643319.jpg',
        alt: 'نوجوانان مرکز رشد و کارآفرینی دکتر بیدی در حال طراحی و ساخت نمونه اولیه محصول دور میز کارگاه حضوری',
        figureNumberFa: 'نگاره ۰۱',
        captionTitle: 'کارگاه حضوری ساخت و ایده‌پردازی تیمی',
        captionMeta: 'استودیو مرکزی · گروه سنی ۱۴ تا ۱۸ سال',
        aspectHint: '4:3',
        isReplaceablePlaceholder: true,
    },
    heroCollagePitch: {
        slotId: 'hero-collage-pitch',
        src: '/src/assets/images/editorial_teen_pitch_showcase_1794744645567.jpg',
        alt: 'ارائه حضوری پروژه و دفاع از نمونه اولیه توسط نوجوان در برابر منتورها و خانواده‌ها',
        figureNumberFa: 'نگاره ۰۲',
        captionTitle: 'ارائه و دفاع از پروژه واقعی روی صحنه',
        captionMeta: 'نشست پایانی فاز · داوری منتورها و والدین',
        aspectHint: '16:9',
        isReplaceablePlaceholder: true,
    },
    heroCollageTeam: {
        slotId: 'hero-collage-team',
        src: '/src/assets/images/welcome_studio_wide_1794570211214.jpg',
        alt: 'فضای استودیویی مرکز رشد و میزهای کار تیمی نوجوانان',
        figureNumberFa: 'نگاره ۰۳',
        captionTitle: 'هم‌ساختی و نقد همتا در تیم‌های ۳ تا ۵ نفره',
        captionMeta: 'تمرین عملی کارگاه · بدون حفظیات تئوری',
        aspectHint: '4:3',
        isReplaceablePlaceholder: true,
    },
    modeInPersonClass: {
        slotId: 'mode-in-person-class',
        src: '/src/assets/images/roshd_hero_teens_project_1794706307149.jpg',
        alt: 'فضای کارگاه حضوری مرکز رشد دکتر بیدی با میز کار تیمی و ارائه نمونه‌کار نوجوانان',
        figureNumberFa: 'نگاره ۰۴',
        captionTitle: 'کلاس و کارگاه حضوری استودیویی',
        captionMeta: 'تعامل چهره‌به‌چهره · تمرین عملی و ساخت گروهی',
        aspectHint: '4:3',
        isReplaceablePlaceholder: true,
    },
    modeIndividualCoaching: {
        slotId: 'mode-individual-coaching',
        src: '/src/assets/images/roshd_parents_mentorship_studio_1794706307520.jpg',
        alt: 'جلسه کوچینگ فردی و هم‌راستاسازی مسیر رشد نوجوان با حضور مربی و خانواده',
        figureNumberFa: 'نگاره ۰۵',
        captionTitle: 'کوچینگ فردی و هم‌راستاسازی محترمانه خانواده',
        captionMeta: 'کوچ اختصاصی · حفظ حریم اعتماد نوجوان + گزارش شفاف والدین',
        aspectHint: '4:3',
        isReplaceablePlaceholder: true,
    },
    modeLiveWebinar: {
        slotId: 'mode-live-webinar',
        src: '/src/assets/images/cinema_scene_mentorship_1794416103202.jpg',
        alt: 'نشست وبینار زنده و کارگاه آنلاین تعاملی بین جلسات حضوری',
        figureNumberFa: 'نگاره ۰۶',
        captionTitle: 'وبینارهای زنده و پیگیری مستمر بین جلسات',
        captionMeta: 'پشتیبانی هفتگی · رفع اشکال پروژه و بازخورد تکالیف',
        aspectHint: '16:9',
        isReplaceablePlaceholder: true,
    },
    outputLeadPitch: {
        slotId: 'output-lead-pitch',
        src: '/src/assets/images/editorial_teen_pitch_showcase_1794744645567.jpg',
        alt: 'نمونه واقعی دفاع از پروژه کارآفرینانه و محصول ساخته شده توسط نوجوان',
        figureNumberFa: 'خروجی ۰۱',
        captionTitle: 'ساخت نمونه اولیه محصول (MVP) و ارائه روی صحنه',
        captionMeta: 'فاز ۶ · مراحل ۱۱ و ۱۲ · داوری منتورها و حضور والدین',
        aspectHint: '16:9',
        isReplaceablePlaceholder: true,
    },
    outputPersonalAtlas: {
        slotId: 'output-personal-atlas',
        src: '/src/assets/images/studio_book_journal_1794427664605.jpg',
        alt: 'دفترچه اطلس خودشناسی و تقویم هفتگی متعادل نوجوان',
        figureNumberFa: 'خروجی ۰۲',
        captionTitle: 'اطلس خودشناسی و برنامه عادت ۲۱ روزه',
        captionMeta: 'فاز ۱ و ۲ · مراحل ۱ تا ۳ · دست‌خط و تحلیل فردی نوجوان',
        aspectHint: '4:3',
        isReplaceablePlaceholder: true,
    },
    outputDigitalPortfolio: {
        slotId: 'output-digital-portfolio',
        src: '/src/assets/images/cinema_scene_future_1794416103666.jpg',
        alt: 'پورتفولیوی دیجیتال و پروژه هوشمند نوجوان با استفاده مسئولانه از ابزارهای نوین',
        figureNumberFa: 'خروجی ۰۳',
        captionTitle: 'پورتفولیوی دیجیتال، ارائه حرفه‌ای و سواد هوش مصنوعی',
        captionMeta: 'فاز ۳ تا ۵ · مراحل ۵ تا ۱۰ · رزومه و نمونه‌کار مستند',
        aspectHint: '4:3',
        isReplaceablePlaceholder: true,
    },
    outputBusinessCanvas: {
        slotId: 'output-business-canvas',
        src: '/src/assets/images/studio_coaching_cards_1794427667971.jpg',
        alt: 'بوم مدل ارزش و کارت‌های ارزیابی پروژه کارآفرینانه نوجوان',
        figureNumberFa: 'خروجی ۰۴',
        captionTitle: 'بوم حل مسئله، اعتبارسنجی مشتری و فروش اخلاقی',
        captionMeta: 'فاز ۵ و ۶ · مراحل ۹ تا ۱۲ · تجربه واقعی خلق ارزش',
        aspectHint: '4:3',
        isReplaceablePlaceholder: true,
    },
};

export interface SixPhaseEditorialChapter {
    phaseNumber: ProgramPhaseNumber;
    chapterCodeFa: string;
    title: string;
    editorialSubtitle: string;
    coreQuestion: string;
    studioFormatLabel: string;
    imageSrc: string;
    imageAlt: string;
    stageNumbers: number[];
    stageTitles: string[];
    primaryDeliverable: string;
}

const PHASE_EDITORIAL_METADATA: Record<
    ProgramPhaseNumber,
    {
        chapterCodeFa: string;
        coreQuestion: string;
        studioFormatLabel: string;
        imageSrc: string;
        imageAlt: string;
    }
> = {
    1: {
        chapterCodeFa: 'فصل ۰۱',
        coreQuestion: 'من که هستم و چه استعدادی را هنوز در عمل نیازماییده‌ام؟',
        studioFormatLabel: 'کارگاه حضوری خودشناسی + جلسه کوچینگ فردی',
        imageSrc: '/src/assets/images/cinema_scene_talent_1794416101826.jpg',
        imageAlt: 'فاز اول: کارگاه کشف استعداد و شناخت ارزش‌های فردی نوجوان',
    },
    2: {
        chapterCodeFa: 'فصل ۰۲',
        coreQuestion: 'چگونه از «می‌خواهم» به نظم روزانه و مدیریت شخصی پایدار برسم؟',
        studioFormatLabel: 'استودیو ساخت عادت + پیگیری هفتگی کوچ',
        imageSrc: '/src/assets/images/studio_book_journal_1794427664605.jpg',
        imageAlt: 'فاز دوم: تقویم هفتگی متعادل و برنامه عادت ۲۱ روزه',
    },
    3: {
        chapterCodeFa: 'فصل ۰۳',
        coreQuestion: 'چگونه ایده‌ام را شفاف بیان کنم و در یک تیم واقعی اثرگذار باشم؟',
        studioFormatLabel: 'کارگاه فن بیان و مذاکره + تمرین ارائه ۳ دقیقه‌ای',
        imageSrc: '/src/assets/images/roshd_hero_teens_project_1794706307149.jpg',
        imageAlt: 'فاز سوم: تمرین سخنرانی، ارائه و کار تیمی نوجوانان در کارگاه',
    },
    4: {
        chapterCodeFa: 'فصل ۰۴',
        coreQuestion: 'چگونه به جای مصرف‌کننده منفعل، خالق هوشمند در دنیای دیجیتال باشم؟',
        studioFormatLabel: 'آزمایشگاه سواد رسانه + کارگاه عملی هوش مصنوعی',
        imageSrc: '/src/assets/images/cinema_scene_future_1794416103666.jpg',
        imageAlt: 'فاز چهارم: کارگاه سواد دیجیتال و حل مسئله با ابزارهای هوش مصنوعی',
    },
    5: {
        chapterCodeFa: 'فصل ۰۵',
        coreQuestion: 'مهارت‌های من چگونه به هویت حرفه‌ای و پورتفولیوی قابل دفاع تبدیل می‌شوند؟',
        studioFormatLabel: 'استودیو ساخت نمونه‌کار + نقد و بررسی منتور',
        imageSrc: '/src/assets/images/editorial_workshop_makers_1794744643319.jpg',
        imageAlt: 'فاز پنجم: ساخت نمونه‌کار و مستندسازی مهارت‌ها در کارگاه',
    },
    6: {
        chapterCodeFa: 'فصل ۰۶',
        coreQuestion: 'چگونه یک مسئله واقعی را به محصول، ارزش و ارائه نهایی تبدیل کنم؟',
        studioFormatLabel: 'ساخت MVP + روز ارائه بزرگ با حضور والدین',
        imageSrc: '/src/assets/images/editorial_teen_pitch_showcase_1794744645567.jpg',
        imageAlt: 'فاز ششم: ارائه پروژه کارآفرینانه و دفاع از محصول در برابر داوران و خانواده',
    },
};

export const SIX_PHASE_EDITORIAL_MAP: SixPhaseEditorialChapter[] = CURRICULUM_PHASES.map((phase) => {
    const stages = CURRICULUM_STAGES.filter((s) => s.phaseNumber === phase.number);
    const lastStage = stages[stages.length - 1] || stages[0];
    const meta = PHASE_EDITORIAL_METADATA[phase.number];

    return {
        phaseNumber: phase.number,
        chapterCodeFa: meta.chapterCodeFa,
        title: phase.title,
        editorialSubtitle: phase.description,
        coreQuestion: meta.coreQuestion,
        studioFormatLabel: meta.studioFormatLabel,
        imageSrc: meta.imageSrc,
        imageAlt: meta.imageAlt,
        stageNumbers: stages.map((s) => s.stageNumber),
        stageTitles: stages.map((s) => s.title),
        primaryDeliverable: lastStage.deliverable,
    };
});

export interface StudioEcosystemPillar {
    id: 'in-person' | 'coaching' | 'webinar';
    indexFa: string;
    kicker: string;
    title: string;
    lead: string;
    cadenceLabel: string;
    parentVisibilityNote: string;
    imageAsset: EditorialMediaAsset;
}

export const STUDIO_ECOSYSTEM_PILLARS: StudioEcosystemPillar[] = [
    {
        id: 'in-person',
        indexFa: '۰۱',
        kicker: 'ستون اول · کارگاه حضوری و ساخت تیمی',
        title: 'کلاس‌هایی که شبیه کلاس مدرسه نیستند؛ میز کارگاه، چالش واقعی و ساخت نمونه‌کار',
        lead: 'نوجوان در گروه‌های هم‌سن (۱۳–۱۴، ۱۵–۱۷ و ۱۸–۲۰ سال) پشت میز کارگاه می‌نشیند، مسئله واقعی را کالبدشکافی می‌کند، با دست و فکرش پروتوتایپ می‌سازد و در پایان هر جلسه خروجی ملموس تحویل می‌دهد.',
        cadenceLabel: 'نشست‌های حضوری منظم در فضای استودیویی مرکز رشد',
        parentVisibilityNote: 'ثبت دقیق حضور حضوری و عکس/مستند خروجی کارگاه در پرونده نوجوان',
        imageAsset: HOME_EDITORIAL_MEDIA.modeInPersonClass,
    },
    {
        id: 'coaching',
        indexFa: '۰۲',
        kicker: 'ستون دوم · کوچینگ فردی و همراهی خانواده',
        title: 'کوچ اختصاصی؛ پلی محترمانه میان استقلال نوجوان و آرامش خاطر والدین',
        lead: 'هر نوجوان یک کوچ اختصاصی دارد که در طول ۱۲ مرحله، موانع شخصی، افت انگیزه و تصمیم‌های مسیرش را بدون قضاوت همراهی می‌کند. یادداشت‌های خصوصی نوجوان محرمانه می‌ماند، اما خانواده گزارش شفاف روند رشد را دریافت می‌کند.',
        cadenceLabel: 'جلسات کوچینگ فردی + نشست‌های هم‌راستاسازی با والدین',
        parentVisibilityNote: 'گزارش رسمی پیشرفت بدون ایجاد تنش و تقابل در خانه',
        imageAsset: HOME_EDITORIAL_MEDIA.modeIndividualCoaching,
    },
    {
        id: 'webinar',
        indexFa: '۰۳',
        kicker: 'ستون سوم · وبینار زنده و استمرار آنلاین',
        title: 'ارتباط زنده بین جلسات؛ وبینارهای تخصصی، نقد پروژه و پیگیری تکالیف در پورتال',
        lead: 'یادگیری به روزِ کارگاه حضوری محدود نمی‌شود. در طول هفته، نوجوان از طریق وبینارهای زنده، کارگاه‌های مکمل آنلاین و پورتال اختصاصی تکلیف خود را پیش می‌برد و پیش از جلسه بعد بازخورد مربی را می‌گیرد.',
        cadenceLabel: 'وبینارهای زنده تعاملی + آرشیو ویدیویی و بررسی تکلیف',
        parentVisibilityNote: 'مشاهده وضعیت تحویل تکالیف و حضور آنلاین در داشبورد والدین',
        imageAsset: HOME_EDITORIAL_MEDIA.modeLiveWebinar,
    },
];

export interface TeenOutputArtifactSpec {
    id: string;
    codeFa: string;
    phaseLabel: string;
    ageGroupHint: string;
    title: string;
    description: string;
    tangibleProof: string;
    imageAsset: EditorialMediaAsset;
}

export const TEEN_REAL_OUTPUT_ARTIFACTS: TeenOutputArtifactSpec[] = [
    {
        id: 'mvp-pitch',
        codeFa: 'خروجی ۰۱',
        phaseLabel: 'فاز ۶ · مراحل ۱۱ و ۱۲',
        ageGroupHint: 'همه گروه‌های سنی (با سطح‌بندی پیچیدگی)',
        title: 'نمونه اولیه محصول (MVP) و دفاع حضوری روی صحنه',
        description:
            'تبدیل یک دغدغه واقعی به راه‌حل اولیه، ساخت ماکت یا نسخه آزمایشی، طراحی بوم کسب‌وکار و ارائه ۶ دقیقه‌ای در برابر منتورها و خانواده‌ها.',
        tangibleProof: 'فایل ارائه + نمونه اولیه ساخته‌شده + برگ ارزیابی داوران',
        imageAsset: HOME_EDITORIAL_MEDIA.outputLeadPitch,
    },
    {
        id: 'personal-atlas',
        codeFa: 'خروجی ۰۲',
        phaseLabel: 'فاز ۱ و ۲ · مراحل ۱ تا ۴',
        ageGroupHint: 'نوجوانان ۱۳ تا ۲۰ سال',
        title: 'پروفایل خودشناسی، دفترچه شواهد موفقیت و تقویم هفتگی متعادل',
        description:
            'مستندسازی نقاط قوت، علایق واقعی، سبک یادگیری و تدوین تقویم هفتگی متعادل و برنامه عادت ۲۱ روزه در مراحل ۱ تا ۳.',
        tangibleProof: 'پروفایل خودشناسی کامل + برنامه عادت ۲۱ روزه',
        imageAsset: HOME_EDITORIAL_MEDIA.outputPersonalAtlas,
    },
    {
        id: 'digital-portfolio',
        codeFa: 'خروجی ۰۳',
        phaseLabel: 'فاز ۳ تا ۵ · مراحل ۵ تا ۱۰',
        ageGroupHint: 'نوجوانان ۱۳ تا ۲۰ سال',
        title: 'پورتفولیوی دیجیتال، پروژه هوش مصنوعی و روایت برند شخصی',
        description:
            'مجموعه‌ای از پروژه‌های انجام‌شده، مستندات حل مسئله با ابزارهای هوش مصنوعی، ویدیوی معرفی ۳ دقیقه‌ای و رزومه مهارتی نوجوان.',
        tangibleProof: 'صفحه پورتفولیوی اختصاصی + ویدیوی ضبط‌شده ارائه فردی',
        imageAsset: HOME_EDITORIAL_MEDIA.outputDigitalPortfolio,
    },
    {
        id: 'business-canvas',
        codeFa: 'خروجی ۰۴',
        phaseLabel: 'فاز ۵ و ۶ · مراحل ۹ تا ۱۲',
        ageGroupHint: 'نوجوانان ۱۵ تا ۲۰ سال و دوره تکمیلی',
        title: 'بوم اعتبارسنجی مسئله، مصاحبه با کاربر و تمرین فروش اخلاقی',
        description:
            'خروج از فرضیات ذهنی، گفت‌وگو با مخاطبان واقعی، اصلاح راه‌حل بر اساس بازخورد و تجربه نخستین ارائه ارزش اخلاقی.',
        tangibleProof: 'بوم مدل ارزش تکمیل‌شده + گزارش ۵ مصاحبه واقعی',
        imageAsset: HOME_EDITORIAL_MEDIA.outputBusinessCanvas,
    },
];
