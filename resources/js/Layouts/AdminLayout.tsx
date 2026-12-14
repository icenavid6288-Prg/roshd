import { Link, router, usePage } from '@inertiajs/react';
import BrandLogo from '@/Components/BrandLogo';
import FlashToast from '@/Components/FlashToast';
import PanelQuickHelper from '@/Components/Panel/PanelQuickHelper';
import AdminCommandPalette from '@/Components/AdminCommandPalette';
import AdminNotificationsPopover from '@/Components/AdminNotificationsPopover';
import DemoRoleSwitcher from '@/Components/DemoRoleSwitcher';
import { DEMO_MODE_BANNER_LABEL } from '@/lib/mansionDemoAuth';
import MobileAppNav from '@/Components/MobileAppNav';
import {
    BookOpen,
    CalendarDays,
    ChevronDown,
    FolderTree,
    GraduationCap,
    HeartHandshake,
    LayoutDashboard,
    ListChecks,
    LogOut,
    Menu as MenuIcon,
    NotebookPen,
    PanelLeftClose,
    PanelLeftOpen,
    PanelTop,
    Search,
    Settings,
    ShieldCheck,
    SlidersHorizontal,
    Target,
    Users,
    UsersRound,
    X,
} from 'lucide-react';
import { useEffect, useMemo, useState, type ComponentType, type ReactNode } from 'react';
import { clearIntroSessionRoleStorage } from '@/lib/authSecurity';

interface AdminLayoutProps {
    children: ReactNode;
    title?: string;
}

type NavItem = {
    title: string;
    href: string;
    icon: ComponentType<{ className?: string }>;
    permission?: string;
    exact?: boolean;
    badge?: string;
};

type NavGroup = {
    id: string;
    section: string;
    items: NavItem[];
};

const nav: NavGroup[] = [
    {
        id: 'overview',
        section: 'نمای کلی و راهبری',
        items: [
            { title: 'نمای کلی عمارت', href: '/admin', icon: LayoutDashboard, exact: true },
            { title: 'دفتر عملیات عمارت (CRM)', href: '/crm', icon: UsersRound, permission: 'view leads' },
            { title: 'درخواست‌های جلسهٔ ارزیابی', href: '/admin/leads', icon: Users, permission: 'view leads' },
        ],
    },
    {
        id: 'academy',
        section: 'دوره و محتوا',
        items: [
            { title: 'دورهٔ «طراحی آینده نوجوان»', href: '/admin/courses', icon: GraduationCap, permission: 'view courses' },
            { title: 'ویرایشگر ۱۲ مرحله (استودیو مدرس)', href: '/panel/instructor', icon: BookOpen, permission: 'view lessons' },
            { title: 'تکالیف و خروجی‌های مسیر', href: '/admin/assignments', icon: NotebookPen, permission: 'view lessons' },
            { title: 'ساختار ۱۲ مرحله در راهرو', href: '/curriculum-roadmap', icon: FolderTree },
        ],
    },
    {
        id: 'sessions',
        section: 'جلسه، ظرفیت و همراهی',
        items: [
            { title: 'تقویم جلسات و رویدادها', href: '/dashboard/calendar', icon: CalendarDays },
            { title: 'کوچینگ و ظرفیت گفت‌وگوها', href: '/admin/coaching', icon: HeartHandshake, permission: 'view coaching' },
            { title: 'رصدخانه کوچ و مدرس', href: '/panel/coach', icon: Target, permission: 'view coaching' },
        ],
    },
    {
        id: 'users',
        section: 'کاربران و نقش‌ها',
        items: [
            { title: 'مدیریت کاربران و نقش‌ها', href: '/admin/users', icon: Users, permission: 'view users' },
            { title: 'دسترسی نقش‌های چهارگانه (RBAC)', href: '/admin/access', icon: ShieldCheck, permission: 'view roles' },
            { title: 'لاگ فعالیت و تغییرات', href: '/admin/audit-logs', icon: ListChecks, permission: 'view reports' },
        ],
    },
    {
        id: 'settings',
        section: 'تنظیمات و شفافیت',
        items: [
            { title: 'مشخصات اجرایی و تماس', href: '/admin/executive-specs', icon: SlidersHorizontal, permission: 'view settings' },
            { title: 'تنظیمات عمومی (حالت نمایشی)', href: '/admin/settings', icon: Settings, permission: 'view settings', exact: true },
        ],
    },
];

export default function AdminLayout({ children, title }: AdminLayoutProps) {
    const { auth } = usePage().props as { auth: { user: { name: string; roles: string[]; permissions?: string[] } | null } };
    const currentUrl = usePage().url;
    const [open, setOpen] = useState(false);
    const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
    const [isMiniSidebar, setIsMiniSidebar] = useState(false);
    const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

    const permissions = auth.user?.permissions ?? [];
    const pageTitle = title ?? 'پنل مدیریت';
    const isSuper = auth.user?.roles?.includes('super-admin') ?? false;

    useEffect(() => {
        try {
            const savedMini = localStorage.getItem('markaz-admin-mini-sidebar');
            if (savedMini === 'true') setIsMiniSidebar(true);

            const savedCollapsed = localStorage.getItem('markaz-admin-collapsed-groups');
            if (savedCollapsed) setCollapsedGroups(JSON.parse(savedCollapsed));
        } catch {
            // Ignore storage errors
        }
    }, []);

    const toggleGroupCollapse = (groupId: string) => {
        setCollapsedGroups((prev) => {
            const next = { ...prev, [groupId]: !prev[groupId] };
            try {
                localStorage.setItem('markaz-admin-collapsed-groups', JSON.stringify(next));
            } catch {
                // Ignore storage errors
            }
            return next;
        });
    };

    const toggleMiniSidebar = () => {
        setIsMiniSidebar((prev) => {
            const next = !prev;
            try {
                localStorage.setItem('markaz-admin-mini-sidebar', String(next));
            } catch {
                // Ignore storage errors
            }
            return next;
        });
    };

    const visibleNav = useMemo(() => nav.map((group) => ({
        ...group,
        items: group.items.filter((item) => !item.permission || isSuper || permissions.includes('manage all') || permissions.includes(item.permission)),
    })).filter((group) => group.items.length > 0), [isSuper, permissions]);

    const logout = () => {
        clearIntroSessionRoleStorage();
        router.post('/logout');
    };

    const renderNav = (mobile = false) => visibleNav.map((group) => {
        const isCollapsed = !mobile && !isMiniSidebar && !!collapsedGroups[group.id];
        return (
            <div key={group.id} className="mb-3.5">
                {!isMiniSidebar ? (
                    <button
                        type="button"
                        onClick={() => !mobile && toggleGroupCollapse(group.id)}
                        className="flex min-h-[38px] w-full items-center justify-between px-3 py-1.5 text-xs font-black tracking-wider text-[#0B261C] transition-colors hover:text-[#0F4730]"
                    >
                        <span className="flex items-center gap-2">
                            <span className="size-2 rounded-full bg-[#C9652B]" />
                            <span>{group.section}</span>
                        </span>
                        {!mobile && (
                            <ChevronDown
                                className={`size-4 text-[#0B261C] transition-transform duration-200 ${
                                    isCollapsed ? '-rotate-90' : ''
                                }`}
                            />
                        )}
                    </button>
                ) : (
                    <div className="my-2 border-t border-[#0B2F22]/25" />
                )}

                {(!isCollapsed || isMiniSidebar) && (
                    <div className="mt-1 flex flex-col gap-1.5">
                        {group.items.map((item) => {
                            const active = item.exact
                                ? currentUrl === item.href
                                : item.href.includes('?')
                                    ? currentUrl.startsWith(item.href.split('?')[0])
                                    : (item.href === '/admin' ? currentUrl === '/admin' : currentUrl.startsWith(item.href));
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    title={isMiniSidebar ? item.title : undefined}
                                    aria-current={active ? 'page' : undefined}
                                    onClick={mobile ? () => setOpen(false) : undefined}
                                    className={`catalog-portal-nav-item ${
                                        isMiniSidebar ? 'justify-center px-2' : 'justify-between'
                                    } ${active ? 'is-active' : ''}`}
                                >
                                    <span className={`flex items-center ${isMiniSidebar ? 'justify-center' : 'gap-2.5'}`}>
                                        <item.icon
                                            className={`size-4 shrink-0 transition-colors ${
                                                active ? 'text-[#F5CE85]' : 'text-[#0B261C]'
                                            }`}
                                            aria-hidden
                                        />
                                        {!isMiniSidebar && <span>{item.title}</span>}
                                    </span>
                                    {!isMiniSidebar && active && (
                                        <span className="size-2 rounded-full bg-[#F5CE85]" />
                                    )}
                                    {isMiniSidebar && active && (
                                        <span className="absolute right-1 top-2.5 size-1.5 rounded-full bg-[#F5CE85]" />
                                    )}
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        );
    });

    const sidebarWidthClass = isMiniSidebar ? 'w-20' : 'w-68';
    const mainMarginClass = isMiniSidebar ? 'lg:mr-20' : 'lg:mr-68';

    return (
        <div
            className="admin-panel-shell catalog-portal-shell flex min-h-screen max-w-full overflow-x-hidden bg-[#FAF8F2] text-[#0B261C]"
            dir="rtl"
        >
            {/* Desktop Lightweight Contextual Sidebar */}
            <aside
                className={`catalog-portal-sidebar fixed inset-y-0 right-0 z-40 hidden ${sidebarWidthClass} flex-col border-l border-[#0B2F22]/26 bg-[#F3F0E6] text-[#0B261C] transition-all duration-300 ease-in-out lg:flex`}
            >
                <div className={`flex h-20 items-center ${isMiniSidebar ? 'justify-center px-2' : 'justify-between px-4'} border-b border-[#0B2F22]/25`}>
                    <div className="flex min-w-0 items-center gap-2.5">
                        <BrandLogo className="admin-brand-mark" />
                        {!isMiniSidebar && (
                            <div className="truncate leading-tight">
                                <div className="truncate text-sm font-black text-[#0B261C]">عمارت رشد</div>
                                <div className="text-[11px] font-extrabold text-[#163829]">تالار مدیریت · {DEMO_MODE_BANNER_LABEL}</div>
                            </div>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={toggleMiniSidebar}
                        className="inline-flex size-10 items-center justify-center rounded-xl border border-[#0B2F22]/30 bg-white text-[#0B261C] transition-colors hover:border-[#C9652B]"
                        title={isMiniSidebar ? 'گسترش منو' : 'فشرده‌سازی منو'}
                    >
                        {isMiniSidebar ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
                    </button>
                </div>

                <nav className="flex-1 overflow-y-auto px-3 py-4">{renderNav()}</nav>

                <div className="space-y-2 border-t border-[#0B2F22]/10 p-3">
                    {!isMiniSidebar && (
                        <div className="rounded-xl border border-[#0B2F22]/15 bg-white/80 px-2.5 py-2 text-[10px] font-bold leading-5 text-[#163829]">
                            فروشگاه، رویدادها، مجله و شبکه‌های اجتماعی تا آماده شدن داده‌های واقعی بسته هستند.
                        </div>
                    )}
                    <button
                        type="button"
                        onClick={logout}
                        className={`flex min-h-[42px] w-full items-center ${
                            isMiniSidebar ? 'justify-center p-2.5' : 'gap-3 px-3 py-2'
                        } rounded-xl border border-rose-300 bg-rose-50 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-600 hover:text-white`}
                        title="خروج از حساب"
                    >
                        <LogOut className="size-4 shrink-0" aria-hidden />
                        {!isMiniSidebar && <span>خروج از حساب</span>}
                    </button>
                </div>
            </aside>

            {/* Mobile Drawer */}
            {open && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div className="absolute inset-0 bg-[#061C14]/55 backdrop-blur-[2px]" onClick={() => setOpen(false)} aria-hidden />
                    <aside className="catalog-portal-sidebar absolute inset-y-0 right-0 flex w-80 max-w-[90vw] flex-col border-l border-[#0B2F22]/15 bg-[#F3F0E6] text-[#13221A] shadow-2xl">
                        <div className="flex h-20 items-center justify-between border-b border-[#0B2F22]/10 px-5">
                            <span className="text-sm font-black text-[#0B2F22]">تالار راهبری عمارت</span>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                aria-label="بستن"
                                className="inline-flex size-11 items-center justify-center rounded-xl border border-[#0B2F22]/15 bg-white text-[#0B2F22]"
                            >
                                <X className="size-5" />
                            </button>
                        </div>
                        <nav className="flex-1 overflow-y-auto px-3 py-4">{renderNav(true)}</nav>
                    </aside>
                </div>
            )}

            {/* Main Content Area */}
            <div className={`flex min-w-0 flex-1 flex-col ${mainMarginClass} transition-all duration-300 ease-in-out`}>
                <div
                    data-testid="admin-layout-demo-strip"
                    className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C89A54]/55 bg-[#0B2F22] px-4 py-1.5 text-[11px] font-bold text-[#FAF8F2] md:px-6"
                >
                    <div className="flex min-w-0 items-center gap-2">
                        <span className="inline-flex shrink-0 items-center rounded-md border border-[#D4A857]/70 bg-[#C9652B]/30 px-2 py-0.5 text-[10px] font-black text-[#FFF2D6]">
                            {DEMO_MODE_BANNER_LABEL}
                        </span>
                        <span className="truncate text-[#DCE6DF]">
                            پنل مدیریت بدون حساب کاربری واقعی اجرا می‌شود؛ تمام آمار، عددها و صف‌ها داده‌ی نمونه هستند.
                        </span>
                    </div>
                    <Link
                        href="/login"
                        className="shrink-0 font-black text-[#F5CE85] underline-offset-4 hover:underline"
                    >
                        تغییر نقش (نمایشی)
                    </Link>
                </div>
                <header className="catalog-portal-header sticky top-0 z-30 flex min-h-20 flex-wrap items-center justify-between gap-3 border-b border-[#C89A54] bg-[var(--site-surface)] px-4 py-2.5 md:px-6">
                    {/* Left: Mobile hamburger & Page title */}
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-[#C89A54] bg-[var(--site-card)] text-[var(--site-text)] lg:hidden"
                            onClick={() => setOpen(true)}
                            aria-label="باز کردن منو"
                        >
                            <MenuIcon className="size-5" />
                        </button>
                        <div className="min-w-0">
                            <div className="truncate text-[10px] font-black text-[var(--site-primary-ink)]">
                                عمارت رشد · پنل مدیریت ({DEMO_MODE_BANNER_LABEL})
                            </div>
                            <h1 className="truncate text-base font-black text-[var(--site-text)]">{pageTitle}</h1>
                        </div>
                    </div>

                    {/* Middle: Global Search (Command Palette Trigger) */}
                    <button
                        type="button"
                        onClick={() => setCommandPaletteOpen(true)}
                        className="hidden min-h-[44px] items-center gap-3 rounded-xl border border-[#C89A54] bg-[var(--site-card)] px-3.5 py-1.5 text-xs font-bold text-[var(--site-text-muted)] transition-colors hover:border-[#15543A] hover:text-[var(--site-text)] sm:flex"
                    >
                        <Search className="size-3.5 text-[var(--site-primary-ink)]" />
                        <span>جستجوی سریع در پنل…</span>
                        <kbd className="flex items-center gap-0.5 rounded-md border border-[#C89A54]/60 bg-[var(--site-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--site-text-muted)]">
                            <span>⌘</span>
                            <span>K</span>
                        </kbd>
                    </button>

                    {/* Right: Actions, Notifications, Theme, User */}
                    <div className="flex max-w-full flex-wrap items-center justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setCommandPaletteOpen(true)}
                            className="flex size-11 items-center justify-center rounded-xl border border-[#C89A54] bg-[var(--site-card)] text-[var(--site-text)] transition-colors sm:hidden"
                            aria-label="جستجو"
                        >
                            <Search className="size-4.5" />
                        </button>

                        <PanelQuickHelper role="admin" />
                        <DemoRoleSwitcher compact />
                        <AdminNotificationsPopover />

                        <Link
                            href="/"
                            className="hidden min-h-[44px] items-center rounded-xl border border-[#C89A54] bg-[var(--site-card)] px-3 text-xs font-bold text-[var(--site-primary-ink)] transition-colors hover:border-[#15543A] md:inline-flex"
                        >
                            مشاهده سایت
                        </Link>

                        <div className="flex min-h-[44px] min-w-0 items-center gap-2.5 rounded-xl border border-[#C89A54] bg-[var(--site-card)] px-2.5 py-1.5 sm:px-3">
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#C89A54] bg-[#15543A] text-xs font-black text-[#FFF5D9]">
                                {auth.user?.name?.slice(0, 1) ?? '؟'}
                            </span>
                            <div className="hidden max-w-32 truncate leading-tight md:block">
                                <div className="truncate text-xs font-black text-[var(--site-text)]">{auth.user?.name}</div>
                                <div className="truncate text-[10px] text-[var(--site-text-muted)]">{auth.user?.roles?.join('، ')}</div>
                            </div>
                        </div>
                    </div>
                </header>

                <main className="flex-1 p-4 pb-28 md:p-6 lg:pb-10">
                    {children}
                </main>
            </div>

            <AdminCommandPalette
                isOpen={commandPaletteOpen}
                onClose={() => setCommandPaletteOpen(false)}
            />

            {!open && (
                <MobileAppNav
                    ariaLabel="ناوبری موبایل پنل مدیریت"
                    items={[
                        { label: 'پیشخوان', href: '/admin', icon: LayoutDashboard },
                        { label: 'درخواست‌ها', href: '/admin/leads', icon: Target },
                        { label: 'CRM', href: '/crm', icon: Users },
                        { label: 'دوره', href: '/admin/courses', icon: GraduationCap },
                        { label: 'سایت', href: '/', icon: PanelTop },
                    ]}
                />
            )}
            <FlashToast />
        </div>
    );
}

