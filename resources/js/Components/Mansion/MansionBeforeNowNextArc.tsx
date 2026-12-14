import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import type { MansionBeforeNowNextPath } from '@/lib/mansionLogic';
import { toPersianDigitsStr } from '@/lib/panelExperienceLogic';

interface MansionBeforeNowNextArcProps {
    path: MansionBeforeNowNextPath;
}

export default function MansionBeforeNowNextArc({ path }: MansionBeforeNowNextArcProps) {
    const nodes = [path.before, path.now, path.next];

    return (
        <section
            data-testid="mansion-before-now-next"
            aria-label="مسیر کوتاه قبل، فعلی و بعدی"
            className="mansion-parchment-surface relative w-full overflow-hidden rounded-2xl px-3.5 py-3 text-[#0B261C] sm:px-5 sm:py-3.5"
        >
            {/* Copper Luminous Path Thread behind steps on desktop */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-12 left-44 hidden h-[2px] -translate-y-1/2 bg-gradient-to-l from-[#0B2F22]/25 via-[#C9652B] to-[#0B2F22]/25 sm:block"
            />

            <div className="relative z-10 flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between md:gap-3">
                <ol className="grid flex-1 gap-2 sm:grid-cols-3 sm:gap-2.5">
                    {nodes.map((node) => {
                        const isNow = node.slot === 'now';
                        return (
                            <li key={node.slot} className="min-w-0">
                                <Link
                                    href={node.href}
                                    data-testid={`path-node-${node.slot}`}
                                    data-stage-state={isNow ? 'active' : 'inactive'}
                                    aria-current={isNow ? 'step' : undefined}
                                    className={`flex min-h-[52px] items-center gap-2.5 rounded-xl px-3 py-2.5 transition-colors sm:min-h-[58px] sm:gap-3 sm:px-3.5 ${
                                        isNow
                                            ? 'ds-active-stage-card border-2 border-[#C9652B] bg-[#0B2F22] text-[#FAF8F2]'
                                            : 'ds-inactive-stage-card border border-[#0B2F22]/30 bg-white text-[#0B261C] hover:border-[#C9652B]'
                                    }`}
                                >
                                    <span
                                        className={`flex size-7 shrink-0 items-center justify-center rounded-lg text-xs font-black tabular-nums ${
                                            isNow
                                                ? 'ds-stage-badge border border-[#FAF8F2] bg-[#C9652B] text-[#FAF8F2]'
                                                : 'border border-[#0B2F22]/30 bg-[#F3F0E6] text-[#0B261C]'
                                        }`}
                                    >
                                        {node.stageNumber ? toPersianDigitsStr(node.stageNumber) : '•'}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <span
                                            className={`block text-[11px] font-extrabold ${
                                                isNow
                                                    ? 'ds-stage-subtext text-[#F5CE85]'
                                                    : 'ds-stage-subtext text-[#163829]'
                                            }`}
                                        >
                                            {node.slotLabel}
                                        </span>
                                        <span
                                            className={`line-clamp-2 text-xs font-black leading-5 sm:text-sm ${
                                                isNow ? 'text-[#FAF8F2]' : 'text-[#0B261C]'
                                            }`}
                                        >
                                            {node.title}
                                        </span>
                                    </div>
                                </Link>
                            </li>
                        );
                    })}
                </ol>

                <Link
                    href={path.fullMapHref}
                    data-testid="mansion-full-map-link"
                    className="inline-flex min-h-[42px] shrink-0 items-center justify-end gap-1.5 rounded-xl border border-[#0B2F22]/28 bg-[#FAF8F2] px-3 py-1.5 text-xs font-black text-[#0B261C] transition-colors hover:border-[#C9652B] hover:bg-white"
                >
                    <span>{path.fullMapLabel}</span>
                    <ArrowLeft className="size-3.5 text-[#C9652B]" aria-hidden />
                </Link>
            </div>
        </section>
    );
}
