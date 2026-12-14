/**
 * Parametric Art-Direction Tokens & Architectural Geometry Builders
 * for the «عمارت رشد» Full-Bleed Continuous-Camera Entrance Film.
 *
 * Changing mood, lighting, perspective depth, or palette requires tuning
 * tokens here rather than editing scattered hardcoded SVG coordinates.
 */

export type TeaserSceneIndex = 1 | 2 | 3 | 4 | 5 | 6;
export type TeaserViewportMode = 'desktop' | 'mobile';

export const TEASER_PALETTE = {
    emeraldVoid: '#04140E',
    emeraldDeep: '#072017',
    emeraldBase: '#0B2F22',
    emeraldMid: '#124231',
    emeraldBright: '#1B5942',
    goldHighlight: '#FFF6DE',
    goldLight: '#F7DCA0',
    goldMid: '#D4A857',
    goldDeep: '#8E662A',
    copperGlow: '#E07B42',
    copperCore: '#C9652B',
    copperDeep: '#7A3511',
    creamSurface: '#FAF8F2',
    creamWarm: '#F3EBD8',
    inkEmerald: '#0B2F22',
    inkMuted: '#325243',
    textLight: '#FAF8F2',
    textSecondary: '#E7F0EA',
    textGoldAccessible: '#F8DFAC',
} as const;

export const TEASER_EASE = [0.22, 1, 0.36, 1] as const;

export const TEASER_INTERACTION = {
    transitionLockMs: 1000,
    transitionLockReducedMs: 240,
    wheelDeltaThreshold: 40,
    wheelGestureSilenceMs: 1600,
    swipeMinVerticalPx: 44,
    swipeMinHorizontalPx: 48,
} as const;

export const TEASER_FRAME_DIMENSIONS: Record<
    TeaserViewportMode,
    { width: number; height: number; viewBox: string }
> = {
    desktop: { width: 1600, height: 900, viewBox: '0 0 1600 900' },
    mobile: { width: 540, height: 960, viewBox: '0 0 540 960' },
};

/**
 * Shared architectural camera spine keyframes across Scenes 1–6.
 * Drives continuous world-space light continuity, directional walk-through dolly origins,
 * optical bloom warmth, and side shadow scrims.
 */
export interface TeaserCameraKeyframe {
    /** Traveling focal light anchor (%) on Desktop 16:9 */
    lightDesktop: { x: number; y: number; radiusPct: number };
    /** Traveling focal light anchor (%) on Mobile 9:16 */
    lightMobile: { x: number; y: number; radiusPct: number };
    /** CSS transform-origin for directional walk-through push-in/pull-out on Desktop */
    originDesktop: string;
    /** CSS transform-origin for directional walk-through push-in/pull-out on Mobile */
    originMobile: string;
    /** Continuous warm bloom strength */
    haloStrength: number;
    /** Subtle horizontal camera pan offset (%) to keep directional travel continuous */
    travelDriftX: number;
    /** Side shadow scrim strength for editorial typography legibility */
    textScrimDirection: 'bottom' | 'right' | 'left' | 'none';
}

export const TEASER_CAMERA_KEYFRAMES: Record<TeaserSceneIndex, TeaserCameraKeyframe> = {
    1: {
        lightDesktop: { x: 50, y: 46, radiusPct: 44 },
        lightMobile: { x: 50, y: 44, radiusPct: 50 },
        originDesktop: '50% 48%',
        originMobile: '50% 45%',
        haloStrength: 0.2,
        travelDriftX: 0,
        textScrimDirection: 'bottom',
    },
    2: {
        lightDesktop: { x: 50, y: 45, radiusPct: 58 },
        lightMobile: { x: 50, y: 44, radiusPct: 62 },
        originDesktop: '50% 48%',
        originMobile: '50% 45%',
        haloStrength: 0.36,
        travelDriftX: 0,
        textScrimDirection: 'bottom',
    },
    3: {
        lightDesktop: { x: 35, y: 50, radiusPct: 54 },
        lightMobile: { x: 50, y: 49, radiusPct: 56 },
        originDesktop: '35% 50%',
        originMobile: '50% 49%',
        haloStrength: 0.32,
        travelDriftX: -1.6,
        textScrimDirection: 'right',
    },
    4: {
        lightDesktop: { x: 34, y: 24, radiusPct: 56 },
        lightMobile: { x: 50, y: 34, radiusPct: 58 },
        originDesktop: '35% 44%',
        originMobile: '50% 46%',
        haloStrength: 0.3,
        travelDriftX: -2.2,
        textScrimDirection: 'right',
    },
    5: {
        lightDesktop: { x: 46, y: 34, radiusPct: 62 },
        lightMobile: { x: 50, y: 38, radiusPct: 62 },
        originDesktop: '42% 46%',
        originMobile: '50% 44%',
        haloStrength: 0.38,
        travelDriftX: -2.6,
        textScrimDirection: 'right',
    },
    6: {
        lightDesktop: { x: 29, y: 44, radiusPct: 56 },
        lightMobile: { x: 50, y: 26, radiusPct: 54 },
        originDesktop: '30% 46%',
        originMobile: '50% 28%',
        haloStrength: 0.34,
        travelDriftX: -2.8,
        textScrimDirection: 'right',
    },
};

/**
 * Parametric Iranian pointed-arch path builder (`طاق جناغی`).
 * Reusable across doorway, corridor vaults, veranda colonnade, and horizon window.
 */
export function buildPointedArchPath(params: {
    cx: number;
    baseY: number;
    halfWidth: number;
    shoulderY: number;
    apexY: number;
    closed?: boolean;
}): string {
    const { cx, baseY, halfWidth, shoulderY, apexY, closed = true } = params;
    const leftX = cx - halfWidth;
    const rightX = cx + halfWidth;
    const ctrlY = apexY + (shoulderY - apexY) * 0.22;
    const path = [
        `M ${leftX} ${baseY}`,
        `L ${leftX} ${shoulderY}`,
        `Q ${leftX} ${ctrlY} ${cx} ${apexY}`,
        `Q ${rightX} ${ctrlY} ${rightX} ${shoulderY}`,
        `L ${rightX} ${baseY}`,
    ].join(' ');
    return closed ? `${path} Z` : path;
}

/**
 * Generates geometrically recessed perspective vault ribs converging toward a vanishing point.
 */
export function buildPerspectiveVaultRibs(params: {
    count: number;
    vanishX: number;
    vanishY: number;
    nearHalfWidth: number;
    nearTopY: number;
    nearBaseY: number;
    farHalfWidth: number;
    farTopY: number;
    farBaseY: number;
}): Array<{
    depth: number;
    halfWidth: number;
    topY: number;
    shoulderY: number;
    baseY: number;
    opacity: number;
}> {
    const ribs = [];
    for (let i = 0; i < params.count; i++) {
        const linearT = i / Math.max(1, params.count - 1);
        // Perspective foreshortening curve (closer ribs spaced wider, deeper ribs denser)
        const t = Math.pow(linearT, 0.72);
        const halfWidth = params.nearHalfWidth + (params.farHalfWidth - params.nearHalfWidth) * t;
        const topY = params.nearTopY + (params.farTopY - params.nearTopY) * t;
        const baseY = params.nearBaseY + (params.farBaseY - params.nearBaseY) * t;
        const shoulderY = topY + (baseY - topY) * 0.26;
        const opacity = 0.28 + 0.56 * (1 - Math.abs(linearT - 0.65));
        ribs.push({ depth: t, halfWidth, topY, shoulderY, baseY, opacity });
    }
    return ribs;
}

/**
 * Computes a perspective trapezoid + arched recess for one door on either corridor wall.
 */
export function buildPerspectiveCorridorDoor(params: {
    side: 'left' | 'right';
    indexFromNear: number;
    totalPerSide: number;
    vanishX: number;
    nearWallX: number;
    farWallX: number;
    nearBaseY: number;
    farBaseY: number;
    nearTopY: number;
    farTopY: number;
}): {
    xNear: number;
    xFar: number;
    baseNear: number;
    baseFar: number;
    topNear: number;
    topFar: number;
    centerX: number;
    centerY: number;
    fontSize: number;
    floorLightPolygon: string;
} {
    const {
        side,
        indexFromNear,
        totalPerSide,
        vanishX,
        nearWallX,
        farWallX,
        nearBaseY,
        farBaseY,
        nearTopY,
        farTopY,
    } = params;

    const slotStart = Math.pow(indexFromNear / totalPerSide, 0.78);
    const slotEnd = Math.pow((indexFromNear + 0.66) / totalPerSide, 0.78);

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const wallStartX = side === 'left' ? nearWallX : 2 * vanishX - nearWallX;
    const wallEndX = side === 'left' ? farWallX : 2 * vanishX - farWallX;

    const xNear = lerp(wallStartX, wallEndX, slotStart);
    const xFar = lerp(wallStartX, wallEndX, slotEnd);
    const baseNear = lerp(nearBaseY, farBaseY, slotStart);
    const baseFar = lerp(nearBaseY, farBaseY, slotEnd);
    const topNear = lerp(nearTopY, farTopY, slotStart);
    const topFar = lerp(nearTopY, farTopY, slotEnd);

    const centerX = (xNear + xFar) / 2;
    const centerY = (topNear + topFar + baseNear + baseFar) / 4;
    const widthSpan = Math.abs(xFar - xNear);
    const fontSize = Math.max(11, Math.min(26, Math.round(widthSpan * 0.44)));

    // Warm golden light wedge cast across the stone corridor floor from this doorway
    const spillReach = side === 'left' ? widthSpan * 1.45 : -widthSpan * 1.45;
    const floorLightPolygon = [
        `${xNear},${baseNear}`,
        `${xFar},${baseFar}`,
        `${xFar + spillReach * 0.65},${baseFar + 10}`,
        `${xNear + spillReach},${baseNear + 14}`,
    ].join(' ');

    return {
        xNear,
        xFar,
        baseNear,
        baseFar,
        topNear,
        topFar,
        centerX,
        centerY,
        fontSize,
        floorLightPolygon,
    };
}
