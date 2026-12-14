import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
    ChevronLeft,
    ChevronRight,
    DoorOpen,
    Pause,
    Play,
} from 'lucide-react';
import {
    Suspense,
    lazy,
    useCallback,
    useEffect,
    useRef,
    useState,
    type MouseEvent,
    type TouchEvent,
} from 'react';
import { formatNumber } from '@/lib/format';
import {
    CINEMATIC_TEASER_SCENES,
    MANSION_BRAND_TITLE,
    TEASER_TOTAL_SCENES,
    consumeWheelGestureEvent,
    createWheelGestureState,
    getTeaserSceneDurationMs,
    normalizeWheelDeltaPx,
    resolveTeaserKeyboardAction,
    resolveTeaserSurfaceTapDelta,
    stepTeaserScene,
    type MansionVisitorRole,
} from '@/lib/mansionRooms';
import { SceneDoorway } from './Teaser/SceneDoorway';
import { TeaserCinemaAtmosphere } from './Teaser/TeaserCinemaAtmosphere';
import { TeaserEditorialOverlay } from './Teaser/TeaserEditorialOverlay';
import {
    TEASER_CAMERA_KEYFRAMES,
    TEASER_EASE,
    TEASER_INTERACTION,
    TEASER_PALETTE,
    type TeaserSceneIndex,
    type TeaserViewportMode,
} from './Teaser/teaserTokens';

const loadSceneCorridor = () => import('./Teaser/SceneCorridor');
const loadSceneWorkshop = () => import('./Teaser/SceneWorkshop');
const loadSceneVeranda = () => import('./Teaser/SceneVeranda');
const loadSceneFutureRoom = () => import('./Teaser/SceneFutureRoom');

const SceneCorridor = lazy(() =>
    loadSceneCorridor().then((mod) => ({ default: mod.SceneCorridor }))
);
const SceneWorkshop = lazy(() =>
    loadSceneWorkshop().then((mod) => ({ default: mod.SceneWorkshop }))
);
const SceneVeranda = lazy(() =>
    loadSceneVeranda().then((mod) => ({ default: mod.SceneVeranda }))
);
const SceneFutureRoom = lazy(() =>
    loadSceneFutureRoom().then((mod) => ({ default: mod.SceneFutureRoom }))
);

interface CinematicTeaserProps {
    prefersReducedMotion: boolean;
    onSelectRole: (role: MansionVisitorRole) => void;
    onEnterDirect: () => void;
    onSkip: () => void;
    onReachFinale?: () => void;
}

function readSyncReducedMotion(): boolean {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
        return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function readSyncViewportMode(): TeaserViewportMode {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
        return 'desktop';
    }
    return window.matchMedia('(max-width: 767px)').matches ? 'mobile' : 'desktop';
}

function readSyncLowPowerDevice(): boolean {
    if (typeof navigator === 'undefined') return false;
    const cores = navigator.hardwareConcurrency;
    const navWithConnection = navigator as Navigator & { connection?: { saveData?: boolean } };
    const saveData = Boolean(navWithConnection.connection?.saveData);
    return saveData || (typeof cores === 'number' && cores > 0 && cores <= 4);
}

interface DollyCustom {
    dir: 1 | -1;
    reduced: boolean;
}

const CAMERA_DOLLY_VARIANTS = {
    enter: ({ dir, reduced }: DollyCustom) =>
        reduced
            ? { opacity: 1, scale: 1, x: '0%' }
            : {
                  opacity: 0.18,
                  scale: dir > 0 ? 0.86 : 1.18,
                  x: dir > 0 ? '1.6%' : '-1.6%',
              },
    center: {
        opacity: 1,
        scale: 1,
        x: '0%',
    },
    exit: ({ dir, reduced }: DollyCustom) =>
        reduced
            ? { opacity: 0, scale: 1, x: '0%' }
            : {
                  opacity: 0,
                  scale: dir > 0 ? 1.24 : 0.86,
                  x: dir > 0 ? '-1.8%' : '1.8%',
              },
};

/**
 * Full-Bleed 6-Scene Architectural Entrance Film for «عمارت رشد»
 *
 * - Continuous camera spine: Scenes 1–2 share the 3D double-leaf doorway layer while
 *   Scenes 2–6 connect via directional walk-through dolly transitions (`scale` push-in /
 *   pull-out anchored to each room's portal vanishing point) + persistent traveling light core
 *   + threshold halation bloom + lightweight static film grain.
 * - Timestamp-enforced wheel gesture latch (`consumeWheelGestureEvent`): guarantees any
 *   continuous scroll gesture — even multi-second spaced-out wheel ticks — advances at most
 *   ONE scene until genuine scroll stillness (`750ms`) elapses.
 */
export function CinematicTeaser({
    prefersReducedMotion,
    onSelectRole,
    onEnterDirect,
    onSkip,
    onReachFinale,
}: CinematicTeaserProps) {
    const [mediaReduced, setMediaReduced] = useState<boolean>(() => readSyncReducedMotion());
    const [viewportMode, setViewportMode] = useState<TeaserViewportMode>(() => readSyncViewportMode());
    const [lowPowerDevice] = useState<boolean>(() => readSyncLowPowerDevice());
    const [isTabHidden, setIsTabHidden] = useState<boolean>(() =>
        typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false
    );
    const effectiveReduced = prefersReducedMotion || mediaReduced;
    const lightweightMode = viewportMode === 'mobile' || effectiveReduced || lowPowerDevice;

    const [scene, setScene] = useState<TeaserSceneIndex>(1);
    const [travelDir, setTravelDir] = useState<1 | -1>(1);
    const [transitionPulseId, setTransitionPulseId] = useState<number>(0);
    const [autoplayActive, setAutoplayActive] = useState<boolean>(() => !effectiveReduced);
    const [hasInteracted, setHasInteracted] = useState<boolean>(false);

    const rootRef = useRef<HTMLElement | null>(null);
    const sceneRef = useRef<TeaserSceneIndex>(scene);
    const transitionLockUntilRef = useRef<number>(0);
    const wheelStateRef = useRef(createWheelGestureState());
    const touchStartRef = useRef<{ x: number; y: number } | null>(null);
    const suppressNextClickRef = useRef<boolean>(false);

    useEffect(() => {
        sceneRef.current = scene;
    }, [scene]);

    // Subscribe to live viewport, reduced-motion, and document visibility
    useEffect(() => {
        if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
        const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        const mqMobile = window.matchMedia('(max-width: 767px)');

        const syncReduced = () => setMediaReduced(mqReduced.matches);
        const syncMobile = () => setViewportMode(mqMobile.matches ? 'mobile' : 'desktop');
        const syncVisibility = () => {
            if (typeof document !== 'undefined') {
                setIsTabHidden(document.visibilityState === 'hidden');
            }
        };

        syncReduced();
        syncMobile();
        syncVisibility();
        mqReduced.addEventListener('change', syncReduced);
        mqMobile.addEventListener('change', syncMobile);
        document.addEventListener('visibilitychange', syncVisibility);
        return () => {
            mqReduced.removeEventListener('change', syncReduced);
            mqMobile.removeEventListener('change', syncMobile);
            document.removeEventListener('visibilitychange', syncVisibility);
        };
    }, []);

    // Never autoplay under reduced motion
    useEffect(() => {
        if (effectiveReduced) {
            setAutoplayActive(false);
        }
    }, [effectiveReduced]);

    // Gently preload upcoming lazy scene chunks after first paint so transitions stay seamless
    useEffect(() => {
        if (typeof window === 'undefined') return;
        const preloadNext = () => {
            if (scene <= 2) {
                void loadSceneCorridor().catch(() => undefined);
            }
            if (scene === 2 || scene === 3) {
                void loadSceneWorkshop().catch(() => undefined);
            }
            if (scene === 3 || scene === 4) {
                void loadSceneVeranda().catch(() => undefined);
            }
            if (scene >= 4) {
                void loadSceneFutureRoom().catch(() => undefined);
            }
        };
        const timer = window.setTimeout(preloadNext, scene === 1 ? 700 : 120);
        return () => window.clearTimeout(timer);
    }, [scene]);

    // Persist seen status once the visitor reaches Scene 6
    useEffect(() => {
        if (scene === TEASER_TOTAL_SCENES) {
            onReachFinale?.();
        }
    }, [scene, onReachFinale]);

    const activeSceneDurationMs = getTeaserSceneDurationMs(scene);

    // Reading-load calibrated calm autoplay (stops on user interaction, Pause, or hidden tab)
    useEffect(() => {
        if (!autoplayActive || effectiveReduced || isTabHidden || scene >= TEASER_TOTAL_SCENES) {
            return;
        }
        const timer = window.setTimeout(() => {
            if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
                return;
            }
            setTravelDir(1);
            setTransitionPulseId((n) => n + 1);
            setScene((prev) => stepTeaserScene(prev, 1));
        }, activeSceneDurationMs);
        return () => window.clearTimeout(timer);
    }, [autoplayActive, effectiveReduced, isTabHidden, scene, activeSceneDurationMs]);

    const lockDuration = effectiveReduced
        ? TEASER_INTERACTION.transitionLockReducedMs
        : TEASER_INTERACTION.transitionLockMs;

    const commitSceneTransition = useCallback(
        (next: TeaserSceneIndex, dir: 1 | -1, userInitiated: boolean) => {
            const now = Date.now();
            transitionLockUntilRef.current = now + lockDuration;
            wheelStateRef.current.cooldownUntil = Math.max(
                wheelStateRef.current.cooldownUntil,
                now + lockDuration
            );
            setTravelDir(dir);
            if (!(sceneRef.current <= 2 && next <= 2)) {
                setTransitionPulseId((n) => n + 1);
            }
            if (userInitiated) {
                setHasInteracted(true);
                setAutoplayActive(false);
            }
            setScene(next);
        },
        [lockDuration]
    );

    const stepSingleScene = useCallback(
        (delta: -1 | 1, enforceLock = true) => {
            const now = Date.now();
            if (enforceLock && now < transitionLockUntilRef.current) {
                return false;
            }
            const current = sceneRef.current;
            const next = stepTeaserScene(current, delta);
            if (next === current) {
                return false;
            }
            commitSceneTransition(next, delta, true);
            return true;
        },
        [commitSceneTransition]
    );

    const goNext = useCallback(() => {
        stepSingleScene(1, false);
    }, [stepSingleScene]);

    const goPrev = useCallback(() => {
        stepSingleScene(-1, false);
    }, [stepSingleScene]);

    const jumpToScene = useCallback(
        (target: TeaserSceneIndex) => {
            const current = sceneRef.current;
            if (target === current) {
                setHasInteracted(true);
                setAutoplayActive(false);
                return;
            }
            commitSceneTransition(target, target > current ? 1 : -1, true);
        },
        [commitSceneTransition]
    );

    const handleTogglePlayPause = useCallback(() => {
        if (effectiveReduced) return;
        setHasInteracted(true);
        if (sceneRef.current >= TEASER_TOTAL_SCENES) {
            commitSceneTransition(1, -1, false);
            setAutoplayActive(true);
            return;
        }
        setAutoplayActive((prev) => !prev);
    }, [effectiveReduced, commitSceneTransition]);

    const handleReplay = useCallback(() => {
        setHasInteracted(true);
        commitSceneTransition(1, -1, false);
        setAutoplayActive(!effectiveReduced);
    }, [effectiveReduced, commitSceneTransition]);

    // Window-level non-passive wheel listener powered by timestamp-enforced gesture stillness latch
    useEffect(() => {
        if (typeof window === 'undefined') return;

        const onWheel = (e: globalThis.WheelEvent) => {
            if (e.ctrlKey || e.metaKey) return;
            e.preventDefault();
            const normalizedDelta = normalizeWheelDeltaPx(e.deltaY, e.deltaX, e.deltaMode);
            if (normalizedDelta !== 0) {
                setHasInteracted(true);
                setAutoplayActive(false);
            }
            const step = consumeWheelGestureEvent(
                wheelStateRef.current,
                normalizedDelta,
                Date.now(),
                {
                    silenceResetMs: TEASER_INTERACTION.wheelGestureSilenceMs,
                    transitionLockMs: lockDuration,
                    deltaThreshold: TEASER_INTERACTION.wheelDeltaThreshold,
                }
            );
            if (step !== 0) {
                stepSingleScene(step, true);
            }
        };

        window.addEventListener('wheel', onWheel, { passive: false });
        return () => window.removeEventListener('wheel', onWheel);
    }, [lockDuration, stepSingleScene]);

    // Full RTL keyboard navigation (never hijacks Space on interactive buttons/links)
    useEffect(() => {
        const onKeyDown = (e: globalThis.KeyboardEvent) => {
            if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;

            const target = e.target as HTMLElement | null;
            const isInteractiveTarget = Boolean(
                target?.closest('button, a, input, textarea, select, [role="tab"], [role="button"]')
            );
            const action = resolveTeaserKeyboardAction(e.key, isInteractiveTarget);
            if (!action) return;

            if (action.type === 'skip') {
                e.preventDefault();
                onSkip();
                return;
            }
            if (action.type === 'jump') {
                e.preventDefault();
                jumpToScene(action.scene);
                return;
            }
            if (action.type === 'step') {
                const current = sceneRef.current;
                const next = stepTeaserScene(current, action.delta);
                if (next !== current) {
                    e.preventDefault();
                    stepSingleScene(action.delta, true);
                }
            }
        };

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [jumpToScene, onSkip, stepSingleScene]);

    // Touch swipe (vertical or RTL horizontal); normal taps pass cleanly to handleSurfaceClick
    const handleTouchStart = (e: TouchEvent<HTMLElement>) => {
        const target = e.target as HTMLElement | null;
        if (target?.closest('button, a, [role="tab"], [data-teaser-interactive="true"]')) {
            touchStartRef.current = null;
            return;
        }
        const t = e.touches[0];
        if (!t) return;
        touchStartRef.current = { x: t.clientX, y: t.clientY };
    };

    const handleTouchEnd = (e: TouchEvent<HTMLElement>) => {
        const start = touchStartRef.current;
        const t = e.changedTouches[0];
        touchStartRef.current = null;
        if (!start || !t) return;

        const dx = t.clientX - start.x;
        const dy = t.clientY - start.y;

        let swipeDelta: -1 | 0 | 1 = 0;
        if (Math.abs(dy) >= Math.abs(dx) && Math.abs(dy) > TEASER_INTERACTION.swipeMinVerticalPx) {
            swipeDelta = dy < 0 ? 1 : -1;
        } else if (Math.abs(dx) > TEASER_INTERACTION.swipeMinHorizontalPx) {
            swipeDelta = dx > 0 ? 1 : -1;
        }

        if (swipeDelta !== 0) {
            suppressNextClickRef.current = true;
            window.setTimeout(() => {
                suppressNextClickRef.current = false;
            }, 350);
            stepSingleScene(swipeDelta, true);
        }
    };

    // Full-viewport empty-space click/tap handler (never interferes with buttons/cards/progress bar)
    const handleSurfaceClick = (e: MouseEvent<HTMLElement>) => {
        if (suppressNextClickRef.current) {
            suppressNextClickRef.current = false;
            return;
        }
        const target = e.target as HTMLElement | null;
        if (target?.closest('button, a, [role="tab"], [data-teaser-interactive="true"]')) {
            return;
        }

        const rect = e.currentTarget.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / Math.max(rect.width, 1);
        const delta = resolveTeaserSurfaceTapDelta(relX, sceneRef.current);
        if (delta !== 0) {
            stepSingleScene(delta, true);
        }
    };

    const activeSceneMeta = CINEMATIC_TEASER_SCENES[scene - 1] ?? CINEMATIC_TEASER_SCENES[0];
    const camera = TEASER_CAMERA_KEYFRAMES[scene];
    const focalOrigin = viewportMode === 'mobile' ? camera.originMobile : camera.originDesktop;
    const isFinale = scene === 6;
    const visualKey = scene <= 2 ? 'visual-door' : `visual-${scene}`;
    const dollyDuration = effectiveReduced ? 0 : 0.64;

    return (
        <MotionConfig reducedMotion={effectiveReduced ? 'always' : 'user'}>
            <section
                ref={rootRef}
                data-testid="mansion-threshold-screen"
                data-teaser-scene={scene}
                data-viewport-mode={viewportMode}
                data-autoplay={autoplayActive ? 'on' : 'paused'}
                data-reduced-motion={effectiveReduced ? 'true' : 'false'}
                aria-label="تیزر سینمایی ورود عمارت رشد"
                onClick={handleSurfaceClick}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="relative flex h-dvh min-h-[600px] w-full cursor-pointer flex-col justify-between overflow-hidden select-none"
                style={{
                    backgroundColor: TEASER_PALETTE.emeraldBase,
                    color: TEASER_PALETTE.textLight,
                }}
            >
                {/* ═══════════════════════════════════════════════════════════════
                    FULL-BLEED 16:9 DESKTOP / 9:16 MOBILE CONTINUOUS ARCHITECTURAL FILM
                    Directional walk-through camera dolly + persistent traveling light core.
                   ═══════════════════════════════════════════════════════════════ */}
                <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
                    <AnimatePresence initial={false} mode="sync" custom={{ dir: travelDir, reduced: effectiveReduced }}>
                        <motion.div
                            key={visualKey}
                            custom={{ dir: travelDir, reduced: effectiveReduced }}
                            variants={CAMERA_DOLLY_VARIANTS}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ duration: dollyDuration, ease: TEASER_EASE }}
                            data-testid={`teaser-visual-layer-${scene}`}
                            className="absolute inset-0 will-change-transform"
                            style={{ transformOrigin: focalOrigin }}
                        >
                            {scene <= 2 && (
                                <SceneDoorway
                                    isOpening={scene === 2}
                                    viewport={viewportMode}
                                    reduced={effectiveReduced}
                                    lightweight={lightweightMode}
                                    paused={isTabHidden || !autoplayActive}
                                />
                            )}
                            {scene >= 3 && (
                                <Suspense fallback={null}>
                                    {scene === 3 && (
                                        <SceneCorridor viewport={viewportMode} reduced={effectiveReduced} />
                                    )}
                                    {scene === 4 && (
                                        <SceneWorkshop viewport={viewportMode} reduced={effectiveReduced} />
                                    )}
                                    {scene === 5 && (
                                        <SceneVeranda viewport={viewportMode} reduced={effectiveReduced} />
                                    )}
                                    {scene === 6 && (
                                        <SceneFutureRoom viewport={viewportMode} reduced={effectiveReduced} />
                                    )}
                                </Suspense>
                            )}
                        </motion.div>
                    </AnimatePresence>

                    {/* Persistent World-Space Light Spine & Threshold Depth (GPU Transform Only) */}
                    <TeaserCinemaAtmosphere
                        scene={scene}
                        viewport={viewportMode}
                        reduced={effectiveReduced}
                        lightweight={lightweightMode}
                        paused={isTabHidden || !autoplayActive}
                        transitionPulseId={transitionPulseId}
                    />
                </div>

                {/* Minimal Top Cinema Chrome: Brand Wordmark + Always-Visible «رد کردن تیزر» */}
                <header
                    data-teaser-interactive="true"
                    className="container-site relative z-20 flex h-14 w-full shrink-0 cursor-default items-center justify-between gap-3 pt-2 sm:h-16"
                >
                    <div
                        className="inline-flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-black sm:text-sm"
                        style={{
                            backgroundColor: 'rgba(4, 20, 14, 0.56)',
                            color: TEASER_PALETTE.textLight,
                        }}
                    >
                        <DoorOpen className="size-4 text-[#F7DCA0]" aria-hidden />
                        <span>{MANSION_BRAND_TITLE}</span>
                    </div>

                    <button
                        type="button"
                        data-testid="skip-narrative-btn"
                        onClick={onSkip}
                        className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-black transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7DCA0]"
                        style={{
                            borderColor: 'rgba(247, 220, 160, 0.58)',
                            backgroundColor: 'rgba(4, 20, 14, 0.72)',
                            color: TEASER_PALETTE.textLight,
                        }}
                    >
                        <span>رد کردن تیزر</span>
                    </button>
                </header>

                {/* Per-Scene Asymmetric Editorial Overlay + Scene 6 Single Primary Choice */}
                <TeaserEditorialOverlay
                    scene={scene}
                    sceneMeta={activeSceneMeta}
                    reduced={effectiveReduced}
                    onSelectRole={onSelectRole}
                    onEnterDirect={onEnterDirect}
                    onReplay={handleReplay}
                />

                {/* Bottom Cinema Controls: Subtle Hint + 6-Scene Progress Bar + Visible Pause/Resume + Prev/Next */}
                <footer
                    data-teaser-interactive="true"
                    className="container-site relative z-20 w-full shrink-0 cursor-default pb-3 pt-1 sm:pb-4"
                >
                    <div
                        className="mx-auto max-w-3xl rounded-2xl border px-3 py-2 sm:px-4 sm:py-2"
                        style={{
                            backgroundColor: 'rgba(4, 20, 14, 0.9)',
                            borderColor: 'rgba(247, 220, 160, 0.14)',
                        }}
                    >
                        {/* Subtle Tap / Scroll Whisper Hint (Scene 1 before first interaction) */}
                        {scene === 1 && !hasInteracted && (
                            <p
                                data-testid="teaser-interaction-hint"
                                className="mb-1 text-center text-[11px] font-bold tracking-wide"
                                style={{ color: TEASER_PALETTE.textGoldAccessible }}
                            >
                                برای رفتن به صحنهٔ بعد ضربه بزنید، اسکرول کنید یا با کلیدهای جهت‌نما حرکت کنید
                            </p>
                        )}

                        {/* 6 Interactive Progress Segments (Calibrated to Per-Scene Reading Load) */}
                        <div
                            data-testid="teaser-progress-bar"
                            role="tablist"
                            aria-label="نوار پیشرفت شش صحنهٔ تیزر"
                            className="grid grid-cols-6 gap-2"
                        >
                            {CINEMATIC_TEASER_SCENES.map((item) => {
                                const isActive = item.number === scene;
                                const isPast = item.number < scene;

                                return (
                                    <button
                                        key={item.number}
                                        type="button"
                                        role="tab"
                                        aria-selected={isActive}
                                        aria-label={`صحنهٔ ${formatNumber(item.number)} از ۶`}
                                        data-testid={`teaser-progress-scene-${item.number}`}
                                        onClick={() => jumpToScene(item.number)}
                                        className="group flex min-h-[32px] cursor-pointer items-center py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7DCA0]"
                                    >
                                        <span
                                            className="relative block h-1.5 w-full overflow-hidden rounded-full"
                                            style={{ backgroundColor: 'rgba(250, 248, 242, 0.24)' }}
                                        >
                                            {isPast && (
                                                <span
                                                    className="absolute inset-0 rounded-full"
                                                    style={{ backgroundColor: TEASER_PALETTE.goldMid }}
                                                />
                                            )}
                                            {isActive && (
                                                <motion.span
                                                    key={`fill-${scene}-${autoplayActive ? 'auto' : 'manual'}`}
                                                    className="absolute inset-y-0 right-0 rounded-full"
                                                    style={{
                                                        backgroundColor: autoplayActive
                                                            ? TEASER_PALETTE.goldLight
                                                            : TEASER_PALETTE.copperGlow,
                                                        width: '100%',
                                                        transformOrigin: 'right center',
                                                    }}
                                                    initial={
                                                        autoplayActive && !effectiveReduced && scene < 6
                                                            ? { scaleX: 0 }
                                                            : { scaleX: 1 }
                                                    }
                                                    animate={{ scaleX: 1 }}
                                                    transition={
                                                        autoplayActive && !effectiveReduced && scene < 6
                                                            ? {
                                                                  duration: activeSceneDurationMs / 1000,
                                                                  ease: 'linear',
                                                              }
                                                            : { duration: 0.15 }
                                                    }
                                                />
                                            )}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Scene Counter + Visible Pause/Resume Toggle + High-Contrast Prev/Next */}
                        <div
                            className="mt-0.5 flex items-center justify-between gap-2 text-xs font-bold"
                            style={{ color: TEASER_PALETTE.textLight }}
                        >
                            {scene > 1 ? (
                                <button
                                    type="button"
                                    data-testid="teaser-prev-btn"
                                    onClick={goPrev}
                                    className="inline-flex min-h-[36px] min-w-[68px] cursor-pointer items-center justify-start gap-1 rounded-lg px-2 transition hover:text-[#F7DCA0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7DCA0]"
                                    style={{
                                        backgroundColor: 'transparent',
                                        borderColor: 'transparent',
                                        color: TEASER_PALETTE.textLight,
                                    }}
                                >
                                    <ChevronRight className="size-4 shrink-0" aria-hidden />
                                    <span>قبلی</span>
                                </button>
                            ) : (
                                <span className="min-w-[68px]" aria-hidden="true" />
                            )}

                            <div className="flex items-center gap-2.5">
                                <span
                                    className="tabular-nums text-xs font-bold"
                                    style={{ color: TEASER_PALETTE.textGoldAccessible }}
                                >
                                    صحنهٔ {formatNumber(scene)} از ۶
                                </span>

                                {!effectiveReduced && !isFinale && (
                                    <button
                                        type="button"
                                        data-testid="teaser-play-pause-btn"
                                        onClick={handleTogglePlayPause}
                                        aria-label={autoplayActive ? 'توقف پخش خودکار تیزر' : 'ادامهٔ پخش خودکار تیزر'}
                                        className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-black transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7DCA0]"
                                        style={{
                                            borderColor: 'rgba(247, 220, 160, 0.48)',
                                            backgroundColor: 'rgba(11, 47, 34, 0.82)',
                                            color: TEASER_PALETTE.textLight,
                                        }}
                                    >
                                        {autoplayActive ? (
                                            <>
                                                <Pause className="size-3 shrink-0 text-[#F7DCA0]" aria-hidden />
                                                <span>توقف</span>
                                            </>
                                        ) : (
                                            <>
                                                <Play className="size-3 shrink-0 text-[#F7DCA0]" aria-hidden />
                                                <span>ادامه</span>
                                            </>
                                        )}
                                    </button>
                                )}
                            </div>

                            {!isFinale ? (
                                <button
                                    type="button"
                                    data-testid="teaser-next-btn"
                                    onClick={goNext}
                                    className="inline-flex min-h-[36px] min-w-[68px] cursor-pointer items-center justify-end gap-1 rounded-lg px-2 transition hover:text-[#F7DCA0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7DCA0]"
                                    style={{
                                        backgroundColor: 'transparent',
                                        borderColor: 'transparent',
                                        color: TEASER_PALETTE.textLight,
                                    }}
                                >
                                    <span>بعدی</span>
                                    <ChevronLeft className="size-4 shrink-0" aria-hidden />
                                </button>
                            ) : (
                                <span className="min-w-[68px]" aria-hidden="true" />
                            )}
                        </div>
                    </div>
                </footer>
            </section>
        </MotionConfig>
    );
}

export default CinematicTeaser;
