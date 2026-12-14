import { motion } from 'framer-motion';
import {
    TEASER_EASE,
    TEASER_FRAME_DIMENSIONS,
    TEASER_PALETTE,
    buildPointedArchPath,
    type TeaserViewportMode,
} from './teaserTokens';

interface SceneFutureRoomProps {
    viewport: TeaserViewportMode;
    reduced: boolean;
}

/**
 * Scene 6 · Full-Bleed Future Room Horizon Window & Physical Future Portfolio on the Sill
 *
 * - Desktop 16:9: Left architectural half features a monumental pointed horizon window
 *   framing layered emerald hills, a rising copper dawn sun, and a carved sill holding
 *   the assembled Future Portfolio dossier (`پروندهٔ آینده / Future Portfolio`).
 *   Right half is a calm deep emerald room alcove for the single primary Parent/Teen choice.
 * - Mobile 9:16: Dedicated upper-third horizon window + sill dossier leaving ample calm
 *   emerald room below so all Finale cards and secondary links fit inside 390x844 unclipped.
 */
export function SceneFutureRoom({ viewport, reduced }: SceneFutureRoomProps) {
    const isMobile = viewport === 'mobile';
    const dim = TEASER_FRAME_DIMENSIONS[viewport];

    const winCx = isMobile ? 270 : 470;
    const winHalfW = isMobile ? 210 : 350;
    const winBaseY = isMobile ? 314 : 690;
    const winShoulderY = isMobile ? 168 : 284;
    const winApexY = isMobile ? 86 : 112;

    const windowPath = buildPointedArchPath({
        cx: winCx,
        baseY: winBaseY,
        halfWidth: winHalfW,
        shoulderY: winShoulderY,
        apexY: winApexY,
    });

    const innerWindowPath = buildPointedArchPath({
        cx: winCx,
        baseY: winBaseY - 4,
        halfWidth: winHalfW - 14,
        shoulderY: winShoulderY + 8,
        apexY: winApexY + 18,
    });

    return (
        <motion.div
            initial={reduced ? false : { scale: 0.99 }}
            animate={{ scale: 1 }}
            transition={{ duration: reduced ? 0 : 1.4, ease: TEASER_EASE }}
            className="relative h-full w-full overflow-hidden"
            aria-hidden="true"
        >
            <svg viewBox={dim.viewBox} className="h-full w-full" preserveAspectRatio="xMidYMid slice">
                <defs>
                    <linearGradient id="future-room-wall" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#082419" />
                        <stop offset="55%" stopColor="#0B2F22" />
                        <stop offset="100%" stopColor="#051610" />
                    </linearGradient>

                    <linearGradient id="future-dawn-horizon" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FFF8E9" />
                        <stop offset="56%" stopColor="#F4DCAD" />
                        <stop offset="100%" stopColor="#E19B5E" />
                    </linearGradient>

                    <radialGradient id="future-window-glow" cx={`${(winCx / dim.width) * 100}%`} cy={`${((winBaseY - 120) / dim.height) * 100}%`} r="52%">
                        <stop offset="0%" stopColor="#F7DCA0" stopOpacity="0.28" />
                        <stop offset="60%" stopColor="#0B2F22" stopOpacity="0.06" />
                        <stop offset="100%" stopColor="#051610" stopOpacity="0" />
                    </radialGradient>

                    <clipPath id="future-horizon-clip">
                        <path d={innerWindowPath} />
                    </clipPath>
                </defs>

                {/* Deep Emerald Room Wall */}
                <rect x="0" y="0" width={dim.width} height={dim.height} fill="url(#future-room-wall)" />
                <rect x="0" y="0" width={dim.width} height={dim.height} fill="url(#future-window-glow)" />

                {/* Subtle Wall Moulding Connecting the Architectural Language */}
                <g stroke={TEASER_PALETTE.goldMid} strokeOpacity="0.16" strokeWidth="1.2">
                    <line x1="0" y1={winBaseY + 12} x2={dim.width} y2={winBaseY + 12} />
                    {!isMobile && <line x1="890" y1="0" x2="890" y2={dim.height} strokeOpacity="0.12" />}
                </g>

                {/* Outer Carved Golden Arched Window Frame */}
                <path d={windowPath} fill="#061D15" stroke="#D4A857" strokeWidth="3.2" />

                {/* Horizon Landscape Visible Through the Arched Window */}
                <g clipPath="url(#future-horizon-clip)">
                    <rect
                        x={winCx - winHalfW}
                        y={winApexY}
                        width={winHalfW * 2}
                        height={winBaseY - winApexY}
                        fill="url(#future-dawn-horizon)"
                    />

                    {/* Rising Copper-Gold Dawn Sun */}
                    <circle
                        cx={winCx}
                        cy={isMobile ? 236 : 492}
                        r={isMobile ? 38 : 68}
                        fill="#C9652B"
                        fillOpacity="0.92"
                    />
                    <circle
                        cx={winCx}
                        cy={isMobile ? 236 : 492}
                        r={isMobile ? 56 : 104}
                        fill="#F7DCA0"
                        fillOpacity="0.24"
                    />

                    {/* Layered Emerald Horizon Hills */}
                    <path
                        d={
                            isMobile
                                ? `M ${winCx - winHalfW} 252 Q ${winCx - 64} 226 ${winCx} 246 Q ${winCx + 90} 266 ${winCx + winHalfW} 238 L ${winCx + winHalfW} ${winBaseY} L ${winCx - winHalfW} ${winBaseY} Z`
                                : `M ${winCx - winHalfW} 528 Q ${winCx - 120} 472 ${winCx} 510 Q ${winCx + 155} 546 ${winCx + winHalfW} 490 L ${winCx + winHalfW} ${winBaseY} L ${winCx - winHalfW} ${winBaseY} Z`
                        }
                        fill="#1A513C"
                        fillOpacity="0.9"
                    />
                    <path
                        d={
                            isMobile
                                ? `M ${winCx - winHalfW} 278 Q ${winCx - 40} 258 ${winCx + 45} 276 Q ${winCx + 120} 290 ${winCx + winHalfW} 266 L ${winCx + winHalfW} ${winBaseY} L ${winCx - winHalfW} ${winBaseY} Z`
                                : `M ${winCx - winHalfW} 584 Q ${winCx - 80} 544 ${winCx + 70} 580 Q ${winCx + 180} 608 ${winCx + winHalfW} 560 L ${winCx + winHalfW} ${winBaseY} L ${winCx - winHalfW} ${winBaseY} Z`
                        }
                        fill="#0B2F22"
                    />

                    {/* Sunlit Path Rising Toward Horizon */}
                    <polygon
                        points={
                            isMobile
                                ? `${winCx - 38},${winBaseY} ${winCx - 8},248 ${winCx + 8},248 ${winCx + 38},${winBaseY}`
                                : `${winCx - 76},${winBaseY} ${winCx - 14},512 ${winCx + 14},512 ${winCx + 76},${winBaseY}`
                        }
                        fill="#FFF8E8"
                        fillOpacity="0.34"
                    />
                </g>

                {/* Carved Golden Window Sill */}
                <rect
                    x={winCx - winHalfW - 22}
                    y={winBaseY}
                    width={(winHalfW + 22) * 2}
                    height="12"
                    rx="3"
                    fill="#0A2B1F"
                    stroke="#D4A857"
                    strokeWidth="2.2"
                />

                {/* Physical Bound Future Portfolio Dossier Resting on the Window Sill */}
                <motion.g
                    initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0.45, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduced ? 0 : 0.65, ease: TEASER_EASE }}
                >
                    {/* Back Cream Document Tabs Peeking Out of the Emerald Portfolio */}
                    <rect
                        x={winCx - (isMobile ? 76 : 124)}
                        y={winBaseY - (isMobile ? 78 : 126)}
                        width={isMobile ? 48 : 80}
                        height={isMobile ? 16 : 24}
                        rx="4"
                        fill="#FAF8F2"
                        stroke="#D4A857"
                        strokeWidth="1.2"
                    />
                    <rect
                        x={winCx - (isMobile ? 22 : 34)}
                        y={winBaseY - (isMobile ? 84 : 134)}
                        width={isMobile ? 54 : 92}
                        height={isMobile ? 18 : 26}
                        rx="4"
                        fill="#F3EBD8"
                        stroke="#C9652B"
                        strokeWidth="1.2"
                    />
                    {/* Emerald & Gold Bound Portfolio Cover */}
                    <rect
                        x={winCx - (isMobile ? 96 : 154)}
                        y={winBaseY - (isMobile ? 68 : 112)}
                        width={isMobile ? 192 : 308}
                        height={isMobile ? 68 : 112}
                        rx="10"
                        fill="#0B2F22"
                        stroke="#F7DCA0"
                        strokeWidth="2.4"
                    />
                    {/* Gold Folio Spine Accent */}
                    <line
                        x1={winCx - (isMobile ? 76 : 128)}
                        y1={winBaseY - (isMobile ? 66 : 110)}
                        x2={winCx - (isMobile ? 76 : 128)}
                        y2={winBaseY - 2}
                        stroke="#D4A857"
                        strokeOpacity="0.65"
                        strokeWidth="1.5"
                    />
                    <text
                        x={winCx + (isMobile ? 8 : 12)}
                        y={winBaseY - (isMobile ? 36 : 62)}
                        textAnchor="middle"
                        fill="#FAF8F2"
                        fontSize={isMobile ? 15 : 22}
                        fontWeight="900"
                    >
                        پروندهٔ آینده
                    </text>
                    <text
                        x={winCx + (isMobile ? 8 : 12)}
                        y={winBaseY - (isMobile ? 16 : 32)}
                        textAnchor="middle"
                        fill="#F7DCA0"
                        fontSize={isMobile ? 10.5 : 14}
                        fontWeight="700"
                    >
                        Future Portfolio
                    </text>
                </motion.g>
            </svg>
        </motion.div>
    );
}
