import React from 'react';
import { motion } from 'framer-motion';

interface TheaterCurtainOverlayProps {
    isOpen?: boolean;
    phase?: string;
}

/**
 * Theater curtain overlay completely removed as requested.
 * Returns null to eliminate all curtain blocking/visual clutter.
 */
export function TheaterCurtainOverlay(_props?: TheaterCurtainOverlayProps) {
    return null;
}

interface TheaterLoginStageRevealProps {
    children: React.ReactNode;
    title?: string;
    subtitle?: string;
    replayKey?: string | number;
    compact?: boolean;
}

/**
 * Clean, modern card container with smooth opacity/scale entrance — without theater velvet curtains or clapperboards.
 */
export function TheaterLoginStageReveal({
    children,
    compact = false,
}: TheaterLoginStageRevealProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className={`relative overflow-hidden rounded-3xl border border-[var(--site-border)] bg-[var(--site-card)] p-5 shadow-[var(--site-shadow-card)] ${
                compact ? 'p-4 sm:p-5' : 'p-6 sm:p-7'
            }`}
        >
            {children}
        </motion.div>
    );
}

export default TheaterLoginStageReveal;
