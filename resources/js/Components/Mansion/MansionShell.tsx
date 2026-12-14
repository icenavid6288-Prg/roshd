import { Link, router, usePage } from '@inertiajs/react';
import {
    CalendarDays,
    Compass,
    Eye,
    FolderOpen,
    Globe,
    Home,
    LogIn,
    Map,
    Users,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import MansionArchiveDrawer from './MansionArchiveDrawer';
import MansionLobbyView from './MansionLobbyView';
import MansionTransitionOverlay from './MansionTransitionOverlay';
import DemoRoleSwitcher from '@/Components/DemoRoleSwitcher';
import {
    DEMO_MODE_BANNER_LABEL,
    DEMO_MODE_LABEL,
    getMansionDemoRoleMeta,
} from '@/lib/mansionDemoAuth';
import {
    buildMansionLobbyModel,
    consumeMansionLobbyPending,
    getMansionRoomTheme,
    getMansionTransitionConfig,
    type MansionPortalCard,
    type MansionRoomAtmosphere,
    type MansionRoomId,
} from '@/lib/mansionLogic';
import {
    canAccessInternalCrm,
    readSessionIntroRole,
    resolveEffectivePanelRole,
    type MinimalGrowthMapStageInput,
} from '@/lib/panelExperienceLogic';
import { WORLD_MAP_BACKDROP_ASSET } from '@/lib/parentStoryPlayerLogic';
import { applySiteThemeToDocument } from '@/lib/siteThemeEngine';
import type { PageProps } from '@/types';

interface MansionShellProps {
    roomId: Exclude<MansionRoomId, 'lobby'>;
    children: ReactNode;
    currentStageNumber?: number;
    stages?: MinimalGrowthMapStageInput[];
    pendingFeedbackCount?: number;
    testId?: string;
}

export default function MansionShell({
    roomId,
    children,
    currentStageNumber,
    stages,
    pendingFeedbackCount,
    testId = 'mansion-room-shell',
}: MansionShellProps) {
    const { auth, demoSession } = usePage<PageProps>().props;
    const mediaReducedMotion =
        typeof window !== 'undefined' &&
        Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
    const transitionConfig = getMansionTransitionConfig(mediaReducedMotion);

    useEffect(() => {
        applySiteThemeToDocument();
    }, [roomId]);

    const effectiveRole = resolveEffectivePanelRole({
        activeDemoRole: demoSession?.activeRole,
        primaryRole: (auth?.user as any)?.primaryRole,
        userRoles: auth?.user?.roles,
        sessionRole: demoSession?.activeRole ? null : readSessionIntroRole(),
    });

    const roleMeta = getMansionDemoRoleMeta(effectiveRole);

    const canSeeCrm = canAccessInternalCrm({
        activeDemoRole: demoSession?.activeRole,
        primaryRole: (auth?.user as any)?.primaryRole,
        userRoles: auth?.user?.roles,
    });

    const [showLobby, setShowLobby] = useState<boolean>(() => {
        if (typeof window === 'undefined') return false;
        return consumeMansionLobbyPending(window.location.search);
    });
    const [archiveOpen, setArchiveOpen] = useState(false);
    const [transitionState, setTransitionState] = useState<{
        active: boolean;
        targetRoom: MansionRoomAtmosphere | null;
    }>({ active: false, targetRoom: null });

    const navTimerRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (navTimerRef.current) window.clearTimeout(navTimerRef.current);
        };
    }, []);

    const activeTheme = getMansionRoomTheme(showLobby ? 'lobby' : roomId);
    const isDarkThreshold = activeTheme.isThresholdDark;

    const lobbyModel = buildMansionLobbyModel({
        role: effectiveRole,
        userName: roleMeta.displayName,
        currentStageNumber,
        stages,
        pendingFeedbackCount,
    });

    const navigateWithTransition = useCallback(
        (href: string, targetId?: MansionRoomId) => {
            const resolvedTarget = targetId
                ? getMansionRoomTheme(targetId)
                : getMansionRoomTheme(roomId);

            setTransitionState({ active: true, targetRoom: resolvedTarget });

            const delay = transitionConfig.mode === 'reduced_fade' ? 120 : 380;
            if (navTimerRef.current) window.clearTimeout(navTimerRef.current);
            navTimerRef.current = window.setTimeout(() => {
                const cleanCurrent =
                    typeof window !== 'undefined' ? window.location.pathname : '';
                if (cleanCurrent === href.split('#')[0]) {
                    setShowLobby(false);
                    setTransitionState({ active: false, targetRoom: null });
                    return;
                }
                router.visit(href, {
                    onFinish: () => {
                        setTransitionState({ active: false, targetRoom: null });
                    },
                });
            }, delay);
        },
        [roomId, transitionConfig.mode]
    );

    const handleEnterPortalFromLobby = (portal: MansionPortalCard) => {
        const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';
        if (portal.href === currentPath) {
            setTransitionState({ active: true, targetRoom: getMansionRoomTheme(portal.id) });
            const delay = transitionConfig.mode === 'reduced_fade' ? 130 : 420;
            if (navTimerRef.current) window.clearTimeout(navTimerRef.current);
            navTimerRef.current = window.setTimeout(() => {
                setShowLobby(false);
                setTransitionState({ active: false, targetRoom: null });
            }, delay);
            return;
        }
        navigateWithTransition(portal.href, portal.id);
    };

    const primaryRoomHref =
        effectiveRole === 'parent'
            ? '/panel/parent'
            : effectiveRole === 'coach' || effectiveRole === 'instructor'
              ? '/panel/coach'
              : effectiveRole === 'admin'
                ? '/admin'
                : '/dashboard';

    const primaryRoomId: MansionRoomId =
        effectiveRole === 'parent'
            ? 'parent_veranda'
            : effectiveRole === 'coach' || effectiveRole === 'instructor'
              ? 'coach_observatory'
              : effectiveRole === 'admin'
                ? 'admin_hall'
                : 'student_workshop';

    const contextualRoomLinks: Array<{
        id: MansionRoomId;
        label: string;
        href: string;
        icon: typeof Home;
    }> = [
        {
            id: primaryRoomId,
            label: roleMeta.roomTitle,
            href: primaryRoomHref,
            icon: Home,
        },
        ...(canSeeCrm
            ? [
                  {
                      id: 'crm_hall' as MansionRoomId,
                      label: 'دفتر عملیات',
                      href: '/crm',
                      icon: Users,
                  },
              ]
            : [
                  {
                      id: 'full_map_hall' as MansionRoomId,
                      label: 'تالار نقشه کامل',
                      href: '/dashboard/goals',
                      icon: Map,
                  },
              ]),
        {
            id: 'calendar_hall',
            label: 'گاه‌شمار عمارت',
            href: '/dashboard/calendar',
            icon: CalendarDays,
        },
    ];

    return (
        <div
            dir="rtl"
            data-testid={testId}
            data-mansion-room={showLobby ? 'lobby' : roomId}
            className={`catalog-paper-grain relative flex min-h-dvh w-full flex-col overflow-x-clip ${
                isDarkThreshold ? 'text-[#FAF8F2]' : 'mansion-ivory-canvas text-[#0B261C]'
            }`}
            style={{ background: activeTheme.backdropGradient }}
        >
            {/* Subtle Shared World-Map Layer */}
            <div
                aria-hidden="true"
                className={`pointer-events-none fixed inset-0 ${
                    isDarkThreshold ? 'opacity-[0.07]' : 'opacity-[0.025]'
                }`}
                style={{
                    backgroundImage: `url(${WORLD_MAP_BACKDROP_ASSET.src})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center center',
                    mixBlendMode: isDarkThreshold ? 'luminosity' : 'multiply',
                }}
            />

            {isDarkThreshold ? (
                /* ── Fullscreen Deep Emerald Lobby Chrome ── */
                <>
                    <header
                        data-testid="mansion-top-bar"
                        className="relative z-30 flex min-h-[3.75rem] items-center justify-between gap-3 border-b border-[#C89A54]/45 bg-[#061C14] px-4 py-2.5 sm:px-8"
                    >
                        <div className="flex min-w-0 items-center gap-3">
                            <button
                                type="button"
                                data-testid="mansion-lobby-toggle-btn"
                                onClick={() => setShowLobby(false)}
                                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-[#C89A54] bg-[#0B2F22] px-3.5 py-1.5 text-xs font-black text-[#FAF8F2] transition-colors hover:border-[#C9652B]"
                            >
                                <Compass className="size-4 text-[#F5CE85]" aria-hidden />
                                <span>بازگشت به اتاق</span>
                            </button>

                            <div className="hidden min-w-0 sm:block">
                                <span className="block truncate text-xs font-black text-[#FAF8F2]">
                                    {activeTheme.title}
                                </span>
                                <span className="block truncate text-xs font-bold text-[#E6F2EC]">
                                    {roleMeta.shortBadge}
                                </span>
                            </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                            {demoSession?.isDemoMode && (
                                <>
                                    <span className="hidden items-center gap-1 rounded-lg border border-[#D4A857]/70 bg-[#C9652B]/30 px-2.5 py-1 text-[11px] font-black text-[#FFF2D6] sm:inline-flex">
                                        <Eye className="size-3.5 text-[#F5CE85]" aria-hidden />
                                        <span>{DEMO_MODE_BANNER_LABEL}</span>
                                    </span>
                                    <Link
                                        href="/login"
                                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#C89A54]/60 bg-[#0B2F22] px-3 py-1.5 text-xs font-extrabold text-[#F5CE85] transition-colors hover:border-[#C9652B]"
                                    >
                                        <LogIn className="size-3.5" aria-hidden />
                                        <span>تغییر نقش</span>
                                    </Link>
                                </>
                            )}
                            <button
                                type="button"
                                data-testid="mansion-archive-open-btn"
                                onClick={() => setArchiveOpen(true)}
                                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#C89A54] bg-[#0B2F22] px-3.5 py-1.5 text-xs font-extrabold text-[#FAF8F2] transition-colors hover:border-[#C9652B]"
                            >
                                <FolderOpen className="size-4 text-[#F5CE85]" aria-hidden />
                                <span>بایگانی عمارت</span>
                            </button>
                        </div>
                    </header>

                    <main className="relative z-20 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-6 sm:px-8">
                        <MansionLobbyView
                            model={lobbyModel}
                            onEnterPortal={handleEnterPortalFromLobby}
                            onOpenArchive={() => setArchiveOpen(true)}
                            onCloseLobby={() => setShowLobby(false)}
                        />
                    </main>
                </>
            ) : (
                /* ── Bright Ivory Everyday Room Shell + High-Contrast Contextual Sidebar ── */
                <div className="relative z-20 flex min-h-dvh flex-1">
                    {/* Lightweight Contextual Sidebar (Desktop md+) */}
                    <aside
                        data-testid="mansion-contextual-sidebar"
                        aria-label="راه‌نمای اتاق‌های عمارت"
                        className="catalog-portal-sidebar hidden w-60 shrink-0 flex-col border-l border-[#0B2F22]/26 px-3.5 py-5 md:flex xl:w-64"
                    >
                        {/* Honest Role Card & Mansion Lobby Trigger */}
                        <div className="mb-4">
                            <button
                                type="button"
                                data-testid="mansion-lobby-toggle-btn"
                                onClick={() => setShowLobby(true)}
                                className="ds-account-card flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl border border-[#0B2F22]/32 bg-white px-3.5 py-3 text-right transition-colors hover:border-[#C9652B]"
                            >
                                <div className="flex min-w-0 items-center gap-2.5">
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-[#C9652B] bg-[#0B2F22] text-[#FAF8F2]">
                                        <Compass className="size-4 text-[#F5CE85]" aria-hidden />
                                    </span>
                                    <div className="min-w-0">
                                        <span className="ds-account-card-title block truncate text-sm font-black text-[#0B261C]">
                                            نقش {roleMeta.title}
                                        </span>
                                        <span className="ds-account-card-meta block truncate text-xs font-extrabold text-[#163829]">
                                            {demoSession?.isDemoMode ? DEMO_MODE_BANNER_LABEL : `${DEMO_MODE_LABEL} · نمای عمارت`}
                                        </span>
                                    </div>
                                </div>
                            </button>
                        </div>

                        <div className="mb-2.5 px-2 text-xs font-black text-[#0B261C]">
                            اتاق‌های مرتبط
                        </div>

                        <nav aria-label="تالارهای عمارت رشد" className="flex flex-1 flex-col gap-2">
                            {contextualRoomLinks.map((item) => {
                                const isCurrent = roomId === item.id;
                                const Icon = item.icon;
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        data-testid={`mansion-nav-${item.id}`}
                                        aria-current={isCurrent ? 'page' : undefined}
                                        onClick={() => navigateWithTransition(item.href, item.id)}
                                        className={`catalog-portal-nav-item w-full cursor-pointer text-right ${
                                            isCurrent ? 'is-active' : ''
                                        }`}
                                    >
                                        <span
                                            className={`catalog-nav-icon-badge flex size-8 shrink-0 items-center justify-center rounded-lg border ${
                                                isCurrent
                                                    ? 'border-[#FAF8F2] bg-[#C9652B] text-[#FAF8F2]'
                                                    : 'border-[#0B2F22]/28 bg-[#F3F0E6] text-[#0B261C]'
                                            }`}
                                        >
                                            <Icon className="size-4" aria-hidden />
                                        </span>
                                        <span className="truncate text-sm font-black">
                                            {item.label}
                                        </span>
                                    </button>
                                );
                            })}
                        </nav>

                        <div className="mt-auto space-y-2 border-t border-[#0B2F22]/25 pt-3.5">
                            {demoSession?.isDemoMode && (
                                <Link
                                    href="/login"
                                    data-testid="mansion-sidebar-switch-role"
                                    className="flex min-h-[40px] w-full items-center gap-2 rounded-xl border border-[#C9652B]/45 bg-[#FFF8EB] px-3.5 py-2 text-xs font-black text-[#0B261C] transition-colors hover:border-[#C9652B]"
                                >
                                    <LogIn className="size-4 text-[#C9652B]" aria-hidden />
                                    <span>صفحهٔ انتخاب نقش (نمایشی)</span>
                                </Link>
                            )}
                            <Link
                                href="/?view=lobby"
                                className="flex min-h-[40px] w-full items-center gap-2 rounded-xl border border-[#0B2F22]/25 bg-white px-3.5 py-2 text-xs font-black text-[#0B261C] transition-colors hover:border-[#C9652B]"
                            >
                                <Globe className="size-4 text-[#15543A]" aria-hidden />
                                <span>عمارت عمومی</span>
                            </Link>
                            <button
                                type="button"
                                data-testid="mansion-archive-open-btn"
                                onClick={() => setArchiveOpen(true)}
                                className="flex min-h-[42px] w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#0B2F22]/30 bg-white px-3.5 py-2 text-xs font-black text-[#0B261C] transition-colors hover:border-[#C9652B] hover:bg-[#FAF8F2]"
                            >
                                <span className="flex items-center gap-2">
                                    <FolderOpen className="size-4 text-[#C9652B]" aria-hidden />
                                    <span>بایگانی عمارت</span>
                                </span>
                            </button>
                        </div>
                    </aside>

                    {/* Room Viewport Column */}
                    <div className="flex min-w-0 flex-1 flex-col">
                        {/* Persistent Clear Demo Mode Notice Strip */}
                        {demoSession?.isDemoMode && (
                            <div
                                data-testid="mansion-demo-mode-strip"
                                className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C89A54]/55 bg-[#0B2F22] px-4 py-1.5 text-[11px] font-bold text-[#FAF8F2] sm:px-8"
                            >
                                <div className="flex min-w-0 items-center gap-2">
                                    <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#D4A857]/70 bg-[#C9652B]/30 px-2 py-0.5 text-[10px] font-black text-[#FFF2D6]">
                                        <Eye className="size-3 text-[#F5CE85]" aria-hidden />
                                        <span>{DEMO_MODE_BANNER_LABEL}</span>
                                    </span>
                                    <span className="truncate text-[#DCE6DF]">
                                        نمایهٔ فعال: <strong className="font-black text-[#F5CE85]">{roleMeta.title}</strong> · حساب واقعی فعال نیست و تمام رکوردها و عددها داده‌ی نمونه هستند
                                    </span>
                                </div>
                                <div className="flex shrink-0 items-center gap-3">
                                    <Link
                                        href="/login"
                                        className="font-black text-[#F5CE85] underline-offset-4 hover:underline"
                                    >
                                        تغییر نقش (نمایشی)
                                    </Link>
                                    <Link
                                        href="/?view=lobby"
                                        className="hidden font-bold text-[#DCE6DF] hover:text-[#F5CE85] sm:inline"
                                    >
                                        عمارت عمومی
                                    </Link>
                                </div>
                            </div>
                        )}

                        {/* Quiet Single-Row Room Top Header */}
                        <header
                            data-testid="mansion-top-bar"
                            className="catalog-portal-header sticky top-0 z-30 flex min-h-[3.5rem] items-center justify-between gap-3 px-4 py-2.5 sm:px-8"
                        >
                            <div className="flex min-w-0 items-center gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => setShowLobby(true)}
                                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#0B2F22]/30 bg-white px-3 py-1.5 text-xs font-black text-[#0B261C] md:hidden"
                                >
                                    <Compass className="size-4 text-[#C9652B]" aria-hidden />
                                    <span>عمارت</span>
                                </button>
                                <div className="min-w-0">
                                    <span className="block truncate text-sm font-black text-[#0B261C]">
                                        {activeTheme.title}
                                    </span>
                                    <span className="hidden truncate text-xs font-bold text-[#163829] sm:block">
                                        {activeTheme.subtitle}
                                    </span>
                                </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                                <DemoRoleSwitcher compact />
                                <span className="hidden rounded-lg border border-[#0B2F22]/25 bg-white px-2.5 py-1 text-xs font-extrabold text-[#0B261C] sm:inline">
                                    {roleMeta.shortBadge}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setArchiveOpen(true)}
                                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#0B2F22]/30 bg-white px-3 py-1.5 text-xs font-black text-[#0B261C] transition-colors hover:border-[#C9652B] md:hidden"
                                >
                                    <FolderOpen className="size-4 text-[#C9652B]" aria-hidden />
                                    <span>بایگانی</span>
                                </button>
                            </div>
                        </header>

                        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-start px-4 pt-5 pb-36 sm:px-8 md:pt-7 md:pb-12">
                            {children}
                        </main>
                    </div>
                </div>
            )}

            {/* High-Contrast Mobile Bottom Bar (Zero blur dimming, distinct Active vs Inactive states) */}
            {!isDarkThreshold && (
                <nav
                    aria-label="ناوبری موبایل عمارت"
                    className="fixed inset-x-3 bottom-2.5 z-30 flex items-center justify-around gap-1.5 rounded-2xl border-2 border-[#0B2F22]/32 bg-white p-1.5 shadow-xl md:hidden"
                >
                    <button
                        type="button"
                        onClick={() => setShowLobby(true)}
                        className="flex min-h-[46px] flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border border-[#0B2F22]/25 bg-[#FAF8F2] px-1 text-[11px] font-extrabold text-[#0B261C] transition-colors hover:border-[#C9652B]"
                    >
                        <Compass className="size-4 text-[#C9652B]" aria-hidden />
                        <span>عمارت</span>
                    </button>
                    {contextualRoomLinks.map((item) => {
                        const isCurrent = roomId === item.id;
                        const Icon = item.icon;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                aria-current={isCurrent ? 'page' : undefined}
                                onClick={() => navigateWithTransition(item.href, item.id)}
                                className={`flex min-h-[46px] flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-black transition-colors ${
                                    isCurrent
                                        ? 'border-[1.5px] border-[#C9652B] bg-[#0B2F22] text-[#FAF8F2]'
                                        : 'border border-[#0B2F22]/25 bg-[#FAF8F2] text-[#0B261C] hover:border-[#C9652B]'
                                }`}
                            >
                                <Icon
                                    className={`size-4 ${isCurrent ? 'text-[#F5CE85]' : 'text-[#0B261C]'}`}
                                    aria-hidden
                                />
                                <span
                                    className={`truncate ${isCurrent ? 'text-[#FAF8F2]' : 'text-[#0B261C]'}`}
                                >
                                    {item.label.split(' ')[0]}
                                </span>
                            </button>
                        );
                    })}
                    <button
                        type="button"
                        onClick={() => setArchiveOpen(true)}
                        className="flex min-h-[46px] flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border border-[#0B2F22]/25 bg-[#FAF8F2] px-1 text-[11px] font-extrabold text-[#0B261C] transition-colors hover:border-[#C9652B]"
                    >
                        <FolderOpen className="size-4 text-[#0B261C]" aria-hidden />
                        <span>بایگانی</span>
                    </button>
                </nav>
            )}

            <MansionArchiveDrawer
                open={archiveOpen}
                role={effectiveRole}
                onClose={() => setArchiveOpen(false)}
                onNavigate={(href) => navigateWithTransition(href)}
            />

            <MansionTransitionOverlay
                active={transitionState.active}
                targetRoom={transitionState.targetRoom}
            />
        </div>
    );
}
