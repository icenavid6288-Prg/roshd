import { motion } from 'framer-motion';
import {
    TEASER_CAMERA_KEYFRAMES,
    TEASER_EASE,
    type TeaserSceneIndex,
    type TeaserViewportMode,
} from './teaserTokens';

interface TeaserCinemaAtmosphereProps {
    scene: TeaserSceneIndex;
    viewport: TeaserViewportMode;
    reduced: boolean;
    lightweight?: boolean;
    paused?: boolean;
    transitionPulseId: number;
}

/**
 * Persistent World-Space Cinema Atmosphere & Traveling Light Spine
 *
 * Uses strictly GPU-composited transform/opacity layers (no SVG feTurbulence filters,
 * no mix-blend-mode readbacks, no left/top layout thrashing) so transitions hold steady FPS.
 */
export function TeaserCinemaAtmosphere({
    scene,
    viewport,
    reduced,
    lightweight = false,
    paused = false,
    transitionPulseId,
}: TeaserCinemaAtmosphereProps) {
    const cam = TEASER_CAMERA_KEYFRAMES[scene];
    const light = viewport === 'mobile' ? cam.lightMobile : cam.lightDesktop;
    const baseScale = Math.max(0.75, Math.min(1.45, light.radiusPct / 34));

    return (
        <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden" aria-hidden="true">
            {/* 1. Continuous World-Space Traveling Golden Light Core (Transform-Only GPU Composite) */}
            <motion.div
                data-testid="teaser-traveling-light"
                initial={false}
                animate={{
                    x: `calc(${light.x}vw - 50%)`,
                    y: `calc(${light.y}vh - 50%)`,
                    opacity: paused ? cam.haloStrength * 0.85 : cam.haloStrength,
                    scale: baseScale,
                }}
                transition={{
                    x: { duration: reduced ? 0 : 0.75, ease: TEASER_EASE },
                    y: { duration: reduced ? 0 : 0.75, ease: TEASER_EASE },
                    opacity: { duration: reduced ? 0 : 0.55, ease: TEASER_EASE },
                    scale: { duration: reduced ? 0 : 0.65, ease: TEASER_EASE },
                }}
                className="absolute left-0 top-0 rounded-full will-change-transform"
                style={{
                    width: '52vmax',
                    height: '52vmax',
                    background:
                        'radial-gradient(circle, rgba(255, 246, 222, 0.34) 0%, rgba(247, 220, 160, 0.16) 36%, rgba(201, 101, 43, 0.05) 64%, rgba(4, 20, 14, 0) 100%)',
                }}
            />

            {/* 2. Subtle Directional Threshold Passage Light Bloom on Room Crossing (Desktop non-reduced only) */}
            {!reduced && !lightweight && transitionPulseId > 0 && (
                <motion.div
                    key={`threshold-bloom-${transitionPulseId}`}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: [0, 0.2, 0], scale: [0.9, 1.12, 1.18] }}
                    transition={{ duration: 0.56, ease: TEASER_EASE }}
                    className="pointer-events-none absolute inset-0 will-change-transform"
                    style={{
                        background: `radial-gradient(circle at ${light.x}% ${light.y}%, rgba(255, 246, 222, 0.44) 0%, rgba(244, 205, 130, 0.16) 38%, rgba(4, 20, 14, 0) 74%)`,
                    }}
                />
            )}

            {/* 3. Anamorphic Peripheral Vignette & Architectural Shadow Depth */}
            <div
                className="absolute inset-0"
                style={{
                    background:
                        'radial-gradient(ellipse 84% 78% at 50% 48%, rgba(4, 20, 14, 0) 44%, rgba(3, 14, 10, 0.36) 78%, rgba(2, 10, 7, 0.72) 100%)',
                }}
            />

            {/* 4. Subtle Editorial Readability Scrim (Synchronized with Scene Composition) */}
            <div
                className="absolute inset-0 transition-opacity duration-500"
                style={{
                    background:
                        cam.textScrimDirection === 'right'
                            ? 'linear-gradient(270deg, rgba(4, 20, 14, 0.88) 0%, rgba(4, 20, 14, 0.56) 33%, rgba(4, 20, 14, 0.1) 60%, rgba(4, 20, 14, 0.04) 100%), linear-gradient(180deg, rgba(4, 20, 14, 0.58) 0%, rgba(4, 20, 14, 0) 28%, rgba(4, 20, 14, 0.68) 100%)'
                            : 'linear-gradient(180deg, rgba(4, 20, 14, 0.4) 0%, rgba(4, 20, 14, 0.02) 32%, rgba(4, 20, 14, 0.7) 72%, rgba(4, 20, 14, 0.88) 100%)',
                }}
            />
        </div>
    );
}
