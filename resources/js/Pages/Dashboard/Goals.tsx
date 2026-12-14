import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Check, CheckCircle2, ClipboardCheck, Plus, Sparkles, Target } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import {
    MansionStatusIndicator,
    MansionSurfaceCard,
    MansionThresholdHeader,
} from '@/Components/Mansion/DesignSystem';
import MansionShell from '@/Components/Mansion/MansionShell';
import MinimalGrowthMap from '@/Components/Panel/MinimalGrowthMap';
import { CANONICAL_DEMO_DOOR_STATE, CURRICULUM_STAGES } from '@/lib/curriculum';
import {
    buildMinimalGrowthMap,
    formatHumanProgressSummary,
    formatStageTangibleOutcome,
    readSessionIntroRole,
    resolveParentOrStudentPerspective,
    toPersianDigitsStr,
    type MinimalGrowthMapStageInput,
} from '@/lib/panelExperienceLogic';
import { formatNumber } from '@/lib/format';
import { addGoalToState, advanceGoalTaskInState, useDynamicAppStore } from '@/lib/dynamicAppStore';
import type { PageProps } from '@/types';

interface GoalsPageProps {
    roadmap_stages?: MinimalGrowthMapStageInput[];
    program_progress?: {
        overall_percent: number;
        completed_stages: number;
        total_stages: number;
        current_stage_number: number;
    };
}

export default function DashboardGoals() {
    const { auth, demoSession, roadmap_stages = [], program_progress } = usePage<
        PageProps & GoalsPageProps
    >().props;
    const { appState, updateAppState } = useDynamicAppStore();
    const { goals } = appState;

    const perspective = resolveParentOrStudentPerspective({
        activeDemoRole: demoSession?.activeRole,
        primaryRole: (auth?.user as any)?.primaryRole,
        userRoles: auth?.user?.roles,
        sessionRole: readSessionIntroRole(),
    });

    const [newTitle, setNewTitle] = useState('');
    const [newCategory] = useState('برنامه یک‌ساله رشد نوجوان');
    const [newDueDate, setNewDueDate] = useState('پایان همین هفته');
    const [newTotalTasks, setNewTotalTasks] = useState(5);

    const stagesToDisplay: MinimalGrowthMapStageInput[] =
        roadmap_stages.length > 0
            ? roadmap_stages
            : CURRICULUM_STAGES.map((st) => ({
                  stageNumber: st.stageNumber,
                  phaseNumber: st.phaseNumber,
                  phaseTitle: st.phaseTitle,
                  title: st.title,
                  deliverable: st.deliverable,
                  status:
                      st.stageNumber < CANONICAL_DEMO_DOOR_STATE.currentStageNumber
                          ? 'completed'
                          : st.stageNumber === CANONICAL_DEMO_DOOR_STATE.currentStageNumber
                            ? 'in_progress'
                            : 'not_started',
              }));

    const currentStageNumber =
        program_progress?.current_stage_number || CANONICAL_DEMO_DOOR_STATE.currentStageNumber;
    const growthMap = buildMinimalGrowthMap(perspective, stagesToDisplay, currentStageNumber);
    const humanSummary = formatHumanProgressSummary({
        currentStageNumber,
        stages: stagesToDisplay,
    });

    const handleAddGoal = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTitle.trim()) return;
        updateAppState((prev) => ({
            ...prev,
            goals: addGoalToState(prev.goals, newTitle, newCategory, newDueDate, newTotalTasks),
        }));
        setNewTitle('');
    };

    return (
        <MansionShell
            roomId="full_map_hall"
            currentStageNumber={currentStageNumber}
            stages={stagesToDisplay}
            testId="full-map-mansion-shell"
        >
            <Head title="تالار نقشه کامل · عمارت رشد" />

            <div className="mx-auto flex w-full max-w-5xl flex-col gap-6" data-testid="goals-roadmap-page">
                <MansionThresholdHeader
                    eyebrow={`تالار نقشه کامل · ${humanSummary.phaseProgressLabel}`}
                    title={
                        perspective === 'parent'
                            ? 'نقشه کامل مسیر رشد فرزندتان'
                            : 'نقشه کامل مسیر رشد و هدف‌گذاری من'
                    }
                    subtitle="هر مرحله خروجی عملی شفاف دارد تا بدانید پس از تکمیل آن دقیقاً چه دستاوردی آماده می‌شود."
                    statusNode={
                        <MansionStatusIndicator
                            label={humanSummary.nextGapLabel}
                            tone="copper"
                            onDark
                        />
                    }
                    actions={
                        <Link
                            href={perspective === 'parent' ? '/panel/parent' : '/dashboard'}
                            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#F5CE85]/70 bg-[#061C14] px-4 py-2 text-xs font-black text-[#FAF8F2] hover:border-[#C9652B]"
                        >
                            <span>
                                {perspective === 'parent'
                                    ? 'بازگشت به ایوان همراهی'
                                    : 'بازگشت به کارگاه مسیر'}
                            </span>
                            <ArrowLeft className="size-3.5 text-[#F5CE85]" aria-hidden />
                        </Link>
                    }
                />

                {/* Full 3-Card Minimal Growth Map (Lives exclusively on /dashboard/goals) */}
                <div data-testid="goals-full-three-cards">
                    <MinimalGrowthMap data={growthMap} />
                </div>

                {/* 12 Stages with Tangible Outcomes («پس از این مرحله: ...») */}
                <section className="space-y-3" data-testid="roadmap-stages-with-outcomes">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-base font-black text-[#0B261C]">
                            مراحل ۱۲گانه مسیر و خروجی ملموس هر مرحله
                        </h2>
                        <span className="text-xs font-extrabold text-[#0F4730]">
                            {humanSummary.phaseProgressLabel}
                        </span>
                    </div>

                    <div className="grid gap-3 md:grid-cols-2">
                        {stagesToDisplay.map((stage) => {
                            const isCompleted = stage.status === 'completed';
                            const isCurrent = stage.stageNumber === currentStageNumber && !isCompleted;
                            const tangibleOutcome = formatStageTangibleOutcome(stage);

                            return (
                                <Link
                                    key={stage.stageNumber}
                                    href={`/dashboard/courses/designing-teen-future-vip/learn/${stage.stageNumber}`}
                                    data-testid={`roadmap-stage-card-${stage.stageNumber}`}
                                    data-stage-state={isCurrent ? 'active' : 'inactive'}
                                    aria-current={isCurrent ? 'step' : undefined}
                                    className={`group flex flex-col justify-between rounded-2xl p-5 transition-colors ${
                                        isCurrent
                                            ? 'ds-active-stage-card border-2 border-[#C9652B] bg-[#0B2F22] text-[#FAF8F2]'
                                            : 'ds-inactive-stage-card border border-[#0B2F22]/30 bg-white text-[#0B261C] hover:border-[#C9652B]'
                                    }`}
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                                            <span
                                                className={
                                                    isCurrent
                                                        ? 'ds-stage-subtext text-[#F5CE85]'
                                                        : 'text-[#0F4730]'
                                                }
                                            >
                                                فاز {toPersianDigitsStr(stage.phaseNumber)} ·{' '}
                                                {stage.phaseTitle}
                                            </span>
                                            <span
                                                className={
                                                    isCompleted
                                                        ? 'inline-flex items-center gap-1 rounded-full border border-[#15543A]/40 bg-[#EBF5F0] px-2.5 py-0.5 text-[#0B261C]'
                                                        : isCurrent
                                                          ? 'ds-stage-badge rounded-full border border-[#FAF8F2] bg-[#C9652B] px-2.5 py-0.5 text-[#FAF8F2]'
                                                          : 'ds-stage-subtext text-[#163829]'
                                                }
                                            >
                                                {isCompleted && <CheckCircle2 className="size-3.5" />}
                                                {isCompleted
                                                    ? 'تکمیل‌شده'
                                                    : isCurrent
                                                      ? 'مرحله فعلی'
                                                      : `مرحله ${toPersianDigitsStr(stage.stageNumber)}`}
                                            </span>
                                        </div>

                                        <h3
                                            className={`mt-2 text-sm font-black md:text-base ${
                                                isCurrent ? 'text-[#FAF8F2]' : 'text-[#0B261C]'
                                            }`}
                                        >
                                            مرحله {toPersianDigitsStr(stage.stageNumber)}: {stage.title}
                                        </h3>

                                        <p
                                            data-testid={`stage-tangible-outcome-${stage.stageNumber}`}
                                            className={`mt-2.5 flex items-start gap-2 rounded-xl border px-3 py-2 text-xs font-bold leading-5 ${
                                                isCurrent
                                                    ? 'border-[#F5CE85]/50 bg-[#061C14] text-[#FAF8F2]'
                                                    : 'border-[#0B2F22]/25 bg-[#FAF8F2] text-[#0B261C]'
                                            }`}
                                        >
                                            <Sparkles
                                                className={`mt-0.5 size-3.5 shrink-0 ${
                                                    isCurrent ? 'text-[#F5CE85]' : 'text-[#C9652B]'
                                                }`}
                                                aria-hidden
                                            />
                                            <span>{tangibleOutcome}</span>
                                        </p>
                                    </div>

                                    <span
                                        className={`mt-3 inline-flex items-center gap-1 text-xs font-black ${
                                            isCurrent
                                                ? 'ds-stage-subtext text-[#F5CE85]'
                                                : 'text-[#0F4730]'
                                        }`}
                                    >
                                        <span>مشاهده محتوای مرحله</span>
                                        <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5 motion-reduce:transition-none" />
                                    </span>
                                </Link>
                            );
                        })}
                    </div>
                </section>

                {/* Personal Goal Tracker (Ivory Surface Cards) */}
                <section className="space-y-4">
                    <h2 className="text-base font-black text-[#0B261C]">
                        برنامه گام‌های شخصی مسیر ۱۲ مرحله‌ای
                    </h2>

                    <form
                        onSubmit={handleAddGoal}
                        className="mansion-parchment-surface space-y-4 rounded-2xl p-5"
                    >
                        <div className="flex items-center gap-2 text-sm font-black text-[#0B261C]">
                            <Plus className="size-4 text-[#C9652B]" aria-hidden />
                            <span>افزودن گام یا هدف جدید</span>
                        </div>
                        <div className="grid gap-3 md:grid-cols-3">
                            <input
                                type="text"
                                value={newTitle}
                                onChange={(e) => setNewTitle(e.target.value)}
                                placeholder="عنوان هدف (مثلاً: تکمیل تمرین‌های این هفته)..."
                                className="min-h-[44px] rounded-xl border border-[#0B2F22]/32 bg-white px-4 py-2.5 text-sm font-bold text-[#0B261C] outline-none focus:border-[#C9652B] md:col-span-2"
                            />
                            <input
                                type="text"
                                value={newDueDate}
                                onChange={(e) => setNewDueDate(e.target.value)}
                                placeholder="مهلت (مثلاً: تا پایان هفته)"
                                className="min-h-[44px] rounded-xl border border-[#0B2F22]/32 bg-white px-4 py-2.5 text-sm font-bold text-[#0B261C] outline-none focus:border-[#C9652B]"
                            />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2 text-xs font-extrabold text-[#163829]">
                                <span>تعداد گام‌ها:</span>
                                {[3, 5, 8].map((num) => (
                                    <button
                                        key={num}
                                        type="button"
                                        aria-pressed={newTotalTasks === num}
                                        onClick={() => setNewTotalTasks(num)}
                                        className={`min-h-[38px] cursor-pointer rounded-lg px-3 py-1.5 font-black transition ${
                                            newTotalTasks === num
                                                ? 'border-[1.5px] border-[#C9652B] bg-[#0B2F22] text-[#FAF8F2]'
                                                : 'border border-[#0B2F22]/30 bg-white text-[#0B261C]'
                                        }`}
                                    >
                                        {formatNumber(num)} گام
                                    </button>
                                ))}
                            </div>
                            <button
                                type="submit"
                                className="roshd-btn-emerald-cartouche inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-black"
                            >
                                <Plus className="size-4" aria-hidden />
                                <span>ثبت هدف</span>
                            </button>
                        </div>
                    </form>

                    <div className="flex flex-col gap-3">
                        {goals.length > 0 ? (
                            goals.map((goal) => {
                                const percent = goal.totalTasks
                                    ? Math.round((goal.completedTasks / goal.totalTasks) * 100)
                                    : 0;
                                return (
                                    <MansionSurfaceCard
                                        key={goal.id}
                                        className="rounded-2xl p-5"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div>
                                                <span className="text-xs font-extrabold text-[#0F4730]">
                                                    {goal.category}
                                                </span>
                                                <h3 className="mt-1 text-base font-black text-[#0B261C]">
                                                    {goal.title}
                                                </h3>
                                            </div>
                                            <MansionStatusIndicator
                                                label={goal.status === 'completed' ? 'تکمیل‌شده' : 'در حال انجام'}
                                                tone={goal.status === 'completed' ? 'emerald' : 'copper'}
                                            />
                                        </div>

                                        <div className="mt-3 flex items-center gap-3">
                                            <div className="h-2.5 flex-1 overflow-hidden rounded-full border border-[#0B2F22]/20 bg-[#F3F0E6]">
                                                <span
                                                    className="block h-full rounded-full bg-[#C9652B] transition-all"
                                                    style={{ width: `${percent}%` }}
                                                />
                                            </div>
                                            <span className="text-xs font-extrabold tabular-nums text-[#0B261C]">
                                                {formatNumber(goal.completedTasks)} از{' '}
                                                {formatNumber(goal.totalTasks)} گام
                                            </span>
                                        </div>

                                        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-xs font-extrabold text-[#163829]">
                                            <span className="inline-flex items-center gap-1">
                                                <ClipboardCheck className="size-4 text-[#0F4730]" aria-hidden />
                                                مهلت: {goal.dueDate}
                                            </span>
                                            <button
                                                type="button"
                                                disabled={goal.completedTasks >= goal.totalTasks}
                                                onClick={() =>
                                                    updateAppState((prev) => ({
                                                        ...prev,
                                                        goals: advanceGoalTaskInState(prev.goals, goal.id, 1),
                                                    }))
                                                }
                                                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1 rounded-xl border border-[#C9652B] bg-[#0B2F22] px-3.5 py-1.5 text-xs font-black text-[#FAF8F2]"
                                            >
                                                <Check className="size-3.5" aria-hidden />
                                                <span>ثبت یک گام انجام‌شده</span>
                                            </button>
                                        </div>
                                    </MansionSurfaceCard>
                                );
                            })
                        ) : (
                            <div className="mansion-parchment-surface rounded-2xl border-dashed px-5 py-12 text-center">
                                <Target className="mx-auto size-8 text-[#0F4730]" />
                                <p className="mt-3 text-sm font-bold text-[#163829]">
                                    هنوز هدف شخصی ثبت نشده است.
                                </p>
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </MansionShell>
    );
}

DashboardGoals.layout = (page: ReactNode) => page;
