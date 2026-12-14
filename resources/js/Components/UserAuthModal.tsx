import React, { useEffect, useRef, useState } from 'react';
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    Edit3,
    Gift,
    LogOut,
    Phone,
    ShieldCheck,
    User,
    UserCheck,
    UserPlus,
    X,
} from 'lucide-react';
import { UserProfileState } from '@/lib/profileLogic';
import { writeActiveDemoRole } from '@/lib/panelExperienceLogic';
import { clearIntroSessionRoleStorage } from '@/lib/authSecurity';

interface UserAuthModalProps {
    isOpen: boolean;
    onClose: () => void;
    userProfile: UserProfileState;
    onUpdateProfile: (updated: Partial<UserProfileState>) => void;
    onLogout: () => void;
    isDark?: boolean;
    isIndependent?: boolean;
}

function normalizeDigits(value: string): string {
    let digits = value
        .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
        .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
        .replace(/\D/g, '');
    if (digits.startsWith('0098')) digits = '0' + digits.slice(4);
    else if (digits.startsWith('98')) digits = '0' + digits.slice(2);
    return digits;
}

type AuthStep = 'profile' | 'phone' | 'register' | 'otp';

export const UserAuthModal: React.FC<UserAuthModalProps> = ({
    isOpen,
    onClose,
    userProfile,
    onUpdateProfile,
    onLogout,
    isDark = false,
    isIndependent = false,
}) => {
    const [step, setStep] = useState<AuthStep>(
        userProfile.isAuthenticated ? 'profile' : 'phone'
    );
    const [isNewAccountFlow, setIsNewAccountFlow] = useState(false);
    const [existingAccountName, setExistingAccountName] = useState<string | null>(null);
    const [nameInput, setNameInput] = useState('');
    const [phoneInput, setPhoneInput] = useState(
        userProfile.isAuthenticated ? userProfile.phone : ''
    );
    const [referralInput, setReferralInput] = useState('');
    const [otpCode, setOtpCode] = useState('');
    const [devOtpHint, setDevOtpHint] = useState('123456');
    const [pendingChallenge, setPendingChallenge] = useState<string | null>(null);
    const [timer, setTimer] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toast, setToast] = useState<string | null>(null);
    const [statusBanner, setStatusBanner] = useState<string | null>(null);
    const [errorText, setErrorText] = useState<string | null>(null);

    const [phoneShakeKey, setPhoneShakeKey] = useState(0);
    const [nameShakeKey, setNameShakeKey] = useState(0);
    const [otpShakeKey, setOtpShakeKey] = useState(0);
    const [phoneSubmitted, setPhoneSubmitted] = useState(false);
    const [registerSubmitted, setRegisterSubmitted] = useState(false);
    const [otpSubmitted, setOtpSubmitted] = useState(false);

    const otpInputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        if (!userProfile.isAuthenticated && step === 'profile') {
            setStep('phone');
        }
    }, [userProfile.isAuthenticated, step]);

    useEffect(() => {
        if (timer <= 0) return;
        const id = setInterval(() => {
            setTimer((prev) => (prev <= 1 ? 0 : prev - 1));
        }, 1000);
        return () => clearInterval(id);
    }, [timer]);

    useEffect(() => {
        if (step === 'otp') {
            const focusTimer = setTimeout(() => otpInputRef.current?.focus(), 60);
            return () => clearTimeout(focusTimer);
        }
    }, [step]);

    if (!isOpen) return null;

    const showLocalToast = (msg: string) => {
        setToast(msg);
        setTimeout(() => setToast(null), 3500);
    };

    const cleanPhone = normalizeDigits(phoneInput);
    const hasInvalidPrefix =
        (cleanPhone.length === 1 && cleanPhone !== '0') ||
        (cleanPhone.length >= 2 && !cleanPhone.startsWith('09'));
    const isPhoneValid = /^09\d{9}$/.test(cleanPhone);
    const isPhoneInvalid = hasInvalidPrefix || (phoneSubmitted && !isPhoneValid);

    const isNameValid = nameInput.trim().length >= 3;
    const isNameInvalid = registerSubmitted && !isNameValid;
    const isReferralValid = referralInput.trim().length >= 4;

    const cleanOtp = normalizeDigits(otpCode);
    const isOtpValid = cleanOtp.length === 6 && cleanOtp === devOtpHint;
    const isOtpInvalid =
        (cleanOtp.length === 6 && !isOtpValid) || (otpSubmitted && !isOtpValid);

    const handlePhoneChange = (raw: string) => {
        const clean = normalizeDigits(raw).slice(0, 11);
        const badPrefix =
            (clean.length === 1 && clean !== '0') ||
            (clean.length >= 2 && !clean.startsWith('09'));
        if (badPrefix && !hasInvalidPrefix) {
            setPhoneShakeKey((k) => k + 1);
        }
        setPhoneInput(clean);
        if (errorText) setErrorText(null);
    };

    const handleNameChange = (val: string) => {
        setNameInput(val);
        if (errorText) setErrorText(null);
    };

    const handleReferralChange = (val: string) => {
        setReferralInput(val.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12));
    };

    const handleOtpChange = (raw: string) => {
        const clean = normalizeDigits(raw).slice(0, 6);
        setOtpCode(clean);
        if (errorText) setErrorText(null);
        if (clean.length === 6 && clean !== devOtpHint) {
            setOtpShakeKey((k) => k + 1);
        }
    };

    const resetToPhoneStep = () => {
        setStep('phone');
        setIsNewAccountFlow(false);
        setExistingAccountName(null);
        setErrorText(null);
        setStatusBanner(null);
        setPhoneSubmitted(false);
        setRegisterSubmitted(false);
        setOtpSubmitted(false);
        setOtpCode('');
    };

    const requestOtpFromServer = async (forNewAccount: boolean) => {
        setIsSubmitting(true);
        setErrorText(null);
        try {
            const res = await fetch('/api/v1/auth/otp/request', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify({
                    phone: cleanPhone,
                    mode: forNewAccount ? 'register' : 'login',
                    ...(forNewAccount
                        ? {
                              name: nameInput.trim(),
                              referral_code: referralInput.trim() || undefined,
                          }
                        : {}),
                }),
            });
            const payload = await res.json().catch(() => ({}));
            if (!res.ok || !payload?.success) {
                setErrorText(payload?.message || 'خطا در آماده‌سازی کد ورود آزمایشی.');
                return null;
            }
            const srvCode = normalizeDigits(String(payload?.data?.dev_code || '123456')).slice(0, 6);
            setDevOtpHint(srvCode.length === 6 ? srvCode : '123456');
            if (payload?.data?.challenge) {
                setPendingChallenge(payload.data.challenge);
            }
            return payload;
        } catch {
            setErrorText('امکان برقراری ارتباط با سرور پیش‌نمایش وجود ندارد.');
            return null;
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCheckPhoneAndContinue = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        setPhoneSubmitted(true);

        if (!isPhoneValid) {
            setPhoneShakeKey((k) => k + 1);
            setErrorText('شماره موبایل باید ۱۱ رقم و با 09 شروع شود.');
            return;
        }

        const payload = await requestOtpFromServer(false);
        if (!payload) return;

        const existingUser = Boolean(payload?.data?.existing_user);
        const existingName = payload?.data?.existing_name ? String(payload.data.existing_name) : null;
        const devCode = payload?.data?.dev_code || '123456';

        if (existingUser) {
            setIsNewAccountFlow(false);
            setExistingAccountName(existingName);
            setOtpCode('');
            setOtpSubmitted(false);
            setTimer(60);
            setStep('otp');
            setStatusBanner(
                `ورود آزمایشی برای ${existingName || cleanPhone} · کد پیش‌نمایش: ${devCode} (بدون ارسال پیامک واقعی)`
            );
            return;
        }

        setIsNewAccountFlow(true);
        setExistingAccountName(null);
        setNameInput('');
        setReferralInput('');
        setErrorText(null);
        setRegisterSubmitted(false);
        setStep('register');
        setStatusBanner(
            'این شماره در پیش‌نمایش ثبت نشده است؛ برای ساخت حساب جدید مشخصات زیر را وارد کنید.'
        );
    };

    const handleCompleteRegistrationStep = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        setRegisterSubmitted(true);

        if (!isNameValid) {
            setNameShakeKey((k) => k + 1);
            setErrorText('لطفاً نام و نام خانوادگی خود را (حداقل ۳ حرف) وارد کنید.');
            return;
        }

        const payload = await requestOtpFromServer(true);
        if (!payload) return;

        const devCode = payload?.data?.dev_code || '123456';
        setIsNewAccountFlow(true);
        setOtpCode('');
        setOtpSubmitted(false);
        setTimer(60);
        setStep('otp');
        setStatusBanner(
            `ورود آزمایشی (ثبت‌نام) · کد ۶ رقمی پیش‌نمایش: ${devCode} (بدون ارسال پیامک واقعی)`
        );
    };

    const handleVerifyOtp = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        setOtpSubmitted(true);

        if (cleanOtp.length !== 6) {
            setOtpShakeKey((k) => k + 1);
            setErrorText('کد تأیید باید دقیقاً ۶ رقم باشد.');
            return;
        }

        setIsSubmitting(true);
        setErrorText(null);
        try {
            const res = await fetch('/api/v1/auth/otp/verify', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify({
                    phone: cleanPhone,
                    challenge: pendingChallenge,
                    code: cleanOtp,
                    name: isNewAccountFlow ? nameInput.trim() : undefined,
                    referral_code: isNewAccountFlow ? referralInput.trim() || undefined : undefined,
                }),
            });
            const payload = await res.json().catch(() => ({}));
            if (!res.ok || !payload?.success) {
                setOtpShakeKey((k) => k + 1);
                setErrorText(
                    payload?.message ||
                        `کد واردشده صحیح نیست. در ورود آزمایشی کد ${devOtpHint} را وارد کنید.`
                );
                return;
            }

            const resolvedName =
                payload?.user?.name ||
                payload?.data?.user?.name ||
                (isNewAccountFlow ? nameInput.trim() : existingAccountName) ||
                'عضو مرکز رشد';

            writeActiveDemoRole('student');
            setErrorText(null);
            setStatusBanner(null);
            setPendingChallenge(null);

            onUpdateProfile({
                isAuthenticated: true,
                phone: payload?.user?.phone || cleanPhone,
                name: resolvedName,
            });
            showLocalToast('ورود آزمایشی با موفقیت تأیید شد.');
            setStep('profile');
        } catch {
            setErrorText('خطا در تأیید کد ورود آزمایشی.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSaveProfileChanges = async () => {
        const updatedName = nameInput.trim() || userProfile.name;
        try {
            await fetch('/profile', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify({
                    name: updatedName,
                    phone: cleanPhone || userProfile.phone,
                }),
            });
        } catch {
            // Keep UI responsive
        }
        onUpdateProfile({
            name: updatedName,
            phone: cleanPhone || userProfile.phone,
        });
        showLocalToast('اطلاعات کاربری در پیش‌نمایش ذخیره شد.');
        onClose();
    };

    const handleDoLogout = () => {
        clearIntroSessionRoleStorage();
        onLogout();
        resetToPhoneStep();
        showLocalToast('از حساب آزمایشی خارج شدید.');
    };

    if (isIndependent) {
        const otpDigits = Array.from({ length: 6 }, (_, idx) => cleanOtp[idx] || '');

        return (
            <div
                dir="rtl"
                className="min-h-dvh w-full overflow-x-hidden login-gradient-bg text-[#FFF5D9] flex flex-col justify-between px-4 py-5 font-sans select-none relative"
            >
                {/* Top Catalog Bar */}
                <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between gap-3">
                    <a
                        href="/"
                        className="inline-flex min-h-[44px] items-center gap-2.5 rounded-xl border border-[#C89A54]/60 bg-[#0B2F22]/75 px-3.5 py-2 text-xs font-black text-[#FFF5D9] transition hover:border-[#C89A54]"
                    >
                        <img
                            src="/images/roshd-logo.png"
                            alt="رشد"
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="size-6 rounded-lg object-cover"
                        />
                        <span>کاتالوگ جامع رشد دکتر بیدی</span>
                    </a>
                    <a
                        href="/"
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#C89A54]/60 bg-[#15543A]/80 px-3.5 py-2 text-xs font-bold text-[#FFF5D9] transition hover:border-[#C9652B]"
                    >
                        <span>بازگشت به صفحه اول</span>
                        <ArrowLeft className="size-3.5" />
                    </a>
                </header>

                {/* Center Catalog Arch Vault Card */}
                <div className="relative z-10 my-auto flex w-full items-center justify-center py-4">
                    <main className="w-full max-w-[410px] rounded-t-[2.5rem] rounded-b-[1.5rem] login-vault-card p-6 sm:p-8 flex flex-col items-center text-center">
                        <div className="mb-3">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C89A54] bg-[#15543A] px-3.5 py-1 text-[11px] font-black text-[#FFF5D9]">
                                <ShieldCheck className="w-3.5 h-3.5 text-[#E2BC7D]" />
                                <span>درگاه ورود کاتالوگ رشد · کد یک‌بارمصرف (OTP)</span>
                            </span>
                        </div>

                        <div className="mb-4">
                            {step === 'phone' ? (
                                <div className="mx-auto flex size-16 items-center justify-center overflow-hidden rounded-2xl border-2 border-[#C89A54] bg-[#0B2F22] shadow-md">
                                    <img
                                        src="/images/roshd-logo.png"
                                        alt="رشد"
                                        loading="lazy"
                                        decoding="async"
                                        referrerPolicy="no-referrer"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            ) : step === 'register' ? (
                                <div className="mx-auto flex size-16 items-center justify-center rounded-2xl border-2 border-[#C89A54] bg-[#15543A] text-[#FFF5D9] shadow-md">
                                    <UserPlus className="w-7 h-7 text-[#E2BC7D]" />
                                </div>
                            ) : (
                                <div className="mx-auto flex size-16 items-center justify-center rounded-2xl border-2 border-[#C89A54] bg-[#C9652B] text-[#FFF5D9] shadow-md">
                                    <ShieldCheck className="w-7 h-7" />
                                </div>
                            )}
                        </div>

                        <div className="mb-5 space-y-1.5">
                            {step === 'otp' ? (
                                <div className="flex items-center justify-center gap-2">
                                    <h1
                                        dir="ltr"
                                        className="text-xl font-black tracking-wider font-mono text-[var(--site-text)] tabular-nums"
                                    >
                                        {cleanPhone || '09123456789'}
                                    </h1>
                                    <button
                                        type="button"
                                        onClick={resetToPhoneStep}
                                        className="inline-flex size-9 items-center justify-center rounded-xl border border-[#C89A54] bg-[var(--site-card)] text-[var(--site-primary-ink)] transition cursor-pointer"
                                        title="ویرایش شماره"
                                        aria-label="ویرایش شماره موبایل"
                                    >
                                        <Edit3 className="w-4 h-4" />
                                    </button>
                                </div>
                            ) : (
                                <h1 className="text-xl sm:text-2xl font-black text-[var(--site-text)] tracking-tight">
                                    {step === 'register' ? 'تکمیل شناسنامه رشد' : 'ورود به پرتال کاتالوگ رشد'}
                                </h1>
                            )}

                            <p className="text-xs sm:text-[13px] font-medium text-[var(--site-text-muted)] leading-relaxed">
                                {step === 'otp'
                                    ? `کد ۶ رقمی تأیید را وارد کنید (کد پیش‌نمایش: ${devOtpHint})`
                                    : step === 'register'
                                      ? 'این شماره جدید است؛ نام و نام خانوادگی را وارد کنید'
                                      : 'شماره موبایل والد یا نوجوان را برای دریافت کد یک‌بارمصرف وارد کنید'}
                            </p>
                        </div>

                        {statusBanner && (
                            <div className="w-full mb-3 px-3.5 py-2.5 rounded-xl border border-[#C89A54] bg-[#15543A] text-[#FFF5D9] text-[11px] font-bold leading-5">
                                {statusBanner}
                            </div>
                        )}

                        {errorText && (
                            <div className="w-full mb-4 px-3.5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-700 dark:text-rose-200 text-xs font-bold flex items-center justify-center gap-2">
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                <span>{errorText}</span>
                            </div>
                        )}

                        {step === 'phone' && (
                            <form
                                onSubmit={handleCheckPhoneAndContinue}
                                className="w-full space-y-4 text-right"
                            >
                                <div>
                                    <label htmlFor="roshd-phone-input" className="mb-1.5 block text-xs font-black text-[var(--site-text)]">
                                        شماره موبایل (۱۱ رقمی)
                                    </label>
                                    <div
                                        dir="ltr"
                                        key={`phone-${phoneShakeKey}`}
                                        className={`flex items-center min-h-[50px] rounded-2xl border-2 bg-[var(--site-surface)] overflow-hidden transition-colors ${
                                            isPhoneValid
                                                ? 'border-[#15543A]'
                                                : isPhoneInvalid
                                                  ? 'border-rose-500 animate-input-shake'
                                                  : 'border-[#C89A54]'
                                        }`}
                                    >
                                        <div className="h-full px-3.5 py-3 border-r border-[#C89A54]/50 bg-[#0B2F22] flex items-center text-[#FFF5D9] font-mono text-xs font-bold shrink-0">
                                            +98
                                        </div>

                                        <input
                                            id="roshd-phone-input"
                                            type="tel"
                                            inputMode="numeric"
                                            dir="ltr"
                                            maxLength={11}
                                            placeholder="09123456789"
                                            value={phoneInput}
                                            onChange={(e) => handlePhoneChange(e.target.value)}
                                            className="flex-1 min-w-0 h-full px-3.5 py-2.5 text-left font-mono text-base sm:text-lg font-black text-[var(--site-text)] placeholder:text-[var(--site-text-muted)]/45 tracking-wider bg-transparent focus:outline-none tabular-nums"
                                            autoFocus
                                        />

                                        <div className="pr-3.5 flex items-center justify-center shrink-0">
                                            {isPhoneValid ? (
                                                <span className="size-6 rounded-full bg-[#15543A] text-[#FFF5D9] flex items-center justify-center">
                                                    <CheckCircle2 className="w-4 h-4" />
                                                </span>
                                            ) : isPhoneInvalid ? (
                                                <span className="size-6 rounded-full bg-rose-500/20 text-rose-600 flex items-center justify-center">
                                                    <AlertCircle className="w-4 h-4" />
                                                </span>
                                            ) : null}
                                        </div>
                                    </div>

                                    <div className="min-h-[24px] mt-1.5 flex items-center justify-between px-1 text-[11px] font-bold">
                                        {hasInvalidPrefix ? (
                                            <span className="text-rose-600 dark:text-rose-300">شماره باید با 09 شروع شود</span>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => handlePhoneChange('09123456789')}
                                                className="text-[var(--site-primary-ink)] underline decoration-[#C89A54] underline-offset-4 cursor-pointer"
                                            >
                                                درج شماره نمونه دمو: 09123456789
                                            </button>
                                        )}
                                        <span className="text-[var(--site-text-muted)] font-mono tabular-nums">
                                            {cleanPhone.length}/11
                                        </span>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="roshd-btn-emerald-cartouche w-full min-h-[48px] rounded-2xl font-black text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                                >
                                    <span>{isSubmitting ? 'در حال بررسی...' : 'دریافت کد یک‌بارمصرف (OTP)'}</span>
                                    <ArrowLeft className="w-4 h-4" />
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setPhoneInput('09123456789');
                                        setDevOtpHint('123456');
                                        setOtpCode('123456');
                                        setTimer(60);
                                        setStep('otp');
                                        setStatusBanner(
                                            'پیش‌نمایش کاتالوگ رشد · کد ۶ رقمی آزمایشی: 123456 (بدون ارسال پیامک واقعی)',
                                        );
                                    }}
                                    className="roshd-btn-secondary w-full min-h-[44px] rounded-2xl text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                                >
                                    <ShieldCheck className="size-4 text-[#C9652B]" />
                                    <span>مشاهده مستقیم مرحله کد ۶ رقمی (OTP دمو)</span>
                                </button>
                            </form>
                        )}

                        {step === 'register' && (
                            <form
                                onSubmit={handleCompleteRegistrationStep}
                                className="w-full space-y-3.5 text-right"
                            >
                                <div
                                    key={`name-${nameShakeKey}`}
                                    className={`relative flex items-center min-h-[48px] rounded-2xl border-2 bg-[var(--site-surface)] overflow-hidden ${
                                        isNameValid
                                            ? 'border-[#15543A]'
                                            : isNameInvalid
                                              ? 'border-rose-500 animate-input-shake'
                                              : 'border-[#C89A54]'
                                    }`}
                                >
                                    <User className="w-4 h-4 text-[var(--site-primary-ink)] mr-3.5 shrink-0" />
                                    <input
                                        type="text"
                                        placeholder="نام و نام خانوادگی"
                                        value={nameInput}
                                        onChange={(e) => handleNameChange(e.target.value)}
                                        className="w-full h-full px-2.5 py-3 text-sm font-bold text-[var(--site-text)] placeholder:text-[var(--site-text-muted)]/55 bg-transparent focus:outline-none"
                                        autoFocus
                                    />
                                </div>

                                <div
                                    className={`relative flex items-center min-h-[48px] rounded-2xl border-2 bg-[var(--site-surface)] overflow-hidden ${
                                        isReferralValid ? 'border-[#15543A]' : 'border-[#C89A54]'
                                    }`}
                                >
                                    <Gift className="w-4 h-4 text-[#C9652B] mr-3.5 shrink-0" />
                                    <input
                                        type="text"
                                        dir="ltr"
                                        maxLength={12}
                                        placeholder="کد معرف (اختیاری)"
                                        value={referralInput}
                                        onChange={(e) => handleReferralChange(e.target.value)}
                                        className="w-full h-full px-3 py-3 text-right font-mono text-sm font-bold text-[var(--site-text)] placeholder:text-[var(--site-text-muted)]/55 bg-transparent focus:outline-none"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="roshd-btn-emerald-cartouche w-full min-h-[48px] rounded-2xl font-black text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                                >
                                    <span>{isSubmitting ? 'در حال آماده‌سازی...' : 'نمایش کد ورود آزمایشی'}</span>
                                    <ArrowLeft className="w-4 h-4" />
                                </button>

                                <button
                                    type="button"
                                    onClick={resetToPhoneStep}
                                    className="w-full min-h-[44px] py-2 text-center text-xs font-bold text-[var(--site-primary-ink)] hover:underline transition cursor-pointer"
                                >
                                    تغییر شماره موبایل ({cleanPhone})
                                </button>
                            </form>
                        )}

                        {step === 'otp' && (
                            <form onSubmit={handleVerifyOtp} className="w-full space-y-4">
                                <div
                                    key={`otp-${otpShakeKey}`}
                                    onClick={() => otpInputRef.current?.focus()}
                                    className={`relative cursor-text ${
                                        isOtpInvalid ? 'animate-input-shake' : ''
                                    }`}
                                >
                                    <input
                                        ref={otpInputRef}
                                        type="text"
                                        inputMode="numeric"
                                        autoComplete="one-time-code"
                                        dir="ltr"
                                        maxLength={6}
                                        value={otpCode}
                                        onChange={(e) => handleOtpChange(e.target.value)}
                                        className="sr-only"
                                        aria-label="کد تأیید ۶ رقمی"
                                        autoFocus
                                    />

                                    <div dir="ltr" className="grid grid-cols-6 gap-2">
                                        {otpDigits.map((digit, index) => {
                                            const isCurrent =
                                                index === cleanOtp.length && cleanOtp.length < 6;
                                            return (
                                                <div
                                                    key={index}
                                                    className={`min-h-[50px] rounded-xl flex items-center justify-center font-mono text-lg font-black tabular-nums transition-all border-2 ${
                                                        isOtpValid
                                                            ? 'border-[#15543A] bg-[#15543A] text-[#FFF5D9]'
                                                            : isOtpInvalid
                                                              ? 'border-rose-500 bg-rose-500/15 text-rose-600'
                                                              : digit
                                                                ? 'border-[#C9652B] bg-[var(--site-surface)] text-[var(--site-text)]'
                                                                : isCurrent
                                                                  ? 'border-[#15543A] bg-[var(--site-surface)] text-[var(--site-text)]'
                                                                  : 'border-[#C89A54] bg-[var(--site-card)] text-[var(--site-text-muted)]'
                                                    }`}
                                                >
                                                    {digit || '·'}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setOtpCode(devOtpHint);
                                        setErrorText(null);
                                    }}
                                    className="roshd-btn-secondary w-full min-h-[44px] py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition cursor-pointer"
                                >
                                    <span>جایگذاری کد ورود آزمایشی ({devOtpHint})</span>
                                </button>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="roshd-btn-emerald-cartouche w-full min-h-[48px] rounded-2xl font-black text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                                >
                                    <span>
                                        {isSubmitting
                                            ? 'در حال تأیید...'
                                            : isNewAccountFlow
                                              ? 'تأیید و ساخت حساب آزمایشی'
                                              : 'تأیید و ورود به پرتال رشد'}
                                    </span>
                                </button>

                                <div className="flex items-center justify-between text-xs font-bold text-[var(--site-text-muted)] pt-1">
                                    <button
                                        type="button"
                                        onClick={resetToPhoneStep}
                                        className="min-h-[38px] px-2 text-[var(--site-primary-ink)] hover:underline transition cursor-pointer"
                                    >
                                        تغییر شماره
                                    </button>
                                    {timer > 0 ? (
                                        <span className="font-mono tabular-nums">
                                            درخواست مجدد ({timer}s)
                                        </span>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => requestOtpFromServer(isNewAccountFlow)}
                                            className="min-h-[38px] px-2 text-[#C9652B] hover:underline cursor-pointer"
                                        >
                                            دریافت مجدد کد آزمایشی
                                        </button>
                                    )}
                                </div>
                            </form>
                        )}
                    </main>
                </div>

                {/* Footer Note */}
                <footer className="relative z-10 text-center text-[11px] font-bold text-[#EBDCB5]">
                    مرکز رشد و کارآفرینی دکتر بیدی · هویت بصری کاتالوگ رشد
                </footer>
            </div>
        );
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B2F22]/75 backdrop-blur-md"
            dir="rtl"
        >
            <div className="w-full max-w-md rounded-3xl overflow-hidden login-vault-card transition-all">
                <div className="px-6 py-4 bg-gradient-to-l from-[#0B2F22] to-[#15543A] border-b border-[#C89A54] text-[#FFF5D9] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#15543A] border border-[#C89A54] flex items-center justify-center">
                            <ShieldCheck className="w-5 h-5 text-[#E2BC7D]" />
                        </div>
                        <div>
                            <h3 className="font-extrabold text-sm text-[#FFF5D9]">
                                {step === 'profile'
                                    ? 'حساب کاربری من'
                                    : step === 'otp'
                                      ? 'تأیید کد ورود آزمایشی'
                                      : step === 'register'
                                        ? 'تکمیل ساخت حساب آزمایشی'
                                        : 'ورود آزمایشی با شماره همراه'}
                            </h3>
                            <p className="text-[11px] text-[#E2BC7D] font-bold">
                                ورود آزمایشی · بدون ارسال پیامک واقعی
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="بستن پنجره ورود"
                        className="size-10 rounded-xl border border-[#C89A54]/60 bg-[#0B2F22]/60 hover:bg-[#C9652B] flex items-center justify-center text-[#FFF5D9] cursor-pointer"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <div className="p-6 space-y-5">
                    {toast && (
                        <div className="p-3 rounded-xl bg-[#15543A]/15 text-[var(--site-primary-ink)] text-xs font-bold flex items-center gap-2 border border-[#15543A]/35">
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <span>{toast}</span>
                        </div>
                    )}

                    {statusBanner && (
                        <div className="p-3 rounded-xl bg-[#15543A] text-[#FFF5D9] text-xs font-bold border border-[#C89A54]">
                            {statusBanner}
                        </div>
                    )}

                    {errorText && (
                        <div className="p-3 rounded-xl bg-rose-500/15 text-rose-700 dark:text-rose-200 text-xs font-bold flex items-center gap-2 border border-rose-500/35">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{errorText}</span>
                        </div>
                    )}

                    {step === 'phone' && (
                        <form onSubmit={handleCheckPhoneAndContinue} className="space-y-4">
                            <div>
                                <label className="text-xs font-bold block mb-1.5 text-[var(--site-text)]">
                                    شماره موبایل
                                </label>
                                <div className="relative">
                                    <Phone className="w-4 h-4 absolute right-3.5 top-3.5 text-[var(--site-text-muted)]" />
                                    <input
                                        type="tel"
                                        dir="ltr"
                                        maxLength={11}
                                        placeholder="09123456789"
                                        value={phoneInput}
                                        onChange={(e) => handlePhoneChange(e.target.value)}
                                        className="min-h-[46px] w-full pr-10 pl-4 py-3 rounded-xl border border-[#C89A54] bg-[var(--site-surface)] text-[var(--site-text)] text-left font-mono text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#15543A]"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="roshd-btn-emerald-cartouche min-h-[48px] w-full py-3.5 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
                            >
                                <span>{isSubmitting ? 'در حال بررسی...' : 'ادامه و بررسی شماره'}</span>
                                <ArrowLeft className="w-4 h-4" />
                            </button>
                        </form>
                    )}

                    {step === 'register' && (
                        <form onSubmit={handleCompleteRegistrationStep} className="space-y-4">
                            <div>
                                <label className="text-xs font-bold block mb-1.5 text-[var(--site-text)]">
                                    نام و نام خانوادگی
                                </label>
                                <div className="relative">
                                    <User className="w-4 h-4 absolute right-3.5 top-3.5 text-[var(--site-text-muted)]" />
                                    <input
                                        type="text"
                                        placeholder="نام و نام خانوادگی"
                                        value={nameInput}
                                        onChange={(e) => handleNameChange(e.target.value)}
                                        className="min-h-[46px] w-full pr-10 pl-4 py-3 rounded-xl border border-[#C89A54] bg-[var(--site-surface)] text-[var(--site-text)] text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#15543A]"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold block mb-1.5 text-[var(--site-text)]">
                                    کد معرف (اختیاری)
                                </label>
                                <div className="relative">
                                    <Gift className="w-4 h-4 absolute right-3.5 top-3.5 text-[var(--site-text-muted)]" />
                                    <input
                                        type="text"
                                        dir="ltr"
                                        maxLength={12}
                                        placeholder="AB3K7QP"
                                        value={referralInput}
                                        onChange={(e) => handleReferralChange(e.target.value)}
                                        className="min-h-[46px] w-full pr-10 pl-4 py-3 rounded-xl border border-[#C89A54] bg-[var(--site-surface)] text-[var(--site-text)] text-left font-mono text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#15543A]"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="roshd-btn-emerald-cartouche min-h-[48px] w-full py-3.5 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
                            >
                                <span>{isSubmitting ? 'در حال آماده‌سازی...' : 'نمایش کد ورود آزمایشی و ادامه'}</span>
                                <ArrowLeft className="w-4 h-4" />
                            </button>
                        </form>
                    )}

                    {step === 'otp' && (
                        <form onSubmit={handleVerifyOtp} className="space-y-4">
                            <div className="p-3 rounded-xl border border-[#C89A54] bg-[var(--site-card)] text-xs">
                                <div className="flex items-center justify-between">
                                    <span className="text-[var(--site-text-muted)]">ورود آزمایشی برای:</span>
                                    <span className="font-mono font-extrabold text-[var(--site-text)]">{cleanPhone}</span>
                                </div>
                                <div className="mt-1.5 pt-1.5 border-t border-dashed border-[#C89A54]/60 flex items-center justify-between text-[11px] text-[var(--site-primary-ink)] font-bold">
                                    <span>کد پیش‌نمایش ۶ رقمی: {devOtpHint}</span>
                                    <button
                                        type="button"
                                        onClick={() => setOtpCode(devOtpHint)}
                                        className="underline cursor-pointer text-[#C9652B]"
                                    >
                                        جایگذاری سریع
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold block mb-1.5 text-[var(--site-text)]">
                                    کد تأیید ۶ رقمی
                                </label>
                                <input
                                    type="text"
                                    dir="ltr"
                                    maxLength={6}
                                    placeholder={devOtpHint}
                                    value={otpCode}
                                    onChange={(e) => handleOtpChange(e.target.value)}
                                    className="min-h-[48px] w-full py-3 px-4 rounded-xl border-2 border-[#C89A54] bg-[var(--site-surface)] text-[var(--site-text)] text-center font-mono text-xl font-black tracking-[8px] focus:outline-none focus:border-[#15543A]"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="roshd-btn-emerald-cartouche min-h-[48px] w-full py-3.5 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
                            >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>{isSubmitting ? 'در حال بررسی...' : 'تأیید و ورود آزمایشی'}</span>
                            </button>
                        </form>
                    )}

                    {step === 'profile' && (
                        <div className="space-y-4">
                            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#15543A]/12 border border-[#C89A54]">
                                <div className="w-12 h-12 rounded-2xl bg-[#0B2F22] border border-[#C89A54] text-[#FFF5D9] flex items-center justify-center font-black text-base shrink-0">
                                    {(userProfile.name || 'ک').trim().charAt(0)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-1.5">
                                        <h4 className="font-extrabold text-sm truncate text-[var(--site-text)]">
                                            {userProfile.name}
                                        </h4>
                                        <span className="px-2 py-0.5 rounded-full bg-[#15543A] text-[#FFF5D9] text-[10px] font-bold">
                                            ورود آزمایشی
                                        </span>
                                    </div>
                                    <p className="text-xs font-mono mt-0.5 text-[var(--site-text-muted)]">
                                        {userProfile.phone}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div>
                                    <label className="text-[11px] font-bold block mb-1 text-[var(--site-text)]">
                                        نام و نام خانوادگی
                                    </label>
                                    <input
                                        type="text"
                                        value={nameInput || userProfile.name}
                                        onChange={(e) => setNameInput(e.target.value)}
                                        className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-[#C89A54] bg-[var(--site-surface)] text-[var(--site-text)] text-xs font-bold"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={handleSaveProfileChanges}
                                    className="roshd-btn-emerald-cartouche min-h-[44px] flex-1 py-3 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                    <UserCheck className="w-4 h-4" />
                                    <span>ذخیره تغییرات</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={handleDoLogout}
                                    className="min-h-[44px] px-4 py-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-600 dark:text-rose-300 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
                                >
                                    <LogOut className="w-4 h-4" />
                                    <span>خروج</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

