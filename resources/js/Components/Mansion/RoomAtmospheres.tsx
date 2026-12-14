import { Link } from '@inertiajs/react';
import {
    BookOpen,
    Compass,
    DoorOpen,
    Hammer,
    Home,
    Landmark,
    User,
    Users,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import {
    readVisitorRole,
    writeVisitorRole,
    type MansionVisitorRole,
} from '@/lib/mansionRooms';

/**
 * Persisted parent/teen perspective hook synced across tabs, pages, and rooms.
 */
export function useVisitorRole(): [MansionVisitorRole | null, (role: MansionVisitorRole) => void] {
    const [role, setRoleState] = useState<MansionVisitorRole | null>(() => readVisitorRole());

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const sync = () => setRoleState(readVisitorRole());
        window.addEventListener('roshd:visitor-role-updated', sync);
        window.addEventListener('storage', sync);
        return () => {
            window.removeEventListener('roshd:visitor-role-updated', sync);
            window.removeEventListener('storage', sync);
        };
    }, []);

    const setRole = (next: MansionVisitorRole) => {
        setRoleState(next);
        writeVisitorRole(next);
    };

    return [role, setRole];
}

interface VisitorLensSwitchProps {
    role: MansionVisitorRole | null;
    onChange: (role: MansionVisitorRole) => void;
    tone?: 'light' | 'dark';
    testIdPrefix?: string;
}

export function VisitorLensSwitch({
    role,
    onChange,
    tone = 'light',
    testIdPrefix = 'room-lens',
}: VisitorLensSwitchProps) {
    const isDark = tone === 'dark';

    return (
        <div
            role="group"
            aria-label="تغییر زاویهٔ دید والد یا نوجوان"
            data-testid={`${testIdPrefix}-group`}
            className="inline-flex items-center gap-1 rounded-xl border p-1"
            style={{
                backgroundColor: isDark ? 'rgba(6, 28, 20, 0.78)' : '#FFFFFF',
                borderColor: isDark ? 'rgba(200, 154, 84, 0.55)' : 'rgba(11, 47, 34, 0.2)',
            }}
        >
            <button
                type="button"
                data-testid={`${testIdPrefix}-parent`}
                aria-pressed={role === 'parent'}
                onClick={() => onChange('parent')}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-black transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9652B]"
                style={
                    role === 'parent'
                        ? {
                              backgroundColor: isDark ? '#FAF8F2' : '#0B2F22',
                              color: isDark ? '#0B2F22' : '#FAF8F2',
                          }
                        : {
                              backgroundColor: 'transparent',
                              color: isDark ? '#DCE6DF' : '#274639',
                          }
                }
            >
                <Users className="size-3.5 shrink-0" aria-hidden />
                <span>والد هستم</span>
            </button>
            <button
                type="button"
                data-testid={`${testIdPrefix}-teen`}
                aria-pressed={role === 'teen'}
                onClick={() => onChange('teen')}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-black transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9652B]"
                style={
                    role === 'teen'
                        ? {
                              backgroundColor: '#C9652B',
                              color: '#FAF8F2',
                          }
                        : {
                              backgroundColor: 'transparent',
                              color: isDark ? '#DCE6DF' : '#274639',
                          }
                }
            >
                <User className="size-3.5 shrink-0" aria-hidden />
                <span>نوجوان هستم</span>
            </button>
        </div>
    );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ROOM 1 · تالار نقشه — Vaulted Corridor & 12 Arched Niches (Emerald Gallery)
   ═══════════════════════════════════════════════════════════════════════════ */
export function CorridorAtmosphereHeader({
    title,
    subtitle,
    role,
    onRoleChange,
    action,
}: {
    title: string;
    subtitle: string;
    role: MansionVisitorRole | null;
    onRoleChange: (role: MansionVisitorRole) => void;
    action?: ReactNode;
}) {
    return (
        <section
            data-testid="room-atmosphere-corridor"
            aria-label="فضای راهروی ۱۲ در تالار نقشه"
            className="relative overflow-hidden border-b pt-24 pb-7 lg:pt-32 lg:pb-9"
            style={{
                backgroundColor: '#0B2F22',
                borderColor: '#C89A54',
                color: '#FAF8F2',
            }}
        >
            {/* Lightweight SVG Perspective Corridor Arches Backdrop */}
            <svg
                aria-hidden="true"
                viewBox="0 0 1200 220"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
            >
                <defs>
                    <linearGradient id="corridor-arch-fade" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#C89A54" stopOpacity="0.45" />
                        <stop offset="50%" stopColor="#C89A54" stopOpacity="0.14" />
                        <stop offset="100%" stopColor="#C89A54" stopOpacity="0.45" />
                    </linearGradient>
                </defs>
                {/* 12 repeating miniature arched corridor silhouettes */}
                {Array.from({ length: 12 }).map((_, i) => {
                    const x = 24 + i * 96;
                    return (
                        <path
                            key={i}
                            d={`M ${x} 220 L ${x} 86 Q ${x} 38 ${x + 38} 26 Q ${x + 76} 38 ${x + 76} 86 L ${x + 76} 220`}
                            fill="none"
                            stroke="url(#corridor-arch-fade)"
                            strokeWidth="1.2"
                        />
                    );
                })}
                <line x1="0" y1="205" x2="1200" y2="205" stroke="#C89A54" strokeOpacity="0.35" strokeWidth="1" />
            </svg>

            <div className="container-site relative z-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-3xl space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                        <span className="inline-flex items-center gap-1.5 font-black" style={{ color: '#F5CE85' }}>
                            <DoorOpen className="size-3.5 text-[#C9652B]" aria-hidden />
                            <span>بال شمالی · راهروی ۱۲ در</span>
                        </span>
                        <span style={{ color: 'rgba(250, 248, 242, 0.4)' }} aria-hidden>·</span>
                        <span style={{ color: '#DCE6DF' }}>قدم‌به‌قدم یا نمای یکجای کل نقشه</span>
                    </div>
                    <h1 className="text-xl font-black leading-snug sm:text-2xl lg:text-3xl" style={{ color: '#FAF8F2' }}>
                        {title}
                    </h1>
                    <p className="text-xs leading-7 sm:text-sm" style={{ color: '#DCE6DF' }}>
                        {subtitle}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <VisitorLensSwitch role={role} onChange={onRoleChange} tone="dark" testIdPrefix="corridor-lens" />
                    {action}
                    <Link
                        href="/?view=lobby"
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-black transition hover:opacity-92"
                        style={{ backgroundColor: '#FAF8F2', color: '#0B2F22' }}
                    >
                        <Home className="size-3.5 text-[#C9652B]" aria-hidden />
                        <span>نقشهٔ عمارت</span>
                    </Link>
                </div>
            </div>
        </section>
    );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ROOM 2 · کارگاه ساختن — Sunlit Drafting Workbench & Output Wall (Light Grid)
   ═══════════════════════════════════════════════════════════════════════════ */
export function WorkshopAtmosphereHeader({
    eyebrow,
    title,
    subtitle,
    role,
    onRoleChange,
    action,
}: {
    eyebrow: string;
    title: string;
    subtitle: string;
    role: MansionVisitorRole | null;
    onRoleChange: (role: MansionVisitorRole) => void;
    action?: ReactNode;
}) {
    return (
        <section
            data-testid="room-atmosphere-workshop"
            aria-label="میز کار و دیوار خروجی‌های کارگاه ساختن"
            className="relative overflow-hidden border-b-2 pt-24 pb-8 lg:pt-32 lg:pb-10"
            style={{
                backgroundColor: '#F5F0E3',
                backgroundImage:
                    'linear-gradient(to right, rgba(11, 47, 34, 0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(11, 47, 34, 0.055) 1px, transparent 1px)',
                backgroundSize: '28px 28px',
                borderColor: '#C89A54',
                color: '#0B2F22',
            }}
        >
            {/* Architectural Drafting Ruler & Pinboard Corner SVG */}
            <svg
                aria-hidden="true"
                viewBox="0 0 360 180"
                className="pointer-events-none absolute top-16 left-4 hidden h-40 w-80 opacity-45 lg:block"
            >
                <rect x="12" y="16" width="320" height="140" rx="8" fill="none" stroke="#0B2F22" strokeOpacity="0.22" strokeDasharray="5 5" />
                <line x1="28" y1="42" x2="316" y2="42" stroke="#C9652B" strokeWidth="1.5" strokeOpacity="0.65" />
                {Array.from({ length: 15 }).map((_, i) => (
                    <line
                        key={i}
                        x1={36 + i * 19}
                        y1={42}
                        x2={36 + i * 19}
                        y2={i % 2 === 0 ? 54 : 49}
                        stroke="#0B2F22"
                        strokeOpacity="0.38"
                        strokeWidth="1.2"
                    />
                ))}
                <circle cx="90" cy="108" r="32" fill="none" stroke="#0B2F22" strokeOpacity="0.24" strokeWidth="1.2" />
                <path d="M 155 135 L 220 75 L 285 135 Z" fill="none" stroke="#C9652B" strokeOpacity="0.45" strokeWidth="1.4" />
            </svg>

            <div className="container-site relative z-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-3xl space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-black">
                        <span className="inline-flex items-center gap-1.5" style={{ color: '#C9652B' }}>
                            <Hammer className="size-3.5 shrink-0" aria-hidden />
                            <span>{eyebrow}</span>
                        </span>
                        <span style={{ color: 'rgba(11, 47, 34, 0.35)' }} aria-hidden>·</span>
                        <span style={{ color: '#274639' }}>میز کار و دیوار دست‌ساخته‌ها</span>
                    </div>
                    <h1 className="text-2xl font-black leading-snug sm:text-3xl lg:text-4xl" style={{ color: '#0B2F22' }}>
                        {title}
                    </h1>
                    <p className="text-xs leading-7 sm:text-sm sm:leading-8" style={{ color: '#274639' }}>
                        {subtitle}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <VisitorLensSwitch role={role} onChange={onRoleChange} tone="light" testIdPrefix="workshop-lens" />
                    {action}
                    <Link
                        href="/?view=lobby"
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-xs font-black transition hover:bg-[#0B2F22] hover:text-[#FAF8F2]"
                        style={{
                            backgroundColor: '#FFFFFF',
                            borderColor: '#0B2F22',
                            color: '#0B2F22',
                        }}
                    >
                        <Home className="size-3.5" aria-hidden />
                        <span>نقشهٔ عمارت</span>
                    </Link>
                </div>
            </div>
        </section>
    );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ROOM 3 · ایوان خانواده و کوچ — Bright Open-Air Sunlit Colonnade Veranda
   ═══════════════════════════════════════════════════════════════════════════ */
export function VerandaAtmosphereHeader({
    title,
    subtitle,
    role,
    onRoleChange,
}: {
    title: string;
    subtitle: string;
    role: MansionVisitorRole | null;
    onRoleChange: (role: MansionVisitorRole) => void;
}) {
    return (
        <section
            data-testid="room-atmosphere-veranda"
            aria-label="فضای روشن و گفت‌وگومحور ایوان خانواده و کوچ"
            className="relative overflow-hidden border-b pt-24 pb-8 lg:pt-32 lg:pb-11"
            style={{
                background: 'linear-gradient(180deg, #F3EBDC 0%, #FAF8F2 100%)',
                borderColor: 'rgba(200, 154, 84, 0.55)',
                color: '#0B2F22',
            }}
        >
            {/* Soft Sunlit Veranda Colonnade & Archway SVG */}
            <svg
                aria-hidden="true"
                viewBox="0 0 1200 220"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
            >
                <defs>
                    <linearGradient id="veranda-sunbeam" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#E5C07B" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#FAF8F2" stopOpacity="0" />
                    </linearGradient>
                </defs>
                {/* Wide open veranda arches */}
                <path
                    d="M 40 220 L 40 102 Q 40 26 220 26 Q 400 26 400 102 L 400 220"
                    fill="url(#veranda-sunbeam)"
                    stroke="#C89A54"
                    strokeOpacity="0.4"
                    strokeWidth="1.4"
                />
                <path
                    d="M 420 220 L 420 102 Q 420 26 600 26 Q 780 26 780 102 L 780 220"
                    fill="url(#veranda-sunbeam)"
                    stroke="#C89A54"
                    strokeOpacity="0.32"
                    strokeWidth="1.2"
                />
                <path
                    d="M 800 220 L 800 102 Q 800 26 980 26 Q 1160 26 1160 102 L 1160 220"
                    fill="url(#veranda-sunbeam)"
                    stroke="#C89A54"
                    strokeOpacity="0.4"
                    strokeWidth="1.4"
                />
            </svg>

            <div className="container-site relative z-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-3xl space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-black">
                        <span className="inline-flex items-center gap-1.5" style={{ color: '#C9652B' }}>
                            <Landmark className="size-3.5 shrink-0" aria-hidden />
                            <span>بال غربی · ایوان روشن گفت‌وگو</span>
                        </span>
                        <span style={{ color: 'rgba(11, 47, 34, 0.35)' }} aria-hidden>·</span>
                        <span style={{ color: '#274639' }}>ویژهٔ والدین و کوچ</span>
                    </div>
                    <h1 className="text-2xl font-black leading-snug sm:text-3xl lg:text-4xl" style={{ color: '#0B2F22' }}>
                        {title}
                    </h1>
                    <p className="text-xs leading-7 sm:text-sm sm:leading-8" style={{ color: '#274639' }}>
                        {subtitle}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <VisitorLensSwitch role={role} onChange={onRoleChange} tone="light" testIdPrefix="veranda-lens" />
                    <Link
                        href="/?view=lobby"
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-xs font-black transition hover:bg-[#0B2F22] hover:text-[#FAF8F2]"
                        style={{
                            backgroundColor: '#FFFFFF',
                            borderColor: '#0B2F22',
                            color: '#0B2F22',
                        }}
                    >
                        <Home className="size-3.5" aria-hidden />
                        <span>نقشهٔ عمارت</span>
                    </Link>
                </div>
            </div>
        </section>
    );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ROOM 4 · اتاق آینده — Arched Window Sill & Layered Dawn Horizon
   ═══════════════════════════════════════════════════════════════════════════ */
export function FutureWindowAtmosphereHeader({
    title,
    subtitle,
    role,
    onRoleChange,
}: {
    title: string;
    subtitle: string;
    role: MansionVisitorRole | null;
    onRoleChange: (role: MansionVisitorRole) => void;
}) {
    return (
        <section
            data-testid="room-atmosphere-future-window"
            aria-label="پنجره و افق اتاق آینده"
            className="relative overflow-hidden border-b-2 pt-24 pb-8 lg:pt-32 lg:pb-10"
            style={{
                background: 'linear-gradient(180deg, #0B2F22 0%, #124331 58%, #1E543E 100%)',
                borderColor: '#C89A54',
                color: '#FAF8F2',
            }}
        >
            <div className="container-site relative z-10 grid gap-6 lg:grid-cols-12 lg:items-center">
                <div className="space-y-3 lg:col-span-7">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                        <span className="inline-flex items-center gap-1.5 font-black" style={{ color: '#F5CE85' }}>
                            <Compass className="size-3.5 text-[#C9652B]" aria-hidden />
                            <span>بال جنوب غربی · پنجرهٔ افق</span>
                        </span>
                        <span style={{ color: 'rgba(250, 248, 242, 0.4)' }} aria-hidden>·</span>
                        <span style={{ color: '#DCE6DF' }}>پیشنهاد اولیه برای نقطهٔ شروع</span>
                    </div>
                    <h1 className="text-2xl font-black leading-snug sm:text-3xl lg:text-4xl" style={{ color: '#FAF8F2' }}>
                        {title}
                    </h1>
                    <p className="text-xs leading-7 sm:text-sm sm:leading-8" style={{ color: '#DCE6DF' }}>
                        {subtitle}
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                        <VisitorLensSwitch role={role} onChange={onRoleChange} tone="dark" testIdPrefix="future-lens" />
                        <Link
                            href="/?view=lobby"
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-black transition hover:opacity-92"
                            style={{ backgroundColor: '#FAF8F2', color: '#0B2F22' }}
                        >
                            <Home className="size-3.5 text-[#C9652B]" aria-hidden />
                            <span>نقشهٔ عمارت</span>
                        </Link>
                    </div>
                </div>

                {/* Custom Lightweight Arched Window & Horizon SVG */}
                <div className="hidden lg:col-span-5 lg:flex lg:justify-end" aria-hidden="true">
                    <svg viewBox="0 0 360 190" className="h-44 w-full max-w-[340px]">
                        <defs>
                            <linearGradient id="horizon-sky" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#FAF8F2" />
                                <stop offset="65%" stopColor="#F2DFBE" />
                                <stop offset="100%" stopColor="#DF9F66" />
                            </linearGradient>
                            <clipPath id="arched-window-clip">
                                <path d="M 32 174 L 32 82 Q 32 18 180 12 Q 328 18 328 82 L 328 174 Z" />
                            </clipPath>
                        </defs>

                        {/* Outer window frame */}
                        <path
                            d="M 24 178 L 24 80 Q 24 10 180 4 Q 336 10 336 80 L 336 178 Z"
                            fill="#072017"
                            stroke="#C89A54"
                            strokeWidth="2"
                        />

                        {/* Horizon seen through the arched window */}
                        <g clipPath="url(#arched-window-clip)">
                            <rect x="24" y="8" width="312" height="170" fill="url(#horizon-sky)" />
                            {/* Dawn sun disc */}
                            <circle cx="180" cy="116" r="28" fill="#C9652B" fillOpacity="0.88" />
                            {/* Layered calm hills / stepping horizon bands */}
                            <path d="M 24 134 Q 115 112 180 128 Q 255 144 336 122 L 336 178 L 24 178 Z" fill="#184C38" fillOpacity="0.82" />
                            <path d="M 24 152 Q 130 136 225 152 Q 290 162 336 146 L 336 178 L 24 178 Z" fill="#0B2F22" />
                            {/* Perspective path line toward horizon */}
                            <path d="M 152 178 L 176 124 L 184 124 L 208 178 Z" fill="#FAF8F2" fillOpacity="0.28" />
                        </g>

                        {/* Mullion window lattice */}
                        <line x1="180" y1="12" x2="180" y2="174" stroke="#C89A54" strokeWidth="1.4" strokeOpacity="0.85" />
                        <line x1="32" y1="108" x2="328" y2="108" stroke="#C89A54" strokeWidth="1.2" strokeOpacity="0.65" />
                        <line x1="16" y1="178" x2="344" y2="178" stroke="#C89A54" strokeWidth="3" strokeLinecap="round" />
                    </svg>
                </div>
            </div>
        </section>
    );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ROOM 5 · دربارهٔ مرکز — Institutional Foundation & Monograph Archive
   ═══════════════════════════════════════════════════════════════════════════ */
export function ArchiveFoundationAtmosphereHeader({
    title,
    subtitle,
    role,
    onRoleChange,
}: {
    title: string;
    subtitle: string;
    role: MansionVisitorRole | null;
    onRoleChange: (role: MansionVisitorRole) => void;
}) {
    return (
        <section
            data-testid="room-atmosphere-archive"
            aria-label="بنیان و آرشیو مسیر دربارهٔ مرکز"
            className="relative overflow-hidden border-b-2 pt-24 pb-8 lg:pt-32 lg:pb-10"
            style={{
                backgroundColor: '#FAF8F2',
                borderColor: '#0B2F22',
                color: '#0B2F22',
            }}
        >
            <div className="container-site relative z-10">
                <div
                    className="rounded-3xl border-2 p-6 md:p-8"
                    style={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#C89A54',
                    }}
                >
                    <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
                        <div className="space-y-3 lg:col-span-8">
                            <div className="flex flex-wrap items-center gap-2 text-xs font-black">
                                <span className="inline-flex items-center gap-1.5" style={{ color: '#C9652B' }}>
                                    <BookOpen className="size-3.5 shrink-0" aria-hidden />
                                    <span>بال جنوب شرقی · بنیان و آرشیو فکری</span>
                                </span>
                                <span style={{ color: 'rgba(11, 47, 34, 0.35)' }} aria-hidden>·</span>
                                <span style={{ color: '#274639' }}>مرکز رشد دکتر بیدی</span>
                            </div>
                            <h1 className="text-2xl font-black leading-snug sm:text-3xl lg:text-4xl" style={{ color: '#0B2F22' }}>
                                {title}
                            </h1>
                            <p className="text-xs leading-7 sm:text-sm sm:leading-8" style={{ color: '#274639' }}>
                                {subtitle}
                            </p>
                            <div className="flex flex-wrap items-center gap-2.5 pt-1">
                                <VisitorLensSwitch role={role} onChange={onRoleChange} tone="light" testIdPrefix="about-lens" />
                                <Link
                                    href="/?view=lobby"
                                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-xs font-black transition hover:bg-[#0B2F22] hover:text-[#FAF8F2]"
                                    style={{
                                        backgroundColor: '#FAF8F2',
                                        borderColor: '#0B2F22',
                                        color: '#0B2F22',
                                    }}
                                >
                                    <Home className="size-3.5" aria-hidden />
                                    <span>نقشهٔ عمارت</span>
                                </Link>
                            </div>
                        </div>

                        {/* Foundation Pillars & Archival Elevation SVG */}
                        <div className="hidden lg:col-span-4 lg:flex lg:justify-end" aria-hidden="true">
                            <svg viewBox="0 0 260 175" className="h-40 w-60">
                                <rect x="14" y="14" width="232" height="147" rx="12" fill="#FAF8F2" stroke="#C89A54" strokeWidth="1.5" />
                                <rect x="22" y="22" width="216" height="131" rx="8" fill="none" stroke="#0B2F22" strokeOpacity="0.22" strokeWidth="1" />
                                {/* Three structural foundation columns */}
                                <rect x="52" y="58" width="24" height="72" rx="3" fill="#0B2F22" fillOpacity="0.9" />
                                <rect x="118" y="46" width="24" height="84" rx="3" fill="#C9652B" fillOpacity="0.9" />
                                <rect x="184" y="58" width="24" height="72" rx="3" fill="#0B2F22" fillOpacity="0.9" />
                                {/* Architrave & Foundation plinth */}
                                <path d="M 38 56 L 130 30 L 222 56" fill="none" stroke="#0B2F22" strokeWidth="2.2" />
                                <line x1="36" y1="132" x2="224" y2="132" stroke="#0B2F22" strokeWidth="2.5" />
                                <line x1="48" y1="140" x2="212" y2="140" stroke="#C89A54" strokeWidth="1.8" />
                            </svg>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

/* ═══════════════════════════════════════════════════════════════════════════
   RECEPTION · میز پذیرش و درخواست جلسهٔ ارزیابی (/contact)
   ═══════════════════════════════════════════════════════════════════════════ */
export function ReceptionDeskHeader({
    title,
    subtitle,
    role,
    onRoleChange,
}: {
    title: string;
    subtitle: string;
    role: MansionVisitorRole | null;
    onRoleChange: (role: MansionVisitorRole) => void;
}) {
    return (
        <section
            data-testid="room-atmosphere-reception"
            aria-label="میز پذیرش درخواست جلسهٔ ارزیابی"
            className="border-b-2 pt-24 pb-7 lg:pt-32 lg:pb-8"
            style={{
                backgroundColor: '#F7F3E9',
                borderColor: '#C9652B',
                color: '#0B2F22',
            }}
        >
            <div className="container-site flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-3xl space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-black">
                        <span style={{ color: '#C9652B' }}>میز پذیرش عمارت رشد</span>
                        <span style={{ color: 'rgba(11, 47, 34, 0.35)' }} aria-hidden>·</span>
                        <span style={{ color: '#274639' }}>ثبت درخواست گفت‌وگوی اولیه</span>
                    </div>
                    <h1 className="text-2xl font-black leading-snug sm:text-3xl" style={{ color: '#0B2F22' }}>
                        {title}
                    </h1>
                    <p className="text-xs leading-7 sm:text-sm sm:leading-8" style={{ color: '#274639' }}>
                        {subtitle}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <VisitorLensSwitch role={role} onChange={onRoleChange} tone="light" testIdPrefix="contact-lens" />
                    <Link
                        href="/?view=lobby"
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-xs font-black transition hover:bg-[#0B2F22] hover:text-[#FAF8F2]"
                        style={{
                            backgroundColor: '#FFFFFF',
                            borderColor: '#0B2F22',
                            color: '#0B2F22',
                        }}
                    >
                        <Home className="size-3.5" aria-hidden />
                        <span>نقشهٔ عمارت</span>
                    </Link>
                </div>
            </div>
        </section>
    );
}
