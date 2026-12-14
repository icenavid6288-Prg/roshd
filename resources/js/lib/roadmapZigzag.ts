import type { UnifiedDoorProgress } from './roadmapProgress';

export interface ZigzagLayoutConfig {
    svgWidth: number;
    leftRatio: number;
    rightRatio: number;
    rowHeight: number;
    topPadding: number;
    bottomPadding: number;
}

export interface ZigzagDoorNode {
    door: UnifiedDoorProgress;
    index: number;
    side: 'right' | 'left';
    /** Horizontal center in SVG coordinate space */
    x: number;
    /** Vertical center in SVG coordinate space (also CSS px from canvas top) */
    y: number;
    /** Horizontal center percentage (0..100) from the left edge */
    leftPercent: number;
    /** True when this door is the first door of its curriculum phase */
    startsNewPhase: boolean;
}

export interface ZigzagPathGeometry {
    config: ZigzagLayoutConfig;
    totalHeight: number;
    nodes: ZigzagDoorNode[];
    /** One continuous cubic-Bezier S-curve spanning Door 1 through Door 12 */
    fullPathD: string;
    /** Continuous S-curve from Door 1 through the current door (Door 4) */
    activePathD: string;
    /** Continuous S-curve from the current door (Door 4) through Door 12 */
    upcomingPathD: string;
}

export const WEB_ROADMAP_ZIGZAG_CONFIG: ZigzagLayoutConfig = {
    svgWidth: 520,
    leftRatio: 0.2,
    rightRatio: 0.8,
    rowHeight: 176,
    topPadding: 36,
    bottomPadding: 36,
};

/**
 * Generates ONE continuous smooth cubic-Bezier S-curve SVG path joining a vertical
 * sequence of alternating left/right door centers.
 */
export function buildContinuousSCurvePath(
    points: ReadonlyArray<{ x: number; y: number }>
): string {
    if (points.length === 0) return '';
    return points
        .map((pt, idx) => {
            if (idx === 0) return `M ${pt.x} ${pt.y}`;
            const prev = points[idx - 1];
            const midY = Math.round(((prev.y + pt.y) / 2) * 10) / 10;
            return `C ${prev.x} ${midY}, ${pt.x} ${midY}, ${pt.x} ${pt.y}`;
        })
        .join(' ');
}

/**
 * Computes deterministic alternating left/right coordinates and continuous S-curve
 * SVG paths for the 12 Mansion arched doors so the SVG curve passes mathematically
 * through the exact center of every door arch across all viewport widths.
 */
export function buildWebRoadmapZigzagGeometry(
    doors: ReadonlyArray<UnifiedDoorProgress>,
    config: ZigzagLayoutConfig = WEB_ROADMAP_ZIGZAG_CONFIG
): ZigzagPathGeometry {
    const rightX = Math.round(config.svgWidth * config.rightRatio * 10) / 10;
    const leftX = Math.round(config.svgWidth * config.leftRatio * 10) / 10;

    const nodes: ZigzagDoorNode[] = doors.map((door, index) => {
        const side: 'right' | 'left' = index % 2 === 0 ? 'right' : 'left';
        const x = side === 'right' ? rightX : leftX;
        const y = config.topPadding + index * config.rowHeight + config.rowHeight / 2;
        const leftPercent = (side === 'right' ? config.rightRatio : config.leftRatio) * 100;
        const prev = index > 0 ? doors[index - 1] : null;
        const startsNewPhase = !prev || prev.phaseNumber !== door.phaseNumber;

        return {
            door,
            index,
            side,
            x,
            y,
            leftPercent,
            startsNewPhase,
        };
    });

    const totalHeight =
        config.topPadding + doors.length * config.rowHeight + config.bottomPadding;

    const currentIdx = nodes.findIndex((n) => n.door.status === 'current');
    const splitIdx = currentIdx >= 0 ? currentIdx : Math.min(3, Math.max(0, nodes.length - 1));

    const fullPathD = buildContinuousSCurvePath(nodes);
    const activePathD = buildContinuousSCurvePath(nodes.slice(0, splitIdx + 1));
    const upcomingPathD = buildContinuousSCurvePath(nodes.slice(splitIdx));

    return {
        config,
        totalHeight,
        nodes,
        fullPathD,
        activePathD,
        upcomingPathD,
    };
}
