import test from 'node:test';
import assert from 'node:assert/strict';
import {
    HOME_EDITORIAL_MEDIA,
    SIX_PHASE_EDITORIAL_MAP,
    STUDIO_ECOSYSTEM_PILLARS,
    TEEN_REAL_OUTPUT_ARTIFACTS,
} from './homeEditorialConfig';

test('HOME_EDITORIAL_MEDIA exposes replaceable studio image slots with valid local paths and Persian captions', () => {
    const entries = Object.values(HOME_EDITORIAL_MEDIA);
    assert.ok(entries.length >= 8, 'Expected at least 8 editorial media slots');
    for (const asset of entries) {
        assert.ok(asset.src.startsWith('/src/assets/images/'), `Invalid asset path for ${asset.slotId}: ${asset.src}`);
        assert.equal(asset.isReplaceablePlaceholder, true);
        assert.ok(asset.alt.length > 10);
        assert.ok(asset.captionTitle.length > 5);
    }
});

test('SIX_PHASE_EDITORIAL_MAP maps all 6 curriculum phases and covers all 12 operational stages', () => {
    assert.equal(SIX_PHASE_EDITORIAL_MAP.length, 6);
    assert.deepEqual(
        SIX_PHASE_EDITORIAL_MAP.map((p) => p.phaseNumber),
        [1, 2, 3, 4, 5, 6]
    );
    const allStageNumbers = SIX_PHASE_EDITORIAL_MAP.flatMap((p) => p.stageNumbers).sort((a, b) => a - b);
    assert.deepEqual(allStageNumbers, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
});

test('STUDIO_ECOSYSTEM_PILLARS covers in-person class, individual coaching, and live webinar with photography', () => {
    assert.deepEqual(
        STUDIO_ECOSYSTEM_PILLARS.map((p) => p.id),
        ['in-person', 'coaching', 'webinar']
    );
    for (const pillar of STUDIO_ECOSYSTEM_PILLARS) {
        assert.ok(pillar.imageAsset.src.startsWith('/src/assets/images/'));
    }
});

test('TEEN_REAL_OUTPUT_ARTIFACTS defines 4 concrete teen project deliverables with photography', () => {
    assert.equal(TEEN_REAL_OUTPUT_ARTIFACTS.length, 4);
    for (const item of TEEN_REAL_OUTPUT_ARTIFACTS) {
        assert.ok(item.tangibleProof.length > 5);
        assert.ok(item.imageAsset.src.startsWith('/src/assets/images/'));
    }
});
