import { Link } from '@inertiajs/react';
import { ArrowLeft, Compass } from 'lucide-react';
import type { MinimalGrowthMapData } from '@/lib/panelExperienceLogic';

interface MinimalGrowthMapProps {
    data: MinimalGrowthMapData;
}

export default function MinimalGrowthMap({ data }: MinimalGrowthMapProps) {
    const steps = [
        {
            key: 'now',
            eyebrow: 'الان اینجایی',
            title: data.currentStepLabel,
            sub: data.currentPhaseLabel,
            active: true,
        },
        {
            key: 'next',
            eyebrow: 'گام بعدی',
            title: data.nextStepLabel,
            sub:
                data.perspective === 'parent'
                    ? 'اقدام مشخص پیش‌رو برای همراهی خانواده'
                    : 'گام بعدی برای تثبیت مرحله فعلی',
            active: false,
        },
        {
            key: 'unlocks',
            eyebrow: 'بعدش چه باز می‌شود',
            title: data.unlocksNextLabel,
            sub: 'مرحله بعدی پس از تکمیل گام فعلی',
            active: false,
        },
    ];

    return (
        <section
            data-testid="minimal-growth-map"
            aria-label={data.heading}
            className="mansion-parchment-surface rounded-2xl border border-[#0B2F22]/30 bg-white p-5 md:p-6"
        >
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-xl border border-[#C9652B] bg-[#0B2F22] text-[#F5CE85]">
                        <Compass className="size-4" aria-hidden />
                    </span>
                    <div>
                        <h2 className="text-sm font-black text-[#0B261C] md:text-base">
                            {data.heading}
                        </h2>
                        <p className="text-xs font-bold text-[#163829]">
                            مسیر روشن در سه قدم ساده
                        </p>
                    </div>
                </div>

                <Link
                    href={data.actionHref}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#0B2F22]/28 bg-[#FAF8F2] px-3 py-1.5 text-xs font-black text-[#0B261C] transition-colors hover:border-[#C9652B] hover:bg-white motion-reduce:transition-none"
                >
                    <span>{data.actionLabel}</span>
                    <ArrowLeft className="size-3.5 text-[#C9652B]" aria-hidden />
                </Link>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-3">
                {steps.map((step, index) => (
                    <div
                        key={step.key}
                        aria-current={step.active ? 'step' : undefined}
                        data-stage-state={step.active ? 'active' : 'inactive'}
                        className={`rounded-xl p-4 transition-colors motion-reduce:transition-none ${
                            step.active
                                ? 'ds-active-stage-card border-2 border-[#C9652B] bg-[#0B2F22] text-[#FAF8F2]'
                                : 'ds-inactive-stage-card border border-[#0B2F22]/30 bg-white text-[#0B261C]'
                        }`}
                    >
                        <div className="flex items-center justify-between gap-2">
                            <span
                                className={`text-xs font-black ${
                                    step.active
                                        ? 'ds-stage-subtext text-[#F5CE85]'
                                        : 'text-[#8F3D10]'
                                }`}
                            >
                                {step.eyebrow}
                            </span>
                            <span
                                className={`text-xs font-extrabold tabular-nums ${
                                    step.active
                                        ? 'ds-stage-subtext text-[#E6F2EC]'
                                        : 'ds-stage-subtext text-[#163829]'
                                }`}
                            >
                                {['۱', '۲', '۳'][index] ?? index + 1} از ۳
                            </span>
                        </div>
                        <div
                            className={`mt-2 text-xs font-black leading-6 md:text-sm ${
                                step.active ? 'text-[#FAF8F2]' : 'text-[#0B261C]'
                            }`}
                        >
                            {step.title}
                        </div>
                        <p
                            className={`mt-1 text-xs font-bold leading-5 ${
                                step.active
                                    ? 'ds-stage-subtext text-[#E6F2EC]'
                                    : 'ds-stage-subtext text-[#163829]'
                            }`}
                        >
                            {step.sub}
                        </p>
                    </div>
                ))}
            </div>
        </section>
    );
}
