import test from 'node:test';
import assert from 'node:assert/strict';
import {
    CATALOG_JOURNEY_STATIONS,
    CATALOG_TO_PROGRAM_CLARIFICATION,
    WHERE_AM_I_CTA_HREF,
    WHERE_AM_I_CTA_LABEL,
    WHERE_AM_I_DISCLAIMER,
    WHERE_AM_I_INPUTS,
    resolveWhereAmIFunnelState,
    resolveWhereAmIPossiblePaths,
} from './catalogJourney';
import { CURRICULUM_PHASES, CURRICULUM_STAGES } from './curriculum';

test('CATALOG_JOURNEY_STATIONS preserves the exact 8 ordered catalog stations and output cues', () => {
    const titles = CATALOG_JOURNEY_STATIONS.map((station) => station.title);
    assert.deepEqual(titles, [
        'ایستگاه صفر',
        'شناخت من',
        'ساخت من',
        'توانمند شدن',
        'دنیای جدید',
        'کشف مسیر',
        'تجربه واقعی',
        'طراحی آینده',
    ]);
    assert.equal(CATALOG_JOURNEY_STATIONS.length, 8);
    for (const station of CATALOG_JOURNEY_STATIONS) {
        assert.ok(station.outputCue.length > 5, `Station ${station.id} must have a concrete outputCue`);
    }
});

test('8-station narrative remains clearly separated from the 6-phase / 12-stage operational curriculum', () => {
    assert.equal(CURRICULUM_PHASES.length, 6);
    assert.equal(CURRICULUM_STAGES.length, 12);
    assert.ok(CATALOG_TO_PROGRAM_CLARIFICATION.includes('۸ ایستگاه'));
    assert.ok(CATALOG_TO_PROGRAM_CLARIFICATION.includes('۱۲ مرحله'));
    assert.ok(CATALOG_TO_PROGRAM_CLARIFICATION.includes('۶ فاز'));

    const stationTitles = new Set(CATALOG_JOURNEY_STATIONS.map((s) => s.title));
    const stageTitles = new Set(CURRICULUM_STAGES.map((s) => s.title));
    for (const title of stationTitles) {
        assert.equal(
            stageTitles.has(title),
            false,
            `Station "${title}" must remain distinct from operational curriculum stage titles`
        );
    }
});

test('WHERE_AM_I card exposes the exact 4 inputs, single CTA to /discover, and non-replacement disclaimer', () => {
    assert.deepEqual(
        WHERE_AM_I_INPUTS.map((item) => item.title),
        ['علاقه‌ها', 'ارزش‌ها', 'نقطه قوت', 'تجربه‌ها']
    );
    assert.equal(WHERE_AM_I_CTA_LABEL, 'شروع ارزیابی ۳ دقیقه‌ای');
    assert.equal(WHERE_AM_I_CTA_HREF, '/discover');
    assert.equal(WHERE_AM_I_DISCLAIMER, 'این ارزیابی جایگزین مشاوره تخصصی نیست');
});

test('resolveWhereAmIPossiblePaths maps combinations of the 4 inputs to concrete possible paths', () => {
    const defaultPaths = resolveWhereAmIPossiblePaths([]);
    assert.ok(defaultPaths.length >= 2);

    const builderPaths = resolveWhereAmIPossiblePaths(['interests', 'experiences']);
    assert.ok(builderPaths.some((p) => p.id === 'path-digital-portfolio'));
    assert.equal(builderPaths[0].id, 'path-digital-portfolio');
    assert.equal(builderPaths[0].matchStrengthPct, 100);

    const leaderPaths = resolveWhereAmIPossiblePaths(['strengths', 'values']);
    assert.equal(leaderPaths[0].id, 'path-expression-leadership');
});

test('resolveWhereAmIFunnelState updates 3-stage funnel intensities and hypothesis as inputs change', () => {
    const single = resolveWhereAmIFunnelState(['interests']);
    assert.equal(single.stages.length, 3);
    assert.equal(single.stages[0].title, 'شناخت و قوت‌ها');
    assert.equal(single.stages[1].title, 'فرضیه مسیر');
    assert.equal(single.stages[2].title, 'مسیرهای احتمالی');
    assert.equal(single.stages[0].intensityPct, 25);

    const pair = resolveWhereAmIFunnelState(['interests', 'strengths']);
    assert.equal(pair.stages[0].intensityPct, 50);
    assert.ok(pair.stages[1].intensityPct > single.stages[1].intensityPct);
    assert.ok(pair.hypothesisTitle.includes('هم‌افزایی'));

    const allFour = resolveWhereAmIFunnelState(['interests', 'values', 'strengths', 'experiences']);
    assert.equal(allFour.stages[0].intensityPct, 100);
    assert.equal(allFour.stages[1].intensityPct, 100);
    assert.ok(allFour.hypothesisTitle.includes('چهاربُعدی'));
});
