export type WebinarFilterStatus = 'all' | 'live' | 'upcoming' | 'recorded';
export type ProductFilterCategory = 'all' | 'book' | 'podcast' | 'physical';
export type StudioStageTab = 'spotlight' | 'webinars' | 'products' | 'courses' | 'consultation';
export type SmartGoalId = 'talent' | 'planning' | 'communication' | 'entrepreneurship';

export type DiscoveryRole = 'teen' | 'parent';
export type DiscoveryAgeGroup = '13_14' | '15_17' | '18_20' | '12_14' | '15_16' | '17_18';
export type NormalizedDiscoveryAgeGroup = '13_14' | '15_17' | '18_20';
export type DiscoveryLearningStyle = 'webinar' | 'product' | 'course';

export function normalizeDiscoveryAgeGroup(ageGroup?: string): NormalizedDiscoveryAgeGroup {
    if (ageGroup === '12_14' || ageGroup === '13_14') return '13_14';
    if (ageGroup === '17_18' || ageGroup === '18_20') return '18_20';
    return '15_17';
}

export interface DiscoveryProfile {
    role: DiscoveryRole;
    ageGroup: DiscoveryAgeGroup;
    goalId: SmartGoalId;
    learningStyle: DiscoveryLearningStyle;
    completed: boolean;
    fullName?: string;
    phone?: string;
    isRegistered?: boolean;
    otpVerified?: boolean;
    syncedToDb?: boolean;
    syncedAt?: string | null;
    updatedAt?: string;
    lastStep?: 1 | 2 | 3 | 4 | 5;
}

export const DISCOVERY_STORAGE_KEY = 'roshd_discovery_wizard_v1';
export const DISCOVERY_TEMP_DRAFT_KEY = 'roshd_discovery_temp_draft_v1';

export const DEFAULT_DISCOVERY_PROFILE: DiscoveryProfile = {
    role: 'teen',
    ageGroup: '15_17',
    goalId: 'talent',
    learningStyle: 'webinar',
    completed: false,
    fullName: '',
    phone: '',
    isRegistered: false,
    otpVerified: false,
    syncedToDb: false,
    syncedAt: null,
    updatedAt: '',
    lastStep: 1,
};

export interface WizardDatabasePayload {
    source: 'discovery_wizard';
    fullName: string;
    phone: string;
    role: DiscoveryRole;
    ageGroup: DiscoveryAgeGroup;
    goalId: SmartGoalId;
    learningStyle: DiscoveryLearningStyle;
    preservedAt: string;
}

export function createTemporaryWizardDraft(
    updates: Partial<DiscoveryProfile>,
    current: DiscoveryProfile = DEFAULT_DISCOVERY_PROFILE,
    nowIso: string = new Date().toISOString()
): DiscoveryProfile {
    const merged: DiscoveryProfile = {
        ...current,
        ...updates,
        updatedAt: nowIso,
    };
    // If core wizard answers changed, mark as needing fresh DB sync unless explicitly set
    const answerKeysChanged =
        (updates.role !== undefined && updates.role !== current.role) ||
        (updates.ageGroup !== undefined && updates.ageGroup !== current.ageGroup) ||
        (updates.goalId !== undefined && updates.goalId !== current.goalId) ||
        (updates.learningStyle !== undefined && updates.learningStyle !== current.learningStyle);

    if (answerKeysChanged && updates.syncedToDb === undefined) {
        merged.syncedToDb = false;
    }

    return merged;
}

export function markWizardDraftSyncedToDb(
    profile: DiscoveryProfile,
    fullName: string,
    phone: string,
    syncedAtIso: string = new Date().toISOString()
): DiscoveryProfile {
    return {
        ...profile,
        fullName: String(fullName || '').trim(),
        phone: normalizeDiscoveryPhone(phone),
        completed: true,
        isRegistered: true,
        otpVerified: true,
        syncedToDb: true,
        syncedAt: syncedAtIso,
        updatedAt: syncedAtIso,
        lastStep: 5,
    };
}

export function buildWizardDatabasePayload(
    profile: DiscoveryProfile,
    fullName?: string,
    phone?: string
): WizardDatabasePayload {
    const resolvedName = String(fullName ?? profile.fullName ?? '').trim();
    const resolvedPhone = normalizeDiscoveryPhone(String(phone ?? profile.phone ?? ''));
    return {
        source: 'discovery_wizard',
        fullName: resolvedName,
        phone: resolvedPhone,
        role: profile.role,
        ageGroup: profile.ageGroup,
        goalId: profile.goalId,
        learningStyle: profile.learningStyle,
        preservedAt: profile.updatedAt || new Date().toISOString(),
    };
}

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function normalizeDiscoveryPhone(rawPhone: string): string {
    return String(rawPhone || '')
        .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
        .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
        .replace(/[\s-]/g, '');
}

export function normalizeOtpCode(rawCode: string): string {
    return String(rawCode || '')
        .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
        .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
        .replace(/\D/g, '')
        .slice(0, 6);
}

export function validateOtpCodeFormat(rawCode: string): {
    valid: boolean;
    normalizedCode: string;
    error?: string;
} {
    const normalizedCode = normalizeOtpCode(rawCode);
    if (!/^\d{6}$/.test(normalizedCode)) {
        return {
            valid: false,
            normalizedCode,
            error: 'لطفاً کد تایید ۶ رقمی آزمایشی را کامل وارد کنید.',
        };
    }
    return {
        valid: true,
        normalizedCode,
    };
}

export function validateDiscoveryRegistration(
    fullName: string,
    rawPhone: string
): { valid: boolean; normalizedName: string; normalizedPhone: string; error?: string } {
    const normalizedName = String(fullName || '').trim();
    const normalizedPhone = normalizeDiscoveryPhone(rawPhone);

    if (normalizedName.length < 2) {
        return {
            valid: false,
            normalizedName,
            normalizedPhone,
            error: 'لطفاً نام و نام خانوادگی خود را وارد کنید.',
        };
    }

    if (!/^09\d{9}$/.test(normalizedPhone)) {
        return {
            valid: false,
            normalizedName,
            normalizedPhone,
            error: 'لطفاً شماره موبایل معتبر ۱۱ رقمی (با شروع ۰۹) وارد کنید.',
        };
    }

    return {
        valid: true,
        normalizedName,
        normalizedPhone,
    };
}

export const DISCOVERY_ROLE_OPTIONS: {
    id: DiscoveryRole;
    title: string;
    subtitle: string;
}[] = [
    {
        id: 'teen',
        title: 'نوجوان و دانش‌پذیر هستم',
        subtitle: 'می‌خواهم استعداد، مهارت و مسیر آینده خودم را کشف کنم',
    },
    {
        id: 'parent',
        title: 'پدر یا مادر هستم',
        subtitle: 'به دنبال بهترین نقشه راه علمی برای رشد و هدایت فرزندم هستم',
    },
];

export const DISCOVERY_AGE_OPTIONS: {
    id: NormalizedDiscoveryAgeGroup;
    title: string;
    subtitle: string;
    shortBadge: string;
}[] = [
    {
        id: '13_14',
        title: '۱۳ تا ۱۴ سال (متوسطه اول)',
        subtitle: 'پایه هفتم و هشتم · کشف استعداد، ارزش‌ها و اعتمادبه‌نفس',
        shortBadge: '۱۳ تا ۱۴ سال',
    },
    {
        id: '15_17',
        title: '۱۵ تا ۱۷ سال (متوسطه دوم)',
        subtitle: 'پایه نهم تا یازدهم · مدیریت شخصی، فن بیان، هوش مصنوعی و مسیر تحصیلی',
        shortBadge: '۱۵ تا ۱۷ سال',
    },
    {
        id: '18_20',
        title: '۱۸ تا ۲۰ سال (مسیر دانشگاه و بازار کار)',
        subtitle: 'پایه دوازدهم تا دانشگاه · ساخت نمونه‌کار، برند شخصی و پروژه کارآفرینی',
        shortBadge: '۱۸ تا ۲۰ سال',
    },
];

export const DISCOVERY_STYLE_OPTIONS: {
    id: DiscoveryLearningStyle;
    title: string;
    subtitle: string;
    shortBadge: string;
}[] = [
    {
        id: 'webinar',
        title: 'وبینار زنده و کارگاه تعاملی',
        subtitle: 'شروع سریع با کلاس آنلاین زنده و پرسش و پاسخ مستقیم با اساتید',
        shortBadge: 'شروع با وبینار زنده',
    },
    {
        id: 'product',
        title: 'کتاب و پادکست درون‌برنامه‌ای',
        subtitle: 'مطالعه فصل نمونه کتاب‌ها و شنیدن اپیزودهای صوتی رادیو رشد',
        shortBadge: 'شروع با کتاب و پادکست',
    },
    {
        id: 'course',
        title: 'دوره جامع پروژه‌محور + کوچینگ',
        subtitle: 'همراهی قدم‌به‌قدم در دوره VIP به همراه منتورینگ و کارگاه عملی',
        shortBadge: 'شروع با دوره VIP',
    },
];

export interface SmartGoalOption {
    id: SmartGoalId;
    shortTitle: string;
    questionLabel: string;
    summary: string;
    recommendedActionText: string;
    webinarIndex: number;
    productIndex: number;
    courseIndex: number;
    serviceIndex: number;
}

export const SMART_PATH_GOALS: SmartGoalOption[] = [
    {
        id: 'talent',
        shortTitle: 'کشف استعداد و انتخاب رشته',
        questionLabel: 'می‌خواهم استعداد واقعی و مسیر تحصیلی/شغلی نوجوان را بشناسم',
        summary: 'ترکیب وبینار زنده استعدادیابی، کتاب قطب‌نمای استعداد و دوره جامع طراحی آینده نوجوان (VIP).',
        recommendedActionText: 'شروع با وبینار زنده استعدادیابی + فصل اول کتاب قطب‌نمای استعداد',
        webinarIndex: 0,
        productIndex: 0,
        courseIndex: 0,
        serviceIndex: 0,
    },
    {
        id: 'planning',
        shortTitle: 'نظم و مدیریت شخصی',
        questionLabel: 'به دنبال رفع اهمال‌کاری، نظم شخصی و تقویم هفتگی متعادل هستم',
        summary: 'ترکیب کارگاه آنلاین تصمیم‌گیری و هدف‌گذاری، پادکست رادیو رشد و دفترچه برنامه‌ریزی مسیر ۱۲ مرحله‌ای.',
        recommendedActionText: 'شنیدن اپیزود قانون ۵ ثانیه + شروع برنامه عادت ۲۱ روزه',
        webinarIndex: 1,
        productIndex: 1,
        courseIndex: 1,
        serviceIndex: 2,
    },
    {
        id: 'communication',
        shortTitle: 'فن بیان، عزت‌نفس و ارتباطات',
        questionLabel: 'می‌خواهم اعتمادبه‌نفس، فن بیان و ارتباط نوجوان تقویت شود',
        summary: 'ترکیب سمینار فن بیان و مذاکره، بسته ۸۰ کارت خودشناسی و کوچینگ ارتباط مؤثر.',
        recommendedActionText: 'مشاهده کارگاه فن بیان + تمرین با کارت‌های کوچینگ و خودشناسی',
        webinarIndex: 3,
        productIndex: 3,
        courseIndex: 2,
        serviceIndex: 1,
    },
    {
        id: 'entrepreneurship',
        shortTitle: 'سواد مالی و کارآفرینی نوجوان',
        questionLabel: 'می‌خواهم نوجوان ساخت پروژه واقعی، هوش مالی و کارآفرینی را تجربه کند',
        summary: 'ترکیب نشست تخصصی والدین و نوجوانان، دفترچه برنامه‌ریزی مسیر و دوره هوش مالی و کارآفرینی.',
        recommendedActionText: 'ورود به مسیر پروژه‌محور کارآفرینی + طراحی نقشه آینده',
        webinarIndex: 2,
        productIndex: 2,
        courseIndex: 3,
        serviceIndex: 2,
    },
];

export interface LandingSectionDescriptor {
    id: string;
    title: string;
    priority: 'instant' | 'lazy';
    order: number;
}

export const LANDING_PAGE_SECTIONS: LandingSectionDescriptor[] = [
    { id: 'home-hero', title: 'استودیو و مسیریاب هوشمند', priority: 'instant', order: 1 },
    { id: 'home-webinars', title: 'وبینارها و کارگاه‌های زنده', priority: 'instant', order: 2 },
    { id: 'home-products', title: 'محصولات، کتاب‌ها و پادکست‌ها', priority: 'instant', order: 3 },
    { id: 'home-courses', title: 'دوره‌های تخصصی مرکز رشد', priority: 'lazy', order: 4 },
    { id: 'home-services', title: 'خدمات کوچینگ و استعدادیابی', priority: 'lazy', order: 5 },
    { id: 'home-consultation', title: 'رزرو نوبت مشاوره رایگان', priority: 'lazy', order: 6 },
];

export function resolveSmartRecommendation<W, P, C, S>(
    goalId: SmartGoalId,
    webinars: W[],
    products: P[],
    courses: C[],
    services: S[]
): {
    goal: SmartGoalOption;
    webinar: W | null;
    product: P | null;
    course: C | null;
    service: S | null;
} {
    const goal = SMART_PATH_GOALS.find((g) => g.id === goalId) || SMART_PATH_GOALS[0];
    const safeWebinars = Array.isArray(webinars) ? webinars : [];
    const safeProducts = Array.isArray(products) ? products : [];
    const safeCourses = Array.isArray(courses) ? courses : [];
    const safeServices = Array.isArray(services) ? services : [];

    return {
        goal,
        webinar: safeWebinars[goal.webinarIndex] ?? safeWebinars[0] ?? null,
        product: safeProducts[goal.productIndex] ?? safeProducts[0] ?? null,
        course: safeCourses[goal.courseIndex] ?? safeCourses[0] ?? null,
        service: safeServices[goal.serviceIndex] ?? safeServices[0] ?? null,
    };
}

export interface RoadmapStepItem {
    stepNumber: number;
    stepBadge: string;
    type: 'webinar' | 'product' | 'course';
    categoryLabel: string;
    actionLabel: string;
    isPrimaryFocus: boolean;
    data: any;
}

export interface PersonalizedRoadmapResult {
    headline: string;
    coachAdvice: string;
    profileBadges: string[];
    goal: SmartGoalOption;
    steps: RoadmapStepItem[];
}

export function buildPersonalizedRoadmap(
    profile: DiscoveryProfile,
    webinars: any[],
    products: any[],
    courses: any[],
    services: any[]
): PersonalizedRoadmapResult {
    const rec = resolveSmartRecommendation(profile.goalId, webinars, products, courses, services);
    const cleanName = String(profile.fullName || '').trim();
    const roleLabel = cleanName
        ? `${cleanName} عزیز`
        : profile.role === 'parent'
          ? 'والدین گرامی'
          : 'نوجوان عزیز';
    const normalizedAge = normalizeDiscoveryAgeGroup(profile.ageGroup);
    const ageOption =
        DISCOVERY_AGE_OPTIONS.find((a) => a.id === normalizedAge) || DISCOVERY_AGE_OPTIONS[1];
    const styleOption =
        DISCOVERY_STYLE_OPTIONS.find((s) => s.id === profile.learningStyle) ||
        DISCOVERY_STYLE_OPTIONS[0];

    const headline =
        profile.role === 'parent'
            ? `نقشه راه اختصاصی فرزند شما (${ageOption.shortBadge} · ${rec.goal.shortTitle})`
            : `نقشه راه اختصاصی تو (${ageOption.shortBadge} · ${rec.goal.shortTitle})`;

    const ageAdviceMap: Record<NormalizedDiscoveryAgeGroup, string> = {
        '13_14':
            'در سن ۱۳ تا ۱۴ سالگی، اولویت اول خودشناسی، شناخت استعدادهای ذاتی و تقویت عزت‌نفس پیش از انتخاب رشته است.',
        '15_17':
            'در بازه ۱۵ تا ۱۷ سالگی، ترکیب نظم شخصی، فن بیان، سواد دیجیتال و انتخاب مسیر تحصیلی بیشترین جهش را ایجاد می‌کند.',
        '18_20':
            'در بازه ۱۸ تا ۲۰ سالگی، تمرکز بر ساخت نمونه‌کار واقعی، کشف مسئله و اجرای پروژه کارآفرینانه کلیدی است.',
    };

    const coachAdvice = `${roleLabel}؛ ${ageAdviceMap[normalizedAge]} بر اساس انتخاب شما، گام اول با «${styleOption.title}» چیده شده است:`;

    const profileBadges = [
        profile.role === 'parent' ? 'نقش: والدین' : 'نقش: نوجوان',
        `رده سنی: ${ageOption.shortBadge}`,
        `هدف: ${rec.goal.shortTitle}`,
        styleOption.shortBadge,
    ];

    const rawCandidateMap: Record<
        DiscoveryLearningStyle,
        { type: 'webinar' | 'product' | 'course'; categoryLabel: string; actionLabel: string; data: any }
    > = {
        webinar: {
            type: 'webinar',
            categoryLabel: 'وبینار و کارگاه زنده',
            actionLabel: 'پیش‌نمایش و کد اتاق',
            data: rec.webinar,
        },
        product: {
            type: 'product',
            categoryLabel: 'کتاب و پادکست رشد',
            actionLabel: 'مطالعه نمونه رایگان',
            data: rec.product,
        },
        course: {
            type: 'course',
            categoryLabel: 'دوره تخصصی و VIP',
            actionLabel: 'بررسی سرفصل‌های دوره',
            data: rec.course,
        },
    };

    const orderMap: Record<DiscoveryLearningStyle, DiscoveryLearningStyle[]> = {
        webinar: ['webinar', 'product', 'course'],
        product: ['product', 'webinar', 'course'],
        course: ['course', 'webinar', 'product'],
    };

    const orderedKeys = orderMap[profile.learningStyle] || orderMap.webinar;
    const stepLabels = ['گام ۱ · نقطه شروع پیشنهادی', 'گام ۲ · مکمل یادگیری', 'گام ۳ · تثبیت و تسلط'];

    const steps: RoadmapStepItem[] = orderedKeys
        .map((key, idx) => {
            const item = rawCandidateMap[key];
            if (!item || !item.data) return null;
            return {
                stepNumber: idx + 1,
                stepBadge: stepLabels[idx],
                type: item.type,
                categoryLabel: item.categoryLabel,
                actionLabel: item.actionLabel,
                isPrimaryFocus: idx === 0,
                data: item.data,
            };
        })
        .filter((s): s is RoadmapStepItem => Boolean(s));

    return {
        headline,
        coachAdvice,
        profileBadges,
        goal: rec.goal,
        steps,
    };
}

export function filterLandingWebinars<T extends { status?: string }>(
    events: T[],
    filter: WebinarFilterStatus
): T[] {
    if (!Array.isArray(events)) return [];
    const statusWeight: Record<string, number> = {
        live: 0,
        upcoming: 1,
        recorded: 2,
    };
    const sorted = [...events].sort((a, b) => {
        const wa = statusWeight[a.status || ''] ?? 3;
        const wb = statusWeight[b.status || ''] ?? 3;
        return wa - wb;
    });

    if (filter === 'all') return sorted;
    return sorted.filter((ev) => ev.status === filter);
}

export function resolveProductCategory(product: {
    deliveryType?: string;
    type?: string;
}): 'book' | 'podcast' | 'physical' {
    if (product.deliveryType === 'in_app_podcast' || product.type === 'podcast') {
        return 'podcast';
    }
    if (product.deliveryType === 'physical' || product.type === 'physical') {
        return 'physical';
    }
    return 'book';
}

export function filterLandingProducts<T extends { deliveryType?: string; type?: string }>(
    products: T[],
    category: ProductFilterCategory
): T[] {
    if (!Array.isArray(products)) return [];
    if (category === 'all') return products;
    return products.filter((item) => resolveProductCategory(item) === category);
}

export type CinemaActNumber = 1 | 2 | 3;
export type CinemaTheaterStage = 'prologue' | 'questions';

export interface CinemaStoryAct {
    id: CinemaActNumber;
    actLabel: string;
    sceneCode: string;
    title: string;
    subtitle: string;
    narration: string;
    imageUrl: string;
    highlights: string[];
    metricNumber: string;
    metricLabel: string;
}

export const CINEMA_STORY_ACTS: CinemaStoryAct[] = [
    {
        id: 1,
        actLabel: 'پرده اول · کشف استعداد پنهان',
        sceneCode: 'SCENE 01 · TALENT ARCHIVE',
        title: 'هر نوجوان، یک استعداد کشف‌نشده دارد که در کلاس‌های سنتی دیده نمی‌شود',
        subtitle: 'استعدادیابی علمی، شناخت تیپ شخصیتی و طراحی مسیر تحصیلی و شغلی',
        narration:
            'در مرکز رشد و کارآفرینی دکتر بیدی، به‌جای آموزش‌های تکراری و یکسان، ابتدا با ابزارهای استاندارد استعدادیابی در فاز اول مدل ۱۲ مرحله‌ای، نقشه استعداد واقعی نوجوان را کشف می‌کنیم.',
        imageUrl: '/src/assets/images/cinema_scene_talent_1794416101826.jpg',
        highlights: [
            'تست‌ها و کارگاه‌های استاندارد کشف استعداد نوجوان',
            'طراحی مسیر اختصاصی در ۱۲ مرحله و ۶ فاز رشد',
            'تحلیل فردی نقاط قوت همراه با گزارش ویژه والدین',
        ],
        metricNumber: '۱۲ مرحله',
        metricLabel: 'نقشه راه ساختاریافته در ۶ فاز رشد نوجوان',
    },
    {
        id: 2,
        actLabel: 'پرده دوم · فن بیان، تمرکز و کوچینگ زنده',
        sceneCode: 'SCENE 02 · LIVE MENTORSHIP STAGE',
        title: 'از تردید و کم‌رویی تا سخنرانی با عزت‌نفس و رهبری جمع',
        subtitle: 'وبینارهای تعاملی زنده، کارگاه‌های فن بیان و جلسات کوچینگ تخصصی',
        narration:
            'در استودیوهای زنده و کارگاه‌های تعاملی دکتر بیدی، نوجوانان در کنار منتورهای باتجربه یاد می‌گیرند چگونه ترس از صحبت در جمع را کنار بگذارند، تمرکز عمیق بسازند و ارتباط موثر برقرار کنند.',
        imageUrl: '/src/assets/images/cinema_scene_mentorship_1794416103202.jpg',
        highlights: [
            'وبینارها و کارگاه‌های زنده با امکان پرسش و پاسخ مستقیم',
            'تقویت فن بیان، هوش هیجانی و عزت‌نفس نوجوان',
            'همراهی گام‌به‌گام کوچ‌های تخصصی با خانواده و نوجوان',
        ],
        metricNumber: '۱۳ تا ۲۰ سال',
        metricLabel: 'برنامه اختصاصی برای سه گروه سنی نوجوانان',
    },
    {
        id: 3,
        actLabel: 'پرده سوم · کارآفرینی و ساخت آینده واقعی',
        sceneCode: 'SCENE 03 · FUTURE INNOVATION LAB',
        title: 'حالا نوبت کارگردانی مسیر رشد توست؛ سناریوی اختصاصی‌ات را بسازیم!',
        subtitle: 'سواد مالی، دوره‌های پروژه‌محور، کتاب‌های کاربردی و پادکست رادیو رشد',
        narration:
            'اکنون نوبت شماست! در گام بعدی با پاسخ به ۴ سوال کوتاه، موتور هوشمند مرکز رشد دقیق‌ترین ترکیب مسیر آموزشی، کتاب، پادکست و دوره عملی را اختصاصاً برای شما می‌چیند و وارد صفحه اصلی استودیو می‌شوید.',
        imageUrl: '/src/assets/images/cinema_scene_future_1794416103666.jpg',
        highlights: [
            'آموزش سواد مالی، کارآفرینی و اجرای پروژه واقعی توسط نوجوان',
            'دسترسی آنی به کتاب‌ها، دفترچه‌های تمرین و اپیزودهای صوتی رادیو رشد',
            'چیدمان نقشه راه پیشنهادی در کمتر از یک دقیقه',
        ],
        metricNumber: '۶ فاز',
        metricLabel: 'از خودشناسی تا کارآفرینی و نقشه آینده',
    },
];

export function advanceCinemaStoryAct(currentAct: CinemaActNumber): {
    nextAct: CinemaActNumber;
    shouldEnterQuestions: boolean;
} {
    if (currentAct < 3) {
        return {
            nextAct: (currentAct + 1) as CinemaActNumber,
            shouldEnterQuestions: false,
        };
    }
    return {
        nextAct: 3,
        shouldEnterQuestions: true,
    };
}

export function getCinemaActForWizardStep(step: number): CinemaStoryAct {
    if (step <= 1) return CINEMA_STORY_ACTS[0];
    if (step <= 3) return CINEMA_STORY_ACTS[1];
    return CINEMA_STORY_ACTS[2];
}

export type RoadmapRadarAxisId =
    | 'talent'
    | 'planning'
    | 'communication'
    | 'entrepreneurship'
    | 'execution'
    | 'self_awareness';

export interface RoadmapRadarMetric {
    axisId: RoadmapRadarAxisId;
    subject: string;
    shortLabel: string;
    currentScore: number;
    targetScore: number;
    projectedScore: number;
    fullMark: number;
    isPrimaryAxis: boolean;
    linkedGoalId?: SmartGoalId;
    coachTip: string;
}

const RADAR_BASE_SCORES: Record<
    SmartGoalId,
    Record<RoadmapRadarAxisId, { base: number; target: number }>
> = {
    talent: {
        talent: { base: 64, target: 96 },
        planning: { base: 52, target: 86 },
        communication: { base: 55, target: 82 },
        entrepreneurship: { base: 48, target: 80 },
        execution: { base: 58, target: 88 },
        self_awareness: { base: 62, target: 92 },
    },
    planning: {
        talent: { base: 56, target: 85 },
        planning: { base: 66, target: 97 },
        communication: { base: 50, target: 82 },
        entrepreneurship: { base: 52, target: 84 },
        execution: { base: 60, target: 93 },
        self_awareness: { base: 58, target: 90 },
    },
    communication: {
        talent: { base: 54, target: 84 },
        planning: { base: 50, target: 83 },
        communication: { base: 65, target: 96 },
        entrepreneurship: { base: 53, target: 85 },
        execution: { base: 57, target: 88 },
        self_awareness: { base: 63, target: 93 },
    },
    entrepreneurship: {
        talent: { base: 58, target: 86 },
        planning: { base: 56, target: 88 },
        communication: { base: 58, target: 87 },
        entrepreneurship: { base: 67, target: 97 },
        execution: { base: 63, target: 94 },
        self_awareness: { base: 55, target: 86 },
    },
};

const AGE_ADJUSTMENTS: Record<NormalizedDiscoveryAgeGroup, Record<RoadmapRadarAxisId, number>> = {
    '13_14': {
        talent: 4,
        planning: -1,
        communication: 2,
        entrepreneurship: -2,
        execution: 0,
        self_awareness: 4,
    },
    '15_17': {
        talent: 2,
        planning: 3,
        communication: 3,
        entrepreneurship: 2,
        execution: 3,
        self_awareness: 2,
    },
    '18_20': {
        talent: 1,
        planning: 4,
        communication: 3,
        entrepreneurship: 5,
        execution: 5,
        self_awareness: 3,
    },
};

const STYLE_AXIS_BONUS: Record<DiscoveryLearningStyle, Partial<Record<RoadmapRadarAxisId, number>>> = {
    webinar: { communication: 4, talent: 3 },
    product: { self_awareness: 4, planning: 4 },
    course: { execution: 5, entrepreneurship: 4 },
};

export function buildRoadmapRadarData(
    profile: DiscoveryProfile,
    completedStepNumbers: number[] = [1]
): RoadmapRadarMetric[] {
    const goalKey: SmartGoalId = RADAR_BASE_SCORES[profile.goalId] ? profile.goalId : 'talent';
    const goalTable = RADAR_BASE_SCORES[goalKey];
    const normalizedAge = normalizeDiscoveryAgeGroup(profile.ageGroup);
    const ageBonus = AGE_ADJUSTMENTS[normalizedAge] || AGE_ADJUSTMENTS['15_17'];
    const styleBonus = STYLE_AXIS_BONUS[profile.learningStyle] || STYLE_AXIS_BONUS.webinar;

    const uniqueCompletedSteps = Array.from(
        new Set(completedStepNumbers.filter((n) => n >= 1 && n <= 3))
    );
    const stepCompletionBoost = uniqueCompletedSteps.length * 7;
    const verifiedBonus = profile.syncedToDb ? 4 : 0;

    const axesMeta: {
        axisId: RoadmapRadarAxisId;
        subject: string;
        shortLabel: string;
        linkedGoalId?: SmartGoalId;
        coachTip: string;
    }[] = [
        {
            axisId: 'talent',
            subject: 'کشف استعداد و رغبت‌سنجی',
            shortLabel: 'استعدادیابی',
            linkedGoalId: 'talent',
            coachTip: 'شناخت دقیق هوش‌های چندگانه گاردنر و تیپ شخصیتی برای انتخاب مسیر درست',
        },
        {
            axisId: 'planning',
            subject: 'نظم و مدیریت شخصی',
            shortLabel: 'نظم و برنامه‌ریزی',
            linkedGoalId: 'planning',
            coachTip: 'تبدیل اهداف بزرگ به تقویم هفتگی متعادل و برنامه عادت ۲۱ روزه در فاز ۲ مسیر رشد',
        },
        {
            axisId: 'communication',
            subject: 'فن بیان و هوش ارتباطی',
            shortLabel: 'فن بیان و ارتباط',
            linkedGoalId: 'communication',
            coachTip: 'تقویت عزت‌نفس، مذاکره و ابراز وجود موثر در کارگاه‌های تعاملی',
        },
        {
            axisId: 'entrepreneurship',
            subject: 'سواد مالی و کارآفرینی',
            shortLabel: 'هوش مالی و کارآفرینی',
            linkedGoalId: 'entrepreneurship',
            coachTip: 'یادگیری مدیریت سرمایه، ایده‌پردازی و خلق ارزش در دنیای واقعی',
        },
        {
            axisId: 'execution',
            subject: 'پروژه عملی و مهارت اجرایی',
            shortLabel: 'اجرای پروژه عملی',
            coachTip: 'تبدیل آموخته‌ها به اولین پروژه واقعی با همراهی گام‌به‌گام منتور',
        },
        {
            axisId: 'self_awareness',
            subject: 'خودآگاهی و نظم فردی',
            shortLabel: 'خودآگاهی و نظم',
            coachTip: 'مدیریت هیجان، غلبه بر اهمال‌کاری و ساختن استمرار فردی',
        },
    ];

    return axesMeta.map((meta) => {
        const pair = goalTable[meta.axisId];
        const isPrimaryAxis = meta.linkedGoalId === goalKey;
        const primaryStepExtra = isPrimaryAxis ? uniqueCompletedSteps.length * 3 : 0;

        const rawCurrent =
            pair.base +
            (ageBonus[meta.axisId] || 0) +
            (styleBonus[meta.axisId] || 0) +
            stepCompletionBoost +
            primaryStepExtra +
            verifiedBonus;

        const targetScore = Math.min(99, Math.max(78, pair.target));
        const currentScore = Math.min(targetScore - 2, Math.max(35, rawCurrent));
        const projectedScore = Math.min(
            99,
            Math.max(
                targetScore,
                pair.base +
                    (ageBonus[meta.axisId] || 0) +
                    (styleBonus[meta.axisId] || 0) +
                    24 +
                    (isPrimaryAxis ? 9 : 4)
            )
        );

        return {
            axisId: meta.axisId,
            subject: meta.subject,
            shortLabel: meta.shortLabel,
            currentScore,
            targetScore,
            projectedScore,
            fullMark: 100,
            isPrimaryAxis,
            linkedGoalId: meta.linkedGoalId,
            coachTip: meta.coachTip,
        };
    });
}

export function calculateOverallRoadmapProgress(metrics: RoadmapRadarMetric[]): {
    averageCurrent: number;
    averageTarget: number;
    readinessGain: number;
    dominantAxis: RoadmapRadarMetric;
} {
    if (!Array.isArray(metrics) || metrics.length === 0) {
        const fallback: RoadmapRadarMetric = {
            axisId: 'talent',
            subject: 'کشف استعداد و رغبت‌سنجی',
            shortLabel: 'استعدادیابی',
            currentScore: 65,
            targetScore: 92,
            projectedScore: 95,
            fullMark: 100,
            isPrimaryAxis: true,
            linkedGoalId: 'talent',
            coachTip: '',
        };
        return {
            averageCurrent: 65,
            averageTarget: 92,
            readinessGain: 27,
            dominantAxis: fallback,
        };
    }

    const sumCurrent = metrics.reduce((acc, m) => acc + m.currentScore, 0);
    const sumTarget = metrics.reduce((acc, m) => acc + m.targetScore, 0);
    const averageCurrent = Math.round(sumCurrent / metrics.length);
    const averageTarget = Math.round(sumTarget / metrics.length);
    const readinessGain = Math.max(0, averageTarget - averageCurrent);

    const dominantAxis = metrics.reduce(
        (best, item) => (item.currentScore > best.currentScore ? item : best),
        metrics[0]
    );

    return {
        averageCurrent,
        averageTarget,
        readinessGain,
        dominantAxis,
    };
}

export type TheaterRevealPhase =
    | 'curtains_closed'
    | 'curtains_parting'
    | 'spotlight_ignited'
    | 'login_revealed';

export interface TheaterRevealPhaseConfig {
    phase: TheaterRevealPhase;
    curtainOffsetPercent: number;
    spotlightOpacity: number;
    loginStageScale: number;
    loginStageOpacity: number;
    durationMs: number;
}

export const THEATER_REVEAL_TIMELINE: Record<TheaterRevealPhase, TheaterRevealPhaseConfig> = {
    curtains_closed: {
        phase: 'curtains_closed',
        curtainOffsetPercent: 0,
        spotlightOpacity: 0.15,
        loginStageScale: 0.94,
        loginStageOpacity: 0,
        durationMs: 250,
    },
    curtains_parting: {
        phase: 'curtains_parting',
        curtainOffsetPercent: 86,
        spotlightOpacity: 0.65,
        loginStageScale: 0.97,
        loginStageOpacity: 0.45,
        durationMs: 420,
    },
    spotlight_ignited: {
        phase: 'spotlight_ignited',
        curtainOffsetPercent: 96,
        spotlightOpacity: 1,
        loginStageScale: 0.99,
        loginStageOpacity: 0.85,
        durationMs: 320,
    },
    login_revealed: {
        phase: 'login_revealed',
        curtainOffsetPercent: 98,
        spotlightOpacity: 1,
        loginStageScale: 1,
        loginStageOpacity: 1,
        durationMs: 300,
    },
};

export function getTheaterRevealConfig(phase: TheaterRevealPhase): TheaterRevealPhaseConfig {
    return THEATER_REVEAL_TIMELINE[phase] || THEATER_REVEAL_TIMELINE.login_revealed;
}

export function resolveTheaterSequenceForStep(
    step: number,
    isQuickLoginOpen = false
): {
    isLoginStageVisible: boolean;
    targetPhase: TheaterRevealPhase;
} {
    const isLoginStageVisible = step === 5 || isQuickLoginOpen;
    return {
        isLoginStageVisible,
        targetPhase: isLoginStageVisible ? 'login_revealed' : 'spotlight_ignited',
    };
}



