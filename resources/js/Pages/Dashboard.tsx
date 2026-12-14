import { Suspense, lazy, useEffect, useState, type ReactNode } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    Bell,
    Bookmark,
    CalendarDays,
    CheckCircle2,
    ClipboardList,
    Compass,
    DoorOpen,
    ExternalLink,
    FolderKanban,
    MessageCircleHeart,
    Paperclip,
    ShieldAlert,
    Sparkles,
} from 'lucide-react';
import {
    MansionAssignmentRow,
    MansionCoachMessageBar,
    MansionStatusIndicator,
    MansionSurfaceCard,
    MansionThresholdHeader,
} from '@/Components/Mansion/DesignSystem';
import DeliverableUploadCard from '@/Components/Panel/DeliverableUploadCard';
import {
    DELIVERABLE_STATUS_META,
    normalizeDeliverableStatus,
} from '@/lib/deliverablePipeline';
import MansionShell from '@/Components/Mansion/MansionShell';
import MansionBeforeNowNextArc from '@/Components/Mansion/MansionBeforeNowNextArc';
import RoomSecondLayerDrawer from '@/Components/Mansion/RoomSecondLayerDrawer';
const FirstLoginWelcomeOverlay = lazy(() => import('@/Components/Dashboard/FirstLoginWelcomeOverlay'));
import CalmRemindersCenter from '@/Components/Panel/CalmRemindersCenter';
import {
    markFirstLoginWelcomeSeen,
    shouldShowFirstLoginWelcome,
} from '@/lib/firstLoginWelcomeLogic';
import { CANONICAL_DEMO_DOOR_STATE } from '@/lib/curriculum';
import {
    buildParentVerandaModel,
    buildStudentWorkshopModel,
} from '@/lib/mansionLogic';
import {
    DEFAULT_IN_APP_REMINDER_PREFERENCES,
    readSessionIntroRole,
    resolveParentOrStudentPerspective,
    separateEnrolledAndDiscoverCourses,
    type DashboardAssignmentLike,
    type DashboardSessionLike,
    type InAppReminderPreferences,
    type MinimalGrowthMapStageInput,
    type PanelCourseLike,
    type PanelPerspectiveRole,
} from '@/lib/panelExperienceLogic';
import type { UnifiedScheduleItem } from '@/lib/curriculum';
import {
    getCorridorDoorMeta,
    readFuturePortfolioIds,
    type CorridorDoorMeta,
} from '@/lib/mansionRooms';
import { formatDate, formatNumber } from '@/lib/format';
import { vibrate } from '@/lib/haptics';
import type { StartingPointResultEntity } from '@/lib/sharedMansionContract';
import type { PageProps } from '@/types';

interface DashboardProps {
    onboarding_incomplete?: boolean;
    profile: { name: string; avatar?: string | null; role: string; grade?: string; age?: number };
    stats: {
        courses_count: number;
        average_progress: number;
        active_goals: number;
        upcoming_sessions: number;
    };
    program_progress?: {
        overall_percent: number;
        completed_stages: number;
        total_stages: number;
        current_stage_number: number;
    };
    roadmap_stages?: MinimalGrowthMapStageInput[];
    courses: PanelCourseLike[];
    sessions: DashboardSessionLike[];
    assignments: DashboardAssignmentLike[];
    unified_schedule?: UnifiedScheduleItem[];
    attendance_summary?: {
        total: number;
        present_in_person: number;
        present_online: number;
        late: number;
        absent: number;
        attendanceRate: number;
    };
    parent_focus_props?: {
        selected_child_id?: number | null;
        children?: Array<{
            id: number;
            name?: string | null;
            grade?: string | null;
            stats: { average_progress: number; attendance_rate?: number };
        }>;
        child_assignments?: DashboardAssignmentLike[];
        child_sessions?: DashboardSessionLike[];
        child_unified_schedule?: UnifiedScheduleItem[];
        child_roadmap_stages?: MinimalGrowthMapStageInput[];
        child_program_progress?: {
            overall_percent: number;
            current_stage_number: number;
        } | null;
        child_attendance_rate?: number;
    };
    completed_reminder_ids?: string[];
    in_app_reminder_prefs?: InAppReminderPreferences;
    current_door_meta?: CorridorDoorMeta;
    portfolio_stage_ids?: number[];
    starting_point?: StartingPointResultEntity | null;
}

export default function Dashboard() {
    const {
        auth,
        demoSession,
        onboarding_incomplete,
        profile,
        stats,
        program_progress,
        roadmap_stages = [],
        courses = [],
        sessions = [],
        assignments = [],
        unified_schedule = [],
        attendance_summary,
        parent_focus_props,
        completed_reminder_ids = [],
        in_app_reminder_prefs = DEFAULT_IN_APP_REMINDER_PREFERENCES,
        current_door_meta,
        portfolio_stage_ids = [],
        starting_point = null,
    } = usePage<PageProps & DashboardProps>().props;

    const [perspective, setPerspective] = useState<PanelPerspectiveRole>(() =>
        resolveParentOrStudentPerspective({
            activeDemoRole: demoSession?.activeRole,
            primaryRole: (auth?.user as any)?.primaryRole,
            userRoles: auth?.user?.roles,
            sessionRole: demoSession?.activeRole ? null : readSessionIntroRole(),
        })
    );
    const [secondLayerTab, setSecondLayerTab] = useState<'details' | 'reminders' | null>(null);

    useEffect(() => {
        setPerspective(
            resolveParentOrStudentPerspective({
                activeDemoRole: demoSession?.activeRole,
                primaryRole: (auth?.user as any)?.primaryRole,
                userRoles: auth?.user?.roles,
                sessionRole: demoSession?.activeRole ? null : readSessionIntroRole(),
            })
        );
    }, [demoSession?.activeRole, (auth?.user as any)?.primaryRole, auth?.user?.roles]);

    const [showWelcomeOverlay, setShowWelcomeOverlay] = useState<boolean>(() => {
        if (typeof window === 'undefined' || demoSession?.isDemoMode) return false;
        return shouldShowFirstLoginWelcome({
            userId: auth?.user?.id,
            isFirstLogin: auth?.user?.is_first_login,
            search: window.location.search,
            storage: window.localStorage,
        });
    });

    useEffect(() => {
        const handleReplay = () => setShowWelcomeOverlay(true);
        window.addEventListener('roshd:replay-dashboard-welcome', handleReplay);
        return () => window.removeEventListener('roshd:replay-dashboard-welcome', handleReplay);
    }, []);

    const handleCompleteWelcome = () => {
        vibrate();
        if (typeof window !== 'undefined') {
            markFirstLoginWelcomeSeen(auth?.user?.id, window.localStorage);
        }
        fetch('/api/dashboard/welcome-seen', { method: 'POST' }).catch(() => {});
        setShowWelcomeOverlay(false);
    };

    const { enrolledCourses } = separateEnrolledAndDiscoverCourses(courses);

    const currentStageNumber =
        perspective === 'parent'
            ? parent_focus_props?.child_program_progress?.current_stage_number ||
              program_progress?.current_stage_number ||
              CANONICAL_DEMO_DOOR_STATE.currentStageNumber
            : program_progress?.current_stage_number ||
              CANONICAL_DEMO_DOOR_STATE.currentStageNumber;

    const activeStages =
        perspective === 'parent'
            ? parent_focus_props?.child_roadmap_stages || roadmap_stages
            : roadmap_stages;

    const activeSchedule =
        perspective === 'parent'
            ? parent_focus_props?.child_unified_schedule || unified_schedule
            : unified_schedule;

    const activeAssignments =
        perspective === 'parent'
            ? parent_focus_props?.child_assignments || assignments
            : assignments;

    const activeSessions =
        perspective === 'parent'
            ? parent_focus_props?.child_sessions || sessions
            : sessions;

    const primaryChild = parent_focus_props?.children?.[0];

    const studentWorkshop = buildStudentWorkshopModel({
        currentStageNumber,
        stages: roadmap_stages,
        assignments,
        sessions,
        unifiedSchedule: unified_schedule,
    });

    const parentVeranda = buildParentVerandaModel({
        childName: primaryChild?.name || profile.name,
        childGrade: primaryChild?.grade || profile.grade,
        childId: parent_focus_props?.selected_child_id || primaryChild?.id,
        hasLinkedChild: Boolean(primaryChild || parent_focus_props?.selected_child_id),
        overallProgressPercent:
            parent_focus_props?.child_program_progress?.overall_percent ?? stats.average_progress,
        attendanceRate: parent_focus_props?.child_attendance_rate ?? attendance_summary?.attendanceRate,
        currentStageNumber,
        stages: activeStages,
        assignments: activeAssignments,
        sessions: activeSessions,
        unifiedSchedule: activeSchedule,
    });

    const activeDoorMeta = current_door_meta || getCorridorDoorMeta(currentStageNumber);
    const syncedPortfolioIds = Array.from(
        new Set([...(portfolio_stage_ids || []), ...readFuturePortfolioIds()])
    ).sort((a, b) => a - b);

    const lampIcon =
        parentVeranda.lamp.level === 'calm'
            ? CheckCircle2
            : parentVeranda.lamp.level === 'attention'
              ? AlertCircle
              : ShieldAlert;

    return (
        <MansionShell
            roomId={perspective === 'parent' ? 'parent_veranda' : 'student_workshop'}
            currentStageNumber={currentStageNumber}
            stages={activeStages}
            testId={perspective === 'parent' ? 'parent-mansion-shell' : 'student-mansion-shell'}
        >
            <Head
                title={
                    perspective === 'parent'
                        ? 'ایوان همراهی · عمارت رشد'
                        : 'کارگاه مسیر · عمارت رشد'
                }
            />

            {showWelcomeOverlay && (
                <Suspense fallback={null}>
                    <FirstLoginWelcomeOverlay
                        userName={auth?.user?.name || profile?.name}
                        userRoleLabel={profile?.role}
                        onStartDiscovery={handleCompleteWelcome}
                        onDismiss={handleCompleteWelcome}
                    />
                </Suspense>
            )}

            <div
                className="mx-auto flex w-full max-w-4xl flex-col gap-4 sm:gap-5"
                data-testid="role-driven-dashboard"
            >
                {/* 1. Single Visual Path: Before / Now / Next on Luminous Copper Thread */}
                <MansionBeforeNowNextArc
                    path={perspective === 'parent' ? parentVeranda.path : studentWorkshop.path}
                />

                {/* 2. Deep Emerald Portal Threshold Moment (Single Primary CTA) */}
                {perspective === 'student' ? (
                    <>
                        <MansionThresholdHeader
                            testId="dashboard-primary-action-card"
                            eyebrow={`کارگاه مسیر (حالت نمایشی — داده‌ی نمونه) · ${studentWorkshop.humanProgressLabel} · ${studentWorkshop.stepsToNextLabel}`}
                            title={studentWorkshop.todayMissionTitle}
                            metaRow={
                                <>
                                    <span
                                        data-testid="human-progress-label"
                                        className="sr-only"
                                    >
                                        {studentWorkshop.humanProgressLabel}
                                    </span>
                                    <span
                                        data-testid="student-single-event"
                                        className="inline-flex items-center gap-1.5"
                                    >
                                        <CalendarDays className="size-3.5 text-[#E2BC7D]" aria-hidden />
                                        <span>{studentWorkshop.humanEventLabel}</span>
                                    </span>
                                </>
                            }
                            actions={
                                <Link
                                    href={studentWorkshop.primaryCtaHref}
                                    data-testid="dashboard-primary-cta"
                                    className="roshd-btn-primary inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-black"
                                >
                                    <span>{studentWorkshop.primaryCtaLabel}</span>
                                    <ArrowLeft className="size-4" aria-hidden />
                                </Link>
                            }
                        >
                            <div className="flex flex-col justify-between gap-4 border-t border-[#FAF8F2]/12 pt-4 sm:flex-row sm:items-center">
                                <p
                                    data-testid="student-tangible-outcome"
                                    className="inline-flex items-start gap-2 rounded-xl border border-[#C89A54]/30 bg-[#061C14]/55 px-3.5 py-2 text-xs font-bold leading-6 text-[#FAF8F2]"
                                >
                                    <Sparkles
                                        className="mt-1 size-4 shrink-0 text-[#E2BC7D]"
                                        aria-hidden
                                    />
                                    <span>{studentWorkshop.tangibleOutcome}</span>
                                </p>

                                <div className="flex flex-wrap items-center gap-4 text-xs">
                                    <button
                                        type="button"
                                        data-testid="open-room-second-layer-details"
                                        onClick={() => setSecondLayerTab('details')}
                                        className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 font-bold text-[#FAF8F2]/90 underline-offset-4 hover:text-[#E2BC7D] hover:underline"
                                    >
                                        <ClipboardList className="size-3.5 text-[#E2BC7D]" aria-hidden />
                                        <span>تکالیف، حضور و بازخورد کامل</span>
                                    </button>
                                    <button
                                        type="button"
                                        data-testid="open-room-second-layer-reminders"
                                        onClick={() => setSecondLayerTab('reminders')}
                                        className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 font-bold text-[#E2BC7D] underline-offset-4 hover:text-[#FAF8F2] hover:underline"
                                    >
                                        <Bell className="size-3.5" aria-hidden />
                                        <span>یادآوری‌های اتاق</span>
                                    </button>
                                </div>
                            </div>
                        </MansionThresholdHeader>

                        {/* 3. Shared Bright Ivory Coach Message Bar */}
                        <MansionCoachMessageBar
                            testId="today-coach-bar"
                            author={
                                studentWorkshop.coachNoteAuthor.includes('نمایشی')
                                    ? studentWorkshop.coachNoteAuthor
                                    : `${studentWorkshop.coachNoteAuthor} (نمونهٔ نمایشی)`
                            }
                            message={studentWorkshop.coachNoteText}
                            actionLabel="بازخوردهای کامل"
                            onActionClick={() => setSecondLayerTab('details')}
                        />

                        {/* Deliverable Upload Form bound to Current Door & Today's Mission */}
                        <DeliverableUploadCard
                            currentStageNumber={currentStageNumber}
                            todayMissionTitle={studentWorkshop.todayMissionTitle}
                            stages={roadmap_stages}
                            redirectTo="/dashboard"
                        />

                        {/* 4. Seven Core Teen Mansion Pillars (در فعلی، مأموریت امروز، مسیر ۱۲ در، خروجی‌ها، پروندهٔ آینده، بازخورد کوچ، جلسه‌ها) */}
                        <section
                            aria-label="بخش‌های کارگاه مسیر نوجوان"
                            data-testid="student-seven-pillars"
                            className="grid gap-4 md:grid-cols-2"
                        >
                            {/* Pillar 1 & 2: Current Door + Today Mission */}
                            <MansionSurfaceCard className="rounded-3xl p-5">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#C9652B]">
                                        <DoorOpen className="size-4" aria-hidden />
                                        <span>۱. درِ فعلی تو · ۲. مأموریت امروز</span>
                                    </span>
                                    <MansionStatusIndicator
                                        label={`در ${formatNumber(currentStageNumber)} از ۱۲`}
                                        tone="emerald"
                                    />
                                </div>
                                <h2 className="mt-2.5 text-base font-black text-[#0B261C]">
                                    {activeDoorMeta.doorLabel}:{' '}
                                    {roadmap_stages.find((s) => s.stageNumber === currentStageNumber)?.title ||
                                        studentWorkshop.path.now.title}
                                </h2>
                                <p className="mt-1.5 text-xs leading-6 text-[#274639]">
                                    پرسش محوری: {activeDoorMeta.question}
                                </p>
                                <div className="mt-3 rounded-2xl border border-[#0B2F22]/15 bg-[#FAF8F2] p-3 text-xs leading-6 text-[#0B261C]">
                                    <strong className="font-black text-[#15543A]">مأموریت امروز: </strong>
                                    {studentWorkshop.todayMissionTitle} —{' '}
                                    <span className="text-[#274639]">{activeDoorMeta.activity}</span>
                                </div>
                                <div className="mt-3 flex flex-wrap gap-2">
                                    <Link
                                        href={`/curriculum-roadmap?stage=${currentStageNumber}`}
                                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#0B2F22]/25 bg-white px-3.5 py-1.5 text-xs font-black text-[#0B261C] hover:border-[#C9652B]"
                                    >
                                        <span>باز کردن در {formatNumber(currentStageNumber)} در راهرو</span>
                                        <ArrowLeft className="size-3.5 text-[#C9652B]" aria-hidden />
                                    </Link>
                                </div>
                            </MansionSurfaceCard>

                            {/* Pillar 4: Outputs / Deliverables with 3-state workflow */}
                            <MansionSurfaceCard testId="teen-outputs-pillar" className="rounded-3xl p-5">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#0B2F22]">
                                        <FolderKanban className="size-4 text-[#C9652B]" aria-hidden />
                                        <span>۴. خروجی‌های ساخته‌شده و پروندهٔ آینده</span>
                                    </span>
                                    <Link
                                        href="/dashboard/assignments"
                                        className="text-xs font-black text-[#15543A] hover:underline"
                                    >
                                        {formatNumber(assignments.length)} خروجی ثبت‌شده ←
                                    </Link>
                                </div>
                                <div className="mt-3 space-y-2.5">
                                    {assignments.slice(0, 4).map((item) => {
                                        const stKey =
                                            item.status_key ||
                                            normalizeDeliverableStatus(item.status);
                                        const stMeta = DELIVERABLE_STATUS_META[stKey];
                                        return (
                                            <div
                                                key={item.id}
                                                data-testid={`teen-deliverable-item-${item.id}`}
                                                className="rounded-xl border border-[#0B2F22]/12 bg-[#FAF8F2] p-3 text-xs"
                                            >
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <Link
                                                        href={item.url || '/dashboard/assignments'}
                                                        className="truncate font-black text-[#0B261C] hover:text-[#C9652B]"
                                                    >
                                                        {item.stage_number
                                                            ? `در ${formatNumber(item.stage_number)} · `
                                                            : ''}
                                                        {item.title}
                                                    </Link>
                                                    <MansionStatusIndicator
                                                        label={item.status_label || stMeta.label}
                                                        tone={stMeta.tone}
                                                    />
                                                </div>
                                                {item.feedback && (
                                                    <p className="mt-1.5 leading-5 text-[#163829]">
                                                        <strong className="font-black text-[#0B2F22]">
                                                            بازخورد کوچ:{' '}
                                                        </strong>
                                                        {item.feedback}
                                                    </p>
                                                )}
                                                {item.next_step && (
                                                    <p className="mt-1 leading-5 text-[#7A2E0E]">
                                                        <strong className="font-black">قدم بعدی: </strong>
                                                        {item.next_step}
                                                    </p>
                                                )}
                                                {(item.attachment_url || item.external_url) && (
                                                    <div className="mt-2 flex flex-wrap items-center gap-2">
                                                        {item.attachment_url && (
                                                            <a
                                                                href={item.attachment_url}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="inline-flex items-center gap-1 rounded-lg border border-[#0B2F22]/20 bg-white px-2 py-1 text-[11px] font-black text-[#0B2F22] hover:border-[#C9652B]"
                                                            >
                                                                <Paperclip className="size-3 text-[#C9652B]" aria-hidden />
                                                                <span>{item.attachment_name || 'فایل خروجی'}</span>
                                                            </a>
                                                        )}
                                                        {item.external_url && (
                                                            <a
                                                                href={item.external_url}
                                                                target="_blank"
                                                                rel="noreferrer noopener"
                                                                className="inline-flex items-center gap-1 rounded-lg border border-[#15543A]/25 bg-white px-2 py-1 text-[11px] font-black text-[#15543A] hover:border-[#C9652B]"
                                                            >
                                                                <ExternalLink className="size-3" aria-hidden />
                                                                <span>لینک خروجی</span>
                                                            </a>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                    {assignments.length === 0 && (
                                        <p className="rounded-xl border border-dashed border-[#0B2F22]/20 bg-[#FAF8F2] p-3 text-xs text-[#274639]">
                                            خروجی مورد انتظار این در: {studentWorkshop.tangibleOutcome}
                                        </p>
                                    )}
                                </div>
                            </MansionSurfaceCard>

                            {/* Pillar 3: 12-Door Path Compact Strip */}
                            <MansionSurfaceCard className="rounded-3xl p-5 md:col-span-2">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#0B2F22]">
                                        <Compass className="size-4 text-[#C9652B]" aria-hidden />
                                        <span>۳. مسیر ۱۲ در «طراحی آینده نوجوان»</span>
                                    </span>
                                    <Link
                                        href="/curriculum-roadmap"
                                        className="text-xs font-black text-[#15543A] hover:text-[#C9652B] hover:underline"
                                    >
                                        ورود به راهروی ۱۲ در ←
                                    </Link>
                                </div>
                                <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-12">
                                    {(roadmap_stages.length > 0 ? roadmap_stages : Array.from({ length: 12 }, (_, idx) => ({ stageNumber: idx + 1, title: `در ${idx + 1}`, status: idx + 1 === currentStageNumber ? 'in_progress' : idx + 1 < currentStageNumber ? 'completed' : 'upcoming', progressPercent: 0 }))).map((st) => {
                                        const isCurrent = st.stageNumber === currentStageNumber;
                                        const isDone = st.status === 'completed' || (st.progressPercent ?? 0) >= 100;
                                        const isBookmarked = syncedPortfolioIds.includes(st.stageNumber);
                                        return (
                                            <Link
                                                key={st.stageNumber}
                                                href={`/curriculum-roadmap?stage=${st.stageNumber}`}
                                                title={st.title}
                                                className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl border px-1.5 py-1.5 text-center text-[11px] font-black transition ${
                                                    isCurrent
                                                        ? 'border-[#C9652B] bg-[#0B2F22] text-[#FAF8F2]'
                                                        : isDone
                                                          ? 'border-[#15543A]/40 bg-[#E6F4EC] text-[#0B261C]'
                                                          : 'border-[#0B2F22]/15 bg-[#FAF8F2] text-[#274639] hover:border-[#C9652B]'
                                                }`}
                                            >
                                                <span>در {formatNumber(st.stageNumber)}</span>
                                                <span className="text-[9px] font-bold opacity-85">
                                                    {isCurrent ? 'فعلی' : isDone ? 'انجام‌شده' : isBookmarked ? 'نشان‌شده' : 'پیش‌رو'}
                                                </span>
                                            </Link>
                                        );
                                    })}
                                </div>
                            </MansionSurfaceCard>

                            {/* Pillar 5: Future Portfolio + Starting Point */}
                            <MansionSurfaceCard className="rounded-3xl p-5">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#0B2F22]">
                                        <Bookmark className="size-4 text-[#C9652B]" aria-hidden />
                                        <span>۵. پروندهٔ آینده و دست‌ساخته‌های نشان‌شده</span>
                                    </span>
                                    <span className="text-xs font-black text-[#C9652B]">
                                        {formatNumber(syncedPortfolioIds.length)} از ۱۲ نشان‌شده
                                    </span>
                                </div>
                                {starting_point && (
                                    <div className="mt-2.5 rounded-xl border border-[#C89A54]/45 bg-[#F5F0E3] px-3 py-2 text-xs text-[#0B261C]">
                                        <strong className="font-black">پیشنهاد ابزار نقطهٔ شروع: </strong>
                                        {starting_point.practicalActionTitle} (در {formatNumber(starting_point.primaryDoorNumber)})
                                    </div>
                                )}
                                <div className="mt-3 flex flex-wrap gap-1.5">
                                    {syncedPortfolioIds.length > 0 ? (
                                        syncedPortfolioIds.map((num) => {
                                            const st = roadmap_stages.find((s) => s.stageNumber === num);
                                            return (
                                                <Link
                                                    key={num}
                                                    href={`/curriculum-roadmap?stage=${num}`}
                                                    className="inline-flex items-center gap-1 rounded-xl border border-[#0B2F22]/20 bg-[#FAF8F2] px-3 py-1.5 text-xs font-bold text-[#0B261C] hover:border-[#C9652B]"
                                                >
                                                    <span>در {formatNumber(num)}{st ? `: ${st.title}` : ''}</span>
                                                </Link>
                                            );
                                        })
                                    ) : (
                                        <p className="text-xs leading-6 text-[#274639]">
                                            هنوز خروجی مورد انتظاری را نشان نکرده‌اید. از راهروی ۱۲ در یا اتاق آینده می‌توانید خروجی‌های دلخواه را برای پروندهٔ آینده نشان کنید.
                                        </p>
                                    )}
                                </div>
                                <div className="mt-3 flex flex-wrap gap-3 text-xs font-black">
                                    <Link href="/discover" className="text-[#C9652B] hover:underline">
                                        ابزار نقطهٔ شروع ←
                                    </Link>
                                    <Link href="/curriculum-roadmap" className="text-[#15543A] hover:underline">
                                        مدیریت در راهروی ۱۲ در ←
                                    </Link>
                                </div>
                            </MansionSurfaceCard>

                            {/* Pillar 6 & 7: Coach Feedback & Sessions */}
                            <MansionSurfaceCard className="rounded-3xl p-5">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#0B2F22]">
                                        <MessageCircleHeart className="size-4 text-[#C9652B]" aria-hidden />
                                        <span>۶. بازخورد کوچ · ۷. جلسه‌های پیش‌رو</span>
                                    </span>
                                    <Link href="/dashboard/calendar" className="text-xs font-black text-[#15543A] hover:underline">
                                        گاه‌شمار ←
                                    </Link>
                                </div>
                                <div className="mt-3 space-y-2">
                                    {sessions.slice(0, 2).map((session) => (
                                        <div
                                            key={session.id}
                                            className="rounded-xl border border-[#0B2F22]/12 bg-[#FAF8F2] p-3 text-xs"
                                        >
                                            <div className="flex items-center justify-between gap-2 font-black text-[#0B261C]">
                                                <span>{session.title || 'جلسه همراهی و بازخورد'}</span>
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
                                    {sessions.length === 0 && (
                                        <p className="rounded-xl border border-dashed border-[#0B2F22]/20 bg-[#FAF8F2] p-3 text-xs text-[#274639]">
                                            زمان جلسه‌های آتی پس از هماهنگی جلسهٔ ارزیابی مشخص می‌شود.
                                        </p>
                                    )}
                                </div>
                            </MansionSurfaceCard>
                        </section>
                    </>
                ) : (
                    <>
                        <MansionThresholdHeader
                            testId="dashboard-primary-action-card"
                            eyebrow={`ایوان همراهی (نمونهٔ نمایشی) · ${parentVeranda.childName}`}
                            statusNode={
                                <MansionStatusIndicator
                                    testId="parent-growth-lamp"
                                    label={`وضعیت رشد: ${parentVeranda.lamp.label}`}
                                    tone={parentVeranda.lamp.tone}
                                    icon={lampIcon}
                                    onDark
                                />
                            }
                            title={parentVeranda.lamp.summary}
                            subtitle={`رویداد این هفته: ${parentVeranda.weeklyEventLabel}`}
                            actions={
                                <Link
                                    href={parentVeranda.primaryCtaHref}
                                    data-testid="dashboard-primary-cta"
                                    className="roshd-btn-primary inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-black"
                                >
                                    <span>{parentVeranda.primaryCtaLabel}</span>
                                    <ArrowLeft className="size-4" aria-hidden />
                                </Link>
                            }
                        >
                            <div className="border-t border-[#FAF8F2]/12 pt-3">
                                <button
                                    type="button"
                                    data-testid="open-room-second-layer-details"
                                    onClick={() => setSecondLayerTab('details')}
                                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 text-xs font-bold text-[#E2BC7D] underline-offset-4 hover:text-[#FAF8F2] hover:underline"
                                >
                                    <span>جزئیات و یادآوری‌ها در لایهٔ دوم</span>
                                </button>
                            </div>
                        </MansionThresholdHeader>

                        <MansionCoachMessageBar
                            testId="today-coach-bar"
                            author={parentVeranda.coachMessageAuthor}
                            message={parentVeranda.coachMessageText}
                            actionLabel="یادآوری‌ها"
                            onActionClick={() => setSecondLayerTab('reminders')}
                        />
                    </>
                )}
            </div>

            {/* Second Layer inside the Room: Assignments, Attendance, Courses, Reminders */}
            <RoomSecondLayerDrawer
                open={secondLayerTab !== null}
                onClose={() => setSecondLayerTab(null)}
                title={
                    secondLayerTab === 'reminders'
                        ? 'یادآوری‌ها و زمان‌های نزدیک'
                        : 'تکالیف، حضور و جزئیات کامل کارگاه'
                }
                subtitle="همه جزئیات تکمیلی در همین لایه و بدون شلوغ کردن فضای کارگاه در دسترس است"
            >
                <div className="space-y-6">
                    <div className="flex gap-2 border-b border-[#0B2F22]/20 pb-3">
                        <button
                            type="button"
                            onClick={() => setSecondLayerTab('details')}
                            className={`min-h-[38px] cursor-pointer rounded-xl px-4 text-xs font-black transition-colors ${
                                secondLayerTab === 'details'
                                    ? 'border-[1.5px] border-[#C9652B] bg-[#0B2F22] text-[#FAF8F2]'
                                    : 'border border-[#0B2F22]/30 bg-white text-[#0B261C] hover:border-[#C9652B]'
                            }`}
                        >
                            تکالیف، حضور و بازخوردها
                        </button>
                        <button
                            type="button"
                            onClick={() => setSecondLayerTab('reminders')}
                            className={`min-h-[38px] cursor-pointer rounded-xl px-4 text-xs font-black transition-colors ${
                                secondLayerTab === 'reminders'
                                    ? 'border-[1.5px] border-[#C9652B] bg-[#0B2F22] text-[#FAF8F2]'
                                    : 'border border-[#0B2F22]/30 bg-white text-[#0B261C] hover:border-[#C9652B]'
                            }`}
                        >
                            مرکز یادآوری‌ها
                        </button>
                    </div>

                    {secondLayerTab === 'reminders' ? (
                        <CalmRemindersCenter
                            unifiedSchedule={activeSchedule}
                            assignments={activeAssignments}
                            sessions={activeSessions}
                            initialCompletedIds={completed_reminder_ids}
                            initialPreferences={in_app_reminder_prefs}
                            compactLimit={6}
                        />
                    ) : (
                        <div className="space-y-5">
                            {onboarding_incomplete && (
                                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C9652B] bg-white p-4">
                                    <div className="flex items-center gap-2.5 text-xs font-bold text-[#0B261C]">
                                        <Compass className="size-4 text-[#C9652B]" aria-hidden />
                                        <span>ارزیابی اولیه مسیر رشد هنوز تکمیل نشده است.</span>
                                    </div>
                                    <Link
                                        href="/dashboard/onboarding"
                                        className="text-xs font-black text-[#0B2F22] hover:text-[#9E4718] hover:underline"
                                    >
                                        شروع ارزیابی ←
                                    </Link>
                                </div>
                            )}

                            {attendance_summary && (
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                    <div className="rounded-xl border border-[#0B2F22]/25 bg-white p-3.5">
                                        <div className="text-[11px] font-black text-[#163829]">حضوری</div>
                                        <div className="mt-1 text-base font-black tabular-nums text-[#0B261C]">
                                            {formatNumber(attendance_summary.present_in_person)} جلسه
                                        </div>
                                    </div>
                                    <div className="rounded-xl border border-[#0B2F22]/25 bg-white p-3.5">
                                        <div className="text-[11px] font-black text-[#163829]">آنلاین</div>
                                        <div className="mt-1 text-base font-black tabular-nums text-[#0B261C]">
                                            {formatNumber(attendance_summary.present_online)} جلسه
                                        </div>
                                    </div>
                                    <div className="rounded-xl border border-[#0B2F22]/25 bg-white p-3.5">
                                        <div className="text-[11px] font-black text-[#163829]">تأخیر</div>
                                        <div className="mt-1 text-base font-black tabular-nums text-[#0B261C]">
                                            {formatNumber(attendance_summary.late)} جلسه
                                        </div>
                                    </div>
                                    <div className="rounded-xl border border-[#0B2F22]/25 bg-white p-3.5">
                                        <div className="text-[11px] font-black text-[#163829]">غیبت</div>
                                        <div className="mt-1 text-base font-black tabular-nums text-[#0B261C]">
                                            {formatNumber(attendance_summary.absent)} جلسه
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeAssignments.length > 0 && (
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-xs font-black text-[#0B261C]">
                                            تکالیف و بازخوردهای ثبت‌شده
                                        </h3>
                                        <Link
                                            href="/dashboard/assignments"
                                            className="text-xs font-bold text-[#15543A] hover:text-[#C9652B] hover:underline"
                                        >
                                            صفحه کامل تکالیف ←
                                        </Link>
                                    </div>
                                    <div className="space-y-2.5">
                                        {activeAssignments.map((item) => {
                                            const stKey =
                                                item.status_key ||
                                                normalizeDeliverableStatus(item.status);
                                            const stMeta = DELIVERABLE_STATUS_META[stKey];
                                            return (
                                                <MansionAssignmentRow
                                                    key={item.id}
                                                    title={item.title}
                                                    statusLabel={item.status_label || stMeta.label}
                                                    statusTone={stMeta.tone}
                                                    scoreText={
                                                        stKey === 'graded' && item.score !== undefined && item.score !== null
                                                            ? `${formatNumber(item.score)} از ${formatNumber(item.max_score ?? 100)}`
                                                            : undefined
                                                    }
                                                    dueText={
                                                        item.submitted_at ? formatDate(item.submitted_at) : undefined
                                                    }
                                                    feedbackText={item.feedback}
                                                    nextStepText={item.next_step}
                                                    attachmentName={item.attachment_name}
                                                    attachmentUrl={item.attachment_url}
                                                    externalUrl={item.external_url}
                                                    actionLabel="مشاهده"
                                                    actionHref={item.url || '/dashboard/assignments'}
                                                />
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {enrolledCourses.length > 0 && (
                                <div className="space-y-2.5">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-xs font-black text-[#13221A]">دوره فعال</h3>
                                        <Link
                                            href="/dashboard/courses"
                                            className="text-xs font-bold text-[#15543A] hover:text-[#C9652B] hover:underline"
                                        >
                                            دوره‌های من ←
                                        </Link>
                                    </div>
                                    {enrolledCourses.map((course) => (
                                        <Link
                                            key={course.id}
                                            href={`/dashboard/courses/${course.slug}/learn`}
                                            className="flex items-center justify-between gap-3 rounded-xl border border-[#0B2F22]/11 bg-white px-4 py-3 text-xs font-bold text-[#13221A] hover:border-[#C9652B]"
                                        >
                                            <span className="truncate">{course.title}</span>
                                            <span className="text-[#15543A]">ورود به دوره ←</span>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </RoomSecondLayerDrawer>
        </MansionShell>
    );
}

Dashboard.layout = (page: ReactNode) => page;
