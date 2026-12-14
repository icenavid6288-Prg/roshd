import { Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarCheck2,
    Camera,
    Compass,
    Hammer,
    Home,
    Landmark,
    Map,
    MapPin,
    Menu as MenuIcon,
    MessageCircle,
    Phone,
    Send,
    X,
} from 'lucide-react';
import { type PropsWithChildren, useEffect, useState } from 'react';
import MobileAppNav from '@/Components/MobileAppNav';
import { SeoHead, type SeoData } from '@/Components/SeoHead';
import FlashToast from '@/Components/FlashToast';
import { RoshdMonogramMark } from '@/Components/ui/StudioIcons';
import type { PageProps } from '@/types';
import {
    ASSESSMENT_SESSION_CTA,
    MAIN_COURSE_TITLE,
    MANSION_BRAND_TITLE,
    PUBLIC_MANSION_ROOMS,
    resolveCurrentPublicRoom,
} from '@/lib/mansionRooms';
import { MAIN_COURSE_HREF } from '@/lib/mansionPhase2Content';
import { buildPublicExecutiveProjection } from '@/lib/executiveSpecs';

interface Props extends PropsWithChildren {
    seo?: SeoData | null;
    hideHeader?: boolean;
    hideFooter?: boolean;
}

function StudioCrestEmblem() {
    return (
        <span
            className="relative flex size-9 shrink-0 items-center justify-center rounded-xl border-2 shadow-xs"
            style={{
                backgroundColor: '#FAF8F2',
                borderColor: '#C89A54',
                color: '#0B2F22',
            }}
            aria-hidden="true"
        >
            <RoshdMonogramMark className="size-5" />
        </span>
    );
}

export function PublicLayout({ children, seo, hideHeader = false, hideFooter = false }: Props) {
    const page = usePage<PageProps>();
    const currentUrl = page.url || '/';
    const currentRoom = resolveCurrentPublicRoom(currentUrl);
    const projection = page.props.public_executive_specs || buildPublicExecutiveProjection(null);
    const { contactChannels } = projection;

    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        let raf = 0;
        const onScroll = () => {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => {
                setScrolled(window.scrollY > 24);
            });
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('scroll', onScroll);
        };
    }, []);

    useEffect(() => {
        document.body.style.overflow = mobileOpen ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [mobileOpen]);

    useEffect(() => {
        setMobileOpen(false);
    }, [currentUrl]);

    // Ensure the public Mansion always stays in its warm daylight palette (no leftover dark catalog toggle).
    useEffect(() => {
        if (typeof document === 'undefined') return;
        document.documentElement.classList.remove('dark');
        document.documentElement.setAttribute('data-catalog-polarity', 'light');
    }, []);

    const isRouteActive = (targetUrl: string) => {
        if (targetUrl === '/') {
            return currentUrl === '/' || currentUrl.startsWith('/?');
        }
        return currentUrl === targetUrl || currentUrl.startsWith(`${targetUrl}/`) || currentUrl.startsWith(`${targetUrl}?`);
    };

    return (
        <>
            <SeoHead seo={seo} />
            <div
                className="mobile-app-shell public-catalog-shell font-vazirmatn flex min-h-screen flex-col transition-colors duration-200"
                style={{
                    backgroundColor: '#FAF8F2',
                    color: '#0B2F22',
                }}
                dir="rtl"
            >
                {/* ── Top Bar: Floating Rounded Mansion Header Card (Brand · 5 Mansion Rooms · Assessment CTA) ── */}
                {!hideHeader && (
                    <header
                        id="studio-architectural-header"
                        className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-2.5 sm:px-5 sm:pt-3 lg:px-6"
                    >
                        <div
                            data-testid="floating-header-card"
                            className="pointer-events-auto mx-auto max-w-7xl overflow-hidden rounded-2xl border transition-all duration-200"
                            style={{
                                backgroundColor: scrolled ? '#09281D' : 'rgba(11, 47, 34, 0.97)',
                                borderColor: scrolled ? 'rgba(200, 154, 84, 0.85)' : 'rgba(200, 154, 84, 0.72)',
                                color: '#FAF8F2',
                                boxShadow: scrolled
                                    ? '0 18px 38px -18px rgba(6, 24, 16, 0.62), 0 4px 12px -6px rgba(6, 24, 16, 0.34)'
                                    : '0 14px 32px -18px rgba(6, 24, 16, 0.5), 0 4px 10px -6px rgba(6, 24, 16, 0.24)',
                            }}
                        >
                            <div className="flex h-14 items-center justify-between gap-2 px-3.5 sm:px-5 lg:h-[60px] lg:gap-4 lg:px-6">
                                {/* Zone 1: Brand Wordmark */}
                                <Link
                                    href="/?view=lobby"
                                    prefetch="hover"
                                    className="group flex min-w-0 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89A54]"
                                >
                                    <StudioCrestEmblem />
                                    <span
                                        className="text-sm font-black tracking-tight transition-opacity group-hover:opacity-85 xl:text-base"
                                        style={{ color: '#FAF8F2' }}
                                    >
                                        {MANSION_BRAND_TITLE}
                                    </span>
                                </Link>

                                {/* Zone 2: 5 Mansion Rooms Navigation (Desktop) */}
                                <nav
                                    className="hidden min-w-0 items-center gap-1 lg:flex xl:gap-2"
                                    aria-label="اتاق‌های عمارت رشد"
                                >
                                    {PUBLIC_MANSION_ROOMS.map((room) => {
                                        const active = isRouteActive(room.href);
                                        return (
                                            <Link
                                                key={room.id}
                                                href={room.href}
                                                prefetch="hover"
                                                aria-current={active ? 'page' : undefined}
                                                className="relative shrink-0 whitespace-nowrap rounded-xl px-2.5 py-2 text-xs font-bold transition-colors hover:bg-white/8 hover:text-[#FAF8F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89A54] xl:px-3 xl:text-[13px]"
                                                style={{
                                                    color: active ? '#FAF8F2' : '#E7DEC8',
                                                    backgroundColor: active ? 'rgba(250, 248, 242, 0.1)' : 'transparent',
                                                }}
                                            >
                                                <span>{room.title}</span>
                                                {active && (
                                                    <span
                                                        className="absolute inset-x-2.5 bottom-0.5 h-[2.5px] rounded-full"
                                                        style={{ backgroundColor: '#C9652B' }}
                                                    />
                                                )}
                                            </Link>
                                        );
                                    })}
                                </nav>

                                {/* Zone 3: Fixed Persistent Primary CTA (Desktop) */}
                                <div className="hidden shrink-0 items-center gap-2 lg:flex">
                                    <Link
                                        href={ASSESSMENT_SESSION_CTA.href}
                                        data-testid="fixed-assessment-cta"
                                        className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs font-black shadow-xs transition hover:opacity-92 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF8F2]"
                                        style={{
                                            backgroundColor: '#C9652B',
                                            color: '#FAF8F2',
                                        }}
                                    >
                                        <CalendarCheck2 className="size-3.5 shrink-0" aria-hidden />
                                        <span>{ASSESSMENT_SESSION_CTA.label}</span>
                                    </Link>
                                </div>

                                {/* Mobile Compact Fixed CTA + Menu Trigger (Single Row, zero overflow) */}
                                <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
                                    <Link
                                        href={ASSESSMENT_SESSION_CTA.href}
                                        data-testid="mobile-fixed-assessment-cta"
                                        className="inline-flex min-h-[38px] shrink-0 items-center gap-1 whitespace-nowrap rounded-xl px-3 text-[11px] font-black transition hover:opacity-92"
                                        style={{
                                            backgroundColor: '#C9652B',
                                            color: '#FAF8F2',
                                        }}
                                    >
                                        <span>{ASSESSMENT_SESSION_CTA.shortLabel}</span>
                                    </Link>
                                    <button
                                        type="button"
                                        data-testid="mobile-menu-toggle-btn"
                                        onClick={() => setMobileOpen((v) => !v)}
                                        className="flex size-10 shrink-0 items-center justify-center rounded-xl border transition-colors cursor-pointer"
                                        style={{
                                            backgroundColor: 'rgba(250, 248, 242, 0.1)',
                                            borderColor: 'rgba(200, 154, 84, 0.85)',
                                            color: '#FAF8F2',
                                        }}
                                        aria-label={mobileOpen ? 'بستن منو' : 'باز کردن منو'}
                                        aria-expanded={mobileOpen}
                                    >
                                        {mobileOpen ? <X className="size-5" /> : <MenuIcon className="size-5" />}
                                    </button>
                                </div>
                            </div>

                            {/* Spatial Orientation Strip (Desktop & Tablet — nested neatly inside the floating card) */}
                            <div
                                data-testid="you-are-here-indicator"
                                className="hidden border-t lg:block"
                                style={{
                                    backgroundColor: 'rgba(6, 28, 20, 0.94)',
                                    borderColor: 'rgba(200, 154, 84, 0.3)',
                                }}
                            >
                                <div className="flex h-7 items-center justify-between gap-3 px-5 text-[11px] font-bold lg:px-6">
                                    <div className="flex min-w-0 items-center gap-1.5 truncate">
                                        <MapPin className="size-3 shrink-0 text-[#C9652B]" aria-hidden />
                                        <span style={{ color: '#E2BC7D' }}>موقعیت شما در عمارت:</span>
                                        <span className="truncate font-black" style={{ color: '#FAF8F2' }}>
                                            {currentRoom.title}
                                        </span>
                                        <span style={{ color: 'rgba(250, 248, 242, 0.45)' }} aria-hidden>
                                            ·
                                        </span>
                                        <span className="truncate" style={{ color: '#DCE6DF' }}>
                                            {currentRoom.audience}
                                        </span>
                                    </div>
                                    {!currentRoom.isLobby ? (
                                        <Link
                                            href="/?view=lobby"
                                            className="shrink-0 text-[11px] font-black transition hover:underline"
                                            style={{ color: '#F5CE85' }}
                                        >
                                            بازگشت به نقشهٔ عمارت
                                        </Link>
                                    ) : (
                                        <span className="shrink-0 text-[11px]" style={{ color: '#DCE6DF' }}>
                                            دورهٔ اصلی: {MAIN_COURSE_TITLE}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </header>
                )}

                {/* ── Mobile Full-Screen Numbered Mansion Overlay (01–05) ── */}
                {mobileOpen && (
                    <aside
                        data-testid="mobile-navigation-drawer"
                        role="dialog"
                        aria-modal="true"
                        aria-label="منوی اتاق‌های عمارت"
                        className="fixed inset-0 z-50 flex flex-col overflow-hidden lg:hidden"
                        style={{
                            backgroundColor: '#FAF8F2',
                            color: '#0B2F22',
                        }}
                    >
                        {/* Top Floating Emerald Bar inside the Overlay */}
                        <div className="shrink-0 px-3 pt-2.5 sm:px-5">
                            <div
                                className="flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 shadow-md"
                                style={{
                                    backgroundColor: '#0B2F22',
                                    borderColor: 'rgba(200, 154, 84, 0.78)',
                                    color: '#FAF8F2',
                                }}
                            >
                                <div className="flex min-w-0 items-center gap-2.5">
                                    <StudioCrestEmblem />
                                    <div className="min-w-0">
                                        <div className="truncate text-sm font-black" style={{ color: '#FAF8F2' }}>
                                            {MANSION_BRAND_TITLE}
                                        </div>
                                        <div className="truncate text-[11px] font-bold" style={{ color: '#E2BC7D' }}>
                                            {MAIN_COURSE_TITLE}
                                        </div>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    data-testid="mobile-menu-close-btn"
                                    onClick={() => setMobileOpen(false)}
                                    className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-black transition hover:bg-white/15"
                                    style={{
                                        backgroundColor: 'rgba(250, 248, 242, 0.12)',
                                        borderColor: '#C89A54',
                                        color: '#FAF8F2',
                                    }}
                                    aria-label="بستن منو"
                                >
                                    <span>بستن</span>
                                    <X className="size-4 shrink-0" aria-hidden />
                                </button>
                            </div>
                        </div>

                        {/* Numbered 01–05 Room Directory */}
                        <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-4">
                            <Link
                                href="/?view=lobby"
                                onClick={() => setMobileOpen(false)}
                                className="flex min-h-[50px] items-center justify-between rounded-2xl border px-4 py-3 text-xs font-black shadow-xs transition"
                                style={{
                                    backgroundColor: isRouteActive('/') ? '#0B2F22' : '#FFFFFF',
                                    borderColor: isRouteActive('/') ? '#C89A54' : 'rgba(11, 47, 34, 0.16)',
                                    color: isRouteActive('/') ? '#FAF8F2' : '#0B2F22',
                                }}
                            >
                                <span className="flex items-center gap-2">
                                    <Home
                                        className="size-4 shrink-0"
                                        style={{ color: isRouteActive('/') ? '#F5CE85' : '#C9652B' }}
                                        aria-hidden
                                    />
                                    <span>لابی و نقشهٔ عمارت</span>
                                </span>
                                <ArrowLeft
                                    className="size-4 shrink-0"
                                    style={{ color: isRouteActive('/') ? '#F5CE85' : '#C9652B' }}
                                    aria-hidden
                                />
                            </Link>

                            <div className="flex items-center justify-between px-1 pt-1 text-[11px] font-black" style={{ color: '#C9652B' }}>
                                <span>۵ اتاق عمارت رشد</span>
                                <span style={{ color: '#355446' }}>۰۱ تا ۰۵</span>
                            </div>

                            <ol className="space-y-2.5" aria-label="فهرست شماره‌گذاری‌شدهٔ اتاق‌های عمارت">
                                {PUBLIC_MANSION_ROOMS.map((room, index) => {
                                    const active = isRouteActive(room.href);
                                    const latinNum = `0${index + 1}`;
                                    const persianDigits = ['۰۱', '۰۲', '۰۳', '۰۴', '۰۵'][index] ?? latinNum;
                                    return (
                                        <li key={room.id}>
                                            <Link
                                                href={room.href}
                                                data-testid={`mobile-menu-room-${room.id}`}
                                                data-room-number={latinNum}
                                                onClick={() => setMobileOpen(false)}
                                                className="flex items-start gap-3 rounded-2xl border p-3.5 shadow-xs transition active:scale-[0.99]"
                                                style={{
                                                    backgroundColor: active ? '#0B2F22' : '#FFFFFF',
                                                    borderColor: active ? '#C9652B' : 'rgba(11, 47, 34, 0.15)',
                                                    color: active ? '#FAF8F2' : '#0B2F22',
                                                }}
                                            >
                                                <span
                                                    className="flex size-10 shrink-0 items-center justify-center rounded-xl border text-xs font-black tabular-nums"
                                                    style={
                                                        active
                                                            ? {
                                                                  backgroundColor: '#C9652B',
                                                                  borderColor: '#F5CE85',
                                                                  color: '#FAF8F2',
                                                              }
                                                            : {
                                                                  backgroundColor: '#FAF8F2',
                                                                  borderColor: 'rgba(200, 154, 84, 0.65)',
                                                                  color: '#0B2F22',
                                                              }
                                                    }
                                                >
                                                    {persianDigits}
                                                </span>

                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
                                                        <span className="text-sm font-black leading-6">
                                                            {room.title}
                                                        </span>
                                                        <span
                                                            className="text-[11px] font-bold"
                                                            style={{ color: active ? '#F5CE85' : '#C9652B' }}
                                                        >
                                                            {room.audience}
                                                        </span>
                                                    </div>
                                                    <p
                                                        className="mt-0.5 text-[11px] leading-5"
                                                        style={{ color: active ? '#DCE6DF' : '#355446' }}
                                                    >
                                                        {room.purpose}
                                                    </p>
                                                </div>

                                                <ArrowLeft
                                                    className="mt-2 size-4 shrink-0"
                                                    style={{ color: active ? '#F5CE85' : '#C9652B' }}
                                                    aria-hidden
                                                />
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ol>
                        </div>

                        {/* Persistent Bottom Assessment CTA */}
                        <div
                            className="shrink-0 border-t px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))]"
                            style={{
                                backgroundColor: '#FFFFFF',
                                borderColor: 'rgba(200, 154, 84, 0.45)',
                            }}
                        >
                            <Link
                                href={ASSESSMENT_SESSION_CTA.href}
                                data-testid="mobile-menu-assessment-cta"
                                onClick={() => setMobileOpen(false)}
                                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-black shadow-sm transition hover:opacity-92"
                                style={{
                                    backgroundColor: '#C9652B',
                                    color: '#FAF8F2',
                                }}
                            >
                                <CalendarCheck2 className="size-4 shrink-0" aria-hidden />
                                <span>{ASSESSMENT_SESSION_CTA.label}</span>
                                <ArrowLeft className="size-3.5 shrink-0" aria-hidden />
                            </Link>
                        </div>
                    </aside>
                )}

                <main className="public-page-content flex-1">{children}</main>

                {/* ── Deep Emerald Architectural Footer (Organized Links, Zero Fabricated Terms/Contact) ── */}
                {!hideFooter && (
                    <footer
                        data-testid="public-mansion-footer"
                        className="catalog-footer-cypress relative overflow-hidden border-t-2 pb-28 transition-colors lg:pb-0"
                        style={{
                            backgroundColor: '#0B2F22',
                            borderColor: '#C89A54',
                            color: '#FAF8F2',
                        }}
                    >
                        <div className="container-site relative z-10 py-10 sm:py-12">
                            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-12">
                                <div className="lg:col-span-4">
                                    <Link href="/?view=lobby" className="inline-flex items-center gap-3">
                                        <StudioCrestEmblem />
                                        <div>
                                            <div className="text-base font-black" style={{ color: '#FAF8F2' }}>
                                                {MANSION_BRAND_TITLE} · مرکز رشد دکتر بیدی
                                            </div>
                                            <div className="text-xs font-bold" style={{ color: '#E2BC7D' }}>
                                                دورهٔ اصلی: {MAIN_COURSE_TITLE}
                                            </div>
                                        </div>
                                    </Link>
                                    <p className="mt-4 max-w-md text-xs leading-7 sm:text-sm" style={{ color: '#DCE6DF' }}>
                                        استعداد یافتنی نیست؛ ساختنی است. در این خانه، نوجوانان ۱۳ تا ۲۰ سال در کنار خانواده و راهنمایی کوچ، گام‌به‌گام مهارت و کارنامهٔ عملی می‌سازند.
                                    </p>
                                </div>

                                <div className="lg:col-span-3">
                                    <h3 className="text-xs font-black tracking-wide" style={{ color: '#F5CE85' }}>
                                        اتاق‌های عمارت
                                    </h3>
                                    <ul className="mt-4 space-y-2.5 text-xs font-bold" style={{ color: '#E6EFEA' }}>
                                        {PUBLIC_MANSION_ROOMS.map((room) => (
                                            <li key={room.id}>
                                                <Link href={room.href} className="transition hover:text-[#F5CE85]">
                                                    {room.title}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="lg:col-span-2">
                                    <h3 className="text-xs font-black tracking-wide" style={{ color: '#F5CE85' }}>
                                        دسترسی‌های اصلی
                                    </h3>
                                    <ul className="mt-4 space-y-2.5 text-xs font-bold" style={{ color: '#E6EFEA' }}>
                                        <li>
                                            <Link
                                                href={MAIN_COURSE_HREF}
                                                data-testid="footer-course-link"
                                                className="transition hover:text-[#F5CE85]"
                                            >
                                                دورهٔ «{MAIN_COURSE_TITLE}»
                                            </Link>
                                        </li>
                                        <li>
                                            <Link
                                                href={`${MAIN_COURSE_HREF}#faq`}
                                                data-testid="footer-faq-link"
                                                className="transition hover:text-[#F5CE85]"
                                            >
                                                پرسش‌های پرتکرار
                                            </Link>
                                        </li>
                                        <li>
                                            <Link
                                                href={ASSESSMENT_SESSION_CTA.href}
                                                data-testid="footer-contact-link"
                                                className="transition hover:text-[#F5CE85]"
                                            >
                                                درخواست جلسهٔ ارزیابی
                                            </Link>
                                        </li>
                                        <li>
                                            <Link
                                                href="/privacy"
                                                data-testid="footer-privacy-link"
                                                className="transition hover:text-[#F5CE85]"
                                            >
                                                پیش‌نویس حریم خصوصی
                                            </Link>
                                        </li>
                                        <li>
                                            <Link
                                                href="/login"
                                                data-testid="footer-demo-login-link"
                                                className="transition hover:text-[#F5CE85]"
                                            >
                                                ورود به پنل‌ها (حالت نمایشی)
                                            </Link>
                                        </li>
                                    </ul>
                                </div>

                                <div className="lg:col-span-3">
                                    <h3 className="text-xs font-black tracking-wide" style={{ color: '#F5CE85' }}>
                                        شروع گفت‌وگو
                                    </h3>
                                    <p className="mt-3 text-xs leading-6" style={{ color: '#DCE6DF' }}>
                                        پیش از هر تصمیم ثبت‌نامی، شرایط نوجوان و انتظارات خانواده در گفت‌وگوی ارزیابی بررسی می‌شود.
                                    </p>
                                    <Link
                                        href={ASSESSMENT_SESSION_CTA.href}
                                        data-testid="footer-assessment-cta"
                                        className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-black transition hover:opacity-92"
                                        style={{
                                            backgroundColor: '#C9652B',
                                            color: '#FAF8F2',
                                        }}
                                    >
                                        <CalendarCheck2 className="size-4 shrink-0" aria-hidden />
                                        <span>{ASSESSMENT_SESSION_CTA.label}</span>
                                        <ArrowLeft className="size-3.5 shrink-0" aria-hidden />
                                    </Link>

                                    {contactChannels.hasAnyActiveChannel && (
                                        <div
                                            data-testid="footer-official-channels"
                                            className="mt-4 space-y-2 border-t pt-3.5"
                                            style={{ borderColor: 'rgba(200, 154, 84, 0.28)' }}
                                        >
                                            <div className="text-[11px] font-black" style={{ color: '#E2BC7D' }}>
                                                راه‌های تماس رسمی
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                {contactChannels.phone && contactChannels.phoneHref && (
                                                    <a
                                                        href={contactChannels.phoneHref}
                                                        data-testid="footer-channel-phone"
                                                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition hover:border-[#F5CE85]"
                                                        style={{
                                                            borderColor: 'rgba(200, 154, 84, 0.4)',
                                                            color: '#FAF8F2',
                                                        }}
                                                    >
                                                        <Phone className="size-3.5 text-[#E2BC7D]" aria-hidden />
                                                        <span dir="ltr">{contactChannels.phone}</span>
                                                    </a>
                                                )}
                                                {contactChannels.instagramUrl && (
                                                    <a
                                                        href={contactChannels.instagramUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        data-testid="footer-channel-instagram"
                                                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition hover:border-[#F5CE85]"
                                                        style={{
                                                            borderColor: 'rgba(200, 154, 84, 0.4)',
                                                            color: '#FAF8F2',
                                                        }}
                                                    >
                                                        <Camera className="size-3.5 text-[#E2BC7D]" aria-hidden />
                                                        <span>اینستاگرام</span>
                                                    </a>
                                                )}
                                                {contactChannels.telegramUrl && (
                                                    <a
                                                        href={contactChannels.telegramUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        data-testid="footer-channel-telegram"
                                                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition hover:border-[#F5CE85]"
                                                        style={{
                                                            borderColor: 'rgba(200, 154, 84, 0.4)',
                                                            color: '#FAF8F2',
                                                        }}
                                                    >
                                                        <Send className="size-3.5 text-[#E2BC7D]" aria-hidden />
                                                        <span>تلگرام</span>
                                                    </a>
                                                )}
                                                {contactChannels.whatsappUrl && (
                                                    <a
                                                        href={contactChannels.whatsappUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        data-testid="footer-channel-whatsapp"
                                                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition hover:border-[#F5CE85]"
                                                        style={{
                                                            borderColor: 'rgba(200, 154, 84, 0.4)',
                                                            color: '#FAF8F2',
                                                        }}
                                                    >
                                                        <MessageCircle className="size-3.5 text-[#E2BC7D]" aria-hidden />
                                                        <span>واتساپ</span>
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div
                                className="mt-8 flex flex-col items-center justify-between gap-3 border-t pt-6 text-xs sm:flex-row"
                                style={{
                                    borderColor: 'rgba(200, 154, 84, 0.34)',
                                    color: '#DCE6DF',
                                }}
                            >
                                <p>عمارت رشد · مرکز رشد و کارآفرینی دکتر بیدی</p>
                                <div className="flex flex-wrap items-center justify-center gap-3">
                                    <Link href="/mobile-app-preview" className="font-bold hover:text-[#F5CE85]">
                                        پیش‌نمایش اپلیکیشن
                                    </Link>
                                    <span aria-hidden>·</span>
                                    <Link href="/privacy" className="hover:text-[#F5CE85]">
                                        پیش‌نویس حریم خصوصی و رضایت والدین
                                    </Link>
                                    <span aria-hidden>·</span>
                                    <Link href="/?teaser=1" className="hover:text-[#F5CE85]">
                                        تماشای دوبارهٔ تیزر
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </footer>
                )}

                {!hideFooter && !mobileOpen && (
                    <MobileAppNav
                        ariaLabel="ناوبری اتاق‌های عمارت رشد"
                        items={[
                            {
                                label: 'لابی',
                                href: '/?view=lobby',
                                icon: Home,
                                active: isRouteActive('/'),
                            },
                            {
                                label: 'تالار نقشه',
                                href: '/curriculum-roadmap',
                                icon: Map,
                                active: isRouteActive('/curriculum-roadmap'),
                            },
                            {
                                label: 'کارگاه',
                                href: '/courses',
                                icon: Hammer,
                                active: isRouteActive('/courses'),
                            },
                            {
                                label: 'ایوان',
                                href: '/coaching',
                                icon: Landmark,
                                active: isRouteActive('/coaching'),
                            },
                            {
                                label: 'اتاق آینده',
                                href: '/discover',
                                icon: Compass,
                                active: isRouteActive('/discover'),
                            },
                        ]}
                    />
                )}
                <FlashToast />
            </div>
        </>
    );
}

export default PublicLayout;
