import test from 'node:test';
import assert from 'node:assert/strict';
import {
    VAZIRMATN_FONT_STACK,
    VAZIRMATN_TYPE_SCALE,
    HEADING_HIERARCHY_ORDER,
    getTypeScaleToken,
    getTypeScaleClass,
    validateTypeScaleHierarchy,
} from '../resources/js/lib/typographySystem';

test('Vazirmatn font stack prioritizes Vazirmatn Variable and Vazirmatn', () => {
    assert.ok(VAZIRMATN_FONT_STACK.includes("'Vazirmatn Variable'"));
    assert.ok(VAZIRMATN_FONT_STACK.includes("'Vazirmatn'"));
    assert.ok(!VAZIRMATN_FONT_STACK.includes('Lalezar'));
});

test('Hierarchical type scale maintains strict monotonic progression from display-xl down to caption', () => {
    const validation = validateTypeScaleHierarchy();
    assert.equal(validation.monotonicSizes, true);
    assert.equal(validation.headingsTighterThanBody, true);
    assert.equal(validation.usesVazirmatnPrimary, true);
    assert.equal(validation.valid, true);

    for (let i = 0; i < HEADING_HIERARCHY_ORDER.length - 1; i++) {
        const upper = getTypeScaleToken(HEADING_HIERARCHY_ORDER[i]);
        const lower = getTypeScaleToken(HEADING_HIERARCHY_ORDER[i + 1]);
        assert.ok(
            upper.maxRem > lower.maxRem,
            `Expected ${upper.level} (${upper.maxRem}rem) > ${lower.level} (${lower.maxRem}rem)`
        );
    }
});

test('getTypeScaleClass returns canonical CSS utility class and merges custom classes', () => {
    assert.equal(getTypeScaleClass('display-xl'), 'type-display-xl');
    assert.equal(getTypeScaleClass('h1', 'text-white'), 'type-h1 text-white');
    assert.equal(getTypeScaleClass('body', 'text-slate-600'), 'type-body text-slate-600');
    assert.equal(VAZIRMATN_TYPE_SCALE.metric.className, 'type-metric');
});
