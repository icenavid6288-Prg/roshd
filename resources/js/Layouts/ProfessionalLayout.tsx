import { Link, router, usePage } from '@inertiajs/react';
import {
    Bell,
    CalendarDays,
    ChevronDown,
    ChevronLeft,
    FileText,
    Globe,
    LayoutDashboard,
    LifeBuoy,
    LogOut,
    Menu,
    Settings,
    UserRound,
    Users,
    X,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import DemoRoleSwitcher from '@/Components/DemoRoleSwitcher';
import MobileAppNav from '@/Components/MobileAppNav';
import PanelQuickHelper from '@/Components/Panel/PanelQuickHelper';
import { clearIntroSessionRoleStorage } from '@/lib/authSecurity';
import { formatNumber } from '@/lib/format';
import { shouldShowHeaderNotification } from '@/lib/panelExperienceLogic';
import type { PageProps } from '@/types';

export default function ProfessionalLayout({
    role,
    children,
}: {
    role: 'instructor' | 'coach' | 'parent';
    children: ReactNode;
}) {
    const { auth, parentNavChildren = [], selected_child_id } = usePage<PageProps>().props;
    const currentUrl = usePage<PageProps>().url.split('?')[0];
    const [open, setOpen] = useState(false);
    const [moreOpen, setMoreOpen] = useState(false);

    const isInstructor = role === 'instructor';
    const isParent = role === 'parent';
    const unread = auth.user?.unread_notifications ?? 0;
    const showNotificationBadge = shouldShowHeaderNotification(unread);
    const firstName = auth.user?.name?.split(' ')[0] || (isParent ? 'والد گرامی' : 'همراه');

    const title = isInstructor ? 'استودیو مدرس' : isParent ? 'فضای والدین' : 'اتاق کوچینگ';
    const subtitle = isInstructor
        ? 'مدیریت آموزش و یادگیرندگان'
        : isParent
          ? 'همراهی آرام مسیر رشد فرزند'
          : 'مدیریت جلسات و مسیرهای رشد';

    const primaryChildId = selected_child_id || parentNavChildren[0]?.id;
    const parentReportHref = primaryChildId
        ? `/panel/parent/children/${primaryChildId}`
        : '/panel/parent#children';

    const nav = isInstructor
        ? [
              { label: 'امروز', href: '/panel/instructor', icon: LayoutDashboard },
              { label: 'برنامهٔ ۱۲ مرحله‌ای', href: '/admin/courses', icon: FileText },
              { label: 'یادگیرندگان', href: '/panel/instructor#learners', icon: Users },
              { label: 'تصحیح تکلیف', href: '/panel/instructor#submissions', icon: CalendarDays },
          ]
        : isParent
          ? [
                { label: 'امروز', href: '/panel/parent', icon: LayoutDashboard },
                { label: 'وضعیت و گزارش فرزند', href: parentReportHref, icon: Users },
                { label: 'تقویم یکپارچه', href: '/dashboard/calendar', icon: CalendarDays },
                { label: 'پیام‌ها و یادآوری‌ها', href: '/dashboard/reminders', icon: Bell },
                { label: 'پروفایل و پشتیبانی', href: '/profile', icon: UserRound },
            ]
          : [
                { label: 'امروز', href: '/panel/coach', icon: LayoutDashboard },
                { label: 'پروفایل مخاطبان (CRM)', href: '/crm', icon: Users },
                { label: 'تقویم یکپارچه', href: '/dashboard/calendar', icon: CalendarDays },
                { label: 'جلسات', href: '/panel/coach#sessions', icon: CalendarDays },
                { label: 'هدف‌ها', href: '/panel/coach#goals', icon: FileText },
            ];

    const logout = () => {
        clearIntroSessionRoleStorage();
        router.post('/logout');
    };

    const parentSelector = isParent && parentNavChildren.length > 1 && (
        <div className="mb-3 rounded-2xl border border-[#0B2F22]/30 bg-white p-3">
            <div className="mb-2 text-xs font-black text-[#0F4730]">فرزند انتخاب‌شده</div>
            <select
                aria-label="انتخاب فرزند"
                className="min-h-[42px] w-full rounded-xl border border-[#0B2F22]/32 bg-white px-3 py-2 text-xs font-bold text-[#0B261C]"
                value={selected_child_id ? String(selected_child_id) : ''}
                onChange={(event) => {
                    if (event.target.value) {
                        router.post(
                            `/panel/parent/children/${event.target.value}/select`,
                            {},
                            { preserveScroll: true }
                        );
                    }
                }}
            >
                {parentNavChildren.map((child) => (
                    <option key={child.id} value={String(child.id)}>
                        {child.name}
                    </option>
                ))}
            </select>
        </div>
    );

    const renderNavLinks = () => (
        <nav aria-label={`منوی ${title}`} className="flex flex-col gap-2">
            {nav.map((item) => {
                const cleanHref = item.href.split('#')[0];
                const isActiveItem =
                    !item.href.includes('#') &&
                    (currentUrl === cleanHref ||
                        (cleanHref.startsWith('/panel/parent/children/') &&
                            currentUrl.startsWith('/panel/parent/children/')));
                return (
                    <Link
                        key={item.label}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        aria-current={isActiveItem ? 'page' : undefined}
                        className={`catalog-portal-nav-item ${isActiveItem ? 'is-active' : ''}`}
                    >
                        <item.icon
                            className={`size-4.5 shrink-0 ${
                                isActiveItem ? 'text-[#F5CE85]' : 'text-[#0B261C]'
                            }`}
                            aria-hidden
                        />
                        <span className="flex-1 truncate">{item.label}</span>
                        {!isActiveItem && (
                            <ChevronLeft className="mr-auto size-4 text-[#163829]" aria-hidden />
                        )}
                    </Link>
                );
            })}

            {isParent && (
                <div className="mt-2 border-t border-[#0B2F22]/25 pt-2.5">
                    <button
                        type="button"
                        aria-expanded={moreOpen}
                        onClick={() => setMoreOpen((v) => !v)}
                        className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#0B2F22]/26 bg-white px-3.5 py-2 text-xs font-black text-[#0B261C] transition-colors hover:border-[#C9652B]"
                    >
                        <span>بیشتر</span>
                        <ChevronDown
                            className={`size-4 shrink-0 text-[#0B261C] transition-transform motion-reduce:transition-none ${
                                moreOpen ? 'rotate-180' : ''
                            }`}
                            aria-hidden
                        />
                    </button>

                    {moreOpen && (
                        <div className="mt-1.5 mr-2 flex flex-col gap-1.5 border-r-2 border-[#0B2F22]/25 pr-2.5">
                            <Link
                                href="/curriculum-roadmap"
                                onClick={() => setOpen(false)}
                                className="flex min-h-[42px] items-center gap-2.5 rounded-xl border border-[#0B2F22]/26 bg-white px-3 py-2 text-xs font-extrabold text-[#0B261C] hover:border-[#C9652B]"
                            >
                                <FileText className="size-4 text-[#0F4730]" aria-hidden />
                                <span>راهروی ۱۲ در دوره</span>
                            </Link>
                            <Link
                                href="/discover"
                                onClick={() => setOpen(false)}
                                className="flex min-h-[42px] items-center gap-2.5 rounded-xl border border-[#0B2F22]/26 bg-white px-3 py-2 text-xs font-extrabold text-[#0B261C] hover:border-[#C9652B]"
                            >
                                <LifeBuoy className="size-4 text-[#0F4730]" aria-hidden />
                                <span>نقطهٔ شروع و پروندهٔ آینده</span>
                            </Link>
                            <Link
                                href="/profile#settings"
                                onClick={() => setOpen(false)}
                                className="flex min-h-[42px] items-center gap-2.5 rounded-xl border border-[#0B2F22]/26 bg-white px-3 py-2 text-xs font-extrabold text-[#0B261C] hover:border-[#C9652B]"
                            >
                                <Settings className="size-4 text-[#0F4730]" aria-hidden />
                                <span>تنظیمات و حریم خصوصی</span>
                            </Link>
                        </div>
                    )}
                </div>
            )}
        </nav>
    );

    const renderSidebarFooter = () => (
        <div className="mt-auto border-t border-[#0B2F22]/25 pt-4">
            <div className="mb-2.5 flex justify-center lg:hidden">
                <DemoRoleSwitcher compact />
            </div>
            {parentSelector}
            <Link
                href="/"
                onClick={() => setOpen(false)}
                className="flex min-h-[42px] items-center gap-3 rounded-xl border border-[#0B2F22]/26 bg-white px-3.5 py-2 text-xs font-extrabold text-[#0B261C] transition hover:border-[#C9652B]"
            >
                <Globe className="size-4 text-[#0F4730]" aria-hidden /> مشاهده سایت اصلی
            </Link>
            <button
                type="button"
                onClick={logout}
                className="mt-1.5 flex min-h-[42px] w-full cursor-pointer items-center gap-3 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-extrabold text-[#6E1414] transition hover:bg-rose-100"
            >
                <LogOut className="size-4" aria-hidden /> خروج از حساب
            </button>
        </div>
    );

    return (
        <div
            className="mobile-app-shell professional-shell professional-panel-shell catalog-portal-shell min-h-screen overflow-x-clip bg-[#FAF8F2] text-[#0B261C]"
            dir="rtl"
        >
            <aside className="catalog-portal-sidebar fixed inset-y-0 right-0 z-40 hidden w-64 flex-col border-l border-[#0B2F22]/26 bg-[#F3F0E6] p-4 text-[#0B261C] lg:flex">
                <Link href="/" className="mb-5 flex items-center gap-3 px-1">
                    <span className="flex size-10 items-center justify-center rounded-xl border border-[#C9652B] bg-[#0B2F22] text-base font-black text-[#FAF8F2]">
                        {isInstructor ? 'م' : isParent ? 'و' : 'ک'}
                    </span>
                    <span>
                        <strong className="block text-sm font-black text-[#0B261C]">{title}</strong>
                        <small className="text-xs font-extrabold text-[#163829]">{subtitle}</small>
                    </span>
                </Link>

                <div className="ds-account-card mb-4 flex items-center gap-3 rounded-2xl border border-[#0B2F22]/32 bg-white p-3.5">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#C9652B] bg-[#0B2F22] text-sm font-black text-[#FAF8F2]">
                        {auth.user?.name?.slice(0, 1) ?? '؟'}
                    </span>
                    <div className="min-w-0">
                        <strong className="ds-account-card-title block truncate text-sm font-black text-[#0B261C]">
                            {auth.user?.name}
                        </strong>
                        <span className="ds-account-card-meta text-xs font-extrabold text-[#163829]">
                            {isInstructor ? 'مدرس' : isParent ? 'والد همراه' : 'کوچ همراه'}
                        </span>
                    </div>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto pb-2">{renderNavLinks()}</div>

                {renderSidebarFooter()}
            </aside>

            {open && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div
                        className="absolute inset-0 bg-[#061C14]/55 backdrop-blur-[2px]"
                        onClick={() => setOpen(false)}
                    />
                    <aside className="catalog-portal-sidebar absolute inset-y-0 right-0 flex w-80 max-w-[88vw] flex-col border-l border-[#0B2F22]/15 bg-[#F3F0E6] p-5 pb-[calc(6.2rem+env(safe-area-inset-bottom))] text-[#13221A] shadow-2xl">
                        <div className="mb-5 flex items-center justify-between">
                            <strong className="text-sm font-black text-[#0B2F22]">{title}</strong>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                aria-label="بستن منو"
                                className="inline-flex size-11 cursor-pointer items-center justify-center rounded-xl border border-[#0B2F22]/15 bg-white text-[#0B2F22]"
                            >
                                <X className="size-5" />
                            </button>
                        </div>
                        <div className="min-h-0 flex-1 overflow-y-auto pb-2">{renderNavLinks()}</div>
                        {renderSidebarFooter()}
                    </aside>
                </div>
            )}

            <div className="min-w-0 lg:mr-64">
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
                        <PanelQuickHelper role={role} />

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

                <main className="p-4 pb-28 md:p-8 lg:pb-10">{children}</main>
            </div>

            {!open && (
                <MobileAppNav
                    ariaLabel={`ناوبری موبایل ${title}`}
                    items={
                        isParent
                            ? [
                                  { label: 'امروز', href: '/panel/parent', icon: LayoutDashboard },
                                  { label: 'مسیر', href: parentReportHref, icon: Users },
                                  { label: 'پیام‌ها', href: '/dashboard/reminders', icon: Bell },
                              ]
                            : [
                                  {
                                      label: 'امروز',
                                      href: isInstructor ? '/panel/instructor' : '/panel/coach',
                                      icon: LayoutDashboard,
                                  },
                                  {
                                      label: isInstructor ? 'یادگیرندگان' : 'جلسات',
                                      href: isInstructor ? '#learners' : '#sessions',
                                      icon: isInstructor ? Users : CalendarDays,
                                  },
                                  {
                                      label: isInstructor ? 'گزارش' : 'هدف‌ها',
                                      href: isInstructor ? '#analytics' : '#goals',
                                      icon: isInstructor ? CalendarDays : FileText,
                                  },
                                  { label: 'پروفایل', href: '/profile', icon: Settings },
                              ]
                    }
                />
            )}
        </div>
    );
}
