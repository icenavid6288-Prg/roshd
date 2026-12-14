import { Link, router, usePage } from '@inertiajs/react';
import {
    Award,
    Bell,
    BookOpen,
    CalendarDays,
    ChevronDown,
    ChevronLeft,
    ClipboardList,
    Compass,
    Gift,
    Globe,
    Heart,
    Headphones,
    LayoutDashboard,
    LifeBuoy,
    LogOut,
    Menu,
    MessageSquare,
    Route,
    Settings,
    ShoppingBag,
    SlidersHorizontal,
    Smartphone,
    UserRound,
    Video,
    X,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import BrandLogo from '@/Components/BrandLogo';
import { RoshdMonogramMark } from '@/Components/ui/StudioIcons';
import DemoRoleSwitcher from '@/Components/DemoRoleSwitcher';
import MobileAppNav from '@/Components/MobileAppNav';
import PanelQuickHelper from '@/Components/Panel/PanelQuickHelper';
import {
    PANEL_CLASSES_GROUP_ITEMS,
    PANEL_MORE_ACCORDION_ITEMS,
    readSessionIntroRole,
    resolveEffectivePanelRole,
    shouldShowHeaderNotification,
} from '@/lib/panelExperienceLogic';
import { clearIntroSessionRoleStorage } from '@/lib/authSecurity';
import { formatNumber } from '@/lib/format';
import { DEMO_MODE_BANNER_LABEL } from '@/lib/mansionDemoAuth';
import type { PageProps } from '@/types';

const CLASSES_ICON_MAP: Record<string, typeof BookOpen> = {
    my_courses: BookOpen,
    webinars: Video,
    sessions: CalendarDays,
    calendar: CalendarDays,
    assignments: ClipboardList,
    feedbacks: MessageSquare,
};

const MORE_ICON_MAP: Record<string, typeof Award> = {
    discover_courses: Compass,
    certificates: Award,
    library: Headphones,
    wishlist: Heart,
    orders: ShoppingBag,
    referrals: Gift,
    notifications: Bell,
    support: LifeBuoy,
    secondary_settings: SlidersHorizontal,
};

export default function UserDashboardLayout({ children }: { children: ReactNode; title?: string }) {
    const { auth, demoSession } = usePage<PageProps>().props;
    const rawUrl = usePage<PageProps>().url || '/dashboard';
    const currentUrl = rawUrl.split('?')[0];
    const [open, setOpen] = useState(false);

    const user = auth.user;
    const unread = user?.unread_notifications ?? 0;
    const showNotificationBadge = shouldShowHeaderNotification(unread);
    const effectiveRole = resolveEffectivePanelRole({
        activeDemoRole: demoSession?.activeRole,
        userRoles: user?.roles,
        sessionRole: readSessionIntroRole(),
    });

    const isClassesRouteActive =
        currentUrl.startsWith('/dashboard/courses') ||
        currentUrl.startsWith('/dashboard/sessions') ||
        currentUrl.startsWith('/dashboard/calendar') ||
        currentUrl.startsWith('/dashboard/assignments') ||
        currentUrl.startsWith('/events');

    const isMoreRouteActive = PANEL_MORE_ACCORDION_ITEMS.some((item) => {
        const cleanHref = item.href.split('?')[0].split('#')[0];
        if (cleanHref === '/profile') return false;
        return currentUrl === cleanHref || currentUrl.startsWith(`${cleanHref}/`);
    });

    const [classesOpen, setClassesOpen] = useState<boolean>(isClassesRouteActive);
    const [moreOpen, setMoreOpen] = useState<boolean>(isMoreRouteActive);

    const logout = () => {
        clearIntroSessionRoleStorage();
        router.post('/logout');
    };

    const isActive = (href: string) => {
        const [pathPart, queryPart] = href.split('#')[0].split('?');
        if (pathPart === '/dashboard') {
            return currentUrl === '/dashboard' || currentUrl === '/dashboard/today';
        }
        if (queryPart === 'tab=feedback') {
            return currentUrl === '/dashboard/assignments' && rawUrl.includes('tab=feedback');
        }
        if (pathPart === '/dashboard/assignments' && !queryPart) {
            return currentUrl === '/dashboard/assignments' && !rawUrl.includes('tab=feedback');
        }
        return currentUrl === pathPart || currentUrl.startsWith(`${pathPart}/`);
    };

    const renderProfileCard = () => (
        <div
            data-testid="sidebar-user-account-card"
            className="ds-account-card rounded-2xl border border-[#0B2F22]/32 bg-white p-3.5 text-[#0B261C]"
        >
            <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#C9652B] bg-[#0B2F22] text-sm font-black text-[#FAF8F2]">
                    {user?.name?.slice(0, 1) ?? 'ن'}
                </span>
                <div className="min-w-0 flex-1">
                    <strong className="ds-account-card-title block truncate text-sm font-black text-[#0B261C]">
                        {user?.name ?? 'نمایهٔ نمایشی نوجوان'}
                    </strong>
                    <div className="ds-account-card-meta mt-0.5 text-xs font-extrabold text-[#163829]">
                        {effectiveRole === 'parent' ? 'همراه خانواده (حالت نمایشی)' : 'دورهٔ «طراحی آینده نوجوان»'}
                    </div>
                </div>
            </div>
        </div>
    );

    const renderSidebarNav = () => {
        const todayActive = isActive('/dashboard');
        const goalsActive = isActive('/dashboard/goals');
        const remindersActive =
            isActive('/dashboard/reminders') || isActive('/dashboard/notifications');
        const profileActive =
            isActive('/profile') || isActive('/dashboard/support') || isActive('/support');

        return (
            <nav aria-label="منوی اصلی پنل" className="flex flex-col gap-2" data-testid="panel-sidebar-nav">
                {/* ۱. امروز */}
                <Link
                    href="/dashboard"
                    onClick={() => setOpen(false)}
                    data-testid="nav-item-today"
                    aria-current={todayActive ? 'page' : undefined}
                    className={`catalog-portal-nav-item ${todayActive ? 'is-active' : ''}`}
                >
                    <LayoutDashboard
                        className={`size-4 shrink-0 ${todayActive ? 'text-[#F5CE85]' : 'text-[#0B261C]'}`}
                        strokeWidth={2}
                        aria-hidden
                    />
                    <span className="flex-1 truncate">امروز</span>
                    {!todayActive && (
                        <ChevronLeft className="size-4 text-[#163829]" aria-hidden />
                    )}
                </Link>

                {/* ۲. مسیر رشد */}
                <Link
                    href="/dashboard/goals"
                    onClick={() => setOpen(false)}
                    data-testid="nav-item-growth-path"
                    aria-current={goalsActive ? 'page' : undefined}
                    className={`catalog-portal-nav-item ${goalsActive ? 'is-active' : ''}`}
                >
                    <Route
                        className={`size-4 shrink-0 ${goalsActive ? 'text-[#F5CE85]' : 'text-[#0B261C]'}`}
                        strokeWidth={2}
                        aria-hidden
                    />
                    <span className="flex-1 truncate">مسیر رشد</span>
                    {!goalsActive && (
                        <ChevronLeft className="size-4 text-[#163829]" aria-hidden />
                    )}
                </Link>

                {/* ۳. کلاس‌ها و تکلیف‌ها (گروه‌بندی‌شده) */}
                <div className="flex flex-col">
                    <button
                        type="button"
                        aria-expanded={classesOpen}
                        data-testid="nav-group-classes"
                        onClick={() => setClassesOpen((prev) => !prev)}
                        className={`catalog-portal-nav-item w-full cursor-pointer text-right ${
                            isClassesRouteActive ? 'is-active' : ''
                        }`}
                    >
                        <BookOpen
                            className={`size-4 shrink-0 ${
                                isClassesRouteActive ? 'text-[#F5CE85]' : 'text-[#0B261C]'
                            }`}
                            strokeWidth={2}
                            aria-hidden
                        />
                        <span className="flex-1 truncate">کلاس‌ها و تکلیف‌ها</span>
                        <ChevronDown
                            className={`size-4 shrink-0 transition-transform duration-150 motion-reduce:transition-none ${
                                isClassesRouteActive ? 'text-[#FAF8F2]' : 'text-[#0B261C]'
                            } ${classesOpen ? 'rotate-180' : ''}`}
                            aria-hidden
                        />
                    </button>

                    {classesOpen && (
                        <div
                            data-testid="nav-group-classes-list"
                            className="mt-1.5 mr-3 flex flex-col gap-1.5 border-r-2 border-[#0B2F22]/25 pr-2.5"
                        >
                            {PANEL_CLASSES_GROUP_ITEMS.map((subItem) => {
                                const SubIcon = CLASSES_ICON_MAP[subItem.id] || BookOpen;
                                const active = isActive(subItem.href);
                                return (
                                    <Link
                                        key={subItem.id}
                                        href={subItem.href}
                                        onClick={() => setOpen(false)}
                                        data-testid={`nav-sub-${subItem.id}`}
                                        aria-current={active ? 'page' : undefined}
                                        className={`flex min-h-[42px] items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-extrabold transition-colors ${
                                            active
                                                ? 'border-[1.5px] border-[#C9652B] bg-[#0B2F22] font-black text-[#FAF8F2]'
                                                : 'border border-[#0B2F22]/26 bg-white text-[#0B261C] hover:border-[#C9652B]'
                                        }`}
                                    >
                                        <SubIcon
                                            className={`size-4 shrink-0 ${
                                                active ? 'text-[#F5CE85]' : 'text-[#0B261C]'
                                            }`}
                                            aria-hidden
                                        />
                                        <span className="truncate">{subItem.label}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* ۴. پیام‌ها و یادآوری‌ها */}
                <Link
                    href="/dashboard/reminders"
                    onClick={() => setOpen(false)}
                    data-testid="nav-item-reminders"
                    aria-current={remindersActive ? 'page' : undefined}
                    className={`catalog-portal-nav-item ${remindersActive ? 'is-active' : ''}`}
                >
                    <Bell
                        className={`size-4 shrink-0 ${
                            remindersActive ? 'text-[#F5CE85]' : 'text-[#0B261C]'
                        }`}
                        strokeWidth={2}
                        aria-hidden
                    />
                    <span className="flex-1 truncate">پیام‌ها و یادآوری‌ها</span>
                    {showNotificationBadge && (
                        <span className="flex min-w-5 h-5 items-center justify-center rounded-full border border-[#FAF8F2] bg-[#C9652B] px-1 text-[11px] font-black tabular-nums text-[#FAF8F2]">
                            {formatNumber(unread)}
                        </span>
                    )}
                    {!showNotificationBadge && !remindersActive && (
                        <ChevronLeft className="size-4 text-[#163829]" aria-hidden />
                    )}
                </Link>

                {/* ۵. پروفایل و پشتیبانی */}
                <Link
                    href="/profile"
                    onClick={() => setOpen(false)}
                    data-testid="nav-item-profile-support"
                    aria-current={profileActive ? 'page' : undefined}
                    className={`catalog-portal-nav-item ${profileActive ? 'is-active' : ''}`}
                >
                    <UserRound
                        className={`size-4 shrink-0 ${
                            profileActive ? 'text-[#F5CE85]' : 'text-[#0B261C]'
                        }`}
                        strokeWidth={2}
                        aria-hidden
                    />
                    <span className="flex-1 truncate">پروفایل و پشتیبانی</span>
                    {!profileActive && (
                        <ChevronLeft className="size-4 text-[#163829]" aria-hidden />
                    )}
                </Link>

                {/* گروه آکاردئونی «بیشتر» */}
                <div className="mt-2 border-t border-[#0B2F22]/25 pt-2.5">
                    <button
                        type="button"
                        aria-expanded={moreOpen}
                        data-testid="nav-accordion-more"
                        onClick={() => setMoreOpen((prev) => !prev)}
                        className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#0B2F22]/26 bg-white px-3.5 py-2 text-xs font-black text-[#0B261C] transition-colors hover:border-[#C9652B]"
                    >
                        <span>بیشتر</span>
                        <ChevronDown
                            className={`size-4 shrink-0 text-[#0B261C] transition-transform duration-150 motion-reduce:transition-none ${
                                moreOpen ? 'rotate-180' : ''
                            }`}
                            aria-hidden
                        />
                    </button>

                    {moreOpen && (
                        <div
                            data-testid="nav-accordion-more-list"
                            className="mt-1.5 mr-2 flex flex-col gap-1.5 border-r-2 border-[#0B2F22]/25 pr-2.5"
                        >
                            {PANEL_MORE_ACCORDION_ITEMS.filter(
                                (item) =>
                                    ![
                                        'discover_courses',
                                        'library',
                                        'wishlist',
                                        'orders',
                                        'referrals',
                                    ].includes(item.id)
                            ).map((moreItem) => {
                                const MoreIcon = MORE_ICON_MAP[moreItem.id] || Settings;
                                const active = isActive(moreItem.href);
                                return (
                                    <Link
                                        key={moreItem.id}
                                        href={moreItem.href}
                                        onClick={() => setOpen(false)}
                                        data-testid={`nav-more-${moreItem.id}`}
                                        aria-current={active ? 'page' : undefined}
                                        className={`flex min-h-[42px] items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-extrabold transition-colors ${
                                            active
                                                ? 'border-[1.5px] border-[#C9652B] bg-[#0B2F22] font-black text-[#FAF8F2]'
                                                : 'border border-[#0B2F22]/26 bg-white text-[#0B261C] hover:border-[#C9652B]'
                                        }`}
                                    >
                                        <MoreIcon
                                            className={`size-4 shrink-0 ${
                                                active ? 'text-[#F5CE85]' : 'text-[#0B261C]'
                                            }`}
                                            aria-hidden
                                        />
                                        <span className="truncate">{moreItem.label}</span>
                                    </Link>
                                );
                            })}
                            <Link
                                href="/curriculum-roadmap"
                                onClick={() => setOpen(false)}
                                data-testid="nav-more-corridor"
                                className="flex min-h-[42px] items-center gap-2.5 rounded-xl border border-[#0B2F22]/26 bg-white px-3 py-2 text-xs font-extrabold text-[#0B261C] transition-colors hover:border-[#C9652B]"
                            >
                                <Compass className="size-4 shrink-0 text-[#0B261C]" aria-hidden />
                                <span className="truncate">راهروی ۱۲ در</span>
                            </Link>
                            <Link
                                href="/mobile-app"
                                onClick={() => setOpen(false)}
                                data-testid="nav-more-mobile-app"
                                aria-current={isActive('/mobile-app') ? 'page' : undefined}
                                className={`flex min-h-[42px] items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-extrabold transition-colors ${
                                    isActive('/mobile-app')
                                        ? 'border-[1.5px] border-[#C9652B] bg-[#0B2F22] font-black text-[#FAF8F2]'
                                        : 'border border-[#0B2F22]/26 bg-white text-[#0B261C] hover:border-[#C9652B]'
                                }`}
                            >
                                <Smartphone
                                    className={`size-4 shrink-0 ${
                                        isActive('/mobile-app') ? 'text-[#F5CE85]' : 'text-[#0B261C]'
                                    }`}
                                    aria-hidden
                                />
                                <span className="truncate">اپلیکیشن موبایل</span>
                            </Link>
                        </div>
                    )}
                </div>
            </nav>
        );
    };

    const renderFooter = () => (
        <div className="flex flex-col gap-1.5 border-t border-[#0B2F22]/25 pt-3">
            <div className="mb-1 flex justify-center lg:hidden">
                <DemoRoleSwitcher compact />
            </div>
            <Link
                href="/"
                onClick={() => setOpen(false)}
                className="flex min-h-[42px] items-center gap-3 rounded-xl border border-[#0B2F22]/26 bg-white px-3 py-2 text-xs font-extrabold text-[#0B261C] transition-colors hover:border-[#C9652B]"
            >
                <Globe className="size-4 shrink-0 text-[#0F4730]" strokeWidth={1.9} aria-hidden />
                مشاهده سایت اصلی
            </Link>
            <button
                type="button"
                onClick={logout}
                className="flex min-h-[42px] cursor-pointer items-center gap-3 rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-extrabold text-[#6E1414] transition-colors hover:bg-rose-100"
            >
                <LogOut className="size-4 shrink-0" strokeWidth={1.9} aria-hidden />
                خروج از حساب
            </button>
        </div>
    );

    const firstName = user?.name?.split(' ')[0] ?? 'نوجوان همراه';

    return (
        <div
            className="mobile-app-shell user-dashboard-shell dashboard-panel-shell catalog-portal-shell min-h-screen overflow-x-clip bg-[#FAF8F2] text-[#0B261C] transition-colors"
            dir="rtl"
        >
            {/* Desktop Lightweight Contextual Sidebar */}
            <aside className="catalog-portal-sidebar fixed inset-y-0 right-0 z-40 hidden w-64 flex-col border-l border-[#0B2F22]/26 bg-[#F3F0E6] px-4 py-5 text-[#0B261C] lg:flex">
                <Link href="/" className="flex items-center gap-3 px-2 pb-4" aria-label="بازگشت به سایت">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#C9652B] bg-[#0B2F22] text-[#FAF8F2]">
                        <RoshdMonogramMark className="size-5.5" />
                    </span>
                    <span className="leading-tight">
                        <strong className="block text-sm font-black text-[#0B261C]">
                            عمارت رشد
                        </strong>
                        <small className="block text-xs font-extrabold text-[#163829]">
                            پنل همراه مسیر (حالت نمایشی)
                        </small>
                    </span>
                </Link>

                {renderProfileCard()}

                <div className="mt-4 flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-behavior-contain pb-2">
                    {renderSidebarNav()}
                </div>

                <div className="mt-auto pt-3">{renderFooter()}</div>
            </aside>

            {/* Mobile Slide-out Drawer */}
            {open && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div
                        className="absolute inset-0 bg-[#061C14]/55 backdrop-blur-[2px]"
                        onClick={() => setOpen(false)}
                        aria-hidden
                    />
                    <aside className="catalog-portal-sidebar user-drawer absolute inset-y-0 right-0 flex w-[19.5rem] max-w-[90vw] flex-col border-l border-[#0B2F22]/15 bg-[#F3F0E6] p-4 pb-[calc(6.2rem+env(safe-area-inset-bottom))] text-[#13221A] shadow-2xl">
                        <div className="mb-4 flex items-center justify-between px-1">
                            <div className="flex items-center gap-2.5">
                                <BrandLogo className="user-brand-mark" />
                                <span className="text-base font-black text-[#0B2F22]">
                                    مرکز رشد
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                aria-label="بستن منو"
                                className="flex size-11 cursor-pointer items-center justify-center rounded-xl border border-[#0B2F22]/15 bg-white text-[#0B2F22]"
                            >
                                <X className="size-4.5" />
                            </button>
                        </div>

                        {renderProfileCard()}

                        <div className="mt-4 flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-behavior-contain pb-2">
                            {renderSidebarNav()}
                        </div>

                        <div className="mt-auto pt-2">{renderFooter()}</div>
                    </aside>
                </div>
            )}

            {/* Main Area */}
            <div className="min-w-0 lg:mr-64">
                {demoSession?.isDemoMode && (
                    <div
                        data-testid="user-layout-demo-strip"
                        className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C89A54]/55 bg-[#0B2F22] px-4 py-1.5 text-[11px] font-bold text-[#FAF8F2] md:px-8"
                    >
                        <div className="flex min-w-0 items-center gap-2">
                            <span className="inline-flex shrink-0 items-center rounded-md border border-[#D4A857]/70 bg-[#C9652B]/30 px-2 py-0.5 text-[10px] font-black text-[#FFF2D6]">
                                {DEMO_MODE_BANNER_LABEL}
                            </span>
                            <span className="truncate text-[#DCE6DF]">
                                حساب واقعی فعال نیست؛ تمامی اطلاعات نمایش‌داده‌شده در این پنل داده‌ی نمونه هستند.
                            </span>
                        </div>
                        <Link
                            href="/login"
                            className="shrink-0 font-black text-[#F5CE85] underline-offset-4 hover:underline"
                        >
                            تغییر نقش (نمایشی)
                        </Link>
                    </div>
                )}
                {/* Quiet Header: Only Name, «کمکت کنم؟», Conditional Notification, Profile */}
                <header
                    data-testid="panel-clean-header"
                    className="catalog-portal-header sticky top-0 z-30 flex min-h-[4.25rem] items-center justify-between gap-3 border-b border-[var(--site-border)] bg-white px-4 py-2.5 dark:bg-[var(--site-surface)] md:px-8"
                >
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setOpen(true)}
                            className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#C89A54] bg-[var(--site-card)] text-[var(--site-text)] lg:hidden"
                            aria-label="باز کردن منو"
                        >
                            <Menu className="size-5" />
                        </button>
                        <h1 className="truncate text-sm font-black text-[var(--site-text)] md:text-base">
                            سلام، {firstName}
                        </h1>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                        <div className="hidden sm:flex">
                            <DemoRoleSwitcher compact />
                        </div>
                        <PanelQuickHelper role={effectiveRole} />

                        {showNotificationBadge && (
                            <Link
                                href="/dashboard/notifications"
                                data-testid="header-notifications-link"
                                aria-label={`اعلان‌های خوانده‌نشده (${formatNumber(unread)})`}
                                className="relative inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-[#C89A54]/70 bg-[var(--site-card)] text-[var(--site-text)] transition-colors hover:border-[#C89A54]"
                            >
                                <Bell className="size-4 text-[var(--site-primary-ink)]" aria-hidden />
                                <span className="absolute -left-1 -top-1 flex min-w-5 h-5 items-center justify-center rounded-full bg-[#C9652B] px-1 text-[10px] font-black tabular-nums text-[#FFF5D9]">
                                    {formatNumber(unread)}
                                </span>
                            </Link>
                        )}

                        <Link
                            href="/profile"
                            data-testid="header-profile-link"
                            className="inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-[#C89A54]/70 bg-[var(--site-card)] px-3 py-2 text-xs font-black text-[var(--site-text)] transition-colors hover:border-[#C89A54]"
                        >
                            <span className="flex size-6 items-center justify-center rounded-lg bg-[#0B2F22] text-[11px] font-black text-[#FFF5D9]">
                                {firstName.slice(0, 1)}
                            </span>
                            <span className="hidden sm:inline">پروفایل</span>
                        </Link>
                    </div>
                </header>

                <main className="dashboard-content p-4 pb-28 md:p-8 lg:pb-10">{children}</main>
            </div>

            {!open && (
                <MobileAppNav
                    ariaLabel="ناوبری پنل کاربر موبایل"
                    items={[
                        { label: 'امروز', href: '/dashboard', icon: LayoutDashboard },
                        { label: 'مسیر', href: '/dashboard/goals', icon: Route },
                        { label: 'پیام‌ها', href: '/dashboard/reminders', icon: Bell },
                    ]}
                />
            )}
        </div>
    );
}
