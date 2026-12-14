import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, X } from 'lucide-react';
import { extractFirstName } from '@/lib/firstLoginWelcomeLogic';

interface FirstLoginWelcomeOverlayProps {
    userName?: string | null;
    userRoleLabel?: string | null;
    onStartDiscovery: () => void;
    onDismiss?: () => void;
}

const STUDIO_PORTRAIT_PHOTO = '/src/assets/images/welcome_studio_sanctuary_1794570210808.jpg';
const STUDIO_WIDE_PHOTO = '/src/assets/images/welcome_studio_wide_1794570211214.jpg';

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            duration: 0.45,
            ease: [0.22, 1, 0.36, 1] as const,
            when: 'beforeChildren' as const,
            staggerChildren: 0.09,
        },
    },
    exit: {
        opacity: 0,
        scale: 1.015,
        transition: {
            duration: 0.36,
            ease: [0.22, 1, 0.36, 1] as const,
        },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 14 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.5,
            ease: [0.22, 1, 0.36, 1] as const,
        },
    },
};

const CHAPTERS = [
    {
        num: '۰۱',
        title: 'شناخت دقیق استعدادها',
        detail: 'مرور نقاط قوت و تیپ شخصیتی',
    },
    {
        num: '۰۲',
        title: 'مسیر ۱۲ مرحله‌ای رشد',
        detail: 'اقدام‌های گام‌به‌گام و شفاف',
    },
    {
        num: '۰۳',
        title: 'همراهی کوچینگ زنده',
        detail: 'هماهنگی مستقیم جلسات و بازخورد',
    },
];

export default function FirstLoginWelcomeOverlay({
    userName,
    userRoleLabel,
    onStartDiscovery,
    onDismiss,
}: FirstLoginWelcomeOverlayProps) {
    const prefersReducedMotion = useReducedMotion();
    const firstName = extractFirstName(userName);
    const [photoFailed, setPhotoFailed] = useState(false);

    // Keyboard accessibility: Escape transitions cleanly into the dashboard
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                (onDismiss || onStartDiscovery)();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onDismiss, onStartDiscovery]);

    return (
        <motion.div
            id="first-login-welcome-overlay"
            data-testid="first-login-welcome-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="welcome-overlay-headline"
            dir="rtl"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 z-[9999] flex min-h-screen flex-col justify-between overflow-y-auto px-4 py-4 sm:px-8 sm:py-6 lg:px-12 lg:py-8"
            style={{
                backgroundColor: 'var(--site-bg)',
                color: 'var(--site-text)',
            }}
        >
            {/* Top Minimal Header Bar */}
            <motion.div
                variants={itemVariants}
                className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between border-b pb-3 sm:pb-4"
                style={{ borderColor: 'var(--site-border)' }}
            >
                <div className="flex items-center gap-3">
                    <img
                        src="/images/roshd-logo.png"
                        alt="نشان مرکز رشد دکتر بیدی"
                        referrerPolicy="no-referrer"
                        className="size-8 sm:size-9 rounded-lg object-cover shadow-sm"
                    />
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
                        <span style={{ color: 'var(--site-text)' }}>مرکز رشد و کارآفرینی دکتر بیدی</span>
                        <span aria-hidden="true" style={{ color: 'var(--site-text-muted)' }}>·</span>
                        <span style={{ color: 'var(--site-primary-ink)' }}>پورتال شخصی</span>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onDismiss || onStartDiscovery}
                    aria-label="بستن و ورود مستقیم به داشبورد"
                    className="inline-flex size-9 items-center justify-center rounded-xl border border-[var(--site-border)] bg-[var(--site-surface)] text-[var(--site-text)] transition hover:border-[var(--site-border-strong)] cursor-pointer"
                >
                    <X className="size-4" />
                </button>
            </motion.div>

            {/* Main Asymmetric Architectural Stage */}
            <div className="relative z-10 mx-auto my-auto grid w-full max-w-6xl grid-cols-1 items-center gap-6 py-4 sm:py-6 lg:grid-cols-12 lg:gap-12">
                {/* Mobile Compact Editorial Photograph (16:9 crop) */}
                <motion.div
                    variants={itemVariants}
                    className="relative overflow-hidden rounded-2xl border lg:hidden"
                    style={{ borderColor: 'var(--site-border)' }}
                >
                    {!photoFailed ? (
                        <div className="relative h-36 w-full">
                            <img
                                src={STUDIO_WIDE_PHOTO}
                                alt="فضای معماری و گیاه‌شناسی مرکز رشد"
                                referrerPolicy="no-referrer"
                                onError={() => setPhotoFailed(true)}
                                className="size-full object-cover object-center"
                            />
                            <div
                                aria-hidden="true"
                                className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent"
                            />
                            <div className="absolute inset-x-4 bottom-3 text-right text-[11px] font-bold text-white/95">
                                فضای اختصاصی کشف استعداد و برنامه‌ریزی فردی
                            </div>
                        </div>
                    ) : (
                        <div
                            className="flex h-28 items-end p-4 text-xs font-bold"
                            style={{
                                background:
                                    'linear-gradient(135deg, var(--site-surface) 0%, var(--site-card) 100%)',
                                color: 'var(--site-text-muted)',
                            }}
                        >
                            فضای اختصاصی کشف استعداد و برنامه‌ریزی فردی
                        </div>
                    )}
                </motion.div>

                {/* Primary Right Column (RTL Reading Start): Authentic Typography, Editorial Index & CTA */}
                <div className="flex flex-col items-start text-right lg:col-span-7">
                    <motion.div
                        variants={itemVariants}
                        className="mb-2 sm:mb-3 flex flex-wrap items-center gap-2 text-xs sm:text-sm font-bold"
                        style={{ color: 'var(--site-primary-ink)' }}
                    >
                        <span>نخستین ورود شما به داشبورد</span>
                        <span aria-hidden="true">·</span>
                        <span style={{ color: 'var(--site-text-muted)' }}>آماده‌سازی مسیر شخصی</span>
                    </motion.div>

                    <motion.h1
                        id="welcome-overlay-headline"
                        variants={itemVariants}
                        className="text-3xl font-black leading-tight tracking-tight sm:text-5xl"
                        style={{ color: 'var(--site-text)', textWrap: 'balance' }}
                    >
                        خوش آمدید، {firstName} عزیز
                    </motion.h1>

                    <motion.p
                        variants={itemVariants}
                        className="mt-3 sm:mt-4 max-w-xl text-sm font-medium leading-relaxed sm:text-base"
                        style={{ color: 'var(--site-text-muted)' }}
                    >
                        {userRoleLabel
                            ? `پروفایل ${userRoleLabel} شما آماده شد. در این فضا می‌توانید نتایج ارزیابی، برنامه ۱۲ مرحله‌ای و جلسات کوچینگ خود را با آرامش و تمرکز دنبال کنید.`
                            : 'حساب شخصی شما با موفقیت آماده شد. در این فضا می‌توانید نتایج استعدادیابی، برنامه ۱۲ مرحله‌ای و جلسات کوچینگ خود را با آرامش و تمرکز دنبال کنید.'}
                    </motion.p>

                    {/* Clean Unboxed Editorial Numbered Guide (Zero Synthetic Icon Boxes) */}
                    <motion.div
                        variants={itemVariants}
                        className="mt-5 sm:mt-8 grid w-full grid-cols-1 gap-3.5 border-y py-4 sm:grid-cols-3 sm:gap-6 sm:py-5"
                        style={{ borderColor: 'var(--site-border)' }}
                    >
                        {CHAPTERS.map((chapter) => (
                            <div key={chapter.num} className="flex items-baseline gap-2.5 sm:block">
                                <span
                                    className="font-mono tabular-nums text-xs font-black sm:block sm:mb-1.5"
                                    style={{ color: 'var(--site-accent-ink)' }}
                                >
                                    {chapter.num}
                                </span>
                                <div>
                                    <div className="text-xs sm:text-sm font-black" style={{ color: 'var(--site-text)' }}>
                                        {chapter.title}
                                    </div>
                                    <div className="mt-0.5 text-[11px] sm:text-xs" style={{ color: 'var(--site-text-muted)' }}>
                                        {chapter.detail}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </motion.div>

                    {/* Primary 'Start Discovery' Call-To-Action */}
                    <motion.div
                        variants={itemVariants}
                        className="mt-5 sm:mt-8 flex w-full flex-col sm:flex-row sm:items-center gap-3 sm:gap-5"
                    >
                        <motion.button
                            id="start-discovery-btn"
                            data-testid="start-discovery-btn"
                            type="button"
                            onClick={onStartDiscovery}
                            aria-label="شروع استعدادیابی و ورود به داشبورد (Start Discovery)"
                            whileHover={prefersReducedMotion ? undefined : { scale: 1.015 }}
                            whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                            className="group inline-flex w-full sm:w-auto items-center justify-center gap-3 rounded-2xl px-7 py-3.5 sm:px-8 sm:py-4 text-sm font-black shadow-xl transition whitespace-nowrap shrink-0 cursor-pointer sm:text-base"
                            style={{
                                backgroundColor: 'var(--site-primary)',
                                color: 'var(--site-primary-contrast)',
                                boxShadow: '0 14px 36px -8px rgb(var(--site-primary-rgb) / 0.35)',
                            }}
                        >
                            <span>شروع استعدادیابی · ورود به داشبورد</span>
                            <ArrowLeft className="size-5 transition-transform duration-200 group-hover:-translate-x-1" />
                        </motion.button>

                        <button
                            type="button"
                            onClick={onDismiss || onStartDiscovery}
                            className="text-xs font-bold underline-offset-4 hover:underline cursor-pointer whitespace-nowrap self-center sm:self-auto"
                            style={{ color: 'var(--site-text-muted)' }}
                        >
                            رد شدن و مشاهده مستقیم پنل
                        </button>
                    </motion.div>
                </div>

                {/* Desktop Architectural Visual Frame (Left Column in RTL) */}
                <motion.div
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                    className="hidden lg:block lg:col-span-5"
                >
                    <div
                        className="relative aspect-[3/4] w-full overflow-hidden rounded-3xl border shadow-2xl"
                        style={{
                            borderColor: 'var(--site-border)',
                            backgroundColor: 'var(--site-surface)',
                        }}
                    >
                        {!photoFailed ? (
                            <>
                                <img
                                    src={STUDIO_PORTRAIT_PHOTO}
                                    alt="استودیوی آرام کوچینگ و برنامه‌ریزی آینده در مرکز رشد دکتر بیدی"
                                    referrerPolicy="no-referrer"
                                    onError={() => setPhotoFailed(true)}
                                    className="size-full object-cover object-center"
                                />
                                <div
                                    aria-hidden="true"
                                    className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
                                />
                                <div className="absolute inset-x-6 bottom-6 text-right">
                                    <div className="text-xs font-bold text-white/80">
                                        شروع با تمرکز و شفافیت
                                    </div>
                                    <div className="mt-1 text-base font-black text-white leading-snug">
                                        جایی برای کشف توانمندی‌های واقعی و طراحی مسیر رشد شما
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div
                                className="flex size-full flex-col justify-end p-8"
                                style={{
                                    background:
                                        'linear-gradient(155deg, var(--site-surface) 0%, var(--site-card) 100%)',
                                }}
                            >
                                <img
                                    src="/images/roshd-logo.png"
                                    alt="نشان مرکز رشد دکتر بیدی"
                                    referrerPolicy="no-referrer"
                                    className="mb-4 size-14 rounded-2xl object-cover shadow-lg"
                                />
                                <div className="text-base font-black" style={{ color: 'var(--site-text)' }}>
                                    مرکز رشد و کارآفرینی دکتر بیدی
                                </div>
                                <div className="mt-1 text-xs" style={{ color: 'var(--site-text-muted)' }}>
                                    مسیر اختصاصی استعدادیابی و برنامه‌ریزی فردی
                                </div>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>

            {/* Quiet Bottom Tip */}
            <motion.div
                variants={itemVariants}
                className="relative z-10 mx-auto w-full max-w-6xl pt-2 text-center sm:text-right text-xs"
                style={{ color: 'var(--site-text-muted)' }}
            >
                برای ورود سریع می‌توانید کلید Esc را فشار دهید.
            </motion.div>
        </motion.div>
    );
}
