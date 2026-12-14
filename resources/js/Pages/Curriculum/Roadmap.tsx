import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowLeft,
    ArrowRight,
    Bookmark,
    BookmarkCheck,
    Briefcase,
    CalendarCheck2,
    Check,
    Compass,
    DoorOpen,
    HelpCircle,
    Layers,
    LayoutList,
    Lock,
    Sparkles,
    Users,
    Wrench,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import { PublicNextRoomBar } from '@/Components/Mansion/PublicRoomFrame';
import { CorridorAtmosphereHeader, useVisitorRole } from '@/Components/Mansion/RoomAtmospheres';
import {
    MansionCorridorDoorSvg,
    MansionCorridorVaultBanner,
} from '@/Components/MobilePreview/MansionStoryArt';
import { TEASER_PALETTE } from '@/Components/Mansion/Teaser/teaserTokens';
import {
    CURRICULUM_PHASES,
    CURRICULUM_STAGES,
    PROGRAM_AGE_RANGE,
    type CurriculumPhase,
    type CurriculumStage,
    type ProgramPhaseNumber,
} from '@/lib/curriculum';
import { formatNumber } from '@/lib/format';
import {
    ASSESSMENT_SESSION_CTA,
    MAIN_COURSE_TITLE,
    clampRoadmapStage,
    formatPortfolioBookmarkCounter,
    formatRoadmapWalkCounter,
    getCorridorDoorMeta,
    resolveInitialRoadmapState,
    resolveRoadmapWalkKeyDelta,
    resolveRoadmapWalkSwipeDelta,
    stepRoadmapStage,
    type RoadmapViewMode,
} from '@/lib/mansionRooms';
import {
    DEFAULT_ROADMAP_PROGRESS_STATE,
    useSharedRoadmapProgress,
    type DoorProgressStatus,
} from '@/lib/roadmapProgress';
import { buildWebRoadmapZigzagGeometry } from '@/lib/roadmapZigzag';
import type { PageProps } from '@/types';

interface CurriculumRoadmapProps {
    phases?: CurriculumPhase[];
    stages?: CurriculumStage[];
    portfolioStageIds?: number[];
}

export default function CurriculumRoadmap() {
    const page = usePage<PageProps & CurriculumRoadmapProps>();
    const props = page.props;
    const phases = props.phases && props.phases.length > 0 ? props.phases : CURRICULUM_PHASES;
    const stages = props.stages && props.stages.length > 0 ? props.stages : CURRICULUM_STAGES;
    const serverPortfolioIds = Array.isArray(props.portfolioStageIds)
        ? props.portfolioStageIds
        : undefined;

    const initialWalk = useMemo(() => {
        const search = typeof window !== 'undefined' ? window.location.search : '';
        const resolved = resolveInitialRoadmapState(search);
        const hasExplicitStage = new URLSearchParams(search).has('stage');
        return {
            mode: resolved.mode,
            stageNumber: hasExplicitStage
                ? resolved.stageNumber
                : DEFAULT_ROADMAP_PROGRESS_STATE.currentStageNumber,
        };
    }, []);

    const [visitorRole, setVisitorRole] = useVisitorRole();
    const [viewMode, setViewMode] = useState<RoadmapViewMode>(initialWalk.mode);
    const [activeStageNum, setActiveStageNum] = useState<number>(initialWalk.stageNumber);
    const [selectedPhase, setSelectedPhase] = useState<'all' | ProgramPhaseNumber>('all');
    const {
        progress,
        bookmarkedIds: portfolioIds,
        toggleBookmark,
    } = useSharedRoadmapProgress(serverPortfolioIds);
    const [portfolioDrawerOpen, setPortfolioDrawerOpen] = useState(false);
    const touchStartRef = useRef<{ x: number; y: number } | null>(null);
    const detailCardRef = useRef<HTMLElement | null>(null);

    const orderedStages = useMemo(
        () => [...stages].sort((a, b) => a.stageNumber - b.stageNumber),
        [stages]
    );

    const totalStages = orderedStages.length || 12;
    const clampedStageNum = clampRoadmapStage(activeStageNum, totalStages);
    const activeStage =
        orderedStages.find((st) => st.stageNumber === clampedStageNum) ?? orderedStages[0];
    const activePhase =
        phases.find((p) => p.number === activeStage?.phaseNumber) ?? phases[0];
    const activeDoorMeta = getCorridorDoorMeta(clampedStageNum);

    const groupedPhases = useMemo(() => {
        const list =
            selectedPhase === 'all'
                ? phases
                : phases.filter((p) => p.number === selectedPhase);
        return list.map((phase) => ({
            phase,
            stages: orderedStages.filter((st) => st.phaseNumber === phase.number),
        }));
    }, [phases, orderedStages, selectedPhase]);

    // Sync URL query parameters when arriving via Inertia link (?stage=N&view=...)
    useEffect(() => {
        const queryIdx = page.url.indexOf('?');
        const search = queryIdx >= 0 ? page.url.slice(queryIdx) : '';
        if (!search) return;
        const params = new URLSearchParams(search);
        const resolved = resolveInitialRoadmapState(search);
        setViewMode(resolved.mode);
        if (params.has('stage')) {
            setActiveStageNum(resolved.stageNumber);
        }
    }, [page.url]);

    // Reflect active door & mode cleanly back into browser URL without reloading
    useEffect(() => {
        if (typeof window === 'undefined') return;
        const params = new URLSearchParams(window.location.search);
        params.set('stage', String(clampedStageNum));
        if (viewMode === 'list') {
            params.set('view', 'list');
        } else {
            params.delete('view');
        }
        const nextUrl = `${window.location.pathname}?${params.toString()}`;
        const currentUrl = `${window.location.pathname}${window.location.search}`;
        if (nextUrl !== currentUrl) {
            window.history.replaceState(null, '', nextUrl);
        }
    }, [clampedStageNum, viewMode]);

    const goStep = useCallback(
        (delta: -1 | 1) => {
            setActiveStageNum((prev) => stepRoadmapStage(prev, delta, totalStages));
        },
        [totalStages]
    );

    const handleTogglePortfolio = useCallback(
        (stageNumber: number) => {
            toggleBookmark(stageNumber);
        },
        [toggleBookmark]
    );

    // RTL Keyboard support ONLY while in 12-Door Corridor Walk mode
    useEffect(() => {
        if (viewMode !== 'walk') return;
        const onKeyDown = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement | null;
            if (
                target &&
                (target.tagName === 'INPUT' ||
                    target.tagName === 'TEXTAREA' ||
                    target.tagName === 'SELECT' ||
                    target.isContentEditable)
            ) {
                return;
            }
            const delta = resolveRoadmapWalkKeyDelta(event.key);
            if (delta !== 0) {
                event.preventDefault();
                goStep(delta);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [viewMode, goStep]);

    const handleWalkTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
        const touch = event.touches[0];
        if (!touch) return;
        touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    };

    const handleWalkTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
        if (!touchStartRef.current) return;
        const touch = event.changedTouches[0];
        if (!touch) return;
        const deltaX = touch.clientX - touchStartRef.current.x;
        const deltaY = touch.clientY - touchStartRef.current.y;
        touchStartRef.current = null;
        const delta = resolveRoadmapWalkSwipeDelta(deltaX, deltaY, 44);
        if (delta !== 0) {
            goStep(delta);
        }
    };

    const progressPercent = progress.progressPercent;
    const markedCount = portfolioIds.length;
    const markedPercent = Math.round((markedCount / totalStages) * 100);
    const isActiveInPortfolio = portfolioIds.includes(clampedStageNum);
    const doorStatusMap = useMemo(() => {
        const map = new Map<number, DoorProgressStatus>();
        for (const d of progress.doors) {
            map.set(d.stageNumber, d.status);
        }
        return map;
    }, [progress.doors]);
    const activeDoorStatus: DoorProgressStatus = doorStatusMap.get(clampedStageNum) ?? 'locked';
    const formatDoorStatusLabel = (status: DoorProgressStatus) =>
        status === 'completed' ? 'تأییدشده' : status === 'current' ? 'در فعلی' : 'بسته';
    const zigzag = useMemo(
        () => buildWebRoadmapZigzagGeometry(progress.doors),
        [progress.doors]
    );

    const parentCoachBlock = (
        <div
            data-testid="corridor-door-roles"
            className="grid gap-4 md:grid-cols-2"
        >
            <div
                className="rounded-2xl border p-4"
                style={{
                    backgroundColor: visitorRole === 'parent' ? '#0B2F22' : '#FFFFFF',
                    borderColor: visitorRole === 'parent' ? '#C89A54' : 'rgba(11, 47, 34, 0.16)',
                    color: visitorRole === 'parent' ? '#FAF8F2' : '#0B2F22',
                }}
            >
                <div
                    className="flex items-center gap-2 text-xs font-black"
                    style={{ color: visitorRole === 'parent' ? '#F5CE85' : '#0B2F22' }}
                >
                    <Users className="size-4 shrink-0 text-[#C9652B]" aria-hidden />
                    <span>نقش والد در این در</span>
                </div>
                <p
                    className="mt-2 text-xs leading-7 sm:text-sm"
                    style={{ color: visitorRole === 'parent' ? '#DCE6DF' : '#2E4E40' }}
                >
                    {activeDoorMeta.parentRole}
                </p>
            </div>

            <div
                className="rounded-2xl border p-4"
                style={{
                    backgroundColor: '#FFFFFF',
                    borderColor: 'rgba(11, 47, 34, 0.16)',
                    color: '#0B2F22',
                }}
            >
                <div className="flex items-center gap-2 text-xs font-black" style={{ color: '#0B2F22' }}>
                    <Sparkles className="size-4 shrink-0 text-[#C9652B]" aria-hidden />
                    <span>نقش کوچ در این در</span>
                </div>
                <p className="mt-2 text-xs leading-7 sm:text-sm" style={{ color: '#2E4E40' }}>
                    {activeDoorMeta.coachRole}
                </p>
            </div>
        </div>
    );

    const questionActivityBlock = (
        <div className="grid gap-4 md:grid-cols-2">
            <div
                data-testid="corridor-door-question"
                className="rounded-2xl border p-4"
                style={{
                    backgroundColor: '#FAF8F2',
                    borderColor: 'rgba(11, 47, 34, 0.16)',
                }}
            >
                <div className="flex items-center gap-2 text-xs font-black" style={{ color: '#C9652B' }}>
                    <HelpCircle className="size-4 shrink-0" aria-hidden />
                    <span>پرسش محوری این در</span>
                </div>
                <p className="mt-2 text-sm font-bold leading-7" style={{ color: '#0B2F22' }}>
                    {activeDoorMeta.question}
                </p>
            </div>

            <div
                data-testid="corridor-door-activity"
                className="rounded-2xl border p-4"
                style={{
                    backgroundColor: '#FAF8F2',
                    borderColor: 'rgba(11, 47, 34, 0.16)',
                }}
            >
                <div className="flex items-center gap-2 text-xs font-black" style={{ color: '#0B2F22' }}>
                    <Wrench className="size-4 shrink-0 text-[#C9652B]" aria-hidden />
                    <span>تمرین عملی نوجوان</span>
                </div>
                <p className="mt-2 text-sm leading-7" style={{ color: '#274639' }}>
                    {activeDoorMeta.activity}
                </p>
            </div>
        </div>
    );

    return (
        <div
            className="min-h-screen transition-colors"
            style={{ backgroundColor: '#FAF8F2', color: '#0B2F22' }}
            data-testid="public-curriculum-roadmap-page"
        >
            <Head title={`تالار نقشه · راهروی ۱۲ در دورهٔ ${MAIN_COURSE_TITLE} | عمارت رشد`} />

            <CorridorAtmosphereHeader
                title={`تالار نقشه — راهروی ۱۲ در «${MAIN_COURSE_TITLE}»`}
                subtitle={
                    visitorRole === 'parent'
                        ? `نمای ساختاریافتهٔ ۱۲ گام در ۶ فاز برای نوجوانان ${PROGRAM_AGE_RANGE}: در هر در اول نقش خانواده و کوچ و خروجی مورد انتظار را می‌بینید، همراه با پرسش و تمرین همان گام.`
                        : `۱۲ درِ متوالی در ۶ فاز برای نوجوانان ${PROGRAM_AGE_RANGE}: درها را یکی‌یکی باز کن، ببین پشت هر در چه می‌سازی و خروجی‌های مورد انتظار دلخواهت را برای مرور نشان کن.`
                }
                role={visitorRole}
                onRoleChange={setVisitorRole}
            />

            <div className="container-site py-6 md:py-8">
                {/* Corridor Mode Bar + Explicit Marked Progress Line & Bar */}
                <div
                    className="mb-6 space-y-3.5 rounded-3xl border p-4 shadow-[0_12px_30px_-22px_rgba(11,47,34,0.18)] sm:p-5"
                    style={{
                        backgroundColor: '#FFFFFF',
                        borderColor: 'rgba(11, 47, 34, 0.16)',
                    }}
                >
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div className="flex flex-wrap items-center gap-2.5 text-xs font-black" style={{ color: '#0B2F22' }}>
                            <Layers className="size-4 shrink-0 text-[#C9652B]" aria-hidden />
                            <span>
                                دورهٔ «{MAIN_COURSE_TITLE}» · ۶ فاز و {formatNumber(totalStages)} در
                            </span>
                            <span
                                data-testid="roadmap-unified-progress-summary"
                                className="rounded-lg border px-2.5 py-1 text-[11px] font-black tabular-nums"
                                style={{
                                    backgroundColor: '#FAF8F2',
                                    borderColor: 'rgba(200, 154, 84, 0.55)',
                                    color: '#0B2F22',
                                }}
                            >
                                پیشرفت: {progress.progressSummaryLabel} · {progress.currentDoor.doorLabel} ({progress.currentDoor.title}) فعلی
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <div
                                role="tablist"
                                aria-label="حالت نمایش تالار نقشه"
                                className="flex flex-wrap items-center gap-2"
                            >
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={viewMode === 'walk'}
                                    data-testid="roadmap-toggle-walk"
                                    onClick={() => setViewMode('walk')}
                                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 text-xs font-black transition-colors"
                                    style={
                                        viewMode === 'walk'
                                            ? {
                                                  backgroundColor: '#0B2F22',
                                                  borderColor: '#C9652B',
                                                  color: '#FAF8F2',
                                              }
                                            : {
                                                  backgroundColor: '#FAF8F2',
                                                  borderColor: 'rgba(11, 47, 34, 0.22)',
                                                  color: '#0B2F22',
                                              }
                                    }
                                >
                                    <DoorOpen className="size-3.5" aria-hidden />
                                    <span>راهروی ۱۲ در</span>
                                </button>

                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={viewMode === 'list'}
                                    data-testid="roadmap-toggle-full-list"
                                    onClick={() => setViewMode('list')}
                                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 text-xs font-black transition-colors"
                                    style={
                                        viewMode === 'list'
                                            ? {
                                                  backgroundColor: '#0B2F22',
                                                  borderColor: '#C9652B',
                                                  color: '#FAF8F2',
                                              }
                                            : {
                                                  backgroundColor: '#FAF8F2',
                                                  borderColor: 'rgba(201, 101, 43, 0.65)',
                                                  color: '#0B2F22',
                                              }
                                    }
                                >
                                    <LayoutList className="size-3.5" aria-hidden />
                                    <span>کل نقشه را ببین</span>
                                </button>
                            </div>

                            <button
                                type="button"
                                data-testid="toggle-portfolio-bag-btn"
                                aria-expanded={portfolioDrawerOpen}
                                onClick={() => setPortfolioDrawerOpen((v) => !v)}
                                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 text-xs font-black transition"
                                style={{
                                    backgroundColor: portfolioIds.length > 0 ? '#C9652B' : '#FAF8F2',
                                    borderColor: '#C9652B',
                                    color: portfolioIds.length > 0 ? '#FAF8F2' : '#0B2F22',
                                }}
                            >
                                <Briefcase className="size-3.5" aria-hidden />
                                <span>
                                    کیف نمونه‌کار آینده ({formatNumber(portfolioIds.length)} نشان‌شده از ۱۲)
                                </span>
                            </button>
                        </div>
                    </div>

                    {/* Explicit Marked Progress Line & Copper/Brass Track */}
                    <div
                        className="rounded-2xl border px-3.5 py-2.5"
                        style={{
                            backgroundColor: '#FAF8F2',
                            borderColor: 'rgba(200, 154, 84, 0.42)',
                        }}
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-black">
                            <span data-testid="roadmap-marked-progress-line" className="tabular-nums" style={{ color: '#0B2F22' }}>
                                پیشرفت نشان‌گذاری درها: {formatNumber(markedCount)} نشان‌شده از {formatNumber(totalStages)} · {formatNumber(markedPercent)}٪
                            </span>
                            <span className="text-[11px] font-bold" style={{ color: '#C9652B' }}>
                                با تیک کنار هر در، فهرست مرور خود را به‌روز کنید
                            </span>
                        </div>
                        <div
                            role="progressbar"
                            aria-label="درصد درهای نشان‌شده از ۱۲ در"
                            aria-valuenow={markedPercent}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            data-testid="roadmap-marked-progress-bar"
                            className="mt-2 h-2 w-full overflow-hidden rounded-full"
                            style={{ backgroundColor: 'rgba(11, 47, 34, 0.12)' }}
                        >
                            <div
                                className="h-full rounded-full transition-all duration-300"
                                style={{
                                    width: `${markedPercent}%`,
                                    backgroundColor: '#C9652B',
                                }}
                            />
                        </div>
                    </div>
                </div>

                {/* Expandable Honest Future Portfolio Bookmark Panel */}
                {portfolioDrawerOpen && (
                    <section
                        data-testid="future-portfolio-bag-panel"
                        aria-label="کیف نمونه‌کار آینده — خروجی‌های نشان‌شده"
                        className="mb-6 rounded-3xl border p-5 md:p-6"
                        style={{
                            backgroundColor: '#0B2F22',
                            borderColor: '#C89A54',
                            color: '#FAF8F2',
                        }}
                    >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: 'rgba(200, 154, 84, 0.35)' }}>
                            <div>
                                <div className="flex items-center gap-2 text-sm font-black" style={{ color: '#FAF8F2' }}>
                                    <BookmarkCheck className="size-4 text-[#F5CE85]" aria-hidden />
                                    <span>کیف نمونه‌کار آینده · {formatPortfolioBookmarkCounter(portfolioIds.length)}</span>
                                </div>
                                <p className="mt-1 text-xs leading-6" style={{ color: '#DCE6DF' }}>
                                    این فهرست فقط خروجی‌های مورد انتظاری است که برای بررسی و گفت‌وگو نشان کرده‌اید و به معنای انجام‌دادن یا گذراندن این مراحل نیست.
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                <Link
                                    href="/discover"
                                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-black transition hover:opacity-92"
                                    style={{ backgroundColor: '#FAF8F2', color: '#0B2F22' }}
                                >
                                    <Compass className="size-3.5 text-[#C9652B]" aria-hidden />
                                    <span>اتاق آینده</span>
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => setPortfolioDrawerOpen(false)}
                                    className="min-h-[40px] cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-bold"
                                    style={{ borderColor: 'rgba(250, 248, 242, 0.38)', color: '#FAF8F2' }}
                                >
                                    بستن
                                </button>
                            </div>
                        </div>

                        {portfolioIds.length > 0 ? (
                            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                {portfolioIds.map((stageNum) => {
                                    const st = orderedStages.find((s) => s.stageNumber === stageNum);
                                    const meta = getCorridorDoorMeta(stageNum);
                                    if (!st) return null;
                                    return (
                                        <li
                                            key={stageNum}
                                            data-testid={`portfolio-item-${stageNum}`}
                                            className="flex flex-col justify-between rounded-2xl border p-4"
                                            style={{
                                                backgroundColor: 'rgba(250, 248, 242, 0.06)',
                                                borderColor: 'rgba(200, 154, 84, 0.45)',
                                            }}
                                        >
                                            <div>
                                                <div className="flex items-center justify-between gap-2 text-[11px] font-bold" style={{ color: '#F5CE85' }}>
                                                    <span>{meta.doorLabel} · {st.title}</span>
                                                    <BookmarkCheck className="size-3.5 text-[#C9652B]" aria-hidden />
                                                </div>
                                                <div className="mt-1.5 text-xs font-black leading-6" style={{ color: '#FAF8F2' }}>
                                                    {st.deliverable}
                                                </div>
                                            </div>
                                            <div className="mt-3 flex items-center justify-between gap-2 border-t pt-2" style={{ borderColor: 'rgba(250, 248, 242, 0.14)' }}>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setActiveStageNum(stageNum);
                                                        setViewMode('walk');
                                                        setPortfolioDrawerOpen(false);
                                                    }}
                                                    className="cursor-pointer text-[11px] font-bold hover:underline"
                                                    style={{ color: '#F5CE85' }}
                                                >
                                                    مشاهدهٔ این در
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleTogglePortfolio(stageNum)}
                                                    className="cursor-pointer text-[11px] font-bold hover:underline"
                                                    style={{ color: '#DCE6DF' }}
                                                >
                                                    برداشتن نشان
                                                </button>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        ) : (
                            <div className="mt-4 rounded-2xl border p-4 text-xs leading-7" style={{ borderColor: 'rgba(200, 154, 84, 0.35)', color: '#DCE6DF' }}>
                                هنوز خروجی مورد انتظاری را نشان نکرده‌اید. در هر یک از ۱۲ در می‌توانید با دکمهٔ «نشان‌کردن این خروجی مورد انتظار»، موارد جذاب را اینجا نگه دارید.
                            </div>
                        )}
                    </section>
                )}

                {viewMode === 'walk' && activeStage && activePhase ? (
                    /* ═══════════════════════════════════════════════════════════════════
                       12-DOOR WINDING ZIGZAG / S-CURVE CORRIDOR («راهروی ۱۲ در»)
                       12 alternating Mansion pointed-arch doors joined by one continuous
                       dashed brass S-curve, paired beside the sticky Door Detail Panel.
                       ═══════════════════════════════════════════════════════════════════ */
                    <section
                        aria-label="راهروی ۱۲ در دوره طراحی آینده نوجوان"
                        data-testid="roadmap-walk-view"
                        className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-12 lg:items-start"
                    >
                        {/* 1. Deep Emerald Winding 12-Door Architectural S-Curve Path (6 Cols) */}
                        <nav
                            data-testid="corridor-path-navigator"
                            aria-label="مسیر مارپیچ ۱۲ در راهرو در ۶ فاز"
                            className="overflow-hidden rounded-3xl border-2 lg:col-span-6"
                            style={{
                                backgroundColor: TEASER_PALETTE.emeraldDeep,
                                borderColor: TEASER_PALETTE.goldMid,
                            }}
                        >
                            {/* Corridor Vault Banner Header */}
                            <div
                                style={{
                                    backgroundColor: TEASER_PALETTE.emeraldBase,
                                    borderBottom: `1.5px solid rgba(200, 154, 84, 0.5)`,
                                    color: TEASER_PALETTE.textLight,
                                }}
                            >
                                <MansionCorridorVaultBanner />
                                <div className="px-4 pt-1.5 pb-4 sm:px-5">
                                    <div
                                        className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold"
                                        style={{ color: TEASER_PALETTE.textGoldAccessible }}
                                    >
                                        <span>مسیر مارپیچ راهروی ۱۲ در · ۶ فاز</span>
                                        <span className="tabular-nums">{progress.progressSummaryLabel}</span>
                                    </div>
                                    <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                                        <p
                                            className="text-xs leading-6"
                                            style={{ color: TEASER_PALETTE.textSecondary }}
                                        >
                                            درهای ۱ تا {formatNumber(progress.completedCount)} تأییدشده ·{' '}
                                            <strong style={{ color: TEASER_PALETTE.goldHighlight }}>
                                                {progress.currentDoor.doorLabel} ({progress.currentDoor.title})
                                            </strong>{' '}
                                            در فعلی · هر در را لمس کنید تا جزئیاتش باز شود.
                                        </p>
                                    </div>

                                    {/* Corridor-Inline Marked Progress Line + Track */}
                                    <div className="mt-2.5">
                                        <div className="flex items-center justify-between gap-2 text-[10.5px] font-bold">
                                            <span style={{ color: TEASER_PALETTE.goldHighlight }}>
                                                نشان‌شده‌ها: {formatNumber(markedCount)} از {formatNumber(totalStages)}
                                            </span>
                                            <span className="tabular-nums" style={{ color: TEASER_PALETTE.textGoldAccessible }}>
                                                {formatNumber(markedPercent)}٪
                                            </span>
                                        </div>
                                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/12">
                                            <div
                                                className="h-full rounded-full transition-all duration-300"
                                                style={{
                                                    width: `${markedPercent}%`,
                                                    backgroundColor: '#C9652B',
                                                }}
                                            />
                                        </div>
                                    </div>

                                    {/* Compact In-World Legend + Mobile Jump to Detail Button */}
                                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 text-[10.5px] font-bold" style={{ borderColor: 'rgba(200, 154, 84, 0.28)' }}>
                                        <div className="flex flex-wrap items-center gap-3">
                                            <span className="inline-flex items-center gap-1" style={{ color: TEASER_PALETTE.goldLight }}>
                                                <Check className="size-3" aria-hidden />
                                                <span>۱–۳ تأییدشده</span>
                                            </span>
                                            <span className="inline-flex items-center gap-1" style={{ color: TEASER_PALETTE.copperGlow }}>
                                                <DoorOpen className="size-3" aria-hidden />
                                                <span>۴ در فعلی</span>
                                            </span>
                                            <span className="inline-flex items-center gap-1" style={{ color: 'rgba(231, 240, 234, 0.68)' }}>
                                                <Lock className="size-3" aria-hidden />
                                                <span>۵–۱۲ بسته</span>
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                detailCardRef.current?.scrollIntoView({
                                                    behavior: 'smooth',
                                                    block: 'start',
                                                })
                                            }
                                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-[10.5px] font-black lg:hidden"
                                            style={{
                                                backgroundColor: TEASER_PALETTE.emeraldDeep,
                                                borderColor: TEASER_PALETTE.goldMid,
                                                color: TEASER_PALETTE.goldHighlight,
                                            }}
                                        >
                                            <span>جزئیات در {formatNumber(clampedStageNum)}</span>
                                            <ArrowDown className="size-3" aria-hidden />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Winding 12-Door Alternating S-Curve Canvas */}
                            <div
                                data-testid="roadmap-zigzag-canvas"
                                className="relative w-full overflow-hidden"
                                style={{
                                    height: `${zigzag.totalHeight}px`,
                                    backgroundColor: TEASER_PALETTE.emeraldDeep,
                                }}
                            >
                                {/* Continuous Dashed Brass S-Curve SVG passing through all 12 door centers */}
                                <svg
                                    data-testid="roadmap-serpentine-svg"
                                    viewBox={`0 0 ${zigzag.config.svgWidth} ${zigzag.totalHeight}`}
                                    preserveAspectRatio="none"
                                    className="pointer-events-none absolute inset-0 h-full w-full"
                                    fill="none"
                                    aria-hidden="true"
                                >
                                    {/* Subtle Mansion corridor masonry side rails & spine */}
                                    <line
                                        x1="18"
                                        y1="0"
                                        x2="18"
                                        y2={zigzag.totalHeight}
                                        stroke={TEASER_PALETTE.goldMid}
                                        strokeOpacity="0.16"
                                        strokeWidth="1"
                                        vectorEffect="non-scaling-stroke"
                                    />
                                    <line
                                        x1={zigzag.config.svgWidth - 18}
                                        y1="0"
                                        x2={zigzag.config.svgWidth - 18}
                                        y2={zigzag.totalHeight}
                                        stroke={TEASER_PALETTE.goldMid}
                                        strokeOpacity="0.16"
                                        strokeWidth="1"
                                        vectorEffect="non-scaling-stroke"
                                    />
                                    <line
                                        x1={zigzag.config.svgWidth / 2}
                                        y1="0"
                                        x2={zigzag.config.svgWidth / 2}
                                        y2={zigzag.totalHeight}
                                        stroke={TEASER_PALETTE.goldMid}
                                        strokeOpacity="0.1"
                                        strokeWidth="1"
                                        strokeDasharray="4 10"
                                        vectorEffect="non-scaling-stroke"
                                    />

                                    {/* Soft brass stone runner underlay along the full S-curve */}
                                    <path
                                        d={zigzag.fullPathD}
                                        stroke={TEASER_PALETTE.goldMid}
                                        strokeOpacity="0.16"
                                        strokeWidth="14"
                                        strokeLinecap="round"
                                        vectorEffect="non-scaling-stroke"
                                    />

                                    {/* ONE continuous dashed brass S-curve joining all 12 doors */}
                                    <path
                                        data-testid="roadmap-scurve-dashed-path"
                                        d={zigzag.fullPathD}
                                        stroke={TEASER_PALETTE.goldMid}
                                        strokeOpacity="0.82"
                                        strokeWidth="3.2"
                                        strokeDasharray="10 7"
                                        strokeLinecap="round"
                                        vectorEffect="non-scaling-stroke"
                                    />

                                    {/* Luminous warm gold highlight on completed -> current Door 1..4 segment */}
                                    <path
                                        data-testid="roadmap-scurve-active-path"
                                        d={zigzag.activePathD}
                                        stroke={TEASER_PALETTE.goldLight}
                                        strokeOpacity="0.98"
                                        strokeWidth="3.6"
                                        strokeDasharray="10 7"
                                        strokeLinecap="round"
                                        vectorEffect="non-scaling-stroke"
                                    />
                                </svg>

                                {/* 12 Pointed-Arch Mansion Doors alternating Right / Left along the S-Curve */}
                                {zigzag.nodes.map((node) => {
                                    const { door, side, y, leftPercent, startsNewPhase } = node;
                                    const isInspected = door.stageNumber === clampedStageNum;
                                    const isCompleted = door.status === 'completed';
                                    const isCurrentDoor = door.status === 'current';
                                    const isLocked = door.status === 'locked';
                                    const isMarked = door.bookmarked;
                                    const isRightSide = side === 'right';
                                    const visualDoorStatus: 'completed' | 'active' | 'locked' =
                                        door.status === 'current'
                                            ? 'active'
                                            : door.status === 'completed'
                                              ? 'completed'
                                              : 'locked';

                                    return (
                                        <div
                                            key={door.stageNumber}
                                            data-door-number={door.stageNumber}
                                            data-door-side={side}
                                            data-door-status={door.status}
                                            data-door-bookmarked={isMarked ? 'true' : 'false'}
                                            className="absolute inset-x-0"
                                            style={{
                                                top: `${y - zigzag.config.rowHeight / 2}px`,
                                                height: `${zigzag.config.rowHeight}px`,
                                            }}
                                        >
                                            {/* Phase boundary tag anchored quietly at the top of each phase's first door */}
                                            {startsNewPhase && (
                                                <div
                                                    className="pointer-events-none absolute top-0.5 left-1/2 z-20 max-w-[92%] -translate-x-1/2 truncate rounded-md border px-2.5 py-0.5 text-[10px] font-black"
                                                    style={{
                                                        backgroundColor: '#0B2F22',
                                                        borderColor: 'rgba(200, 154, 84, 0.5)',
                                                        color: TEASER_PALETTE.goldLight,
                                                    }}
                                                >
                                                    فاز {formatNumber(door.phaseNumber)} · {door.phaseTitle}
                                                </div>
                                            )}

                                            {/* Pointed-Arch Mansion Doorway Button centered directly on the S-curve node */}
                                            <button
                                                type="button"
                                                data-testid={`roadmap-walk-jump-${door.stageNumber}`}
                                                data-door-status={door.status}
                                                data-door-bookmarked={isMarked ? 'true' : 'false'}
                                                data-door-side={side}
                                                aria-current={isInspected ? 'step' : undefined}
                                                aria-pressed={isInspected}
                                                title={`در ${formatNumber(door.stageNumber)}: ${door.title} (${formatDoorStatusLabel(door.status)})`}
                                                onClick={() => setActiveStageNum(door.stageNumber)}
                                                className={`absolute top-1/2 z-20 flex -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center justify-center rounded-2xl p-1.5 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5CE85] ${
                                                    isCurrentDoor ? 'scale-105' : 'hover:scale-[1.04]'
                                                }`}
                                                style={{
                                                    left: `${leftPercent}%`,
                                                    backgroundColor: isInspected
                                                        ? 'rgba(247, 220, 160, 0.16)'
                                                        : 'rgba(6, 28, 20, 0.72)',
                                                    border: isInspected
                                                        ? `1.5px solid ${TEASER_PALETTE.goldLight}`
                                                        : isCurrentDoor
                                                          ? `1.5px solid ${TEASER_PALETTE.copperGlow}`
                                                          : '1px solid transparent',
                                                }}
                                            >
                                                {isMarked && (
                                                    <span
                                                        aria-label="نشان‌شده در کیف آینده"
                                                        className="absolute -top-1 -left-1 flex size-4 items-center justify-center rounded-full border"
                                                        style={{
                                                            backgroundColor: '#0B2F22',
                                                            borderColor: TEASER_PALETTE.goldLight,
                                                        }}
                                                    >
                                                        <BookmarkCheck
                                                            className="size-2.5 text-[#F5CE85]"
                                                            aria-hidden
                                                        />
                                                    </span>
                                                )}

                                                <MansionCorridorDoorSvg
                                                    doorNumber={door.stageNumber}
                                                    status={visualDoorStatus}
                                                />

                                                {isCompleted && (
                                                    <span
                                                        className="mt-0.5 inline-flex items-center gap-0.5 text-[9.5px] font-black"
                                                        style={{ color: TEASER_PALETTE.goldLight }}
                                                    >
                                                        <Check className="size-2.5" aria-hidden />
                                                        <span>تأییدشده</span>
                                                    </span>
                                                )}
                                                {isCurrentDoor && (
                                                    <span
                                                        className="mt-0.5 text-[9.5px] font-black"
                                                        style={{ color: TEASER_PALETTE.copperGlow }}
                                                    >
                                                        در فعلی
                                                    </span>
                                                )}
                                                {isLocked && (
                                                    <span
                                                        className="mt-0.5 inline-flex items-center gap-0.5 text-[9.5px] font-bold"
                                                        style={{ color: 'rgba(231, 240, 234, 0.62)' }}
                                                    >
                                                        <Lock className="size-2.5" aria-hidden />
                                                        <span>بسته</span>
                                                    </span>
                                                )}
                                            </button>

                                            {/* Readable Architectural Door Plaque on the opposite bay + Tick-to-Mark Control */}
                                            <div
                                                className="absolute top-1/2 z-10 flex -translate-y-1/2 items-start gap-2 rounded-2xl border px-3 py-2.5 text-right transition-colors"
                                                style={{
                                                    ...(isRightSide
                                                        ? { left: '4%', right: '34%' }
                                                        : { right: '4%', left: '34%' }),
                                                    backgroundColor: isInspected
                                                        ? 'rgba(11, 47, 34, 0.96)'
                                                        : isCurrentDoor
                                                          ? 'rgba(18, 66, 49, 0.94)'
                                                          : 'rgba(11, 47, 34, 0.86)',
                                                    borderColor: isInspected
                                                        ? TEASER_PALETTE.goldLight
                                                        : isCurrentDoor
                                                          ? TEASER_PALETTE.copperGlow
                                                          : isCompleted
                                                            ? 'rgba(200, 154, 84, 0.48)'
                                                            : 'rgba(200, 154, 84, 0.24)',
                                                }}
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() => setActiveStageNum(door.stageNumber)}
                                                    className="min-w-0 flex-1 cursor-pointer text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5CE85] rounded-lg"
                                                >
                                                    <div className="flex flex-wrap items-center gap-1 text-[10px] font-black">
                                                        <span
                                                            style={{
                                                                color: isCurrentDoor
                                                                    ? TEASER_PALETTE.copperGlow
                                                                    : isCompleted
                                                                      ? TEASER_PALETTE.goldLight
                                                                      : 'rgba(231, 240, 234, 0.72)',
                                                            }}
                                                        >
                                                            {door.doorLabel} · {formatDoorStatusLabel(door.status)}
                                                        </span>
                                                    </div>

                                                    <div
                                                        className="mt-0.5 truncate text-xs font-black sm:text-[13px]"
                                                        style={{
                                                            color: isLocked
                                                                ? 'rgba(250, 248, 242, 0.84)'
                                                                : TEASER_PALETTE.creamSurface,
                                                        }}
                                                    >
                                                        {door.title}
                                                    </div>

                                                    <div
                                                        className="mt-0.5 line-clamp-1 text-[10.5px] leading-5"
                                                        style={{
                                                            color: isLocked
                                                                ? 'rgba(231, 240, 234, 0.58)'
                                                                : TEASER_PALETTE.textSecondary,
                                                        }}
                                                    >
                                                        {door.deliverable}
                                                    </div>
                                                </button>

                                                <button
                                                    type="button"
                                                    data-testid={`roadmap-door-tick-${door.stageNumber}`}
                                                    aria-pressed={isMarked}
                                                    aria-label={
                                                        isMarked
                                                            ? `برداشتن تیک نشان در ${formatNumber(door.stageNumber)}: ${door.title}`
                                                            : `تیک نشان‌گذاری در ${formatNumber(door.stageNumber)}: ${door.title}`
                                                    }
                                                    title={isMarked ? 'نشان‌شده (کلیک برای برداشتن)' : 'تیک برای نشان‌گذاری این در'}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleTogglePortfolio(door.stageNumber);
                                                    }}
                                                    className="mt-0.5 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition-all hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5CE85]"
                                                    style={
                                                        isMarked
                                                            ? {
                                                                  backgroundColor: '#C9652B',
                                                                  borderColor: '#F5CE85',
                                                                  color: '#FAF8F2',
                                                              }
                                                            : {
                                                                  backgroundColor: 'rgba(6, 28, 20, 0.65)',
                                                                  borderColor: 'rgba(200, 154, 84, 0.58)',
                                                                  color: 'rgba(250, 248, 242, 0.45)',
                                                              }
                                                    }
                                                >
                                                    <Check
                                                        className={`size-4 ${isMarked ? 'opacity-100' : 'opacity-45'}`}
                                                        strokeWidth={isMarked ? 2.8 : 2}
                                                        aria-hidden
                                                    />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </nav>

                        {/* 2. Focused Active Arched Doorway Detail Card (6 Cols, Sticky on Desktop) */}
                        <article
                            ref={detailCardRef}
                            data-testid="roadmap-walk-card"
                            onTouchStart={handleWalkTouchStart}
                            onTouchEnd={handleWalkTouchEnd}
                            className="scroll-mt-32 overflow-hidden rounded-t-[2rem] rounded-b-3xl border-2 lg:sticky lg:top-32 lg:col-span-6"
                            style={{
                                backgroundColor: '#FFFFFF',
                                borderColor: '#C89A54',
                            }}
                        >
                            {/* Corridor Progress Hairline */}
                            <div className="h-1.5 w-full" style={{ backgroundColor: 'rgba(11, 47, 34, 0.14)' }}>
                                <div
                                    className="h-full transition-all duration-300"
                                    style={{
                                        width: `${progressPercent}%`,
                                        backgroundColor: '#C9652B',
                                    }}
                                />
                            </div>

                            {/* Emerald Arched Door Lintel */}
                            <div
                                className="relative overflow-hidden border-b p-5 md:p-7"
                                style={{
                                    backgroundColor: '#0B2F22',
                                    borderColor: 'rgba(200, 154, 84, 0.45)',
                                    color: '#FAF8F2',
                                }}
                            >
                                {/* Subtle Arched Doorway Line Art on Left */}
                                <svg
                                    aria-hidden="true"
                                    viewBox="0 0 120 120"
                                    className="pointer-events-none absolute top-3 left-4 hidden h-24 w-24 opacity-35 sm:block"
                                >
                                    <path
                                        d="M 18 116 L 18 54 Q 18 16 60 10 Q 102 16 102 54 L 102 116"
                                        fill="none"
                                        stroke="#C89A54"
                                        strokeWidth="1.6"
                                    />
                                    <circle cx="84" cy="76" r="4" fill="#C9652B" />
                                </svg>

                                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                                    <span
                                        data-testid="roadmap-walk-counter"
                                        className="font-black tabular-nums"
                                        style={{ color: '#F5CE85' }}
                                    >
                                        {formatRoadmapWalkCounter(clampedStageNum, totalStages)} ·{' '}
                                        {activeDoorStatus === 'completed'
                                            ? 'گشوده و تأییدشده'
                                            : activeDoorStatus === 'current'
                                              ? 'در فعلی'
                                              : 'بسته · پیش‌رو'}
                                    </span>
                                    <span
                                        data-testid="roadmap-walk-phase-badge"
                                        style={{ color: '#DCE6DF' }}
                                    >
                                        فاز {formatNumber(activePhase.number)} از ۶ · {activePhase.title} · پیشرفت مسیر {progress.progressSummaryLabel}
                                    </span>
                                </div>

                                <h2
                                    data-testid="roadmap-walk-stage-title"
                                    className="relative z-10 mt-3 text-xl font-black leading-snug sm:text-2xl lg:text-3xl"
                                    style={{ color: '#FAF8F2' }}
                                >
                                    {activeStage.title}
                                </h2>

                                <p
                                    data-testid="roadmap-walk-goal"
                                    className="relative z-10 mt-2 max-w-3xl text-xs leading-7 sm:text-sm"
                                    style={{ color: '#DCE6DF' }}
                                >
                                    {activeStage.goal}
                                </p>
                            </div>

                            {/* Door Contents: Role-Prioritized Reading Order (Zero Omission) */}
                            <div className="space-y-4 p-5 md:p-7">
                                {visitorRole === 'parent' ? parentCoachBlock : questionActivityBlock}

                                {/* Expected Output + Honest Bookmark Action */}
                                <div
                                    className="rounded-2xl border p-4 sm:p-5"
                                    style={{
                                        backgroundColor: isActiveInPortfolio ? 'rgba(11, 47, 34, 0.06)' : '#FAF8F2',
                                        borderColor: '#C9652B',
                                    }}
                                >
                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="flex items-start gap-3">
                                            <Briefcase
                                                className="mt-0.5 size-5 shrink-0 text-[#C9652B]"
                                                aria-hidden
                                            />
                                            <div className="min-w-0">
                                                <span className="block text-xs font-black" style={{ color: '#C9652B' }}>
                                                    خروجی مورد انتظار این در ({activeDoorMeta.portfolioCategory})
                                                </span>
                                                <strong
                                                    data-testid="roadmap-walk-deliverable"
                                                    className="mt-1 block text-sm font-black leading-7 sm:text-base"
                                                    style={{ color: '#0B2F22' }}
                                                >
                                                    {activeStage.deliverable}
                                                </strong>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            data-testid="add-to-portfolio-bag-btn"
                                            aria-pressed={isActiveInPortfolio}
                                            onClick={() => handleTogglePortfolio(clampedStageNum)}
                                            className="inline-flex min-h-[46px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-black transition hover:opacity-92"
                                            style={
                                                isActiveInPortfolio
                                                    ? {
                                                          backgroundColor: '#0B2F22',
                                                          color: '#FAF8F2',
                                                      }
                                                    : {
                                                          backgroundColor: '#C9652B',
                                                          color: '#FAF8F2',
                                                      }
                                            }
                                        >
                                            {isActiveInPortfolio ? (
                                                <>
                                                    <BookmarkCheck className="size-4 shrink-0 text-[#F5CE85]" aria-hidden />
                                                    <span>نشان‌شده در کیف (برداشتن نشان)</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Bookmark className="size-4 shrink-0" aria-hidden />
                                                    <span>نشان‌کردن این خروجی مورد انتظار</span>
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {visitorRole === 'parent' ? questionActivityBlock : parentCoachBlock}

                                {/* Step Controls: Prev / Full Map / Next */}
                                <div
                                    className="flex flex-wrap items-center justify-between gap-3 border-t pt-4"
                                    style={{ borderColor: 'rgba(11, 47, 34, 0.14)' }}
                                >
                                    <button
                                        type="button"
                                        data-testid="roadmap-walk-prev"
                                        disabled={clampedStageNum <= 1}
                                        onClick={() => goStep(-1)}
                                        className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl border px-5 py-2.5 text-xs font-black transition disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
                                        style={{
                                            backgroundColor: '#FAF8F2',
                                            borderColor: 'rgba(11, 47, 34, 0.24)',
                                            color: '#0B2F22',
                                        }}
                                    >
                                        <ArrowRight className="size-4" aria-hidden />
                                        <span>در قبلی</span>
                                    </button>

                                    <button
                                        type="button"
                                        data-testid="roadmap-walk-open-full-list"
                                        onClick={() => setViewMode('list')}
                                        className="min-h-[44px] cursor-pointer text-xs font-black underline-offset-4 hover:underline"
                                        style={{ color: '#C9652B' }}
                                    >
                                        کل نقشه را ببین (همهٔ ۱۲ در در ۶ فاز)
                                    </button>

                                    <button
                                        type="button"
                                        data-testid="roadmap-walk-next"
                                        disabled={clampedStageNum >= totalStages}
                                        onClick={() => goStep(1)}
                                        className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-black transition hover:opacity-92 disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
                                        style={{
                                            backgroundColor: '#0B2F22',
                                            color: '#FAF8F2',
                                        }}
                                    >
                                        <span>در بعدی</span>
                                        <ArrowLeft className="size-4" aria-hidden />
                                    </button>
                                </div>
                            </div>
                        </article>
                    </section>
                ) : (
                    /* ═══════════════════════════════════════════════════════════════════
                       FULL 6-PHASE / 12-STAGE MAP VIEW («کل نقشه را ببین»)
                       Exact approved 12 stages in 6 phases & deliverables preserved intact
                       ═══════════════════════════════════════════════════════════════════ */
                    <div data-testid="roadmap-full-list-view">
                        <section
                            aria-label="فیلتر ۶ فاز نقشهٔ رشد"
                            className="rounded-3xl border p-5 md:p-6"
                            style={{
                                backgroundColor: '#FFFFFF',
                                borderColor: 'rgba(11, 47, 34, 0.18)',
                            }}
                        >
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                <div>
                                    <div className="text-xs font-black" style={{ color: '#C9652B' }}>
                                        نمای یکجای نقشه · ۶ فاز و ۱۲ در
                                    </div>
                                    <h2 className="mt-1 text-lg font-black md:text-xl" style={{ color: '#0B2F22' }}>
                                        کل نقشهٔ دورهٔ «{MAIN_COURSE_TITLE}»
                                    </h2>
                                </div>

                                <div
                                    role="tablist"
                                    aria-label="فیلتر فازهای نقشهٔ راه"
                                    className="flex flex-wrap gap-2"
                                >
                                    <button
                                        type="button"
                                        role="tab"
                                        aria-selected={selectedPhase === 'all'}
                                        data-testid="roadmap-phase-filter-all"
                                        onClick={() => setSelectedPhase('all')}
                                        className="min-h-[42px] cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-black transition-colors"
                                        style={
                                            selectedPhase === 'all'
                                                ? {
                                                      backgroundColor: '#0B2F22',
                                                      borderColor: '#C9652B',
                                                      color: '#FAF8F2',
                                                  }
                                                : {
                                                      backgroundColor: '#FAF8F2',
                                                      borderColor: 'rgba(11, 47, 34, 0.2)',
                                                      color: '#0B2F22',
                                                  }
                                        }
                                    >
                                        همهٔ ۶ فاز ({formatNumber(stages.length)} در)
                                    </button>
                                    {phases.map((phase) => {
                                        const isActive = selectedPhase === phase.number;
                                        return (
                                            <button
                                                key={phase.number}
                                                type="button"
                                                role="tab"
                                                aria-selected={isActive}
                                                data-testid={`roadmap-phase-filter-${phase.number}`}
                                                onClick={() => setSelectedPhase(phase.number)}
                                                className="min-h-[42px] cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-black transition-colors"
                                                style={
                                                    isActive
                                                        ? {
                                                              backgroundColor: '#0B2F22',
                                                              borderColor: '#C9652B',
                                                              color: '#FAF8F2',
                                                          }
                                                        : {
                                                              backgroundColor: '#FAF8F2',
                                                              borderColor: 'rgba(11, 47, 34, 0.2)',
                                                              color: '#0B2F22',
                                                          }
                                                }
                                            >
                                                فاز {formatNumber(phase.number)}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </section>

                        <div className="mt-8 space-y-10">
                            {groupedPhases.map(({ phase, stages: phaseStages }) => (
                                <section
                                    key={phase.number}
                                    data-testid={`roadmap-phase-section-${phase.number}`}
                                    className="space-y-5"
                                >
                                    <div
                                        className="rounded-2xl border p-5 md:p-6"
                                        style={{
                                            backgroundColor: '#0B2F22',
                                            borderColor: '#C89A54',
                                            color: '#FAF8F2',
                                        }}
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                                            <span style={{ color: '#F5CE85' }}>
                                                فاز {formatNumber(phase.number)} از ۶
                                            </span>
                                            <span style={{ color: '#DCE6DF' }}>
                                                {formatNumber(phaseStages.length)} در عملی
                                            </span>
                                        </div>
                                        <h3 className="mt-1.5 text-xl font-black md:text-2xl" style={{ color: '#FAF8F2' }}>
                                            {phase.title}
                                        </h3>
                                        <p className="mt-2 max-w-3xl text-xs leading-7 sm:text-sm" style={{ color: '#DCE6DF' }}>
                                            {phase.description}
                                        </p>
                                    </div>

                                    <div className="grid gap-5 md:grid-cols-2">
                                        {phaseStages.map((stage) => {
                                            const doorMeta = getCorridorDoorMeta(stage.stageNumber);
                                            const marked = portfolioIds.includes(stage.stageNumber);
                                            const doorStatus: DoorProgressStatus =
                                                doorStatusMap.get(stage.stageNumber) ?? 'locked';
                                            return (
                                                <article
                                                    key={stage.stageNumber}
                                                    data-testid={`roadmap-stage-card-${stage.stageNumber}`}
                                                    data-door-status={doorStatus}
                                                    data-door-bookmarked={marked ? 'true' : 'false'}
                                                    className="flex flex-col justify-between rounded-2xl border p-5 sm:p-6"
                                                    style={{
                                                        backgroundColor: '#FFFFFF',
                                                        borderColor:
                                                            doorStatus === 'current'
                                                                ? '#C9652B'
                                                                : doorStatus === 'completed'
                                                                  ? '#C89A54'
                                                                  : 'rgba(11, 47, 34, 0.18)',
                                                    }}
                                                >
                                                    <div className="space-y-3">
                                                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                                                            <span style={{ color: '#C9652B' }}>
                                                                {doorMeta.doorLabel} · مرحلهٔ {formatNumber(stage.stageNumber)}
                                                            </span>
                                                            <div className="flex items-center gap-2">
                                                                <span
                                                                    data-testid={`roadmap-stage-${stage.stageNumber}-status`}
                                                                    className="rounded-lg border px-2 py-0.5 text-[11px] font-black"
                                                                    style={
                                                                        doorStatus === 'current'
                                                                            ? {
                                                                                  backgroundColor: '#C9652B',
                                                                                  borderColor: '#C9652B',
                                                                                  color: '#FAF8F2',
                                                                              }
                                                                            : doorStatus === 'completed'
                                                                              ? {
                                                                                    backgroundColor: '#0B2F22',
                                                                                    borderColor: '#C89A54',
                                                                                    color: '#F5CE85',
                                                                                }
                                                                              : {
                                                                                    backgroundColor: '#FAF8F2',
                                                                                    borderColor: 'rgba(11, 47, 34, 0.18)',
                                                                                    color: '#355446',
                                                                                }
                                                                    }
                                                                >
                                                                    {formatDoorStatusLabel(doorStatus)}
                                                                </span>
                                                                <span
                                                                    data-testid={`roadmap-stage-${stage.stageNumber}-phase`}
                                                                    style={{ color: '#355446' }}
                                                                >
                                                                    فاز {formatNumber(stage.phaseNumber)}
                                                                </span>
                                                                <button
                                                                    type="button"
                                                                    data-testid={`roadmap-list-door-tick-${stage.stageNumber}`}
                                                                    aria-pressed={marked}
                                                                    aria-label={
                                                                        marked
                                                                            ? `برداشتن تیک نشان در ${formatNumber(stage.stageNumber)}`
                                                                            : `تیک نشان‌گذاری در ${formatNumber(stage.stageNumber)}`
                                                                    }
                                                                    onClick={() => handleTogglePortfolio(stage.stageNumber)}
                                                                    className="flex size-8 cursor-pointer items-center justify-center rounded-xl border transition-all hover:border-[#C9652B]"
                                                                    style={
                                                                        marked
                                                                            ? {
                                                                                  backgroundColor: '#C9652B',
                                                                                  borderColor: '#C9652B',
                                                                                  color: '#FAF8F2',
                                                                              }
                                                                            : {
                                                                                  backgroundColor: '#FAF8F2',
                                                                                  borderColor: 'rgba(11, 47, 34, 0.22)',
                                                                                  color: 'rgba(11, 47, 34, 0.45)',
                                                                              }
                                                                    }
                                                                >
                                                                    <Check className="size-4" strokeWidth={marked ? 2.8 : 2} aria-hidden />
                                                                </button>
                                                            </div>
                                                        </div>

                                                        <h4 className="text-lg font-black" style={{ color: '#0B2F22' }}>
                                                            {stage.title}
                                                        </h4>

                                                        <p className="text-xs leading-6 sm:text-sm" style={{ color: '#2E4E40' }}>
                                                            <strong className="font-black" style={{ color: '#0B2F22' }}>
                                                                پرسش:
                                                            </strong>{' '}
                                                            {doorMeta.question}
                                                        </p>

                                                        <p className="text-xs leading-6" style={{ color: '#355446' }}>
                                                            <strong className="font-black" style={{ color: '#0B2F22' }}>
                                                                تمرین:
                                                            </strong>{' '}
                                                            {doorMeta.activity}
                                                        </p>

                                                        <p className="text-xs leading-6" style={{ color: '#355446' }}>
                                                            <strong className="font-black" style={{ color: '#0B2F22' }}>
                                                                نقش والد و کوچ:
                                                            </strong>{' '}
                                                            {doorMeta.parentRole} · {doorMeta.coachRole}
                                                        </p>
                                                    </div>

                                                    <div className="mt-5 space-y-3">
                                                        <div
                                                            className="rounded-xl border p-3.5"
                                                            style={{
                                                                backgroundColor: '#FAF8F2',
                                                                borderColor: 'rgba(201, 101, 43, 0.45)',
                                                            }}
                                                        >
                                                            <span className="block text-[11px] font-black" style={{ color: '#C9652B' }}>
                                                                خروجی مورد انتظار:
                                                            </span>
                                                            <span
                                                                data-testid={`roadmap-stage-${stage.stageNumber}-deliverable`}
                                                                className="mt-0.5 block text-sm font-black leading-6"
                                                                style={{ color: '#0B2F22' }}
                                                            >
                                                                {stage.deliverable}
                                                            </span>
                                                        </div>

                                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => handleTogglePortfolio(stage.stageNumber)}
                                                                className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-black transition"
                                                                style={
                                                                    marked
                                                                        ? { backgroundColor: '#0B2F22', color: '#FAF8F2' }
                                                                        : { backgroundColor: '#C9652B', color: '#FAF8F2' }
                                                                }
                                                            >
                                                                {marked ? (
                                                                    <BookmarkCheck className="size-3.5 text-[#F5CE85]" aria-hidden />
                                                                ) : (
                                                                    <Bookmark className="size-3.5" aria-hidden />
                                                                )}
                                                                <span>{marked ? 'نشان‌شده در کیف' : 'نشان‌کردن خروجی مورد انتظار'}</span>
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setActiveStageNum(stage.stageNumber);
                                                                    setViewMode('walk');
                                                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                                                }}
                                                                className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 text-xs font-black hover:underline"
                                                                style={{ color: '#0B2F22' }}
                                                            >
                                                                <DoorOpen className="size-3.5 text-[#C9652B]" aria-hidden />
                                                                <span>باز کردن این در</span>
                                                            </button>
                                                        </div>
                                                    </div>
                                                </article>
                                            );
                                        })}
                                    </div>
                                </section>
                            ))}
                        </div>
                    </div>
                )}

                {/* Corridor-Specific Invitation Footer (Unique Copy, No Repetitive Boilerplate) */}
                <div
                    className="mt-8 flex flex-col justify-between gap-4 rounded-2xl border p-5 md:flex-row md:items-center"
                    style={{
                        backgroundColor: '#FFFFFF',
                        borderColor: 'rgba(11, 47, 34, 0.18)',
                    }}
                >
                    <p className="max-w-2xl text-xs leading-7 sm:text-sm" style={{ color: '#274639' }}>
                        اگر می‌خواهید بدانید کدام درِ این راهرو برای شرایط امروز نوجوان مناسب‌تر است، در گفت‌وگوی ارزیابی ترتیب شروع را دقیق‌تر تنظیم می‌کنیم.
                    </p>
                    <Link
                        href={ASSESSMENT_SESSION_CTA.href}
                        className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition hover:opacity-92"
                        style={{ backgroundColor: '#C9652B', color: '#FAF8F2' }}
                    >
                        <CalendarCheck2 className="size-4 shrink-0" aria-hidden />
                        <span>{ASSESSMENT_SESSION_CTA.label}</span>
                    </Link>
                </div>
            </div>

            <PublicNextRoomBar currentPath="/curriculum-roadmap" />
        </div>
    );
}

CurriculumRoadmap.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
