export type CatalogStationNumber = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type CatalogStationIconKey =
    | 'threshold'
    | 'mirror'
    | 'foundation'
    | 'craft'
    | 'horizon'
    | 'compass'
    | 'field'
    | 'arch';

export interface CatalogJourneyStation {
    id: string;
    stationNumber: CatalogStationNumber;
    badgeLabel: string;
    title: string;
    subtitle: string;
    reflectionPrompt: string;
    relatedPhaseHint: string;
    outputCue: string;
    iconKey: CatalogStationIconKey;
}

export const CATALOG_SECTION_TITLE = 'از خودشناسی تا نقشه راه شخصی';

export const CATALOG_TO_PROGRAM_CLARIFICATION =
    '۸ ایستگاه، نمای کلی سفر است؛ برنامه اجرایی دوره در ۱۲ مرحله و ۶ فاز دنبال می‌شود.';

export const CATALOG_PROGRAM_LINK_LABEL = 'مشاهده برنامه ۱۲ مرحله‌ای';

export const WHERE_AM_I_CARD_TITLE = 'من کجای مسیرم؟';
export const WHERE_AM_I_CTA_LABEL = 'شروع ارزیابی ۳ دقیقه‌ای';
export const WHERE_AM_I_CTA_HREF = '/discover';
export const WHERE_AM_I_DISCLAIMER = 'این ارزیابی جایگزین مشاوره تخصصی نیست';

/**
 * 8-Station Catalog Overview Narrative (conceptually separate from the 6-phase / 12-stage operational curriculum).
 */
export const CATALOG_JOURNEY_STATIONS: CatalogJourneyStation[] = [
    {
        id: 'station-0',
        stationNumber: 0,
        badgeLabel: '۰',
        title: 'ایستگاه صفر',
        subtitle: 'مکث آگاهانه پیش از حرکت و توافق روشن میان نوجوان و خانواده',
        reflectionPrompt: 'الان کجای زندگی ایستاده‌ام و از یک سال آینده چه انتظاری دارم؟',
        relatedPhaseHint: 'آشنایی اولیه و تنظیم نقشه شروع',
        outputCue: 'پیمان آغاز سفر و هدف‌گذاری اولیه',
        iconKey: 'threshold',
    },
    {
        id: 'station-1',
        stationNumber: 1,
        badgeLabel: '۱',
        title: 'شناخت من',
        subtitle: 'دیدن تیپ شخصیتی، علایق اصیل، ارزش‌ها و الگوی یادگیری خود',
        reflectionPrompt: 'چه موضوعاتی بدون اجبار دیگران توجهم را زنده نگه می‌دارند؟',
        relatedPhaseHint: 'هم‌راستا با فاز ۱ (خودشناسی و کشف استعداد)',
        outputCue: 'بوم خودشناسی و ۵ استعداد برتر',
        iconKey: 'mirror',
    },
    {
        id: 'station-2',
        stationNumber: 2,
        badgeLabel: '۲',
        title: 'ساخت من',
        subtitle: 'شکل‌دادن عادت‌های روزانه، نظم شخصی و اتکا به توانمندی واقعی',
        reflectionPrompt: 'کدام عادت کوچک اگر بماند، اعتمادبه‌نفس روزانه‌ام را بالا می‌برد؟',
        relatedPhaseHint: 'هم‌راستا با فاز ۲ (عزت‌نفس، ذهنیت رشد و نظم)',
        outputCue: 'برنامه عادت‌های ۲۱ روزه و تقویم شخصی',
        iconKey: 'foundation',
    },
    {
        id: 'station-3',
        stationNumber: 3,
        badgeLabel: '۳',
        title: 'توانمند شدن',
        subtitle: 'تسلط بر بیان اندیشه، گفت‌وگو، گوش‌دادن فعال و کار تیمی',
        reflectionPrompt: 'چطور می‌توانم ایده‌ام را روشن، آرام و اثرگذار بیان کنم؟',
        relatedPhaseHint: 'هم‌راستا با فاز ۳ (ارتباطات، فن بیان و ارائه)',
        outputCue: 'ارائه ۳ دقیقه‌ای و پروژه کار تیمی',
        iconKey: 'craft',
    },
    {
        id: 'station-4',
        stationNumber: 4,
        badgeLabel: '۴',
        title: 'دنیای جدید',
        subtitle: 'سواد رسانه، امنیت دیجیتال و به‌کارگیری آگاهانه هوش مصنوعی',
        reflectionPrompt: 'در فضای دیجیتال و ابزارهای AI تولیدکننده‌ام یا فقط مصرف‌کننده؟',
        relatedPhaseHint: 'هم‌راستا با فاز ۴ (سواد دیجیتال و هوش مصنوعی)',
        outputCue: 'جعبه ابزار هوش مصنوعی و امنیت دیجیتال',
        iconKey: 'horizon',
    },
    {
        id: 'station-5',
        stationNumber: 5,
        badgeLabel: '۵',
        title: 'کشف مسیر',
        subtitle: 'پیونددادن استعداد و مهارت با رشته‌های تحصیلی و حرفه‌های آینده',
        reflectionPrompt: 'کدام رشته‌ها و موقعیت‌ها با سبک زیست و ارزش‌های من سازگارند؟',
        relatedPhaseHint: 'هم‌راستا با مرحله ۸ و فاز ۵ (کشف مسیر و برند شخصی)',
        outputCue: 'نقشه مقایسه ۳ مسیر تحصیلی و شغلی',
        iconKey: 'compass',
    },
    {
        id: 'station-6',
        stationNumber: 6,
        badgeLabel: '۶',
        title: 'تجربه واقعی',
        subtitle: 'ساخت نمونه‌کار، کشف مسئله واقعی و آزمودن ایده در مقیاس کوچک',
        reflectionPrompt: 'چه مسئله کوچکی در اطرافم وجود دارد که می‌توانم برایش راه‌حل بسازم؟',
        relatedPhaseHint: 'هم‌راستا با فاز ۵ و ۶ (نمونه‌کار، مسئله و محصول آزمایشی)',
        outputCue: 'نمونه‌کار اولیه (MVP) و حل مسئله واقعی',
        iconKey: 'field',
    },
    {
        id: 'station-7',
        stationNumber: 7,
        badgeLabel: '۷',
        title: 'طراحی آینده',
        subtitle: 'جمع‌بندی پرونده رشد و ترسیم برنامه اقدام گام بعدی',
        reflectionPrompt: 'گام بعدی مشخص من برای ادامه مسیر دقیقاً چیست؟',
        relatedPhaseHint: 'هم‌راستا با مرحله ۱۲ (پرونده آینده و برنامه قدم بعدی)',
        outputCue: 'پرونده جامع رشد و برنامه اقدام گام بعدی',
        iconKey: 'arch',
    },
];

export type WhereAmIInputId = 'interests' | 'values' | 'strengths' | 'experiences';

export interface WhereAmIInputItem {
    id: WhereAmIInputId;
    title: string;
    promptHint: string;
    sampleCue: string;
    stationTitle: string;
}

export const WHERE_AM_I_INPUTS: WhereAmIInputItem[] = [
    {
        id: 'interests',
        title: 'علاقه‌ها',
        promptHint: 'موضوعاتی که کنجکاوی نوجوان را برمی‌انگیزند',
        sampleCue: 'فناوری، طراحی، داستان‌گویی یا تحلیل مسائل',
        stationTitle: 'شناخت من · دنیای جدید',
    },
    {
        id: 'values',
        title: 'ارزش‌ها',
        promptHint: 'چیزهایی که در انتخاب و تصمیم برای او مهم هستند',
        sampleCue: 'استقلال، اثرگذاری اجتماعی، نظم یا خلاقیت',
        stationTitle: 'ساخت من · کشف مسیر',
    },
    {
        id: 'strengths',
        title: 'نقطه قوت',
        promptHint: 'کارهایی که با تمرکز طبیعی و کیفیت بالاتر انجام می‌دهد',
        sampleCue: 'توضیح‌دادن به دیگران، حل مسئله یا هماهنگی تیم',
        stationTitle: 'توانمند شدن · شناخت من',
    },
    {
        id: 'experiences',
        title: 'تجربه‌ها',
        promptHint: 'پروژه‌ها، کارگاه‌ها و چالش‌هایی که تا امروز آزموده است',
        sampleCue: 'ارائه کلاسی، ساخت یک نمونه‌کار یا همکاری گروهی',
        stationTitle: 'تجربه واقعی · طراحی آینده',
    },
];

export interface PossiblePathPreview {
    id: string;
    title: string;
    focusSummary: string;
    connectedInputs: WhereAmIInputId[];
    startingStageHint: string;
    matchScore?: number;
    matchStrengthPct?: number;
}

const ALL_POSSIBLE_PATHS: PossiblePathPreview[] = [
    {
        id: 'path-identity-compass',
        title: 'مسیر شناخت عمیق و انتخاب رشته آگاهانه',
        focusSummary:
            'ترکیب کنجکاوی‌های شخصی و ارزش‌های درونی برای رسیدن به گزینه‌های واقعی تحصیلی و مهارتی.',
        connectedInputs: ['interests', 'values'],
        startingStageHint: 'مناسب شروع از ایستگاه «شناخت من» و مراحل ۱ تا ۳',
    },
    {
        id: 'path-expression-leadership',
        title: 'مسیر بیان توانمندی، ارائه و مهارت‌های انسانی',
        focusSummary:
            'تبدیل نقاط قوت پراکنده به مهارت قابل مشاهده در جمع، کار تیمی و گفت‌وگوی سازنده.',
        connectedInputs: ['strengths', 'values'],
        startingStageHint: 'مناسب شروع از ایستگاه «توانمند شدن» و مراحل ۴ تا ۶',
    },
    {
        id: 'path-digital-portfolio',
        title: 'مسیر سواد دیجیتال، نمونه‌کار و آزمایش ایده',
        focusSummary:
            'پیونددادن علاقه‌مندی‌ها با ابزارهای دیجیتال و تبدیل آموخته‌ها به اولین نمونه‌کار واقعی.',
        connectedInputs: ['interests', 'experiences'],
        startingStageHint: 'مناسب شروع از ایستگاه «دنیای جدید» و مراحل ۷ تا ۹',
    },
    {
        id: 'path-applied-entrepreneurship',
        title: 'مسیر حل مسئله واقعی و پروژه کارآفرینانه',
        focusSummary:
            'بهره‌گیری از نقاط قوت و تجربه‌های قبلی برای ساخت یک محصول آزمایشی و برنامه آینده.',
        connectedInputs: ['strengths', 'experiences'],
        startingStageHint: 'مناسب شروع از ایستگاه «تجربه واقعی» و مراحل ۹ تا ۱۲',
    },
];

/**
 * Pure helper mapping selected self-reflection cards (علاقه‌ها، ارزش‌ها، نقطه قوت، تجربه‌ها)
 * into concise «مسیرهای احتمالی» without inventing scores or diagnoses.
 */
export function resolveWhereAmIPossiblePaths(
    selectedInputs: WhereAmIInputId[]
): PossiblePathPreview[] {
    const active = Array.from(
        new Set(
            (Array.isArray(selectedInputs) ? selectedInputs : []).filter((id): id is WhereAmIInputId =>
                WHERE_AM_I_INPUTS.some((item) => item.id === id)
            )
        )
    );

    if (active.length === 0) {
        return ALL_POSSIBLE_PATHS.slice(0, 2).map((p) => ({
            ...p,
            matchScore: 1,
            matchStrengthPct: 50,
        }));
    }

    const scored = ALL_POSSIBLE_PATHS.map((path) => {
        const matchCount = path.connectedInputs.filter((id) => active.includes(id)).length;
        const matchStrengthPct = Math.min(100, Math.max(45, Math.round((matchCount / path.connectedInputs.length) * 100)));
        return {
            path: {
                ...path,
                matchScore: matchCount,
                matchStrengthPct,
            },
            matchCount,
        };
    })
        .filter((entry) => entry.matchCount > 0)
        .sort((a, b) => b.matchCount - a.matchCount);

    if (scored.length === 0) {
        return ALL_POSSIBLE_PATHS.slice(0, 2).map((p) => ({
            ...p,
            matchScore: 1,
            matchStrengthPct: 50,
        }));
    }

    return scored.slice(0, 3).map((entry) => entry.path);
}

export interface WhereAmIFunnelStageDetail {
    stageNumber: 1 | 2 | 3;
    title: string;
    subtitle: string;
    intensityPct: number;
    intensityLabel: string;
    accentColor: string;
}

export interface WhereAmIFunnelSynthesis {
    activeInputIds: WhereAmIInputId[];
    activeInputTitles: string[];
    hypothesisTitle: string;
    hypothesisSummary: string;
    stages: [WhereAmIFunnelStageDetail, WhereAmIFunnelStageDetail, WhereAmIFunnelStageDetail];
    possiblePaths: PossiblePathPreview[];
}

/**
 * Computes the interactive 3-stage funnel state («شناخت و قوت‌ها ← فرضیه مسیر ← مسیرهای احتمالی»)
 * modeled on PDF Pages 4 & 6 so changing selected medallions visibly updates stage intensities & outputs.
 */
export function resolveWhereAmIFunnelState(
    selectedInputs: WhereAmIInputId[]
): WhereAmIFunnelSynthesis {
    const activeIds = Array.from(
        new Set(
            (Array.isArray(selectedInputs) ? selectedInputs : []).filter((id): id is WhereAmIInputId =>
                WHERE_AM_I_INPUTS.some((item) => item.id === id)
            )
        )
    );

    const effectiveIds: WhereAmIInputId[] = activeIds.length > 0 ? activeIds : ['interests'];
    const activeTitles = effectiveIds
        .map((id) => WHERE_AM_I_INPUTS.find((item) => item.id === id)?.title ?? '')
        .filter(Boolean);

    const count = effectiveIds.length;
    const stage1Intensity = Math.min(100, count * 25);
    const stage2Intensity = count === 1 ? 45 : count === 2 ? 74 : count === 3 ? 90 : 100;
    const possiblePaths = resolveWhereAmIPossiblePaths(effectiveIds);
    const topMatchPct = possiblePaths[0]?.matchStrengthPct ?? 65;
    const stage3Intensity = count === 1 ? 55 : Math.min(100, Math.round((topMatchPct + stage2Intensity) / 2));

    let hypothesisTitle = 'فرضیه اولیه: شروع از کشف علاقه و توانمندی';
    let hypothesisSummary =
        'با انتخاب یک بُعد، نقطه شروع مشخص می‌شود؛ افزودن ارزش‌ها یا تجربه‌ها فرضیه مسیر را دقیق‌تر می‌کند.';

    if (count === 2) {
        if (effectiveIds.includes('interests') && effectiveIds.includes('strengths')) {
            hypothesisTitle = 'فرضیه هم‌افزایی علاقه و نقطه قوت طبیعی';
            hypothesisSummary =
                'پیوند کنجکاوی درونی با کاری که نوجوان در آن تمرکز بالایی دارد، پایه ساخت اولین مهارت قابل مشاهده است.';
        } else if (effectiveIds.includes('experiences')) {
            hypothesisTitle = 'فرضیه تبدیل تجربه به نمونه‌کار و پروژه عملی';
            hypothesisSummary =
                'ترکیب تجربه‌های قبلی با علاقه‌ها یا قوت‌ها، نوجوان را آماده ورود به پروژه‌های واقعی می‌کند.';
        } else {
            hypothesisTitle = `فرضیه ترکیبی بر پایه ${activeTitles.join(' و ')}`;
            hypothesisSummary =
                'هم‌نشینی این دو ورودی، جهت اولیه انتخاب مسیر و مهارت‌های اولویت‌دار را روشن می‌کند.';
        }
    } else if (count === 3) {
        hypothesisTitle = `فرضیه متمرکز از پیوند ${activeTitles.join('، ')}`;
        hypothesisSummary =
            'سه بُعد کلیدی شناخت کنار هم قرار گرفته‌اند و مسیرهای پیشنهادی با وضوح بالایی قابل آزمودن هستند.';
    } else if (count >= 4) {
        hypothesisTitle = 'فرضیه جامع چهاربُعدی (شناخت، ارزش، قوت و تجربه)';
        hypothesisSummary =
            'هر چهار ورودی کاتالوگ فعال‌اند؛ نقشه پیشنهادی از خودشناسی تا ساخت نمونه‌کار و پروژه آینده کاملاً همگراست.';
    }

    return {
        activeInputIds: effectiveIds,
        activeInputTitles: activeTitles,
        hypothesisTitle,
        hypothesisSummary,
        stages: [
            {
                stageNumber: 1,
                title: 'شناخت و قوت‌ها',
                subtitle: `ورودی‌های فعال: ${activeTitles.join(' · ')}`,
                intensityPct: stage1Intensity,
                intensityLabel: count >= 3 ? 'غنای ورودی بالا' : count === 2 ? 'ترکیب متوازن' : 'نقطه شروع پایه',
                accentColor: '#15543A',
            },
            {
                stageNumber: 2,
                title: 'فرضیه مسیر',
                subtitle: hypothesisTitle,
                intensityPct: stage2Intensity,
                intensityLabel: count >= 3 ? 'فرضیه همگرا' : count === 2 ? 'فرضیه متمرکز' : 'فرضیه اولیه',
                accentColor: '#C9652B',
            },
            {
                stageNumber: 3,
                title: 'مسیرهای احتمالی',
                subtitle: `${possiblePaths.length} مسیر پیشنهادی متناسب با انتخاب شما`,
                intensityPct: stage3Intensity,
                intensityLabel: stage3Intensity >= 85 ? 'تطابق بالا با نقشه دوره' : 'آماده شخصی‌سازی در ارزیابی',
                accentColor: '#C89A54',
            },
        ],
        possiblePaths,
    };
}
