import { getMansionTransitionConfig, type MansionRoomAtmosphere } from '@/lib/mansionLogic';

interface MansionTransitionOverlayProps {
    active: boolean;
    targetRoom?: MansionRoomAtmosphere | null;
}

export default function MansionTransitionOverlay({
    active,
    targetRoom,
}: MansionTransitionOverlayProps) {
    if (!active) {
        return null;
    }

    const mediaReducedMotion =
        typeof window !== 'undefined' &&
        Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
    const config = getMansionTransitionConfig(mediaReducedMotion);

    return (
        <div
            data-testid="mansion-room-transition"
            data-transition-mode={config.mode === 'reduced_fade' ? 'reduced' : 'arch-beam'}
            aria-hidden="true"
            className="mansion-transition-layer pointer-events-none fixed inset-0 z-[90] flex items-center justify-center overflow-hidden bg-[#04130D]/92 transition-opacity duration-200"
        >
            {config.mode === 'arch_beam' ? (
                <div className="relative z-10 flex flex-col items-center px-6 text-center">
                    <svg viewBox="0 0 180 210" className="h-32 w-28">
                        <path
                            d="M 22 194 L 22 92 C 22 50 56 26 90 14 C 124 26 158 50 158 92 L 158 194 Z"
                            fill="rgba(11, 47, 34, 0.9)"
                            stroke="#E2BC7D"
                            strokeWidth="2.2"
                        />
                        <path
                            d="M 40 184 L 40 98 C 40 66 64 46 90 36 C 116 46 140 66 140 98 L 140 184"
                            fill="none"
                            stroke="rgba(201, 101, 43, 0.72)"
                            strokeWidth="1.2"
                        />
                    </svg>
                    <div
                        className="mt-2 h-[2px] w-44 rounded-full"
                        style={{
                            background:
                                'linear-gradient(90deg, transparent 0%, #C9652B 25%, #FFF5D9 50%, #C89A54 75%, transparent 100%)',
                        }}
                    />
                    {targetRoom && (
                        <p className="mt-4 text-sm font-black tracking-tight text-[#FFF5D9]">
                            {targetRoom.title}
                        </p>
                    )}
                </div>
            ) : (
                <div className="px-6 text-center">
                    {targetRoom && (
                        <p className="text-sm font-black text-[#FFF5D9]">{targetRoom.title}</p>
                    )}
                </div>
            )}
        </div>
    );
}
