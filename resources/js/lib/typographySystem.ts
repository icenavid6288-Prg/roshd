/**
 * Vazirmatn Hierarchical Typography System & Fluid Type Scale
 * Designed for RTL Persian Editorial & Architectural Studio Interfaces
 */

export type TypeScaleLevel =
    | 'display-xl'
    | 'display-lg'
    | 'h1'
    | 'h2'
    | 'h3'
    | 'h4'
    | 'lead'
    | 'body'
    | 'body-sm'
    | 'caption'
    | 'overline'
    | 'metric';

export interface TypeScaleToken {
    level: TypeScaleLevel;
    labelFa: string;
    className: string;
    fontSizeClamp: string;
    minRem: number;
    maxRem: number;
    lineHeight: number;
    fontWeight: number;
    letterSpacingEm: number;
    maxMeasureCh?: number;
    fontFeatureSettings: string;
}

export const VAZIRMATN_FONT_STACK =
    "'Vazirmatn Variable', 'Vazirmatn', system-ui, -apple-system, BlinkMacSystemFont, sans-serif";

export const VAZIRMATN_MONO_NUMERIC_FEATURES = "'ss01' 1, 'tnum' 1, 'kern' 1";
export const VAZIRMATN_EDITORIAL_FEATURES = "'ss01' 1, 'cv01' 1, 'kern' 1";

export const VAZIRMATN_TYPE_SCALE: Record<TypeScaleLevel, TypeScaleToken> = {
    'display-xl': {
        level: 'display-xl',
        labelFa: 'تیتر نمایشی استودیویی بزرگ (Hero Display XL)',
        className: 'type-display-xl',
        fontSizeClamp: 'clamp(2.25rem, 3.8vw + 1rem, 3.75rem)',
        minRem: 2.25,
        maxRem: 3.75,
        lineHeight: 1.18,
        fontWeight: 900,
        letterSpacingEm: -0.025,
        maxMeasureCh: 38,
        fontFeatureSettings: VAZIRMATN_EDITORIAL_FEATURES,
    },
    'display-lg': {
        level: 'display-lg',
        labelFa: 'تیتر نمایشی صفحات (Page Display LG)',
        className: 'type-display-lg',
        fontSizeClamp: 'clamp(1.95rem, 3vw + 0.9rem, 3.15rem)',
        minRem: 1.95,
        maxRem: 3.15,
        lineHeight: 1.22,
        fontWeight: 900,
        letterSpacingEm: -0.022,
        maxMeasureCh: 42,
        fontFeatureSettings: VAZIRMATN_EDITORIAL_FEATURES,
    },
    h1: {
        level: 'h1',
        labelFa: 'سرتیتر سطح اول (H1)',
        className: 'type-h1',
        fontSizeClamp: 'clamp(1.75rem, 2.4vw + 0.85rem, 2.65rem)',
        minRem: 1.75,
        maxRem: 2.65,
        lineHeight: 1.26,
        fontWeight: 850,
        letterSpacingEm: -0.02,
        maxMeasureCh: 46,
        fontFeatureSettings: VAZIRMATN_EDITORIAL_FEATURES,
    },
    h2: {
        level: 'h2',
        labelFa: 'سرتیتر بخش‌های اصلی (H2)',
        className: 'type-h2',
        fontSizeClamp: 'clamp(1.4rem, 1.6vw + 0.8rem, 2.05rem)',
        minRem: 1.4,
        maxRem: 2.05,
        lineHeight: 1.32,
        fontWeight: 800,
        letterSpacingEm: -0.016,
        maxMeasureCh: 52,
        fontFeatureSettings: VAZIRMATN_EDITORIAL_FEATURES,
    },
    h3: {
        level: 'h3',
        labelFa: 'سرتیتر کارت‌ها و ماژول‌ها (H3)',
        className: 'type-h3',
        fontSizeClamp: 'clamp(1.125rem, 0.9vw + 0.78rem, 1.45rem)',
        minRem: 1.125,
        maxRem: 1.45,
        lineHeight: 1.4,
        fontWeight: 800,
        letterSpacingEm: -0.012,
        maxMeasureCh: 58,
        fontFeatureSettings: VAZIRMATN_EDITORIAL_FEATURES,
    },
    h4: {
        level: 'h4',
        labelFa: 'زیرتیتر تحریریه و پنل‌ها (H4)',
        className: 'type-h4',
        fontSizeClamp: 'clamp(1rem, 0.45vw + 0.82rem, 1.2rem)',
        minRem: 1.0,
        maxRem: 1.2,
        lineHeight: 1.48,
        fontWeight: 750,
        letterSpacingEm: -0.008,
        maxMeasureCh: 62,
        fontFeatureSettings: VAZIRMATN_EDITORIAL_FEATURES,
    },
    lead: {
        level: 'lead',
        labelFa: 'متن پیش‌درآمد و خلاصه مدیریتی (Lead Paragraph)',
        className: 'type-lead',
        fontSizeClamp: 'clamp(1.02rem, 0.55vw + 0.82rem, 1.22rem)',
        minRem: 1.02,
        maxRem: 1.22,
        lineHeight: 1.9,
        fontWeight: 500,
        letterSpacingEm: -0.005,
        maxMeasureCh: 66,
        fontFeatureSettings: VAZIRMATN_EDITORIAL_FEATURES,
    },
    body: {
        level: 'body',
        labelFa: 'متن بدنه استاندارد (Body Regular)',
        className: 'type-body',
        fontSizeClamp: 'clamp(0.94rem, 0.25vw + 0.84rem, 1.04rem)',
        minRem: 0.94,
        maxRem: 1.04,
        lineHeight: 1.88,
        fontWeight: 450,
        letterSpacingEm: 0,
        maxMeasureCh: 68,
        fontFeatureSettings: VAZIRMATN_EDITORIAL_FEATURES,
    },
    'body-sm': {
        level: 'body-sm',
        labelFa: 'متن بدنه فشرده و توضیحات کارت (Body Small)',
        className: 'type-body-sm',
        fontSizeClamp: 'clamp(0.82rem, 0.2vw + 0.75rem, 0.91rem)',
        minRem: 0.82,
        maxRem: 0.91,
        lineHeight: 1.8,
        fontWeight: 500,
        letterSpacingEm: 0,
        maxMeasureCh: 65,
        fontFeatureSettings: VAZIRMATN_EDITORIAL_FEATURES,
    },
    caption: {
        level: 'caption',
        labelFa: 'متادیتا و برچسب‌های راهنما (Caption)',
        className: 'type-caption',
        fontSizeClamp: 'clamp(0.74rem, 0.15vw + 0.68rem, 0.8rem)',
        minRem: 0.74,
        maxRem: 0.8,
        lineHeight: 1.65,
        fontWeight: 600,
        letterSpacingEm: 0.005,
        fontFeatureSettings: VAZIRMATN_EDITORIAL_FEATURES,
    },
    overline: {
        level: 'overline',
        labelFa: 'سربرگ تحریریه و کیکر استودیو (Editorial Overline)',
        className: 'type-overline',
        fontSizeClamp: 'clamp(0.72rem, 0.18vw + 0.66rem, 0.82rem)',
        minRem: 0.72,
        maxRem: 0.82,
        lineHeight: 1.5,
        fontWeight: 800,
        letterSpacingEm: 0.02,
        fontFeatureSettings: VAZIRMATN_EDITORIAL_FEATURES,
    },
    metric: {
        level: 'metric',
        labelFa: 'اعداد شاخص و آمارهای کلیدی (Tabular Metric)',
        className: 'type-metric',
        fontSizeClamp: 'clamp(1.5rem, 2vw + 0.8rem, 2.35rem)',
        minRem: 1.5,
        maxRem: 2.35,
        lineHeight: 1.15,
        fontWeight: 900,
        letterSpacingEm: -0.03,
        fontFeatureSettings: VAZIRMATN_MONO_NUMERIC_FEATURES,
    },
};

export const HEADING_HIERARCHY_ORDER: TypeScaleLevel[] = [
    'display-xl',
    'display-lg',
    'h1',
    'h2',
    'h3',
    'h4',
    'body',
    'body-sm',
    'caption',
];

export function getTypeScaleToken(level: TypeScaleLevel): TypeScaleToken {
    return VAZIRMATN_TYPE_SCALE[level] ?? VAZIRMATN_TYPE_SCALE.body;
}

export function getTypeScaleClass(level: TypeScaleLevel, extraClasses?: string): string {
    const token = getTypeScaleToken(level);
    return extraClasses ? `${token.className} ${extraClasses}`.trim() : token.className;
}

/**
 * Verifies that every level in HEADING_HIERARCHY_ORDER strictly decreases in maxRem size
 * and that headings have tighter line-height than body copy for optimal Persian readability.
 */
export function validateTypeScaleHierarchy(): {
    valid: boolean;
    monotonicSizes: boolean;
    headingsTighterThanBody: boolean;
    usesVazirmatnPrimary: boolean;
} {
    let monotonicSizes = true;
    for (let i = 0; i < HEADING_HIERARCHY_ORDER.length - 1; i++) {
        const current = VAZIRMATN_TYPE_SCALE[HEADING_HIERARCHY_ORDER[i]];
        const next = VAZIRMATN_TYPE_SCALE[HEADING_HIERARCHY_ORDER[i + 1]];
        if (current.maxRem <= next.maxRem || current.minRem < next.minRem) {
            monotonicSizes = false;
            break;
        }
    }

    const h1LineHeight = VAZIRMATN_TYPE_SCALE.h1.lineHeight;
    const h2LineHeight = VAZIRMATN_TYPE_SCALE.h2.lineHeight;
    const bodyLineHeight = VAZIRMATN_TYPE_SCALE.body.lineHeight;
    const headingsTighterThanBody =
        h1LineHeight < bodyLineHeight && h2LineHeight < bodyLineHeight && bodyLineHeight >= 1.8;

    const usesVazirmatnPrimary = VAZIRMATN_FONT_STACK.startsWith("'Vazirmatn Variable'");

    return {
        valid: monotonicSizes && headingsTighterThanBody && usesVazirmatnPrimary,
        monotonicSizes,
        headingsTighterThanBody,
        usesVazirmatnPrimary,
    };
}
