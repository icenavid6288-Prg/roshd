import { INTRO_ROLE_SESSION_KEY } from './parentStoryPlayerLogic.js';
import {
    canAccessInternalCrm,
    resolveEffectivePanelRole,
    type AppStaffOrUserRole,
    type RoleResolutionInput,
} from './panelExperienceLogic.js';
import { maskIranPhone } from './leadCapture.js';

// =========================================================================
// 1. Pluggable OTP Provider Adapter Interface (Production Ready, Zero Secrets)
// =========================================================================
export type OtpProviderName = 'unconfigured' | 'kavenegar' | 'smsir' | 'melipayamak' | 'custom';

export interface SmsProviderConfig {
    provider: OtpProviderName;
    senderNumber?: string;
    templateName?: string;
    timeoutMs?: number;
}

export interface OtpSendResult {
    ok: boolean;
    provider: OtpProviderName;
    status: 'sent' | 'not_configured' | 'error';
    challengeId?: string;
    retryAfterSeconds?: number;
    message: string;
}

export interface OtpVerifyResult {
    ok: boolean;
    status: 'verified' | 'invalid_code' | 'expired' | 'not_configured' | 'error';
    message: string;
}

export interface OtpProviderAdapter {
    readonly provider: OtpProviderName;
    isConfigured(): boolean;
    sendOtp(phoneE164: string, context: { role?: 'parent' | 'student' | null }): Promise<OtpSendResult>;
    verifyOtp(input: { challengeId: string; phoneE164: string; code: string }): Promise<OtpVerifyResult>;
}

/**
 * Honest unconfigured OTP adapter used whenever live provider credentials are absent.
 * Never fabricates a successful SMS send or real verification.
 */
export function createStubOtpProviderAdapter(
    config: SmsProviderConfig = { provider: 'unconfigured' }
): OtpProviderAdapter {
    return {
        provider: config.provider,
        isConfigured() {
            return false;
        },
        async sendOtp() {
            return {
                ok: false,
                provider: config.provider,
                status: 'not_configured',
                message: 'ارسال پیامک تأیید در این محیط متصل نیست و نیازمند اتصال سرویس OTP است.',
            };
        },
        async verifyOtp() {
            return {
                ok: false,
                status: 'not_configured',
                message: 'تأیید کد پیامکی نیازمند اتصال سرویس OTP است.',
            };
        },
    };
}

// =========================================================================
// 2. Typed Non-Sensitive Audit Events
// =========================================================================
export type AuditEventType =
    | 'auth_login'
    | 'auth_logout'
    | 'assignment_submitted'
    | 'feedback_saved'
    | 'crm_followup_updated'
    | 'executive_specs_updated'
    | 'role_guard_denied';

export interface AuditEvent {
    id: number;
    eventType: AuditEventType;
    action: string;
    actor: string;
    actorRole: AppStaffOrUserRole | 'guest';
    route: string;
    targetId?: string | number | null;
    metadata?: Record<string, string | number | boolean | null>;
    created_at: string;
}

const RAW_IRAN_PHONE_REGEX = /(?:\+98|0098|0)9\d{9}/g;

export function sanitizeAuditText(raw: string): string {
    return String(raw || '').replace(RAW_IRAN_PHONE_REGEX, (match) => maskIranPhone(match));
}

export function createSafeAuditEvent(input: {
    id: number;
    eventType: AuditEventType;
    action: string;
    actor: string;
    actorRole: AppStaffOrUserRole | 'guest';
    route: string;
    targetId?: string | number | null;
    metadata?: Record<string, string | number | boolean | null>;
    createdAtIso?: string;
}): AuditEvent {
    const safeMetadata: Record<string, string | number | boolean | null> | undefined = input.metadata
        ? Object.fromEntries(
              Object.entries(input.metadata)
                  .filter(([k]) => !/phone|mobile|token|secret|password/i.test(k))
                  .map(([k, v]) => [k, typeof v === 'string' ? sanitizeAuditText(v) : v])
          )
        : undefined;

    return {
        id: input.id,
        eventType: input.eventType,
        action: sanitizeAuditText(input.action),
        actor: sanitizeAuditText(input.actor),
        actorRole: input.actorRole,
        route: input.route,
        targetId: input.targetId ?? null,
        metadata: safeMetadata,
        created_at: input.createdAtIso || new Date().toISOString(),
    };
}

// =========================================================================
// 3. Server/Client Role Guard Policy (Real HTTP 403 Enforcement)
// =========================================================================
export interface RoleGuardDecision {
    allowed: boolean;
    status: 200 | 403;
    effectiveRole: AppStaffOrUserRole;
    requiredRoles: AppStaffOrUserRole[];
    deniedTitle?: string;
    deniedMessage?: string;
}

export function evaluateRoleGuard(
    pathname: string,
    roleInput: RoleResolutionInput
): RoleGuardDecision {
    const cleanPath = (pathname || '/').split('?')[0].replace(/\/$/, '') || '/';
    const effectiveRole = resolveEffectivePanelRole(roleInput);

    if (cleanPath === '/crm' || cleanPath.startsWith('/api/crm')) {
        const allowed = canAccessInternalCrm(roleInput);
        return {
            allowed,
            status: allowed ? 200 : 403,
            effectiveRole,
            requiredRoles: ['coach', 'admin'],
            deniedTitle: allowed ? undefined : 'دسترسی به CRM داخلی محدود است',
            deniedMessage: allowed
                ? undefined
                : 'این بخش محافظت‌شده فقط برای نقش‌های کوچ و مدیر مرکز رشد فعال است.',
        };
    }

    if (cleanPath === '/admin' || cleanPath.startsWith('/admin/')) {
        if (cleanPath === '/admin/login') {
            return { allowed: true, status: 200, effectiveRole, requiredRoles: ['admin'] };
        }
        const allowed =
            effectiveRole === 'admin' ||
            Boolean(roleInput.userRoles?.includes('super-admin')) ||
            Boolean(roleInput.userRoles?.includes('admin'));
        return {
            allowed,
            status: allowed ? 200 : 403,
            effectiveRole,
            requiredRoles: ['admin'],
            deniedTitle: allowed ? undefined : 'دسترسی به پنل مدیریت محدود است',
            deniedMessage: allowed ? undefined : 'مشاهده و مدیریت این صفحه فقط برای مدیر سیستم مجاز است.',
        };
    }

    if (cleanPath.startsWith('/panel/coach')) {
        const allowed = effectiveRole === 'coach' || effectiveRole === 'admin';
        return {
            allowed,
            status: allowed ? 200 : 403,
            effectiveRole,
            requiredRoles: ['coach', 'admin'],
            deniedTitle: allowed ? undefined : 'دسترسی به پنل کوچ محدود است',
            deniedMessage: allowed ? undefined : 'این بخش فقط برای کوچ و مدیر سیستم فعال است.',
        };
    }

    if (cleanPath.startsWith('/panel/instructor')) {
        const allowed =
            effectiveRole === 'instructor' ||
            effectiveRole === 'coach' ||
            effectiveRole === 'admin';
        return {
            allowed,
            status: allowed ? 200 : 403,
            effectiveRole,
            requiredRoles: ['coach', 'instructor', 'admin'],
            deniedTitle: allowed ? undefined : 'دسترسی به استودیو کوچ و مدرس محدود است',
            deniedMessage: allowed ? undefined : 'این بخش فقط برای کوچ / مدرس و مدیریت فعال است.',
        };
    }

    if (cleanPath.startsWith('/panel/parent')) {
        const allowed = effectiveRole === 'parent' || effectiveRole === 'admin';
        return {
            allowed,
            status: allowed ? 200 : 403,
            effectiveRole,
            requiredRoles: ['parent', 'admin'],
            deniedTitle: allowed ? undefined : 'دسترسی به فضای والدین محدود است',
            deniedMessage: allowed ? undefined : 'برای مشاهده این صفحه با نقش والد وارد شوید.',
        };
    }

    return {
        allowed: true,
        status: 200,
        effectiveRole,
        requiredRoles: ['student', 'parent', 'instructor', 'coach', 'admin'],
    };
}

// =========================================================================
// 4. Safe Client Logout Helper (Clears Session Role Only — Never Phones in URL)
// =========================================================================
export function clearIntroSessionRoleStorage(): void {
    if (typeof window === 'undefined') return;
    try {
        window.sessionStorage.removeItem(INTRO_ROLE_SESSION_KEY);
        window.sessionStorage.removeItem('roshd_active_demo_role_v1');
        window.localStorage.removeItem('roshd_active_demo_role_v1');
    } catch {
        // Ignore restricted environments
    }
}
