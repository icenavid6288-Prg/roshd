export type SiteThemePresetId =
    | 'emerald_studio'
    | 'sapphire_ocean'
    | 'royal_amethyst'
    | 'amber_noir'
    | 'crimson_velvet'
    | 'pearl_light'
    | 'custom';

export interface SiteThemeConfig {
    presetId: SiteThemePresetId;
    primaryHex: string;
    accentHex: string;
    bgHex: string;
    surfaceHex: string;
    textHex: string;
    unifiedPanels: boolean;
}

export interface SiteThemePresetDefinition {
    id: Exclude<SiteThemePresetId, 'custom'>;
    name: string;
    subtitle: string;
    config: Omit<SiteThemeConfig, 'unifiedPanels'>;
}

/**
 * Curated Architectural Editorial Palettes (60-30-10 discipline, zero synthetic neon).
 * Keeps preset IDs stable for dynamic site builder compatibility.
 */
export const SITE_THEME_PRESETS: SiteThemePresetDefinition[] = [
    {
        id: 'emerald_studio',
        name: 'سرو تیره و مریم‌گلی (پیش‌فرض)',
        subtitle: 'سبز مریم‌گلی آرام و برنج آنتیک روی بوم زغالیِ سرو',
        config: {
            presetId: 'emerald_studio',
            primaryHex: '#84B596',
            accentHex: '#C7A35A',
            bgHex: '#0E1512',
            surfaceHex: '#151F1B',
            textHex: '#F3F1EC',
        },
    },
    {
        id: 'pearl_light',
        name: 'سنگ تراورتن و سرو اصیل (روشن)',
        subtitle: 'کاغذ گرم معماری با سبز سرو عمیق و برنز مات',
        config: {
            presetId: 'pearl_light',
            primaryHex: '#1F4D3D',
            accentHex: '#9A722A',
            bgHex: '#F6F4EF',
            surfaceHex: '#FFFFFF',
            textHex: '#18201D',
        },
    },
    {
        id: 'sapphire_ocean',
        name: 'لاجورد ایرانی و ماسه‌سنگ',
        subtitle: 'آبی لاجوردی آرام و کهربای خاکی روی سرمه‌ای مات',
        config: {
            presetId: 'sapphire_ocean',
            primaryHex: '#7AA8C7',
            accentHex: '#C99E5C',
            bgHex: '#0F161E',
            surfaceHex: '#17212C',
            textHex: '#F2F4F7',
        },
    },
    {
        id: 'royal_amethyst',
        name: 'انجیر تیره و خاکستر نقره‌ای',
        subtitle: 'ارغوانی دودی اصیل و رز چوبی روی پس‌زمینه سنگی عمیق',
        config: {
            presetId: 'royal_amethyst',
            primaryHex: '#B69CC9',
            accentHex: '#C98A84',
            bgHex: '#141118',
            surfaceHex: '#1E1A24',
            textHex: '#F4F1F6',
        },
    },
    {
        id: 'amber_noir',
        name: 'چوب گردو و برنج پرداخت‌شده',
        subtitle: 'طلای کهنه و سبز زیتونی روی پس‌زمینه زغالی گرم',
        config: {
            presetId: 'amber_noir',
            primaryHex: '#C9A45C',
            accentHex: '#87AB8F',
            bgHex: '#14120E',
            surfaceHex: '#1F1B15',
            textHex: '#F4F1EA',
        },
    },
    {
        id: 'crimson_velvet',
        name: 'سفال سرخ و کتان روشن',
        subtitle: 'سفال گرم و سرو تیره روی بوم کتان طبیعی (تم روشن)',
        config: {
            presetId: 'crimson_velvet',
            primaryHex: '#8F3F34',
            accentHex: '#2C5445',
            bgHex: '#F7F3EE',
            surfaceHex: '#FFFFFF',
            textHex: '#1F1A18',
        },
    },
];

export const DEFAULT_SITE_THEME_CONFIG: SiteThemeConfig = {
    ...SITE_THEME_PRESETS[0].config,
    unifiedPanels: true,
};

/**
 * Validates and normalizes any user-entered color string into a 6-digit uppercase `#RRGGBB` hex string.
 */
export function normalizeHexColor(input: string | undefined | null, fallback = '#84B596'): string {
    if (!input || typeof input !== 'string') {
        return fallback.toUpperCase();
    }
    const cleaned = input.trim().replace(/^#+/, '');
    if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
        const expanded = cleaned
            .split('')
            .map((ch) => ch + ch)
            .join('');
        return `#${expanded.toUpperCase()}`;
    }
    if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
        return `#${cleaned.toUpperCase()}`;
    }
    return fallback.toUpperCase();
}

export function isValidHexInput(input: string): boolean {
    const cleaned = input.trim().replace(/^#+/, '');
    return /^[0-9a-fA-F]{3}$/.test(cleaned) || /^[0-9a-fA-F]{6}$/.test(cleaned);
}

export function hexToRgbTuple(hex: string): [number, number, number] {
    const normalized = normalizeHexColor(hex, '#000000').slice(1);
    const r = parseInt(normalized.slice(0, 2), 16);
    const g = parseInt(normalized.slice(2, 4), 16);
    const b = parseInt(normalized.slice(4, 6), 16);
    return [r, g, b];
}

export function rgbTupleToHex(r: number, g: number, b: number): string {
    const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
    const toHex = (n: number) => clamp(n).toString(16).padStart(2, '0').toUpperCase();
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Linearly mixes two hex colors: `weightA` in [0, 1] is the weight of `hexA`.
 */
export function mixHexColors(hexA: string, hexB: string, weightA: number): string {
    const w = Math.max(0, Math.min(1, weightA));
    const [r1, g1, b1] = hexToRgbTuple(hexA);
    const [r2, g2, b2] = hexToRgbTuple(hexB);
    return rgbTupleToHex(
        r1 * w + r2 * (1 - w),
        g1 * w + g2 * (1 - w),
        b1 * w + b2 * (1 - w),
    );
}

/**
 * Relative luminance check (WCAG 2.1 perceptual weights) to determine light vs dark surfaces.
 */
export function isLightHexColor(hex: string): boolean {
    const [r, g, b] = hexToRgbTuple(hex);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.58;
}

export function getContrastTextHex(bgHex: string): '#121916' | '#F6F4EF' {
    return isLightHexColor(bgHex) ? '#121916' : '#F6F4EF';
}

/**
 * Ensures any primary/accent color used as foreground text/icon on the current surface
 * stays high-contrast (darkening light sage tones on white, or lightening deep pine on dark).
 */
export function ensureSurfaceReadableInk(colorHex: string, isLightSurface: boolean): string {
    const normalized = normalizeHexColor(colorHex);
    const lightColor = isLightHexColor(normalized);
    if (isLightSurface && lightColor) {
        return mixHexColors(normalized, '#13241D', 0.35);
    }
    if (!isLightSurface && !lightColor) {
        return mixHexColors(normalized, '#E8EFEA', 0.35);
    }
    return normalized;
}

/**
 * Builds a clean paired Light or Dark theme config from the current custom/preset theme.
 */
export function toggleThemePolarity(current: SiteThemeConfig): SiteThemeConfig {
    const currentlyLight = isLightHexColor(current.bgHex);
    const targetLight = !currentlyLight;
    const baseDark = SITE_THEME_PRESETS[0].config;
    const baseLight = SITE_THEME_PRESETS[1].config;

    if (targetLight) {
        const readablePrimary = isLightHexColor(current.primaryHex)
            ? mixHexColors(current.primaryHex, baseLight.primaryHex, 0.25)
            : current.primaryHex;
        const readableAccent = isLightHexColor(current.accentHex)
            ? mixHexColors(current.accentHex, baseLight.accentHex, 0.3)
            : current.accentHex;
        return {
            ...current,
            presetId: 'custom',
            primaryHex: readablePrimary,
            accentHex: readableAccent,
            bgHex: baseLight.bgHex,
            surfaceHex: baseLight.surfaceHex,
            textHex: baseLight.textHex,
        };
    }

    const mixedDarkPrimary = isLightHexColor(current.primaryHex)
        ? current.primaryHex
        : mixHexColors(current.primaryHex, baseDark.primaryHex, 0.25);
    const darkPrimary = isLightHexColor(mixedDarkPrimary)
        ? mixedDarkPrimary
        : ensureSurfaceReadableInk(mixedDarkPrimary, false);
    const mixedDarkAccent = isLightHexColor(current.accentHex)
        ? current.accentHex
        : mixHexColors(current.accentHex, baseDark.accentHex, 0.25);
    const darkAccent = isLightHexColor(mixedDarkAccent)
        ? mixedDarkAccent
        : ensureSurfaceReadableInk(mixedDarkAccent, false);

    return {
        ...current,
        presetId: 'custom',
        primaryHex: darkPrimary,
        accentHex: darkAccent,
        bgHex: baseDark.bgHex,
        surfaceHex: mixHexColors(baseDark.bgHex, darkPrimary, 0.91),
        textHex: baseDark.textHex,
    };
}

export interface DerivedThemeCssVariables {
    isLightBackground: boolean;
    vars: Record<string, string>;
}

/**
 * Computes a complete set of architectural Design System CSS variables from the user's chosen hex codes.
 */
export function deriveCompleteThemePalette(rawConfig?: Partial<SiteThemeConfig>): DerivedThemeCssVariables {
    const primaryHex = normalizeHexColor(
        rawConfig?.primaryHex,
        DEFAULT_SITE_THEME_CONFIG.primaryHex,
    );
    const accentHex = normalizeHexColor(
        rawConfig?.accentHex,
        DEFAULT_SITE_THEME_CONFIG.accentHex,
    );
    const bgHex = normalizeHexColor(rawConfig?.bgHex, DEFAULT_SITE_THEME_CONFIG.bgHex);
    const isLightBg = isLightHexColor(bgHex);

    const defaultSurface = isLightBg
        ? '#FFFFFF'
        : mixHexColors(bgHex, primaryHex, 0.92);
    const surfaceHex = normalizeHexColor(rawConfig?.surfaceHex, defaultSurface);

    const defaultText = isLightBg ? '#18201D' : '#F3F1EC';
    const textHex = normalizeHexColor(rawConfig?.textHex, defaultText);

    const cardHex = isLightBg
        ? mixHexColors('#FFFFFF', bgHex, 0.65)
        : mixHexColors(surfaceHex, primaryHex, 0.94);

    const deepHex = isLightBg
        ? mixHexColors(bgHex, '#18201D', 0.92)
        : mixHexColors(bgHex, '#000000', 0.78);

    const primaryHoverHex = isLightBg
        ? mixHexColors(primaryHex, '#0E1512', 0.86)
        : mixHexColors(primaryHex, '#FFFFFF', 0.86);

    const primaryContrastHex = getContrastTextHex(primaryHex);
    const accentContrastHex = getContrastTextHex(accentHex);

    const primaryInkHex = ensureSurfaceReadableInk(primaryHex, isLightBg);
    const accentInkHex = ensureSurfaceReadableInk(accentHex, isLightBg);

    const [pr, pg, pb] = hexToRgbTuple(primaryHex);
    const [pir, pig, pib] = hexToRgbTuple(primaryInkHex);
    const [ar, ag, ab] = hexToRgbTuple(accentHex);
    const [air, aig, aib] = hexToRgbTuple(accentInkHex);
    const [br, bg, bb] = hexToRgbTuple(bgHex);
    const [sr, sg, sb] = hexToRgbTuple(surfaceHex);
    const [cr, cg, cb] = hexToRgbTuple(cardHex);

    return {
        isLightBackground: isLightBg,
        vars: {
            '--site-primary': primaryHex,
            '--site-primary-rgb': `${pr} ${pg} ${pb}`,
            '--site-primary-ink': primaryInkHex,
            '--site-primary-ink-rgb': `${pir} ${pig} ${pib}`,
            '--site-primary-hover': primaryHoverHex,
            '--site-primary-contrast': primaryContrastHex,
            '--site-accent': accentHex,
            '--site-accent-rgb': `${ar} ${ag} ${ab}`,
            '--site-accent-ink': accentInkHex,
            '--site-accent-ink-rgb': `${air} ${aig} ${aib}`,
            '--site-accent-contrast': accentContrastHex,
            '--site-bg': bgHex,
            '--site-bg-rgb': `${br} ${bg} ${bb}`,
            '--site-surface': surfaceHex,
            '--site-surface-rgb': `${sr} ${sg} ${sb}`,
            '--site-card': cardHex,
            '--site-card-rgb': `${cr} ${cg} ${cb}`,
            '--site-deep': deepHex,
            '--site-text': textHex,
            '--site-text-muted': isLightBg ? '#56615C' : '#A4AEA9',
            '--site-border': isLightBg
                ? 'rgba(24, 32, 29, 0.11)'
                : 'rgba(243, 241, 236, 0.11)',
            '--site-border-strong': isLightBg
                ? 'rgba(24, 32, 29, 0.2)'
                : 'rgba(243, 241, 236, 0.22)',
            '--site-shadow-card': isLightBg
                ? '0 8px 28px -12px rgba(24, 32, 29, 0.08)'
                : '0 16px 40px -18px rgba(0, 0, 0, 0.55)',
            // Sync legacy brand tokens cleanly without saturation overload
            '--color-brand-50': mixHexColors(primaryHex, '#FFFFFF', 0.1),
            '--color-brand-100': mixHexColors(primaryHex, '#FFFFFF', 0.22),
            '--color-brand-200': mixHexColors(primaryHex, '#FFFFFF', 0.4),
            '--color-brand-300': mixHexColors(primaryHex, '#FFFFFF', 0.62),
            '--color-brand-400': mixHexColors(primaryHex, '#FFFFFF', 0.82),
            '--color-brand-500': primaryHex,
            '--color-brand-600': mixHexColors(primaryHex, '#000000', 0.82),
            '--color-brand-700': mixHexColors(primaryHex, '#000000', 0.68),
            '--color-brand-800': mixHexColors(primaryHex, '#000000', 0.52),
            '--color-brand-900': mixHexColors(primaryHex, '#000000', 0.38),
            '--color-brand-950': bgHex,
            '--color-deep-green': surfaceHex,
            '--color-gold': accentHex,
            '--color-accent': accentHex,
            '--color-accent-strong': mixHexColors(accentHex, '#000000', 0.82),
        },
    };
}

/**
 * Upgrades uncustomized legacy neon defaults (#B5E48C / #030B08) to the
 * refined Architectural Editorial palette while preserving intentional user colors.
 */
export function sanitizeLegacyThemeConfig(rawConfig?: Partial<SiteThemeConfig>): SiteThemeConfig {
    const merged: SiteThemeConfig = {
        ...DEFAULT_SITE_THEME_CONFIG,
        ...(rawConfig ?? {}),
    };
    const p = normalizeHexColor(merged.primaryHex, DEFAULT_SITE_THEME_CONFIG.primaryHex);
    const b = normalizeHexColor(merged.bgHex, DEFAULT_SITE_THEME_CONFIG.bgHex);
    if (p === '#B5E48C' && (b === '#030B08' || b === '#04110C')) {
        return {
            ...DEFAULT_SITE_THEME_CONFIG,
            unifiedPanels: merged.unifiedPanels,
        };
    }
    return merged;
}

export const PUBLIC_CATALOG_POLARITY_KEY = 'roshd_public_catalog_polarity_v1';

export const CATALOG_DESIGN_SYSTEM_TOKENS = {
    cypressDark: '#0B2F22',
    emerald: '#15543A',
    creamLight: '#FAF8F2',
    creamPaper: '#F3F0E6',
    copper: '#C9652B',
    bronze: '#C89A54',
    charcoalInk: '#13221A',
} as const;

export const CATALOG_LIGHT_CSS_VARS: Record<string, string> = {
    '--site-primary': '#15543A',
    '--site-primary-rgb': '21 84 58',
    '--site-primary-ink': '#0B2F22',
    '--site-primary-ink-rgb': '11 47 34',
    '--site-primary-hover': '#0B2F22',
    '--site-primary-contrast': '#FAF8F2',
    '--site-accent': '#C9652B',
    '--site-accent-rgb': '201 101 43',
    '--site-accent-ink': '#8F3D10',
    '--site-accent-ink-rgb': '143 61 16',
    '--site-accent-contrast': '#FAF8F2',
    '--site-bronze': '#C89A54',
    '--site-bg': '#FAF8F2',
    '--site-bg-rgb': '250 248 242',
    '--site-surface': '#FFFFFF',
    '--site-surface-rgb': '255 255 255',
    '--site-card': '#F3F0E6',
    '--site-card-rgb': '243 240 230',
    '--site-deep': '#0B2F22',
    '--site-text': '#0B261C',
    '--site-text-muted': '#163829',
    '--site-border': 'rgba(11, 47, 34, 0.26)',
    '--site-border-strong': 'rgba(201, 101, 43, 0.58)',
    '--site-shadow-card': '0 12px 28px -18px rgba(11, 47, 34, 0.14)',
};

export const CATALOG_DARK_CSS_VARS: Record<string, string> = {
    '--site-primary': '#15543A',
    '--site-primary-rgb': '21 84 58',
    '--site-primary-ink': '#FFF5D9',
    '--site-primary-ink-rgb': '255 245 217',
    '--site-primary-hover': '#1E6B4B',
    '--site-primary-contrast': '#FFF5D9',
    '--site-accent': '#C9652B',
    '--site-accent-rgb': '201 101 43',
    '--site-accent-ink': '#F2A97E',
    '--site-accent-ink-rgb': '242 169 126',
    '--site-accent-contrast': '#FFF5D9',
    '--site-bronze': '#C89A54',
    '--site-bg': '#0B2F22',
    '--site-bg-rgb': '11 47 34',
    '--site-surface': '#113F2D',
    '--site-surface-rgb': '17 63 45',
    '--site-card': '#15543A',
    '--site-card-rgb': '21 84 58',
    '--site-deep': '#072017',
    '--site-text': '#FFF5D9',
    '--site-text-muted': '#EBDCB5',
    '--site-border': 'rgba(200, 154, 84, 0.42)',
    '--site-border-strong': 'rgba(201, 101, 43, 0.68)',
    '--site-shadow-card': '0 18px 38px -18px rgba(4, 18, 12, 0.68)',
};

/**
 * Determines whether the current route belongs to the public Roshd catalog storefront
 * (as opposed to operational panels: /admin, /dashboard, /panel/*, /profile, /crm).
 */
export function isPublicCatalogPath(pathname: string | undefined | null): boolean {
    const clean = (pathname || '/').split('?')[0].replace(/\/$/, '') || '/';
    if (
        clean === '/admin' ||
        clean.startsWith('/admin/') ||
        clean === '/dashboard' ||
        clean.startsWith('/dashboard/') ||
        clean === '/panel' ||
        clean.startsWith('/panel/') ||
        clean === '/crm' ||
        clean.startsWith('/crm/') ||
        clean === '/profile' ||
        clean.startsWith('/profile/')
    ) {
        return false;
    }
    return true;
}

/**
 * Resolves the Catalog Design System polarity ('light' by default across public & portal surfaces,
 * switching to Catalog Cypress/Emerald 'dark' mode only when explicitly toggled to 'dark').
 */
export function resolvePublicCatalogPolarity(explicitSaved?: string | null): 'light' | 'dark' {
    return explicitSaved === 'dark' ? 'dark' : 'light';
}

/**
 * Applies a SiteThemeConfig directly to `document.documentElement` in the browser.
 * Enforces the unified Roshd Catalog Design System (#0B2F22, #15543A, #FAF8F2, #C9652B, #C89A54)
 * across both public pages and operational portals unless a custom preset is explicitly active.
 */
export function applySiteThemeToDocument(themeConfig?: Partial<SiteThemeConfig>): void {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const isCustomSiteBuilderTheme = themeConfig?.presetId === 'custom';

    if (!isCustomSiteBuilderTheme) {
        const isPublicRoute =
            typeof window !== 'undefined' ? isPublicCatalogPath(window.location.pathname) : true;
        const savedCatalogPolarity =
            typeof window !== 'undefined' && isPublicRoute
                ? window.localStorage.getItem(PUBLIC_CATALOG_POLARITY_KEY)
                : null;
        const catalogPolarity = isPublicRoute ? resolvePublicCatalogPolarity(savedCatalogPolarity) : 'light';
        const isDark = catalogPolarity === 'dark';
        const targetVars = isDark ? CATALOG_DARK_CSS_VARS : CATALOG_LIGHT_CSS_VARS;

        Object.entries(targetVars).forEach(([key, value]) => {
            root.style.setProperty(key, value);
        });

        root.classList.toggle('dark', isDark);
        root.classList.toggle('site-unified-theme', true);
        root.classList.toggle('site-unified-panels', true);
        root.setAttribute(
            'data-site-theme-preset',
            isDark ? 'roshd_catalog_dark' : 'roshd_catalog_light',
        );
        root.style.colorScheme = isDark ? 'dark' : 'light';
        return;
    }

    const merged = sanitizeLegacyThemeConfig(themeConfig);
    const { isLightBackground, vars } = deriveCompleteThemePalette(merged);

    Object.entries(vars).forEach(([key, value]) => {
        root.style.setProperty(key, value);
    });

    root.classList.toggle('dark', !isLightBackground);
    root.classList.toggle('site-unified-theme', true);
    root.classList.toggle('site-unified-panels', merged.unifiedPanels !== false);
    root.setAttribute('data-site-theme-preset', merged.presetId || 'emerald_studio');
    root.style.colorScheme = isLightBackground ? 'light' : 'dark';
}
