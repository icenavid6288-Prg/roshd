import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { deriveRoadmapProgress } from './roadmapProgress';
import {
    WEB_ROADMAP_ZIGZAG_CONFIG,
    buildContinuousSCurvePath,
    buildWebRoadmapZigzagGeometry,
} from './roadmapZigzag';

describe('Web Roadmap Zigzag S-Curve Geometry', () => {
    it('places all 12 doors alternating right/left along a monotonic vertical path', () => {
        const progress = deriveRoadmapProgress();
        const geometry = buildWebRoadmapZigzagGeometry(progress.doors);

        assert.equal(geometry.nodes.length, 12);
        assert.equal(
            geometry.totalHeight,
            WEB_ROADMAP_ZIGZAG_CONFIG.topPadding +
                12 * WEB_ROADMAP_ZIGZAG_CONFIG.rowHeight +
                WEB_ROADMAP_ZIGZAG_CONFIG.bottomPadding
        );

        for (let i = 0; i < geometry.nodes.length; i++) {
            const node = geometry.nodes[i];
            const expectedSide = i % 2 === 0 ? 'right' : 'left';
            assert.equal(node.side, expectedSide);
            assert.equal(node.door.stageNumber, i + 1);
            assert.equal(node.leftPercent, expectedSide === 'right' ? 80 : 20);
            if (i > 0) {
                assert.ok(node.y > geometry.nodes[i - 1].y, 'y must strictly increase');
                assert.notEqual(node.x, geometry.nodes[i - 1].x, 'consecutive doors must alternate x');
            }
        }
    });

    it('builds one continuous cubic-Bezier S-curve joining all 12 door centers', () => {
        const progress = deriveRoadmapProgress();
        const geometry = buildWebRoadmapZigzagGeometry(progress.doors);

        // Exactly 1 M command at the start + 11 C commands connecting all 12 doors continuously
        const moveMatches = geometry.fullPathD.match(/\bM\b/g) ?? [];
        const curveMatches = geometry.fullPathD.match(/\bC\b/g) ?? [];
        assert.equal(moveMatches.length, 1);
        assert.equal(curveMatches.length, 11);

        // Active path connects Doors 1..4 (3 curves), upcoming connects Doors 4..12 (8 curves)
        assert.equal((geometry.activePathD.match(/\bC\b/g) ?? []).length, 3);
        assert.equal((geometry.upcomingPathD.match(/\bC\b/g) ?? []).length, 8);

        assert.equal(buildContinuousSCurvePath([]), '');
    });

    it('marks phase transitions on the exact canonical phase-start doors (1, 2, 4, 7, 8, 9)', () => {
        const progress = deriveRoadmapProgress();
        const geometry = buildWebRoadmapZigzagGeometry(progress.doors);
        const phaseStartDoors = geometry.nodes
            .filter((n) => n.startsNewPhase)
            .map((n) => n.door.stageNumber);

        assert.deepEqual(phaseStartDoors, [1, 2, 4, 7, 8, 9]);
    });
});
