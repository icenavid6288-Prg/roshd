import { toEn, toFa } from './format';

export type IntroSceneNumber = 1 | 2 | 3 | 4 | 5;
export type HomeViewStage = 'sequence' | 'gateway' | 'normal';
export type IntroGatewayRole = 'parent' | 'student';

export const INTRO_ROLE_SESSION_KEY = 'roshd_intro_role';
export const TOTAL_INTRO_SCENES = 5;
export const OTP_RESEND_SECONDS = 60;

export interface IntroSceneSpec {
    sceneNumber: IntroSceneNumber;
    progressLabelFa: string;
    progressPercent: number;
    microCaption: string;
    headline: string;
    description: string;
    ctaLabel: string;
    motifId:
        | 'light_emergence'
        | 'compass_path'
        | 'lit_prototype'
        | 'converging_paths'
        | 'illuminated_map';
}

export const WORLD_MAP_BACKDROP_ASSET = {
    src: '/src/assets/images/roshd_world_arch_map_backdrop_1794749272232.jpg',
    alt: 'بافت نقشه معماری و قوس‌های ایرانی مرکز رشد دکتر بیدی',
};

export const INTRO_SEQUENCE_SCENES: IntroSceneSpec[] = [
    {
        sceneNumber: 1,
        progressLabelFa: '۱ از ۵',
        progressPercent: 20,
        microCaption: 'آغاز شناخت، پایان تردید',
        headline: 'آینده فرزندتان را به حدس نسپارید',
        description: 'رشد واقعی نوجوان زمانی آغاز می‌شود که نگرانی جای خود را به شناخت روشن بدهد.',
        ctaLabel: 'ادامه',
        motifId: 'light_emergence',
    },
    {
        sceneNumber: 2,
        progressLabelFa: '۲ از ۵',
        progressPercent: 40,
        microCaption: 'هر استعداد، یک مسیر اختصاصی',
        headline: 'هر نوجوان، مسیر و استعداد خودش را دارد',
        description: 'به جای نسخه‌های تکراری، مسیر هر نوجوان بر پایه توانمندی و کنجکاوی خودش شکل می‌گیرد.',
        ctaLabel: 'ادامه',
        motifId: 'compass_path',
    },
    {
        sceneNumber: 3,
        progressLabelFa: '۳ از ۵',
        progressPercent: 60,
        microCaption: 'ساختن، بهترین راه یادگیری',
        headline: 'رشد با تجربه و ساختن اتفاق می‌افتد',
        description: 'در کارگاه واقعی، نوجوان به جای شنیدن صرفِ تئوری، مسئله حل می‌کند و نمونهٔ اولیه می‌سازد.',
        ctaLabel: 'ادامه',
        motifId: 'lit_prototype',
    },
    {
        sceneNumber: 4,
        progressLabelFa: '۴ از ۵',
        progressPercent: 80,
        microCaption: 'همراهی کوچ در کنار خانواده',
        headline: 'خانواده و کوچ، هم‌مسیر رشد هستند',
        description: 'کوچ اختصاصی کنار نوجوان می‌ماند و خانواده با گزارش‌های آرام و شفاف همراه مسیر است.',
        ctaLabel: 'ادامه',
        motifId: 'converging_paths',
    },
    {
        sceneNumber: 5,
        progressLabelFa: '۵ از ۵',
        progressPercent: 100,
        microCaption: 'یک نقشه برای گام نخست',
        headline: 'نقشهٔ روشن برای گام بعدی',
        description: 'با شناخت وضعیت امروز و اولویت‌های نوجوان، نقشهٔ اولیه متناسب با سن او را دریافت کنید.',
        ctaLabel: 'دریافت نقشهٔ اولیه',
        motifId: 'illuminated_map',
    },
];

export const AUTH_GATEWAY_ROLE_LINKS: Array<{
    id: IntroGatewayRole;
    label: string;
    dashboardPath: string;
}> = [
    {
        id: 'parent',
        label: 'من والد هستم',
        dashboardPath: '/panel/parent',
    },
    {
        id: 'student',
        label: 'من دانش‌آموز هستم',
        dashboardPath: '/dashboard',
    },
];

export function clampIntroScene(sceneNumber: number): IntroSceneNumber {
    if (sceneNumber <= 1) return 1;
    if (sceneNumber >= 5) return 5;
    return Math.round(sceneNumber) as IntroSceneNumber;
}

export function advanceIntroState(
    currentStage: HomeViewStage,
    currentScene: IntroSceneNumber,
    delta: -1 | 1
): { stage: HomeViewStage; scene: IntroSceneNumber } {
    if (currentStage !== 'sequence') {
        return { stage: currentStage, scene: currentScene };
    }
    if (delta === 1 && currentScene >= TOTAL_INTRO_SCENES) {
        return { stage: 'gateway', scene: 5 };
    }
    if (delta === -1 && currentScene <= 1) {
        return { stage: 'sequence', scene: 1 };
    }
    return {
        stage: 'sequence',
        scene: clampIntroScene(currentScene + delta),
    };
}

export function getIntroSceneSpec(sceneNumber: IntroSceneNumber): IntroSceneSpec {
    return INTRO_SEQUENCE_SCENES[clampIntroScene(sceneNumber) - 1] || INTRO_SEQUENCE_SCENES[0];
}

export function formatSceneIndicatorFa(sceneNumber: IntroSceneNumber): string {
    return `${toFa(sceneNumber)} از ${toFa(TOTAL_INTRO_SCENES)}`;
}

/**
 * Keyboard navigation in RTL Persian context:
 * - ArrowDown / PageDown / ArrowLeft advance to the next scene (+1)
 * - ArrowUp / PageUp / ArrowRight return to the previous scene (-1)
 */
export function resolveSceneDeltaFromKey(key: string): -1 | 0 | 1 {
    if (key === 'ArrowDown' || key === 'PageDown' || key === 'ArrowLeft') {
        return 1;
    }
    if (key === 'ArrowUp' || key === 'PageUp' || key === 'ArrowRight') {
        return -1;
    }
    return 0;
}

/**
 * Touch swipe gesture resolution:
 * Supports both vertical swipe (up -> next, down -> prev) and RTL horizontal swipe.
 */
export function resolveSceneDeltaFromSwipe(
    deltaX: number,
    deltaY: number,
    minThresholdPx = 44
): -1 | 0 | 1 {
    if (Math.abs(deltaY) >= Math.abs(deltaX)) {
        if (Math.abs(deltaY) < minThresholdPx) return 0;
        return deltaY < 0 ? 1 : -1;
    }
    if (Math.abs(deltaX) < minThresholdPx) return 0;
    return deltaX > 0 ? 1 : -1;
}

export type IranMobileParseResult =
    | {
          valid: true;
          national10: string;
          local11: string;
          e164: string;
      }
    | {
          valid: false;
          error: string;
      };

/**
 * Validates and normalizes an Iranian mobile number entered with a +98 prefix.
 * Accepts Persian/Arabic digits, spaces, hyphens, leading 0 (0912...), or pasted +98912...
 */
export function normalizeIranMobileWithPrefix98(rawInput: string): IranMobileParseResult {
    const cleaned = toEn(rawInput || '').replace(/[\s\-()+]/g, '');

    if (!cleaned) {
        return {
            valid: false,
            error: 'لطفاً شماره موبایل خود را وارد کنید.',
        };
    }

    if (/[^0-9]/.test(cleaned)) {
        return {
            valid: false,
            error: 'شماره موبایل فقط باید شامل ارقام باشد.',
        };
    }

    let national10 = cleaned;
    if (national10.startsWith('0098') && national10.length === 14) {
        national10 = national10.slice(4);
    } else if (national10.startsWith('98') && national10.length === 12) {
        national10 = national10.slice(2);
    } else if (national10.startsWith('0') && national10.length === 11) {
        national10 = national10.slice(1);
    }

    if (!/^9\d{9}$/.test(national10)) {
        return {
            valid: false,
            error: 'شماره موبایل معتبر ایرانی با شروع ۹ (۱۰ رقم بعد از ۹۸+) وارد کنید.',
        };
    }

    return {
        valid: true,
        national10,
        local11: `0${national10}`,
        e164: `+98${national10}`,
    };
}

export function getDashboardPathForRole(role: IntroGatewayRole | null | undefined): string | null {
    if (role === 'parent') return '/panel/parent';
    if (role === 'student') return '/dashboard';
    return null;
}

/**
 * Determines whether an OTP request response reflects a real SMS/OTP provider
 * versus a simulated/demo or unconfigured environment.
 */
export function isRealOtpServiceResponse(status: number, payload: any): boolean {
    if (status < 200 || status >= 300 || !payload) {
        return false;
    }
    if (
        payload.demo === true ||
        Boolean(payload.dev_code) ||
        payload.data?.demo === true ||
        Boolean(payload.data?.dev_code) ||
        payload.state === 'not_configured'
    ) {
        return false;
    }
    return typeof payload.data?.challenge === 'string' && payload.data.challenge.length > 0;
}

export function formatCountdownFa(seconds: number): string {
    const safe = Math.max(0, Math.floor(seconds));
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${toFa(String(mins).padStart(2, '0'))}:${toFa(String(secs).padStart(2, '0'))}`;
}

export const DEMO_OTP_CODE = '123456';

/**
 * Extracts and normalizes Persian/Arabic/Latin numerals for a 6-digit OTP code.
 */
export function normalizeOtpDigits(rawInput: string, maxLength = 6): string {
    return toEn(rawInput || '')
        .replace(/\D/g, '')
        .slice(0, maxLength);
}

/**
 * Masks an 11-digit local Iranian mobile number in memory for calm UI display.
 * Never persists or transmits the number.
 */
export function maskIranMobileForDisplay(local11: string): string {
    const clean = toEn(local11 || '').replace(/\D/g, '');
    if (clean.length === 11 && clean.startsWith('09')) {
        const prefix = toFa(clean.slice(1, 4));
        const suffix = toFa(clean.slice(7, 11));
        return `+۹۸ ${prefix} ••• ${suffix}`;
    }
    return toFa(local11);
}

export interface DemoAuthActivationInput {
    isProdBuild: boolean;
    viteDemoAuthFlag?: string | boolean;
    serverDemoAuthEnabled?: boolean;
    search?: string;
}

/**
 * Preview/Demo OTP Auth is strictly OFF by default in production builds unless
 * explicitly enabled by a preview server/build flag. In dev/preview environments,
 * it activates by default (and can still be bypassed via ?liveOtp=1).
 */
export function isPreviewDemoAuthEnabled(input: DemoAuthActivationInput): boolean {
    try {
        const params = new URLSearchParams(
            input.search
                ? input.search.startsWith('?')
                    ? input.search
                    : `?${input.search}`
                : ''
        );
        if (params.get('liveOtp') === '1' || params.get('prodAuth') === '1') {
            return false;
        }
    } catch {
        // Ignore malformed search strings cleanly
    }

    const explicitViteFlag =
        input.viteDemoAuthFlag === true || input.viteDemoAuthFlag === 'true';

    if (input.isProdBuild && input.serverDemoAuthEnabled !== true && !explicitViteFlag) {
        return false;
    }

    return !input.isProdBuild || input.serverDemoAuthEnabled === true || explicitViteFlag;
}

export type GatewayOtpRequestResult =
    | { ok: true; challenge: string; retryAfter: number; isPreviewDemo: boolean }
    | { ok: false; status: 'unconnected' | 'error'; message?: string };

export type GatewayOtpVerifyResult =
    | { ok: true }
    | { ok: false; message: string };

export interface GatewayOtpAdapter {
    mode: 'preview_demo' | 'live_otp';
    requestOtp(input: {
        local11: string;
        role: IntroGatewayRole | null;
    }): Promise<GatewayOtpRequestResult>;
    verifyOtp(input: {
        challenge: string;
        local11: string;
        code: string;
    }): Promise<GatewayOtpVerifyResult>;
}

/**
 * Pure client-side preview demo OTP adapter.
 * Sends NO SMS, transmits NO phone numbers externally, and persists NOTHING.
 */
export function createPreviewDemoAuthAdapter(): GatewayOtpAdapter {
    return {
        mode: 'preview_demo',
        async requestOtp(input) {
            const parsed = normalizeIranMobileWithPrefix98(input.local11);
            if (!parsed.valid) {
                return {
                    ok: false,
                    status: 'error',
                    message:
                        'error' in parsed
                            ? parsed.error
                            : 'لطفاً شماره موبایل معتبر ایرانی وارد کنید.',
                };
            }
            return {
                ok: true,
                challenge: `preview_demo_${Date.now()}`,
                retryAfter: OTP_RESEND_SECONDS,
                isPreviewDemo: true,
            };
        },
        async verifyOtp(input) {
            const cleanCode = normalizeOtpDigits(input.code, 6);
            if (cleanCode.length !== 6) {
                return {
                    ok: false,
                    message: 'لطفاً کد ۶ رقمی کامل را وارد کنید.',
                };
            }
            if (cleanCode !== DEMO_OTP_CODE) {
                return {
                    ok: false,
                    message: 'کد واردشده نادرست است. در حالت نمایش، کد ۱۲۳۴۵۶ را وارد کنید.',
                };
            }
            return { ok: true };
        },
    };
}

/**
 * Production / Live OTP adapter connecting to real backend OTP endpoints.
 */
export function createLiveOtpAuthAdapter(fetcher: typeof fetch = fetch): GatewayOtpAdapter {
    return {
        mode: 'live_otp',
        async requestOtp(input) {
            const response = await fetcher('/api/v1/auth/otp/request', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify({
                    phone: input.local11,
                    role: input.role || undefined,
                }),
            });

            let payload: any = null;
            try {
                payload = await response.json();
            } catch {
                payload = null;
            }

            if (isRealOtpServiceResponse(response.status, payload)) {
                return {
                    ok: true,
                    challenge: String(payload.data.challenge),
                    retryAfter: Number(payload.data.retry_after || OTP_RESEND_SECONDS),
                    isPreviewDemo: false,
                };
            }

            if (response.status === 422 && payload?.message) {
                return {
                    ok: false,
                    status: 'error',
                    message: String(payload.message),
                };
            }

            return {
                ok: false,
                status: 'unconnected',
            };
        },
        async verifyOtp(input) {
            const response = await fetcher('/api/v1/auth/otp/verify', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify({
                    challenge: input.challenge,
                    phone: input.local11,
                    code: normalizeOtpDigits(input.code, 6),
                }),
            });

            let payload: any = null;
            try {
                payload = await response.json();
            } catch {
                payload = null;
            }

            if (!response.ok || payload?.demo || payload?.state === 'not_configured') {
                return {
                    ok: false,
                    message: String(
                        payload?.errors?.code?.[0] ||
                            payload?.message ||
                            'کد واردشده صحیح نیست یا منقضی شده است.'
                    ),
                };
            }

            return { ok: true };
        },
    };
}

