import type {
    DiscoveryProfile,
    RoadmapRadarMetric,
    SmartGoalId,
} from './landingPageLogic';
import type { GuidedJourneyStageId } from './stepByStepJourney';
import {
    DEFAULT_SITE_THEME_CONFIG,
    type SiteThemeConfig,
} from './siteThemeEngine';

export interface DynamicProofMetricItem {
    id: string;
    value: string;
    label: string;
    enabled: boolean;
}

export interface DynamicCinemaActItem {
    id: number;
    actLabel: string;
    title: string;
    subtitle: string;
    narration: string;
    imageUrl: string;
    enabled: boolean;
}

export interface DynamicHeroBoxConfig {
    kicker: string;
    headline: string;
    lead: string;
    primaryCtaText: string;
    secondaryCtaText: string;
    showCinemaBox: boolean;
    showSecondaryCta: boolean;
    showProofMetrics: boolean;
    proofMetrics: DynamicProofMetricItem[];
    cinemaActs: DynamicCinemaActItem[];
}

export interface DynamicQuestionOption {
    id: string;
    title: string;
    subtitle: string;
    shortBadge?: string;
    enabled: boolean;
}

export type DynamicQuestionFieldKey =
    | 'role'
    | 'ageGroup'
    | 'goalId'
    | 'learningStyle'
    | string;

export interface DynamicDiscoveryQuestion {
    id: string;
    fieldKey: DynamicQuestionFieldKey;
    kicker: string;
    title: string;
    enabled: boolean;
    options: DynamicQuestionOption[];
}

export interface DynamicTalentAxisConfig {
    id: string;
    subject: string;
    shortLabel: string;
    baseScore: number;
    targetScore: number;
    coachTip: string;
    linkedGoalId?: SmartGoalId;
    enabled: boolean;
}

export interface DynamicRoadmapBoxesConfig {
    kicker: string;
    customHeadline: string;
    customCoachAdvice: string;
    showThreeStepCards: boolean;
    enabledStepTypes: {
        webinar: boolean;
        product: boolean;
        course: boolean;
    };
    showRadarChartBox: boolean;
    radarTitle: string;
    radarSubtitle: string;
    showStepSimulatorBar: boolean;
    showOtpRegistrationBox: boolean;
    otpBoxTitle: string;
    otpBoxSubtitle: string;
}

export interface DynamicSubCategoryFilter {
    id: string;
    label: string;
    enabled: boolean;
}

export interface DynamicCustomContentBox {
    id: string;
    categoryId: string;
    title: string;
    subtitle: string;
    badge: string;
    metaText: string;
    actionText: string;
    imageUrl: string;
    enabled: boolean;
}

export interface DynamicStudioCategoryConfig {
    id: string;
    label: string;
    kicker: string;
    heading: string;
    enabled: boolean;
    showSubFilters: boolean;
    subFilters: DynamicSubCategoryFilter[];
}

export interface DynamicJourneyStageItem {
    id: GuidedJourneyStageId;
    numberFa: string;
    shortTitle: string;
    fullTitle: string;
    subtitle: string;
    enabled: boolean;
}

export interface DynamicSiteBuilderConfig {
    activePreset: 'full' | 'minimal_start' | 'custom';
    showFooterCtaBox: boolean;
    theme: SiteThemeConfig;
    stages: DynamicJourneyStageItem[];
    heroBox: DynamicHeroBoxConfig;
    questions: DynamicDiscoveryQuestion[];
    talents: DynamicTalentAxisConfig[];
    roadmapBoxes: DynamicRoadmapBoxesConfig;
    categories: DynamicStudioCategoryConfig[];
    customBoxes: DynamicCustomContentBox[];
    hiddenItemKeys: string[];
}

export const DEFAULT_DYNAMIC_SITE_BUILDER_CONFIG: DynamicSiteBuilderConfig = {
    activePreset: 'full',
    showFooterCtaBox: true,
    theme: DEFAULT_SITE_THEME_CONFIG,
    stages: [
        {
            id: 1,
            numberFa: '۰۱',
            shortTitle: '۱. آشنایی با استودیو',
            fullTitle: 'گام اول: آشنایی با مرکز رشد دکتر بیدی',
            subtitle: 'معرفی کوتاه مجموعه و فضای آموزشی پیش از شروع سوالات',
            enabled: true,
        },
        {
            id: 2,
            numberFa: '۰۲',
            shortTitle: '۲. استعدادیابی (سوالات)',
            fullTitle: 'گام دوم: پاسخ به سوالات هوشمند استعدادیابی',
            subtitle: 'مشخص کردن نقش، سن، هدف و سبک یادگیری به صورت تک‌به‌تک',
            enabled: true,
        },
        {
            id: 3,
            numberFa: '۰۳',
            shortTitle: '۳. نقشه راه و رادار من',
            fullTitle: 'گام سوم: نقشه راه شخصی‌سازی‌شده و نمودار راداری',
            subtitle: 'مشاهده مسیر پیشنهادی و رادار استعدادها',
            enabled: true,
        },
        {
            id: 4,
            numberFa: '۰۴',
            shortTitle: '۴. وبینارها و خدمات',
            fullTitle: 'گام چهارم: دسترسی به دسته‌بندی‌ها و خدمات فعال',
            subtitle: 'مشاهده وبینارها، کتاب‌ها، دوره‌ها و رزرو مشاوره',
            enabled: true,
        },
    ],
    heroBox: {
        kicker: 'گام اول · آشنایی با مرکز رشد دکتر بیدی',
        headline: 'مسیر آینده نوجوانتان را مرحله‌به‌مرحله و علمی بسازید',
        lead: 'بدون سردرگمی بین ده‌ها بخش مختلف: ابتدا با محورهای اصلی مرکز آشنا شوید، سپس در گام بعدی با پاسخ به چند سوال کوتاه، نقشه راه اختصاصی خود را تحویل بگیرید.',
        primaryCtaText: 'شروع گام بعدی: پاسخ به سوالات استعدادیابی',
        secondaryCtaText: 'اکران تمام‌صفحه تیزر سینمایی',
        showCinemaBox: true,
        showSecondaryCta: true,
        showProofMetrics: false,
        proofMetrics: [
            {
                id: 'metric-students',
                value: 'نوجوانان ۱۳ تا ۲۰ سال',
                label: 'مخاطب برنامه رشد',
                enabled: false,
            },
            {
                id: 'metric-instructors',
                value: 'منتورینگ تخصصی',
                label: 'همراهی و راهبری فردی',
                enabled: true,
            },
            {
                id: 'metric-satisfaction',
                value: '۱۲ مرحله در ۶ فاز',
                label: 'ساختار برنامه رشد',
                enabled: true,
            },
        ],
        cinemaActs: [
            {
                id: 1,
                actLabel: 'پرده اول · کشف استعداد پنهان',
                title: 'هر نوجوان، یک استعداد کشف‌نشده دارد که در کلاس‌های سنتی دیده نمی‌شود',
                subtitle: 'استعدادیابی علمی، شناخت تیپ شخصیتی و طراحی مسیر تحصیلی و شغلی',
                narration:
                    'در مرکز رشد و کارآفرینی دکتر بیدی، به‌جای آموزش‌های تکراری و یکسان، ابتدا با ابزارهای استاندارد استعدادیابی و نقشه ۱۲ مرحله‌ای رشد، مسیر واقعی نوجوان را ترسیم می‌کنیم.',
                imageUrl: '/src/assets/images/cinema_scene_talent_1794416101826.jpg',
                enabled: true,
            },
            {
                id: 2,
                actLabel: 'پرده دوم · فن بیان، تمرکز و کوچینگ زنده',
                title: 'از تردید و کم‌رویی تا سخنرانی با عزت‌نفس و رهبری جمع',
                subtitle: 'وبینارهای تعاملی زنده، کارگاه‌های فن بیان و جلسات کوچینگ تخصصی',
                narration:
                    'در استودیوهای زنده و کارگاه‌های تعاملی دکتر بیدی، نوجوانان در کنار منتورهای باتجربه یاد می‌گیرند چگونه ترس از صحبت در جمع را کنار بگذارند، تمرکز عمیق بسازند و ارتباط موثر برقرار کنند.',
                imageUrl: '/src/assets/images/cinema_scene_mentorship_1794416103202.jpg',
                enabled: true,
            },
            {
                id: 3,
                actLabel: 'پرده سوم · کارآفرینی و ساخت آینده واقعی',
                title: 'حالا نوبت کارگردانی مسیر رشد توست؛ سناریوی اختصاصی‌ات را بسازیم!',
                subtitle: 'سواد مالی، دوره‌های پروژه‌محور، کتاب‌های کاربردی و پادکست رادیو رشد',
                narration:
                    'اکنون نوبت شماست! در گام بعدی با پاسخ به سوالات کوتاه، موتور هوشمند مرکز رشد دقیق‌ترین نقشه راه را اختصاصاً برای شما می‌چیند.',
                imageUrl: '/src/assets/images/cinema_scene_future_1794416103666.jpg',
                enabled: true,
            },
        ],
    },
    questions: [
        {
            id: 'q-role',
            fieldKey: 'role',
            kicker: 'سوال نقش کاربر',
            title: 'شما به عنوان چه کسی وارد سایت شده‌اید؟',
            enabled: true,
            options: [
                {
                    id: 'teen',
                    title: 'نوجوان و دانش‌پذیر هستم',
                    subtitle: 'می‌خواهم استعداد، مهارت و مسیر آینده خودم را کشف کنم',
                    shortBadge: 'نوجوان',
                    enabled: true,
                },
                {
                    id: 'parent',
                    title: 'پدر یا مادر هستم',
                    subtitle: 'به دنبال بهترین نقشه راه علمی برای رشد و هدایت فرزندم هستم',
                    shortBadge: 'والدین',
                    enabled: true,
                },
            ],
        },
        {
            id: 'q-age',
            fieldKey: 'ageGroup',
            kicker: 'سوال مقطع سنی',
            title: 'نوجوان در کدام بازه سنی قرار دارد؟',
            enabled: true,
            options: [
                {
                    id: '13_14',
                    title: '۱۳ تا ۱۴ سال (متوسطه اول)',
                    subtitle: 'پایه هفتم و هشتم · کشف استعداد، ارزش‌ها و اعتمادبه‌نفس',
                    shortBadge: '۱۳ تا ۱۴ سال',
                    enabled: true,
                },
                {
                    id: '15_17',
                    title: '۱۵ تا ۱۷ سال (متوسطه دوم)',
                    subtitle: 'پایه نهم تا یازدهم · مدیریت شخصی، فن بیان، هوش مصنوعی و مسیر تحصیلی',
                    shortBadge: '۱۵ تا ۱۷ سال',
                    enabled: true,
                },
                {
                    id: '18_20',
                    title: '۱۸ تا ۲۰ سال (مسیر دانشگاه و بازار کار)',
                    subtitle: 'پایه دوازدهم تا دانشگاه · ساخت نمونه‌کار، برند شخصی و پروژه کارآفرینی',
                    shortBadge: '۱۸ تا ۲۰ سال',
                    enabled: true,
                },
            ],
        },
        {
            id: 'q-goal',
            fieldKey: 'goalId',
            kicker: 'سوال اولویت و هدف',
            title: 'مهم‌ترین اولویت و دغدغه فعلی شما چیست؟',
            enabled: true,
            options: [
                {
                    id: 'talent',
                    title: 'کشف استعداد و انتخاب رشته',
                    subtitle: 'می‌خواهم استعداد واقعی و مسیر تحصیلی/شغلی نوجوان را بشناسم',
                    shortBadge: 'کشف استعداد',
                    enabled: true,
                },
                {
                    id: 'planning',
                    title: 'تمرکز، نظم و مدیریت شخصی',
                    subtitle: 'به دنبال رفع اهمال‌کاری، نظم شخصی و برنامه‌ریزی هفتگی متعادل هستم',
                    shortBadge: 'نظم و مدیریت شخصی',
                    enabled: true,
                },
                {
                    id: 'communication',
                    title: 'فن بیان، عزت‌نفس و ارتباطات',
                    subtitle: 'می‌خواهم اعتمادبه‌نفس، فن بیان و ارتباط نوجوان تقویت شود',
                    shortBadge: 'فن بیان و ارتباط',
                    enabled: true,
                },
                {
                    id: 'entrepreneurship',
                    title: 'سواد مالی و کارآفرینی نوجوان',
                    subtitle: 'می‌خواهم نوجوان ساخت پروژه واقعی، هوش مالی و کارآفرینی را تجربه کند',
                    shortBadge: 'هوش مالی و کارآفرینی',
                    enabled: true,
                },
            ],
        },
        {
            id: 'q-style',
            fieldKey: 'learningStyle',
            kicker: 'سوال نحوه شروع',
            title: 'ترجیح می‌دهید از چه طریقی شروع کنید؟',
            enabled: true,
            options: [
                {
                    id: 'webinar',
                    title: 'وبینار زنده و کارگاه تعاملی',
                    subtitle: 'شروع سریع با کلاس آنلاین زنده و پرسش و پاسخ مستقیم با اساتید',
                    shortBadge: 'شروع با وبینار زنده',
                    enabled: true,
                },
                {
                    id: 'product',
                    title: 'کتاب و پادکست درون‌برنامه‌ای',
                    subtitle: 'مطالعه فصل نمونه کتاب‌ها و شنیدن اپیزودهای صوتی رادیو رشد',
                    shortBadge: 'شروع با کتاب و پادکست',
                    enabled: true,
                },
                {
                    id: 'course',
                    title: 'دوره جامع پروژه‌محور + کوچینگ',
                    subtitle: 'همراهی قدم‌به‌قدم در دوره VIP به همراه منتورینگ و کارگاه عملی',
                    shortBadge: 'شروع با دوره VIP',
                    enabled: true,
                },
            ],
        },
    ],
    talents: [
        {
            id: 'talent',
            subject: 'کشف استعداد و رغبت‌سنجی',
            shortLabel: 'استعدادیابی',
            baseScore: 76,
            targetScore: 96,
            coachTip: 'شناخت دقیق هوش‌های چندگانه گاردنر و تیپ شخصیتی برای انتخاب مسیر درست',
            linkedGoalId: 'talent',
            enabled: true,
        },
        {
            id: 'planning',
            subject: 'نظم و مدیریت شخصی',
            shortLabel: 'نظم و برنامه‌ریزی',
            baseScore: 64,
            targetScore: 88,
            coachTip: 'تبدیل اهداف بزرگ به تقویم هفتگی متعادل و عادت‌های ۲۱ روزه در فاز ۲ مسیر رشد',
            linkedGoalId: 'planning',
            enabled: true,
        },
        {
            id: 'communication',
            subject: 'فن بیان و هوش ارتباطی',
            shortLabel: 'فن بیان و ارتباط',
            baseScore: 68,
            targetScore: 85,
            coachTip: 'تقویت عزت‌نفس، مذاکره و ابراز وجود موثر در کارگاه‌های تعاملی',
            linkedGoalId: 'communication',
            enabled: true,
        },
        {
            id: 'entrepreneurship',
            subject: 'سواد مالی و کارآفرینی',
            shortLabel: 'هوش مالی و کارآفرینی',
            baseScore: 59,
            targetScore: 84,
            coachTip: 'یادگیری مدیریت سرمایه، ایده‌پردازی و خلق ارزش در دنیای واقعی',
            linkedGoalId: 'entrepreneurship',
            enabled: true,
        },
        {
            id: 'execution',
            subject: 'پروژه عملی و مهارت اجرایی',
            shortLabel: 'اجرای پروژه عملی',
            baseScore: 67,
            targetScore: 89,
            coachTip: 'تبدیل آموخته‌ها به اولین پروژه واقعی با همراهی گام‌به‌گام منتور',
            enabled: true,
        },
        {
            id: 'self_awareness',
            subject: 'خودآگاهی و نظم فردی',
            shortLabel: 'خودآگاهی و نظم',
            baseScore: 71,
            targetScore: 92,
            coachTip: 'مدیریت هیجان، غلبه بر اهمال‌کاری و ساختن استمرار فردی',
            enabled: true,
        },
    ],
    roadmapBoxes: {
        kicker: 'گام سوم · نقشه راه و نمودار راداری شما',
        customHeadline: '',
        customCoachAdvice: '',
        showThreeStepCards: true,
        enabledStepTypes: {
            webinar: true,
            product: true,
            course: true,
        },
        showRadarChartBox: true,
        radarTitle: 'رادار تعاملی پیشرفت در محورهای استعدادیابی و مهارت',
        radarSubtitle:
            'هر یک از محورهای استعداد زیر کاملاً داینامیک است؛ روی هر محور کلیک کنید تا تحلیل اختصاصی آن را ببینید.',
        showStepSimulatorBar: true,
        showOtpRegistrationBox: true,
        otpBoxTitle: 'ثبت شماره همراه (ورود آزمایشی) جهت ذخیره نقشه راه در حساب کاربری',
        otpBoxSubtitle: 'احراز هویت آزمایشی سریع با کد ۶ رقمی',
    },
    categories: [
        {
            id: 'webinars',
            label: 'وبینارهای زنده',
            kicker: 'رویدادها و کارگاه‌های تعاملی',
            heading: 'وبینارها و نشست‌های زنده مرکز رشد',
            enabled: true,
            showSubFilters: true,
            subFilters: [
                { id: 'all', label: 'همه وبینارها', enabled: true },
                { id: 'live', label: 'در حال برگزاری', enabled: true },
                { id: 'upcoming', label: 'به‌زودی', enabled: true },
                { id: 'recorded', label: 'دارای بازپخش', enabled: true },
            ],
        },
        {
            id: 'products',
            label: 'کتاب‌ها و پادکست‌ها',
            kicker: 'کتابخانه و رادیو رشد',
            heading: 'کتاب‌های کاربردی، ژورنال‌ها و پادکست‌های صوتی',
            enabled: true,
            showSubFilters: true,
            subFilters: [
                { id: 'all', label: 'همه محصولات', enabled: true },
                { id: 'book', label: 'کتاب و ژورنال', enabled: true },
                { id: 'podcast', label: 'پادکست صوتی', enabled: true },
                { id: 'physical', label: 'بسته فیزیکی', enabled: true },
            ],
        },
        {
            id: 'courses',
            label: 'دوره‌های آموزشی',
            kicker: 'آکادمی تخصصی نوجوان و والدین',
            heading: 'دوره‌های جامع با اساتید مجرب',
            enabled: true,
            showSubFilters: false,
            subFilters: [],
        },
        {
            id: 'consultation',
            label: 'رزرو مشاوره رایگان',
            kicker: 'همراهی فردبه‌فرد و کوچینگ',
            heading: 'درخواست جلسه مشاوره و استعدادیابی',
            enabled: true,
            showSubFilters: false,
            subFilters: [],
        },
    ],
    customBoxes: [],
    hiddenItemKeys: [],
};

const PERSIAN_STAGE_NUMBERS = ['۰۱', '۰۲', '۰۳', '۰۴', '۰۵', '۰۶', '۰۷', '۰۸'];

/**
 * Returns only the enabled stages with sequential Persian numbering (۰۱, ۰۲, ...)
 * Guarantees at least 1 stage is returned so the UI is never blank.
 */
export function getEnabledJourneyStages(
    config: DynamicSiteBuilderConfig
): (DynamicJourneyStageItem & { displayOrderNumberFa: string })[] {
    const raw = Array.isArray(config?.stages)
        ? config.stages
        : DEFAULT_DYNAMIC_SITE_BUILDER_CONFIG.stages;
    const enabled = raw.filter((s) => s.enabled);
    const list = enabled.length > 0 ? enabled : [raw[0] || DEFAULT_DYNAMIC_SITE_BUILDER_CONFIG.stages[0]];

    return list.map((stage, idx) => ({
        ...stage,
        displayOrderNumberFa: PERSIAN_STAGE_NUMBERS[idx] || String(idx + 1),
    }));
}

/**
 * Returns only enabled questions that have at least 1 enabled option.
 */
export function getEnabledDiscoveryQuestions(
    config: DynamicSiteBuilderConfig
): DynamicDiscoveryQuestion[] {
    const raw = Array.isArray(config?.questions)
        ? config.questions
        : DEFAULT_DYNAMIC_SITE_BUILDER_CONFIG.questions;
    return raw
        .filter((q) => q.enabled)
        .map((q) => ({
            ...q,
            options: (q.options || []).filter((opt) => opt.enabled),
        }))
        .filter((q) => q.options.length > 0);
}

/**
 * Returns only enabled studio categories in Step 4.
 */
export function getEnabledStudioCategories(
    config: DynamicSiteBuilderConfig
): DynamicStudioCategoryConfig[] {
    const raw = Array.isArray(config?.categories)
        ? config.categories
        : DEFAULT_DYNAMIC_SITE_BUILDER_CONFIG.categories;
    return raw.filter((cat) => cat.enabled);
}

/**
 * Builds dynamic radar metrics from `config.talents` (only enabled axes),
 * adjusting scores based on the user's profile and completed roadmap steps.
 */
export function buildDynamicTalentRadarMetrics(
    config: DynamicSiteBuilderConfig,
    profile: DiscoveryProfile,
    completedStepNumbers: number[] = [1]
): RoadmapRadarMetric[] {
    const rawTalents = Array.isArray(config?.talents)
        ? config.talents
        : DEFAULT_DYNAMIC_SITE_BUILDER_CONFIG.talents;
    const enabledTalents = rawTalents.filter((t) => t.enabled);

    if (enabledTalents.length === 0) {
        return [];
    }

    const uniqueCompleted = Array.from(
        new Set(completedStepNumbers.filter((n) => n >= 1 && n <= 3))
    );
    const stepBoost = uniqueCompleted.length * 4;
    const verifiedBonus = profile?.syncedToDb ? 3 : 0;

    return enabledTalents.map((talent) => {
        const isPrimaryAxis =
            Boolean(talent.linkedGoalId) && talent.linkedGoalId === profile?.goalId;
        const primaryExtra = isPrimaryAxis ? 6 : 0;

        const targetScore = Math.min(100, Math.max(40, Number(talent.targetScore) || 90));
        const rawCurrent =
            (Number(talent.baseScore) || 60) + stepBoost + primaryExtra + verifiedBonus;
        const currentScore = Math.min(targetScore - 2, Math.max(20, rawCurrent));
        const projectedScore = Math.min(100, Math.max(targetScore, currentScore + 15));

        return {
            axisId: talent.id as any,
            subject: talent.subject,
            shortLabel: talent.shortLabel,
            currentScore,
            targetScore,
            projectedScore,
            fullMark: 100,
            isPrimaryAxis,
            linkedGoalId: talent.linkedGoalId,
            coachTip: talent.coachTip,
        };
    });
}

/**
 * Applies either the 'minimal_start' preset (for early launch when few items are ready)
 * or 'full' preset (all studio modules active).
 */
export function applySiteBuilderPreset(
    current: DynamicSiteBuilderConfig,
    preset: 'full' | 'minimal_start'
): DynamicSiteBuilderConfig {
    if (preset === 'full') {
        return {
            ...DEFAULT_DYNAMIC_SITE_BUILDER_CONFIG,
            theme: current.theme || DEFAULT_SITE_THEME_CONFIG,
            activePreset: 'full',
        };
    }

    // Minimal Start Preset: tailored for early stage when books/courses or extra questions aren't ready yet
    return {
        ...current,
        activePreset: 'minimal_start',
        showFooterCtaBox: false,
        stages: current.stages.map((s) => ({
            ...s,
            enabled: true,
        })),
        heroBox: {
            ...current.heroBox,
            headline: 'مسیر استعدادیابی و مشاوره اختصاصی نوجوانان',
            lead: 'ما در گام اول شروع مسیر هستیم؛ با پاسخ به ۲ سوال کوتاه، اولویت رشد خود را مشخص کنید تا نقشه اولیه و زمان مشاوره اختصاصی برایتان تنظیم شود.',
            showCinemaBox: true,
            showSecondaryCta: false,
            showProofMetrics: false,
            cinemaActs: current.heroBox.cinemaActs.map((act, idx) => ({
                ...act,
                enabled: idx === 0, // Only 1 main hero image card instead of 3 acts
            })),
        },
        questions: current.questions.map((q) => ({
            ...q,
            // Only keep Role and Goal questions enabled for a super-fast 2-question start
            enabled: q.fieldKey === 'role' || q.fieldKey === 'goalId',
        })),
        talents: current.talents.map((t, idx) => ({
            ...t,
            // Keep top 4 core talents in minimal mode
            enabled: idx < 4,
        })),
        roadmapBoxes: {
            ...current.roadmapBoxes,
            showThreeStepCards: true,
            enabledStepTypes: {
                webinar: true,
                product: false, // Hide books/products until ready
                course: false, // Hide courses until ready
            },
            showRadarChartBox: true,
            showStepSimulatorBar: false,
            showOtpRegistrationBox: true,
        },
        categories: current.categories.map((cat) => ({
            ...cat,
            // Only show Webinars and Free Consultation at early launch
            enabled: cat.id === 'webinars' || cat.id === 'consultation',
        })),
    };
}

/**
 * Pure mutators for unit testing & state updates
 */
export function toggleDynamicStage(
    config: DynamicSiteBuilderConfig,
    stageId: GuidedJourneyStageId
): DynamicSiteBuilderConfig {
    const nextStages = config.stages.map((s) =>
        s.id === stageId ? { ...s, enabled: !s.enabled } : s
    );
    // Prevent disabling all stages
    if (!nextStages.some((s) => s.enabled)) {
        return config;
    }
    return {
        ...config,
        activePreset: 'custom',
        stages: nextStages,
    };
}

export function addDynamicQuestion(
    config: DynamicSiteBuilderConfig,
    title: string,
    kicker = 'سوال سفارشی جدید',
    optionTitles: string[] = ['گزینه اول', 'گزینه دوم']
): DynamicSiteBuilderConfig {
    const cleanTitle = title.trim();
    if (!cleanTitle) return config;
    const id = `q-custom-${Date.now()}`;
    const validOptions = optionTitles
        .map((t) => t.trim())
        .filter(Boolean)
        .map((t, idx) => ({
            id: `${id}-opt-${idx + 1}`,
            title: t,
            subtitle: 'گزینه قابل ویرایش در پنل داینامیک',
            shortBadge: t,
            enabled: true,
        }));

    const newQuestion: DynamicDiscoveryQuestion = {
        id,
        fieldKey: id,
        kicker: kicker.trim() || 'سوال سفارشی',
        title: cleanTitle,
        enabled: true,
        options:
            validOptions.length > 0
                ? validOptions
                : [
                      {
                          id: `${id}-opt-1`,
                          title: 'گزینه اول',
                          subtitle: '',
                          enabled: true,
                      },
                  ],
    };

    return {
        ...config,
        activePreset: 'custom',
        questions: [...config.questions, newQuestion],
    };
}

export function removeDynamicQuestion(
    config: DynamicSiteBuilderConfig,
    questionId: string
): DynamicSiteBuilderConfig {
    return {
        ...config,
        activePreset: 'custom',
        questions: config.questions.filter((q) => q.id !== questionId),
    };
}

export function addDynamicTalentAxis(
    config: DynamicSiteBuilderConfig,
    subject: string,
    shortLabel: string,
    baseScore = 65,
    targetScore = 90,
    coachTip = 'محور سفارشی اضافه‌شده توسط مدیر استودیو'
): DynamicSiteBuilderConfig {
    const cleanSubject = subject.trim();
    if (!cleanSubject) return config;
    const cleanShort = shortLabel.trim() || cleanSubject.slice(0, 18);
    const newTalent: DynamicTalentAxisConfig = {
        id: `talent-${Date.now()}`,
        subject: cleanSubject,
        shortLabel: cleanShort,
        baseScore: Math.min(98, Math.max(20, Number(baseScore) || 65)),
        targetScore: Math.min(100, Math.max(40, Number(targetScore) || 90)),
        coachTip: coachTip.trim(),
        enabled: true,
    };
    return {
        ...config,
        activePreset: 'custom',
        talents: [...config.talents, newTalent],
    };
}

export function removeDynamicTalentAxis(
    config: DynamicSiteBuilderConfig,
    talentId: string
): DynamicSiteBuilderConfig {
    return {
        ...config,
        activePreset: 'custom',
        talents: config.talents.filter((t) => t.id !== talentId),
    };
}

export function addDynamicCategory(
    config: DynamicSiteBuilderConfig,
    label: string,
    heading?: string
): DynamicSiteBuilderConfig {
    const cleanLabel = label.trim();
    if (!cleanLabel) return config;
    const id = `cat-${Date.now()}`;
    const newCat: DynamicStudioCategoryConfig = {
        id,
        label: cleanLabel,
        kicker: 'دسته‌بندی سفارشی جدید',
        heading: heading?.trim() || cleanLabel,
        enabled: true,
        showSubFilters: false,
        subFilters: [],
    };
    return {
        ...config,
        activePreset: 'custom',
        categories: [...config.categories, newCat],
    };
}

export function removeDynamicCategory(
    config: DynamicSiteBuilderConfig,
    categoryId: string
): DynamicSiteBuilderConfig {
    return {
        ...config,
        activePreset: 'custom',
        categories: config.categories.filter((c) => c.id !== categoryId),
    };
}

export function addDynamicCustomBox(
    config: DynamicSiteBuilderConfig,
    box: Omit<DynamicCustomContentBox, 'id' | 'enabled'>
): DynamicSiteBuilderConfig {
    const cleanTitle = box.title.trim();
    if (!cleanTitle) return config;
    const created: DynamicCustomContentBox = {
        ...box,
        id: `box-${Date.now()}`,
        title: cleanTitle,
        enabled: true,
    };
    return {
        ...config,
        activePreset: 'custom',
        customBoxes: [created, ...(config.customBoxes || [])],
    };
}

export function removeDynamicCustomBox(
    config: DynamicSiteBuilderConfig,
    boxId: string
): DynamicSiteBuilderConfig {
    return {
        ...config,
        activePreset: 'custom',
        customBoxes: (config.customBoxes || []).filter((b) => b.id !== boxId),
    };
}
