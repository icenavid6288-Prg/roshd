import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    Bell,
    Bookmark,
    CalendarDays,
    CheckCircle2,
    Compass,
    ExternalLink,
    HeartHandshake,
    Paperclip,
    ShieldAlert,
    Users,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import {
    MansionCoachMessageBar,
    MansionStatusIndicator,
    MansionSurfaceCard,
    MansionThresholdHeader,
} from '@/Components/Mansion/DesignSystem';
import MansionBeforeNowNextArc from '@/Components/Mansion/MansionBeforeNowNextArc';
import MansionShell from '@/Components/Mansion/MansionShell';
import RoomSecondLayerDrawer from '@/Components/Mansion/RoomSecondLayerDrawer';
import CalmRemindersCenter from '@/Components/Panel/CalmRemindersCenter';
import { CANONICAL_DEMO_DOOR_STATE, type UnifiedScheduleItem } from '@/lib/curriculum';
import { formatDate, formatNumber } from '@/lib/format';
import { buildParentVerandaModel } from '@/lib/mansionLogic';
import {
    getCorridorDoorMeta,
    readFuturePortfolioIds,
    type CorridorDoorMeta,
} from '@/lib/mansionRooms';
import type { StartingPointResultEntity } from '@/lib/sharedMansionContract';
import {
    DELIVERABLE_STATUS_META,
    normalizeDeliverableStatus,
    type ParentDeliverableSummaryItem,
} from '@/lib/deliverablePipeline';
import {
    DEFAULT_IN_APP_REMINDER_PREFERENCES,
    type DashboardAssignmentLike,
    type DashboardSessionLike,
    type InAppReminderPreferences,
    type MinimalGrowthMapStageInput,
} from '@/lib/panelExperienceLogic';
import type { PageProps } from '@/types';

interface ChildStats {
    courses: number;
    average_progress: number;
    pending_assignments: number;
    certificates: number;
    upcoming_sessions: number;
    active_goals: number;
}

interface Child {
    id: number;
    name?: string | null;
    avatar?: string | null;
    grade?: string | null;
    school?: string | null;
    stats: ChildStats;
    url: string;
}

interface ParentDashboardProps {
    profile: { name: string; relation?: string | null };
    children: Child[];
    selected_child_id?: number | null;
    stats: {
        children_count: number;
        courses_count: number;
        average_progress: number;
        pending_assignments: number;
        certificates: number;
        upcoming_sessions: number;
    };
    child_assignments?: DashboardAssignmentLike[];
    child_deliverables_summary?: ParentDeliverableSummaryItem[];
    child_sessions?: DashboardSessionLike[];
    child_unified_schedule?: UnifiedScheduleItem[];
    child_roadmap_stages?: MinimalGrowthMapStageInput[];
    child_program_progress?: {
        overall_percent: number;
        completed_stages: number;
        total_stages: number;
        current_stage_number: number;
    } | null;
    child_attendance_rate?: number;
    completed_reminder_ids?: string[];
    in_app_reminder_prefs?: InAppReminderPreferences;
    current_door_meta?: CorridorDoorMeta;
    portfolio_stage_ids?: number[];
    starting_point?: StartingPointResultEntity | null;
}

export default function ParentDashboard() {
    const {
        children = [],
        selected_child_id,
        stats,
        child_assignments = [],
        child_deliverables_summary = [],
        child_sessions = [],
        child_unified_schedule = [],
        child_roadmap_stages = [],
        child_program_progress,
        child_attendance_rate = 90,
        completed_reminder_ids = [],
        in_app_reminder_prefs = DEFAULT_IN_APP_REMINDER_PREFERENCES,
        current_door_meta,
        portfolio_stage_ids = [],
        starting_point = null,
    } = usePage<PageProps & ParentDashboardProps>().props;

    const [selectedChild, setSelectedChild] = useState<number | null>(
        selected_child_id ?? children[0]?.id ?? null
    );
    const [secondLayerTab, setSecondLayerTab] = useState<'followup' | 'children' | null>(null);

    const activeChild = children.find((c) => c.id === selectedChild) || children[0] || null;
    const currentStageNumber =
        child_program_progress?.current_stage_number ||
        CANONICAL_DEMO_DOOR_STATE.currentStageNumber;

    const childProgressPercent =
        child_program_progress?.overall_percent ??
        activeChild?.stats.average_progress ??
        stats.average_progress;

    const veranda = buildParentVerandaModel({
        childName: activeChild?.name,
        childGrade: activeChild?.grade,
        childId: activeChild?.id,
        hasLinkedChild: children.length > 0,
        overallProgressPercent: childProgressPercent,
        attendanceRate: child_attendance_rate,
        currentStageNumber,
        stages: child_roadmap_stages,
        assignments: child_assignments,
        sessions: child_sessions,
        unifiedSchedule: child_unified_schedule,
    });

    const activeDoorMeta = current_door_meta || getCorridorDoorMeta(currentStageNumber);
    const syncedPortfolioIds = Array.from(
        new Set([...(portfolio_stage_ids || []), ...readFuturePortfolioIds()])
    ).sort((a, b) => a - b);

    const lampIcon =
        veranda.lamp.tone === 'emerald'
            ? CheckCircle2
            : veranda.lamp.tone === 'amber'
              ? AlertCircle
              : ShieldAlert;

    const parentDeliverables: ParentDeliverableSummaryItem[] =
        child_deliverables_summary.length > 0
            ? child_deliverables_summary
            : child_assignments.map((item) => {
                  const statusKey = item.status_key || normalizeDeliverableStatus(item.status);
                  const meta = DELIVERABLE_STATUS_META[statusKey];
                  return {
                      id: item.id,
                      stageNumber: item.stage_number || item.lesson_id || 1,
                      title: item.title,
                      content: item.content || '',
                      submittedAt: item.submitted_at || 'ثبت‌شده',
                      statusKey,
                      statusLabel: item.status_label || meta.label,
                      statusTone: meta.tone,
                      feedback: item.feedback ?? null,
                      nextStep: item.next_step ?? null,
                      attachmentName: item.attachment_name ?? null,
                      attachmentUrl: item.attachment_url ?? null,
                      externalUrl: item.external_url ?? null,
                      isDemoData: Boolean(item.is_demo_data),
                  };
              });

    return (
        <MansionShell
            roomId="parent_veranda"
            currentStageNumber={currentStageNumber}
            stages={child_roadmap_stages}
            testId="parent-mansion-shell"
        >
            <Head title="ایوان همراهی · عمارت رشد" />

            <div
                className="mx-auto flex w-full max-w-4xl flex-col gap-4 sm:gap-5"
                data-testid="parent-role-dashboard"
            >
                {/* 1. Single Visual Path: Before / Now / Next */}
                <MansionBeforeNowNextArc path={veranda.path} />

                {/* 2. Deep Emerald Portal Threshold Focus Header */}
                <MansionThresholdHeader
                    testId="parent-primary-action-card"
                    eyebrow={`ایوان همراهی (حالت نمایشی — داده‌ی نمونه) · ${veranda.childName}`}
                    statusNode={
                        <div
                            data-testid="parent-growth-lamp"
                            data-lamp-level={veranda.lamp.level}
                        >
                            <MansionStatusIndicator
                                label={`چراغ وضعیت رشد: ${veranda.lamp.label}`}
                                tone={veranda.lamp.tone}
                                icon={lampIcon}
                                onDark
                            />
                        </div>
                    }
                    title={veranda.lamp.summary}
                    actions={
                        activeChild ? (
                            <Link
                                href={veranda.primaryCtaHref}
                                data-testid="parent-primary-cta"
                                className="roshd-btn-primary inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-black"
                            >
                                <span>{veranda.primaryCtaLabel}</span>
                                <ArrowLeft className="size-4" aria-hidden />
                            </Link>
                        ) : (
                            <button
                                type="button"
                                data-testid="parent-primary-cta"
                                onClick={() => setSecondLayerTab('children')}
                                className="roshd-btn-primary inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-black"
                            >
                                <span>{veranda.primaryCtaLabel}</span>
                                <ArrowLeft className="size-4" aria-hidden />
                            </button>
                        )
                    }
                >
                    <div className="flex flex-col justify-between gap-4 border-t border-[#FAF8F2]/12 pt-4 sm:flex-row sm:items-center">
                        <p
                            data-testid="parent-weekly-event"
                            className="inline-flex items-center gap-2 rounded-xl border border-[#C89A54]/30 bg-[#061C14]/55 px-3.5 py-2 text-xs font-bold leading-6 text-[#FAF8F2]"
                        >
                            <CalendarDays
                                className="size-4 shrink-0 text-[#E2BC7D]"
                                aria-hidden
                            />
                            <span>اتفاق این هفته: {veranda.weeklyEventLabel}</span>
                        </p>

                        <div className="flex flex-wrap items-center gap-4 text-xs">
                            <button
                                type="button"
                                data-testid="parent-open-followup-drawer"
                                onClick={() => setSecondLayerTab('followup')}
                                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 font-bold text-[#FAF8F2]/90 underline-offset-4 hover:text-[#E2BC7D] hover:underline"
                            >
                                <Bell className="size-3.5 text-[#E2BC7D]" aria-hidden />
                                <span>برنامه هفته و یادآوری‌ها</span>
                            </button>
                            <button
                                type="button"
                                data-testid="parent-open-children-drawer"
                                onClick={() => setSecondLayerTab('children')}
                                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 font-bold text-[#E2BC7D] underline-offset-4 hover:text-[#FAF8F2] hover:underline"
                            >
                                <Users className="size-3.5" aria-hidden />
                                <span>مدیریت فرزندان متصل</span>
                            </button>
                        </div>
                    </div>
                </MansionThresholdHeader>

                {/* 3. Shared Bright Ivory Coach Message Bar */}
                <MansionCoachMessageBar
                    testId="today-coach-bar"
                    author={
                        veranda.coachMessageAuthor.includes('نمایشی')
                            ? veranda.coachMessageAuthor
                            : `${veranda.coachMessageAuthor} (نمونهٔ نمایشی)`
                    }
                    message={veranda.coachMessageText}
                    actionLabel="برنامه هفته"
                    onActionClick={() => setSecondLayerTab('followup')}
                />

                {/* 4. Five Calm Parent Pillars (پیشرفت بدون رتبه، خروجی و پرونده آینده، حمایت به‌جای کنترل، جلسه والدین، پیام کوچ) */}
                <section
                    aria-label="بخش‌های ایوان همراهی والدین"
                    data-testid="parent-five-pillars"
                    className="grid gap-4 md:grid-cols-2"
                >
                    {/* Pillar 1: Non-competitive Growth Progress */}
                    <MansionSurfaceCard className="rounded-3xl p-5">
                        <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#0B2F22]">
                                <Compass className="size-4 text-[#C9652B]" aria-hidden />
                                <span>۱. پیشرفت بدون رتبه و مقایسه</span>
                            </span>
                            <MansionStatusIndicator label="بدون مقایسه با هم‌سالان" tone="emerald" />
                        </div>
                        <p className="mt-2.5 text-xs leading-6 text-[#274639]">
                            فرزندتان اکنون در{' '}
                            <strong className="font-black text-[#0B261C]">
                                {activeDoorMeta.doorLabel} ({child_roadmap_stages.find((s) => s.stageNumber === currentStageNumber)?.title || veranda.path.now.title})
                            </strong>{' '}
                            قرار دارد. پیشرفت بر اساس ساخت خروجی‌های واقعی سنجیده می‌شود، نه نمره یا رتبه‌بندی عددی.
                        </p>
                        <div className="mt-3 grid grid-cols-6 gap-1.5">
                            {Array.from({ length: 12 }, (_, idx) => idx + 1).map((num) => {
                                const stage = child_roadmap_stages.find((s) => s.stageNumber === num);
                                const done = stage?.status === 'completed';
                                const active = num === currentStageNumber;
                                return (
                                    <Link
                                        key={num}
                                        href={`/curriculum-roadmap?stage=${num}`}
                                        className={`flex min-h-[34px] items-center justify-center rounded-lg border text-[11px] font-black ${
                                            active
                                                ? 'border-[#C9652B] bg-[#0B2F22] text-[#FAF8F2]'
                                                : done
                                                  ? 'border-[#15543A]/40 bg-[#E6F4EC] text-[#0B261C]'
                                                  : 'border-[#0B2F22]/15 bg-[#FAF8F2] text-[#274639]'
                                        }`}
                                    >
                                        در {formatNumber(num)}
                                    </Link>
                                );
                            })}
                        </div>
                    </MansionSurfaceCard>

                    {/* Pillar 2: Support Instead of Control Guide */}
                    <MansionSurfaceCard className="rounded-3xl p-5">
                        <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#0B2F22]">
                                <HeartHandshake className="size-4 text-[#C9652B]" aria-hidden />
                                <span>۳. راهنمای حمایت به‌جای کنترل‌گری</span>
                            </span>
                            <span className="text-[11px] font-black text-[#9E4718]">
                                در {formatNumber(currentStageNumber)}
                            </span>
                        </div>
                        <div className="mt-3 grid gap-2.5">
                            <div className="rounded-xl border border-[#15543A]/20 bg-[#E6F4EC]/70 p-3 text-xs leading-6 text-[#0B261C]">
                                <strong className="block font-black text-[#15543A]">
                                    حمایت مؤثر خانواده در این مرحله:
                                </strong>
                                {activeDoorMeta.parentRole}
                            </div>
                            <div className="rounded-xl border border-[#C9652B]/25 bg-[#FAF8F2] p-3 text-xs leading-6 text-[#274639]">
                                <strong className="block font-black text-[#9E4718]">
                                    پرهیز از کنترل‌گری:
                                </strong>
                                به‌جای پیگیری نتیجه با یادآوری مکرر، فقط دربارهٔ پرسش محوری این در («{activeDoorMeta.question}») شنونده باشید.
                            </div>
                        </div>
                    </MansionSurfaceCard>

                    {/* Pillar 3: Recent Outputs & Future Portfolio (No scores/ranks/confidential notes) */}
                    <MansionSurfaceCard testId="parent-deliverables-card" className="rounded-3xl p-5">
                        <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#0B2F22]">
                                <Bookmark className="size-4 text-[#C9652B]" aria-hidden />
                                <span>۲. خروجی‌های تازه و پروندهٔ آینده (دادهٔ نمایشی)</span>
                            </span>
                            <span className="text-xs font-black text-[#15543A]">
                                {formatNumber(syncedPortfolioIds.length)} مورد نشان‌شده
                            </span>
                        </div>
                        {starting_point && (
                            <div className="mt-2.5 rounded-xl border border-[#C89A54]/45 bg-[#F5F0E3] px-3 py-2 text-xs text-[#0B261C]">
                                <strong className="font-black">پیشنهاد ذخیرهٔ نقطهٔ شروع: </strong>
                                {starting_point.practicalActionTitle} (در {formatNumber(starting_point.primaryDoorNumber)})
                            </div>
                        )}
                        <div className="mt-3 space-y-2.5">
                            {parentDeliverables.slice(0, 4).map((item) => (
                                <div
                                    key={item.id}
                                    data-testid={`parent-deliverable-item-${item.id}`}
                                    className="rounded-xl border border-[#0B2F22]/12 bg-[#FAF8F2] p-3 text-xs"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <strong className="truncate font-black text-[#0B261C]">
                                            درِ {formatNumber(item.stageNumber)} · {item.title}
                                        </strong>
                                        <MansionStatusIndicator
                                            label={item.statusLabel}
                                            tone={item.statusTone}
                                        />
                                    </div>
                                    {item.feedback && (
                                        <p className="mt-1.5 leading-5 text-[#163829]">
                                            <strong className="font-black text-[#0B2F22]">
                                                خلاصه بازخورد کوچ:{' '}
                                            </strong>
                                            {item.feedback}
                                        </p>
                                    )}
                                    {item.nextStep && (
                                        <p className="mt-1 leading-5 text-[#7A2E0E]">
                                            <strong className="font-black">قدم بعدی: </strong>
                                            {item.nextStep}
                                        </p>
                                    )}
                                    {(item.attachmentUrl || item.externalUrl) && (
                                        <div className="mt-2 flex flex-wrap items-center gap-2">
                                            {item.attachmentUrl && (
                                                <a
                                                    href={item.attachmentUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1 rounded-lg border border-[#0B2F22]/20 bg-white px-2.5 py-1 text-[11px] font-black text-[#0B2F22] hover:border-[#C9652B]"
                                                >
                                                    <Paperclip className="size-3 text-[#C9652B]" aria-hidden />
                                                    <span>{item.attachmentName || 'فایل خروجی'}</span>
                                                </a>
                                            )}
                                            {item.externalUrl && (
                                                <a
                                                    href={item.externalUrl}
                                                    target="_blank"
                                                    rel="noreferrer noopener"
                                                    className="inline-flex items-center gap-1 rounded-lg border border-[#15543A]/25 bg-white px-2.5 py-1 text-[11px] font-black text-[#15543A] hover:border-[#C9652B]"
                                                >
                                                    <ExternalLink className="size-3" aria-hidden />
                                                    <span>لینک خروجی</span>
                                                </a>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                            {parentDeliverables.length === 0 && (
                                <p className="rounded-xl border border-dashed border-[#0B2F22]/20 bg-[#FAF8F2] p-3 text-xs text-[#274639]">
                                    خروجی تازه‌ای هنوز ثبت نشده است.
                                </p>
                            )}
                        </div>
                    </MansionSurfaceCard>

                    {/* Pillar 4 & 5: Parent Sessions + Public Coach Summary */}
                    <MansionSurfaceCard className="rounded-3xl p-5">
                        <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#0B2F22]">
                                <CalendarDays className="size-4 text-[#C9652B]" aria-hidden />
                                <span>۴. جلسهٔ والدین · ۵. پیام عمومی کوچ</span>
                            </span>
                            <Link href="/dashboard/calendar" className="text-xs font-black text-[#15543A] hover:underline">
                                تقویم ←
                            </Link>
                        </div>
                        <div className="mt-3 space-y-2">
                            {child_sessions.slice(0, 2).map((session) => (
                                <div
                                    key={session.id}
                                    className="rounded-xl border border-[#0B2F22]/12 bg-[#FAF8F2] p-3 text-xs"
                                >
                                    <div className="flex items-center justify-between gap-2 font-black text-[#0B261C]">
                                        <span>{session.title || 'جلسهٔ همراهی و گزارش عمومی'}</span>
                                        <span className="text-[#15543A]">
                                            {session.scheduled_at ? formatDate(session.scheduled_at) : 'تعیین‌نشده / نمونهٔ نمایشی'}
                                        </span>
                                    </div>
                                    {session.public_summary && (
                                        <p className="mt-1 leading-6 text-[#274639]">
                                            {session.public_summary}
                                        </p>
                                    )}
                                </div>
                            ))}
                            <p className="text-[11px] font-bold text-[#445C4F]">
                                یادداشت‌های محرمانهٔ نوجوان نزد کوچ محرمانه می‌ماند و تنها خلاصهٔ عمومی و راهنمای همراهی اینجا نمایش داده می‌شود.
                            </p>
                        </div>
                    </MansionSurfaceCard>
                </section>
            </div>

            {/* Second Layer inside Parent Veranda */}
            <RoomSecondLayerDrawer
                open={secondLayerTab !== null}
                onClose={() => setSecondLayerTab(null)}
                title={
                    secondLayerTab === 'children'
                        ? 'فرزندان متصل و اتصال حساب جدید'
                        : 'جزئیات همراهی هفته، پیام‌ها و یادآوری‌ها'
                }
                subtitle="جزئیات کامل بدون شلوغ‌کردن فضای اصلی ایوان همراهی"
            >
                <div className="space-y-6">
                    <div className="flex gap-2 border-b border-[#0B2F22]/20 pb-3">
                        <button
                            type="button"
                            onClick={() => setSecondLayerTab('followup')}
                            className={`min-h-[38px] cursor-pointer rounded-xl px-4 text-xs font-black transition-colors ${
                                secondLayerTab === 'followup'
                                    ? 'border-[1.5px] border-[#C9652B] bg-[#0B2F22] text-[#FAF8F2]'
                                    : 'border border-[#0B2F22]/30 bg-white text-[#0B261C] hover:border-[#C9652B]'
                            }`}
                        >
                            یادآوری‌ها و برنامه هفته
                        </button>
                        <button
                            type="button"
                            onClick={() => setSecondLayerTab('children')}
                            className={`min-h-[38px] cursor-pointer rounded-xl px-4 text-xs font-black transition-colors ${
                                secondLayerTab === 'children'
                                    ? 'border-[1.5px] border-[#C9652B] bg-[#0B2F22] text-[#FAF8F2]'
                                    : 'border border-[#0B2F22]/30 bg-white text-[#0B261C] hover:border-[#C9652B]'
                            }`}
                        >
                            مدیریت فرزندان ({formatNumber(children.length)})
                        </button>
                    </div>

                    {secondLayerTab === 'children' ? (
                        <div className="space-y-5">
                            <LinkChildForm />

                            {children.length > 0 ? (
                                <div className="grid gap-4 md:grid-cols-2">
                                    {children.map((child) => (
                                        <div
                                            key={child.id}
                                            className={`rounded-xl border bg-white p-4 transition-colors ${
                                                selectedChild === child.id
                                                    ? 'border-[1.5px] border-[#C9652B]'
                                                    : 'border-[#0B2F22]/25'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between gap-3">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedChild(child.id);
                                                        window.dispatchEvent(
                                                            new CustomEvent('parent-child-selected', {
                                                                detail: child.id,
                                                            })
                                                        );
                                                    }}
                                                    className="cursor-pointer text-right"
                                                >
                                                    <strong className="block text-sm font-black text-[#0B261C]">
                                                        {child.name ?? 'فرزند'}
                                                    </strong>
                                                    <span className="text-xs font-bold text-[#163829]">
                                                        {[child.grade, child.school]
                                                            .filter(Boolean)
                                                            .join(' · ') || '—'}
                                                    </span>
                                                </button>

                                                <Link
                                                    href={child.url}
                                                    className="text-xs font-black text-[#0B2F22] hover:text-[#9E4718] hover:underline"
                                                >
                                                    گزارش کامل ←
                                                </Link>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="rounded-xl border border-dashed border-[#0B2F22]/30 bg-white px-5 py-10 text-center">
                                    <Users className="mx-auto size-8 text-[#0B2F22]" />
                                    <h3 className="mt-3 text-sm font-black text-[#0B261C]">
                                        هنوز فرزندی به حساب شما متصل نشده است
                                    </h3>
                                    <p className="mx-auto mt-1 max-w-md text-xs font-bold leading-6 text-[#163829]">
                                        از فرم بالا شماره موبایل فرزند را ثبت کنید یا با مرکز رشد هماهنگ نمایید.
                                    </p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <CalmRemindersCenter
                            unifiedSchedule={child_unified_schedule}
                            assignments={child_assignments}
                            sessions={child_sessions}
                            initialCompletedIds={completed_reminder_ids}
                            initialPreferences={in_app_reminder_prefs}
                            compactLimit={6}
                            title="یادآوری‌های پیش‌رو و پیام‌های کوچ"
                        />
                    )}
                </div>
            </RoomSecondLayerDrawer>
        </MansionShell>
    );
}

function LinkChildForm() {
    const form = useForm({ phone: '', grade: '', school: '' });
    return (
        <form
            className="grid gap-3 rounded-xl border border-[#0B2F22]/12 bg-white p-4 md:grid-cols-[1fr_8rem_1fr_auto]"
            onSubmit={(event) => {
                event.preventDefault();
                form.post('/panel/parent/children', {
                    preserveScroll: true,
                    onSuccess: () => form.reset(),
                });
            }}
        >
            <input
                dir="ltr"
                value={form.data.phone}
                onChange={(event) => form.setData('phone', event.target.value)}
                placeholder="09xxxxxxxxx"
                className="min-h-[42px] rounded-xl border border-[#0B2F22]/15 bg-[#FAF8F2] px-3 py-2 text-xs text-[#13221A] outline-none focus:border-[#C9652B]"
            />
            <input
                value={form.data.grade}
                onChange={(event) => form.setData('grade', event.target.value)}
                placeholder="پایه"
                className="min-h-[42px] rounded-xl border border-[#0B2F22]/15 bg-[#FAF8F2] px-3 py-2 text-xs text-[#13221A] outline-none focus:border-[#C9652B]"
            />
            <input
                value={form.data.school}
                onChange={(event) => form.setData('school', event.target.value)}
                placeholder="مدرسه"
                className="min-h-[42px] rounded-xl border border-[#0B2F22]/15 bg-[#FAF8F2] px-3 py-2 text-xs text-[#13221A] outline-none focus:border-[#C9652B]"
            />
            <button
                type="submit"
                disabled={form.processing}
                className="roshd-btn-emerald-cartouche min-h-[42px] cursor-pointer rounded-xl px-4 py-2 text-xs font-black"
            >
                اتصال فرزند
            </button>
            {form.errors.phone && (
                <p className="text-xs font-bold text-red-600 md:col-span-4">{form.errors.phone}</p>
            )}
        </form>
    );
}

ParentDashboard.layout = (page: ReactNode) => page;
