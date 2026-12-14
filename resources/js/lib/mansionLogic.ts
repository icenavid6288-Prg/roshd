import { CANONICAL_DEMO_DOOR_STATE, CURRICULUM_STAGES } from './curriculum';
import {
    buildMinimalGrowthMap,
    buildParentFocusSnapshot,
    buildStudentFocusSnapshot,
    formatStageTangibleOutcome,
    toPersianDigitsStr,
    type AdminOperationalQueueItem,
    type AppStaffOrUserRole,
    type CoachPendingFeedbackItem,
    type DashboardAssignmentLike,
    type DashboardSessionLike,
    type MinimalGrowthMapStageInput,
} from './panelExperienceLogic';
import type { UnifiedScheduleItem } from './curriculum';

export type MansionRoomId =
    | 'lobby'
    | 'student_workshop'
    | 'parent_veranda'
    | 'coach_observatory'
    | 'full_map_hall'
    | 'calendar_hall'
    | 'crm_hall'
    | 'admin_hall';

export type ParentGrowthLampLevel = 'calm' | 'attention' | 'action_required';

export interface ParentGrowthLampStatus {
    level: ParentGrowthLampLevel;
    label: 'آرام' | 'نیازمند توجه' | 'اقدام لازم';
    summary: string;
    tone: 'emerald' | 'amber' | 'copper';
}

export interface MansionBeforeNowNextNode {
    slot: 'before' | 'now' | 'next';
    slotLabel: 'قبل' | 'فعلی' | 'بعدی';
    stageNumber: number | null;
    title: string;
    href: string;
}

export interface MansionBeforeNowNextPath {
    before: MansionBeforeNowNextNode;
    now: MansionBeforeNowNextNode;
    next: MansionBeforeNowNextNode;
    fullMapHref: string;
    fullMapLabel: string;
}

export interface MansionRoomAtmosphere {
    id: MansionRoomId;
    title: string;
    subtitle: string;
    stationLabel: string;
    isThresholdDark: boolean;
    backdropGradient: string;
    archStroke: string;
    glowColor: string;
    accentColor: string;
}

export interface MansionPortalCard {
    id: MansionRoomId;
    title: string;
    poeticRole: string;
    currentStationHint: string;
    ctaLabel: string;
    href: string;
    primary: boolean;
}

export interface MansionLobbyModel {
    role: AppStaffOrUserRole;
    welcomeHeading: string;
    subline: string;
    currentLocationLabel: string;
    currentStepSummary: string;
    portals: MansionPortalCard[];
}

export interface MansionArchiveItem {
    id: string;
    label: string;
    description: string;
    href: string;
}

export interface MansionArchiveGroup {
    id: string;
    title: string;
    items: MansionArchiveItem[];
}

export interface StudentWorkshopRoomModel {
    roomTitle: string;
    humanProgressLabel: string;
    stepsToNextLabel: string;
    todayMissionTitle: string;
    tangibleOutcome: string;
    humanEventLabel: string;
    coachNoteAuthor: string;
    coachNoteText: string;
    primaryCtaLabel: string;
    primaryCtaHref: string;
    path: MansionBeforeNowNextPath;
}

export interface ParentVerandaRoomModel {
    roomTitle: string;
    childName: string;
    lamp: ParentGrowthLampStatus;
    weeklyEventLabel: string;
    coachMessageAuthor: string;
    coachMessageText: string;
    primaryCtaLabel: string;
    primaryCtaHref: string;
    path: MansionBeforeNowNextPath;
}

export interface CoachObservatoryRoomModel {
    roomTitle: string;
    coachName: string;
    pendingFeedbackCount: number;
    topPendingFeedback: CoachPendingFeedbackItem | null;
    upcomingSessionLabel: string;
    attentionItemLabel: string;
    primaryCtaLabel: 'شروع بازخوردها';
}

export const MANSION_LOBBY_PENDING_KEY = 'roshd_mansion_lobby_pending';

export function markMansionLobbyPending(): void {
    if (typeof window === 'undefined') return;
    try {
        window.sessionStorage.setItem(MANSION_LOBBY_PENDING_KEY, '1');
    } catch {
        // Ignore restricted sessionStorage
    }
}

export function consumeMansionLobbyPending(search = ''): boolean {
    let fromSearch = false;
    try {
        if (search) {
            const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
            if (params.get('lobby') === '1') {
                fromSearch = true;
            }
        }
    } catch {
        fromSearch = false;
    }

    if (typeof window === 'undefined') {
        return fromSearch;
    }

    let fromSession = false;
    try {
        if (window.sessionStorage.getItem(MANSION_LOBBY_PENDING_KEY) === '1') {
            fromSession = true;
            window.sessionStorage.removeItem(MANSION_LOBBY_PENDING_KEY);
        }
    } catch {
        // Ignore restricted sessionStorage
    }

    return fromSearch || fromSession;
}

const ROOM_ATMOSPHERES: Record<MansionRoomId, MansionRoomAtmosphere> = {
    lobby: {
        id: 'lobby',
        title: 'لابی عمارت رشد',
        subtitle: 'نمای کلّی عمارت، جایگاه اکنون و انتخاب اتاق بعدی',
        stationLabel: 'ورودی عمارت',
        isThresholdDark: true,
        backdropGradient:
            'radial-gradient(circle at 22% 18%, rgba(201, 101, 43, 0.16) 0%, transparent 46%), radial-gradient(circle at 80% 78%, rgba(21, 84, 58, 0.44) 0%, transparent 56%), linear-gradient(165deg, #061C14 0%, #0B2F22 52%, #15543A 100%)',
        archStroke: '#C89A54',
        glowColor: 'rgba(201, 101, 43, 0.24)',
        accentColor: '#C9652B',
    },
    student_workshop: {
        id: 'student_workshop',
        title: 'کارگاه مسیر',
        subtitle: 'تمرکز آرام روی یک مأموریت امروز و خروجی ملموس این مرحله',
        stationLabel: 'اتاق نوجوان',
        isThresholdDark: false,
        backdropGradient:
            'radial-gradient(circle at 82% 8%, rgba(201, 101, 43, 0.045) 0%, transparent 42%), radial-gradient(circle at 12% 88%, rgba(21, 84, 58, 0.04) 0%, transparent 48%), linear-gradient(180deg, #FAF8F2 0%, #FAF8F2 100%)',
        archStroke: '#C9652B',
        glowColor: 'rgba(201, 101, 43, 0.14)',
        accentColor: '#C9652B',
    },
    parent_veranda: {
        id: 'parent_veranda',
        title: 'ایوان همراهی',
        subtitle: 'تصویر روشن و آرام از وضعیت رشد و گام همراهی این هفته',
        stationLabel: 'ایوان خانواده',
        isThresholdDark: false,
        backdropGradient:
            'radial-gradient(circle at 18% 12%, rgba(21, 84, 58, 0.045) 0%, transparent 44%), radial-gradient(circle at 86% 84%, rgba(201, 101, 43, 0.035) 0%, transparent 44%), linear-gradient(180deg, #FAF8F2 0%, #FAF8F2 100%)',
        archStroke: '#C89A54',
        glowColor: 'rgba(200, 154, 84, 0.16)',
        accentColor: '#C9652B',
    },
    coach_observatory: {
        id: 'coach_observatory',
        title: 'رصدخانه همراهی',
        subtitle: 'صف بازخوردهای پیش‌رو، گفت‌وگوهای نزدیک و توجه به‌موقع',
        stationLabel: 'رصدخانه کوچ',
        isThresholdDark: false,
        backdropGradient:
            'radial-gradient(circle at 50% 6%, rgba(21, 84, 58, 0.04) 0%, transparent 42%), radial-gradient(circle at 82% 88%, rgba(201, 101, 43, 0.035) 0%, transparent 46%), linear-gradient(180deg, #FAF8F2 0%, #FAF8F2 100%)',
        archStroke: '#C89A54',
        glowColor: 'rgba(201, 101, 43, 0.14)',
        accentColor: '#C9652B',
    },
    full_map_hall: {
        id: 'full_map_hall',
        title: 'تالار نقشه کامل',
        subtitle: 'چشم‌انداز ۱۲ مرحله‌ای مسیر، خروجی هر گام و هدف‌های شخصی',
        stationLabel: 'نقشه کامل',
        isThresholdDark: false,
        backdropGradient:
            'radial-gradient(circle at 24% 12%, rgba(21, 84, 58, 0.04) 0%, transparent 44%), linear-gradient(180deg, #FAF8F2 0%, #FAF8F2 100%)',
        archStroke: '#C89A54',
        glowColor: 'rgba(21, 84, 58, 0.12)',
        accentColor: '#C9652B',
    },
    calendar_hall: {
        id: 'calendar_hall',
        title: 'گاه‌شمار عمارت رشد',
        subtitle: 'نمای زمان‌بندی آرام جلسات، وبینارها، آزمون‌ها و گفت‌وگوها',
        stationLabel: 'گاه‌شمار',
        isThresholdDark: false,
        backdropGradient:
            'radial-gradient(circle at 82% 10%, rgba(201, 101, 43, 0.035) 0%, transparent 44%), linear-gradient(180deg, #FAF8F2 0%, #FAF8F2 100%)',
        archStroke: '#C89A54',
        glowColor: 'rgba(200, 154, 84, 0.14)',
        accentColor: '#C9652B',
    },
    crm_hall: {
        id: 'crm_hall',
        title: 'دفتر عملیات عمارت',
        subtitle: 'پرونده واحد خانواده‌ها و نوجوانان در ۷ گام پیوسته مسیر رشد',
        stationLabel: 'دفتر عملیات',
        isThresholdDark: false,
        backdropGradient:
            'radial-gradient(circle at 20% 10%, rgba(21, 84, 58, 0.04) 0%, transparent 42%), linear-gradient(180deg, #FAF8F2 0%, #FAF8F2 100%)',
        archStroke: '#C89A54',
        glowColor: 'rgba(201, 101, 43, 0.14)',
        accentColor: '#C9652B',
    },
    admin_hall: {
        id: 'admin_hall',
        title: 'تالار راهبری عمارت',
        subtitle: 'جریان‌های عملیاتی روز و دسترسی آرام به ابزارهای راهبری مرکز',
        stationLabel: 'راهبری',
        isThresholdDark: false,
        backdropGradient:
            'radial-gradient(circle at 25% 10%, rgba(21, 84, 58, 0.045) 0%, transparent 44%), linear-gradient(180deg, #FAF8F2 0%, #FAF8F2 100%)',
        archStroke: '#C89A54',
        glowColor: 'rgba(201, 101, 43, 0.14)',
        accentColor: '#C9652B',
    },
};

export function getMansionRoomTheme(roomId: MansionRoomId): MansionRoomAtmosphere {
    return ROOM_ATMOSPHERES[roomId] || ROOM_ATMOSPHERES.lobby;
}

export function getMansionTransitionConfig(prefersReducedMotion: boolean): {
    mode: 'arch_beam' | 'reduced_fade';
    durationMs: number;
} {
    if (prefersReducedMotion) {
        return {
            mode: 'reduced_fade',
            durationMs: 140,
        };
    }
    return {
        mode: 'arch_beam',
        durationMs: 520,
    };
}

export function buildBeforeNowNextPath(input: {
    currentStageNumber?: number;
    stages?: MinimalGrowthMapStageInput[];
    role: 'student' | 'parent';
    childId?: number | null;
}): MansionBeforeNowNextPath {
    const sourceStages: MinimalGrowthMapStageInput[] =
        input.stages && input.stages.length > 0
            ? input.stages
            : CURRICULUM_STAGES.map((st) => ({
                  stageNumber: st.stageNumber,
                  phaseNumber: st.phaseNumber,
                  phaseTitle: st.phaseTitle,
                  title: st.title,
                  deliverable: st.deliverable,
                  status: st.stageNumber === 1 ? 'in_progress' : 'not_started',
              }));

    const activeStage =
        (input.currentStageNumber
            ? sourceStages.find((s) => s.stageNumber === input.currentStageNumber)
            : undefined) ||
        sourceStages.find((s) => s.status !== 'completed') ||
        sourceStages[0];

    const idx = sourceStages.findIndex((s) => s.stageNumber === activeStage.stageNumber);
    const prevStage = idx > 0 ? sourceStages[idx - 1] : null;
    const nextStage = idx >= 0 && idx + 1 < sourceStages.length ? sourceStages[idx + 1] : null;

    const stageHref = (stageNum: number | null) => {
        if (input.role === 'parent') {
            return input.childId
                ? `/panel/parent/children/${input.childId}`
                : '/dashboard/goals';
        }
        return stageNum
            ? `/dashboard/courses/designing-teen-future-vip/learn/${stageNum}`
            : '/dashboard/goals';
    };

    return {
        before: {
            slot: 'before',
            slotLabel: 'قبل',
            stageNumber: prevStage?.stageNumber ?? null,
            title: prevStage
                ? `مرحله ${toPersianDigitsStr(prevStage.stageNumber)}: ${prevStage.title}`
                : 'ورود و آشنایی با مسیر',
            href: stageHref(prevStage?.stageNumber ?? null),
        },
        now: {
            slot: 'now',
            slotLabel: 'فعلی',
            stageNumber: activeStage.stageNumber,
            title: `مرحله ${toPersianDigitsStr(activeStage.stageNumber)}: ${activeStage.title}`,
            href: stageHref(activeStage.stageNumber),
        },
        next: {
            slot: 'next',
            slotLabel: 'بعدی',
            stageNumber: nextStage?.stageNumber ?? null,
            title: nextStage
                ? `مرحله ${toPersianDigitsStr(nextStage.stageNumber)}: ${nextStage.title}`
                : 'جمع‌بندی و گام پیشرفته',
            href: stageHref(nextStage?.stageNumber ?? null),
        },
        fullMapHref: '/dashboard/goals',
        fullMapLabel: 'تالار نقشه کامل',
    };
}

export function computeParentGrowthLampStatus(input: {
    pendingAssignmentsCount?: number;
    attendanceRate?: number;
    overallProgressPercent?: number;
    hasLinkedChild?: boolean;
}): ParentGrowthLampStatus {
    if (input.hasLinkedChild === false) {
        return {
            level: 'action_required',
            label: 'اقدام لازم',
            summary: 'حساب فرزند هنوز به این پروفایل متصل نشده است.',
            tone: 'copper',
        };
    }

    const pending = Math.max(0, input.pendingAssignmentsCount ?? 0);
    const attendance = input.attendanceRate ?? 90;

    if (attendance < 60 || pending >= 3) {
        return {
            level: 'action_required',
            label: 'اقدام لازم',
            summary:
                pending >= 3
                    ? `${toPersianDigitsStr(pending)} تکلیف منتظر پیگیری و تکمیل است.`
                    : 'نرخ حضور هفته‌های اخیر نیازمند گفت‌وگو و هماهنگی است.',
            tone: 'copper',
        };
    }

    if (pending >= 1 || attendance < 80) {
        return {
            level: 'attention',
            label: 'نیازمند توجه',
            summary:
                pending >= 1
                    ? `${toPersianDigitsStr(pending)} تمرین یا فعالیت در این هفته منتظر همراهی است.`
                    : 'حضور در برنامه هفتگی جای تقویت ملایم دارد.',
            tone: 'amber',
        };
    }

    return {
        level: 'calm',
        label: 'آرام',
        summary: 'مسیر هفتگی با ریتم پایدار و همراهی به‌موقع در جریان است.',
        tone: 'emerald',
    };
}

export function buildStudentWorkshopModel(input: {
    currentStageNumber?: number;
    stages?: MinimalGrowthMapStageInput[];
    assignments?: DashboardAssignmentLike[];
    sessions?: DashboardSessionLike[];
    unifiedSchedule?: UnifiedScheduleItem[];
}): StudentWorkshopRoomModel {
    const stageNumber = input.currentStageNumber || CANONICAL_DEMO_DOOR_STATE.currentStageNumber;
    const stages = input.stages || [];
    const activeStage =
        stages.find((s) => s.stageNumber === stageNumber) ||
        CURRICULUM_STAGES.find((s) => s.stageNumber === stageNumber) ||
        CURRICULUM_STAGES[0];

    const snapshot = buildStudentFocusSnapshot({
        currentStageNumber: stageNumber,
        stages,
        assignments: input.assignments,
        sessions: input.sessions,
        unifiedSchedule: input.unifiedSchedule,
    });

    const tangibleOutcome = formatStageTangibleOutcome({
        stageNumber: activeStage.stageNumber,
        title: activeStage.title,
        deliverable: activeStage.deliverable,
    });

    const path = buildBeforeNowNextPath({
        currentStageNumber: stageNumber,
        stages,
        role: 'student',
    });

    return {
        roomTitle: 'کارگاه مسیر',
        humanProgressLabel: snapshot.humanProgressLabel,
        stepsToNextLabel: snapshot.stepsToNextLabel,
        todayMissionTitle: snapshot.todayMission.title,
        tangibleOutcome,
        humanEventLabel: snapshot.nextSessionHumanLabel || snapshot.deadlineHumanLabel,
        coachNoteAuthor: snapshot.coachBar.coachName,
        coachNoteText: snapshot.coachBar.message,
        primaryCtaLabel: snapshot.primaryAction.ctaLabel,
        primaryCtaHref: snapshot.primaryAction.href,
        path,
    };
}

export function buildParentVerandaModel(input: {
    childName?: string | null;
    childGrade?: string | null;
    childId?: number | null;
    hasLinkedChild?: boolean;
    overallProgressPercent?: number;
    attendanceRate?: number;
    currentStageNumber?: number;
    stages?: MinimalGrowthMapStageInput[];
    assignments?: DashboardAssignmentLike[];
    sessions?: DashboardSessionLike[];
    unifiedSchedule?: UnifiedScheduleItem[];
}): ParentVerandaRoomModel {
    const stageNumber = input.currentStageNumber || CANONICAL_DEMO_DOOR_STATE.currentStageNumber;
    const stages = input.stages || [];
    const growthMap = buildMinimalGrowthMap('parent', stages, stageNumber, input.childId);
    const snapshot = buildParentFocusSnapshot({
        childName: input.childName,
        childGrade: input.childGrade,
        childId: input.childId,
        overallProgressPercent: input.overallProgressPercent,
        attendanceRate: input.attendanceRate,
        currentStageNumber: stageNumber,
        stages,
        currentStageTitle: growthMap.currentStepLabel,
        assignments: input.assignments,
        sessions: input.sessions,
        unifiedSchedule: input.unifiedSchedule,
    });

    const assignments = input.assignments || [];
    const pendingAssignmentsCount = assignments.filter((a) => a.status !== 'graded').length;
    const lamp = computeParentGrowthLampStatus({
        pendingAssignmentsCount,
        attendanceRate: input.attendanceRate ?? 92,
        overallProgressPercent: input.overallProgressPercent,
        hasLinkedChild: input.hasLinkedChild,
    });

    const weeklyEventLabel = snapshot.attentionAssignment.hasAttentionItem
        ? `${snapshot.attentionAssignment.title} · ${snapshot.deadlineHumanLabel}`
        : `${snapshot.nextSessionOrWebinar.title} · ${snapshot.nextSessionHumanLabel.replace('جلسه بعدی: ', '')}`;

    const path = buildBeforeNowNextPath({
        currentStageNumber: stageNumber,
        stages,
        role: 'parent',
        childId: input.childId,
    });

    return {
        roomTitle: 'ایوان همراهی',
        childName: snapshot.childGrowthStatus.childName,
        lamp,
        weeklyEventLabel,
        coachMessageAuthor: snapshot.coachBar.coachName,
        coachMessageText: snapshot.coachBar.message,
        primaryCtaLabel: 'مشاهده وضعیت کامل',
        primaryCtaHref: input.childId ? `/panel/parent/children/${input.childId}` : '/panel/parent',
        path,
    };
}

export function buildCoachObservatoryModel(input: {
    coachName?: string | null;
    pendingFeedbackItems?: CoachPendingFeedbackItem[];
    sessions?: Array<{
        id: number;
        title?: string | null;
        scheduled_at?: string | null;
        student?: string;
        status: string;
        public_summary?: string | null;
    }>;
}): CoachObservatoryRoomModel {
    const pending = input.pendingFeedbackItems || [];
    const sessions = input.sessions || [];
    const nextUpcoming =
        sessions.find((s) => s.status === 'confirmed' || s.status === 'pending') || sessions[0] || null;
    const missingSummary = sessions.find(
        (s) => s.status === 'completed' && !(s.public_summary && s.public_summary.trim())
    );

    const upcomingSessionLabel = nextUpcoming
        ? `${nextUpcoming.student || 'نوجوان'} · ${nextUpcoming.title || 'جلسه گفت‌وگو'} (${nextUpcoming.scheduled_at || 'به‌زودی'})`
        : 'همه جلسات نزدیک هماهنگ شده‌اند';

    const attentionItemLabel = pending[0]
        ? `${pending[0].studentName}: تمرین «${pending[0].title}» منتظر بازخورد است`
        : missingSummary
          ? `خلاصه عمومی جلسه با ${missingSummary.student || 'نوجوان'} هنوز ثبت نشده است`
          : 'در حال حاضر مورد فوری خارج از برنامه وجود ندارد';

    return {
        roomTitle: 'رصدخانه همراهی',
        coachName: input.coachName || 'کوچ همراه',
        pendingFeedbackCount: pending.length,
        topPendingFeedback: pending[0] || null,
        upcomingSessionLabel,
        attentionItemLabel,
        primaryCtaLabel: 'شروع بازخوردها',
    };
}

export function buildMansionLobbyModel(input: {
    role: AppStaffOrUserRole;
    userName?: string | null;
    currentStageNumber?: number;
    stages?: MinimalGrowthMapStageInput[];
    pendingFeedbackCount?: number;
    adminQueues?: {
        freshRegistrations: AdminOperationalQueueItem[];
        todaysFollowUps: AdminOperationalQueueItem[];
        noActionItems: AdminOperationalQueueItem[];
    };
}): MansionLobbyModel {
    const stageNumber = input.currentStageNumber || CANONICAL_DEMO_DOOR_STATE.currentStageNumber;
    const stages = input.stages || [];
    const activeStage =
        stages.find((s) => s.stageNumber === stageNumber) ||
        CURRICULUM_STAGES.find((s) => s.stageNumber === stageNumber) ||
        CURRICULUM_STAGES[0];

    if (input.role === 'parent') {
        return {
            role: 'parent',
            welcomeHeading: 'نمای نمایشی والد · عمارت رشد',
            subline: 'در این تالار آرام، پیش از ورود به اتاق‌ها جایگاه فعلی مسیر فرزند را می‌بینید (نمونهٔ نمایشی).',
            currentLocationLabel: `مرحله ${toPersianDigitsStr(activeStage.stageNumber)} · ${activeStage.title}`,
            currentStepSummary: formatStageTangibleOutcome(activeStage),
            portals: [
                {
                    id: 'parent_veranda',
                    title: 'ایوان همراهی',
                    poeticRole: 'وضعیت آرام رشد، رویداد هفته و پیام کوچ',
                    currentStationHint: 'اتاق اصلی خانواده',
                    ctaLabel: 'ورود به ایوان همراهی',
                    href: '/panel/parent',
                    primary: true,
                },
                {
                    id: 'full_map_hall',
                    title: 'تالار نقشه کامل',
                    poeticRole: '۱۲ مرحله مسیر و خروجی ملموس هر فصل',
                    currentStationHint: 'چشم‌انداز سالانه',
                    ctaLabel: 'دیدن نقشه کامل',
                    href: '/dashboard/goals',
                    primary: false,
                },
                {
                    id: 'calendar_hall',
                    title: 'گاه‌شمار عمارت',
                    poeticRole: 'جلسات، تمرین‌ها و گفت‌وگوهای پیش‌رو',
                    currentStationHint: 'زمان‌های پیش‌رو',
                    ctaLabel: 'گشودن گاه‌شمار',
                    href: '/dashboard/calendar',
                    primary: false,
                },
            ],
        };
    }

    if (input.role === 'coach' || input.role === 'instructor') {
        const count = input.pendingFeedbackCount ?? 0;
        return {
            role: 'coach',
            welcomeHeading: 'نمای نمایشی کوچ و مدرس · عمارت رشد',
            subline: 'از رصدخانه همراهی به صف بازخوردها، استودیو مراحل یا دفتر عملیات بروید.',
            currentLocationLabel:
                count > 0
                    ? `${toPersianDigitsStr(count)} تمرین نمونه در انتظار بازخورد`
                    : 'صف بازخوردها به‌روز است',
            currentStepSummary: 'گفت‌وگوهای کوچینگ و ویرایشگر مراحل ۱۲گانه آماده بررسی است',
            portals: [
                {
                    id: 'coach_observatory',
                    title: 'رصدخانه همراهی',
                    poeticRole: 'صف بازخوردها، جلسه نزدیک و موارد نیازمند توجه',
                    currentStationHint: 'اتاق اصلی کوچ',
                    ctaLabel: 'ورود به رصدخانه همراهی',
                    href: '/panel/coach',
                    primary: true,
                },
                {
                    id: 'crm_hall',
                    title: 'دفتر عملیات عمارت (CRM)',
                    poeticRole: 'خط زمانی ۷ مرحله‌ای همراهی و پیگیری خانواده‌ها',
                    currentStationHint: 'پرونده واحد مخاطبان',
                    ctaLabel: 'گشودن دفتر عملیات',
                    href: '/crm',
                    primary: false,
                },
                {
                    id: 'calendar_hall',
                    title: 'گاه‌شمار عمارت',
                    poeticRole: 'تقویم جلسات، کارگاه‌ها و گفت‌وگوهای مشاوره',
                    currentStationHint: 'برنامه هفته',
                    ctaLabel: 'دیدن گاه‌شمار',
                    href: '/dashboard/calendar',
                    primary: false,
                },
            ],
        };
    }

    if (input.role === 'admin') {
        const freshCount = input.adminQueues?.freshRegistrations.length ?? 0;
        const followCount = input.adminQueues?.todaysFollowUps.length ?? 0;
        return {
            role: 'admin',
            welcomeHeading: 'نمای نمایشی مدیریت · تالار راهبری عمارت',
            subline: 'جریان‌های عملیاتی نمونه، پرونده‌های همراهی و زمان‌بندی مرکز در دسترس است.',
            currentLocationLabel: `${toPersianDigitsStr(freshCount)} ثبت‌نام نمونه · ${toPersianDigitsStr(followCount)} پیگیری امروز`,
            currentStepSummary: 'تالارهای عملیاتی و وضعیت سرویس‌ها آماده بررسی است',
            portals: [
                {
                    id: 'admin_hall',
                    title: 'تالار راهبری عمارت',
                    poeticRole: 'ثبت‌نام‌های تازه، پیگیری امروز و موارد بدون اقدام',
                    currentStationHint: 'مرکز راهبری',
                    ctaLabel: 'ورود به تالار راهبری',
                    href: '/admin',
                    primary: true,
                },
                {
                    id: 'crm_hall',
                    title: 'دفتر عملیات عمارت (CRM)',
                    poeticRole: 'خط زمانی پیوسته خانواده‌ها و ویرایش پیگیری',
                    currentStationHint: 'پرونده‌های فعال',
                    ctaLabel: 'گشودن دفتر عملیات',
                    href: '/crm',
                    primary: false,
                },
                {
                    id: 'calendar_hall',
                    title: 'گاه‌شمار عمارت',
                    poeticRole: 'جلسات حضوری، کارگاه‌ها و گفت‌وگوهای پذیرش',
                    currentStationHint: 'تقویم عملیاتی',
                    ctaLabel: 'دیدن گاه‌شمار',
                    href: '/dashboard/calendar',
                    primary: false,
                },
            ],
        };
    }

    // Student default
    return {
        role: input.role,
        welcomeHeading: 'نمای نمایشی نوجوان · عمارت رشد',
        subline: 'یک لحظه ایستادن در لابی و سپس ورود مستقیم به کارگاه مأموریت امروز (نمونهٔ نمایشی).',
        currentLocationLabel: `مرحله ${toPersianDigitsStr(activeStage.stageNumber)} · ${activeStage.title}`,
        currentStepSummary: formatStageTangibleOutcome(activeStage),
        portals: [
            {
                id: 'student_workshop',
                title: 'کارگاه مسیر',
                poeticRole: 'مأموریت امروز، خروجی ملموس مرحله و یادداشت کوچ',
                currentStationHint: 'اتاق اصلی نوجوان',
                ctaLabel: 'ورود به کارگاه مسیر',
                href: '/dashboard',
                primary: true,
            },
            {
                id: 'full_map_hall',
                title: 'تالار نقشه کامل',
                poeticRole: '۱۲ مرحله مسیر در ۶ فاز و هدف‌های شخصی',
                currentStationHint: 'مسیر کامل من',
                ctaLabel: 'دیدن نقشه کامل',
                href: '/dashboard/goals',
                primary: false,
            },
            {
                id: 'calendar_hall',
                title: 'گاه‌شمار عمارت',
                poeticRole: 'کلاس‌ها، تکلیف‌ها و گفت‌وگوهای پیش‌رو',
                currentStationHint: 'زمان‌بندی پیش‌رو',
                ctaLabel: 'گشودن گاه‌شمار',
                href: '/dashboard/calendar',
                primary: false,
            },
        ],
    };
}

export function getMansionArchiveGroups(role: AppStaffOrUserRole): MansionArchiveGroup[] {
    const groups: MansionArchiveGroup[] = [
        {
            id: 'learning',
            title: 'مسیر «طراحی آینده نوجوان» و تمرین‌ها',
            items: [
                {
                    id: 'courses',
                    label: 'مسیر آموزشی من',
                    description: 'دسترسی به مراحل دورهٔ «طراحی آینده نوجوان»',
                    href: '/dashboard/courses',
                },
                {
                    id: 'assignments',
                    label: 'بایگانی تکالیف و بازخوردها',
                    description: 'مشاهده تمرین‌های ارسال‌شده و بازخورد کوچ',
                    href: '/dashboard/assignments',
                },
                {
                    id: 'sessions',
                    label: 'بایگانی جلسات کوچینگ',
                    description: 'سابقه گفت‌وگوها و هماهنگی جلسهٔ بعدی',
                    href: '/dashboard/sessions',
                },
                {
                    id: 'certificates',
                    label: 'گواهینامه‌ها و کارنامه',
                    description: 'نمای جمع‌بندی مراحل تکمیل‌شده',
                    href: '/dashboard/certificates',
                },
            ],
        },
        {
            id: 'companion',
            title: 'همراهی، تنظیمات و حریم خصوصی',
            items: [
                {
                    id: 'reminders',
                    label: 'مرکز پیام‌ها و یادآوری‌ها',
                    description: 'تنظیمات یادآوری داخل پنل و موارد اخیر',
                    href: '/dashboard/reminders',
                },
                {
                    id: 'profile',
                    label: 'نمایه و تنظیمات',
                    description: 'اطلاعات پایه و تنظیمات محیط پنل',
                    href: '/profile',
                },
                {
                    id: 'support',
                    label: 'پشتیبانی و گفت‌وگو',
                    description: 'ارسال پیام به تیم همراهی مرکز',
                    href: '/dashboard/support',
                },
                {
                    id: 'privacy',
                    label: 'پیش‌نویس حریم خصوصی',
                    description: 'شفافیت نگهداری و امنیت اطلاعات',
                    href: '/privacy',
                },
            ],
        },
    ];

    if (role === 'coach' || role === 'instructor' || role === 'admin') {
        groups.unshift({
            id: 'staff-chambers',
            title: 'تالارهای تخصصی همراهی و مدیریت',
            items: [
                {
                    id: 'instructor-studio',
                    label: 'استودیو ویرایش ۱۲ مرحله (مدرس)',
                    description: 'مشاهده و مدیریت سرفصل‌ها و خروجی‌های دوره',
                    href: '/panel/instructor',
                },
                {
                    id: 'crm-chamber',
                    label: 'دفتر عملیات عمارت (CRM)',
                    description: 'مشاهده خط زمانی ۷ مرحله‌ای و ثبت پیگیری',
                    href: '/crm',
                },
                {
                    id: 'calendar-chamber',
                    label: 'گاه‌شمار یکپارچه عمارت',
                    description: 'تمام جلسات، کارگاه‌ها و گفت‌وگوها',
                    href: '/dashboard/calendar',
                },
                ...(role === 'admin'
                    ? [
                          {
                              id: 'admin-courses',
                              label: 'مدیریت برنامهٔ ۱۲ مرحله‌ای',
                              description: 'ویرایش سرفصل‌ها و جلسات آموزشی',
                              href: '/admin/courses',
                          },
                          {
                              id: 'admin-leads',
                              label: 'سرنخ‌ها و پذیرش (Leads)',
                              description: 'مدیریت سرنخ‌های ورودی سایت',
                              href: '/admin/leads',
                          },
                          {
                              id: 'admin-reports',
                              label: 'گزارش‌ها و لاگ‌های حسابرسی',
                              description: 'سوابق دسترسی و تغییرات سیستمی',
                              href: '/admin/reports',
                          },
                      ]
                    : []),
            ],
        });
    }

    return groups;
}
