import React, { useEffect, useRef, useState } from 'react';
import {
    Phone,
    User,
    ShieldCheck,
    Database,
    ArrowRight,
    RefreshCw,
    Lock,
    CheckCircle2,
} from 'lucide-react';
import { TalentCompassIcon } from '@/Components/ui/StudioIcons';
import {
    DISCOVERY_AGE_OPTIONS,
    DISCOVERY_STYLE_OPTIONS,
    SMART_PATH_GOALS,
    normalizeOtpCode,
    type DiscoveryProfile,
} from '@/lib/landingPageLogic';
import { toFa } from '@/lib/format';

export interface DiscoveryOtpVerificationProps {
    profile: DiscoveryProfile;
    otpStage: 'request' | 'verify';
    pendingName: string;
    pendingPhone: string;
    otpCountdown: number;
    devOtpHint?: string | null;
    isSyncing?: boolean;
    syncError?: string | null;
    compact?: boolean;
    darkCinema?: boolean;
    onRequestOtp: (fullName: string, phone: string) => Promise<boolean>;
    onVerifyOtp: (otpCode: string) => Promise<boolean>;
    onEditPhone: () => void;
    onSaveTemporarily?: () => void;
    onClearError?: () => void;
}

export default function DiscoveryOtpVerification({
    profile,
    otpStage,
    pendingName,
    pendingPhone,
    otpCountdown,
    devOtpHint,
    isSyncing = false,
    syncError = null,
    compact = false,
    darkCinema = false,
    onRequestOtp,
    onVerifyOtp,
    onEditPhone,
    onSaveTemporarily,
    onClearError,
}: DiscoveryOtpVerificationProps) {
    const [fullName, setFullName] = useState<string>(pendingName || profile.fullName || '');
    const [phone, setPhone] = useState<string>(pendingPhone || profile.phone || '');
    const [otpCode, setOtpCode] = useState<string>('');
    const digitRefs = useRef<(HTMLInputElement | null)[]>([]);

    useEffect(() => {
        if (pendingName) setFullName(pendingName);
        if (pendingPhone) setPhone(pendingPhone);
    }, [pendingName, pendingPhone]);

    useEffect(() => {
        if (otpStage === 'verify') {
            setOtpCode('');
            setTimeout(() => {
                digitRefs.current[0]?.focus();
            }, 60);
        }
    }, [otpStage]);

    const selectedGoalObj =
        SMART_PATH_GOALS.find((g) => g.id === profile.goalId) || SMART_PATH_GOALS[0];
    const selectedAgeObj =
        DISCOVERY_AGE_OPTIONS.find((a) => a.id === profile.ageGroup) || DISCOVERY_AGE_OPTIONS[1];
    const selectedStyleObj =
        DISCOVERY_STYLE_OPTIONS.find((s) => s.id === profile.learningStyle) ||
        DISCOVERY_STYLE_OPTIONS[0];

    const handleSendOtpSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await onRequestOtp(fullName, phone);
    };

    const handleVerifyOtpSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await onVerifyOtp(otpCode);
    };

    const handleDigitChange = (index: number, rawVal: string) => {
        if (syncError && onClearError) onClearError();
        const cleanDigits = normalizeOtpCode(rawVal);

        // Handle full paste of 6 digits
        if (cleanDigits.length > 1) {
            const nextCode = cleanDigits.slice(0, 6);
            setOtpCode(nextCode);
            const focusIdx = Math.min(nextCode.length, 5);
            digitRefs.current[focusIdx]?.focus();
            return;
        }

        const chars = otpCode.padEnd(6, ' ').split('');
        chars[index] = cleanDigits || ' ';
        const updated = chars.join('').replace(/\s+$/, '');
        setOtpCode(updated);

        if (cleanDigits && index < 5) {
            digitRefs.current[index + 1]?.focus();
        }
    };

    const handleDigitKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Backspace' && !otpCode[index] && index > 0) {
            digitRefs.current[index - 1]?.focus();
        }
    };

    const handleResendOtp = async () => {
        if (otpCountdown > 0 || isSyncing) return;
        await onRequestOtp(fullName || pendingName, phone || pendingPhone);
    };

    const formattedCountdown = `${toFa(Math.floor(otpCountdown / 60))}:${toFa(
        String(otpCountdown % 60).padStart(2, '0')
    )}`;

    return (
        <div id="discovery-otp-verification" className="space-y-4" dir="rtl">
            {/* Preserved Wizard Answers Summary */}
            {!compact && (
                <div className="p-3.5 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] space-y-2 text-[var(--site-text)]">
                    <div className="flex items-center justify-between text-[11px]">
                        <span className="font-black flex items-center gap-1.5 text-[var(--site-primary-ink)]">
                            <Database className="w-3.5 h-3.5" />
                            <span>پاسخ‌های ذخیره‌شده در حافظه موقت (آماده اتصال به حساب کاربری):</span>
                        </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-[var(--site-text-muted)]">
                        <span>{profile.role === 'parent' ? 'والدین' : 'نوجوان'}</span>
                        <span aria-hidden="true">·</span>
                        <span>{selectedAgeObj.shortBadge}</span>
                        <span aria-hidden="true">·</span>
                        <span>{selectedGoalObj.shortTitle}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[var(--site-primary-ink)]">
                            {selectedStyleObj.shortBadge}
                        </span>
                    </div>
                </div>
            )}

            {/* STAGE 1: REQUEST OTP */}
            {otpStage === 'request' ? (
                <form
                    id="discovery-otp-request-form"
                    onSubmit={handleSendOtpSubmit}
                    className="space-y-3.5"
                >
                    <div
                        className={
                            compact
                                ? 'grid sm:grid-cols-12 gap-2.5'
                                : 'grid sm:grid-cols-2 gap-3.5'
                        }
                    >
                        <div className={compact ? 'sm:col-span-4' : ''}>
                            {!compact && (
                                <label
                                    htmlFor="wizard-fullname-input"
                                    className="block text-xs font-black mb-1.5 text-[var(--site-text)]"
                                >
                                    نام و نام خانوادگی
                                </label>
                            )}
                            <div className="relative">
                                <User className="w-4 h-4 text-[var(--site-text-muted)] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                    id={compact ? 'inline-fullname-input' : 'wizard-fullname-input'}
                                    type="text"
                                    aria-label="نام و نام خانوادگی"
                                    value={fullName}
                                    onChange={(e) => {
                                        setFullName(e.target.value);
                                        if (syncError && onClearError) onClearError();
                                    }}
                                    placeholder={
                                        profile.role === 'parent'
                                            ? 'نام و نام خانوادگی والد'
                                            : 'نام و نام خانوادگی'
                                    }
                                    className="w-full pr-10 pl-3.5 py-2.5 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface)] text-[var(--site-text)] placeholder:text-[var(--site-text-muted)] text-xs font-bold focus:outline-none focus:border-[var(--site-primary)]"
                                />
                            </div>
                        </div>

                        <div className={compact ? 'sm:col-span-4' : ''}>
                            {!compact && (
                                <label
                                    htmlFor="wizard-phone-input"
                                    className="block text-xs font-black mb-1.5 text-[var(--site-text)]"
                                >
                                    شماره موبایل (ورود آزمایشی با کد ۶ رقمی)
                                </label>
                            )}
                            <div className="relative">
                                <Phone className="w-4 h-4 text-[var(--site-text-muted)] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                    id={compact ? 'inline-phone-input' : 'wizard-phone-input'}
                                    type="tel"
                                    dir="ltr"
                                    aria-label="شماره موبایل"
                                    value={phone}
                                    onChange={(e) => {
                                        setPhone(e.target.value);
                                        if (syncError && onClearError) onClearError();
                                    }}
                                    placeholder="09123456789"
                                    className="w-full pr-10 pl-3.5 py-2.5 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface)] text-[var(--site-text)] placeholder:text-[var(--site-text-muted)] text-xs font-bold text-left focus:outline-none focus:border-[var(--site-primary)]"
                                />
                            </div>
                        </div>

                        {compact && (
                            <div className="sm:col-span-4">
                                <button
                                    type="submit"
                                    disabled={isSyncing}
                                    className="w-full h-full px-4 py-2.5 rounded-xl bg-[var(--site-primary)] text-[var(--site-primary-contrast)] text-xs font-black transition-opacity hover:opacity-90 cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-1.5"
                                >
                                    <Lock className="w-3.5 h-3.5" />
                                    <span>
                                        {isSyncing
                                            ? 'در حال ارسال کد...'
                                            : 'ورود آزمایشی (کد OTP)'}
                                    </span>
                                </button>
                            </div>
                        )}
                    </div>

                    {syncError && (
                        <div
                            role="alert"
                            className="px-3.5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs font-bold text-rose-500"
                        >
                            {syncError}
                        </div>
                    )}

                    {!compact && (
                        <>
                            <div className="p-3 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] flex items-center gap-2.5 text-xs text-[var(--site-text-muted)]">
                                <ShieldCheck className="w-4 h-4 text-[var(--site-primary-ink)] shrink-0" />
                                <span>
                                    <strong className="text-amber-600 dark:text-amber-400">ورود آزمایشی:</strong>{' '}
                                    در محیط پیش‌نمایش پیامک واقعی ارسال نمی‌شود و از کد ۶ رقمی آزمایشی برای ذخیره پاسخ‌های ویزارد در پرونده شما استفاده می‌شود.
                                </span>
                            </div>

                            <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
                                <button
                                    type="submit"
                                    disabled={isSyncing}
                                    className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[var(--site-primary)] text-[var(--site-primary-contrast)] text-xs sm:text-sm font-black transition-opacity hover:opacity-90 cursor-pointer disabled:opacity-60"
                                >
                                    <TalentCompassIcon className="w-4 h-4" />
                                    <span>
                                        {isSyncing
                                            ? 'در حال صدور کد آزمایشی...'
                                            : 'دریافت کد آزمایشی ۶ رقمی و ادامه'}
                                    </span>
                                </button>

                                {onSaveTemporarily && (
                                    <button
                                        type="button"
                                        onClick={onSaveTemporarily}
                                        className="w-full sm:w-auto px-4 py-3.5 rounded-2xl text-xs font-bold transition-colors cursor-pointer bg-[var(--site-surface)] border border-[var(--site-border)] text-[var(--site-text-muted)] hover:text-[var(--site-text)]"
                                    >
                                        نگهداری موقت و مشاهده نقشه راه
                                    </button>
                                )}
                            </div>
                        </>
                    )}
                </form>
            ) : (
                /* STAGE 2: VERIFY 5-DIGIT OTP CODE */
                <form
                    id="discovery-otp-verify-form"
                    onSubmit={handleVerifyOtpSubmit}
                    className="p-4 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] text-[var(--site-text)] space-y-4 animate-fade-in"
                >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-xl bg-[var(--site-card)] border border-[var(--site-border)] text-[var(--site-primary-ink)] flex items-center justify-center shrink-0">
                                <Lock className="w-4 h-4" />
                            </div>
                            <div>
                                <div className="text-xs sm:text-sm font-black text-[var(--site-text)] flex flex-wrap items-center gap-2">
                                    <span>
                                        تایید کد ۶ رقمی برای{' '}
                                        <span className="tabular-nums text-[var(--site-primary-ink)]">
                                            {toFa(pendingPhone || phone)}
                                        </span>
                                    </span>
                                    <span className="rounded-lg bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-black text-amber-600 dark:text-amber-300">
                                        ورود آزمایشی
                                    </span>
                                </div>
                                <div className="text-[11px] text-[var(--site-text-muted)]">
                                    پس از تایید، پاسخ‌های ویزارد به حساب کاربری «{pendingName || fullName}» در پایگاه آزمایشی متصل می‌شود.
                                </div>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={onEditPhone}
                            className="inline-flex items-center gap-1 text-xs font-black text-[var(--site-primary-ink)] hover:underline cursor-pointer"
                        >
                            <ArrowRight className="w-3.5 h-3.5" />
                            <span>ویرایش شماره</span>
                        </button>
                    </div>

                    {/* 6-Digit Segmented OTP Boxes */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-center gap-2" dir="ltr">
                            {[0, 1, 2, 3, 4, 5].map((idx) => (
                                <input
                                    key={idx}
                                    ref={(el) => {
                                        digitRefs.current[idx] = el;
                                    }}
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={6}
                                    aria-label={`رقم ${toFa(idx + 1)} کد تایید`}
                                    value={otpCode[idx] || ''}
                                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                                    onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                                    className="w-10 h-12 sm:w-11 sm:h-12 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] focus:border-[var(--site-primary)] text-center text-base sm:text-lg font-black text-[var(--site-text)] focus:outline-none transition-all tabular-nums"
                                />
                            ))}
                        </div>

                        <div className="flex items-center justify-between text-[11px] pt-1 text-[var(--site-text-muted)]">
                            {devOtpHint ? (
                                <button
                                    type="button"
                                    id="otp-autofill-dev-btn"
                                    onClick={() => setOtpCode(normalizeOtpCode(devOtpHint))}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--site-card)] border border-[var(--site-border)] text-[var(--site-primary-ink)] font-bold hover:border-[var(--site-primary)] transition-colors cursor-pointer"
                                >
                                    <span>کد ورود آزمایشی: {toFa(devOtpHint)} (کلیک برای درج خودکار)</span>
                                </button>
                            ) : (
                                <span>کد ۶ رقمی آزمایشی را وارد کنید</span>
                            )}

                            {otpCountdown > 0 ? (
                                <span className="font-bold tabular-nums">
                                    ارسال مجدد تا {formattedCountdown}
                                </span>
                            ) : (
                                <button
                                    type="button"
                                    onClick={handleResendOtp}
                                    className="inline-flex items-center gap-1 font-black text-[var(--site-primary-ink)] hover:underline cursor-pointer"
                                >
                                    <RefreshCw className="w-3 h-3" />
                                    <span>ارسال مجدد کد تایید</span>
                                </button>
                            )}
                        </div>
                    </div>

                    {syncError && (
                        <div
                            role="alert"
                            className="px-3.5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs font-bold text-rose-500"
                        >
                            {syncError}
                        </div>
                    )}

                    <div className="flex flex-col sm:flex-row items-center gap-2.5">
                        <button
                            type="submit"
                            id="discovery-otp-submit-btn"
                            disabled={isSyncing}
                            className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[var(--site-primary)] text-[var(--site-primary-contrast)] text-xs sm:text-sm font-black transition-opacity hover:opacity-90 cursor-pointer disabled:opacity-60"
                        >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>
                                {isSyncing
                                    ? 'در حال تایید کد و انتقال به دیتابیس...'
                                    : 'تایید کد و اتصال نقشه راه به حساب کاربری'}
                            </span>
                        </button>

                        {onSaveTemporarily && !compact && (
                            <button
                                type="button"
                                onClick={onSaveTemporarily}
                                className="w-full sm:w-auto px-4 py-3 rounded-2xl text-xs font-bold cursor-pointer bg-[var(--site-card)] border border-[var(--site-border)] text-[var(--site-text-muted)] hover:text-[var(--site-text)]"
                            >
                                تکمیل در زمان دیگر
                            </button>
                        )}
                    </div>
                </form>
            )}
        </div>
    );
}
