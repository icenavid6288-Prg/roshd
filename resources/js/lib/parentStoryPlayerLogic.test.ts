import test from 'node:test';
import assert from 'node:assert/strict';
import {
    AUTH_GATEWAY_ROLE_LINKS,
    DEMO_OTP_CODE,
    INTRO_SEQUENCE_SCENES,
    TOTAL_INTRO_SCENES,
    advanceIntroState,
    clampIntroScene,
    createPreviewDemoAuthAdapter,
    formatCountdownFa,
    formatSceneIndicatorFa,
    getDashboardPathForRole,
    getIntroSceneSpec,
    isPreviewDemoAuthEnabled,
    isRealOtpServiceResponse,
    maskIranMobileForDisplay,
    normalizeIranMobileWithPrefix98,
    normalizeOtpDigits,
    resolveSceneDeltaFromKey,
    resolveSceneDeltaFromSwipe,
} from './parentStoryPlayerLogic';

test('Fullscreen intro sequence defines 5 calm scenes with micro-captions (3-5 words) and progressive path percentages', () => {
    assert.equal(INTRO_SEQUENCE_SCENES.length, TOTAL_INTRO_SCENES);
    assert.deepEqual(
        INTRO_SEQUENCE_SCENES.map((s) => s.headline),
        [
            'آینده فرزندتان را به حدس نسپارید',
            'هر نوجوان، مسیر و استعداد خودش را دارد',
            'رشد با تجربه و ساختن اتفاق می‌افتد',
            'خانواده و کوچ، هم‌مسیر رشد هستند',
            'نقشهٔ روشن برای گام بعدی',
        ]
    );

    assert.deepEqual(
        INTRO_SEQUENCE_SCENES.map((s) => s.progressPercent),
        [20, 40, 60, 80, 100]
    );

    for (const scene of INTRO_SEQUENCE_SCENES) {
        const wordCount = scene.microCaption.trim().split(/\s+/).length;
        assert.ok(wordCount >= 3 && wordCount <= 5, `Expected 3-5 words, got: ${scene.microCaption}`);
    }

    for (let i = 0; i < 4; i++) {
        assert.equal(INTRO_SEQUENCE_SCENES[i].ctaLabel, 'ادامه');
    }
    assert.equal(INTRO_SEQUENCE_SCENES[4].ctaLabel, 'دریافت نقشهٔ اولیه');
});

test('advanceIntroState steps smoothly through 1..5 and transitions to gateway after Scene 5', () => {
    assert.equal(clampIntroScene(0), 1);
    assert.equal(clampIntroScene(8), 5);
    assert.deepEqual(advanceIntroState('sequence', 1, -1), { stage: 'sequence', scene: 1 });
    assert.deepEqual(advanceIntroState('sequence', 1, 1), { stage: 'sequence', scene: 2 });
    assert.deepEqual(advanceIntroState('sequence', 4, 1), { stage: 'sequence', scene: 5 });
    assert.deepEqual(advanceIntroState('sequence', 5, 1), { stage: 'gateway', scene: 5 });
    assert.deepEqual(advanceIntroState('sequence', 5, -1), { stage: 'sequence', scene: 4 });
    assert.equal(formatSceneIndicatorFa(1), '۱ از ۵');
    assert.equal(formatSceneIndicatorFa(5), '۵ از ۵');
    assert.equal(getIntroSceneSpec(3).motifId, 'lit_prototype');
});

test('normalizeIranMobileWithPrefix98 handles Persian/Latin digits, leading 0, pasted +98, and rejects invalid inputs', () => {
    const ok10 = normalizeIranMobileWithPrefix98('9123456789');
    assert.equal(ok10.valid, true);
    if (ok10.valid) {
        assert.equal(ok10.local11, '09123456789');
        assert.equal(ok10.e164, '+989123456789');
    }

    const okFa = normalizeIranMobileWithPrefix98('۰۹۳۵-۱۲۳-۴۵۶۷');
    assert.equal(okFa.valid, true);
    if (okFa.valid) {
        assert.equal(okFa.local11, '09351234567');
    }

    const okPasted98 = normalizeIranMobileWithPrefix98('+98 912 345 6789');
    assert.equal(okPasted98.valid, true);
    if (okPasted98.valid) {
        assert.equal(okPasted98.local11, '09123456789');
    }

    assert.equal(normalizeIranMobileWithPrefix98('').valid, false);
    assert.equal(normalizeIranMobileWithPrefix98('8123456789').valid, false);
    assert.equal(normalizeIranMobileWithPrefix98('91234').valid, false);
    assert.equal(normalizeIranMobileWithPrefix98('912abc6789').valid, false);
});

test('isRealOtpServiceResponse rejects demo/fake/unconfigured responses and accepts genuine challenge responses', () => {
    assert.equal(
        isRealOtpServiceResponse(200, { demo: true, dev_code: '123456', data: { challenge: 'otp_1' } }),
        false
    );
    assert.equal(
        isRealOtpServiceResponse(200, { data: { challenge: 'otp_1', dev_code: '123456' } }),
        false
    );
    assert.equal(
        isRealOtpServiceResponse(503, { state: 'not_configured', message: 'SMS unavailable' }),
        false
    );
    assert.equal(
        isRealOtpServiceResponse(200, { data: { challenge: 'real_token_64chars', expires_in: 300, retry_after: 60 } }),
        true
    );
});

test('isPreviewDemoAuthEnabled defaults OFF in production and ON in preview/dev unless ?liveOtp=1', () => {
    assert.equal(
        isPreviewDemoAuthEnabled({ isProdBuild: true, serverDemoAuthEnabled: false }),
        false
    );
    assert.equal(
        isPreviewDemoAuthEnabled({ isProdBuild: true, serverDemoAuthEnabled: false, search: '?previewAuth=1' }),
        false
    );
    assert.equal(
        isPreviewDemoAuthEnabled({ isProdBuild: false, serverDemoAuthEnabled: true }),
        true
    );
    assert.equal(
        isPreviewDemoAuthEnabled({ isProdBuild: false, serverDemoAuthEnabled: true, search: '?liveOtp=1' }),
        false
    );
});

test('createPreviewDemoAuthAdapter validates phones, rejects wrong codes, accepts 123456 (Persian/Latin), with zero network calls', async () => {
    const adapter = createPreviewDemoAuthAdapter();
    assert.equal(adapter.mode, 'preview_demo');

    const badPhone = await adapter.requestOtp({ local11: '12345', role: null });
    assert.equal(badPhone.ok, false);

    const okReq = await adapter.requestOtp({ local11: '09123456789', role: 'parent' });
    assert.equal(okReq.ok, true);
    if (!okReq.ok) return;
    assert.equal(okReq.isPreviewDemo, true);

    const wrongVerify = await adapter.verifyOtp({
        challenge: okReq.challenge,
        local11: '09123456789',
        code: '111111',
    });
    assert.equal(wrongVerify.ok, false);

    const shortVerify = await adapter.verifyOtp({
        challenge: okReq.challenge,
        local11: '09123456789',
        code: '123',
    });
    assert.equal(shortVerify.ok, false);

    const persianVerify = await adapter.verifyOtp({
        challenge: okReq.challenge,
        local11: '09123456789',
        code: '۱۲۳۴۵۶',
    });
    assert.equal(persianVerify.ok, true);

    assert.equal(normalizeOtpDigits('کد: ۱۲۳-۴۵۶ است'), DEMO_OTP_CODE);
    assert.equal(maskIranMobileForDisplay('09123456789'), '+۹۸ ۹۱۲ ••• ۶۷۸۹');
});

test('Role mapping, countdown formatting, and RTL navigation behave reliably', () => {
    assert.equal(AUTH_GATEWAY_ROLE_LINKS.length, 2);
    assert.equal(getDashboardPathForRole('parent'), '/panel/parent');
    assert.equal(getDashboardPathForRole('student'), '/dashboard');
    assert.equal(getDashboardPathForRole(null), null);
    assert.equal(formatCountdownFa(60), '۰۱:۰۰');
    assert.equal(formatCountdownFa(9), '۰۰:۰۹');

    assert.equal(resolveSceneDeltaFromKey('ArrowDown'), 1);
    assert.equal(resolveSceneDeltaFromKey('ArrowLeft'), 1);
    assert.equal(resolveSceneDeltaFromKey('ArrowUp'), -1);
    assert.equal(resolveSceneDeltaFromKey('ArrowRight'), -1);
    assert.equal(resolveSceneDeltaFromKey('Enter'), 0);

    assert.equal(resolveSceneDeltaFromSwipe(5, -70), 1);
    assert.equal(resolveSceneDeltaFromSwipe(5, 70), -1);
    assert.equal(resolveSceneDeltaFromSwipe(10, -15), 0);
});
