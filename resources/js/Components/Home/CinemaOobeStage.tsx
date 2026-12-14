import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { StudioFrameIcon } from '@/Components/ui/StudioIcons';
import {
    buildOobeWelcomeBeats,
    getNextBeatIndex,
    type OobeWelcomeBeat,
} from '@/lib/cinemaOobeLogic';

interface CinemaTheaterStageProps {
    children: React.ReactNode;
    curtainsOpen: boolean;
    replayKey: number;
    ambientImageUrl?: string;
}

/**
 * Architectural Studio Presentation Stage.
 * Replaces synthetic theater curtains with a calm, spacious matte architectural canvas
 * and a crisp single-elevation frame aligned with the Design System tokens.
 */
export function CinemaTheaterStage({
    children,
    curtainsOpen,
    replayKey,
    ambientImageUrl,
}: CinemaTheaterStageProps) {
    const prefersReducedMotion = useReducedMotion();

    return (
        <div className="relative w-full overflow-hidden">
            {/* Subtle Architectural Ambient Backdrop */}
            {ambientImageUrl && (
                <div
                    className="home-ambient-backdrop pointer-events-none absolute inset-0 overflow-hidden"
                    aria-hidden="true"
                >
                    <img
                        src={ambientImageUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="size-full object-cover object-center opacity-[0.08] dark:opacity-[0.12] transition-opacity duration-700"
                    />
                    <div
                        className="absolute inset-0"
                        style={{
                            background:
                                'linear-gradient(180deg, rgb(var(--site-bg-rgb) / 0.92) 0%, rgb(var(--site-bg-rgb) / 0.85) 50%, var(--site-bg) 100%)',
                        }}
                    />
                </div>
            )}

            {/* Main Centered Architectural Stage Container */}
            <motion.div
                key={`stage-frame-${replayKey}`}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0.85, y: 6 }}
                animate={{
                    opacity: curtainsOpen ? 1 : 0.9,
                    y: curtainsOpen ? 0 : 4,
                }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 mx-auto my-auto w-full max-w-[80rem] px-3 sm:px-6 lg:px-10"
            >
                <div
                    className="relative overflow-hidden rounded-3xl border transition-colors duration-200"
                    style={{
                        borderColor: 'var(--site-border)',
                        backgroundColor: 'var(--site-surface)',
                        boxShadow: 'var(--site-shadow-card)',
                    }}
                >
                    {/* Minimal Single-Line Studio Trim */}
                    <div
                        className="flex items-center justify-between border-b px-4 py-2.5 text-xs font-bold sm:px-6"
                        style={{
                            borderColor: 'var(--site-border)',
                            backgroundColor: 'var(--site-card)',
                            color: 'var(--site-text-muted)',
                        }}
                    >
                        <div className="flex items-center gap-2 whitespace-nowrap">
                            <StudioFrameIcon
                                className="size-4 shrink-0"
                                style={{ color: 'var(--site-accent-ink)' }}
                            />
                            <span style={{ color: 'var(--site-text)' }}>استودیو تعاملی رشد دکتر بیدی</span>
                        </div>
                        <div className="hidden items-center gap-2 text-[11px] whitespace-nowrap sm:flex">
                            <span>تجربه گام‌به‌گام استعدادیابی و برنامه‌ریزی فردی</span>
                        </div>
                    </div>

                    {/* Inner Stage Canvas */}
                    <div className="relative p-3 sm:p-6 lg:p-8">{children}</div>
                </div>
            </motion.div>
        </div>
    );
}

interface WindowsOobeGreetingOverlayProps {
    brandTitle?: string;
    customHeadline?: string;
    replayKey: number;
    onComplete: () => void;
}

/**
 * First-Time Guided Welcome Sequence inside the Architectural Stage
 * before revealing the interactive discovery flow.
 */
export function WindowsOobeGreetingOverlay({
    brandTitle,
    customHeadline,
    replayKey,
    onComplete,
}: WindowsOobeGreetingOverlayProps) {
    const prefersReducedMotion = useReducedMotion();
    const beats: OobeWelcomeBeat[] = buildOobeWelcomeBeats({
        brandTitle,
        customHeadline,
    });

    const [beatIndex, setBeatIndex] = useState<number>(0);

    useEffect(() => {
        setBeatIndex(0);
    }, [replayKey]);

    useEffect(() => {
        const currentBeat = beats[beatIndex];
        if (!currentBeat) {
            onComplete();
            return;
        }
        const duration = prefersReducedMotion ? 900 : currentBeat.durationMs;
        const timer = window.setTimeout(() => {
            const next = getNextBeatIndex(beatIndex, beats.length);
            if (next === 'complete') {
                onComplete();
            } else {
                setBeatIndex(next);
            }
        }, duration);

        return () => window.clearTimeout(timer);
    }, [beatIndex, beats.length, onComplete, prefersReducedMotion, replayKey]);

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
                const activeTag = document.activeElement?.tagName;
                if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
                e.preventDefault();
                onComplete();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [onComplete]);

    const currentBeat = beats[beatIndex] || beats[0];

    return (
        <motion.div
            id="oobe-cinema-welcome"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.99 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex min-h-[27rem] flex-col items-center justify-between overflow-hidden rounded-2xl border px-6 py-10 text-center sm:min-h-[33rem] sm:px-12 sm:py-14 lg:min-h-[36rem]"
            style={{
                backgroundColor: 'var(--site-bg)',
                borderColor: 'var(--site-border)',
                color: 'var(--site-text)',
            }}
        >
            {/* Subtle Architectural Concentric Hairline Ring (Zero Neon Blur) */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 size-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full border sm:size-[36rem]"
                style={{
                    borderColor: 'var(--site-border)',
                    opacity: 0.45,
                }}
            />

            {/* Top Subtle Beat Indicator */}
            <div
                className="relative z-10 flex items-center gap-2 text-xs font-bold"
                style={{ color: 'var(--site-accent-ink)' }}
            >
                <span>{currentBeat.eyebrow}</span>
            </div>

            {/* Centerpiece Animated Greeting Beat */}
            <div className="relative z-10 my-auto flex max-w-2xl flex-col items-center justify-center py-8">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={`${replayKey}-${currentBeat.id}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="flex flex-col items-center space-y-5"
                    >
                        {currentBeat.showLogo && (
                            <motion.div
                                initial={{ scale: 0.92, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                                className="relative mb-1"
                            >
                                <img
                                    src="/images/roshd-logo.png"
                                    alt="نشان مرکز رشد و کارآفرینی دکتر بیدی"
                                    referrerPolicy="no-referrer"
                                    className="size-20 rounded-2xl border object-cover"
                                    style={{ borderColor: 'var(--site-border)' }}
                                />
                            </motion.div>
                        )}

                        {currentBeat.showProgressSpinner && (
                            <div
                                className="mb-2 flex items-center justify-center"
                                aria-label="در حال آماده‌سازی"
                            >
                                <svg
                                    className="size-10 animate-spin"
                                    viewBox="0 0 48 48"
                                    fill="none"
                                >
                                    <circle
                                        cx="24"
                                        cy="24"
                                        r="20"
                                        stroke="var(--site-border)"
                                        strokeWidth="3"
                                    />
                                    <path
                                        d="M24 4 A20 20 0 0 1 44 24"
                                        stroke="var(--site-primary-ink)"
                                        strokeWidth="3"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </div>
                        )}

                        <h1
                            className="text-2xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl"
                            style={{ color: 'var(--site-text)', textWrap: 'balance' }}
                        >
                            {currentBeat.headline}
                        </h1>

                        <p
                            className="max-w-lg text-sm font-medium leading-relaxed sm:text-base"
                            style={{ color: 'var(--site-text-muted)' }}
                        >
                            {currentBeat.subtext}
                        </p>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Bottom Step Indicators + Direct Skip Action */}
            <div
                className="relative z-10 flex w-full max-w-xl flex-col items-center justify-between gap-4 border-t pt-5 sm:flex-row"
                style={{ borderColor: 'var(--site-border)' }}
            >
                <div className="flex items-center gap-2" role="group" aria-label="مراحل خوش‌آمدگویی">
                    {beats.map((b, idx) => {
                        const active = idx === beatIndex;
                        return (
                            <button
                                key={b.id}
                                id={`oobe-beat-dot-${idx}`}
                                type="button"
                                onClick={() => setBeatIndex(idx)}
                                aria-label={`نمایش پیام ${idx + 1}: ${b.headline}`}
                                className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                                    active ? 'w-7' : 'w-2 opacity-40 hover:opacity-75'
                                }`}
                                style={{
                                    backgroundColor: active ? 'var(--site-primary-ink)' : 'var(--site-text-muted)',
                                }}
                            />
                        );
                    })}
                </div>

                <button
                    id="oobe-skip-to-studio-btn"
                    type="button"
                    onClick={onComplete}
                    className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-5 py-2.5 text-xs font-black transition hover:opacity-90 cursor-pointer"
                    style={{
                        backgroundColor: 'var(--site-primary)',
                        color: 'var(--site-primary-contrast)',
                    }}
                >
                    <span>ورود مستقیم به استعدادیابی</span>
                    <ArrowLeft className="size-4" />
                </button>
            </div>
        </motion.div>
    );
}
