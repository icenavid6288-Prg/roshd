import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { router } from '@inertiajs/react';
import { X, Phone, ShieldCheck, ArrowRight, Loader2, CheckCircle2, User } from 'lucide-react';
import { normalizeDigits, validateIranMobile } from '@/lib/format';
import { flushPendingWizardDraftOnAuth } from '@/hooks/useDiscoveryWizard';
import { writeActiveDemoRole } from '@/lib/panelExperienceLogic';

interface Props {
    isOpen?: boolean;
    onClose: () => void;
    initialTab?: 'login' | 'register';
    initialMode?: 'login' | 'register';
    sharedState?: any;
}

export default function AuthModal({ isOpen = true, onClose }: Props) {
    const [step, setStep] = useState<'phone' | 'otp'>('phone');
    const [phone, setPhone] = useState('');
    const [otpCode, setOtpCode] = useState('');
    const [name, setName] = useState('');
    const [isNewUser, setIsNewUser] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [countdown, setCountdown] = useState(0);

    useEffect(() => {
        if (!isOpen) {
            setStep('phone');
            setOtpCode('');
            setError(null);
            return;
        }
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isOpen, onClose]);

    useEffect(() => {
        if (countdown <= 0) return;
        const timer = setInterval(() => setCountdown((prev) => prev - 1), 1000);
        return () => clearInterval(timer);
    }, [countdown]);

    if (!isOpen) return null;

    const handleSendOtp = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        setError(null);

        const valid = validateIranMobile(phone);
        if (valid !== true) {
            setError(valid);
            return;
        }

        setLoading(true);
        try {
            const cleanPhone = normalizeDigits(phone).replace(/[\s-]/g, '');
            const res = await fetch('/api/otp/send', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone: cleanPhone }),
            });
            const data = await res.json();
            if (!res.ok) {
                setError(data.message || 'خطا در ارسال پیامک تایید');
            } else {
                setIsNewUser(Boolean(data.is_new_user));
                setStep('otp');
                setCountdown(120);
                if (data.dev_code) {
                    setOtpCode(String(data.dev_code));
                }
            }
        } catch {
            setError('خطا در برقراری ارتباط با سرور');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        const cleanCode = normalizeDigits(otpCode).trim();
        if (cleanCode.length !== 6) {
            setError('لطفاً کد تأیید ۶ رقمی پیش‌نمایش را وارد کنید.');
            return;
        }

        if (isNewUser && name.trim().length < 2) {
            setError('لطفاً نام و نام خانوادگی خود را وارد کنید.');
            return;
        }

        setLoading(true);
        try {
            const cleanPhone = normalizeDigits(phone).replace(/[\s-]/g, '');
            const res = await fetch('/api/otp/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    phone: cleanPhone,
                    code: cleanCode,
                    name: name.trim() || undefined,
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                setError(data.message || 'کد وارد شده صحیح نیست.');
            } else {
                writeActiveDemoRole('student');
                await flushPendingWizardDraftOnAuth(
                    name.trim() || data?.user?.name || '',
                    cleanPhone
                );
                onClose();
                router.visit(window.location.pathname, { preserveScroll: true });
            }
        } catch {
            setError('خطا در تایید کد');
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#0B2F22]/75 backdrop-blur-sm"
            dir="rtl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-heading"
            onClick={onClose}
        >
            <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="login-vault-card relative w-full max-w-md rounded-3xl overflow-hidden p-6 text-[var(--site-text)]"
                onClick={(e) => e.stopPropagation()}
            >
                <div>
                    <div className="flex items-start justify-between gap-3 mb-5 pb-4 border-b border-[#C89A54]/45">
                        <div className="flex items-start gap-3">
                            <div className="size-11 shrink-0 rounded-2xl bg-[#15543A] border border-[#C89A54] text-[#FFF5D9] flex items-center justify-center font-black">
                                <ShieldCheck className="w-5 h-5 text-[#E2BC7D]" />
                            </div>
                            <div>
                                <h3 id="auth-modal-heading" className="text-base font-black text-[var(--site-text)]">
                                    {step === 'phone' ? 'ورود دانش‌آموزان و خانواده‌ها' : 'تایید کد یک‌بارمصرف (OTP)'}
                                </h3>
                                <p className="text-xs leading-6 text-[var(--site-text-muted)] mt-1">
                                    {step === 'phone'
                                        ? 'اگر قبلاً عضو مرکز رشد هستید، با شماره موبایل وارد شوید.'
                                        : `کد تایید ۶ رقمی برای شماره ${phone} صادر شد.`}
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="بستن پنجره ورود"
                            className="size-11 shrink-0 rounded-xl bg-[var(--site-card)] border border-[#C89A54] text-[var(--site-text)] flex items-center justify-center hover:border-[#C9652B] transition-colors cursor-pointer"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    {error && (
                        <div
                            role="alert"
                            className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-700 dark:text-rose-200 text-xs font-bold"
                        >
                            {error}
                        </div>
                    )}

                    {step === 'phone' ? (
                        <form onSubmit={handleSendOtp} className="space-y-4">
                            <div>
                                <label
                                    htmlFor="auth-phone-input"
                                    className="block text-xs font-bold text-[var(--site-text)] mb-1.5"
                                >
                                    شماره موبایل
                                </label>
                                <div className="relative">
                                    <Phone className="w-4 h-4 text-[var(--site-primary-ink)] absolute right-3.5 top-1/2 -translate-y-1/2" aria-hidden />
                                    <input
                                        id="auth-phone-input"
                                        type="tel"
                                        required
                                        autoFocus
                                        value={phone}
                                        onChange={(e) => {
                                            setPhone(e.target.value);
                                            if (error) setError(null);
                                        }}
                                        dir="ltr"
                                        placeholder="09123456789"
                                        className="w-full min-h-[46px] pr-10 pl-4 py-3 rounded-xl border border-[#C89A54] bg-[var(--site-surface)] text-[var(--site-text)] text-left font-mono font-bold tracking-wider text-sm focus:border-[#15543A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15543A] transition-all placeholder:text-[var(--site-text-muted)]"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="roshd-btn-emerald-cartouche w-full min-h-[48px] py-3.5 rounded-xl font-black text-sm flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        <span>در حال ارسال کد...</span>
                                    </>
                                ) : (
                                    <span>ادامه و دریافت کد تایید</span>
                                )}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleVerifyOtp} className="space-y-4">
                            {isNewUser && (
                                <div>
                                    <label
                                        htmlFor="auth-name-input"
                                        className="block text-xs font-bold text-[var(--site-text)] mb-1.5"
                                    >
                                        نام و نام خانوادگی
                                    </label>
                                    <div className="relative">
                                        <User className="w-4 h-4 text-[var(--site-text-muted)] absolute right-3.5 top-1/2 -translate-y-1/2" aria-hidden />
                                        <input
                                            id="auth-name-input"
                                            type="text"
                                            required
                                            autoFocus
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            placeholder="نام خود را وارد کنید"
                                            className="w-full min-h-[44px] pr-10 pl-4 py-3 rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] text-[var(--site-text)] text-sm font-bold focus:border-[var(--site-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--site-primary)] transition-all placeholder:text-[var(--site-text-muted)]"
                                        />
                                    </div>
                                </div>
                            )}

                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label
                                        htmlFor="auth-otp-input"
                                        className="text-xs font-bold text-[var(--site-text)]"
                                    >
                                        کد تایید ۶ رقمی
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setStep('phone');
                                            setError(null);
                                        }}
                                        className="text-[11px] font-bold text-[var(--site-accent-ink)] flex items-center gap-1 hover:underline cursor-pointer"
                                    >
                                        <ArrowRight className="w-3 h-3" />
                                        <span>ویرایش شماره</span>
                                    </button>
                                </div>
                                <div className="relative">
                                    <ShieldCheck className="w-4 h-4 text-[var(--site-text-muted)] absolute right-3.5 top-1/2 -translate-y-1/2" aria-hidden />
                                    <input
                                        id="auth-otp-input"
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={6}
                                        required
                                        autoFocus={!isNewUser}
                                        value={otpCode}
                                        onChange={(e) => {
                                            setOtpCode(e.target.value);
                                            if (error) setError(null);
                                        }}
                                        dir="ltr"
                                        placeholder="------"
                                        className="w-full min-h-[44px] pr-10 pl-4 py-3 rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] text-[var(--site-text)] text-center font-black tracking-[0.4em] text-base focus:border-[var(--site-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--site-primary)] transition-all"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full min-h-[44px] py-3.5 rounded-xl bg-[var(--site-primary)] text-[var(--site-primary-contrast)] font-black text-sm transition-opacity hover:opacity-90 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--site-accent)]"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        <span>در حال بررسی...</span>
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle2 className="w-4 h-4" />
                                        <span>تایید و ورود به پورتال</span>
                                    </>
                                )}
                            </button>

                            <div className="text-center pt-1">
                                {countdown > 0 ? (
                                    <span className="text-xs text-[var(--site-text-muted)]">
                                        ارسال مجدد کد تا {Math.floor(countdown / 60)}:
                                        {String(countdown % 60).padStart(2, '0')} دیگر
                                    </span>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => handleSendOtp()}
                                        className="text-xs font-bold text-[var(--site-primary-ink)] hover:underline cursor-pointer"
                                    >
                                        ارسال مجدد کد تایید
                                    </button>
                                )}
                            </div>
                        </form>
                    )}
                </div>
            </motion.div>
        </motion.div>
    );
}
