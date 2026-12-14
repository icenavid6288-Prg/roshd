import assert from 'node:assert/strict';
import test from 'node:test';
import {
    createSafeAuditEvent,
    createStubOtpProviderAdapter,
    evaluateRoleGuard,
    sanitizeAuditText,
} from './authSecurity.js';
import { isPreviewDemoAuthEnabled } from './parentStoryPlayerLogic.js';

test('stub OTP provider adapter honestly reports not_configured without fake success', async () => {
    const adapter = createStubOtpProviderAdapter({ provider: 'unconfigured' });
    assert.equal(adapter.isConfigured(), false);
    const sendRes = await adapter.sendOtp('+989123456789', { role: 'parent' });
    assert.equal(sendRes.ok, false);
    assert.equal(sendRes.status, 'not_configured');
    const verifyRes = await adapter.verifyOtp({
        challengeId: 'ch1',
        phoneE164: '+989123456789',
        code: '123456',
    });
    assert.equal(verifyRes.ok, false);
    assert.equal(verifyRes.status, 'not_configured');
});

test('isPreviewDemoAuthEnabled defaults OFF in production and ON in preview/dev', () => {
    assert.equal(
        isPreviewDemoAuthEnabled({ isProdBuild: true, viteDemoAuthFlag: undefined, serverDemoAuthEnabled: false }),
        false
    );
    assert.equal(
        isPreviewDemoAuthEnabled({ isProdBuild: false, viteDemoAuthFlag: undefined, serverDemoAuthEnabled: true }),
        true
    );
    assert.equal(
        isPreviewDemoAuthEnabled({ isProdBuild: false, search: '?liveOtp=1' }),
        false
    );
});

test('evaluateRoleGuard enforces HTTP 403 on protected CRM and staff routes', () => {
    const studentCrm = evaluateRoleGuard('/crm', { activeDemoRole: 'student' });
    assert.equal(studentCrm.allowed, false);
    assert.equal(studentCrm.status, 403);

    const parentCrm = evaluateRoleGuard('/api/crm/contacts', { activeDemoRole: 'parent' });
    assert.equal(parentCrm.allowed, false);
    assert.equal(parentCrm.status, 403);

    const coachCrm = evaluateRoleGuard('/crm', { activeDemoRole: 'coach' });
    assert.equal(coachCrm.allowed, true);
    assert.equal(coachCrm.status, 200);

    const studentAdmin = evaluateRoleGuard('/admin', { activeDemoRole: 'student' });
    assert.equal(studentAdmin.allowed, false);
    assert.equal(studentAdmin.status, 403);

    const studentCoach = evaluateRoleGuard('/panel/coach', { activeDemoRole: 'student' });
    assert.equal(studentCoach.allowed, false);
    assert.equal(studentCoach.status, 403);

    const adminCoach = evaluateRoleGuard('/panel/coach', { activeDemoRole: 'admin' });
    assert.equal(adminCoach.allowed, true);
    assert.equal(adminCoach.status, 200);
});

test('createSafeAuditEvent strips sensitive metadata keys and masks phone numbers', () => {
    const masked = sanitizeAuditText('ورود با 09123456789 ثبت شد');
    assert.equal(masked.includes('09123456789'), false);

    const event = createSafeAuditEvent({
        id: 10,
        eventType: 'auth_login',
        action: 'تأیید ورود با شماره +989123456789',
        actor: 'مریم محمدی',
        actorRole: 'parent',
        route: '/api/v1/auth/otp/verify',
        metadata: {
            phone: '09123456789',
            role: 'parent',
            token: 'secret-token',
        },
    });

    assert.equal(event.eventType, 'auth_login');
    assert.equal(event.action.includes('09123456789'), false);
    assert.equal(event.metadata?.phone, undefined);
    assert.equal(event.metadata?.token, undefined);
    assert.equal(event.metadata?.role, 'parent');
});
