import { ArrowLeft, Compass, FolderOpen } from 'lucide-react';
import type { MansionLobbyModel, MansionPortalCard } from '@/lib/mansionLogic';

interface MansionLobbyViewProps {
    model: MansionLobbyModel;
    onEnterPortal: (portal: MansionPortalCard) => void;
    onOpenArchive: () => void;
    onCloseLobby?: () => void;
}

export default function MansionLobbyView({
    model,
    onEnterPortal,
    onOpenArchive,
    onCloseLobby,
}: MansionLobbyViewProps) {
    return (
        <section
            data-testid="mansion-lobby"
            aria-label="لابی عمارت رشد"
            className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-7 py-4 text-center"
        >
            {/* Architectural Mansion Crest + Iranian Pointed Arch Silhouette */}
            <div className="flex flex-col items-center">
                <svg
                    viewBox="0 0 120 112"
                    aria-hidden="true"
                    className="h-20 w-24 text-[#E2BC7D] drop-shadow-[0_0_20px_rgba(200,154,84,0.3)]"
                >
                    <path
                        d="M 16 102 L 16 52 C 16 28 38 14 60 6 C 82 14 104 28 104 52 L 104 102"
                        fill="rgba(21, 84, 58, 0.42)"
                        stroke="currentColor"
                        strokeWidth="1.6"
                    />
                    <path
                        d="M 32 102 L 32 56 C 32 38 46 27 60 20 C 74 27 88 38 88 56 L 88 102"
                        fill="none"
                        stroke="#C9652B"
                        strokeWidth="1.2"
                    />
                    <circle cx="60" cy="54" r="5" fill="#FFF5D9" />
                    <line
                        x1="60"
                        y1="59"
                        x2="60"
                        y2="102"
                        stroke="rgba(255, 245, 217, 0.55)"
                        strokeWidth="1.2"
                    />
                </svg>

                <span className="mt-2 text-xs font-bold text-[#E2BC7D]">
                    نمای کلی عمارت رشد · جایگاه اکنون
                </span>
                <h1 className="mt-1.5 text-2xl font-black leading-snug text-[#FFF5D9] sm:text-3xl">
                    {model.welcomeHeading}
                </h1>
                <p className="mt-2 max-w-xl text-xs leading-6 text-[#DCE6DF] sm:text-sm">
                    {model.subline}
                </p>
            </div>

            {/* Quiet Current Station Horizon */}
            <div
                data-testid="mansion-lobby-station"
                className="w-full max-w-2xl rounded-2xl border border-[#C89A54]/45 bg-[#061C14]/82 px-5 py-4 text-right"
            >
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-black text-[#E2BC7D]">
                        <Compass className="size-4 text-[#C9652B]" aria-hidden />
                        <span>موقعیت فعلی شما در عمارت</span>
                    </span>
                    <span className="text-xs font-black text-[#FFF5D9]">
                        {model.currentLocationLabel}
                    </span>
                </div>
                <p className="mt-1.5 text-xs leading-6 text-[#DCE6DF]/85">
                    {model.currentStepSummary}
                </p>
            </div>

            {/* Room Portals Selection (Quiet Arch Cards — Primary + 2 Portals) */}
            <div className="grid w-full gap-4 md:grid-cols-3">
                {model.portals.map((portal) => (
                    <button
                        key={portal.id}
                        type="button"
                        data-testid={`lobby-portal-${portal.id}`}
                        onClick={() => onEnterPortal(portal)}
                        className={`group flex cursor-pointer flex-col justify-between rounded-2xl border p-5 text-right transition-transform duration-200 hover:-translate-y-0.5 ${
                            portal.primary
                                ? 'border-[#E2BC7D] bg-[#0B2F22]/95 text-[#FFF5D9] shadow-[0_20px_42px_-20px_rgba(201,101,43,0.45)]'
                                : 'border-[#C89A54]/35 bg-[#061C14]/78 text-[#FFF5D9] hover:border-[#C89A54]'
                        }`}
                    >
                        <div>
                            <span
                                className={`text-[11px] font-bold ${
                                    portal.primary ? 'text-[#E2BC7D]' : 'text-[#EBDCB5]/75'
                                }`}
                            >
                                {portal.currentStationHint}
                            </span>
                            <h2 className="mt-1.5 text-lg font-black text-[#FFF5D9]">
                                {portal.title}
                            </h2>
                            <p className="mt-1.5 text-xs leading-6 text-[#DCE6DF]/85">
                                {portal.poeticRole}
                            </p>
                        </div>

                        <div
                            className={`mt-5 inline-flex items-center gap-1.5 text-xs font-black ${
                                portal.primary ? 'text-[#F5DDB3]' : 'text-[#E2BC7D]'
                            }`}
                        >
                            <span>{portal.ctaLabel}</span>
                            <ArrowLeft
                                className="size-4 transition-transform group-hover:-translate-x-0.5 motion-reduce:transition-none"
                                aria-hidden
                            />
                        </div>
                    </button>
                ))}
            </div>

            {/* Quiet Footer Links: Open Archive or Continue Directly */}
            <div className="flex flex-wrap items-center justify-center gap-5 pt-1 text-xs">
                <button
                    type="button"
                    data-testid="lobby-open-archive-btn"
                    onClick={onOpenArchive}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 font-bold text-[#EBDCB5] underline-offset-4 hover:text-[#FFF5D9] hover:underline"
                >
                    <FolderOpen className="size-4 text-[#E2BC7D]" aria-hidden />
                    <span>گشودن بایگانی عمارت</span>
                </button>

                {onCloseLobby && (
                    <button
                        type="button"
                        data-testid="lobby-close-btn"
                        onClick={onCloseLobby}
                        className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 font-bold text-[#E2BC7D] underline-offset-4 hover:text-[#FFF5D9] hover:underline"
                    >
                        <span>ورود مستقیم به همین تالار</span>
                        <ArrowLeft className="size-3.5" aria-hidden />
                    </button>
                )}
            </div>
        </section>
    );
}
