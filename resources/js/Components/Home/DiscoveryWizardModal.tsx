import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CheckCircle2,
    ArrowLeft,
    ArrowRight,
    Database,
    Clock,
    X,
    Film,
    Play,
    Pause,
    Volume2,
    VolumeX,
    Maximize2,
    Minimize2,
    Lock,
    Users,
    UserCheck,
} from 'lucide-react';
import {
    AcademyBookIcon,
    BroadcastWaveIcon,
    EntrepreneurGrowthIcon,
    StudioFrameIcon,
    TalentCompassIcon,
} from '@/Components/ui/StudioIcons';
import {
    CINEMA_STORY_ACTS,
    DISCOVERY_AGE_OPTIONS,
    DISCOVERY_ROLE_OPTIONS,
    DISCOVERY_STYLE_OPTIONS,
    SMART_PATH_GOALS,
    advanceCinemaStoryAct,
    getCinemaActForWizardStep,
    type CinemaActNumber,
    type DiscoveryAgeGroup,
    type DiscoveryLearningStyle,
    type DiscoveryProfile,
    type DiscoveryRole,
    type SmartGoalId,
} from '@/lib/landingPageLogic';
import type { WizardOtpStage, WizardStepNumber } from '@/hooks/useDiscoveryWizard';
import DiscoveryOtpVerification from '@/Components/Home/DiscoveryOtpVerification';
import { toFa } from '@/lib/format';

export type { WizardStepNumber };

interface DiscoveryWizardModalProps {
    isOpen: boolean;
    step: WizardStepNumber;
    otpStage: WizardOtpStage;
    pendingName: string;
    pendingPhone: string;
    otpCountdown: number;
    devOtpHint?: string | null;
    profile: DiscoveryProfile;
    isSyncing?: boolean;
    syncError?: string | null;
    onSetStep: (step: WizardStepNumber) => void;
    onSelectRole: (role: DiscoveryRole) => void;
    onSelectAgeGroup: (ageGroup: DiscoveryAgeGroup) => void;
    onSelectGoal: (goalId: SmartGoalId) => void;
    onSelectLearningStyle: (style: DiscoveryLearningStyle) => void;
    onRequestOtp: (fullName: string, phone: string) => Promise<boolean>;
    onVerifyOtp: (otpCode: string) => Promise<boolean>;
    onResetOtpStage: () => void;
    onSaveTemporarilyAndClose: () => void;
    onClearError?: () => void;
}

export default function DiscoveryWizardModal({
    isOpen,
    step,
    otpStage,
    pendingName,
    pendingPhone,
    otpCountdown,
    devOtpHint,
    profile,
    isSyncing = false,
    syncError = null,
    onSetStep,
    onSelectRole,
    onSelectAgeGroup,
    onSelectGoal,
    onSelectLearningStyle,
    onRequestOtp,
    onVerifyOtp,
    onResetOtpStage,
    onSaveTemporarilyAndClose,
    onClearError,
}: DiscoveryWizardModalProps) {
    const [activeAct, setActiveAct] = useState<CinemaActNumber>(1);
    const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(true);
    const [isFullscreenMovie, setIsFullscreenMovie] = useState<boolean>(false);
    const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
    const [sceneFlash, setSceneFlash] = useState<boolean>(false);
    const audioCtxRef = useRef<AudioContext | null>(null);

    // Sync cinema act when wizard step changes
    useEffect(() => {
        const mappedAct = getCinemaActForWizardStep(step).id;
        setActiveAct(mappedAct);
        setSceneFlash(true);
        const t = window.setTimeout(() => setSceneFlash(false), 300);
        return () => window.clearTimeout(t);
    }, [step]);

    // Optional Web Audio API synthesized ambient cinema chord on act transitions
    const playCinemaChord = useCallback(
        (actNum: number) => {
            if (!soundEnabled || typeof window === 'undefined') return;
            try {
                const AudioCtx =
                    window.AudioContext ||
                    (window as unknown as { webkitAudioContext: typeof AudioContext })
                        .webkitAudioContext;
                if (!AudioCtx) return;
                if (!audioCtxRef.current) {
                    audioCtxRef.current = new AudioCtx();
                }
                const ctx = audioCtxRef.current;
                if (ctx.state === 'suspended') {
                    ctx.resume();
                }
                const now = ctx.currentTime;
                const chordMap: Record<number, number[]> = {
                    1: [220, 277.18, 329.63],
                    2: [246.94, 311.13, 369.99],
                    3: [261.63, 329.63, 392.0],
                };
                const freqs = chordMap[actNum] || chordMap[1];
                freqs.forEach((freq) => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, now);
                    gain.gain.setValueAtTime(0.001, now);
                    gain.gain.exponentialRampToValueAtTime(0.035, now + 0.18);
                    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(now);
                    osc.stop(now + 1.45);
                });
            } catch {
                // Ignore Web Audio restriction errors
            }
        },
        [soundEnabled]
    );

    // Auto-advance the 3-act cinema story reel every 6.5 seconds while auto-playing
    useEffect(() => {
        if (!isOpen || !isAutoPlaying) return;
        const interval = window.setInterval(() => {
            setActiveAct((prev) => {
                const next = prev < 3 ? ((prev + 1) as CinemaActNumber) : 1;
                playCinemaChord(next);
                return next;
            });
        }, 6500);
        return () => window.clearInterval(interval);
    }, [isOpen, isAutoPlaying, playCinemaChord]);

    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onSaveTemporarilyAndClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isOpen, onSaveTemporarilyAndClose]);

    if (!isOpen) return null;

    const currentActData =
        CINEMA_STORY_ACTS.find((a) => a.id === activeAct) || CINEMA_STORY_ACTS[0];

    const handleSelectActManually = (actId: CinemaActNumber) => {
        setIsAutoPlaying(false);
        setActiveAct(actId);
        setSceneFlash(true);
        window.setTimeout(() => setSceneFlash(false), 300);
        playCinemaChord(actId);
    };

    const handleNextCinemaAct = () => {
        setIsAutoPlaying(false);
        const result = advanceCinemaStoryAct(activeAct);
        if (result.shouldEnterQuestions) {
            setIsFullscreenMovie(false);
            onSetStep(5);
        } else {
            setActiveAct(result.nextAct);
            playCinemaChord(result.nextAct);
        }
    };

    const handleRevealLoginDirectly = () => {
        setIsAutoPlaying(false);
        setIsFullscreenMovie(false);
        onSetStep(5);
    };

    const handleToggleSound = () => {
        const nextState = !soundEnabled;
        setSoundEnabled(nextState);
        if (nextState) {
            setTimeout(() => playCinemaChord(activeAct), 50);
        }
    };

    const stepTitles: Record<WizardStepNumber, { badge: string; question: string; hint: string }> =
        {
            1: {
                badge: 'سکانس ۱ از ۵ · انتخاب نقش شما در داستان',
                question: 'شما به عنوان چه کسی وارد سالن رشد شده‌اید؟',
                hint: 'پاسخ شما به صورت موقت ذخیره شده و سناریوی پیشنهادی را تنظیم می‌کند.',
            },
            2: {
                badge: 'سکانس ۲ از ۵ · مقطع سنی و تحصیلی',
                question:
                    profile.role === 'parent'
                        ? 'فرزند شما در کدام بازه سنی و مقطع تحصیلی قرار دارد؟'
                        : 'الان در کدام بازه سنی و مقطع تحصیلی هستی؟',
                hint: 'هر مقطع سنی ابزار استعدادیابی و مهارت‌آموزی مخصوص به خودش را دارد.',
            },
            3: {
                badge: 'سکانس ۳ از ۵ · موضوع اصلی فیلم مسیر شما',
                question:
                    profile.role === 'parent'
                        ? 'مهم‌ترین اولویت شما برای رشد و آینده فرزندتان چیست؟'
                        : 'امروز بیشتر دنبال کدوم مسیر و مهارت هستی؟',
                hint: 'بر اساس این انتخاب، مرتبط‌ترین وبینار، کتاب و دوره برایتان کارگردانی می‌شود.',
            },
            4: {
                badge: 'سکانس ۴ از ۵ · سبک شروع مسیر رشد',
                question: 'دوست دارید پلان اول مسیر رشد را چطور شروع کنید؟',
                hint: 'با انتخاب این گزینه، اولویت چیدمان ۳ گام نقشه راه شما مشخص می‌شود.',
            },
            5: {
                badge: 'سکانس پایانی · اکران فرم ورود و تایید کد یک‌بارمصرف (OTP)',
                question:
                    otpStage === 'verify'
                        ? 'کد تایید ۵ رقمی پیامک‌شده را وارد کنید'
                        : 'ورود به حساب کاربری و دریافت نقشه راه ۳ گامی شما',
                hint:
                    otpStage === 'verify'
                        ? 'با وارد کردن کد ۵ رقمی، پاسخ‌های موقت ویزارد به حساب کاربری شما در دیتابیس متصل می‌شود.'
                        : 'پرده سالن کنار رفت؛ با وارد کردن شماره موبایل، کد ۵ رقمی (OTP) ارسال شده و وارد استودیو می‌شوید.',
            },
        };

    const currentMeta = stepTitles[step];

    return (
        <motion.div
            id="discovery-wizard-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 z-[98] bg-[var(--site-bg)] text-[var(--site-text)] overflow-y-auto overflow-x-hidden flex flex-col justify-between select-none"
            dir="rtl"
            role="dialog"
            aria-modal="true"
            aria-label="معرفی استودیو و ویزارد هوشمند مرکز رشد دکتر بیدی"
        >
            {/* SUBTLE EDITORIAL STUDIO BACKDROP */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
                <div className="absolute inset-0 bg-[var(--site-bg)] opacity-95" />
            </div>

            {/* TOP EDITORIAL HEADER BAR */}
            <motion.header
                id="cinema-letterbox-top"
                initial={{ y: -24, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-20 w-full bg-[var(--site-surface)] border-b border-[var(--site-border)] px-4 sm:px-8 py-3"
            >
                <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
                    {/* Zone 1: Brand & Showcase Status */}
                    <div className="flex items-center gap-3 shrink-0">
                        <div className="w-9 h-9 rounded-xl bg-[var(--site-card)] border border-[var(--site-border)] text-[var(--site-primary-ink)] flex items-center justify-center shrink-0">
                            <StudioFrameIcon className="w-4 h-4" />
                        </div>
                        <div className="whitespace-nowrap">
                            <div className="flex items-center gap-2 text-[11px] font-bold text-[var(--site-primary-ink)]">
                                <span>ارائه معرفی مرکز رشد دکتر بیدی</span>
                                <span aria-hidden="true">·</span>
                                <span className="text-[var(--site-accent-ink)]">
                                    {profile.syncedToDb
                                        ? 'حساب تاییدشده با OTP'
                                        : 'ذخیره موقت خودکار'}
                                </span>
                            </div>
                            <h1 className="text-xs sm:text-sm font-black text-[var(--site-text)]">
                                معرفی مجموعه در ۳ پرده و ورود به استودیو
                            </h1>
                        </div>
                    </div>

                    {/* Zone 2: 3-Act Direct Scene Selector Tabs */}
                    <div
                        className="hidden xl:flex items-center gap-1 p-1 rounded-xl bg-[var(--site-card)] border border-[var(--site-border)] shrink-0"
                        role="tablist"
                        aria-label="پرده‌های معرفی مجموعه"
                    >
                        {CINEMA_STORY_ACTS.map((actItem) => {
                            const isSelected = actItem.id === activeAct;
                            const shortLabels: Record<CinemaActNumber, string> = {
                                1: 'پرده اول: کشف استعداد',
                                2: 'پرده دوم: فن بیان و کوچینگ',
                                3: 'پرده سوم: کارآفرینی و آینده',
                            };
                            return (
                                <button
                                    key={actItem.id}
                                    id={`cinema-act-tab-${actItem.id}`}
                                    type="button"
                                    role="tab"
                                    aria-selected={isSelected}
                                    onClick={() => handleSelectActManually(actItem.id)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                                        isSelected
                                            ? 'bg-[var(--site-primary)] text-[var(--site-primary-contrast)] font-black'
                                            : 'text-[var(--site-text-muted)] hover:text-[var(--site-text)] hover:bg-[var(--site-surface)]'
                                    }`}
                                >
                                    {shortLabels[actItem.id]}
                                </button>
                            );
                        })}
                    </div>

                    {/* Zone 3: Quick Login Reveal, Sound, Screen Mode & Enter Controls */}
                    <div className="flex items-center gap-2 shrink-0">
                        <button
                            id="cinema-quick-login-btn"
                            type="button"
                            onClick={handleRevealLoginDirectly}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-black transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                                step === 5
                                    ? 'bg-[var(--site-accent)] text-[#18201D] border-[var(--site-accent)]'
                                    : 'bg-[var(--site-card)] hover:bg-[var(--site-surface)] border-[var(--site-border)] text-[var(--site-accent-ink)]'
                            }`}
                        >
                            <Lock className="w-3.5 h-3.5" />
                            <span>فرم ورود / ثبت‌نام</span>
                        </button>

                        <button
                            id="cinema-sound-toggle"
                            type="button"
                            onClick={handleToggleSound}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                                soundEnabled
                                    ? 'bg-[var(--site-card)] border-[var(--site-accent)] text-[var(--site-accent-ink)]'
                                    : 'bg-[var(--site-card)] border-[var(--site-border)] text-[var(--site-text-muted)] hover:text-[var(--site-text)]'
                            }`}
                        >
                            {soundEnabled ? (
                                <Volume2 className="w-3.5 h-3.5 text-[var(--site-accent-ink)]" />
                            ) : (
                                <VolumeX className="w-3.5 h-3.5" />
                            )}
                            <span className="hidden sm:inline">
                                {soundEnabled ? 'صدای پس‌زمینه فعال' : 'صدای پس‌زمینه'}
                            </span>
                        </button>

                        <button
                            id="cinema-fullscreen-mode-toggle"
                            type="button"
                            onClick={() => setIsFullscreenMovie((prev) => !prev)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--site-card)] hover:bg-[var(--site-surface)] border border-[var(--site-border)] text-xs font-bold text-[var(--site-text)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                            {isFullscreenMovie ? (
                                <>
                                    <Minimize2 className="w-3.5 h-3.5 text-[var(--site-primary-ink)]" />
                                    <span>نمایش سوالات</span>
                                </>
                            ) : (
                                <>
                                    <Maximize2 className="w-3.5 h-3.5 text-[var(--site-primary-ink)]" />
                                    <span className="hidden sm:inline">نمایش تمام‌صفحه</span>
                                </>
                            )}
                        </button>

                        <button
                            id="cinema-skip-to-main-btn"
                            type="button"
                            onClick={onSaveTemporarilyAndClose}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[var(--site-primary)] text-[var(--site-primary-contrast)] text-xs font-black transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0"
                        >
                            <span>ورود به سایت</span>
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </div>
            </motion.header>

            {/* CENTER WIDESCREEN PRESENTATION STAGE */}
            <main className="relative z-10 flex-1 flex items-center py-4 sm:py-6 px-4 sm:px-8">
                <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-12 gap-6 items-stretch">
                    {/* WIDESCREEN 3-ACT SHOWCASE SCREEN */}
                    <motion.div
                        id="cinema-movie-screen"
                        initial={{ opacity: 0, scale: 0.98, y: 12 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                        className={`${
                            isFullscreenMovie ? 'lg:col-span-12' : 'lg:col-span-7'
                        } relative rounded-3xl overflow-hidden border border-[var(--site-border)] bg-[#0E1512] shadow-[var(--site-shadow-card)] flex flex-col justify-between min-h-[26rem] sm:min-h-[34rem] transition-all duration-500`}
                    >
                        {/* Cross-Fading 16:9 Presentation Frames */}
                        <div className="absolute inset-0 overflow-hidden">
                            {CINEMA_STORY_ACTS.map((actItem) => {
                                const isCurrent = actItem.id === activeAct;
                                return (
                                    <img
                                        key={actItem.id}
                                        src={actItem.imageUrl}
                                        alt={actItem.title}
                                        referrerPolicy="no-referrer"
                                        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ease-out ${
                                            isCurrent
                                                ? 'opacity-90'
                                                : 'opacity-0 pointer-events-none'
                                        }`}
                                    />
                                );
                            })}
                            <div
                                className={`absolute inset-0 bg-white pointer-events-none transition-opacity duration-300 ${
                                    sceneFlash ? 'opacity-10' : 'opacity-0'
                                }`}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F0D] via-[#0A0F0D]/70 to-[#0A0F0D]/30" />
                            <div className="absolute inset-0 bg-gradient-to-r from-[#0A0F0D]/65 via-transparent to-[#0A0F0D]/40" />
                        </div>

                        {/* Top Film Frame Overlay */}
                        <div className="relative z-10 p-5 sm:p-7 flex flex-col gap-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/55 border border-white/15 text-xs font-black text-[#84B596]">
                                    <Film className="w-3.5 h-3.5 text-[#C7A35A]" />
                                    <span>{currentActData.actLabel}</span>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        id="cinema-autoplay-toggle"
                                        type="button"
                                        onClick={() => setIsAutoPlaying((prev) => !prev)}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/55 hover:bg-black/75 border border-white/15 text-[11px] font-bold text-white transition-colors cursor-pointer whitespace-nowrap"
                                    >
                                        {isAutoPlaying ? (
                                            <>
                                                <Pause className="w-3 h-3 text-[#84B596]" />
                                                <span>توقف پخش خودکار</span>
                                            </>
                                        ) : (
                                            <>
                                                <Play className="w-3 h-3 text-[#84B596]" />
                                                <span>پخش خودکار پرده‌ها</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* 3-Act Progress Indicator */}
                            <div className="grid grid-cols-3 gap-2">
                                {CINEMA_STORY_ACTS.map((actItem) => {
                                    const active = actItem.id === activeAct;
                                    const passed = actItem.id < activeAct;
                                    return (
                                        <button
                                            key={actItem.id}
                                            type="button"
                                            onClick={() => handleSelectActManually(actItem.id)}
                                            aria-label={actItem.actLabel}
                                            className="group text-right focus:outline-none cursor-pointer"
                                        >
                                            <div className="h-1 rounded-full overflow-hidden bg-white/20">
                                                <div
                                                    className={`h-full transition-all duration-500 ${
                                                        active
                                                            ? 'w-full bg-[#84B596]'
                                                            : passed
                                                              ? 'w-full bg-[#84B596]/55'
                                                              : 'w-0'
                                                    }`}
                                                />
                                            </div>
                                            <span
                                                className={`mt-1 block text-[11px] font-bold truncate ${
                                                    active
                                                        ? 'text-[#F3F1EC]'
                                                        : 'text-white/60 group-hover:text-white/90'
                                                }`}
                                            >
                                                {actItem.actLabel}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Bottom Story Narration & Capabilities */}
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentActData.id}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.3 }}
                                className="relative z-10 p-5 sm:p-7 pt-12 space-y-4 cinema-media-caption"
                            >
                                <div className="space-y-2 max-w-2xl">
                                    <div className="text-xs font-bold text-[#C7A35A]">
                                        {currentActData.subtitle}
                                    </div>
                                    <h2 className="text-xl sm:text-3xl font-black text-white leading-snug">
                                        {currentActData.title}
                                    </h2>
                                    <p className="text-xs sm:text-sm text-[#F3F1EC]/85 leading-relaxed">
                                        {currentActData.narration}
                                    </p>
                                </div>

                                {/* 3 Capability Highlights of the Active Act */}
                                <div className="grid sm:grid-cols-3 gap-2.5 pt-1">
                                    {currentActData.highlights.map((itemText, i) => (
                                        <div
                                            key={i}
                                            className="p-3 rounded-2xl bg-black/55 border border-white/12 flex items-start gap-2"
                                        >
                                            <TalentCompassIcon className="w-3.5 h-3.5 text-[#84B596] shrink-0 mt-0.5" />
                                            <span className="text-[11px] font-bold text-[#F3F1EC] leading-relaxed">
                                                {itemText}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                {/* Bottom Screen Bar */}
                                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-white/15">
                                    <div className="flex items-center gap-3">
                                        <span className="text-xl sm:text-2xl font-black text-[#84B596] tabular-nums">
                                            {currentActData.metricNumber}
                                        </span>
                                        <span className="text-xs font-bold text-[#F3F1EC]/80">
                                            {currentActData.metricLabel}
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        <button
                                            id="cinema-next-act-btn"
                                            type="button"
                                            onClick={handleNextCinemaAct}
                                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-black text-white transition-all cursor-pointer whitespace-nowrap"
                                        >
                                            <span>
                                                {activeAct < 3
                                                    ? `پرده بعدی (${toFa(activeAct + 1)} از ۳)`
                                                    : 'نمایش فرم ورود به حساب'}
                                            </span>
                                            <ArrowLeft className="w-3.5 h-3.5" />
                                        </button>

                                        {isFullscreenMovie && (
                                            <button
                                                id="cinema-start-questions-btn"
                                                type="button"
                                                onClick={() => setIsFullscreenMovie(false)}
                                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#84B596] text-[#121916] text-xs font-black transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap"
                                            >
                                                <span>پاسخ به ۴ سوال و ورود به صفحه اصلی</span>
                                                <ArrowLeft className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    </motion.div>

                    {/* INTERACTIVE QUESTION & ACCOUNT CONSOLE (STEPS 1 TO 5) */}
                    {!isFullscreenMovie && (
                        <motion.div
                            id="cinema-questions-stage"
                            initial={{ opacity: 0, x: -16, scale: 0.98 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                            className="lg:col-span-5 bg-[var(--site-surface)] text-[var(--site-text)] rounded-3xl shadow-[var(--site-shadow-card)] border border-[var(--site-border)] overflow-hidden flex flex-col justify-between"
                        >
                            {/* Top Console Header */}
                            <div className="bg-[var(--site-card)] px-6 py-5 border-b border-[var(--site-border)]">
                                <div className="flex items-center justify-between gap-3 mb-3.5">
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-10 h-10 rounded-2xl bg-[var(--site-surface)] border border-[var(--site-border)] text-[var(--site-primary-ink)] flex items-center justify-center shrink-0">
                                            <TalentCompassIcon className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[var(--site-primary-ink)]">
                                                <span>طراحی نقشه راه شخصی شما</span>
                                                <span aria-hidden="true">·</span>
                                                <span className="text-[var(--site-text-muted)] inline-flex items-center gap-1">
                                                    {profile.syncedToDb ? (
                                                        <>
                                                            <Database className="w-3 h-3 text-[var(--site-primary-ink)]" />
                                                            <span>تاییدشده در دیتابیس</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Clock className="w-3 h-3 text-[var(--site-primary-ink)]" />
                                                            <span>ذخیره موقت فعال</span>
                                                        </>
                                                    )}
                                                </span>
                                            </div>
                                            <h2 className="text-sm sm:text-base font-black text-[var(--site-text)] mt-0.5">
                                                پاسخ به ۴ سوال کوتاه و ورود به استودیو
                                            </h2>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={onSaveTemporarilyAndClose}
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[var(--site-surface)] border border-[var(--site-border)] hover:opacity-90 text-xs font-bold text-[var(--site-text-muted)] transition-opacity cursor-pointer shrink-0"
                                    >
                                        <span>رد کردن</span>
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                </div>

                                {/* 5-Step Architectural Timeline Bar */}
                                <div
                                    className="grid grid-cols-5 gap-1.5"
                                    aria-label={`گام ${toFa(step)} از ۵`}
                                >
                                    {[
                                        { id: 1, label: '۰۱ نقش' },
                                        { id: 2, label: '۰۲ سن' },
                                        { id: 3, label: '۰۳ هدف' },
                                        { id: 4, label: '۰۴ سبک' },
                                        { id: 5, label: '۰۵ ثبت' },
                                    ].map((item) => {
                                        const isCurrent = item.id === step;
                                        const isPassed = item.id < step;
                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                onClick={() => onSetStep(item.id as WizardStepNumber)}
                                                aria-label={`گام ${toFa(item.id)}`}
                                                className={`h-8 rounded-xl px-1.5 text-[10px] font-black transition-all cursor-pointer flex items-center justify-center ${
                                                    isCurrent
                                                        ? 'bg-[var(--site-primary)] text-[var(--site-primary-contrast)]'
                                                        : isPassed
                                                          ? 'bg-[var(--site-surface)] text-[var(--site-primary-ink)] border border-[var(--site-primary)]'
                                                          : 'bg-[var(--site-surface)] text-[var(--site-text-muted)] hover:text-[var(--site-text)] border border-[var(--site-border)]'
                                                }`}
                                            >
                                                <span className="truncate">{item.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Question & Login Body */}
                            <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={`wizard-step-${step}`}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.25 }}
                                    >
                                        <div className="mb-4">
                                            <span className="inline-block text-xs font-black text-[var(--site-primary-ink)] mb-1">
                                                {currentMeta.badge}
                                            </span>
                                            <h3 className="text-base sm:text-lg font-black text-[var(--site-text)] leading-snug mb-1">
                                                {currentMeta.question}
                                            </h3>
                                            <p className="text-xs text-[var(--site-text-muted)]">
                                                {currentMeta.hint}
                                            </p>
                                        </div>

                                        {/* STEP 1: ROLE */}
                                        {step === 1 && (
                                            <div className="grid sm:grid-cols-2 gap-3">
                                                {DISCOVERY_ROLE_OPTIONS.map((opt) => {
                                                    const selected = profile.role === opt.id;
                                                    const IconComp =
                                                        opt.id === 'teen' ? UserCheck : Users;
                                                    return (
                                                        <button
                                                            key={opt.id}
                                                            type="button"
                                                            onClick={() => onSelectRole(opt.id)}
                                                            className={`p-4 rounded-2xl border text-right transition-all flex flex-col justify-between gap-3.5 cursor-pointer ${
                                                                selected
                                                                    ? 'bg-[var(--site-card)] border-[var(--site-primary)] shadow-sm'
                                                                    : 'bg-[var(--site-card)] border-[var(--site-border)] hover:border-[var(--site-border-strong)]'
                                                            }`}
                                                        >
                                                            <div className="flex items-center justify-between">
                                                                <div className="w-10 h-10 rounded-xl bg-[var(--site-surface)] border border-[var(--site-border)] text-[var(--site-primary-ink)] flex items-center justify-center">
                                                                    <IconComp className="w-5 h-5" />
                                                                </div>
                                                                <CheckCircle2
                                                                    className={`w-5 h-5 ${
                                                                        selected
                                                                            ? 'text-[var(--site-primary-ink)]'
                                                                            : 'text-[var(--site-text-muted)] opacity-35'
                                                                    }`}
                                                                />
                                                            </div>
                                                            <div>
                                                                <div className="text-sm font-black text-[var(--site-text)] mb-1">
                                                                    {opt.title}
                                                                </div>
                                                                <div className="text-xs text-[var(--site-text-muted)] leading-relaxed">
                                                                    {opt.subtitle}
                                                                </div>
                                                            </div>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        {/* STEP 2: AGE / GRADE */}
                                        {step === 2 && (
                                            <div className="space-y-2.5">
                                                {DISCOVERY_AGE_OPTIONS.map((opt) => {
                                                    const selected = profile.ageGroup === opt.id;
                                                    return (
                                                        <button
                                                            key={opt.id}
                                                            type="button"
                                                            onClick={() => onSelectAgeGroup(opt.id)}
                                                            className={`w-full p-3.5 rounded-2xl border text-right transition-all flex items-center justify-between gap-3 cursor-pointer ${
                                                                selected
                                                                    ? 'bg-[var(--site-card)] border-[var(--site-primary)] shadow-sm'
                                                                    : 'bg-[var(--site-card)] border-[var(--site-border)] hover:border-[var(--site-border-strong)]'
                                                            }`}
                                                        >
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-9 h-9 rounded-xl bg-[var(--site-surface)] border border-[var(--site-border)] text-[var(--site-primary-ink)] flex items-center justify-center font-black text-xs shrink-0 tabular-nums">
                                                                    {opt.shortBadge.split(' ')[0]}
                                                                </div>
                                                                <div>
                                                                    <div className="text-sm font-black text-[var(--site-text)]">
                                                                        {opt.title}
                                                                    </div>
                                                                    <div className="text-[11px] text-[var(--site-text-muted)] mt-0.5">
                                                                        {opt.subtitle}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <CheckCircle2
                                                                className={`w-5 h-5 shrink-0 ${
                                                                    selected
                                                                        ? 'text-[var(--site-primary-ink)]'
                                                                        : 'text-[var(--site-text-muted)] opacity-35'
                                                                }`}
                                                            />
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        {/* STEP 3: GOAL / INTEREST */}
                                        {step === 3 && (
                                            <div className="grid sm:grid-cols-2 gap-2.5">
                                                {SMART_PATH_GOALS.map((goal) => {
                                                    const selected = profile.goalId === goal.id;
                                                    return (
                                                        <button
                                                            key={goal.id}
                                                            type="button"
                                                            onClick={() => onSelectGoal(goal.id)}
                                                            className={`p-3.5 rounded-2xl border text-right transition-all flex flex-col justify-between gap-2 cursor-pointer ${
                                                                selected
                                                                    ? 'bg-[var(--site-card)] border-[var(--site-primary)] shadow-sm'
                                                                    : 'bg-[var(--site-card)] border-[var(--site-border)] hover:border-[var(--site-border-strong)]'
                                                            }`}
                                                        >
                                                            <div className="flex items-center justify-between gap-2">
                                                                <span className="text-xs sm:text-sm font-black text-[var(--site-text)]">
                                                                    {goal.shortTitle}
                                                                </span>
                                                                <CheckCircle2
                                                                    className={`w-4 h-4 shrink-0 ${
                                                                        selected
                                                                            ? 'text-[var(--site-primary-ink)]'
                                                                            : 'text-[var(--site-text-muted)] opacity-35'
                                                                    }`}
                                                                />
                                                            </div>
                                                            <p className="text-[11px] text-[var(--site-text-muted)] leading-relaxed">
                                                                {goal.questionLabel}
                                                            </p>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        {/* STEP 4: PREFERRED LEARNING STYLE */}
                                        {step === 4 && (
                                            <div className="space-y-2.5">
                                                {DISCOVERY_STYLE_OPTIONS.map((styleOpt) => {
                                                    const selected =
                                                        profile.learningStyle === styleOpt.id;
                                                    const IconComp =
                                                        styleOpt.id === 'webinar'
                                                            ? BroadcastWaveIcon
                                                            : styleOpt.id === 'product'
                                                              ? AcademyBookIcon
                                                              : EntrepreneurGrowthIcon;
                                                    return (
                                                        <button
                                                            key={styleOpt.id}
                                                            type="button"
                                                            onClick={() =>
                                                                onSelectLearningStyle(styleOpt.id)
                                                            }
                                                            className={`w-full p-3.5 rounded-2xl border text-right transition-all flex items-center justify-between gap-3 cursor-pointer ${
                                                                selected
                                                                    ? 'bg-[var(--site-card)] border-[var(--site-primary)] shadow-sm'
                                                                    : 'bg-[var(--site-card)] border-[var(--site-border)] hover:border-[var(--site-border-strong)]'
                                                            }`}
                                                        >
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-9 h-9 rounded-xl bg-[var(--site-surface)] border border-[var(--site-border)] text-[var(--site-primary-ink)] flex items-center justify-center shrink-0">
                                                                    <IconComp className="w-4 h-4" />
                                                                </div>
                                                                <div>
                                                                    <div className="text-xs sm:text-sm font-black text-[var(--site-text)]">
                                                                        {styleOpt.title}
                                                                    </div>
                                                                    <div className="text-[11px] text-[var(--site-text-muted)] mt-0.5">
                                                                        {styleOpt.subtitle}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[var(--site-primary)] text-[var(--site-primary-contrast)] text-[11px] font-black shrink-0">
                                                                <span>انتخاب</span>
                                                                <ArrowLeft className="w-3 h-3" />
                                                            </span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        {/* STEP 5: LOGIN / OTP FORM */}
                                        {step === 5 && (
                                            <div className="rounded-3xl border border-[var(--site-border)] bg-[var(--site-card)] p-5 shadow-sm">
                                                <DiscoveryOtpVerification
                                                    profile={profile}
                                                    otpStage={otpStage}
                                                    pendingName={pendingName}
                                                    pendingPhone={pendingPhone}
                                                    otpCountdown={otpCountdown}
                                                    devOtpHint={devOtpHint}
                                                    isSyncing={isSyncing}
                                                    syncError={syncError}
                                                    onRequestOtp={onRequestOtp}
                                                    onVerifyOtp={onVerifyOtp}
                                                    onEditPhone={onResetOtpStage}
                                                    onSaveTemporarily={onSaveTemporarilyAndClose}
                                                    onClearError={onClearError}
                                                />
                                            </div>
                                        )}
                                    </motion.div>
                                </AnimatePresence>

                                {/* Bottom Console Navigation Bar */}
                                <div className="mt-5 pt-3.5 border-t border-[var(--site-border)] flex items-center justify-between gap-3">
                                    {step > 1 ? (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                onSetStep((step - 1) as WizardStepNumber)
                                            }
                                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--site-text-muted)] hover:text-[var(--site-text)] cursor-pointer"
                                        >
                                            <ArrowRight className="w-3.5 h-3.5" />
                                            <span>گام قبلی</span>
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={onSaveTemporarilyAndClose}
                                            className="text-xs font-bold text-[var(--site-text-muted)] hover:text-[var(--site-text)] cursor-pointer"
                                        >
                                            ورود مستقیم به صفحه اصلی (ذخیره موقت)
                                        </button>
                                    )}

                                    {step < 5 && (
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={handleRevealLoginDirectly}
                                                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[var(--site-card)] border border-[var(--site-border)] text-[var(--site-accent-ink)] text-xs font-bold cursor-pointer whitespace-nowrap hover:border-[var(--site-border-strong)]"
                                            >
                                                <Lock className="w-3 h-3" />
                                                <span>ورود سریع</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onSetStep((step + 1) as WizardStepNumber)
                                                }
                                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--site-primary)] text-[var(--site-primary-contrast)] text-xs font-black cursor-pointer whitespace-nowrap hover:opacity-90"
                                            >
                                                <span>گام بعدی</span>
                                                <ArrowLeft className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </div>
            </main>

            {/* BOTTOM STATUS BAR */}
            <motion.footer
                id="cinema-letterbox-bottom"
                initial={{ y: 24, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-20 w-full bg-[var(--site-surface)] border-t border-[var(--site-border)] px-4 sm:px-8 py-2.5"
            >
                <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--site-text-muted)]">
                    <div className="flex items-center gap-2">
                        <span className="text-[var(--site-primary-ink)] font-bold">
                            پرده فعلی: {currentActData.actLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                            با انتخاب هر پاسخ یا کلیک روی «فرم ورود / ثبت‌نام» می‌توانید وارد استودیو شوید
                        </span>
                    </div>
                    <div className="flex items-center gap-3">
                        <span>کلید میانبر خروج سریع: ESC</span>
                    </div>
                </div>
            </motion.footer>
        </motion.div>
    );
}
