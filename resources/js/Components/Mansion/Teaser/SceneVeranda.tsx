import { motion } from 'framer-motion';
import {
    TEASER_EASE,
    TEASER_FRAME_DIMENSIONS,
    TEASER_PALETTE,
    buildPointedArchPath,
    type TeaserViewportMode,
} from './teaserTokens';

interface SceneVerandaProps {
    viewport: TeaserViewportMode;
    reduced: boolean;
}

/**
 * Scene 5 · Full-Bleed Sunlit Architectural Veranda Colonnade (16:9 Desktop + 9:16 Mobile)
 *
 * - Replaces the 3-circle diagram completely with pure architectural light and promenade:
 *   sweeping golden-trimmed Persian colonnade arches, warm diagonal morning sunbeams
 *   crossing the stone floor, a steady sheltered brass veranda lantern (warm family support),
 *   and a focused golden horizon light path (clear coaching direction).
 * - Zero fake people or silhouettes; pure space, shadow, and warm architectural light.
 */
export function SceneVeranda({ viewport, reduced }: SceneVerandaProps) {
    const isMobile = viewport === 'mobile';
    const dim = TEASER_FRAME_DIMENSIONS[viewport];

    const arches = isMobile
        ? [
              { cx: 64, halfW: 90, baseY: 696, shoulderY: 360, apexY: 214 },
              { cx: 270, halfW: 98, baseY: 696, shoulderY: 356, apexY: 204 },
              { cx: 476, halfW: 90, baseY: 696, shoulderY: 360, apexY: 214 },
          ]
        : [
              { cx: 170, halfW: 162, baseY: 684, shoulderY: 262, apexY: 86 },
              { cx: 512, halfW: 162, baseY: 684, shoulderY: 262, apexY: 86 },
              { cx: 854, halfW: 162, baseY: 684, shoulderY: 262, apexY: 86 },
              { cx: 1196, halfW: 162, baseY: 684, shoulderY: 262, apexY: 86 },
          ];

    const lanternX = isMobile ? 270 : 854;
    const lanternY = isMobile ? 336 : 284;

    return (
        <motion.div
            initial={reduced ? false : { scale: 0.99, x: 0 }}
            animate={{ scale: reduced ? 1 : isMobile ? 1.03 : 1.05, x: reduced ? 0 : isMobile ? 0 : -22 }}
            transition={{ duration: reduced ? 0 : 4.6, ease: TEASER_EASE }}
            className="relative h-full w-full overflow-hidden"
            style={{ transformOrigin: isMobile ? '50% 42%' : '36% 52%' }}
            aria-hidden="true"
        >
            <svg viewBox={dim.viewBox} className="h-full w-full" preserveAspectRatio="xMidYMid slice">
                <defs>
                    <linearGradient id="veranda-morning-sky" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#FFF6DF" />
                        <stop offset="48%" stopColor="#F2D7A4" />
                        <stop offset="85%" stopColor="#C98A52" />
                        <stop offset="100%" stopColor="#265A45" />
                    </linearGradient>

                    <linearGradient id="veranda-sunbeam" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#FFF7E2" stopOpacity="0.44" />
                        <stop offset="55%" stopColor="#F5CE85" stopOpacity="0.18" />
                        <stop offset="100%" stopColor="#0B2F22" stopOpacity="0" />
                    </linearGradient>

                    <radialGradient id="veranda-lantern-warmth" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#FFF9E8" stopOpacity="0.95" />
                        <stop offset="32%" stopColor="#F4C572" stopOpacity="0.52" />
                        <stop offset="68%" stopColor="#C9652B" stopOpacity="0.18" />
                        <stop offset="100%" stopColor="#0B2F22" stopOpacity="0" />
                    </radialGradient>

                    <linearGradient id="veranda-floor-stone" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#143E2E" />
                        <stop offset="45%" stopColor="#0B2F22" />
                        <stop offset="100%" stopColor="#051710" />
                    </linearGradient>

                    <linearGradient id="veranda-guiding-path" x1="1" y1="0.5" x2="0" y2="0.5">
                        <stop offset="0%" stopColor="#F7DCA0" stopOpacity="0.06" />
                        <stop offset="45%" stopColor="#F7DCA0" stopOpacity="0.48" />
                        <stop offset="100%" stopColor="#FFF8E6" stopOpacity="0.88" />
                    </linearGradient>
                </defs>

                {/* Open Courtyard Dawn Horizon Behind the Veranda Arches */}
                <rect x="0" y="0" width={dim.width} height={dim.height} fill="#071F16" />
                {arches.map((a, idx) => (
                    <g key={idx}>
                        <path
                            d={buildPointedArchPath({
                                cx: a.cx,
                                baseY: a.baseY,
                                halfWidth: a.halfW - 6,
                                shoulderY: a.shoulderY,
                                apexY: a.apexY,
                            })}
                            fill="url(#veranda-morning-sky)"
                            fillOpacity={isMobile ? 0.56 - idx * 0.08 : 0.72 - idx * 0.14}
                        />
                        {/* Distant Soft Courtyard Hills Seen Through Each Arch */}
                        <path
                            d={`M ${a.cx - a.halfW + 6} ${a.baseY - 72} Q ${a.cx} ${a.baseY - 122} ${a.cx + a.halfW - 6} ${a.baseY - 64} L ${a.cx + a.halfW - 6} ${a.baseY} L ${a.cx - a.halfW + 6} ${a.baseY} Z`}
                            fill="#174936"
                            fillOpacity={0.78}
                        />
                    </g>
                ))}

                {/* Monumental Veranda Masonry Wall & Golden Arch Trim Framing the Sky */}
                {arches.map((a, idx) => (
                    <path
                        key={`trim-${idx}`}
                        d={buildPointedArchPath({
                            cx: a.cx,
                            baseY: a.baseY,
                            halfWidth: a.halfW,
                            shoulderY: a.shoulderY,
                            apexY: a.apexY,
                            closed: false,
                        })}
                        fill="none"
                        stroke="#E2BD75"
                        strokeOpacity={0.82 - idx * 0.12}
                        strokeWidth="2.8"
                    />
                ))}

                {/* Stone Veranda Balustrade Rail */}
                <line
                    x1="0"
                    y1={isMobile ? 636 : 614}
                    x2={dim.width}
                    y2={isMobile ? 636 : 614}
                    stroke="#D4A857"
                    strokeOpacity="0.62"
                    strokeWidth="2.4"
                />
                <line
                    x1="0"
                    y1={isMobile ? 696 : 684}
                    x2={dim.width}
                    y2={isMobile ? 696 : 684}
                    stroke="#D4A857"
                    strokeWidth="2.8"
                />

                {/* Full-Bleed Stone Veranda Promenade Floor */}
                <rect
                    x="0"
                    y={isMobile ? 696 : 684}
                    width={dim.width}
                    height={dim.height - (isMobile ? 696 : 684)}
                    fill="url(#veranda-floor-stone)"
                />

                {/* Diagonal Morning Sunlight Shafts Pouring Across the Promenade Floor */}
                <motion.g
                    initial={reduced ? { opacity: 1 } : { opacity: 0.55 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: reduced ? 0 : 1.2, ease: TEASER_EASE }}
                >
                    {arches.slice(0, isMobile ? 2 : 3).map((a, idx) => (
                        <polygon
                            key={`beam-${idx}`}
                            points={`${a.cx - a.halfW + 16},${a.shoulderY + 40} ${a.cx + a.halfW - 24},${a.apexY + 90} ${a.cx + a.halfW + (isMobile ? 120 : 280)},${dim.height} ${a.cx - a.halfW + (isMobile ? 90 : 210)},${dim.height}`}
                            fill="url(#veranda-sunbeam)"
                        />
                    ))}
                </motion.g>

                {/* Focused Golden Guiding Path Beam Stretching Forward Along the Veranda Floor (کوچ) */}
                <motion.polygon
                    points={
                        isMobile
                            ? '0,762 540,746 540,816 0,842'
                            : '0,742 1320,768 1320,818 0,836'
                    }
                    fill="url(#veranda-guiding-path)"
                    initial={reduced ? { opacity: 0.92 } : { opacity: 0.35 }}
                    animate={{ opacity: 0.92 }}
                    transition={{ duration: reduced ? 0 : 1.1, delay: reduced ? 0 : 0.18, ease: TEASER_EASE }}
                />

                {/* Sheltered Brass Hanging Veranda Lantern (Warm, Steady Support — خانواده) */}
                <motion.g
                    initial={reduced ? { opacity: 1 } : { opacity: 0.5 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: reduced ? 0 : 0.9, ease: TEASER_EASE }}
                >
                    <circle cx={lanternX} cy={lanternY} r={isMobile ? 120 : 190} fill="url(#veranda-lantern-warmth)" />
                    <line x1={lanternX} y1="0" x2={lanternX} y2={lanternY - 38} stroke="#D4A857" strokeWidth="2.2" />
                    {/* Traditional Faceted Persian Brass Lantern */}
                    <path
                        d={`M ${lanternX} ${lanternY - 40} L ${lanternX + 20} ${lanternY - 18} L ${lanternX + 16} ${lanternY + 24} L ${lanternX} ${lanternY + 38} L ${lanternX - 16} ${lanternY + 24} L ${lanternX - 20} ${lanternY - 18} Z`}
                        fill="#FFF6DE"
                        fillOpacity="0.92"
                        stroke="#D4A857"
                        strokeWidth="2.4"
                    />
                    <line x1={lanternX} y1={lanternY - 40} x2={lanternX} y2={lanternY + 38} stroke="#B8873D" strokeWidth="1.2" />
                </motion.g>

                {/* Subtle Floor Tile Perspective Lines */}
                <g stroke={TEASER_PALETTE.goldLight} strokeOpacity="0.16" strokeWidth="1">
                    {Array.from({ length: 8 }, (_, idx) => {
                        const x = (dim.width / 7) * idx;
                        return <line key={idx} x1={x} y1={isMobile ? 696 : 684} x2={x + 120} y2={dim.height} />;
                    })}
                </g>
            </svg>
        </motion.div>
    );
}
