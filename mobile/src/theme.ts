// Design tokens shared across the mobile app — strictly aligned with Roshd Mansion identity
// (Deep Forest Green #072118 / #0C261B + Golden Arch #C89A54 + Warm Ivory #FAF8F2).

export interface ThemeColors {
    bg: string;
    surface: string;
    surfaceAlt: string;
    primary: string;
    primaryDark: string;
    primarySoft: string;
    gold: string;
    goldSoft: string;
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
    surfaceAlt: '#F0ECE1',
    primary: '#0B2F22',
    primaryDark: '#072118',
    primarySoft: '#E6F0EC',
    gold: '#C89A54',
    goldSoft: '#FDF6EC',
    text: '#072118',
    muted: '#526B61',
    border: '#D8CFC4',
    danger: '#DC2626',
    dangerSoft: '#FEE2E2',
    success: '#15803D',
    successSoft: '#DCFCE7',
    white: '#FFFFFF',
};

export const darkColors: ThemeColors = {
    bg: '#072118',
    surface: '#0B2F22',
    surfaceAlt: '#0E3A2A',
    primary: '#C89A54',
    primaryDark: '#072118',
    primarySoft: '#154835',
    gold: '#D4AF37',
    goldSoft: '#3B2F0C',
    text: '#FAF8F2',
    muted: '#B0C4BC',
    border: '#1E523F',
    danger: '#F87171',
    dangerSoft: '#3B1818',
    success: '#4ADE80',
    successSoft: '#133826',
    white: '#FFFFFF',
};

export const colors: ThemeColors = darkColors;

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
