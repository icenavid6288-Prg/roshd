import { usePage } from '@inertiajs/react';
import type { ComponentType } from 'react';
import {
    EntrepreneurGrowthIcon,
    GoalFocusIcon,
    RoadmapPathIcon,
    TalentCompassIcon,
    VoiceConfidenceIcon,
} from '@/Components/ui/StudioIcons';
import { formatNumber } from '@/lib/format';
import type { PageProps } from '@/types';

interface AchievementBadge {
    id: number;
    title: string;
    desc: string;
    Icon: ComponentType<{ className?: string }>;
    unlocked: boolean;
}

const BADGES: AchievementBadge[] = [
    { id: 1, title: 'آغازگر مسیر', desc: 'تکمیل فرم شناخت و هدف‌گذاری اولیه', Icon: RoadmapPathIcon, unlocked: true },
    { id: 2, title: 'کاشف استعداد', desc: 'پاسخ به تمام سوالات آزمون گاردنر', Icon: TalentCompassIcon, unlocked: true },
    { id: 3, title: 'تمرکز ۳ روزه', desc: 'سه روز متوالی حضور و یادگیری در پنل', Icon: EntrepreneurGrowthIcon, unlocked: true },
    { id: 4, title: 'فاتح کارگاه', desc: 'ارسال اولین تکلیف عملی دوره', Icon: GoalFocusIcon, unlocked: false },
];

export default function GrowthGamificationCard() {
    const props = usePage<
        PageProps & {
            program_progress?: { overallPercent: number; completedStagesCount: number };
        }
    >().props;
    const completedStages = props.program_progress?.completedStagesCount ?? 0;
    const overallPercent = props.program_progress?.overallPercent ?? 0;
    const xpPoints = Math.max(150, completedStages * 120 + overallPercent * 5);

    return (
        <div className="overflow-hidden rounded-3xl border border-[var(--site-border)] bg-[var(--site-surface)] p-6 shadow-[var(--site-shadow-card)] md:p-7">
            <div className="mb-3 flex items-center justify-between text-[11px] font-black">
                <span className="text-[var(--site-text-muted)]">شاخص‌های انگیزشی و پیشرفت</span>
                <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-amber-700 dark:text-amber-300">داده آزمایشی</span>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {/* Metric 1: Streak */}
                <div className="flex items-center gap-4 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] p-4">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] text-[var(--site-accent-ink)]">
                        <VoiceConfidenceIcon className="size-6" />
                    </span>
                    <div>
                        <div className="text-xs font-black text-[var(--site-accent-ink)]">
                            تکمیل مراحل ۱۲ گانه
                        </div>
                        <strong className="text-2xl font-black text-[var(--site-text)]">
                            {formatNumber(completedStages)} از ۱۲ مرحله
                        </strong>
                        <p className="text-[0.68rem] text-[var(--site-text-muted)]">
                            بر اساس جلسات، فعالیت‌ها، تکالیف و آزمون‌ها
                        </p>
                    </div>
                </div>

                {/* Metric 2: Growth Points */}
                <div className="flex items-center gap-4 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] p-4">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] text-[var(--site-primary-ink)]">
                        <EntrepreneurGrowthIcon className="size-6" />
                    </span>
                    <div>
                        <div className="text-xs font-black text-[var(--site-primary-ink)]">
                            امتیاز رشد پیش‌نمایش
                        </div>
                        <strong className="text-2xl font-black text-[var(--site-text)] tabular-nums">
                            {formatNumber(xpPoints)} امتیاز
                        </strong>
                        <p className="text-[0.68rem] text-[var(--site-text-muted)]">
                            پیشرفت کل برنامه: {formatNumber(overallPercent)}٪
                        </p>
                    </div>
                </div>

                {/* Metric 3: Badges */}
                <div className="flex flex-col justify-between rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] p-4 sm:col-span-2 lg:col-span-1">
                    <div className="flex items-center justify-between text-xs font-bold text-[var(--site-text-muted)]">
                        <span>نشان‌های افتخار من</span>
                        <span className="font-black text-[var(--site-primary-ink)]">۳ از ۴</span>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                        {BADGES.map((b) => (
                            <div
                                key={b.id}
                                title={`${b.title}: ${b.desc}`}
                                className={`flex size-10 items-center justify-center rounded-xl border transition-colors ${
                                    b.unlocked
                                        ? 'border-[var(--site-border-strong)] bg-[var(--site-surface)] text-[var(--site-primary-ink)]'
                                        : 'border-[var(--site-border)] bg-[var(--site-surface)] text-[var(--site-text-muted)] opacity-45'
                                }`}
                            >
                                <b.Icon className="size-5" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
