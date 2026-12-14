// Design tokens shared across the mobile app — Website-matched «عمارت ایرانی معاصر» (عمارت رشد) palette
// Deep Emerald Thresholds (#0B2F22 / #061C14) + Ivory Parchment (#FAF8F2 / #F3F0E6) + Luminous Copper (#C9652B) + Brass/Gold (#C89A54 / #F5CE85).

export interface ThemeColors {
    bg: string;
    surface: string;
    surfaceAlt: string;
    primary: string;
    primaryDark: string;
    primarySoft: string;
    gold: string;
    goldLight: string;
    goldSoft: string;
    copper: string;
    copperSoft: string;
    text: string;
    muted: string;
    border: string;
    danger: string;
    dangerSoft: string;
    success: string;
    successSoft: string;
    white: string;
}

export const lightColors: ThemeColors = {
    bg: '#FAF8F2',
    surface: '#FFFFFF',
    surfaceAlt: '#F3F0E6',
    primary: '#0B2F22',
    primaryDark: '#061C14',
    primarySoft: '#EBF5F0',
    gold: '#C89A54',
    goldLight: '#F5CE85',
    goldSoft: '#FFF5D9',
    copper: '#C9652B',
    copperSoft: '#FDF0E8',
    text: '#0B261C',
    muted: '#325243',
    border: '#D8C5A0',
    danger: '#B91C1C',
    dangerSoft: '#FEE2E2',
    success: '#15543A',
    successSoft: '#EBF5F0',
    white: '#FFFFFF',
};

export const darkColors: ThemeColors = {
    bg: '#061C14',
    surface: '#0B2F22',
    surfaceAlt: '#124231',
    primary: '#C9652B',
    primaryDark: '#04140E',
    primarySoft: '#15543A',
    gold: '#C89A54',
    goldLight: '#F5CE85',
    goldSoft: '#2B2214',
    copper: '#E07B42',
    copperSoft: '#3A1E11',
    text: '#FAF8F2',
    muted: '#C8D8D0',
    border: '#3C5B4D',
    danger: '#F87171',
    dangerSoft: '#3B1818',
    success: '#59A971',
    successSoft: '#15543A',
    white: '#FFFFFF',
};

export const colors: ThemeColors = lightColors;

export const spacing = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
} as const;

export const radius = {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 22,
    pill: 999,
} as const;

export const typography = {
    hero: { fontFamily: 'VazirmatnBlack', fontSize: 24, fontWeight: '800' as const, lineHeight: 36 },
    title: { fontFamily: 'VazirmatnBold', fontSize: 18, fontWeight: '700' as const, lineHeight: 29 },
    subtitle: { fontFamily: 'VazirmatnBold', fontSize: 15, fontWeight: '600' as const, lineHeight: 26 },
    body: { fontFamily: 'Vazirmatn', fontSize: 14, fontWeight: '400' as const, lineHeight: 25 },
    small: { fontFamily: 'Vazirmatn', fontSize: 12, fontWeight: '500' as const, lineHeight: 22 },
    tiny: { fontFamily: 'Vazirmatn', fontSize: 11, fontWeight: '500' as const, lineHeight: 20 },
};

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function faNum(value: number | string | null | undefined): string {
    if (value === null || value === undefined) return '';
    const num = typeof value === 'number' ? value.toLocaleString('en-US') : String(value);
    return num.replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

export function formatToman(value: number | null | undefined): string {
    if (!value || value <= 0) return 'به‌زودی اعلام می‌شود';
    return `${faNum(value)} تومان`;
}

export const price = formatToman;
