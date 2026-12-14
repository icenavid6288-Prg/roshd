import test from 'node:test';
import assert from 'node:assert/strict';
import {
    buildOobeWelcomeBeats,
    computeTotalOobeDurationMs,
    getNextBeatIndex,
    shouldAutoSkipOobe,
} from './cinemaOobeLogic';

test('buildOobeWelcomeBeats returns 3 sequential beats with logo and spinner states', () => {
    const beats = buildOobeWelcomeBeats({ brandTitle: 'آکادمی تست' });
    assert.equal(beats.length, 3);
    assert.equal(beats[0].id, 'hello');
    assert.equal(beats[0].eyebrow, 'آکادمی تست');
    assert.equal(beats[0].showLogo, true);
    assert.equal(beats[0].showProgressSpinner, false);

    assert.equal(beats[2].id, 'preparing');
    assert.equal(beats[2].showProgressSpinner, true);
});

test('computeTotalOobeDurationMs accurately totals beat durations', () => {
    const beats = buildOobeWelcomeBeats();
    const total = computeTotalOobeDurationMs(beats);
    assert.equal(total, 5800);
});

test('shouldAutoSkipOobe skips when autostart=1 or skipIntro=1 is present', () => {
    assert.equal(shouldAutoSkipOobe(''), false);
    assert.equal(shouldAutoSkipOobe('?foo=bar'), false);
    assert.equal(shouldAutoSkipOobe('?autostart=1'), true);
    assert.equal(shouldAutoSkipOobe('?skipIntro=1'), true);
    assert.equal(shouldAutoSkipOobe('?stage=2'), true);
});

test('getNextBeatIndex advances cleanly and completes at end', () => {
    assert.equal(getNextBeatIndex(0, 3), 1);
    assert.equal(getNextBeatIndex(1, 3), 2);
    assert.equal(getNextBeatIndex(2, 3), 'complete');
    assert.equal(getNextBeatIndex(0, 0), 'complete');
});
