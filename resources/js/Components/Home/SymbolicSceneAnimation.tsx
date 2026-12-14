import React from 'react';
import { motion } from 'framer-motion';
import type { IntroSceneNumber } from '@/lib/parentStoryPlayerLogic';

interface SymbolicSceneAnimationProps {
    sceneNumber: IntroSceneNumber;
    prefersReducedMotion: boolean;
}

const CALM_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function SymbolicSceneAnimation({
    sceneNumber,
    prefersReducedMotion,
}: SymbolicSceneAnimationProps) {
    const drawTransition = (delay = 0, duration = 1.45) =>
        prefersReducedMotion
            ? { duration: 0 }
            : { duration, delay, ease: CALM_EASE };

    const fadeTransition = (delay = 0, duration = 0.9) =>
        prefersReducedMotion
            ? { duration: 0 }
            : { duration, delay, ease: CALM_EASE };

    return (
        <div
            aria-hidden="true"
            data-testid={`symbolic-animation-${sceneNumber}`}
            className="pointer-events-none relative mx-auto flex h-44 w-full max-w-[320px] items-center justify-center sm:h-56 sm:max-w-[460px]"
        >
            {/* Soft ambient radial light directly behind the symbolic linework */}
            <div
                className="absolute inset-x-10 inset-y-4 rounded-full blur-2xl"
                style={{
                    background:
                        sceneNumber === 1
                            ? 'radial-gradient(circle, rgba(201,101,43,0.22) 0%, rgba(11,47,34,0) 70%)'
                            : 'radial-gradient(circle, rgba(226,188,125,0.20) 0%, rgba(201,101,43,0.10) 45%, rgba(11,47,34,0) 74%)',
                }}
            />

            <svg
                viewBox="0 0 360 200"
                className="relative z-10 h-full w-full overflow-visible"
                fill="none"
            >
                <defs>
                    <linearGradient id={`copper-light-${sceneNumber}`} x1="0%" y1="50%" x2="100%" y2="50%">
                        <stop offset="0%" stopColor="#C9652B" stopOpacity="0.18" />
                        <stop offset="48%" stopColor="#E2BC7D" stopOpacity="0.92" />
                        <stop offset="100%" stopColor="#FFF5D9" stopOpacity="1" />
                    </linearGradient>

                    <linearGradient id={`emerald-arc-${sceneNumber}`} x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#C89A54" stopOpacity="0.25" />
                        <stop offset="100%" stopColor="#FFF5D9" stopOpacity="0.9" />
                    </linearGradient>

                    <filter id={`soft-glow-${sceneNumber}`} x="-25%" y="-25%" width="150%" height="150%">
                        <feGaussianBlur stdDeviation="2.6" result="blur" />
                        <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                {/* ─── SCENE 1: Iranian pointed arch dawn line + light line emerging out of darkness ─── */}
                {sceneNumber === 1 && (
                    <g>
                        {/* Linear Iranian pointed arch (قوس طلوع ایرانی) */}
                        <motion.path
                            d="M 88 164 L 88 108 C 88 66, 134 38, 180 24 C 226 38, 272 66, 272 108 L 272 164"
                            stroke="#C89A54"
                            strokeOpacity="0.22"
                            strokeWidth="0.95"
                            initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                            animate={{ pathLength: 1 }}
                            transition={drawTransition(0.05, 1.3)}
                        />
                        <motion.line
                            x1="36"
                            y1="128"
                            x2="324"
                            y2="128"
                            stroke="#C89A54"
                            strokeOpacity="0.16"
                            strokeWidth="1"
                            initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
                            animate={{ opacity: 1 }}
                            transition={fadeTransition(0.1, 1.0)}
                        />
                        {/* Emerging luminous thread of light */}
                        <motion.path
                            d="M 44 128 C 110 128, 152 108, 198 86 C 238 67, 276 64, 306 64"
                            stroke={`url(#copper-light-${sceneNumber})`}
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            filter={`url(#soft-glow-${sceneNumber})`}
                            initial={{ pathLength: prefersReducedMotion ? 1 : 0, opacity: prefersReducedMotion ? 1 : 0.2 }}
                            animate={{ pathLength: 1, opacity: 1 }}
                            transition={drawTransition(0.15, 1.8)}
                        />
                        <motion.circle
                            cx="306"
                            cy="64"
                            r="11"
                            stroke="#E2BC7D"
                            strokeWidth="1"
                            strokeOpacity="0.45"
                            initial={{ scale: prefersReducedMotion ? 1 : 0.4, opacity: prefersReducedMotion ? 0.6 : 0 }}
                            animate={{
                                scale: prefersReducedMotion ? 1 : [0.85, 1.15, 0.95],
                                opacity: prefersReducedMotion ? 0.6 : [0.25, 0.75, 0.45],
                            }}
                            transition={
                                prefersReducedMotion
                                    ? { duration: 0 }
                                    : { delay: 1.0, duration: 3.6, repeat: Infinity, ease: 'easeInOut' }
                            }
                        />
                        <motion.circle
                            cx="306"
                            cy="64"
                            r="4"
                            fill="#FFF5D9"
                            filter={`url(#soft-glow-${sceneNumber})`}
                            initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
                            animate={{ opacity: 1 }}
                            transition={fadeTransition(1.15, 0.7)}
                        />
                    </g>
                )}

                {/* ─── SCENE 2: 8-point Persian Shamsa motif + compass and lit trajectory ─── */}
                {sceneNumber === 2 && (
                    <g>
                        {/* Linear Persian 8-point Shamsa frame */}
                        <motion.polygon
                            points="180,22 198,64 242,46 224,90 266,100 224,110 242,154 198,136 180,178 162,136 118,154 136,110 94,100 136,90 118,46 162,64"
                            stroke="#C89A54"
                            strokeOpacity="0.20"
                            strokeWidth="0.9"
                            initial={{ opacity: prefersReducedMotion ? 1 : 0, scale: prefersReducedMotion ? 1 : 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={fadeTransition(0.1, 1.2)}
                        />
                        {/* Outer astrolabe ring */}
                        <motion.circle
                            cx="180"
                            cy="100"
                            r="56"
                            stroke="#C89A54"
                            strokeOpacity="0.34"
                            strokeWidth="1.2"
                            strokeDasharray="3 5"
                            initial={{ pathLength: prefersReducedMotion ? 1 : 0, opacity: prefersReducedMotion ? 1 : 0 }}
                            animate={{ pathLength: 1, opacity: 1 }}
                            transition={drawTransition(0.1, 1.4)}
                        />
                        <motion.circle
                            cx="180"
                            cy="100"
                            r="36"
                            stroke="#E2BC7D"
                            strokeOpacity="0.48"
                            strokeWidth="1"
                            initial={{ scale: prefersReducedMotion ? 1 : 0.75, opacity: prefersReducedMotion ? 1 : 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={fadeTransition(0.2, 1.1)}
                        />
                        {/* Compass 4-point rose */}
                        <motion.path
                            d="M 180 48 L 188 92 L 232 100 L 188 108 L 180 152 L 172 108 L 128 100 L 172 92 Z"
                            stroke="#E2BC7D"
                            strokeOpacity="0.72"
                            strokeWidth="1.3"
                            fill="rgba(201,101,43,0.08)"
                            initial={{ opacity: prefersReducedMotion ? 1 : 0, scale: prefersReducedMotion ? 1 : 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={fadeTransition(0.35, 1.1)}
                        />
                        {/* Clear luminous directional trajectory radiating out of compass */}
                        <motion.path
                            d="M 76 144 C 122 140, 152 118, 180 100 C 214 78, 252 60, 304 46"
                            stroke={`url(#copper-light-${sceneNumber})`}
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            filter={`url(#soft-glow-${sceneNumber})`}
                            initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                            animate={{ pathLength: 1 }}
                            transition={drawTransition(0.45, 1.5)}
                        />
                        <motion.circle
                            cx="180"
                            cy="100"
                            r="4"
                            fill="#FFF5D9"
                            filter={`url(#soft-glow-${sceneNumber})`}
                            initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
                            animate={{ opacity: 1 }}
                            transition={fadeTransition(0.55, 0.7)}
                        />
                        <motion.circle
                            cx="304"
                            cy="46"
                            r="3.5"
                            fill="#E2BC7D"
                            initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
                            animate={{ opacity: 1 }}
                            transition={fadeTransition(1.5, 0.5)}
                        />
                    </g>
                )}

                {/* ─── SCENE 3: Linear Karbandi architectural ribbing + illuminated prototype ─── */}
                {sceneNumber === 3 && (
                    <g>
                        {/* Linear Persian Karbandi vault ribs */}
                        <motion.path
                            d="M 106 168 L 196 18 L 286 168 M 120 74 L 272 74 M 120 134 L 272 134"
                            stroke="#C89A54"
                            strokeOpacity="0.18"
                            strokeWidth="0.9"
                            initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                            animate={{ pathLength: 1 }}
                            transition={drawTransition(0.05, 1.3)}
                        />
                        {/* Incoming guiding path */}
                        <motion.path
                            d="M 48 148 C 102 148, 128 124, 154 106"
                            stroke={`url(#copper-light-${sceneNumber})`}
                            strokeWidth="2"
                            strokeLinecap="round"
                            initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                            animate={{ pathLength: 1 }}
                            transition={drawTransition(0.05, 0.9)}
                        />
                        {/* Isometric architectural prototype wireframe */}
                        <motion.path
                            d="M 196 44 L 248 74 L 248 134 L 196 164 L 144 134 L 144 74 Z"
                            stroke="#E2BC7D"
                            strokeWidth="1.9"
                            strokeLinejoin="round"
                            fill="rgba(226,188,125,0.05)"
                            filter={`url(#soft-glow-${sceneNumber})`}
                            initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                            animate={{ pathLength: 1 }}
                            transition={drawTransition(0.35, 1.4)}
                        />
                        <motion.path
                            d="M 144 74 L 196 104 L 248 74 M 196 104 L 196 164"
                            stroke="#FFF5D9"
                            strokeOpacity="0.88"
                            strokeWidth="1.5"
                            strokeLinejoin="round"
                            initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                            animate={{ pathLength: 1 }}
                            transition={drawTransition(0.75, 1.1)}
                        />
                        <motion.path
                            d="M 248 104 C 274 96, 294 86, 316 80"
                            stroke="#C89A54"
                            strokeOpacity="0.45"
                            strokeWidth="1.3"
                            strokeDasharray="4 4"
                            initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                            animate={{ pathLength: 1 }}
                            transition={drawTransition(1.15, 0.8)}
                        />
                        {[
                            [196, 44],
                            [248, 74],
                            [196, 104],
                            [144, 74],
                            [196, 164],
                        ].map(([cx, cy], idx) => (
                            <motion.circle
                                key={idx}
                                cx={cx}
                                cy={cy}
                                r={idx === 2 ? 4 : 2.6}
                                fill={idx === 2 ? '#FFF5D9' : '#E2BC7D'}
                                filter={`url(#soft-glow-${sceneNumber})`}
                                initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
                                animate={{ opacity: 1 }}
                                transition={fadeTransition(0.95 + idx * 0.1, 0.5)}
                            />
                        ))}
                    </g>
                )}

                {/* ─── SCENE 4: Twin Iranian Toranj vault motif + two lines converging ─── */}
                {sceneNumber === 4 && (
                    <g>
                        {/* Twin symmetrical Persian arch vault lines framing convergence */}
                        <motion.path
                            d="M 94 166 C 94 74, 140 34, 194 24 C 248 34, 294 74, 294 166"
                            stroke="#C89A54"
                            strokeOpacity="0.22"
                            strokeWidth="0.95"
                            initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                            animate={{ pathLength: 1 }}
                            transition={drawTransition(0.05, 1.3)}
                        />
                        {/* Upper-left calm line (Family) */}
                        <motion.path
                            d="M 52 54 C 110 54, 146 98, 194 98"
                            stroke="#E2BC7D"
                            strokeOpacity="0.82"
                            strokeWidth="2.1"
                            strokeLinecap="round"
                            initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                            animate={{ pathLength: 1 }}
                            transition={drawTransition(0.1, 1.15)}
                        />
                        {/* Lower-left calm line (Coach) */}
                        <motion.path
                            d="M 52 142 C 110 142, 146 98, 194 98"
                            stroke="#C9652B"
                            strokeOpacity="0.92"
                            strokeWidth="2.1"
                            strokeLinecap="round"
                            initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                            animate={{ pathLength: 1 }}
                            transition={drawTransition(0.1, 1.15)}
                        />
                        {/* Unified single ascending luminous path */}
                        <motion.path
                            d="M 194 98 C 236 98, 266 76, 314 68"
                            stroke="#FFF5D9"
                            strokeWidth="2.8"
                            strokeLinecap="round"
                            filter={`url(#soft-glow-${sceneNumber})`}
                            initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                            animate={{ pathLength: 1 }}
                            transition={drawTransition(0.95, 1.05)}
                        />
                        <motion.circle
                            cx="194"
                            cy="98"
                            r="10"
                            stroke="#E2BC7D"
                            strokeOpacity="0.45"
                            strokeWidth="1.2"
                            initial={{ scale: prefersReducedMotion ? 1 : 0.4, opacity: prefersReducedMotion ? 1 : 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={fadeTransition(0.95, 0.7)}
                        />
                        <motion.circle
                            cx="194"
                            cy="98"
                            r="4"
                            fill="#FFF5D9"
                            filter={`url(#soft-glow-${sceneNumber})`}
                            initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
                            animate={{ opacity: 1 }}
                            transition={fadeTransition(0.9, 0.5)}
                        />
                        <motion.circle
                            cx="314"
                            cy="68"
                            r="3.5"
                            fill="#FFF5D9"
                            filter={`url(#soft-glow-${sceneNumber})`}
                            initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
                            animate={{ opacity: 1 }}
                            transition={fadeTransition(1.65, 0.5)}
                        />
                    </g>
                )}

                {/* ─── SCENE 5: Double Iranian Chahar-tagh arch portal + illuminated map ─── */}
                {sceneNumber === 5 && (
                    <g>
                        {/* Outer & inner nested Persian pointed arch framing */}
                        <motion.path
                            d="M 74 166 L 74 100 C 74 52, 126 24, 180 14 C 234 24, 286 52, 286 100 L 286 166"
                            stroke="#C89A54"
                            strokeOpacity="0.22"
                            strokeWidth="0.9"
                            initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                            animate={{ pathLength: 1 }}
                            transition={drawTransition(0.02, 1.25)}
                        />
                        <motion.path
                            d="M 86 164 L 86 104 C 86 62, 132 36, 180 26 C 228 36, 274 62, 274 104 L 274 164"
                            stroke="#C89A54"
                            strokeOpacity="0.34"
                            strokeWidth="1.2"
                            fill="rgba(226,188,125,0.03)"
                            initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                            animate={{ pathLength: 1 }}
                            transition={drawTransition(0.08, 1.3)}
                        />
                        <motion.path
                            d="M 94 148 Q 180 124 266 148"
                            stroke="#C89A54"
                            strokeOpacity="0.22"
                            strokeWidth="1"
                            initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
                            animate={{ opacity: 1 }}
                            transition={fadeTransition(0.3, 0.9)}
                        />
                        {/* Illuminated growth map route */}
                        <motion.path
                            d="M 96 146 C 128 144, 144 106, 178 100 C 212 94, 224 68, 260 62"
                            stroke={`url(#emerald-arc-${sceneNumber})`}
                            strokeWidth="2.6"
                            strokeLinecap="round"
                            filter={`url(#soft-glow-${sceneNumber})`}
                            initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                            animate={{ pathLength: 1 }}
                            transition={drawTransition(0.35, 1.5)}
                        />
                        {[
                            { x: 96, y: 146, r: 3.5, delay: 0.45 },
                            { x: 178, y: 100, r: 4, delay: 0.95 },
                            { x: 260, y: 62, r: 5, delay: 1.4 },
                        ].map((node, i) => (
                            <g key={i}>
                                <motion.circle
                                    cx={node.x}
                                    cy={node.y}
                                    r={node.r * 2.3}
                                    stroke="#E2BC7D"
                                    strokeOpacity="0.4"
                                    strokeWidth="1"
                                    initial={{ opacity: prefersReducedMotion ? 1 : 0, scale: prefersReducedMotion ? 1 : 0.6 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={fadeTransition(node.delay, 0.6)}
                                />
                                <motion.circle
                                    cx={node.x}
                                    cy={node.y}
                                    r={node.r}
                                    fill={i === 2 ? '#FFF5D9' : '#E2BC7D'}
                                    filter={`url(#soft-glow-${sceneNumber})`}
                                    initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={fadeTransition(node.delay, 0.5)}
                                />
                            </g>
                        ))}
                    </g>
                )}
            </svg>
        </div>
    );
}
