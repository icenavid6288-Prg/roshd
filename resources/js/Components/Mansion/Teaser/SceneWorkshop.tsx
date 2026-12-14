import { motion } from 'framer-motion';
import {
    TEASER_EASE,
    TEASER_FRAME_DIMENSIONS,
    TEASER_PALETTE,
    buildPointedArchPath,
    type TeaserViewportMode,
} from './teaserTokens';

interface SceneWorkshopProps {
    viewport: TeaserViewportMode;
    reduced: boolean;
}

/**
 * Scene 4 · Full-Bleed Spatial Atelier Workbench with 3 Sequentially Labeled Teen Deliverables
 *
 * - Lifted drafting workbench clears the bottom progress dock completely (zero overlap on
 *   Desktop 16:9 and Mobile 9:16).
 * - Three tangible artifacts on the workbench reveal one-by-one with large, high-contrast
 *   Persian plaques (all immediately static and readable when `prefers-reduced-motion` is on):
 *     1. «نمونه‌کار هوش مصنوعی»
 *     2. «ارائهٔ واقعی»
 *     3. «محصول یا خدمت کوچک آزمایشی»
 */
export function SceneWorkshop({ viewport, reduced }: SceneWorkshopProps) {
    const isMobile = viewport === 'mobile';
    const dim = TEASER_FRAME_DIMENSIONS[viewport];

    const lampX = isMobile ? 270 : 540;
    const lampY = isMobile ? 256 : 82;

    const label1Delay = reduced ? 0 : 0.25;
    const label2Delay = reduced ? 0 : 0.85;
    const label3Delay = reduced ? 0 : 1.45;
    const labelAnimDuration = reduced ? 0 : 0.48;

    return (
        <motion.div
            initial={reduced ? false : { scale: 0.985 }}
            animate={{ scale: reduced ? 1 : 1.03 }}
            transition={{ duration: reduced ? 0 : 5.4, ease: TEASER_EASE }}
            className="relative h-full w-full overflow-hidden"
            style={{ transformOrigin: isMobile ? '50% 52%' : '35% 48%' }}
            aria-hidden="true"
        >
            <svg viewBox={dim.viewBox} className="h-full w-full" preserveAspectRatio="xMidYMid slice">
                <defs>
                    <linearGradient id="ws-wall-bg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#051710" />
                        <stop offset="56%" stopColor="#0B2F22" />
                        <stop offset="100%" stopColor="#04130D" />
                    </linearGradient>

                    <radialGradient
                        id="ws-lamp-cone"
                        cx={`${(lampX / dim.width) * 100}%`}
                        cy={`${(lampY / dim.height) * 100}%`}
                        r="62%"
                    >
                        <stop offset="0%" stopColor="#FFF8E6" stopOpacity="0.56" />
                        <stop offset="34%" stopColor="#E6BE78" stopOpacity="0.22" />
                        <stop offset="72%" stopColor="#0B2F22" stopOpacity="0.06" />
                        <stop offset="100%" stopColor="#04150F" stopOpacity="0" />
                    </radialGradient>

                    <linearGradient id="ws-table-surface" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#F9F3E6" />
                        <stop offset="55%" stopColor="#ECE1CA" />
                        <stop offset="100%" stopColor="#D7C49E" />
                    </linearGradient>

                    <linearGradient id="ws-brass-edge" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#8A6126" />
                        <stop offset="45%" stopColor="#F5D38E" />
                        <stop offset="100%" stopColor="#7C5620" />
                    </linearGradient>

                    <linearGradient id="ws-floor-shadow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#020B08" stopOpacity="0.72" />
                        <stop offset="60%" stopColor="#04150F" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#04150F" stopOpacity="0" />
                    </linearGradient>
                </defs>

                {/* Deep Emerald Atelier Wall */}
                <rect x="0" y="0" width={dim.width} height={dim.height} fill="url(#ws-wall-bg)" />

                {/* Background Arched Mansion Studio Niches Connecting the Architectural Spine */}
                <g stroke={TEASER_PALETTE.goldMid} strokeOpacity="0.18" fill="none" strokeWidth="1.4">
                    {!isMobile ? (
                        <>
                            <path d={buildPointedArchPath({ cx: 230, baseY: 360, halfWidth: 112, shoulderY: 184, apexY: 72 })} />
                            <path d={buildPointedArchPath({ cx: 540, baseY: 360, halfWidth: 112, shoulderY: 184, apexY: 72 })} />
                            <path d={buildPointedArchPath({ cx: 850, baseY: 360, halfWidth: 112, shoulderY: 184, apexY: 72 })} />
                        </>
                    ) : (
                        <>
                            <path d={buildPointedArchPath({ cx: 155, baseY: 420, halfWidth: 74, shoulderY: 266, apexY: 182 })} />
                            <path d={buildPointedArchPath({ cx: 385, baseY: 420, halfWidth: 74, shoulderY: 266, apexY: 182 })} />
                        </>
                    )}
                </g>

                {/* Overhead Brass Atelier Pendant Lamp & Volumetric Warm Light Cone */}
                <g>
                    <line x1={lampX} y1="0" x2={lampX} y2={lampY - 12} stroke="#D4A857" strokeWidth="2.4" />
                    <path
                        d={`M ${lampX - 42} ${lampY + 12} Q ${lampX} ${lampY - 24} ${lampX + 42} ${lampY + 12} Z`}
                        fill="#0C3124"
                        stroke="#F5D38E"
                        strokeWidth="2"
                    />
                    <ellipse cx={lampX} cy={lampY + 12} rx="36" ry="7.5" fill="#FFF7E4" fillOpacity="0.94" />
                    <polygon
                        points={
                            isMobile
                                ? `${lampX - 36},${lampY + 14} ${lampX + 36},${lampY + 14} 520,760 20,760`
                                : `${lampX - 40},${lampY + 14} ${lampX + 40},${lampY + 14} 1120,730 -20,730`
                        }
                        fill="url(#ws-lamp-cone)"
                    />
                </g>

                {/* ═══════════════════════════════════════════════════════════════════
                    DESKTOP 16:9 WORKBENCH — Cleared cleanly above bottom dock (y <= 724)
                   ═══════════════════════════════════════════════════════════════════ */}
                {!isMobile ? (
                    <g data-testid="workshop-table-desktop">
                        {/* Cast Shadow Below Drafting Table (leaves y=755..900 completely clear for dock) */}
                        <polygon points="18,722 1094,722 1054,772 52,772" fill="url(#ws-floor-shadow)" />

                        {/* Workbench Tabletop Slab (y = 286 .. 702) */}
                        <polygon
                            points="92,286 1010,286 1096,702 16,702"
                            fill="url(#ws-table-surface)"
                            stroke="#C89A54"
                            strokeWidth="2.8"
                        />
                        {/* Brushed Brass Front Apron (y = 702 .. 722) */}
                        <polygon points="16,702 1096,702 1096,722 16,722" fill="url(#ws-brass-edge)" />

                        {/* Subtle Architectural Drafting Grid */}
                        <g stroke="#0B2F22" strokeOpacity="0.08" strokeWidth="1.1">
                            {[346, 412, 486, 568, 646].map((y) => (
                                <line key={y} x1={92 - (y - 286) * 0.18} y1={y} x2={1010 + (y - 286) * 0.2} y2={y} />
                            ))}
                            {[210, 340, 470, 600, 730, 860, 960].map((x) => (
                                <line key={x} x1={x} y1="288" x2={x + (x - 550) * 0.19} y2="700" />
                            ))}
                        </g>

                        {/* Top Brass Drafting Ruler */}
                        <rect x="132" y="298" width="840" height="9" rx="2" fill="#0B2F22" fillOpacity="0.82" />
                        <line
                            x1="144"
                            y1="302.5"
                            x2="960"
                            y2="302.5"
                            stroke="#F7DCA0"
                            strokeOpacity="0.6"
                            strokeDasharray="7 9"
                            strokeWidth="1.4"
                        />

                        {/* Background Open Future Portfolio Binder on Desk (where outputs gather) */}
                        <motion.g
                            initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0.2, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: reduced ? 0 : 0.55, delay: reduced ? 0 : 0.06, ease: TEASER_EASE }}
                        >
                            <polygon points="118,340 444,340 426,496 94,496" fill="#0B2F22" fillOpacity="0.14" />
                            <polygon points="112,332 436,332 418,488 88,488" fill="#0B2F22" stroke="#D4A857" strokeWidth="2.2" />
                            <rect x="148" y="320" width="46" height="12" rx="3" fill="#C9652B" />
                            <rect x="202" y="322" width="54" height="10" rx="3" fill="#F7DCA0" />
                            <polygon points="124,342 260,342 252,476 104,476" fill="#FAF8F2" stroke="#D4A857" strokeWidth="1.2" />
                            <rect x="132" y="356" width="110" height="54" rx="4" fill="#0B2F22" fillOpacity="0.12" stroke="#0B2F22" strokeOpacity="0.3" />
                            <path d="M 142 402 L 168 378 L 194 392 L 216 370 L 234 402 Z" fill="#134231" fillOpacity="0.65" />
                            <circle cx="220" cy="370" r="6" fill="#C9652B" />
                            <line x1="128" y1="426" x2="232" y2="426" stroke="#0B2F22" strokeWidth="3" strokeLinecap="round" />
                            <line x1="124" y1="442" x2="210" y2="442" stroke="#325243" strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" />
                            <line x1="122" y1="456" x2="194" y2="456" stroke="#325243" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />

                            <polygon points="274,342 422,342 406,476 266,476" fill="#FAF8F2" stroke="#D4A857" strokeWidth="1.2" />
                            <rect x="288" y="356" width="52" height="46" rx="4" fill="#F3EBD8" stroke="#C89A54" strokeWidth="1.4" />
                            <rect x="350" y="356" width="52" height="46" rx="4" fill="#0B2F22" fillOpacity="0.08" stroke="#0B2F22" strokeOpacity="0.28" />
                            <rect x="284" y="414" width="114" height="44" rx="4" fill="#0B2F22" fillOpacity="0.06" stroke="#C89A54" strokeWidth="1.2" />
                            <line x1="296" y1="430" x2="364" y2="430" stroke="#C9652B" strokeWidth="2.6" strokeLinecap="round" />
                            <line x1="296" y1="444" x2="382" y2="444" stroke="#0B2F22" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
                            {[364, 394, 424, 454].map((ry) => (
                                <ellipse key={ry} cx="264" cy={ry} rx="9" ry="4" fill="none" stroke="#F5D38E" strokeWidth="2.2" />
                            ))}
                        </motion.g>

                        {/* ═══ LABELED ARTIFACT 1: «نمونه‌کار هوش مصنوعی» ═══ */}
                        <motion.g
                            initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0.16, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: labelAnimDuration, delay: label1Delay, ease: TEASER_EASE }}
                        >
                            <polygon points="502,332 964,332 996,492 516,492" fill="#0B2F22" fillOpacity="0.13" />
                            <polygon points="496,324 958,324 990,484 510,484" fill="#FFFFFF" stroke="#0B2F22" strokeWidth="2" />
                            {[
                                [510, 336],
                                [944, 336],
                                [972, 470],
                                [526, 470],
                            ].map(([tx, ty], i) => (
                                <circle key={i} cx={tx} cy={ty} r="4.5" fill="#D4A857" stroke="#0B2F22" strokeWidth="1.3" />
                            ))}

                            {/* 3 Connected AI Prompt -> Workflow -> Output Storyboard Frames (raised for crisp label plate) */}
                            <rect x="536" y="340" width="112" height="82" rx="6" fill="#0B2F22" stroke="#D4A857" strokeWidth="1.6" />
                            <line x1="552" y1="360" x2="626" y2="360" stroke="#F7DCA0" strokeWidth="2.8" strokeLinecap="round" />
                            <line x1="552" y1="376" x2="612" y2="376" stroke="#FAF8F2" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
                            <rect x="552" y="392" width="76" height="18" rx="4" fill="#C9652B" fillOpacity="0.88" />

                            <rect x="688" y="336" width="116" height="86" rx="6" fill="#F8F2E4" stroke="#C89A54" strokeWidth="1.8" />
                            <path d="M 712 379 L 746 356 L 782 380 L 748 404 Z" fill="none" stroke="#C9652B" strokeWidth="2" />
                            <circle cx="712" cy="379" r="5.5" fill="#0B2F22" />
                            <circle cx="746" cy="356" r="6" fill="#C9652B" />
                            <circle cx="782" cy="380" r="5.5" fill="#0B2F22" />
                            <circle cx="748" cy="404" r="5.5" fill="#D4A857" />

                            <rect x="844" y="340" width="106" height="82" rx="6" fill="#FAF8F2" stroke="#0B2F22" strokeOpacity="0.65" strokeWidth="1.6" />
                            <rect x="858" y="352" width="78" height="32" rx="4" fill="#0B2F22" fillOpacity="0.1" />
                            <line x1="860" y1="398" x2="920" y2="398" stroke="#0B2F22" strokeWidth="2.6" strokeLinecap="round" />
                            <line x1="860" y1="410" x2="904" y2="410" stroke="#C9652B" strokeWidth="2.2" strokeLinecap="round" />

                            <line x1="652" y1="380" x2="682" y2="380" stroke="#C9652B" strokeWidth="2.6" strokeLinecap="round" />
                            <polygon points="684,380 674,374 674,386" fill="#C9652B" />
                            <line x1="808" y1="380" x2="838" y2="380" stroke="#C9652B" strokeWidth="2.6" strokeLinecap="round" />
                            <polygon points="840,380 830,374 830,386" fill="#C9652B" />

                            {/* Drafting Pencil */}
                            <g transform="rotate(-14 470 420)">
                                <rect x="458" y="344" width="11" height="122" rx="2" fill="#C9652B" stroke="#0B2F22" strokeWidth="1.4" />
                                <polygon points="458,466 469,466 463.5,484" fill="#F3EBD8" stroke="#0B2F22" strokeWidth="1.2" />
                                <polygon points="461,478 466,478 463.5,484" fill="#0B2F22" />
                                <rect x="458" y="336" width="11" height="10" rx="2" fill="#D4A857" />
                            </g>

                            {/* High-Contrast Architectural Plaque 1 */}
                            <g data-workshop-label="1">
                                <rect
                                    x="592"
                                    y="436"
                                    width="308"
                                    height="42"
                                    rx="10"
                                    fill="#061E15"
                                    stroke="#F5D38E"
                                    strokeWidth="2"
                                />
                                <text
                                    x="746"
                                    y="464"
                                    textAnchor="middle"
                                    fill="#FAF8F2"
                                    fontSize="21"
                                    fontWeight="900"
                                    direction="rtl"
                                    unicodeBidi="embed"
                                >
                                    نمونه‌کار هوش مصنوعی
                                </text>
                            </g>
                        </motion.g>

                        {/* ═══ LABELED ARTIFACT 2: «ارائهٔ واقعی» ═══ */}
                        <motion.g
                            initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0.16, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: labelAnimDuration, delay: label2Delay, ease: TEASER_EASE }}
                        >
                            {/* Fanned Presentation Cue / Slide Deck Cards */}
                            <g transform="rotate(-5 258 574)">
                                <rect x="132" y="518" width="212" height="104" rx="8" fill="#ECE1C9" stroke="#C89A54" strokeWidth="1.6" />
                            </g>
                            <g transform="rotate(1.5 266 576)">
                                <rect x="148" y="520" width="218" height="106" rx="8" fill="#FAF8F2" stroke="#0B2F22" strokeWidth="2" />
                                <rect x="164" y="534" width="186" height="12" rx="4" fill="#0B2F22" />
                                <rect x="164" y="556" width="80" height="54" rx="5" fill="#F3EBD8" stroke="#C89A54" strokeWidth="1.4" />
                                <circle cx="204" cy="583" r="15" fill="#C9652B" fillOpacity="0.88" />
                                <path d="M 200 576 L 212 583 L 200 590 Z" fill="#FAF8F2" />
                                <line x1="260" y1="566" x2="340" y2="566" stroke="#0B2F22" strokeWidth="3" strokeLinecap="round" />
                                <line x1="260" y1="582" x2="332" y2="582" stroke="#325243" strokeOpacity="0.65" strokeWidth="2.2" strokeLinecap="round" />
                                <line x1="260" y1="598" x2="314" y2="598" stroke="#325243" strokeOpacity="0.45" strokeWidth="2.2" strokeLinecap="round" />
                            </g>

                            {/* Tabletop Studio Condenser Microphone */}
                            <g>
                                <ellipse cx="436" cy="624" rx="38" ry="13" fill="#0B2F22" stroke="#D4A857" strokeWidth="2" />
                                <rect x="431" y="586" width="10" height="36" rx="3" fill="#0B2F22" />
                                <path d="M 410 562 L 410 580 Q 436 594 462 580 L 462 562" fill="none" stroke="#D4A857" strokeWidth="3" strokeLinecap="round" />
                                <rect x="418" y="514" width="36" height="62" rx="18" fill="#0B2F22" stroke="#F5D38E" strokeWidth="2.2" />
                                {[527, 535, 543, 551].map((gy) => (
                                    <line key={gy} x1="425" y1={gy} x2="447" y2={gy} stroke="#F7DCA0" strokeOpacity="0.72" strokeWidth="1.5" />
                                ))}
                                <circle cx="436" cy="564" r="3.8" fill="#C9652B" />
                                <path d="M 466 534 Q 478 546 466 558" fill="none" stroke="#C9652B" strokeOpacity="0.72" strokeWidth="2.2" strokeLinecap="round" />
                                <path d="M 477 524 Q 492 546 477 568" fill="none" stroke="#C9652B" strokeOpacity="0.38" strokeWidth="2" strokeLinecap="round" />
                            </g>

                            {/* High-Contrast Architectural Plaque 2 */}
                            <g data-workshop-label="2">
                                <rect
                                    x="166"
                                    y="646"
                                    width="244"
                                    height="42"
                                    rx="10"
                                    fill="#061E15"
                                    stroke="#F5D38E"
                                    strokeWidth="2"
                                />
                                <text
                                    x="288"
                                    y="674"
                                    textAnchor="middle"
                                    fill="#FAF8F2"
                                    fontSize="21"
                                    fontWeight="900"
                                    direction="rtl"
                                    unicodeBidi="embed"
                                >
                                    ارائهٔ واقعی
                                </text>
                            </g>
                        </motion.g>

                        {/* ═══ LABELED ARTIFACT 3: «محصول یا خدمت کوچک آزمایشی» ═══ */}
                        <motion.g
                            initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0.16, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: labelAnimDuration, delay: label3Delay, ease: TEASER_EASE }}
                        >
                            {/* Dark Emerald Self-Healing Cutting Mat */}
                            <polygon points="544,508 998,508 1028,686 552,686" fill="#0A2C20" stroke="#D4A857" strokeWidth="2" />
                            <g stroke="#F7DCA0" strokeOpacity="0.14" strokeWidth="1">
                                {[548, 588, 628].map((my) => (
                                    <line key={my} x1="554" y1={my} x2="1014" y2={my} />
                                ))}
                                {[620, 700, 780, 860, 940].map((mx) => (
                                    <line key={mx} x1={mx} y1="512" x2={mx + 12} y2="682" />
                                ))}
                            </g>

                            {/* Digital Mini-Product Prototype Tablet */}
                            <rect x="576" y="522" width="210" height="108" rx="11" fill="#051710" stroke="#F5D38E" strokeWidth="2.2" />
                            <rect x="588" y="531" width="186" height="90" rx="5" fill="#FAF8F2" />
                            <rect x="598" y="539" width="166" height="14" rx="3" fill="#0B2F22" />
                            <circle cx="607" cy="546" r="2.8" fill="#F7DCA0" />
                            <rect x="598" y="560" width="94" height="52" rx="4" fill="#F3EBD8" stroke="#C89A54" strokeWidth="1.2" />
                            <line x1="607" y1="574" x2="674" y2="574" stroke="#0B2F22" strokeWidth="2.4" strokeLinecap="round" />
                            <line x1="607" y1="586" x2="660" y2="586" stroke="#325243" strokeOpacity="0.55" strokeWidth="1.8" strokeLinecap="round" />
                            <rect x="607" y="595" width="52" height="10" rx="3" fill="#C9652B" />
                            <rect x="700" y="560" width="64" height="23" rx="4" fill="#0B2F22" fillOpacity="0.1" />
                            <rect x="700" y="589" width="64" height="23" rx="4" fill="#C9652B" fillOpacity="0.18" />

                            {/* Tactile Physical Craft Packaging Prototype Box */}
                            <g>
                                <polygon points="826,604 902,572 978,604 902,638" fill="#020B08" fillOpacity="0.45" />
                                <polygon points="828,554 902,522 976,554 902,586" fill="#F7DCA0" stroke="#0B2F22" strokeWidth="2" />
                                <polygon points="828,554 902,586 902,630 828,598" fill="#FAF8F2" stroke="#0B2F22" strokeWidth="1.8" />
                                <polygon points="976,554 902,586 902,630 976,598" fill="#C9652B" stroke="#0B2F22" strokeWidth="1.8" />
                                <polygon points="884,530 920,546 902,554 866,538" fill="#0B2F22" />
                                <polygon points="858,567 875,575 875,619 858,611" fill="#0B2F22" fillOpacity="0.86" />
                            </g>

                            {/* High-Contrast Architectural Plaque 3 */}
                            <g data-workshop-label="3">
                                <rect
                                    x="576"
                                    y="646"
                                    width="422"
                                    height="42"
                                    rx="10"
                                    fill="#061E15"
                                    stroke="#F5D38E"
                                    strokeWidth="2"
                                />
                                <text
                                    x="787"
                                    y="674"
                                    textAnchor="middle"
                                    fill="#FAF8F2"
                                    fontSize="20"
                                    fontWeight="900"
                                    direction="rtl"
                                    unicodeBidi="embed"
                                >
                                    محصول یا خدمت کوچک آزمایشی
                                </text>
                            </g>
                        </motion.g>
                    </g>
                ) : (
                    /* ═══════════════════════════════════════════════════════════════════
                       MOBILE 9:16 WORKBENCH — Cleared cleanly above bottom dock (y <= 766)
                       All 3 plaques strictly inside safe visible band x = 64 .. 476
                       ═══════════════════════════════════════════════════════════════════ */
                    <g data-testid="workshop-table-mobile">
                        <polygon points="48,766 492,766 472,804 68,804" fill="url(#ws-floor-shadow)" />
                        <polygon
                            points="58,342 482,342 508,752 32,752"
                            fill="url(#ws-table-surface)"
                            stroke="#C89A54"
                            strokeWidth="2.4"
                        />
                        <rect x="32" y="752" width="476" height="14" fill="url(#ws-brass-edge)" />
                        <g stroke="#0B2F22" strokeOpacity="0.08" strokeWidth="1">
                            {[408, 482, 560, 642, 710].map((y) => (
                                <line key={y} x1="44" y1={y} x2="496" y2={y} />
                            ))}
                            {[130, 200, 270, 340, 410].map((x) => (
                                <line key={x} x1={x} y1="344" x2={x + (x - 270) * 0.12} y2="750" />
                            ))}
                        </g>

                        {/* Background Open Portfolio Notebook (top-left) */}
                        <motion.g
                            initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0.25, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: reduced ? 0 : 0.5, delay: reduced ? 0 : 0.06, ease: TEASER_EASE }}
                        >
                            <rect x="68" y="362" width="154" height="122" rx="6" fill="#0B2F22" stroke="#D4A857" strokeWidth="1.8" />
                            <rect x="76" y="370" width="64" height="106" rx="3" fill="#FAF8F2" />
                            <rect x="150" y="370" width="64" height="106" rx="3" fill="#FAF8F2" />
                            <rect x="83" y="382" width="50" height="36" rx="3" fill="#134231" fillOpacity="0.2" />
                            <circle cx="122" cy="395" r="4.5" fill="#C9652B" />
                            <line x1="83" y1="432" x2="132" y2="432" stroke="#0B2F22" strokeWidth="2.4" strokeLinecap="round" />
                            <line x1="83" y1="446" x2="122" y2="446" stroke="#325243" strokeOpacity="0.5" strokeWidth="1.8" strokeLinecap="round" />
                            <rect x="157" y="382" width="50" height="32" rx="3" fill="#F3EBD8" stroke="#C89A54" />
                            <rect x="157" y="422" width="50" height="38" rx="3" fill="#0B2F22" fillOpacity="0.08" />
                            {[388, 412, 436, 460].map((ry) => (
                                <ellipse key={ry} cx="145" cy={ry} rx="5.5" ry="2.8" fill="none" stroke="#F5D38E" strokeWidth="1.6" />
                            ))}
                        </motion.g>

                        {/* ═══ MOBILE LABELED ARTIFACT 1: «نمونه‌کار هوش مصنوعی» ═══ */}
                        <motion.g
                            initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0.16, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: labelAnimDuration, delay: label1Delay, ease: TEASER_EASE }}
                        >
                            <rect x="242" y="362" width="228" height="88" rx="6" fill="#FFFFFF" stroke="#0B2F22" strokeWidth="1.8" />
                            <rect x="256" y="374" width="56" height="64" rx="4" fill="#0B2F22" />
                            <rect x="328" y="374" width="56" height="64" rx="4" fill="#F8F2E4" stroke="#C89A54" />
                            <circle cx="356" cy="395" r="5.5" fill="#C9652B" />
                            <circle cx="356" cy="421" r="5.5" fill="#0B2F22" />
                            <line x1="356" y1="401" x2="356" y2="415" stroke="#C9652B" strokeWidth="2" />
                            <rect x="400" y="374" width="56" height="64" rx="4" fill="#FAF8F2" stroke="#0B2F22" strokeOpacity="0.5" />
                            <rect x="408" y="384" width="40" height="18" rx="3" fill="#C9652B" fillOpacity="0.82" />
                            <line x1="314" y1="406" x2="326" y2="406" stroke="#C9652B" strokeWidth="2" />
                            <line x1="386" y1="406" x2="398" y2="406" stroke="#C9652B" strokeWidth="2" />

                            <g data-workshop-label="1">
                                <rect
                                    x="236"
                                    y="458"
                                    width="238"
                                    height="38"
                                    rx="9"
                                    fill="#061E15"
                                    stroke="#F5D38E"
                                    strokeWidth="1.8"
                                />
                                <text
                                    x="355"
                                    y="483"
                                    textAnchor="middle"
                                    fill="#FAF8F2"
                                    fontSize="16.5"
                                    fontWeight="900"
                                    direction="rtl"
                                    unicodeBidi="embed"
                                >
                                    نمونه‌کار هوش مصنوعی
                                </text>
                            </g>
                        </motion.g>

                        {/* ═══ MOBILE LABELED ARTIFACT 2: «ارائهٔ واقعی» ═══ */}
                        <motion.g
                            initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0.16, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: labelAnimDuration, delay: label2Delay, ease: TEASER_EASE }}
                        >
                            <rect x="68" y="518" width="114" height="94" rx="7" fill="#FAF8F2" stroke="#0B2F22" strokeWidth="1.8" />
                            <rect x="78" y="528" width="94" height="10" rx="3" fill="#0B2F22" />
                            <circle cx="102" cy="570" r="14" fill="#C9652B" />
                            <path d="M 98 564 L 109 570 L 98 576 Z" fill="#FAF8F2" />
                            <line x1="126" y1="562" x2="168" y2="562" stroke="#0B2F22" strokeWidth="2.4" strokeLinecap="round" />
                            <line x1="126" y1="576" x2="162" y2="576" stroke="#325243" strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" />

                            <ellipse cx="212" cy="608" rx="22" ry="8" fill="#0B2F22" stroke="#D4A857" strokeWidth="1.6" />
                            <rect x="208" y="582" width="8" height="24" fill="#0B2F22" />
                            <rect x="198" y="534" width="28" height="50" rx="14" fill="#0B2F22" stroke="#F5D38E" strokeWidth="1.8" />
                            {[545, 553, 561].map((gy) => (
                                <line key={gy} x1="204" y1={gy} x2="220" y2={gy} stroke="#F7DCA0" strokeOpacity="0.7" strokeWidth="1.4" />
                            ))}

                            <g data-workshop-label="2">
                                <rect
                                    x="68"
                                    y="624"
                                    width="166"
                                    height="38"
                                    rx="9"
                                    fill="#061E15"
                                    stroke="#F5D38E"
                                    strokeWidth="1.8"
                                />
                                <text
                                    x="151"
                                    y="649"
                                    textAnchor="middle"
                                    fill="#FAF8F2"
                                    fontSize="16.5"
                                    fontWeight="900"
                                    direction="rtl"
                                    unicodeBidi="embed"
                                >
                                    ارائهٔ واقعی
                                </text>
                            </g>
                        </motion.g>

                        {/* ═══ MOBILE LABELED ARTIFACT 3: «محصول یا خدمت کوچک آزمایشی» ═══ */}
                        <motion.g
                            initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0.16, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: labelAnimDuration, delay: label3Delay, ease: TEASER_EASE }}
                        >
                            <rect x="252" y="514" width="218" height="150" rx="8" fill="#0A2C20" stroke="#D4A857" strokeWidth="1.8" />
                            {/* Digital Prototype Tablet */}
                            <rect x="268" y="526" width="186" height="68" rx="7" fill="#051710" stroke="#F5D38E" strokeWidth="1.6" />
                            <rect x="275" y="532" width="172" height="56" rx="4" fill="#FAF8F2" />
                            <rect x="281" y="537" width="160" height="10" rx="2" fill="#0B2F22" />
                            <rect x="281" y="551" width="88" height="31" rx="3" fill="#F3EBD8" stroke="#C89A54" />
                            <rect x="375" y="551" width="66" height="31" rx="3" fill="#C9652B" fillOpacity="0.88" />
                            {/* Physical Mini-Product Box */}
                            <polygon points="316,620 361,602 406,620 361,638" fill="#F7DCA0" stroke="#0B2F22" strokeWidth="1.5" />
                            <polygon points="316,620 361,638 361,658 316,640" fill="#FAF8F2" stroke="#0B2F22" strokeWidth="1.4" />
                            <polygon points="406,620 361,638 361,658 406,640" fill="#C9652B" stroke="#0B2F22" strokeWidth="1.4" />

                            {/* Subtle Gold Pointer Connector from Mat to Plaque */}
                            <line x1="361" y1="664" x2="361" y2="684" stroke="#F5D38E" strokeWidth="1.8" />

                            <g data-workshop-label="3">
                                <rect
                                    x="84"
                                    y="684"
                                    width="372"
                                    height="40"
                                    rx="9"
                                    fill="#061E15"
                                    stroke="#F5D38E"
                                    strokeWidth="1.8"
                                />
                                <text
                                    x="270"
                                    y="710"
                                    textAnchor="middle"
                                    fill="#FAF8F2"
                                    fontSize="16.5"
                                    fontWeight="900"
                                    direction="rtl"
                                    unicodeBidi="embed"
                                >
                                    محصول یا خدمت کوچک آزمایشی
                                </text>
                            </g>
                        </motion.g>
                    </g>
                )}
            </svg>
        </motion.div>
    );
}
