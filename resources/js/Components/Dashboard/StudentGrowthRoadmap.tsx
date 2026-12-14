import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, ClipboardList, HelpCircle, PlayCircle, Sparkles } from 'lucide-react';
import { RoadmapPathIcon } from '@/Components/ui/StudioIcons';
import {
    CURRICULUM_PHASES,
    CURRICULUM_STAGES,
    PROGRAM_AGE_RANGE,
    computeProgramProgress,
    type CurriculumPhase,
    type StageWithProgress,
} from '@/lib/curriculum';
import { formatNumber } from '@/lib/format';
import type { PageProps } from '@/types';

const STATUS_BADGE: Record<StageWithProgress['status'], string> = {
    completed: 'تکمیل شده',
    in_progress: 'در حال یادگیری',
    not_started: 'شروع نشده',
};

export default function StudentGrowthRoadmap() {
    const props = usePage<
        PageProps & {
            roadmap_stages?: StageWithProgress[];
            phases?: CurriculumPhase[];
            program_progress?: {
                overallPercent?: number;
                overall_percent?: number;
                completedStagesCount?: number;
                completed_stages?: number;
                currentStageNumber?: number;
                current_stage_number?: number;
            };
        }
    >().props;

    const fallback = computeProgramProgress(CURRICULUM_STAGES, {
        completedSessionIds: [],
        completedActivityIds: [],
        submittedAssignmentIds: [],
        passedQuizIds: [],
    });

    const stages = props.roadmap_stages && props.roadmap_stages.length > 0 ? props.roadmap_stages : fallback.stages;
    const phases = props.phases && props.phases.length > 0 ? props.phases : CURRICULUM_PHASES;
    const progressPercent =
        props.program_progress?.overallPercent ??
        props.program_progress?.overall_percent ??
        fallback.overallPercent;
    const completedStagesCount =
        props.program_progress?.completedStagesCount ??
        props.program_progress?.completed_stages ??
        fallback.completedStagesCount;
    const currentStageNumber =
        props.program_progress?.currentStageNumber ??
        props.program_progress?.current_stage_number ??
        fallback.currentStageNumber;

    return (
        <div className="catalog-portal-card overflow-hidden p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--site-border)] pb-5">
                <div className="flex items-center gap-3">
                    <span className="flex size-11 items-center justify-center rounded-2xl border border-[#C89A54]/60 bg-[#0B2F22] text-[#C89A54] shadow-sm">
                        <RoadmapPathIcon className="size-6" />
                    </span>
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-base font-black text-[var(--site-text)] md:text-lg">
                                نقشه آموزشی یک‌ساله ۱۲ مرحله‌ای ({PROGRAM_AGE_RANGE})
                            </h2>
                            <span className="rounded-lg border border-[#C89A54]/60 bg-[#15543A] px-2.5 py-0.5 text-[0.68rem] font-black text-[#FFF5D9]">
                                مرحله {formatNumber(currentStageNumber)} از ۱۲
                            </span>
                            <span className="rounded-lg bg-amber-500/15 px-2 py-0.5 text-[0.65rem] font-black text-amber-700 dark:text-amber-300">
                                داده آزمایشی
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-[var(--site-text-muted)]">
                            {formatNumber(phases.length)} فاز آموزشی · {formatNumber(completedStagesCount)} مرحله از ۱۲ مرحله کامل شده است
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="text-left">
                        <span className="block text-xs font-bold text-[var(--site-text-muted)]">پیشرفت واقعی دوره</span>
                        <strong className="text-lg font-black text-[var(--site-primary-ink)] tabular-nums">
                            {formatNumber(progressPercent)}٪
                        </strong>
                    </div>
                    <div className="h-3 w-28 overflow-hidden rounded-full border border-[var(--site-border)] bg-[var(--site-card)] p-0.5">
                        <div
                            className="h-full rounded-full bg-gradient-to-l from-[#15543A] to-[#C9652B] transition-all"
                            style={{ width: `${progressPercent}%` }}
                        />
                    </div>
                </div>
            </div>

            {/* 6 Phases Quick Strip */}
            <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {phases.map((phase) => (
                    <div
                        key={phase.number}
                        className="rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] px-3.5 py-2.5 text-xs"
                    >
                        <div className="font-black text-[var(--site-primary-ink)]">
                            فاز {formatNumber(phase.number)}: {phase.title}
                        </div>
                        <div className="mt-0.5 line-clamp-1 text-[0.68rem] text-[var(--site-text-muted)]">
                            {phase.description}
                        </div>
                    </div>
                ))}
            </div>

            {/* 12 Stages Grid */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {stages.map((stage) => {
                    const isDone = stage.status === 'completed';
                    const isCurrent = stage.stageNumber === currentStageNumber && !isDone;
                    const unitDots = [
                        { label: 'جلسه', done: stage.sessionCompleted, icon: PlayCircle },
                        { label: 'فعالیت', done: stage.activityCompleted, icon: Sparkles },
                        { label: 'تکلیف', done: stage.assignmentSubmitted, icon: ClipboardList },
                        { label: 'آزمون', done: stage.quizPassed, icon: HelpCircle },
                    ];

                    return (
                        <Link
                            key={stage.stageNumber}
                            href={`/dashboard/courses/designing-teen-future-vip/learn/${stage.stageNumber}`}
                            className={`catalog-card-lesson group relative flex flex-col justify-between p-4 transition-all hover:-translate-y-0.5 ${
                                isCurrent
                                    ? 'ring-2 ring-[#C9652B]'
                                    : isDone
                                      ? 'ring-1 ring-[#15543A]/60'
                                      : ''
                            }`}
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <span
                                        className={`flex size-8 shrink-0 items-center justify-center rounded-xl text-xs font-black ${
                                            isDone
                                                ? 'bg-[#15543A] text-[#FFF5D9] border border-[#C89A54]/60'
                                                : isCurrent
                                                  ? 'bg-[#C9652B] text-[#FFF5D9] border border-[#C89A54]'
                                                  : 'border border-[var(--site-border)] bg-[var(--site-surface)] text-[var(--site-text-muted)]'
                                        }`}
                                    >
                                        {isDone ? <CheckCircle2 className="size-4" /> : formatNumber(stage.stageNumber)}
                                    </span>
                                    <span
                                        className={`rounded-lg px-2 py-0.5 text-[0.62rem] font-black ${
                                            isDone
                                                ? 'bg-[#15543A]/15 text-[var(--site-primary-ink)]'
                                                : isCurrent
                                                  ? 'bg-[#C9652B]/15 text-[#C9652B]'
                                                  : 'bg-[var(--site-surface)] text-[var(--site-text-muted)]'
                                        }`}
                                    >
                                        {STATUS_BADGE[stage.status]} · {formatNumber(stage.progressPercent)}٪
                                    </span>
                                </div>

                                <div className="mt-2.5 text-[0.65rem] font-bold text-[var(--site-primary-ink)]">
                                    فاز {formatNumber(stage.phaseNumber)} · {stage.phaseTitle}
                                </div>
                                <h3 className="mt-1 text-sm font-black text-[var(--site-text)] group-hover:text-[var(--site-primary-ink)]">
                                    {formatNumber(stage.stageNumber)}. {stage.title}
                                </h3>
                                <p className="mt-1 line-clamp-2 text-[0.68rem] leading-5 text-[var(--site-text-muted)]">
                                    خروجی: {stage.deliverable}
                                </p>
                            </div>

                            <div className="mt-3 border-t border-[var(--site-border)] pt-3">
                                <div className="grid grid-cols-4 gap-1">
                                    {unitDots.map((u) => (
                                        <span
                                            key={u.label}
                                            className={`inline-flex items-center justify-center gap-0.5 rounded-lg px-1 py-1 text-[0.6rem] font-bold ${
                                                u.done
                                                    ? 'bg-[#15543A]/15 text-[var(--site-primary-ink)]'
                                                    : 'bg-[var(--site-surface)] text-[var(--site-text-muted)]'
                                            }`}
                                        >
                                            <u.icon className="size-2.5 shrink-0" />
                                            <span>{u.label}</span>
                                        </span>
                                    ))}
                                </div>
                                <div className="mt-2.5 flex items-center justify-between text-[0.65rem] font-black text-[var(--site-primary-ink)]">
                                    <span>ورود به مرحله</span>
                                    <ArrowLeft className="size-3 transition-transform group-hover:-translate-x-1" />
                                </div>
                            </div>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}
