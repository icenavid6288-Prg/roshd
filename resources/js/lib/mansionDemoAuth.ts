import type { AppStaffOrUserRole } from './panelExperienceLogic.js';

export type MansionDemoRoleId = 'student' | 'parent' | 'coach' | 'admin';

export interface MansionDemoRoleMeta {
    role: MansionDemoRoleId;
    title: string;
    roomTitle: string;
    displayName: string;
    shortBadge: string;
    defaultPath: string;
    summary: string;
    highlights: string[];
}

export const DEMO_MODE_LABEL = 'حالت نمایشی';
export const DEMO_SAMPLE_DATA_LABEL = 'نمونهٔ نمایشی';
export const DEMO_MODE_BANNER_LABEL = 'حالت نمایشی — داده‌ی نمونه';

/**
 * Explicit server/config demo-mode flag check.
 * Defaults to ON when unset for preview runs; setting ROSHD_DEMO_MODE=false|0|off|no
 * disables public demo role switching and blocks unauthenticated panel exposure.
 */
export function isDemoModeFlagEnabled(rawFlag?: string | null): boolean {
    if (rawFlag === undefined || rawFlag === null) return true;
    const normalized = String(rawFlag).trim().toLowerCase();
    if (normalized === '') return true;
    return !['false', '0', 'off', 'no'].includes(normalized);
}

export function isProtectedPanelPath(pathname: string): boolean {
    const clean = (pathname || '/').split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
    if (clean === '/admin/login' || clean === '/login') return false;
    return (
        clean === '/dashboard' ||
        clean.startsWith('/dashboard/') ||
        clean === '/panel' ||
        clean.startsWith('/panel/') ||
        clean === '/admin' ||
        clean.startsWith('/admin/') ||
        clean === '/crm' ||
        clean.startsWith('/crm/') ||
        clean === '/profile' ||
        clean.startsWith('/profile/')
    );
}

export const CLOSED_LEGACY_PUBLIC_PREFIXES = [
    '/shop',
    '/events',
    '/blog',
    '/cart',
    '/checkout',
] as const;

/**
 * Returns true if the requested path belongs to legacy store/events/blog/cart/checkout
 * surfaces that are closed from public access in the Mansion demo subset.
 */
export function isClosedLegacyPublicPath(pathname: string): boolean {
    const clean = (pathname || '/').split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
    return CLOSED_LEGACY_PUBLIC_PREFIXES.some(
        (prefix) => clean === prefix || clean.startsWith(`${prefix}/`)
    );
}

export const CLOSED_LEGACY_DASHBOARD_PREFIXES = [
    '/dashboard/orders',
    '/dashboard/wishlist',
    '/dashboard/discover-courses',
    '/dashboard/library',
    '/dashboard/referrals',
] as const;

export function isClosedLegacyDashboardPath(pathname: string): boolean {
    const clean = (pathname || '/').split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
    return CLOSED_LEGACY_DASHBOARD_PREFIXES.some(
        (prefix) => clean === prefix || clean.startsWith(`${prefix}/`)
    );
}

export const MANSION_DEMO_ROLES: MansionDemoRoleMeta[] = [
    {
        role: 'student',
        title: 'نوجوان',
        roomTitle: 'کارگاه مسیر',
        displayName: 'نمایهٔ نمایشی نوجوان',
        shortBadge: 'نوجوان · حالت نمایشی',
        defaultPath: '/dashboard',
        summary: 'مرور مسیر ۱۲ در، مأموریت امروز، خروجی ملموس مرحله و یادداشت کوچ در یک فضای آرام.',
        highlights: [
            'نمایش مرحلهٔ فعلی روی مسیر قبل / فعلی / بعدی',
            'خروجی ملموس مرحله و دسترسی به لایهٔ دوم تکالیف',
            'پیام راهنمای کوچ و یادآوری‌های داخل پنل',
        ],
    },
    {
        role: 'parent',
        title: 'والد',
        roomTitle: 'ایوان همراهی',
        displayName: 'نمایهٔ نمایشی والد',
        shortBadge: 'والد · حالت نمایشی',
        defaultPath: '/panel/parent',
        summary: 'دید روشن و بدون اضطراب از وضعیت رشد فرزند، برنامهٔ هفته و خلاصهٔ عمومی کوچ.',
        highlights: [
            'چراغ وضعیت رشد آرام / نیازمند توجه و مسیر ۱۲ مرحله‌ای',
            'دسترسی فقط به خلاصهٔ عمومی کوچ (حفظ حریم یادداشت محرمانه)',
            'برنامهٔ هفته و یادآوری‌های همراهی خانواده',
        ],
    },
    {
        role: 'coach',
        title: 'کوچ / مدرس',
        roomTitle: 'رصدخانه همراهی',
        displayName: 'نمایهٔ نمایشی کوچ و مدرس',
        shortBadge: 'کوچ / مدرس · حالت نمایشی',
        defaultPath: '/panel/coach',
        summary: 'مدیریت صف بازخوردها، جلسات نزدیک با تفکیک گزارش عمومی و محرمانه، و دسترسی به ویرایشگر مراحل.',
        highlights: [
            'صف بازخورد تمرین‌ها و موارد نیازمند توجه',
            'تفکیک خلاصهٔ قابل مشاهده برای والد از یادداشت محرمانه',
            'دسترسی مستقیم به استودیو مراحل ۱۲گانه و دفتر عملیات',
        ],
    },
    {
        role: 'admin',
        title: 'مدیریت',
        roomTitle: 'تالار راهبری عمارت',
        displayName: 'نمایهٔ نمایشی مدیریت',
        shortBadge: 'مدیریت · حالت نمایشی',
        defaultPath: '/admin',
        summary: 'نمای عملیاتی صف‌های روز، وضعیت بخش‌های فعال نسخهٔ نمایشی و دسترسی به ابزارهای راهبری.',
        highlights: [
            'صف‌های عملیاتی نمونه (ثبت‌نام تازه، پیگیری امروز، بدون اقدام)',
            'وضعیت شفاف سرویس‌های بیرونی (نیازمند اتصال سرویس)',
            'دسترسی یکپارچه به گاه‌شمار و مدیریت برنامهٔ ۱۲ مرحله‌ای',
        ],
    },
];

export function normalizeToMansionDemoRole(role: string | null | undefined): MansionDemoRoleId {
    if (role === 'parent') return 'parent';
    if (role === 'coach' || role === 'instructor') return 'coach';
    if (role === 'admin' || role === 'super-admin') return 'admin';
    return 'student';
}

export function getMansionDemoRoleMeta(role: string | null | undefined): MansionDemoRoleMeta {
    const normalized = normalizeToMansionDemoRole(role);
    return MANSION_DEMO_ROLES.find((r) => r.role === normalized) ?? MANSION_DEMO_ROLES[0];
}

export function parseDemoRoleCookie(cookieHeader: string | undefined): AppStaffOrUserRole | null {
    if (!cookieHeader) return null;
    const parts = cookieHeader.split(';');
    for (const part of parts) {
        const [rawKey, ...rest] = part.split('=');
        if (rawKey?.trim() === 'roshd_demo_role') {
            const val = decodeURIComponent(rest.join('=').trim());
            if (
                val === 'student' ||
                val === 'parent' ||
                val === 'instructor' ||
                val === 'coach' ||
                val === 'admin'
            ) {
                return val;
            }
        }
    }
    return null;
}

const DEMO_NAME_REPLACEMENTS: Array<[RegExp, string]> = [
    [/نوید\s+محمدی/g, 'نوجوان نمونهٔ ۱ (نمایشی)'],
    [/آرمان\s+رضایی/g, 'نوجوان نمونهٔ ۲ (نمایشی)'],
    [/مریم\s+محمدی/g, 'والد نمونه (نمایشی)'],
    [/استاد\s+سارا\s+رضایی/g, 'مدرس نمونه (نمایشی)'],
    [/سارا\s+رضایی/g, 'مدرس نمونه (نمایشی)'],
    [/دکتر\s+علیرضا\s+بیدی/g, 'کوچ همراه (نمایشی)'],
    [/دبیرستان\s+علامه\s+حلی/g, 'مدرسهٔ نمونه (نمایشی)'],
    [/دبیرستان\s+شهید\s+بهشتی/g, 'مدرسهٔ نمونه (نمایشی)'],
];

/**
 * Replaces hardcoded seed persona names in presentation props with clearly labeled
 * demo placeholders — without touching the underlying database schema or CRM records.
 */
export function sanitizeDemoPersonaLabel(raw: string | null | undefined): string {
    let text = String(raw || '');
    for (const [pattern, replacement] of DEMO_NAME_REPLACEMENTS) {
        text = text.replace(pattern, replacement);
    }
    return text;
}

/**
 * Maps a protected path to the Mansion demo role required to view it cleanly via /login.
 */
export function resolveRequiredDemoRoleForPath(pathname: string): MansionDemoRoleId | null {
    const clean = (pathname || '/').split('?')[0].replace(/\/+$/, '') || '/';
    if (clean === '/admin' || clean.startsWith('/admin/')) return 'admin';
    if (
        clean === '/crm' ||
        clean.startsWith('/crm/') ||
        clean.startsWith('/panel/coach') ||
        clean.startsWith('/panel/instructor')
    ) {
        return 'coach';
    }
    if (clean.startsWith('/panel/parent')) return 'parent';
    return null;
}
