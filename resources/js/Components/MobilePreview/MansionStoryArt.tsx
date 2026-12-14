import React from 'react';
import {
    TEASER_PALETTE,
    buildPointedArchPath,
} from '@/Components/Mansion/Teaser/teaserTokens';

interface ArtProps {
    className?: string;
}

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const toFa = (n: number | string) =>
    String(n).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);

/**
 * Lobby Architectural Threshold — echoes SceneDoorway.tsx & MansionLobbyView.tsx:
 * Triple-stepped Iranian pointed arch, fluted pilasters, keystone finial,
 * open Door 4 with warm golden-copper floor light spill, and 12 clerestory arches (3 lit + 4th active).
 */
export function MansionLobbyThresholdArt({
    completedCount = 3,
    activeDoorNumber = 4,
    className = '',
}: ArtProps & { completedCount?: number; activeDoorNumber?: number }) {
    const cx = 180;
    const baseY = 172;
    const outerArch = buildPointedArchPath({ cx, baseY, halfWidth: 66, shoulderY: 96, apexY: 46 });
    const innerArch = buildPointedArchPath({ cx, baseY, halfWidth: 55, shoulderY: 102, apexY: 58 });

    return (
        <svg
            viewBox="0 0 360 202"
            className={`block h-auto w-full ${className}`}
            aria-hidden="true"
        >
            <defs>
                <linearGradient id="ml-wall" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={TEASER_PALETTE.emeraldVoid} />
                    <stop offset="60%" stopColor={TEASER_PALETTE.emeraldBase} />
                    <stop offset="100%" stopColor={TEASER_PALETTE.emeraldDeep} />
                </linearGradient>
                <radialGradient id="ml-door-glow" cx="50%" cy="54%" r="48%">
                    <stop offset="0%" stopColor={TEASER_PALETTE.goldHighlight} stopOpacity="0.92" />
                    <stop offset="45%" stopColor={TEASER_PALETTE.goldLight} stopOpacity="0.44" />
                    <stop offset="100%" stopColor={TEASER_PALETTE.emeraldBase} stopOpacity="0" />
                </radialGradient>
                <linearGradient id="ml-floor-spill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FFF7E4" stopOpacity="0.72" />
                    <stop offset="60%" stopColor={TEASER_PALETTE.goldLight} stopOpacity="0.24" />
                    <stop offset="100%" stopColor={TEASER_PALETTE.emeraldVoid} stopOpacity="0" />
                </linearGradient>
            </defs>

            {/* Mansion stone hall backdrop */}
            <rect width="360" height="202" fill="url(#ml-wall)" />

            {/* Side architectural wall niches & cornice lines */}
            <line x1="0" y1="36" x2="360" y2="36" stroke={TEASER_PALETTE.goldMid} strokeOpacity="0.22" strokeWidth="1" />
            <line x1="0" y1="100" x2="104" y2="100" stroke={TEASER_PALETTE.goldMid} strokeOpacity="0.18" strokeWidth="1" />
            <line x1="256" y1="100" x2="360" y2="100" stroke={TEASER_PALETTE.goldMid} strokeOpacity="0.18" strokeWidth="1" />

            <path
                d={buildPointedArchPath({ cx: 52, baseY: 168, halfWidth: 28, shoulderY: 108, apexY: 74 })}
                fill="none"
                stroke={TEASER_PALETTE.goldMid}
                strokeOpacity="0.26"
                strokeWidth="1.2"
            />
            <path
                d={buildPointedArchPath({ cx: 308, baseY: 168, halfWidth: 28, shoulderY: 108, apexY: 74 })}
                fill="none"
                stroke={TEASER_PALETTE.goldMid}
                strokeOpacity="0.26"
                strokeWidth="1.2"
            />

            {/* 12 In-World Clerestory Mansion Arches along upper cornice (progress integrated in architecture) */}
            {Array.from({ length: 12 }, (_, idx) => {
                const doorNum = idx + 1;
                const wx = 30 + idx * 27.2;
                const isDone = doorNum <= completedCount;
                const isActive = doorNum === activeDoorNumber;
                const archD = buildPointedArchPath({
                    cx: wx,
                    baseY: 31,
                    halfWidth: 8.2,
                    shoulderY: 19,
                    apexY: 12,
                });
                return (
                    <g key={doorNum}>
                        <path
                            d={archD}
                            fill={
                                isActive
                                    ? TEASER_PALETTE.copperCore
                                    : isDone
                                      ? TEASER_PALETTE.goldLight
                                      : '#061A12'
                            }
                            fillOpacity={isActive ? 0.95 : isDone ? 0.85 : 0.9}
                            stroke={
                                isActive
                                    ? TEASER_PALETTE.goldHighlight
                                    : isDone
                                      ? TEASER_PALETTE.goldMid
                                      : 'rgba(200,154,84,0.34)'
                            }
                            strokeWidth={isActive ? 1.5 : 1}
                        />
                        {isActive && (
                            <circle cx={wx} cy={22} r="2.2" fill={TEASER_PALETTE.goldHighlight} />
                        )}
                    </g>
                );
            })}

            {/* Perspective stone floor */}
            <rect x="0" y={baseY} width="360" height={202 - baseY} fill="#051811" />
            <line x1="0" y1={baseY} x2="360" y2={baseY} stroke={TEASER_PALETTE.goldMid} strokeOpacity="0.55" strokeWidth="1.4" />
            {[-3, -2, -1, 0, 1, 2, 3].map((slot) => (
                <line
                    key={slot}
                    x1={cx + slot * 30}
                    y1={baseY}
                    x2={cx + slot * 64}
                    y2="202"
                    stroke={TEASER_PALETTE.goldMid}
                    strokeOpacity="0.14"
                    strokeWidth="1"
                />
            ))}

            {/* Volumetric threshold light spilling from open Door 4 */}
            <polygon
                points={`${cx - 52},${baseY} ${cx + 52},${baseY} ${cx + 118},202 ${cx - 118},202`}
                fill="url(#ml-floor-spill)"
            />

            {/* Fluted pilasters */}
            {[-1, 1].map((dir) => {
                const px = dir === -1 ? cx - 76 : cx + 66;
                return (
                    <g key={dir}>
                        <rect
                            x={px}
                            y={96}
                            width={10}
                            height={baseY - 96}
                            fill="#072118"
                            stroke={TEASER_PALETTE.goldMid}
                            strokeWidth="1.1"
                        />
                        <rect x={px - 2} y={92} width={14} height={5} rx="1" fill={TEASER_PALETTE.emeraldBase} stroke={TEASER_PALETTE.goldLight} strokeWidth="1" />
                    </g>
                );
            })}

            {/* Carved Pointed Arch Frame & Keystone Finial */}
            <path d={outerArch} fill="#061D15" stroke={TEASER_PALETTE.goldMid} strokeWidth="2.2" />
            <path d={innerArch} fill="url(#ml-door-glow)" stroke={TEASER_PALETTE.goldLight} strokeOpacity="0.72" strokeWidth="1.2" />

            {/* Diamond Keystone Plaque at Apex */}
            <path
                d={`M ${cx} 36 L ${cx + 11} 47 L ${cx} 58 L ${cx - 11} 47 Z`}
                fill={TEASER_PALETTE.copperCore}
                stroke={TEASER_PALETTE.goldHighlight}
                strokeWidth="1.3"
            />
            <text
                x={cx}
                y={50.5}
                textAnchor="middle"
                fill={TEASER_PALETTE.goldHighlight}
                fontSize="9.5"
                fontWeight="900"
            >
                {toFa(activeDoorNumber)}
            </text>

            {/* Recessed Inner Corridor Arches visible through open Door 4 */}
            <path
                d={buildPointedArchPath({ cx, baseY, halfWidth: 34, shoulderY: 118, apexY: 84, closed: false })}
                fill="none"
                stroke={TEASER_PALETTE.goldHighlight}
                strokeOpacity="0.75"
                strokeWidth="1.4"
            />
            <path
                d={buildPointedArchPath({ cx, baseY, halfWidth: 20, shoulderY: 132, apexY: 108, closed: false })}
                fill="none"
                stroke={TEASER_PALETTE.goldLight}
                strokeOpacity="0.58"
                strokeWidth="1.1"
            />

            {/* Open Double-Leaf Carved Door Panels (swung inward/angled with brass knockers) */}
            <polygon
                points={`${cx - 55},${baseY} ${cx - 55},102 ${cx - 33},92 ${cx - 33},${baseY}`}
                fill={TEASER_PALETTE.emeraldMid}
                stroke={TEASER_PALETTE.goldLight}
                strokeWidth="1.3"
            />
            <polygon
                points={`${cx + 55},${baseY} ${cx + 55},102 ${cx + 33},92 ${cx + 33},${baseY}`}
                fill={TEASER_PALETTE.emeraldMid}
                stroke={TEASER_PALETTE.goldLight}
                strokeWidth="1.3"
            />
            <circle cx={cx - 38} cy={136} r="3" fill={TEASER_PALETTE.copperGlow} stroke={TEASER_PALETTE.goldHighlight} strokeWidth="0.9" />
            <circle cx={cx + 38} cy={136} r="3" fill={TEASER_PALETTE.copperGlow} stroke={TEASER_PALETTE.goldHighlight} strokeWidth="0.9" />

            {/* Copper threshold accent line */}
            <line
                x1={cx - 62}
                y1={baseY + 6}
                x2={cx + 62}
                y2={baseY + 6}
                stroke={TEASER_PALETTE.copperCore}
                strokeWidth="2.2"
                strokeLinecap="round"
            />
        </svg>
    );
}

/**
 * Miniature Mansion Pointed-Arch Doorway SVG used on every row of the 12-Door Corridor.
 * Reproduces frame, keystone numeral, double leaves, brass knocker (`کوبهٔ در`), and threshold light.
 */
export function MansionCorridorDoorSvg({
    doorNumber,
    status,
}: {
    doorNumber: number;
    status: 'completed' | 'active' | 'locked';
}) {
    const isCompleted = status === 'completed';
    const isActive = status === 'active';
    const isLocked = status === 'locked';

    const frameStroke = isActive
        ? TEASER_PALETTE.copperGlow
        : isCompleted
          ? TEASER_PALETTE.goldLight
          : 'rgba(200, 154, 84, 0.48)';

    const outerD = buildPointedArchPath({ cx: 36, baseY: 74, halfWidth: 24, shoulderY: 36, apexY: 14 });
    const innerD = buildPointedArchPath({ cx: 36, baseY: 74, halfWidth: 19, shoulderY: 39, apexY: 20 });

    return (
        <svg viewBox="0 0 72 90" className="block h-[76px] w-[62px] shrink-0" aria-hidden="true">
            {/* Threshold light spilling onto floor when completed or active */}
            {!isLocked && (
                <polygon
                    points="17,74 55,74 66,89 6,89"
                    fill={isActive ? '#F7DCA0' : '#E5C07B'}
                    fillOpacity={isActive ? 0.56 : 0.28}
                />
            )}

            {/* Carved Arch Frame */}
            <path
                d={outerD}
                fill={isLocked ? '#072017' : '#0B2F22'}
                stroke={frameStroke}
                strokeWidth={isActive ? 2.2 : 1.5}
            />

            {/* Interior Backing */}
            <path
                d={innerD}
                fill={isActive ? '#FFF6DE' : isCompleted ? '#F4CD82' : '#08241A'}
                fillOpacity={isActive ? 0.92 : isCompleted ? 0.34 : 1}
                stroke={isActive ? TEASER_PALETTE.copperCore : TEASER_PALETTE.goldMid}
                strokeOpacity={isLocked ? 0.35 : 0.78}
                strokeWidth="1"
            />

            {/* Door Leaves */}
            {isLocked ? (
                <>
                    {/* Closed double leaves + coffer trim */}
                    <line x1="36" y1="22" x2="36" y2="74" stroke={TEASER_PALETTE.goldMid} strokeOpacity="0.55" strokeWidth="1" />
                    <rect x="21" y="42" width="11" height="24" rx="1.5" fill="none" stroke={TEASER_PALETTE.goldMid} strokeOpacity="0.32" strokeWidth="0.9" />
                    <rect x="40" y="42" width="11" height="24" rx="1.5" fill="none" stroke={TEASER_PALETTE.goldMid} strokeOpacity="0.32" strokeWidth="0.9" />
                    {/* Closed knockers */}
                    <circle cx="32.5" cy="54" r="2" fill={TEASER_PALETTE.goldMid} fillOpacity="0.7" />
                    <circle cx="39.5" cy="54" r="2" fill={TEASER_PALETTE.goldMid} fillOpacity="0.7" />
                </>
            ) : (
                <>
                    {/* Open/ajar leaves casting depth inside threshold */}
                    <polygon
                        points="17,74 17,39 24,35 24,74"
                        fill={TEASER_PALETTE.emeraldMid}
                        stroke={TEASER_PALETTE.goldLight}
                        strokeWidth="1"
                    />
                    <polygon
                        points="55,74 55,39 48,35 48,74"
                        fill={TEASER_PALETTE.emeraldMid}
                        stroke={TEASER_PALETTE.goldLight}
                        strokeWidth="1"
                    />
                    {/* Hammered copper-gold knocker on open door leaf */}
                    <circle cx="22" cy="54" r="1.8" fill={TEASER_PALETTE.copperCore} />
                    <circle cx="50" cy="54" r="1.8" fill={TEASER_PALETTE.copperCore} />
                </>
            )}

            {/* Keystone Finial / Door Numeral Crest */}
            <path
                d="M 36 3 L 45 12 L 36 21 L 27 12 Z"
                fill={isActive ? TEASER_PALETTE.copperCore : isCompleted ? '#15543A' : '#08241A'}
                stroke={isActive ? TEASER_PALETTE.goldHighlight : TEASER_PALETTE.goldMid}
                strokeWidth="1.2"
            />
            <text
                x="36"
                y="15.2"
                textAnchor="middle"
                fill={isLocked ? '#D7E2DA' : TEASER_PALETTE.goldHighlight}
                fontSize="8.8"
                fontWeight="900"
            >
                {toFa(doorNumber)}
            </text>

            {/* Threshold Plinth */}
            <line
                x1="10"
                y1="74"
                x2="62"
                y2="74"
                stroke={isActive ? TEASER_PALETTE.copperCore : TEASER_PALETTE.goldMid}
                strokeWidth="2"
                strokeLinecap="round"
            />
        </svg>
    );
}

/**
 * Corridor Vault Header — echoes SceneCorridor.tsx & CorridorAtmosphereHeader:
 * Repeating emerald corridor arches + central golden floor runner.
 */
export function MansionCorridorVaultBanner({ className = '' }: ArtProps) {
    return (
        <svg
            viewBox="0 0 360 88"
            className={`block h-auto w-full ${className}`}
            aria-hidden="true"
        >
            <rect width="360" height="88" fill={TEASER_PALETTE.emeraldBase} />
            {[0, 1, 2, 3, 4, 5].map((i) => {
                const cx = 32 + i * 59;
                return (
                    <path
                        key={i}
                        d={buildPointedArchPath({ cx, baseY: 84, halfWidth: 23, shoulderY: 36, apexY: 14, closed: false })}
                        fill="none"
                        stroke={TEASER_PALETTE.goldMid}
                        strokeOpacity={i === 3 ? 0.72 : 0.28}
                        strokeWidth={i === 3 ? 1.8 : 1.1}
                    />
                );
            })}
            <line x1="0" y1="84" x2="360" y2="84" stroke={TEASER_PALETTE.goldMid} strokeOpacity="0.45" strokeWidth="1.2" />
        </svg>
    );
}

/**
 * Bound Future Portfolio Dossier inside اتاق آینده — directly echoes SceneFutureRoom.tsx:
 * Pointed horizon window with emerald hills + copper sun, carved sill, and bound emerald/gold
 * «پروندهٔ آینده / Future Portfolio» dossier with cream tabbed sheets.
 */
export function MansionFutureDossierArt({ className = '' }: ArtProps) {
    const cx = 180;
    const winD = buildPointedArchPath({ cx, baseY: 112, halfWidth: 108, shoulderY: 56, apexY: 16 });
    const innerWinD = buildPointedArchPath({ cx, baseY: 109, halfWidth: 98, shoulderY: 60, apexY: 24 });

    return (
        <svg viewBox="0 0 360 184" className={`block h-auto w-full ${className}`} aria-hidden="true">
            <defs>
                <linearGradient id="mfd-sky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FFF8E9" />
                    <stop offset="60%" stopColor="#F4DCAD" />
                    <stop offset="100%" stopColor="#E19B5E" />
                </linearGradient>
                <clipPath id="mfd-win-clip">
                    <path d={innerWinD} />
                </clipPath>
            </defs>

            {/* Emerald Room Wall */}
            <rect width="360" height="184" fill={TEASER_PALETTE.emeraldDeep} />
            <line x1="0" y1="116" x2="360" y2="116" stroke={TEASER_PALETTE.goldMid} strokeOpacity="0.22" strokeWidth="1" />

            {/* Outer Golden Arched Horizon Window */}
            <path d={winD} fill="#061D15" stroke={TEASER_PALETTE.goldMid} strokeWidth="2.2" />
            <g clipPath="url(#mfd-win-clip)">
                <rect x="72" y="16" width="216" height="96" fill="url(#mfd-sky)" />
                <circle cx={cx} cy="80" r="18" fill={TEASER_PALETTE.copperCore} fillOpacity="0.92" />
                <path d="M 72 86 Q 130 70 180 84 Q 235 96 288 78 L 288 112 L 72 112 Z" fill="#1A513C" />
                <path d="M 72 98 Q 145 86 205 98 Q 250 105 288 94 L 288 112 L 72 112 Z" fill={TEASER_PALETTE.emeraldBase} />
            </g>

            {/* Carved Drafting Sill */}
            <rect x="44" y="112" width="272" height="9" rx="2" fill="#0A2B1F" stroke={TEASER_PALETTE.goldMid} strokeWidth="1.5" />

            {/* Desk surface */}
            <rect x="0" y="121" width="360" height="63" fill={TEASER_PALETTE.creamWarm} />
            <line x1="0" y1="121" x2="360" y2="121" stroke={TEASER_PALETTE.goldMid} strokeWidth="1.5" />

            {/* Document Tabs Peeking Out of Bound Emerald Future Portfolio */}
            <rect x="108" y="96" width="44" height="16" rx="3" fill={TEASER_PALETTE.creamSurface} stroke={TEASER_PALETTE.goldMid} strokeWidth="1" />
            <rect x="158" y="92" width="52" height="20" rx="3" fill={TEASER_PALETTE.creamWarm} stroke={TEASER_PALETTE.copperCore} strokeWidth="1" />
            <rect x="216" y="98" width="36" height="14" rx="3" fill={TEASER_PALETTE.creamSurface} stroke={TEASER_PALETTE.goldMid} strokeWidth="1" />

            {/* Bound Emerald & Gold Dossier Cover */}
            <rect x="96" y="106" width="168" height="62" rx="8" fill={TEASER_PALETTE.emeraldBase} stroke={TEASER_PALETTE.goldLight} strokeWidth="2" />
            <line x1="116" y1="108" x2="116" y2="166" stroke={TEASER_PALETTE.goldMid} strokeOpacity="0.7" strokeWidth="1.4" />
            {/* Stamped copper seal */}
            <circle cx="242" cy="146" r="11" fill={TEASER_PALETTE.copperCore} stroke={TEASER_PALETTE.goldLight} strokeWidth="1.2" />
            <path d="M 237 146 L 241 150 L 247 143" stroke={TEASER_PALETTE.goldHighlight} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <text x="176" y="135" textAnchor="middle" fill={TEASER_PALETTE.creamSurface} fontSize="13.5" fontWeight="900">
                پروندهٔ آینده
            </text>
            <text x="176" y="152" textAnchor="middle" fill={TEASER_PALETTE.goldLight} fontSize="9.5" fontWeight="700">
                Future Portfolio · ۳/۱۲ ثبت‌شده
            </text>
        </svg>
    );
}

/**
 * Parent Veranda Colonnade — directly echoes SceneVeranda.tsx & VerandaAtmosphereHeader:
 * Sunlit colonnade arches, dawn courtyard, hanging faceted brass Persian veranda lantern.
 */
export function MansionParentVerandaArt({ className = '' }: ArtProps) {
    const arches = [
        { cx: 64, hw: 52 },
        { cx: 180, hw: 56 },
        { cx: 296, hw: 52 },
    ];
    return (
        <svg viewBox="0 0 360 156" className={`block h-auto w-full ${className}`} aria-hidden="true">
            <defs>
                <linearGradient id="mpv-sky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FFF6DF" />
                    <stop offset="65%" stopColor="#F2D7A4" />
                    <stop offset="100%" stopColor="#C98A52" />
                </linearGradient>
                <linearGradient id="mpv-beam" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FFF7E2" stopOpacity="0.45" />
                    <stop offset="100%" stopColor={TEASER_PALETTE.emeraldBase} stopOpacity="0" />
                </linearGradient>
            </defs>

            <rect width="360" height="156" fill={TEASER_PALETTE.emeraldDeep} />
            {arches.map((a, i) => (
                <g key={i}>
                    <path
                        d={buildPointedArchPath({ cx: a.cx, baseY: 118, halfWidth: a.hw, shoulderY: 60, apexY: 22 })}
                        fill="url(#mpv-sky)"
                        fillOpacity={i === 1 ? 0.88 : 0.68}
                        stroke={TEASER_PALETTE.goldLight}
                        strokeWidth="1.6"
                    />
                    <path
                        d={`M ${a.cx - a.hw + 2} 102 Q ${a.cx} 86 ${a.cx + a.hw - 2} 104 L ${a.cx + a.hw - 2} 118 L ${a.cx - a.hw + 2} 118 Z`}
                        fill="#174936"
                    />
                </g>
            ))}

            {/* Stone veranda floor & balustrade */}
            <rect x="0" y="118" width="360" height="38" fill={TEASER_PALETTE.emeraldBase} />
            <line x1="0" y1="106" x2="360" y2="106" stroke={TEASER_PALETTE.goldMid} strokeOpacity="0.65" strokeWidth="1.4" />
            <line x1="0" y1="118" x2="360" y2="118" stroke={TEASER_PALETTE.goldMid} strokeWidth="1.8" />
            <polygon points="124,62 232,26 300,156 170,156" fill="url(#mpv-beam)" />

            {/* Faceted Persian Brass Veranda Lantern */}
            <line x1="180" y1="0" x2="180" y2="44" stroke={TEASER_PALETTE.goldMid} strokeWidth="1.5" />
            <circle cx="180" cy="60" r="24" fill="#FFF7E2" fillOpacity="0.28" />
            <path
                d="M 180 44 L 190 54 L 188 70 L 180 78 L 172 70 L 170 54 Z"
                fill="#FFF6DE"
                stroke={TEASER_PALETTE.goldMid}
                strokeWidth="1.6"
            />
        </svg>
    );
}

/**
 * Coach Observatory & Atelier — directly echoes SceneWorkshop.tsx:
 * Deep emerald atelier niches, overhead brass pendant lamp, and cream drafting desk.
 */
export function MansionCoachAtelierArt({ className = '' }: ArtProps) {
    return (
        <svg viewBox="0 0 360 144" className={`block h-auto w-full ${className}`} aria-hidden="true">
            <rect width="360" height="144" fill={TEASER_PALETTE.emeraldDeep} />
            {[90, 180, 270].map((cx) => (
                <path
                    key={cx}
                    d={buildPointedArchPath({ cx, baseY: 96, halfWidth: 36, shoulderY: 48, apexY: 20, closed: false })}
                    fill="none"
                    stroke={TEASER_PALETTE.goldMid}
                    strokeOpacity="0.24"
                    strokeWidth="1.2"
                />
            ))}

            {/* Brass Atelier Pendant Lamp */}
            <line x1="180" y1="0" x2="180" y2="28" stroke={TEASER_PALETTE.goldMid} strokeWidth="1.6" />
            <path d="M 156 42 Q 180 22 204 42 Z" fill="#0C3124" stroke={TEASER_PALETTE.goldLight} strokeWidth="1.5" />
            <ellipse cx="180" cy="42" rx="18" ry="4" fill="#FFF7E4" />
            <polygon points="162,44 198,44 268,144 92,144" fill="#FFF8E6" fillOpacity="0.16" />

            {/* Ivory Drafting Tabletop + Brass Apron */}
            <polygon points="44,88 316,88 340,136 20,136" fill={TEASER_PALETTE.creamWarm} stroke={TEASER_PALETTE.goldMid} strokeWidth="1.8" />
            <rect x="20" y="136" width="320" height="8" fill={TEASER_PALETTE.goldMid} />

            {/* Submitted Deliverable Sheet & Copper Review Stamp */}
            <rect x="112" y="96" width="136" height="32" rx="4" fill="#FFFFFF" stroke={TEASER_PALETTE.emeraldBase} strokeWidth="1.2" />
            <line x1="126" y1="107" x2="206" y2="107" stroke={TEASER_PALETTE.emeraldBase} strokeWidth="2.2" strokeLinecap="round" />
            <line x1="126" y1="117" x2="188" y2="117" stroke={TEASER_PALETTE.inkMuted} strokeOpacity="0.6" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="226" cy="112" r="9" fill={TEASER_PALETTE.copperCore} />
        </svg>
    );
}

/**
 * Archive Pillars Art — directly echoes ArchiveFoundationAtmosphereHeader (`RoomAtmospheres.tsx`):
 * Three institutional columns & pediment under a brass-trimmed plaque.
 */
export function MansionArchivePillarsArt({ className = '' }: ArtProps) {
    return (
        <svg viewBox="0 0 260 120" className={`block h-auto w-full ${className}`} aria-hidden="true">
            <rect x="6" y="6" width="248" height="108" rx="12" fill={TEASER_PALETTE.creamSurface} stroke={TEASER_PALETTE.goldMid} strokeWidth="1.4" />
            <rect x="14" y="14" width="232" height="92" rx="8" fill="none" stroke={TEASER_PALETTE.emeraldBase} strokeOpacity="0.2" strokeWidth="1" />
            <path d="M 48 40 L 130 20 L 212 40" fill="none" stroke={TEASER_PALETTE.emeraldBase} strokeWidth="2" />
            <rect x="64" y="44" width="20" height="46" rx="2.5" fill={TEASER_PALETTE.emeraldBase} />
            <rect x="120" y="36" width="20" height="54" rx="2.5" fill={TEASER_PALETTE.copperCore} />
            <rect x="176" y="44" width="20" height="46" rx="2.5" fill={TEASER_PALETTE.emeraldBase} />
            <line x1="46" y1="92" x2="214" y2="92" stroke={TEASER_PALETTE.emeraldBase} strokeWidth="2.2" />
            <line x1="56" y1="98" x2="204" y2="98" stroke={TEASER_PALETTE.goldMid} strokeWidth="1.4" />
        </svg>
    );
}
