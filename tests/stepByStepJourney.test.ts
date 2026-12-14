import test from 'node:test';
import assert from 'node:assert/strict';
import {
    GUIDED_JOURNEY_STAGES,
    getGuidedJourneyStage,
    getNextGuidedJourneyStage,
    getPreviousGuidedJourneyStage,
} from '../resources/js/lib/stepByStepJourney';

test('GUIDED_JOURNEY_STAGES defines 4 sequential stages in Persian', () => {
    assert.equal(GUIDED_JOURNEY_STAGES.length, 4);
    assert.deepEqual(
        GUIDED_JOURNEY_STAGES.map((s) => s.id),
        [1, 2, 3, 4]
    );
    assert.equal(getGuidedJourneyStage(1).numberFa, '۰۱');
    assert.equal(getGuidedJourneyStage(3).numberFa, '۰۳');
});

test('getNextGuidedJourneyStage and getPreviousGuidedJourneyStage transition sequentially', () => {
    assert.equal(getNextGuidedJourneyStage(1), 2);
    assert.equal(getNextGuidedJourneyStage(2), 3);
    assert.equal(getNextGuidedJourneyStage(3), 4);
    assert.equal(getNextGuidedJourneyStage(4), 1);

    assert.equal(getPreviousGuidedJourneyStage(4), 3);
    assert.equal(getPreviousGuidedJourneyStage(3), 2);
    assert.equal(getPreviousGuidedJourneyStage(2), 1);
    assert.equal(getPreviousGuidedJourneyStage(1), 1);
});
