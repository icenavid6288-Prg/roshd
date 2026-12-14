import { Link } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, DoorOpen, RotateCcw, User, Users } from 'lucide-react';
import {
    ASSESSMENT_SESSION_CTA,
    type CinematicTeaserScene,
    type MansionVisitorRole,
} from '@/lib/mansionRooms';
import { TEASER_EASE, TEASER_PALETTE, type TeaserSceneIndex } from './teaserTokens';

interface TeaserEditorialOverlayProps {
    scene: TeaserSceneIndex;
    sceneMeta: CinematicTeaserScene;
    reduced: boolean;
    onSelectRole: (role: MansionVisitorRole) => void;
    onEnterDirect: () => void;
    onReplay: () => void;
}

/**
 * Editorial Typography & Finale Action Layer with Per-Scene Unique Composition
 *
 * Breaks the repetitive "top-badge / center-icon / bottom-title" slide pattern:
 * - Scene 1: Lower-third over stone threshold plinth with concrete teen identity hook.
 * - Scene 2: Center-low cinematic manifesto emerging from the opening golden doorway.
 * - Scene 3: Desktop right-third editorial framing beside off-center receding corridor; Mobile upper band.
 * - Scene 4: Desktop upper-right atelier wall framing above/beside workbench; Mobile upper studio wall.
 * - Scene 5: Desktop right-anchored lantern sanctuary beside diagonal morning sunbeams; Mobile lower-mid stone band.
 * - Scene 6: Desktop right-half alcove facing the horizon window; single primary choice (Parent / Teen cream cards)
 *   with subordinate quiet text links for direct entry, replay, and assessment session.
 */
export function TeaserEditorialOverlay({
    scene,
    sceneMeta,
    reduced,
    onSelectRole,
    onEnterDirect,
    onReplay,
}: TeaserEditorialOverlayProps) {
    const isFinale = scene === 6;

    // Distinct spatial container alignment per scene (RTL-native)
    const getSceneLayoutClasses = (s: TeaserSceneIndex): string => {
        switch (s) {
            case 1:
                return 'items-center justify-end pb-5 text-center md:pb-10';
            case 2:
                return 'items-center justify-end pb-8 text-center md:pb-14';
            case 3:
                return 'items-center justify-start pt-4 text-center md:items-start md:justify-center md:pt-0 md:text-right';
            case 4:
                return 'items-center justify-start pt-4 text-center md:items-start md:justify-start md:pt-14 md:text-right';
            case 5:
                return 'items-center justify-end pb-6 text-center md:items-start md:justify-center md:pb-0 md:text-right';
            case 6:
                return 'items-center justify-end pb-2 text-center md:items-start md:justify-center md:pb-0 md:text-right';
        }
    };

    // Per-scene text block max-width (clean open cinema titles, no boxed cards pasted over artwork)
    const getTextCardClasses = (s: TeaserSceneIndex): string => {
        if (s === 6) {
            return 'w-full max-w-md md:max-w-[540px]';
        }
        if (s === 3 || s === 4 || s === 5) {
            return 'w-full max-w-[360px] px-2 md:max-w-[400px] md:px-0';
        }
        return 'w-full max-w-2xl px-2 md:px-0';
    };

    return (
        <div
            data-testid="teaser-stage"
            className="container-site relative z-10 flex flex-1 flex-col overflow-visible py-1"
        >
            <div className="relative flex flex-1 flex-col">
                <AnimatePresence initial={false} mode="sync">
                    <motion.div
                        key={`editorial-${scene}`}
                        initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0.12, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                        transition={{ duration: reduced ? 0 : 0.42, ease: TEASER_EASE }}
                        className={`absolute inset-0 flex flex-col ${getSceneLayoutClasses(scene)}`}
                        aria-live="polite"
                    >
                        <div className={getTextCardClasses(scene)}>
                            {/* Subtitle on Scenes 1 & 3 (high-contrast accessible gold) */}
                            {!isFinale && sceneMeta.subtitle && (
                                <p
                                    data-testid="teaser-scene-subtitle"
                                    className="mb-2 text-xs font-black tracking-wide sm:text-sm md:text-base"
                                    style={{ color: TEASER_PALETTE.textGoldAccessible }}
                                >
                                    {sceneMeta.subtitle}
                                </p>
                            )}

                            {/* Main Scene Headline */}
                            <h1
                                data-testid="teaser-scene-headline"
                                className="font-black tracking-tight"
                                style={{
                                    fontSize: isFinale
                                        ? 'clamp(1.25rem, 2.3vw + 0.35rem, 2.2rem)'
                                        : 'clamp(1.5rem, 3.2vw + 0.35rem, 2.9rem)',
                                    lineHeight: 1.38,
                                    color: TEASER_PALETTE.textLight,
                                    textWrap: 'balance',
                                    textShadow: '0 2px 18px rgba(4, 20, 14, 0.65)',
                                }}
                            >
                                {sceneMeta.headline}
                            </h1>

                            {/* Concrete Identity Hook (Scene 1) & Editorial Detail Cue (Scenes 4 & 5) */}
                            {sceneMeta.hookLine && (
                                <p
                                    data-testid="teaser-scene-hook"
                                    className="mx-auto mt-2.5 max-w-[330px] text-xs font-bold leading-relaxed sm:text-sm md:mx-0 md:max-w-none md:text-base"
                                    style={{
                                        color: TEASER_PALETTE.textSecondary,
                                        textWrap: 'balance',
                                        textShadow: '0 1px 12px rgba(4, 20, 14, 0.72)',
                                    }}
                                >
                                    {sceneMeta.hookLine}
                                </p>
                            )}

                            {/* Scene 6 Concrete Two-Line Session Explanation + Brand + Single Primary Choice */}
                            {isFinale && (
                                <div
                                    data-testid="teaser-finale-actions"
                                    data-teaser-interactive="true"
                                    className="mt-2 cursor-default space-y-2.5 md:mt-3.5 md:space-y-3.5"
                                >
                                    {sceneMeta.detailLines && sceneMeta.detailLines.length > 0 && (
                                        <div
                                            data-testid="teaser-finale-details"
                                            className="mx-auto max-w-[350px] space-y-1 text-xs leading-relaxed sm:text-sm md:mx-0 md:max-w-[510px] md:text-[15px]"
                                        >
                                            {sceneMeta.detailLines.map((line, idx) => (
                                                <p
                                                    key={idx}
                                                    className={idx === 1 ? 'font-extrabold' : 'font-semibold'}
                                                    style={{
                                                        color:
                                                            idx === 1
                                                                ? TEASER_PALETTE.textGoldAccessible
                                                                : TEASER_PALETTE.textSecondary,
                                                        textWrap: 'balance',
                                                        textShadow: '0 1px 12px rgba(4, 20, 14, 0.72)',
                                                    }}
                                                >
                                                    {line}
                                                </p>
                                            ))}
                                        </div>
                                    )}

                                    <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 pt-0.5 text-xs font-bold md:justify-start md:text-sm">
                                        {sceneMeta.closingBrand && (
                                            <span
                                                data-testid="teaser-closing-brand"
                                                style={{ color: TEASER_PALETTE.textSecondary }}
                                            >
                                                {sceneMeta.closingBrand}
                                            </span>
                                        )}
                                        {sceneMeta.subtitle && (
                                            <>
                                                <span style={{ color: 'rgba(247, 220, 160, 0.45)' }} aria-hidden>
                                                    |
                                                </span>
                                                <Link
                                                    href={ASSESSMENT_SESSION_CTA.href}
                                                    data-testid="teaser-finale-assessment-link"
                                                    className="underline-offset-4 transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7DCA0]"
                                                    style={{ color: TEASER_PALETTE.textGoldAccessible }}
                                                >
                                                    {sceneMeta.subtitle}
                                                </Link>
                                            </>
                                        )}
                                    </div>

                                    {/* PRIMARY ACTION: Signature Cream Parent & Teen Cards */}
                                    <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-3">
                                        <button
                                            type="button"
                                            data-testid="threshold-role-parent"
                                            onClick={() => onSelectRole('parent')}
                                            className="group flex min-h-[60px] cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-right shadow-lg transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF8F2] sm:min-h-[76px]"
                                            style={{
                                                backgroundColor: TEASER_PALETTE.creamSurface,
                                                borderColor: TEASER_PALETTE.goldMid,
                                                color: TEASER_PALETTE.inkEmerald,
                                            }}
                                        >
                                            <div className="flex items-center gap-3">
                                                <span
                                                    className="flex size-10 shrink-0 items-center justify-center rounded-xl"
                                                    style={{
                                                        backgroundColor: TEASER_PALETTE.emeraldBase,
                                                        color: TEASER_PALETTE.creamSurface,
                                                    }}
                                                    aria-hidden
                                                >
                                                    <Users className="size-5" />
                                                </span>
                                                <div>
                                                    <div className="text-sm font-black sm:text-base">والد هستم</div>
                                                    <div
                                                        className="text-[11px] font-bold"
                                                        style={{ color: TEASER_PALETTE.inkMuted }}
                                                    >
                                                        مسئله، خروجی و نقش خانواده
                                                    </div>
                                                </div>
                                            </div>
                                            <ArrowLeft className="size-4 shrink-0 text-[#C9652B]" aria-hidden />
                                        </button>

                                        <button
                                            type="button"
                                            data-testid="threshold-role-teen"
                                            onClick={() => onSelectRole('teen')}
                                            className="group flex min-h-[60px] cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-right shadow-lg transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF8F2] sm:min-h-[76px]"
                                            style={{
                                                backgroundColor: TEASER_PALETTE.creamSurface,
                                                borderColor: TEASER_PALETTE.goldMid,
                                                color: TEASER_PALETTE.inkEmerald,
                                            }}
                                        >
                                            <div className="flex items-center gap-3">
                                                <span
                                                    className="flex size-10 shrink-0 items-center justify-center rounded-xl"
                                                    style={{
                                                        backgroundColor: TEASER_PALETTE.copperCore,
                                                        color: TEASER_PALETTE.creamSurface,
                                                    }}
                                                    aria-hidden
                                                >
                                                    <User className="size-5" />
                                                </span>
                                                <div>
                                                    <div className="text-sm font-black sm:text-base">نوجوان هستم</div>
                                                    <div
                                                        className="text-[11px] font-bold"
                                                        style={{ color: TEASER_PALETTE.inkMuted }}
                                                    >
                                                        راهروی ۱۲ در و ساختن دست‌ساخته
                                                    </div>
                                                </div>
                                            </div>
                                            <ArrowLeft className="size-4 shrink-0 text-[#C9652B]" aria-hidden />
                                        </button>
                                    </div>

                                    {/* SUBORDINATE SECONDARY ACTIONS: Quiet Ghost Text Links (No Competing Primary Button) */}
                                    <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 pt-0.5 md:justify-start">
                                        <button
                                            type="button"
                                            data-testid="teaser-enter-mansion-btn"
                                            onClick={onEnterDirect}
                                            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-bold underline-offset-4 transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7DCA0]"
                                            style={{
                                                backgroundColor: 'transparent',
                                                color: TEASER_PALETTE.textSecondary,
                                            }}
                                        >
                                            <DoorOpen className="size-3.5 shrink-0 text-[#F7DCA0]" aria-hidden />
                                            <span>ورود مستقیم به عمارت</span>
                                        </button>

                                        <button
                                            type="button"
                                            data-testid="teaser-replay-btn"
                                            onClick={onReplay}
                                            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-bold underline-offset-4 transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7DCA0]"
                                            style={{
                                                backgroundColor: 'transparent',
                                                color: TEASER_PALETTE.textGoldAccessible,
                                            }}
                                        >
                                            <RotateCcw className="size-3.5 shrink-0" aria-hidden />
                                            <span>تماشای دوبارهٔ تیزر</span>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
