import { motion } from 'framer-motion';
import {
    TEASER_EASE,
    TEASER_FRAME_DIMENSIONS,
    TEASER_PALETTE,
    buildPointedArchPath,
    type TeaserViewportMode,
} from './teaserTokens';

interface SceneDoorwayProps {
    isOpening: boolean;
    viewport: TeaserViewportMode;
    reduced: boolean;
    lightweight?: boolean;
    paused?: boolean;
}

/**
 * Scenes 1 & 2 · Monumental Full-Bleed Palace Doorway (16:9 Desktop + 9:16 Mobile)
 *
 * - Fills the entire viewport edge-to-edge with dark emerald masonry walls, fluted
 *   pilasters, carved Iranian pointed arch (طاق جناغی), keystone finial (سرتاج),
 *   spandrel medallions (لچکی), and stone threshold floor — zero empty void.
 * - On Scene 2, the carved double-leaf doors physically swing TOWARD the viewer
 *   via CSS 3D perspective (`rotateY`) while the camera dollies forward into the
 *   glowing vaulted corridor already visible behind the portal.
 */
export function SceneDoorway({
    isOpening,
    viewport,
    reduced,
    lightweight = false,
    paused = false,
}: SceneDoorwayProps) {
    const isMobile = viewport === 'mobile';
    const dim = TEASER_FRAME_DIMENSIONS[viewport];

    // Parametric portal dimensions for Desktop 16:9 vs Mobile 9:16
    const cx = isMobile ? 270 : 800;
    const baseY = isMobile ? 690 : 730;
    const archHalfW = isMobile ? 168 : 265;
    const shoulderY = isMobile ? 350 : 340;
    const apexY = isMobile ? 168 : 112;

    const outerArch = buildPointedArchPath({
        cx,
        baseY,
        halfWidth: archHalfW,
        shoulderY,
        apexY,
    });
    const midArch = buildPointedArchPath({
        cx,
        baseY,
        halfWidth: archHalfW - 14,
        shoulderY: shoulderY + 6,
        apexY: apexY + 18,
    });
    const innerArch = buildPointedArchPath({
        cx,
        baseY,
        halfWidth: archHalfW - 26,
        shoulderY: shoulderY + 12,
        apexY: apexY + 34,
    });

    // Percentage bounds of the inner arched doorway so the 3D CSS door leaves align pixel-accurately
    const innerW = (archHalfW - 26) * 2;
    const innerH = baseY - (apexY + 34);
    const leftPct = ((cx - (archHalfW - 26)) / dim.width) * 100;
    const topPct = ((apexY + 34) / dim.height) * 100;
    const widthPct = (innerW / dim.width) * 100;
    const heightPct = (innerH / dim.height) * 100;

    const camDuration = reduced ? 0 : isOpening ? 2.8 : 3.2;
    const leafDuration = reduced ? 0 : 1.55;

    return (
        <motion.div
            initial={false}
            animate={{
                scale: reduced ? 1 : isOpening ? 1.16 : 1.02,
                y: reduced ? 0 : isOpening ? (isMobile ? -12 : -16) : 0,
            }}
            transition={{ duration: camDuration, ease: TEASER_EASE }}
            className="relative flex h-full w-full items-center justify-center overflow-hidden"
            style={{ transformOrigin: `${(cx / dim.width) * 100}% 48%` }}
            aria-hidden="true"
        >
            {/* Shared aspect-locked cover frame so SVG viewBox & CSS 3D leaves stay 100% pixel-aligned on every viewport */}
            <div
                className="relative shrink-0"
                style={
                    isMobile
                        ? {
                              width: 'max(100vw, calc(100dvh * 9 / 16))',
                              height: 'max(100dvh, calc(100vw * 16 / 9))',
                          }
                        : {
                              width: 'max(100vw, calc(100dvh * 16 / 9))',
                              height: 'max(100dvh, calc(100vw * 9 / 16))',
                          }
                }
            >
                {/* Full-Bleed Architectural Portal & Glowing Interior Corridor SVG */}
                <svg
                    viewBox={dim.viewBox}
                    className="h-full w-full"
                    preserveAspectRatio="none"
                >
                <defs>
                    <radialGradient id="door-bg-halo" cx="50%" cy="44%" r="58%">
                        <stop offset="0%" stopColor={TEASER_PALETTE.goldHighlight} stopOpacity={isOpening ? 0.92 : 0.42} />
                        <stop offset="28%" stopColor={TEASER_PALETTE.goldLight} stopOpacity={isOpening ? 0.48 : 0.18} />
                        <stop offset="62%" stopColor={TEASER_PALETTE.emeraldBase} stopOpacity="0.96" />
                        <stop offset="100%" stopColor={TEASER_PALETTE.emeraldVoid} stopOpacity="1" />
                    </radialGradient>

                    <linearGradient id="door-gold-metallic" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#FCE8B9" />
                        <stop offset="35%" stopColor="#D6AA5B" />
                        <stop offset="70%" stopColor="#9C7130" />
                        <stop offset="100%" stopColor="#F5D38E" />
                    </linearGradient>

                    <linearGradient id="door-wall-stone" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#071F16" />
                        <stop offset="55%" stopColor="#0B2F22" />
                        <stop offset="100%" stopColor="#051710" />
                    </linearGradient>

                    <linearGradient id="door-floor-spill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FFF7E4" stopOpacity={isOpening ? 0.65 : 0.24} />
                        <stop offset="48%" stopColor="#E6BE78" stopOpacity={isOpening ? 0.28 : 0.08} />
                        <stop offset="100%" stopColor="#051710" stopOpacity="0" />
                    </linearGradient>

                    <linearGradient id="door-interior-depth" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#1B5640" />
                        <stop offset="45%" stopColor="#E5C07B" stopOpacity="0.5" />
                        <stop offset="100%" stopColor="#0A2A1E" />
                    </linearGradient>

                    <clipPath id="door-portal-inner-clip">
                        <path d={innerArch} />
                    </clipPath>
                </defs>

                {/* Full-Bleed Emerald Architectural Wall Surface */}
                <rect x="0" y="0" width={dim.width} height={dim.height} fill="url(#door-wall-stone)" />
                <rect x="0" y="0" width={dim.width} height={dim.height} fill="url(#door-bg-halo)" opacity={isOpening ? 0.92 : 0.72} />

                {/* Subtle Full-Width Wall Architectural Paneling & Gold Molding Extending to Viewport Edges */}
                <g stroke={TEASER_PALETTE.goldMid} strokeOpacity="0.18" fill="none" strokeWidth="1.2">
                    {/* Horizontal Cornice & Dado Rails spanning full 16:9 / 9:16 width */}
                    <line x1="0" y1={apexY - 22} x2={dim.width} y2={apexY - 22} />
                    <line x1="0" y1={shoulderY} x2={cx - archHalfW - 44} y2={shoulderY} />
                    <line x1={cx + archHalfW + 44} y1={shoulderY} x2={dim.width} y2={shoulderY} />
                    <line x1="0" y1={baseY - 120} x2={cx - archHalfW - 44} y2={baseY - 120} />
                    <line x1={cx + archHalfW + 44} y1={baseY - 120} x2={dim.width} y2={baseY - 120} />

                    {/* Side Wall Recessed Wall Niches on Desktop 16:9 so edges feel like a real palace hall */}
                    {!isMobile && (
                        <>
                            <path
                                d={buildPointedArchPath({
                                    cx: 220,
                                    baseY: baseY - 24,
                                    halfWidth: 112,
                                    shoulderY: 380,
                                    apexY: 230,
                                })}
                                strokeOpacity="0.22"
                            />
                            <path
                                d={buildPointedArchPath({
                                    cx: 1380,
                                    baseY: baseY - 24,
                                    halfWidth: 112,
                                    shoulderY: 380,
                                    apexY: 230,
                                })}
                                strokeOpacity="0.22"
                            />
                            {/* Wall Sconce Warm Glows inside side niches */}
                            <ellipse cx="220" cy="410" rx="68" ry="120" fill="#D4A857" fillOpacity="0.06" stroke="none" />
                            <ellipse cx="1380" cy="410" rx="68" ry="120" fill="#D4A857" fillOpacity="0.06" stroke="none" />
                        </>
                    )}
                </g>

                {/* Perspective Stone Floor extending full width below the threshold */}
                <g>
                    <rect x="0" y={baseY} width={dim.width} height={dim.height - baseY} fill="#061B13" />
                    <line x1="0" y1={baseY} x2={dim.width} y2={baseY} stroke="url(#door-gold-metallic)" strokeWidth="2.4" />
                    {/* Subtle converging floor stone joints */}
                    {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((slot) => (
                        <line
                            key={slot}
                            x1={cx + slot * (isMobile ? 46 : 92)}
                            y1={baseY}
                            x2={cx + slot * (isMobile ? 120 : 260)}
                            y2={dim.height}
                            stroke={TEASER_PALETTE.goldMid}
                            strokeOpacity="0.14"
                            strokeWidth="1"
                        />
                    ))}
                    <line x1="0" y1={baseY + 46} x2={dim.width} y2={baseY + 46} stroke={TEASER_PALETTE.goldMid} strokeOpacity="0.14" />
                    <line x1="0" y1={baseY + 112} x2={dim.width} y2={baseY + 112} stroke={TEASER_PALETTE.goldMid} strokeOpacity="0.1" />
                </g>

                {/* Volumetric Golden Light Spilling Out onto the Stone Floor */}
                <motion.polygon
                    points={
                        isOpening
                            ? `${cx - archHalfW + 18},${baseY} ${cx + archHalfW - 18},${baseY} ${cx + archHalfW * 2.15},${dim.height} ${cx - archHalfW * 2.15},${dim.height}`
                            : `${cx - 14},${baseY} ${cx + 14},${baseY} ${cx + 115},${dim.height} ${cx - 115},${dim.height}`
                    }
                    fill="url(#door-floor-spill)"
                    initial={false}
                    animate={{ opacity: isOpening ? 1 : 0.85 }}
                    transition={{ duration: leafDuration, ease: TEASER_EASE }}
                />

                {/* Monumental Fluted Side Pilasters Flanking the Archway */}
                {[-1, 1].map((dir) => {
                    const pW = isMobile ? 22 : 34;
                    const pX = dir === -1 ? cx - archHalfW - pW - 4 : cx + archHalfW + 4;
                    return (
                        <g key={dir}>
                            <rect
                                x={pX}
                                y={shoulderY - 12}
                                width={pW}
                                height={baseY - shoulderY + 12}
                                fill="#072118"
                                stroke="url(#door-gold-metallic)"
                                strokeWidth="1.5"
                            />
                            <line
                                x1={pX + pW * 0.35}
                                y1={shoulderY}
                                x2={pX + pW * 0.35}
                                y2={baseY - 10}
                                stroke={TEASER_PALETTE.goldMid}
                                strokeOpacity="0.45"
                                strokeWidth="1"
                            />
                            <line
                                x1={pX + pW * 0.65}
                                y1={shoulderY}
                                x2={pX + pW * 0.65}
                                y2={baseY - 10}
                                stroke={TEASER_PALETTE.goldMid}
                                strokeOpacity="0.45"
                                strokeWidth="1"
                            />
                            {/* Pilaster Capital & Plinth */}
                            <rect
                                x={pX - 5}
                                y={shoulderY - 22}
                                width={pW + 10}
                                height={11}
                                rx="2"
                                fill="#0B2F22"
                                stroke="url(#door-gold-metallic)"
                                strokeWidth="1.4"
                            />
                            <rect
                                x={pX - 6}
                                y={baseY - 12}
                                width={pW + 12}
                                height={12}
                                rx="2"
                                fill="#0B2F22"
                                stroke="url(#door-gold-metallic)"
                                strokeWidth="1.4"
                            />
                        </g>
                    );
                })}

                {/* Triple-Stepped Carved Iranian Pointed Arch Frame (طاق جناغی) */}
                <path d={outerArch} fill="#061D15" stroke="url(#door-gold-metallic)" strokeWidth="3.5" />
                <path d={midArch} fill="none" stroke={TEASER_PALETTE.goldLight} strokeOpacity="0.72" strokeWidth="1.5" />
                <path d={innerArch} fill="none" stroke={TEASER_PALETTE.goldMid} strokeOpacity="0.58" strokeWidth="1.2" />

                {/* Apex Carved Diamond Keystone Finial (سرتاج طاق) */}
                <g>
                    <path
                        d={`M ${cx} ${apexY - 26} L ${cx + 15} ${apexY - 6} L ${cx} ${apexY + 14} L ${cx - 15} ${apexY - 6} Z`}
                        fill="#0B2F22"
                        stroke="url(#door-gold-metallic)"
                        strokeWidth="2"
                    />
                    <circle cx={cx} cy={apexY - 6} r="4.5" fill={TEASER_PALETTE.goldHighlight} />
                </g>

                {/* Corner Spandrel Filigree Medallions (لچکی) */}
                {[-1, 1].map((dir) => {
                    const sx = cx + dir * (archHalfW * 0.72);
                    const sy = apexY + (shoulderY - apexY) * 0.34;
                    return (
                        <g key={dir} stroke={TEASER_PALETTE.goldMid} strokeOpacity="0.64" fill="none" strokeWidth="1.2">
                            <circle cx={sx} cy={sy} r={isMobile ? 10 : 14} />
                            <path
                                d={`M ${sx} ${sy - 7} L ${sx + 7} ${sy} L ${sx} ${sy + 7} L ${sx - 7} ${sy} Z`}
                                fill={TEASER_PALETTE.goldMid}
                                fillOpacity="0.34"
                            />
                        </g>
                    );
                })}

                {/* Glowing Deep Vaulted Corridor ALREADY Visible Inside Behind Opening Doors (Continuous Camera Hook!) */}
                <g clipPath="url(#door-portal-inner-clip)">
                    <rect
                        x={cx - archHalfW}
                        y={apexY}
                        width={archHalfW * 2}
                        height={baseY - apexY}
                        fill="url(#door-interior-depth)"
                    />
                    <ellipse
                        cx={cx}
                        cy={baseY - innerH * 0.44}
                        rx={innerW * 0.56}
                        ry={innerH * 0.48}
                        fill={TEASER_PALETTE.goldHighlight}
                        fillOpacity={isOpening ? 0.85 : 0.45}
                    />

                    {/* Recessed Inner Corridor Arches Foreshadowing Scene 3 */}
                    <motion.g
                        initial={false}
                        animate={{
                            scale: reduced ? 1 : isOpening ? 1.14 : 0.94,
                            opacity: isOpening ? 1 : 0.32,
                        }}
                        transition={{ duration: leafDuration, ease: TEASER_EASE }}
                        style={{ transformOrigin: `${cx}px ${baseY - innerH * 0.4}px` }}
                    >
                        {[0.72, 0.52, 0.34].map((ratio, idx) => (
                            <path
                                key={idx}
                                d={buildPointedArchPath({
                                    cx,
                                    baseY,
                                    halfWidth: (archHalfW - 26) * ratio,
                                    shoulderY: baseY - innerH * ratio * 0.65,
                                    apexY: baseY - innerH * ratio * 0.92,
                                    closed: false,
                                })}
                                fill="none"
                                stroke={idx === 2 ? TEASER_PALETTE.goldHighlight : TEASER_PALETTE.goldLight}
                                strokeOpacity={0.55 + idx * 0.18}
                                strokeWidth={2 - idx * 0.3}
                            />
                        ))}
                        {/* Inner Corridor Floor Light Runner */}
                        <polygon
                            points={`${cx - 38},${baseY} ${cx + 38},${baseY} ${cx + 12},${baseY - innerH * 0.42} ${cx - 12},${baseY - innerH * 0.42}`}
                            fill="#FFF8E6"
                            fillOpacity="0.46"
                        />
                    </motion.g>
                </g>

                {/* Tiered Threshold Stone Plinth */}
                <rect
                    x={cx - archHalfW - (isMobile ? 36 : 56)}
                    y={baseY}
                    width={(archHalfW + (isMobile ? 36 : 56)) * 2}
                    height="10"
                    rx="2"
                    fill="#0A2B1F"
                    stroke="url(#door-gold-metallic)"
                    strokeWidth="1.6"
                />
                <line
                    x1={cx - archHalfW - 10}
                    y1={baseY + 18}
                    x2={cx + archHalfW + 10}
                    y2={baseY + 18}
                    stroke={TEASER_PALETTE.copperCore}
                    strokeOpacity="0.85"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                />
            </svg>

            {/* True CSS 3D Double-Leaf Carved Doors Swinging Outward Toward the Viewer */}
            <div
                className="pointer-events-none absolute"
                style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    width: `${widthPct}%`,
                    height: `${heightPct}%`,
                    perspective: isMobile ? '1250px' : '1950px',
                    transformStyle: 'preserve-3d',
                }}
            >
                {/* Luminous Vertical Seam Light Crack Between Closed Leaves (gradient glow, no blur shadow) */}
                <motion.div
                    initial={false}
                    animate={
                        reduced || lightweight || paused
                            ? { opacity: isOpening ? 0 : 0.88, scaleX: 1 }
                            : isOpening
                              ? { opacity: [1, 0], scaleX: [1, 10] }
                              : { opacity: 0.9, scaleX: 1 }
                    }
                    transition={{
                        duration: reduced ? 0 : isOpening ? 0.85 : 0.45,
                        ease: 'easeInOut',
                    }}
                    className="absolute inset-y-2 left-1/2 z-20 flex w-[28px] -translate-x-1/2 justify-center will-change-transform"
                >
                    <span
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full"
                        style={{
                            background:
                                'linear-gradient(90deg, rgba(247,220,160,0) 0%, rgba(247,220,160,0.36) 50%, rgba(247,220,160,0) 100%)',
                        }}
                    />
                    <span
                        aria-hidden="true"
                        className="relative h-full w-[4px] rounded-full"
                        style={{
                            background:
                                'linear-gradient(180deg, rgba(255,250,235,0.98) 0%, rgba(247,220,160,0.92) 68%, rgba(200,154,84,0.3) 100%)',
                        }}
                    />
                </motion.div>

                {/* Left Carved Double Leaf — Swings TOWARD Viewer (rotateY negative around left hinge) */}
                <motion.div
                    initial={false}
                    animate={{
                        rotateY: isOpening ? (reduced ? -56 : -62) : 0,
                        opacity: isOpening ? 0.92 : 1,
                    }}
                    transition={{ duration: leafDuration, ease: TEASER_EASE }}
                    className="absolute inset-y-0 left-0 w-1/2 overflow-hidden"
                    style={{
                        transformOrigin: 'left center',
                        backfaceVisibility: 'hidden',
                        clipPath: 'polygon(0% 100%, 0% 28%, 14% 14%, 44% 5%, 100% 0%, 100% 100%)',
                    }}
                >
                    <svg viewBox="0 0 240 580" className="h-full w-full" preserveAspectRatio="none">
                        <defs>
                            <linearGradient id="leaf-l-wood" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0%" stopColor="#134231" />
                                <stop offset="60%" stopColor="#0B2F22" />
                                <stop offset="100%" stopColor="#061D15" />
                            </linearGradient>
                            <radialGradient id="leaf-l-knocker" cx="35%" cy="30%" r="70%">
                                <stop offset="0%" stopColor="#FCE2AE" />
                                <stop offset="50%" stopColor="#C9652B" />
                                <stop offset="100%" stopColor="#773210" />
                            </radialGradient>
                        </defs>
                        <rect x="0" y="0" width="240" height="580" fill="url(#leaf-l-wood)" stroke="#D6AA5B" strokeWidth="5" />
                        {/* Upper Arched Coffer */}
                        <path
                            d="M 28 310 L 28 190 Q 28 110 210 60 L 210 310 Z"
                            fill="#08241A"
                            stroke="#D4A857"
                            strokeOpacity="0.82"
                            strokeWidth="2.6"
                        />
                        <path
                            d="M 42 296 L 42 196 Q 42 126 196 80 L 196 296 Z"
                            fill="none"
                            stroke="#F7DCA0"
                            strokeOpacity="0.38"
                            strokeWidth="1.4"
                        />
                        <circle cx="122" cy="204" r="6" fill="#F2CE86" fillOpacity="0.88" />
                        {/* Lower Carved Geometric Coffer */}
                        <rect
                            x="28"
                            y="340"
                            width="182"
                            height="208"
                            rx="6"
                            fill="#08241A"
                            stroke="#D4A857"
                            strokeOpacity="0.82"
                            strokeWidth="2.6"
                        />
                        <rect
                            x="44"
                            y="356"
                            width="150"
                            height="176"
                            rx="3"
                            fill="none"
                            stroke="#F7DCA0"
                            strokeOpacity="0.4"
                            strokeWidth="1.4"
                        />
                        <path
                            d="M 119 418 L 138 444 L 119 470 L 100 444 Z"
                            fill="none"
                            stroke="#D4A857"
                            strokeOpacity="0.8"
                            strokeWidth="2"
                        />
                        {/* Hammered Copper-Gold Door Knocker (کوبهٔ در) */}
                        <circle cx="204" cy="348" r="18" fill="#0B2F22" stroke="#F7DCA0" strokeWidth="2.4" />
                        <circle cx="204" cy="348" r="11" fill="url(#leaf-l-knocker)" />
                        <circle cx="204" cy="372" r="12" fill="none" stroke="#F7DCA0" strokeWidth="3" />
                    </svg>
                </motion.div>

                {/* Right Carved Double Leaf — Swings TOWARD Viewer (rotateY positive around right hinge) */}
                <motion.div
                    initial={false}
                    animate={{
                        rotateY: isOpening ? (reduced ? 56 : 62) : 0,
                        opacity: isOpening ? 0.92 : 1,
                    }}
                    transition={{ duration: leafDuration, ease: TEASER_EASE }}
                    className="absolute inset-y-0 right-0 w-1/2 overflow-hidden"
                    style={{
                        transformOrigin: 'right center',
                        backfaceVisibility: 'hidden',
                        clipPath: 'polygon(0% 0%, 56% 5%, 86% 14%, 100% 28%, 100% 100%, 0% 100%)',
                    }}
                >
                    <svg viewBox="0 0 240 580" className="h-full w-full" preserveAspectRatio="none">
                        <defs>
                            <linearGradient id="leaf-r-wood" x1="1" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#134231" />
                                <stop offset="60%" stopColor="#0B2F22" />
                                <stop offset="100%" stopColor="#061D15" />
                            </linearGradient>
                            <radialGradient id="leaf-r-knocker" cx="35%" cy="30%" r="70%">
                                <stop offset="0%" stopColor="#FCE2AE" />
                                <stop offset="50%" stopColor="#C9652B" />
                                <stop offset="100%" stopColor="#773210" />
                            </radialGradient>
                        </defs>
                        <rect x="0" y="0" width="240" height="580" fill="url(#leaf-r-wood)" stroke="#D6AA5B" strokeWidth="5" />
                        {/* Upper Arched Coffer */}
                        <path
                            d="M 212 310 L 212 190 Q 212 110 30 60 L 30 310 Z"
                            fill="#08241A"
                            stroke="#D4A857"
                            strokeOpacity="0.82"
                            strokeWidth="2.6"
                        />
                        <path
                            d="M 198 296 L 198 196 Q 198 126 44 80 L 44 296 Z"
                            fill="none"
                            stroke="#F7DCA0"
                            strokeOpacity="0.38"
                            strokeWidth="1.4"
                        />
                        <circle cx="118" cy="204" r="6" fill="#F2CE86" fillOpacity="0.88" />
                        {/* Lower Carved Geometric Coffer */}
                        <rect
                            x="30"
                            y="340"
                            width="182"
                            height="208"
                            rx="6"
                            fill="#08241A"
                            stroke="#D4A857"
                            strokeOpacity="0.82"
                            strokeWidth="2.6"
                        />
                        <rect
                            x="46"
                            y="356"
                            width="150"
                            height="176"
                            rx="3"
                            fill="none"
                            stroke="#F7DCA0"
                            strokeOpacity="0.4"
                            strokeWidth="1.4"
                        />
                        <path
                            d="M 121 418 L 140 444 L 121 470 L 102 444 Z"
                            fill="none"
                            stroke="#D4A857"
                            strokeOpacity="0.8"
                            strokeWidth="2"
                        />
                        {/* Hammered Copper-Gold Door Knocker (کوبهٔ در) */}
                        <circle cx="36" cy="348" r="18" fill="#0B2F22" stroke="#F7DCA0" strokeWidth="2.4" />
                        <circle cx="36" cy="348" r="11" fill="url(#leaf-r-knocker)" />
                        <circle cx="36" cy="372" r="12" fill="none" stroke="#F7DCA0" strokeWidth="3" />
                    </svg>
                </motion.div>
            </div>
            </div>
        </motion.div>
    );
}
