import { motion } from 'framer-motion';
import { formatNumber } from '@/lib/format';
import {
    TEASER_EASE,
    TEASER_FRAME_DIMENSIONS,
    TEASER_PALETTE,
    buildPerspectiveCorridorDoor,
    buildPerspectiveVaultRibs,
    buildPointedArchPath,
    type TeaserViewportMode,
} from './teaserTokens';

interface SceneCorridorProps {
    viewport: TeaserViewportMode;
    reduced: boolean;
}

/**
 * Scene 3 · Full-Bleed Architectural 12-Door Corridor with Safe Framing & Multi-Layer Parallax
 *
 * - Calibrated perspective walls keep ALL 12 numbered doors (۱ through ۱۲) cleanly visible
 *   and unclipped inside both Desktop 16:9 and Mobile 9:16 viewports (accounting for slice crop
 *   and camera dolly scale).
 * - Desktop anchors the vanishing portal at left-center (`x = 560`) so doors ۲–۱۲ finish before
 *   the right editorial column (`x >= 1110`), leaving zero text-over-door collision.
 * - Outer masonry vaults and foreground arch extend edge-to-edge so there is never an empty void.
 */
export function SceneCorridor({ viewport, reduced }: SceneCorridorProps) {
    const isMobile = viewport === 'mobile';
    const dim = TEASER_FRAME_DIMENSIONS[viewport];

    // Parametric corridor geometry calibrated for 100% unclipped 12-door visibility
    const vanishX = isMobile ? 270 : 560;
    const vanishY = isMobile ? 484 : 464;
    const nearHalfWidth = isMobile ? 254 : 740;
    const farHalfWidth = isMobile ? 62 : 112;
    const nearTopY = isMobile ? 46 : -26;
    const farTopY = isMobile ? 378 : 344;
    const nearBaseY = isMobile ? 840 : 842;
    const farBaseY = isMobile ? 558 : 558;

    // Door wall bounds strictly inside the safe visible aperture (even at max camera dolly scale)
    const leftDoorNearX = isMobile ? 62 : 68;
    const leftDoorFarX = vanishX - farHalfWidth * 1.04;
    const doorNearBaseY = isMobile ? 768 : 740;
    const doorFarBaseY = farBaseY + 2;
    const doorNearTopY = isMobile ? 276 : 206;
    const doorFarTopY = isMobile ? 430 : 416;

    const ribs = buildPerspectiveVaultRibs({
        count: 7,
        vanishX,
        vanishY,
        nearHalfWidth,
        nearTopY,
        nearBaseY,
        farHalfWidth,
        farTopY,
        farBaseY,
    });

    const leftWallDoors = Array.from({ length: 6 }, (_, idx) => ({
        num: idx * 2 + 1,
        ...buildPerspectiveCorridorDoor({
            side: 'left',
            indexFromNear: idx,
            totalPerSide: 6,
            vanishX,
            nearWallX: leftDoorNearX,
            farWallX: leftDoorFarX,
            nearBaseY: doorNearBaseY,
            farBaseY: doorFarBaseY,
            nearTopY: doorNearTopY,
            farTopY: doorFarTopY,
        }),
    }));

    const rightWallDoors = Array.from({ length: 6 }, (_, idx) => ({
        num: idx * 2 + 2,
        ...buildPerspectiveCorridorDoor({
            side: 'right',
            indexFromNear: idx,
            totalPerSide: 6,
            vanishX,
            nearWallX: leftDoorNearX,
            farWallX: leftDoorFarX,
            nearBaseY: doorNearBaseY,
            farBaseY: doorFarBaseY,
            nearTopY: doorNearTopY,
            farTopY: doorFarTopY,
        }),
    }));

    const allDoors = [...leftWallDoors, ...rightWallDoors];
    const originStyle = {
        transformOrigin: `${(vanishX / dim.width) * 100}% ${(vanishY / dim.height) * 100}%`,
    };

    return (
        <div className="relative h-full w-full overflow-hidden" aria-hidden="true">
            {/* LAYER 1 (Deepest): Radiant Vanishing Portal, Marble Floor & Continuous Wall Depth */}
            <motion.div
                initial={reduced ? false : { scale: 0.985 }}
                animate={{ scale: reduced ? 1 : 1.03 }}
                transition={{ duration: reduced ? 0 : 4.6, ease: TEASER_EASE }}
                className="absolute inset-0"
                style={originStyle}
            >
                <svg viewBox={dim.viewBox} className="h-full w-full" preserveAspectRatio="xMidYMid slice">
                    <defs>
                        <radialGradient
                            id="corridor-portal-sun"
                            cx={`${(vanishX / dim.width) * 100}%`}
                            cy={`${(vanishY / dim.height) * 100}%`}
                            r="58%"
                        >
                            <stop offset="0%" stopColor="#FFF9EA" stopOpacity="0.95" />
                            <stop offset="22%" stopColor="#F4CD82" stopOpacity="0.52" />
                            <stop offset="50%" stopColor="#123F2E" stopOpacity="0.9" />
                            <stop offset="100%" stopColor="#04150F" stopOpacity="1" />
                        </radialGradient>
                        <linearGradient id="corridor-floor-grad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#F5CE85" stopOpacity="0.34" />
                            <stop offset="32%" stopColor="#0D3527" stopOpacity="0.96" />
                            <stop offset="100%" stopColor="#04140E" stopOpacity="1" />
                        </linearGradient>
                    </defs>

                    <rect x="0" y="0" width={dim.width} height={dim.height} fill="url(#corridor-portal-sun)" />

                    {/* Perspective Stone Floor Extending Edge-to-Edge */}
                    <polygon
                        points={`${vanishX - farHalfWidth},${farBaseY} ${vanishX + farHalfWidth},${farBaseY} ${dim.width + 260},${dim.height + 40} ${-260},${dim.height + 40}`}
                        fill="url(#corridor-floor-grad)"
                    />

                    {/* Central Golden Runner Guiding Camera Toward the Next Room */}
                    <polygon
                        points={`${vanishX - 18},${farBaseY} ${vanishX + 18},${farBaseY} ${vanishX + (isMobile ? 76 : 148)},${dim.height} ${vanishX - (isMobile ? 76 : 148)},${dim.height}`}
                        fill={TEASER_PALETTE.goldHighlight}
                        fillOpacity="0.16"
                    />
                    <line
                        x1={vanishX}
                        y1={farBaseY}
                        x2={vanishX}
                        y2={dim.height}
                        stroke={TEASER_PALETTE.goldLight}
                        strokeOpacity="0.48"
                        strokeDasharray="10 12"
                        strokeWidth="2"
                    />

                    {/* Far Luminous Portal Archway Leading Into the Workshop */}
                    <path
                        d={buildPointedArchPath({
                            cx: vanishX,
                            baseY: farBaseY,
                            halfWidth: farHalfWidth * 0.72,
                            shoulderY: farTopY + (farBaseY - farTopY) * 0.36,
                            apexY: farTopY + 12,
                        })}
                        fill="#FFF8E7"
                        fillOpacity="0.94"
                        stroke="#F7DCA0"
                        strokeWidth="2.6"
                    />
                </svg>
            </motion.div>

            {/* LAYER 2 (Mid-Depth Parallax): Vaulted Ribs & All 12 Unclipped Perspective Doors */}
            <motion.div
                initial={reduced ? false : { scale: 0.975 }}
                animate={{ scale: reduced ? 1 : 1.032 }}
                transition={{ duration: reduced ? 0 : 4.6, ease: TEASER_EASE }}
                className="absolute inset-0"
                style={originStyle}
            >
                <svg viewBox={dim.viewBox} className="h-full w-full" preserveAspectRatio="xMidYMid slice">
                    {/* Perspective Corridor Wall & Cornice Guidelines */}
                    <g stroke={TEASER_PALETTE.goldMid} strokeOpacity="0.28" strokeWidth="1.2">
                        <line x1={leftDoorNearX - 30} y1={doorNearBaseY + 16} x2={vanishX - farHalfWidth} y2={farBaseY} />
                        <line
                            x1={2 * vanishX - leftDoorNearX + 30}
                            y1={doorNearBaseY + 16}
                            x2={vanishX + farHalfWidth}
                            y2={farBaseY}
                        />
                        <line x1={leftDoorNearX - 30} y1={doorNearTopY - 26} x2={vanishX - farHalfWidth} y2={farTopY + 52} />
                        <line
                            x1={2 * vanishX - leftDoorNearX + 30}
                            y1={doorNearTopY - 26}
                            x2={vanishX + farHalfWidth}
                            y2={farTopY + 52}
                        />
                    </g>

                    {/* Recessed Vaulted Architectural Ribs */}
                    {ribs.slice(1).map((rib, idx) => (
                        <path
                            key={idx}
                            d={buildPointedArchPath({
                                cx: vanishX,
                                baseY: rib.baseY,
                                halfWidth: rib.halfWidth,
                                shoulderY: rib.shoulderY,
                                apexY: rib.topY,
                                closed: false,
                            })}
                            fill="none"
                            stroke={TEASER_PALETTE.goldMid}
                            strokeOpacity={rib.opacity}
                            strokeWidth={idx === ribs.length - 2 ? 2.4 : 1.4}
                        />
                    ))}

                    {/* All 12 Perspective Doors (۱ through ۱۲) — Guaranteed Inside Safe Aperture */}
                    {allDoors.map((door) => {
                        const isMilestone = door.num % 3 === 0;
                        const isEdgeEndpoint = door.num === 1 || door.num === 12;
                        const delay = reduced ? 0 : (door.num - 1) * 0.07;
                        const topCurveY = Math.min(door.topNear, door.topFar) - 10;

                        const doorPath = [
                            `M ${door.xNear} ${door.baseNear}`,
                            `L ${door.xNear} ${door.topNear + 16}`,
                            `Q ${(door.xNear + door.xFar) / 2} ${topCurveY} ${door.xFar} ${door.topFar + 12}`,
                            `L ${door.xFar} ${door.baseFar}`,
                            'Z',
                        ].join(' ');

                        return (
                            <motion.g
                                key={door.num}
                                data-corridor-door={door.num}
                                initial={reduced ? { opacity: 1 } : { opacity: 0.42 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: reduced ? 0 : 0.45, delay, ease: TEASER_EASE }}
                            >
                                {/* Floor Light Spill */}
                                <polygon
                                    points={door.floorLightPolygon}
                                    fill={isMilestone ? TEASER_PALETTE.copperGlow : TEASER_PALETTE.goldLight}
                                    fillOpacity={isMilestone ? 0.22 : 0.14}
                                />
                                {/* Recessed Arched Doorway */}
                                <path
                                    d={doorPath}
                                    fill={
                                        isMilestone
                                            ? 'rgba(201, 101, 43, 0.36)'
                                            : isEdgeEndpoint
                                              ? 'rgba(247, 220, 160, 0.32)'
                                              : 'rgba(247, 220, 160, 0.22)'
                                    }
                                    stroke={isMilestone ? '#F09A63' : '#F7DCA0'}
                                    strokeWidth={isEdgeEndpoint ? 2.2 : 1.7}
                                />
                                {/* Crisp Persian Door Numeral (۱ تا ۱۲) */}
                                <text
                                    x={door.centerX}
                                    y={door.centerY + 4}
                                    textAnchor="middle"
                                    fill={TEASER_PALETTE.creamSurface}
                                    fontSize={isMobile ? Math.max(10, Math.min(18, door.fontSize)) : door.fontSize}
                                    fontWeight="900"
                                >
                                    {formatNumber(door.num)}
                                </text>
                            </motion.g>
                        );
                    })}
                </svg>
            </motion.div>

            {/* LAYER 3 (Foreground Framing Arch Parallax — Moves Slightly Faster for Depth Without Cropping Doors) */}
            <motion.div
                initial={reduced ? false : { scale: 1 }}
                animate={{ scale: reduced ? 1 : 1.12 }}
                transition={{ duration: reduced ? 0 : 4.6, ease: TEASER_EASE }}
                className="pointer-events-none absolute inset-0"
                style={originStyle}
            >
                <svg viewBox={dim.viewBox} className="h-full w-full" preserveAspectRatio="xMidYMid slice">
                    <path
                        d={buildPointedArchPath({
                            cx: vanishX,
                            baseY: ribs[0].baseY + 40,
                            halfWidth: ribs[0].halfWidth,
                            shoulderY: ribs[0].shoulderY,
                            apexY: ribs[0].topY,
                            closed: false,
                        })}
                        fill="none"
                        stroke="#D4A857"
                        strokeOpacity="0.58"
                        strokeWidth="3.8"
                    />
                </svg>
            </motion.div>
        </div>
    );
}
