import {
    CANONICAL_DEMO_DOOR_STATE,
    CURRICULUM_STAGES,
    type StageWithProgress,
    type UnifiedScheduleItem,
} from './curriculum';
import {
    LEAD_STATUS_MAP,
    maskIranPhone,
    normalizeLeadStatus,
    type CrmLeadStatus,
} from './leadCapture';
import { INTRO_ROLE_SESSION_KEY, type HomeViewStage } from './parentStoryPlayerLogic';

export type PanelPerspectiveRole = 'parent' | 'student';
export type AppStaffOrUserRole = 'student' | 'parent' | 'instructor' | 'coach' | 'admin';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigitsStr(value: string | number): string {
    return String(value).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

const TANGIBLE_OUTCOME_OVERRIDES: Record<number, string> = {
    1: 'پس از این مرحله: پروفایل خودشناسی کامل می‌شود',
    2: 'پس از این مرحله: دفترچه شواهد موفقیت و ذهنیت رشد تکمیل می‌شود',
    3: 'پس از این مرحله: تقویم هفتگی متعادل و برنامه عادت ۲۱ روزه آماده می‌شود',
    4: 'پس از این مرحله: ساختار ارائه ۳ دقیقه‌ای و فن بیان شفاف آماده می‌شود',
};

export function formatStageTangibleOutcome(stage: {
    stageNumber: number;
    title?: string;
    deliverable?: string;
}): string {
    if (TANGIBLE_OUTCOME_OVERRIDES[stage.stageNumber]) {
        return TANGIBLE_OUTCOME_OVERRIDES[stage.stageNumber];
    }
    const base = (stage.deliverable || stage.title || 'خروجی عملی مرحله').trim();
    return `پس از این مرحله: ${base} آماده می‌شود`;
}

export function formatHumanProgressSummary(input: {
    currentStageNumber?: number;
    stages?: MinimalGrowthMapStageInput[];
}): {
    phaseProgressLabel: string;
    nextGapLabel: string;
    currentStageShort: string;
    nextStageShort: string;
} {
    const stages: MinimalGrowthMapStageInput[] =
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
            ? stages.find((s) => s.stageNumber === input.currentStageNumber)
            : undefined) ||
        stages.find((s) => s.status !== 'completed') ||
        stages[0];

    const activeIdx = stages.findIndex((s) => s.stageNumber === activeStage.stageNumber);
    const nextStage = activeIdx >= 0 && activeIdx + 1 < stages.length ? stages[activeIdx + 1] : null;

    const totalPhases = 6;
    const currentPhaseNum = Math.min(totalPhases, Math.max(1, activeStage.phaseNumber || 1));

    const remainingInActiveStage =
        Number(!activeStage.sessionCompleted) +
        Number(!activeStage.assignmentSubmitted) +
        Number(!activeStage.quizPassed);

    const nextGapLabel =
        remainingInActiveStage <= 1
            ? 'یک گام تا مرحله بعد'
            : `${toPersianDigitsStr(remainingInActiveStage)} گام تا مرحله بعد`;

    const totalStages = stages.length || 12;

    return {
        phaseProgressLabel: `مرحله ${toPersianDigitsStr(activeStage.stageNumber)} از ${toPersianDigitsStr(totalStages)} · فاز ${toPersianDigitsStr(currentPhaseNum)} از ${toPersianDigitsStr(totalPhases)}`,
        nextGapLabel,
        currentStageShort: `مرحله ${toPersianDigitsStr(activeStage.stageNumber)}`,
        nextStageShort: nextStage
            ? `مرحله ${toPersianDigitsStr(nextStage.stageNumber)}`
            : 'جمع‌بندی مسیر',
    };
}

function toHumanClockLabel(rawTime?: string | null): string {
    if (!rawTime) return '';
    const normalized = rawTime
        .replace(/[۰-۹]/g, (c) => String(PERSIAN_DIGITS.indexOf(c)))
        .trim();
    const match = normalized.match(/(\d{1,2})(?::(\d{2}))?/);
    if (!match) return rawTime;
    const hour24 = Number(match[1]);
    const mins = match[2] ? Number(match[2]) : 0;
    const hour12 = hour24 > 12 ? hour24 - 12 : hour24 === 0 ? 12 : hour24;
    if (mins === 30) {
        return `ساعت ${toPersianDigitsStr(hour12)} و نیم`;
    }
    if (mins > 0) {
        return `ساعت ${toPersianDigitsStr(hour12)}:${toPersianDigitsStr(String(mins).padStart(2, '0'))}`;
    }
    return `ساعت ${toPersianDigitsStr(hour12)}`;
}

export function formatHumanRelativeDate(input: {
    dateLabel?: string | null;
    timeLabel?: string | null;
    isoDate?: string | null;
    kind: 'session' | 'deadline';
    referenceNow?: Date;
}): string {
    const prefix = input.kind === 'session' ? 'جلسه بعدی:' : 'مهلت:';

    if (input.isoDate && input.referenceNow) {
        const target = new Date(input.isoDate);
        if (!Number.isNaN(target.getTime())) {
            const refStart = new Date(
                input.referenceNow.getFullYear(),
                input.referenceNow.getMonth(),
                input.referenceNow.getDate()
            );
            const targetStart = new Date(
                target.getFullYear(),
                target.getMonth(),
                target.getDate()
            );
            const diffDays = Math.round(
                (targetStart.getTime() - refStart.getTime()) / (1000 * 60 * 60 * 24)
            );
            if (diffDays === 0) {
                const clock = toHumanClockLabel(input.timeLabel);
                return input.kind === 'deadline'
                    ? 'مهلت: تا امروز'
                    : clock
                      ? `${prefix} امروز ${clock}`
                      : `${prefix} امروز`;
            }
            if (diffDays === 1) {
                const clock = toHumanClockLabel(input.timeLabel);
                return input.kind === 'deadline'
                    ? 'مهلت: تا فردا'
                    : clock
                      ? `${prefix} فردا ${clock}`
                      : `${prefix} فردا`;
            }
        }
    }

    if (input.kind === 'deadline') {
        const raw = (input.dateLabel || '').trim();
        if (!raw || raw.includes('فردا')) return 'مهلت: تا فردا';
        if (raw.includes('امروز')) return 'مهلت: تا امروز';
        const weekdayMatch = raw.match(/(شنبه|یکشنبه|یک‌شنبه|دوشنبه|سه‌شنبه|چهارشنبه|پنج‌شنبه|پنجشنبه|جمعه)/);
        if (weekdayMatch) return `مهلت: تا ${weekdayMatch[1]}`;
        return 'مهلت: تا فردا';
    }

    const rawDate = (input.dateLabel || '').trim();
    const weekdayMatch = rawDate.match(/(شنبه|یکشنبه|یک‌شنبه|دوشنبه|سه‌شنبه|چهارشنبه|پنج‌شنبه|پنجشنبه|جمعه)/);
    const extractedTime =
        input.timeLabel ||
        (rawDate.match(/ساعت\s*[۰-۹0-9:]+/)?.[0] ?? '');
    const clock = toHumanClockLabel(extractedTime);
    const dayWord = weekdayMatch ? weekdayMatch[1] : 'این هفته';
    return clock ? `${prefix} ${dayWord} ${clock}` : `${prefix} ${dayWord}`;
}

export interface RoleResolutionInput {
    userRoles?: string[] | null;
    primaryRole?: string | null;
    activeDemoRole?: string | null;
    sessionRole?: string | null;
}

export const INTRO_SEEN_STORAGE_KEY = 'roshd_intro_seen_v1';

export function readIntroSeen(): boolean {
    if (typeof window === 'undefined') return false;
    try {
        return (
            window.localStorage.getItem(INTRO_SEEN_STORAGE_KEY) === '1' ||
            window.sessionStorage.getItem(INTRO_SEEN_STORAGE_KEY) === '1'
        );
    } catch {
        return false;
    }
}

export function markIntroSeen(): void {
    if (typeof window === 'undefined') return;
    try {
        window.localStorage.setItem(INTRO_SEEN_STORAGE_KEY, '1');
        window.sessionStorage.setItem(INTRO_SEEN_STORAGE_KEY, '1');
    } catch {
        // Ignore restricted storage environments
    }
}

/**
 * Determines the initial Home view stage from the URL query string.
 * By default, "/" opens directly to the single-screen Mansion Lobby ('normal')
 * with zero phone gate barrier and no forced intro.
 * - "?enter=panel" or "?stage=gateway" opens the explicit panel login screen.
 * - "?intro=1" or "?stage=sequence" opens the optional 5-scene story ("تماشای داستان").
 */
export function resolveInitialHomeStage(search: string, _introSeen = false): HomeViewStage {
    if (search) {
        try {
            const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
            const enter = params.get('enter');
            const stage = params.get('stage');
            const view = params.get('view');
            const intro = params.get('intro');
            if (enter === 'panel' || stage === 'gateway') {
                return 'gateway';
            }
            if (intro === '1' || stage === 'sequence') {
                return 'sequence';
            }
            if (view === 'overview' || stage === 'normal') {
                return 'normal';
            }
        } catch {
            return 'normal';
        }
    }
    return 'normal';
}

export const ACTIVE_DEMO_ROLE_STORAGE_KEY = 'roshd_active_demo_role_v1';

const VALID_DEMO_ROLES: ReadonlySet<AppStaffOrUserRole> = new Set([
    'student',
    'parent',
    'instructor',
    'coach',
    'admin',
]);

const DEFAULT_ROLE_PATHS: Record<AppStaffOrUserRole, string> = {
    student: '/dashboard',
    parent: '/panel/parent',
    instructor: '/panel/instructor',
    coach: '/panel/coach',
    admin: '/admin',
};

export function isValidAppDemoRole(value: unknown): value is AppStaffOrUserRole {
    return typeof value === 'string' && VALID_DEMO_ROLES.has(value as AppStaffOrUserRole);
}

export function readActiveDemoRole(): AppStaffOrUserRole | null {
    if (typeof window === 'undefined') return null;
    try {
        const val =
            window.sessionStorage.getItem(ACTIVE_DEMO_ROLE_STORAGE_KEY) ||
            window.localStorage.getItem(ACTIVE_DEMO_ROLE_STORAGE_KEY);
        return isValidAppDemoRole(val) ? val : null;
    } catch {
        return null;
    }
}

export function writeActiveDemoRole(role: AppStaffOrUserRole): void {
    if (typeof window === 'undefined') return;
    try {
        window.sessionStorage.setItem(ACTIVE_DEMO_ROLE_STORAGE_KEY, role);
        window.localStorage.setItem(ACTIVE_DEMO_ROLE_STORAGE_KEY, role);
        const isHttps = window.location.protocol === 'https:';
        document.cookie = isHttps
            ? `roshd_demo_role=${encodeURIComponent(role)}; path=/; SameSite=None; Secure; Partitioned; max-age=2592000`
            : `roshd_demo_role=${encodeURIComponent(role)}; path=/; SameSite=Lax; max-age=2592000`;
        if (role === 'parent' || role === 'student') {
            window.sessionStorage.setItem(INTRO_ROLE_SESSION_KEY, role);
        } else {
            window.sessionStorage.removeItem(INTRO_ROLE_SESSION_KEY);
        }
    } catch {
        // Ignore restricted storage environments
    }
}

/**
 * Switches demo persona role using fetch with graceful error handling instead of
 * Inertia's XHR POST, preventing unhandled HttpNetworkError rejections on transient
 * network blips or server restarts.
 */
export async function performSafeDemoRoleSwitch(options: {
    role: AppStaffOrUserRole;
    redirectTo?: string;
    fetchImpl?: typeof fetch;
    onNavigate?: (targetPath: string, role: AppStaffOrUserRole) => void;
    onFinish?: () => void;
}): Promise<{ ok: boolean; targetPath: string }> {
    const role = isValidAppDemoRole(options.role) ? options.role : 'student';
    const targetPath = (options.redirectTo || DEFAULT_ROLE_PATHS[role] || '/dashboard').trim();

    writeActiveDemoRole(role);

    const fetcher =
        options.fetchImpl ?? (typeof window !== 'undefined' ? window.fetch.bind(window) : null);

    let synced = false;
    if (fetcher) {
        try {
            const response = await fetcher('/api/demo/switch-role', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-Demo-Role': role,
                },
                credentials: 'same-origin',
                keepalive: true,
                body: JSON.stringify({
                    role,
                    redirect_to: targetPath,
                }),
            });
            synced = Boolean(response && response.ok);
            if (typeof response?.text === 'function') {
                await response.text().catch(() => '');
            }
        } catch {
            synced = false;
        }
    }

    try {
        options.onNavigate?.(targetPath, role);
    } finally {
        options.onFinish?.();
    }

    return { ok: synced, targetPath };
}

export function readSessionIntroRole(): PanelPerspectiveRole | null {
    if (typeof window === 'undefined') return null;
    try {
        const val = window.sessionStorage.getItem(INTRO_ROLE_SESSION_KEY);
        return val === 'parent' || val === 'student' ? val : null;
    } catch {
        return null;
    }
}

export function writeSessionIntroRole(role: PanelPerspectiveRole): void {
    if (typeof window === 'undefined') return;
    try {
        window.sessionStorage.setItem(INTRO_ROLE_SESSION_KEY, role);
        window.sessionStorage.setItem(ACTIVE_DEMO_ROLE_STORAGE_KEY, role);
    } catch {
        // Ignore restricted sessionStorage environments
    }
}

export function resolveEffectivePanelRole(input: RoleResolutionInput): AppStaffOrUserRole {
    if (
        input.activeDemoRole === 'admin' ||
        input.activeDemoRole === 'coach' ||
        input.activeDemoRole === 'instructor' ||
        input.activeDemoRole === 'parent' ||
        input.activeDemoRole === 'student'
    ) {
        return input.activeDemoRole;
    }
    const demo = readActiveDemoRole();
    if (demo === 'admin' || demo === 'coach' || demo === 'instructor' || demo === 'parent') {
        return demo;
    }
    if (input.sessionRole === 'parent' || input.sessionRole === 'student') {
        return input.sessionRole;
    }
    if (demo === 'student') {
        return 'student';
    }
    const primary = input.primaryRole;
    if (
        primary === 'admin' ||
        primary === 'coach' ||
        primary === 'instructor' ||
        primary === 'parent' ||
        primary === 'student'
    ) {
        return primary;
    }
    const roles = input.userRoles || [];
    if (roles.includes('super-admin') || roles.includes('admin')) return 'admin';
    if (roles.includes('coach')) return 'coach';
    if (roles.includes('instructor')) return 'instructor';
    if (roles.includes('parent')) return 'parent';
    return 'student';
}

export function resolveParentOrStudentPerspective(
    input: RoleResolutionInput
): PanelPerspectiveRole {
    if (input.activeDemoRole === 'student') return 'student';
    const effective = resolveEffectivePanelRole(input);
    if (effective === 'parent') return 'parent';
    if (input.sessionRole === 'parent') return 'parent';
    return 'student';
}

/**
 * RBAC check for the protected internal /crm workspace.
 * Strictly allows only coach or admin/super-admin roles.
 */
export function canAccessInternalCrm(input: RoleResolutionInput): boolean {
    const demo = input.activeDemoRole;
    if (demo === 'coach' || demo === 'admin') {
        return true;
    }
    if (demo === 'student' || demo === 'parent' || demo === 'instructor') {
        return false;
    }
    const primary = input.primaryRole;
    if (primary === 'coach' || primary === 'admin') {
        return true;
    }
    const roles = input.userRoles || [];
    return roles.includes('coach') || roles.includes('admin') || roles.includes('super-admin');
}

// =========================================================================
// Minimal Growth Map: «الان اینجایی / گام بعدی / بعدش چه باز می‌شود»
// Zero XP, zero streaks, zero badges, zero gamification.
// =========================================================================
export interface MinimalGrowthMapData {
    perspective: PanelPerspectiveRole;
    heading: string;
    currentStepLabel: string;
    currentPhaseLabel: string;
    nextStepLabel: string;
    unlocksNextLabel: string;
    actionLabel: string;
    actionHref: string;
}

export interface MinimalGrowthMapStageInput {
    stageNumber: number;
    phaseNumber: number;
    phaseTitle: string;
    title: string;
    deliverable?: string;
    status?: string;
    assignmentSubmitted?: boolean;
    sessionCompleted?: boolean;
    quizPassed?: boolean;
}

export function buildMinimalGrowthMap(
    perspective: PanelPerspectiveRole,
    stagesInput: MinimalGrowthMapStageInput[] = [],
    currentStageNumber?: number,
    childId?: number | null
): MinimalGrowthMapData {
    const sourceStages: MinimalGrowthMapStageInput[] =
        stagesInput.length > 0
            ? stagesInput
            : CURRICULUM_STAGES.map((st) => ({
                  stageNumber: st.stageNumber,
                  phaseNumber: st.phaseNumber,
                  phaseTitle: st.phaseTitle,
                  title: st.title,
                  deliverable: st.deliverable,
                  status: st.stageNumber === 1 ? 'in_progress' : 'not_started',
              }));

    const activeStage =
        (currentStageNumber
            ? sourceStages.find((s) => s.stageNumber === currentStageNumber)
            : undefined) ||
        sourceStages.find((s) => s.status !== 'completed') ||
        sourceStages[sourceStages.length - 1];

    const activeIdx = sourceStages.findIndex(
        (s) => s.stageNumber === activeStage.stageNumber
    );
    const nextStage =
        activeIdx >= 0 && activeIdx + 1 < sourceStages.length
            ? sourceStages[activeIdx + 1]
            : null;
    const afterNextStage =
        activeIdx >= 0 && activeIdx + 2 < sourceStages.length
            ? sourceStages[activeIdx + 2]
            : null;

    const allCompleted = sourceStages.every((s) => s.status === 'completed');

    const activeStagePersian = toPersianDigitsStr(activeStage.stageNumber);
    const activePhasePersian = toPersianDigitsStr(activeStage.phaseNumber);

    const currentStepLabel = allCompleted
        ? `تکمیل مرحله ${activeStagePersian}: ${activeStage.title}`
        : `مرحله ${activeStagePersian}: ${activeStage.title}`;

    const currentPhaseLabel = `فاز ${activePhasePersian} · ${activeStage.phaseTitle}`;

    let nextStepLabel: string;
    if (allCompleted) {
        nextStepLabel = 'مرور پرونده نهایی و گفت‌وگوی جمع‌بندی با کوچ';
    } else if (!activeStage.sessionCompleted) {
        nextStepLabel =
            perspective === 'parent'
                ? `حضور یا پیگیری جلسه مرحله ${activeStagePersian}`
                : `تکمیل جلسه و فعالیت مرحله ${activeStagePersian}`;
    } else if (!activeStage.assignmentSubmitted) {
        nextStepLabel =
            perspective === 'parent'
                ? `ثبت تکلیف مرحله ${activeStagePersian} توسط فرزند`
                : `ارسال تکلیف مرحله ${activeStagePersian}: ${activeStage.deliverable || activeStage.title}`;
    } else if (!activeStage.quizPassed) {
        nextStepLabel =
            perspective === 'parent'
                ? `تکمیل ارزیابی مرحله ${activeStagePersian}`
                : `آزمون مرحله ${activeStagePersian}: ${activeStage.title}`;
    } else if (activeStage.status && activeStage.status !== 'completed') {
        nextStepLabel =
            perspective === 'parent'
                ? `جمع‌بندی فعالیت‌های مرحله ${activeStagePersian}`
                : `ادامه مرحله ${activeStagePersian}: ${activeStage.title}`;
    } else if (nextStage) {
        nextStepLabel = `مرحله ${toPersianDigitsStr(nextStage.stageNumber)}: ${nextStage.title}`;
    } else {
        nextStepLabel = `تکمیل ارزیابی مرحله ${activeStagePersian}`;
    }

    const unlocksNextLabel = afterNextStage
        ? `مرحله ${toPersianDigitsStr(afterNextStage.stageNumber)}: ${afterNextStage.title}`
        : nextStage
          ? `فاز ${toPersianDigitsStr(nextStage.phaseNumber)} (${nextStage.phaseTitle})`
          : 'پرونده جمع‌بندی مسیر ۱۲ مرحله‌ای';

    const courseLearnHref = `/dashboard/courses/designing-teen-future-vip/learn/${activeStage.stageNumber}`;

    return {
        perspective,
        heading: perspective === 'parent' ? 'مسیر رشد فرزند در یک نگاه' : 'نقشه رشد من',
        currentStepLabel,
        currentPhaseLabel,
        nextStepLabel,
        unlocksNextLabel,
        actionLabel: perspective === 'parent' ? 'مشاهده جزئیات پرونده' : 'ورود به این مرحله',
        actionHref:
            perspective === 'parent' && childId
                ? `/panel/parent/children/${childId}`
                : perspective === 'parent'
                  ? '/panel/parent#details'
                  : courseLearnHref,
    };
}

// =========================================================================
// Role-Driven Calm Dashboards (Parent 5 items vs Student 4 items)
// =========================================================================
export interface DashboardAssignmentLike {
    id: number;
    title: string;
    course?: string;
    lesson_id?: number | null;
    stage_number?: number;
    content?: string;
    status: string;
    status_key?: 'submitted' | 'in_review' | 'graded';
    status_label?: string;
    score?: number | null;
    max_score?: number;
    feedback?: string | null;
    next_step?: string | null;
    attachment_name?: string | null;
    attachment_url?: string | null;
    external_url?: string | null;
    submitted_at?: string | null;
    url?: string | null;
    is_demo_data?: boolean;
}

export interface DashboardSessionLike {
    id: number;
    title?: string | null;
    scheduled_at?: string | null;
    status?: string;
    coach?: string | null;
    platform_label?: string | null;
    public_summary?: string | null;
    // Note: confidential_report is NEVER read or surfaced to parent/student views.
}

export interface ParentFocusSnapshot {
    primaryAction: {
        title: string;
        description: string;
        ctaLabel: string;
        href: string;
    };
    humanProgressLabel: string;
    stepsToNextLabel: string;
    nextSessionHumanLabel: string;
    deadlineHumanLabel: string;
    compactGrowthRow: {
        currentLabel: string;
        nextLabel: string;
        linkLabel: string;
        href: string;
    };
    coachBar: {
        coachName: string;
        message: string;
        linkLabel: string;
        href: string;
    };
    // Exact Parent blocks:
    childGrowthStatus: {
        childName: string;
        subtitle: string;
        statusText: string;
        href: string;
    };
    nextAction: {
        title: string;
        detail: string;
        ctaLabel: string;
        href: string;
    };
    nextSessionOrWebinar: {
        title: string;
        timeLabel: string;
        placeLabel: string;
        href: string;
    };
    attentionAssignment: {
        hasAttentionItem: boolean;
        title: string;
        detail: string;
        href: string;
    };
    coachMessage: {
        coachName: string;
        message: string;
        dateLabel: string;
        href: string;
    };
}

export function buildParentFocusSnapshot(input: {
    childName?: string | null;
    childGrade?: string | null;
    childId?: number | null;
    overallProgressPercent?: number;
    attendanceRate?: number;
    currentStageNumber?: number;
    stages?: MinimalGrowthMapStageInput[];
    currentStageTitle?: string | null;
    assignments?: DashboardAssignmentLike[];
    sessions?: DashboardSessionLike[];
    unifiedSchedule?: UnifiedScheduleItem[];
}): ParentFocusSnapshot {
    const childName = input.childName || 'فرزند شما';
    const gradePart = input.childGrade ? ` · ${input.childGrade}` : '';
    const childHref = input.childId ? `/panel/parent/children/${input.childId}` : '/panel/parent';

    const progressSummary = formatHumanProgressSummary({
        currentStageNumber:
            input.currentStageNumber || CANONICAL_DEMO_DOOR_STATE.currentStageNumber,
        stages: input.stages,
    });

    const assignments = input.assignments || [];
    const pendingAssignment = assignments.find((a) => a.status !== 'graded');
    const latestGraded = assignments.find((a) => a.status === 'graded' && a.feedback);

    const sessions = input.sessions || [];
    const upcomingCoachSession = sessions.find(
        (s) => s.status === 'confirmed' || s.status === 'pending'
    );
    const scheduleItems = input.unifiedSchedule || [];
    const nextScheduleSession = scheduleItems.find(
        (item) =>
            item.type === 'in_person_class' ||
            item.type === 'webinar' ||
            item.type === 'coaching'
    );
    const nextDeadlineItem = scheduleItems.find((item) => item.type === 'assignment_deadline');

    const latestPublicCoachSummary =
        sessions.find((s) => Boolean(s.public_summary && s.public_summary.trim())) || null;

    const nextSessionTitle =
        upcomingCoachSession?.title ||
        nextScheduleSession?.title ||
        'هماهنگی جلسه گفت‌وگو و پیگیری دوره';
    const nextSessionTime =
        upcomingCoachSession?.scheduled_at ||
        (nextScheduleSession
            ? `${nextScheduleSession.dateLabel} · ${nextScheduleSession.timeLabel}`
            : 'سه‌شنبه ساعت ۱۶:۰۰');
    const nextSessionPlace =
        upcomingCoachSession?.platform_label ||
        nextScheduleSession?.locationOrPlatform ||
        'مرکز رشد دکتر بیدی';
    const nextSessionHref = input.childId
        ? `/panel/parent/children/${input.childId}`
        : '/dashboard/sessions';

    const nextSessionHumanLabel = formatHumanRelativeDate({
        dateLabel: nextScheduleSession?.dateLabel || upcomingCoachSession?.scheduled_at,
        timeLabel: nextScheduleSession?.timeLabel || upcomingCoachSession?.scheduled_at,
        isoDate: nextScheduleSession?.isoDate,
        kind: 'session',
    });

    const deadlineHumanLabel = formatHumanRelativeDate({
        dateLabel: nextDeadlineItem?.dateLabel || 'فردا',
        isoDate: nextDeadlineItem?.isoDate,
        kind: 'deadline',
    });

    const primaryAction = pendingAssignment
        ? {
              title: `رشد این هفته ${childName}: پیگیری «${pendingAssignment.title}»`,
              description: `یک تمرین در انتظار تکمیل یا بررسی است؛ گزارش کامل و برنامه همراهی آماده مشاهده است.`,
              ctaLabel: 'مشاهده وضعیت کامل',
              href: childHref,
          }
        : upcomingCoachSession
          ? {
                title: `همراهی با مسیر رشد ${childName}`,
                description: `${upcomingCoachSession.title || 'جلسه گفت‌وگو'} (${nextSessionHumanLabel.replace('جلسه بعدی: ', '')})`,
                ctaLabel: 'مشاهده وضعیت کامل',
                href: childHref,
            }
          : {
                title: `رشد این هفته ${childName}`,
                description: input.currentStageTitle
                    ? `فرزندتان اکنون در «${input.currentStageTitle}» قرار دارد.`
                    : 'خلاصه وضعیت پیشرفت و برنامه پیش‌رو آماده مشاهده است.',
                ctaLabel: 'مشاهده وضعیت کامل',
                href: childHref,
            };

    const coachBarMessage =
        latestPublicCoachSummary?.public_summary ||
        latestGraded?.feedback ||
        'گزارش عمومی جلسه کوچینگ به‌محض ثبت در این نوار نمایش داده می‌شود.';

    return {
        primaryAction,
        humanProgressLabel: progressSummary.phaseProgressLabel,
        stepsToNextLabel: progressSummary.nextGapLabel,
        nextSessionHumanLabel,
        deadlineHumanLabel,
        compactGrowthRow: {
            currentLabel: progressSummary.currentStageShort,
            nextLabel: progressSummary.nextStageShort,
            linkLabel: 'دیدن نقشه کامل',
            href: '/dashboard/goals',
        },
        coachBar: {
            coachName: latestPublicCoachSummary?.coach || 'پیام کوچ',
            message: coachBarMessage,
            linkLabel: 'دیدن بازخورد کامل',
            href: childHref,
        },
        childGrowthStatus: {
            childName: `${childName}${gradePart}`,
            subtitle: input.currentStageTitle || 'برنامه یک‌ساله رشد نوجوان',
            statusText: `${progressSummary.phaseProgressLabel} · ${progressSummary.nextGapLabel}`,
            href: childHref,
        },
        nextAction: {
            title: primaryAction.title,
            detail: primaryAction.description,
            ctaLabel: primaryAction.ctaLabel,
            href: primaryAction.href,
        },
        nextSessionOrWebinar: {
            title: nextSessionTitle,
            timeLabel: nextSessionTime,
            placeLabel: nextSessionPlace,
            href: nextSessionHref,
        },
        attentionAssignment: pendingAssignment
            ? {
                  hasAttentionItem: true,
                  title: pendingAssignment.title,
                  detail: `در انتظار بررسی · ${deadlineHumanLabel}`,
                  href: pendingAssignment.url || childHref,
              }
            : latestGraded
              ? {
                    hasAttentionItem: false,
                    title: `آخرین تمرین بررسی‌شده: ${latestGraded.title}`,
                    detail: 'در حال حاضر مورد عقب‌افتاده‌ای وجود ندارد.',
                    href: latestGraded.url || childHref,
                }
              : {
                    hasAttentionItem: false,
                    title: 'مورد عقب‌افتاده‌ای ثبت نشده است',
                    detail: 'فرزندتان در حال حاضر تمرین عقب‌افتاده ندارد.',
                    href: childHref,
                },
        coachMessage: {
            coachName: latestPublicCoachSummary?.coach || 'کوچ همراه',
            message: coachBarMessage,
            dateLabel: nextSessionHumanLabel.replace('جلسه بعدی: ', ''),
            href: childHref,
        },
    };
}

export interface StudentFocusSnapshot {
    primaryAction: {
        title: string;
        description: string;
        ctaLabel: string;
        href: string;
    };
    humanProgressLabel: string;
    stepsToNextLabel: string;
    nextSessionHumanLabel: string;
    deadlineHumanLabel: string;
    compactGrowthRow: {
        currentLabel: string;
        nextLabel: string;
        linkLabel: string;
        href: string;
    };
    coachBar: {
        coachName: string;
        message: string;
        linkLabel: string;
        href: string;
    };
    todayMission: {
        title: string;
        detail: string;
        ctaLabel: string;
        href: string;
    };
    continueAssignment: {
        title: string;
        statusLabel: string;
        href: string;
    };
    coachFeedback: {
        authorLabel: string;
        message: string;
        href: string;
    };
    nextRoadmapStep: MinimalGrowthMapData;
}

export function buildStudentFocusSnapshot(input: {
    currentStageNumber?: number;
    stages?: MinimalGrowthMapStageInput[];
    assignments?: DashboardAssignmentLike[];
    sessions?: DashboardSessionLike[];
    unifiedSchedule?: UnifiedScheduleItem[];
}): StudentFocusSnapshot {
    const growthMap = buildMinimalGrowthMap(
        'student',
        input.stages || [],
        input.currentStageNumber
    );
    const progressSummary = formatHumanProgressSummary({
        currentStageNumber: input.currentStageNumber,
        stages: input.stages,
    });

    const assignments = input.assignments || [];
    const pendingAssignment = assignments.find((a) => a.status !== 'graded');
    const gradedWithFeedback = assignments.find((a) => a.status === 'graded' && a.feedback);
    const sessions = input.sessions || [];
    const latestSessionWithSummary = sessions.find((s) => Boolean(s.public_summary));

    const scheduleItems = input.unifiedSchedule || [];
    const nextScheduleSession = scheduleItems.find(
        (item) =>
            item.type === 'in_person_class' ||
            item.type === 'webinar' ||
            item.type === 'coaching'
    );
    const nextDeadlineItem = scheduleItems.find((item) => item.type === 'assignment_deadline');

    const nextSessionHumanLabel = formatHumanRelativeDate({
        dateLabel: nextScheduleSession?.dateLabel || sessions[0]?.scheduled_at,
        timeLabel: nextScheduleSession?.timeLabel || sessions[0]?.scheduled_at,
        isoDate: nextScheduleSession?.isoDate,
        kind: 'session',
    });

    const deadlineHumanLabel = formatHumanRelativeDate({
        dateLabel: nextDeadlineItem?.dateLabel || 'فردا',
        isoDate: nextDeadlineItem?.isoDate,
        kind: 'deadline',
    });

    const stageNumber = input.currentStageNumber || CANONICAL_DEMO_DOOR_STATE.currentStageNumber;
    const learnUrl = `/dashboard/courses/designing-teen-future-vip/learn/${stageNumber}`;
    const activeStageInput = (input.stages || []).find((s) => s.stageNumber === stageNumber);
    const activeStageObj =
        activeStageInput || CURRICULUM_STAGES.find((s) => s.stageNumber === stageNumber);
    const activeStageFa = toPersianDigitsStr(stageNumber);

    const stagePrefix = activeStageObj
        ? `مرحله ${activeStageFa} (${activeStageObj.title})`
        : `مرحله ${activeStageFa}`;

    const fallbackMissionTitle =
        activeStageObj && activeStageInput?.status !== 'completed'
            ? `ادامه ${stagePrefix}`
            : growthMap.nextStepLabel;

    const todayMission = {
        title: pendingAssignment
            ? `${stagePrefix}: ${pendingAssignment.title}`
            : fallbackMissionTitle,
        detail: `${growthMap.currentStepLabel} · گام عملی این هفته آماده ثبت و بررسی کوچ است`,
        ctaLabel: 'ادامه مأموریت این هفته',
        href: pendingAssignment?.url || learnUrl,
    };

    const continueAssignment = pendingAssignment
        ? {
              title: pendingAssignment.title,
              statusLabel: `در انتظار تکمیل · ${deadlineHumanLabel}`,
              href: pendingAssignment.url || '/dashboard/assignments',
          }
        : assignments[0]
          ? {
                title: assignments[0].title,
                statusLabel: 'بررسی‌شده · آماده گام بعدی',
                href: assignments[0].url || '/dashboard/assignments',
            }
          : {
                title: 'تمرین عملی مرحله فعلی',
                statusLabel: 'آماده ثبت خروجی این مرحله',
                href: learnUrl,
            };

    const coachFeedback = gradedWithFeedback
        ? {
              authorLabel: 'بازخورد مدرس و کوچ',
              message: gradedWithFeedback.feedback || '',
              href: '/dashboard/assignments?tab=feedback',
          }
        : latestSessionWithSummary
          ? {
                authorLabel: latestSessionWithSummary.coach || 'پیام کوچ همراه',
                message: latestSessionWithSummary.public_summary || '',
                href: '/dashboard/assignments?tab=feedback',
            }
          : {
                authorLabel: 'کوچ مسیر',
                message: 'پس از تحویل تکلیف یا جلسه، بازخورد کوچ اینجاست.',
                href: '/dashboard/assignments?tab=feedback',
            };

    return {
        primaryAction: {
            title: todayMission.title,
            description: todayMission.detail,
            ctaLabel: todayMission.ctaLabel,
            href: todayMission.href,
        },
        humanProgressLabel: progressSummary.phaseProgressLabel,
        stepsToNextLabel: progressSummary.nextGapLabel,
        nextSessionHumanLabel,
        deadlineHumanLabel,
        compactGrowthRow: {
            currentLabel: progressSummary.currentStageShort,
            nextLabel: progressSummary.nextStageShort,
            linkLabel: 'دیدن نقشه کامل',
            href: '/dashboard/goals',
        },
        coachBar: {
            coachName: coachFeedback.authorLabel,
            message: coachFeedback.message,
            linkLabel: 'دیدن بازخورد کامل',
            href: coachFeedback.href,
        },
        todayMission,
        continueAssignment,
        coachFeedback,
        nextRoadmapStep: growthMap,
    };
}

// =========================================================================
// Calm Reminders Center (In-App Notification Preferences Only)
// Aggregates ONLY: assignment deadlines, in-person sessions, webinars, coach feedback
// =========================================================================
export type CalmReminderCategory =
    | 'assignment_deadline'
    | 'in_person_session'
    | 'webinar'
    | 'coach_feedback';

export interface CalmReminderItem {
    id: string;
    category: CalmReminderCategory;
    categoryLabel: string;
    title: string;
    metaLabel: string;
    href: string;
    isDone: boolean;
}

export interface InAppReminderPreferences {
    inAppAssignmentDeadlines: boolean;
    inAppSessionsAndWebinars: boolean;
    inAppCoachFeedback: boolean;
}

export const DEFAULT_IN_APP_REMINDER_PREFERENCES: InAppReminderPreferences = {
    inAppAssignmentDeadlines: true,
    inAppSessionsAndWebinars: true,
    inAppCoachFeedback: true,
};

export function aggregateCalmReminders(input: {
    unifiedSchedule?: UnifiedScheduleItem[];
    assignments?: DashboardAssignmentLike[];
    sessions?: DashboardSessionLike[];
    completedIds?: string[];
    limit?: number;
}): CalmReminderItem[] {
    const doneSet = new Set(input.completedIds || []);
    const items: CalmReminderItem[] = [];

    for (const entry of input.unifiedSchedule || []) {
        let category: CalmReminderCategory | null = null;
        let categoryLabel = '';
        if (entry.type === 'assignment_deadline') {
            category = 'assignment_deadline';
            categoryLabel = 'مهلت تکلیف';
        } else if (entry.type === 'in_person_class') {
            category = 'in_person_session';
            categoryLabel = 'جلسه حضوری';
        } else if (entry.type === 'webinar') {
            category = 'webinar';
            categoryLabel = 'وبینار';
        }
        if (!category) continue;

        const id = `sched:${entry.id}`;
        items.push({
            id,
            category,
            categoryLabel,
            title: entry.title,
            metaLabel: `${entry.dateLabel} · ${entry.timeLabel}`,
            href: entry.actionUrl || '/dashboard/sessions',
            isDone: doneSet.has(id),
        });
    }

    for (const sub of input.assignments || []) {
        if (sub.status === 'graded' && sub.feedback) {
            const id = `feedback:assign:${sub.id}`;
            items.push({
                id,
                category: 'coach_feedback',
                categoryLabel: 'بازخورد کوچ/مدرس',
                title: `بازخورد روی «${sub.title}»`,
                metaLabel: sub.feedback,
                href: sub.url || '/dashboard/assignments',
                isDone: doneSet.has(id),
            });
        }
    }

    for (const session of input.sessions || []) {
        if (session.public_summary) {
            const id = `feedback:session:${session.id}`;
            items.push({
                id,
                category: 'coach_feedback',
                categoryLabel: 'بازخورد کوچ',
                title: session.title || 'خلاصه جلسه کوچینگ',
                metaLabel: session.public_summary,
                href: '/dashboard/sessions',
                isDone: doneSet.has(id),
            });
        }
    }

    // Deduplicate by id
    const unique = new Map<string, CalmReminderItem>();
    for (const item of items) {
        if (!unique.has(item.id)) unique.set(item.id, item);
    }

    const result = Array.from(unique.values());
    return typeof input.limit === 'number' ? result.slice(0, input.limit) : result;
}

export function toggleReminderCompletion(
    completedIds: string[],
    reminderId: string
): string[] {
    if (completedIds.includes(reminderId)) {
        return completedIds.filter((id) => id !== reminderId);
    }
    return [...completedIds, reminderId];
}

export type CrmJourneyStepKey =
    | 'entry'
    | 'assessment'
    | 'enrollment'
    | 'attendance'
    | 'assignment'
    | 'feedback'
    | 'next_course';

export interface CrmJourneyStep {
    key: CrmJourneyStepKey;
    label: string;
    status: 'done' | 'current' | 'pending';
    detail: string;
}

export const CRM_JOURNEY_STEPS: Array<{ key: CrmJourneyStepKey; label: string }> = [
    { key: 'entry', label: 'ورود' },
    { key: 'assessment', label: 'ارزیابی' },
    { key: 'enrollment', label: 'ثبت‌نام' },
    { key: 'attendance', label: 'حضور' },
    { key: 'assignment', label: 'تکلیف' },
    { key: 'feedback', label: 'بازخورد' },
    { key: 'next_course', label: 'دوره بعد' },
];

export interface UnifiedCrmContactProfile {
    id: string;
    sourceId: number;
    sourceType: 'lead' | 'student';
    fullName: string;
    contactRef: string;
    role: 'والد' | 'دانش‌آموز';
    concern: string;
    journeyStage: string;
    enrollmentStatusKey: CrmLeadStatus | 'active_student';
    enrollmentStatusLabel: string;
    event: string;
    session: string;
    latestFollowUp: string;
    assignedOwner: string;
    nextFollowUpDate: string;
    updatedAtLabel: string;
    timeline: CrmJourneyStep[];
}

export interface CrmFollowUpUpdateInput {
    contactId: number;
    status?: CrmLeadStatus;
    nextAction?: string;
    assignedOwner?: string;
    nextFollowUpDate?: string;
}

export interface CrmContactsService {
    listContacts(filters?: {
        search?: string;
        role?: string;
        status?: string;
    }): Promise<UnifiedCrmContactProfile[]>;
    updateFollowUp(input: CrmFollowUpUpdateInput): Promise<{ ok: boolean; message: string }>;
}

export const UNIFIED_CRM_PROFILE_SCHEMA = [
    { key: 'role', label: 'نقش' },
    { key: 'concern', label: 'دغدغه' },
    { key: 'journeyStage', label: 'مرحله سفر' },
    { key: 'enrollmentStatusLabel', label: 'ثبت‌نام' },
    { key: 'assignedOwner', label: 'مسئول پیگیری' },
    { key: 'nextFollowUpDate', label: 'تاریخ پیگیری بعدی' },
    { key: 'latestFollowUp', label: 'آخرین اقدام' },
] as const;

export interface CrmContactsListResponse {
    authorized: boolean;
    contacts: UnifiedCrmContactProfile[];
    stats: {
        total: number;
        leads: number;
        students: number;
        consultation_booked: number;
    };
}

function buildContactTimeline(params: {
    hasEntry: boolean;
    hasAssessment: boolean;
    hasEnrollment: boolean;
    attendanceCount: number;
    assignmentCount: number;
    feedbackCount: number;
    readyForNextCourse: boolean;
}): CrmJourneyStep[] {
    const completionFlags: Record<CrmJourneyStepKey, { done: boolean; detail: string }> = {
        entry: {
            done: params.hasEntry,
            detail: params.hasEntry ? 'ثبت ورود اولیه در مرکز رشد' : 'در انتظار ثبت',
        },
        assessment: {
            done: params.hasAssessment,
            detail: params.hasAssessment ? 'ارزیابی یا گفت‌وگوی شناخت انجام شد' : 'در انتظار ارزیابی اولیه',
        },
        enrollment: {
            done: params.hasEnrollment,
            detail: params.hasEnrollment ? 'ثبت‌نام فعال شده است' : 'هنوز ثبت‌نام قطعی نشده',
        },
        attendance: {
            done: params.attendanceCount > 0,
            detail:
                params.attendanceCount > 0
                    ? `${toPersianDigitsStr(params.attendanceCount)} جلسه حضور ثبت‌شده`
                    : 'هنوز حضوری ثبت نشده',
        },
        assignment: {
            done: params.assignmentCount > 0,
            detail:
                params.assignmentCount > 0
                    ? `${toPersianDigitsStr(params.assignmentCount)} تکلیف تحویل‌شده`
                    : 'هنوز تکلیفی ارسال نشده',
        },
        feedback: {
            done: params.feedbackCount > 0,
            detail:
                params.feedbackCount > 0
                    ? `${toPersianDigitsStr(params.feedbackCount)} بازخورد کوچ یا مدرس`
                    : 'در انتظار اولین بازخورد',
        },
        next_course: {
            done: params.readyForNextCourse,
            detail: params.readyForNextCourse
                ? 'پیشنهاد گام یا دوره بعدی آماده است'
                : 'پس از تکمیل فصل فعلی باز می‌شود',
        },
    };

    let currentAssigned = false;
    return CRM_JOURNEY_STEPS.map((step) => {
        const info = completionFlags[step.key];
        let status: 'done' | 'current' | 'pending' = 'pending';
        if (info.done) {
            status = 'done';
        } else if (!currentAssigned) {
            status = 'current';
            currentAssigned = true;
        }
        return {
            key: step.key,
            label: step.label,
            status,
            detail: info.detail,
        };
    });
}

export function buildUnifiedCrmProfiles(input: {
    leads?: any[];
    students?: any[];
    coachingSessions?: any[];
    events?: any[];
    registeredEventSlugs?: string[];
    parentChildLinks?: any[];
    attendanceRecords?: any[];
    submissions?: any[];
    quizAttempts?: any[];
}): UnifiedCrmContactProfile[] {
    const profiles: UnifiedCrmContactProfile[] = [];
    const seenStudentIds = new Set<number>();

    const events = input.events || [];
    const registeredSlugs = new Set(input.registeredEventSlugs || []);
    const primaryRegisteredEvent = events.find((e) => registeredSlugs.has(e.slug));
    const coachingSessions = input.coachingSessions || [];
    const attendanceRecords = input.attendanceRecords || [];
    const submissions = input.submissions || [];
    const quizAttempts = input.quizAttempts || [];

    for (const lead of input.leads || []) {
        const statusKey = normalizeLeadStatus(lead.status);
        const statusMeta = LEAD_STATUS_MAP[statusKey] || LEAD_STATUS_MAP.new;
        const linkedStudentId = lead.user?.id ? Number(lead.user.id) : null;
        if (linkedStudentId) {
            seenStudentIds.add(linkedStudentId);
        }

        const matchedSession = linkedStudentId
            ? coachingSessions.find((s) => Number(s.studentId) === linkedStudentId)
            : null;
        const studentAttendance = linkedStudentId
            ? attendanceRecords.filter((a) => Number(a.studentId) === linkedStudentId)
            : [];
        const studentSubmissions = linkedStudentId
            ? submissions.filter((s) => Number(s.studentId) === linkedStudentId)
            : [];
        const studentFeedbacks = studentSubmissions.filter((s) => s.status === 'graded' && s.feedback);
        const studentQuizzes = linkedStudentId
            ? quizAttempts.filter((q) => Number(q.studentId) === linkedStudentId && !q.inProgress)
            : [];

        const latestActivity =
            Array.isArray(lead.activities) && lead.activities.length > 0
                ? lead.activities[lead.activities.length - 1]
                : null;

        const role: 'والد' | 'دانش‌آموز' =
            lead.requester_role === 'teen'
                ? 'دانش‌آموز'
                : lead.requester_role === 'parent' ||
                    lead.source === 'landing_discovery' ||
                    lead.lead_source === 'landing_discovery' ||
                    !linkedStudentId
                  ? 'والد'
                  : 'دانش‌آموز';

        const sessionLabel = lead.consultation_booking?.preferredSlot
            ? `گفت‌وگوی اولیه (${lead.consultation_booking.preferredSlot})`
            : matchedSession
              ? `${matchedSession.title} (${matchedSession.scheduledAt})`
              : 'هنوز جلسه‌ای رزرو نشده';

        const hasAssessment = Boolean(
            lead.source === 'landing_discovery' ||
                lead.lead_source === 'landing_discovery' ||
                statusKey === 'consultation_booked' ||
                statusKey === 'registered' ||
                studentQuizzes.length > 0
        );
        const hasEnrollment = statusKey === 'registered' || Boolean(linkedStudentId);

        const timeline = buildContactTimeline({
            hasEntry: true,
            hasAssessment,
            hasEnrollment,
            attendanceCount: studentAttendance.length,
            assignmentCount: studentSubmissions.length,
            feedbackCount: studentFeedbacks.length + (matchedSession?.publicSummary ? 1 : 0),
            readyForNextCourse: studentFeedbacks.length >= 2 && statusKey === 'registered',
        });

        profiles.push({
            id: `lead-${lead.id}`,
            sourceId: Number(lead.id),
            sourceType: 'lead',
            fullName: String(lead.name || 'مخاطب بدون نام'),
            contactRef: lead.isDemoData
                ? `پرونده پیش‌نمایش #${lead.id}`
                : lead.phone
                  ? maskIranPhone(String(lead.phone))
                  : 'ثبت‌نشده',
            role,
            concern: String(lead.main_concern || lead.need || 'ثبت‌نشده'),
            journeyStage: String(lead.funnel || 'ارزیابی اولیه'),
            enrollmentStatusKey: statusKey,
            enrollmentStatusLabel: statusMeta.label,
            event: primaryRegisteredEvent ? String(primaryRegisteredEvent.title) : 'ثبت‌نشده',
            session: sessionLabel,
            latestFollowUp: String(
                lead.next_action || latestActivity?.description || 'در انتظار اولین پیگیری'
            ),
            assignedOwner: String(
                lead.assigned_owner ||
                    matchedSession?.coachName ||
                    (statusKey === 'new' ? 'تعیین‌نشده' : 'تیم پذیرش و کوچینگ')
            ),
            nextFollowUpDate: String(
                lead.next_follow_up_date ||
                    lead.consultation_booking?.preferredSlot ||
                    matchedSession?.scheduledAt ||
                    'تعیین‌نشده'
            ),
            updatedAtLabel: String(latestActivity?.created_at || lead.created_at || '—'),
            timeline,
        });
    }

    for (const student of input.students || []) {
        if (seenStudentIds.has(Number(student.id))) continue;
        const matchedSession = coachingSessions.find(
            (s) => Number(s.studentId) === Number(student.id)
        );
        const studentAttendance = attendanceRecords.filter(
            (a) => Number(a.studentId) === Number(student.id)
        );
        const studentSubmissions = submissions.filter(
            (s) => Number(s.studentId) === Number(student.id)
        );
        const studentFeedbacks = studentSubmissions.filter((s) => s.status === 'graded' && s.feedback);

        const timeline = buildContactTimeline({
            hasEntry: true,
            hasAssessment: true,
            hasEnrollment: true,
            attendanceCount: studentAttendance.length,
            assignmentCount: studentSubmissions.length,
            feedbackCount: studentFeedbacks.length + (matchedSession?.publicSummary ? 1 : 0),
            readyForNextCourse: studentFeedbacks.length >= 2,
        });

        profiles.push({
            id: `student-${student.id}`,
            sourceId: Number(student.id),
            sourceType: 'student',
            fullName: String(student.name || 'دانش‌پذیر'),
            contactRef: student.isDemoData
                ? `پرونده پیش‌نمایش #${student.id}`
                : student.phone
                  ? maskIranPhone(String(student.phone))
                  : 'ثبت‌نشده',
            role: 'دانش‌آموز',
            concern: student.grade ? `مسیر رشد (${student.grade})` : 'مسیر ۱۲ مرحله‌ای رشد',
            journeyStage: 'دانش‌پذیر فعال دوره',
            enrollmentStatusKey: 'active_student',
            enrollmentStatusLabel: 'ثبت‌نام فعال',
            event: primaryRegisteredEvent ? String(primaryRegisteredEvent.title) : 'ثبت‌نشده',
            session: matchedSession
                ? `${matchedSession.title} (${matchedSession.scheduledAt})`
                : 'بدون جلسه برنامه‌ریزی‌شده',
            latestFollowUp: matchedSession?.publicSummary || 'حضور فعال در کارگاه و دوره',
            assignedOwner: matchedSession?.coachName || 'کوچ همراه (نمایشی)',
            nextFollowUpDate: matchedSession?.scheduledAt || 'تعیین‌نشده',
            updatedAtLabel: matchedSession?.scheduledAt || 'فعال',
            timeline,
        });
    }

    return profiles;
}

export function filterUnifiedCrmProfiles(
    profiles: UnifiedCrmContactProfile[],
    filters: { search?: string; role?: string; status?: string }
): UnifiedCrmContactProfile[] {
    const query = String(filters.search || '').trim().toLowerCase();
    const roleFilter = String(filters.role || '').trim();
    const statusFilter = String(filters.status || '').trim();

    return profiles.filter((p) => {
        if (roleFilter && p.role !== roleFilter) return false;
        if (statusFilter && p.enrollmentStatusKey !== statusFilter) return false;
        if (query) {
            const haystack = [
                p.fullName,
                p.contactRef,
                p.concern,
                p.journeyStage,
                p.enrollmentStatusLabel,
                p.event,
                p.session,
                p.latestFollowUp,
                p.assignedOwner,
                p.nextFollowUpDate,
            ]
                .join(' ')
                .toLowerCase();
            return haystack.includes(query);
        }
        return true;
    });
}

export function createHttpCrmContactsService(
    fetcher: typeof fetch = fetch
): CrmContactsService {
    return {
        async listContacts(filters = {}) {
            const params = new URLSearchParams();
            if (filters.search) params.set('search', filters.search);
            if (filters.role) params.set('role', filters.role);
            if (filters.status) params.set('status', filters.status);
            const qs = params.toString();
            const response = await fetcher(`/api/crm/contacts${qs ? `?${qs}` : ''}`, {
                headers: { Accept: 'application/json' },
            });
            if (!response.ok) {
                return [];
            }
            const payload = (await response.json().catch(() => null)) as
                | CrmContactsListResponse
                | null;
            return Array.isArray(payload?.contacts) ? payload.contacts : [];
        },
        async updateFollowUp(input: CrmFollowUpUpdateInput) {
            const response = await fetcher(`/api/crm/contacts/${input.contactId}/follow-up`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify({
                    status: input.status,
                    next_action: input.nextAction,
                    assigned_owner: input.assignedOwner,
                    next_follow_up_date: input.nextFollowUpDate,
                }),
            });
            const payload = await response.json().catch(() => null);
            return {
                ok: Boolean(response.ok && payload?.success),
                message: String(
                    payload?.message ||
                        (response.ok
                            ? 'آخرین پیگیری ثبت شد.'
                            : 'ذخیره پیگیری با خطا مواجه شد.')
                ),
            };
        },
    };
}

// =========================================================================
// Fixed Context-Aware Helper Menu («کمکت کنم؟») — Strictly NO AI/Chatbot
// =========================================================================
export interface QuickHelperMenuItem {
    id: 'auth_recovery' | 'submit_assignment' | 'book_session' | 'weekly_schedule';
    label: string;
    description: string;
    href: string;
}

export interface ContextualQuickHelperPayload {
    contextTitle: string;
    items: QuickHelperMenuItem[];
}

export function getQuickHelperMenuItems(role: AppStaffOrUserRole): QuickHelperMenuItem[] {
    const bookHref =
        role === 'parent'
            ? '/contact'
            : role === 'coach'
              ? '/panel/coach#sessions'
              : '/dashboard/sessions';

    const scheduleHref =
        role === 'parent'
            ? '/dashboard/reminders'
            : role === 'coach'
              ? '/panel/coach#sessions'
              : '/dashboard/sessions';

    return [
        {
            id: 'auth_recovery',
            label: 'بازیابی دسترسی',
            description: 'ورود مستقیم با شماره موبایل و کد تأیید',
            href: '/?enter=panel',
        },
        {
            id: 'submit_assignment',
            label: 'ثبت تکلیف',
            description: 'ارسال تمرین مرحله فعلی و پیگیری بازخورد',
            href: '/dashboard/assignments',
        },
        {
            id: 'book_session',
            label: role === 'parent' ? 'هماهنگی جلسه والدین' : 'رزرو جلسه',
            description: 'هماهنگی جلسه کوچینگ یا گفت‌وگوی راهنما',
            href: bookHref,
        },
        {
            id: 'weekly_schedule',
            label: 'برنامه این هفته',
            description: 'مشاهده کارگاه حضوری، وبینار و مهلت‌های پیش‌رو',
            href: scheduleHref,
        },
    ];
}

export function getContextualHelperItems(
    currentUrl: string,
    role: AppStaffOrUserRole
): ContextualQuickHelperPayload {
    const cleanPath = (currentUrl || '/dashboard').split('#')[0].split('?')[0];

    if (cleanPath.startsWith('/dashboard/assignments')) {
        return {
            contextTitle: 'راهنمای ارسال و ثبت تکلیف',
            items: [
                {
                    id: 'submit_assignment',
                    label: 'نحوه ارسال تمرین از پلیر مرحله',
                    description: '۱) باز کردن مرحله فعلی ۲) ثبت متن یا فایل ۳) تایید و انتظار بررسی',
                    href: '/dashboard/courses/designing-teen-future-vip/learn',
                },
                {
                    id: 'weekly_schedule',
                    label: 'دیدن بازخوردهای ثبت‌شده کوچ و مدرس',
                    description: 'مرور پاسخ‌ها و یادداشت‌های تصحیح‌شده روی تمرین‌ها',
                    href: '/dashboard/assignments?tab=feedback',
                },
            ],
        };
    }

    if (cleanPath.startsWith('/dashboard/sessions') || cleanPath.startsWith('/events')) {
        return {
            contextTitle: 'راهنمای برنامه جلسه و حضور',
            items: [
                {
                    id: 'weekly_schedule',
                    label: 'زمان و نشانی جلسه بعدی',
                    description: 'مشاهده ساعت دقیق کلاس حضوری یا لینک اتاق وبینار',
                    href: '/dashboard/sessions',
                },
                {
                    id: 'book_session',
                    label: role === 'parent' ? 'هماهنگی گفت‌وگو با کوچ' : 'ثبت زمان جلسه کوچینگ',
                    description: 'انتخاب نوبت در دسترس یا اطلاع غیبت موجه پیش از جلسه',
                    href: role === 'parent' ? '/contact' : '/dashboard/sessions',
                },
            ],
        };
    }

    if (cleanPath.startsWith('/dashboard/goals')) {
        return {
            contextTitle: 'راهنمای نقشه رشد',
            items: [
                {
                    id: 'submit_assignment',
                    label: 'چگونه مرحله بعدی باز می‌شود؟',
                    description: 'با تکمیل جلسه، تمرین عملی و ارزیابی کوتاه هر مرحله',
                    href: '/dashboard/courses/designing-teen-future-vip/learn',
                },
                {
                    id: 'weekly_schedule',
                    label: 'بازگشت به کار امروز',
                    description: 'مشاهده اقدام فعلی و جلسه پیش‌رو در صفحه امروز',
                    href: role === 'parent' ? '/panel/parent' : '/dashboard',
                },
            ],
        };
    }

    return {
        contextTitle: 'دسترسی سریع',
        items: getQuickHelperMenuItems(role),
    };
}

// =========================================================================
// Clean 5-Item Panel Navigation + Active/Discover Course Separation
// =========================================================================
export interface PanelCourseLike {
    id: number;
    title: string;
    slug: string;
    thumbnail?: string | null;
    duration_minutes?: number;
    progress_percent?: number;
    status?: string;
    is_enrolled?: boolean;
    is_in_person?: boolean;
    location?: string | null;
    next_session_label?: string | null;
    level?: string;
    price?: number;
    discount_price?: number | null;
}

export const FLAGSHIP_COURSE_SLUG = 'designing-teen-future-vip';

/**
 * Separates enrolled active courses (highlighting the flagship 1-year program)
 * from unenrolled / catalog courses so Today and /dashboard/courses never mix
 * active learning with course sales/recommendations.
 */
export function separateEnrolledAndDiscoverCourses<T extends PanelCourseLike>(
    courses: T[] = [],
    recommendations: T[] = []
): {
    activeOneYearCourse: T | null;
    enrolledCourses: T[];
    discoverCourses: T[];
} {
    const enrolledCourses = courses.filter(
        (c) =>
            c.is_enrolled === true ||
            c.slug === FLAGSHIP_COURSE_SLUG ||
            (typeof c.progress_percent === 'number' && c.progress_percent > 0)
    );

    const activeOneYearCourse =
        enrolledCourses.find((c) => c.slug === FLAGSHIP_COURSE_SLUG) ||
        enrolledCourses[0] ||
        null;

    const enrolledSlugs = new Set(enrolledCourses.map((c) => c.slug));
    const discoverPool = [
        ...courses.filter((c) => !enrolledSlugs.has(c.slug)),
        ...recommendations.filter((c) => !enrolledSlugs.has(c.slug)),
    ];

    const seenDiscover = new Set<string>();
    const discoverCourses: T[] = [];
    for (const item of discoverPool) {
        if (!seenDiscover.has(item.slug)) {
            seenDiscover.add(item.slug);
            discoverCourses.push(item);
        }
    }

    return {
        activeOneYearCourse,
        enrolledCourses,
        discoverCourses,
    };
}

export interface SidebarNavDescriptor {
    id: string;
    label: string;
    href: string;
}

export const PANEL_MAIN_NAV_LABELS = [
    'امروز',
    'مسیر رشد',
    'کلاس‌ها و تکلیف‌ها',
    'پیام‌ها و یادآوری‌ها',
    'پروفایل و پشتیبانی',
] as const;

export const PANEL_CLASSES_GROUP_ITEMS: SidebarNavDescriptor[] = [
    { id: 'my_courses', label: 'دوره‌های من', href: '/dashboard/courses' },
    { id: 'calendar', label: 'تقویم یکپارچه', href: '/dashboard/calendar' },
    { id: 'sessions', label: 'جلسات', href: '/dashboard/sessions' },
    { id: 'assignments', label: 'تکلیف‌ها', href: '/dashboard/assignments' },
    { id: 'feedbacks', label: 'بازخوردها', href: '/dashboard/assignments?tab=feedback' },
];

export const PANEL_MORE_ACCORDION_ITEMS: SidebarNavDescriptor[] = [
    { id: 'discover_courses', label: 'کشف دوره‌ها', href: '/dashboard/discover-courses' },
    { id: 'certificates', label: 'گواهینامه', href: '/dashboard/certificates' },
    { id: 'library', label: 'کتابخانه', href: '/dashboard/library' },
    { id: 'wishlist', label: 'علاقه‌مندی', href: '/dashboard/wishlist' },
    { id: 'orders', label: 'سفارش', href: '/dashboard/orders' },
    { id: 'referrals', label: 'دعوت', href: '/dashboard/referrals' },
    { id: 'notifications', label: 'اعلان‌ها', href: '/dashboard/notifications' },
    { id: 'support', label: 'پشتیبانی و تیکت‌ها', href: '/dashboard/support' },
    { id: 'secondary_settings', label: 'تنظیمات فرعی', href: '/profile#settings' },
];

export function shouldShowHeaderNotification(unreadCount: number | null | undefined): boolean {
    return typeof unreadCount === 'number' && unreadCount > 0;
}

// =========================================================================
// Unified 5-Type Role-Scoped Calendar (/dashboard/calendar)
// Types: جلسه حضوری، وبینار، آزمون، تکلیف، گفت‌وگوی مشاور
// Zero automatic SMS/WhatsApp/Push triggers — 1 simple in-app action each.
// =========================================================================
export type UnifiedCalendarEventType =
    | 'in_person'
    | 'webinar'
    | 'exam'
    | 'assignment'
    | 'consultation';

export interface UnifiedCalendarItem {
    id: string;
    type: UnifiedCalendarEventType;
    typeLabel: 'جلسه حضوری' | 'وبینار' | 'آزمون' | 'تکلیف' | 'گفت‌وگوی مشاور';
    title: string;
    subtitle: string;
    dateLabel: string;
    timeLabel: string;
    locationLabel: string;
    actionLabel: string;
    actionHref: string;
    scopedRole: AppStaffOrUserRole;
}

export const UNIFIED_CALENDAR_TYPE_LABELS: Record<
    UnifiedCalendarEventType,
    UnifiedCalendarItem['typeLabel']
> = {
    in_person: 'جلسه حضوری',
    webinar: 'وبینار',
    exam: 'آزمون',
    assignment: 'تکلیف',
    consultation: 'گفت‌وگوی مشاور',
};

export function buildRoleScopedCalendarItems(input: {
    role: AppStaffOrUserRole;
    stages?: Array<{
        stageNumber: number;
        title: string;
        sessions?: Array<{
            id: number;
            title: string;
            mode?: string;
            dateLabel?: string;
            timeLabel?: string;
            locationOrPlatform?: string;
        }>;
        assignment?: {
            id: number;
            title: string;
            dueDateLabel?: string;
        };
        quiz?: {
            id: number;
            title: string;
        };
    }>;
    events?: Array<{
        id: number;
        slug: string;
        title: string;
        date?: string;
        time?: string;
        is_online?: boolean;
        location?: string;
        type?: string;
    }>;
    coachingSessions?: Array<{
        id: number;
        title?: string;
        studentId?: number;
        studentName?: string;
        scheduledAt?: string;
        mode?: string;
        status?: string;
    }>;
    leads?: Array<{
        id: number;
        name?: string;
        status?: string;
        consultation_booking?: { preferredSlot?: string | null } | null;
    }>;
    studentId?: number;
}): UnifiedCalendarItem[] {
    const role = input.role;
    const stages = input.stages || [];
    const events = input.events || [];
    const coachingSessions = input.coachingSessions || [];
    const leads = input.leads || [];
    const items: UnifiedCalendarItem[] = [];

    const activeStages = stages.slice(0, 3);
    for (const st of activeStages) {
        const firstSession = st.sessions?.[0];
        if (firstSession) {
            const isOnline = firstSession.mode === 'online';
            items.push({
                id: `cal-stage-${st.stageNumber}`,
                type: isOnline ? 'webinar' : 'in_person',
                typeLabel: isOnline ? 'وبینار' : 'جلسه حضوری',
                title: firstSession.title || st.title,
                subtitle:
                    role === 'parent'
                        ? `برنامه آموزشی مرحله ${toPersianDigitsStr(st.stageNumber)}`
                        : `مرحله ${toPersianDigitsStr(st.stageNumber)} · ${st.title}`,
                dateLabel: firstSession.dateLabel || 'سه‌شنبه‌ها',
                timeLabel: firstSession.timeLabel || '۱۷:۰۰ تا ۱۸:۳۰',
                locationLabel: firstSession.locationOrPlatform || 'مرکز رشد دکتر بیدی',
                actionLabel:
                    role === 'coach' || role === 'admin'
                        ? 'مشاهده وضعیت جلسه'
                        : role === 'parent'
                          ? 'مشاهده وضعیت کامل'
                          : 'ورود به جلسه مرحله',
                actionHref:
                    role === 'coach'
                        ? '/panel/coach#sessions'
                        : role === 'admin'
                          ? '/admin/courses'
                          : role === 'parent'
                            ? input.studentId
                                ? `/panel/parent/children/${input.studentId}`
                                : '/panel/parent'
                            : `/dashboard/courses/designing-teen-future-vip/learn/${st.stageNumber}`,
                scopedRole: role,
            });
        }

        if (st.assignment) {
            items.push({
                id: `cal-assign-${st.assignment.id}`,
                type: 'assignment',
                typeLabel: 'تکلیف',
                title: st.assignment.title,
                subtitle:
                    role === 'parent'
                        ? `تمرین مرحله ${toPersianDigitsStr(st.stageNumber)} فرزند`
                        : `تکلیف مرحله ${toPersianDigitsStr(st.stageNumber)}`,
                dateLabel: st.assignment.dueDateLabel || 'تا پایان هفته',
                timeLabel: '۲۳:۵۹',
                locationLabel: 'پورتال آموزشی',
                actionLabel:
                    role === 'coach'
                        ? 'بررسی و ثبت بازخورد'
                        : role === 'admin'
                          ? 'مشاهده صف تکالیف'
                          : role === 'parent'
                            ? 'پیگیری تکلیف فرزند'
                            : 'ارسال یا ادامه تکلیف',
                actionHref:
                    role === 'coach'
                        ? '/panel/coach#feedback-queue'
                        : role === 'admin'
                          ? '/admin/assignments'
                          : role === 'parent'
                            ? input.studentId
                                ? `/panel/parent/children/${input.studentId}`
                                : '/panel/parent'
                            : `/dashboard/courses/designing-teen-future-vip/learn/${st.stageNumber}`,
                scopedRole: role,
            });
        }

        if (st.quiz) {
            items.push({
                id: `cal-exam-${st.quiz.id}`,
                type: 'exam',
                typeLabel: 'آزمون',
                title: st.quiz.title,
                subtitle: `ارزیابی کوتاه مرحله ${toPersianDigitsStr(st.stageNumber)}`,
                dateLabel: 'پس از جلسه مرحله',
                timeLabel: '۲۰ دقیقه',
                locationLabel: 'آزمون آنلاین پورتال',
                actionLabel:
                    role === 'coach' || role === 'admin'
                        ? 'مرور آزمون‌ها'
                        : role === 'parent'
                          ? 'مشاهده نتیجه فرزند'
                          : 'شروع آزمون مرحله',
                actionHref:
                    role === 'admin'
                        ? '/admin/quizzes'
                        : role === 'coach'
                          ? '/panel/coach'
                          : role === 'parent'
                            ? input.studentId
                                ? `/panel/parent/children/${input.studentId}`
                                : '/panel/parent'
                            : `/dashboard/courses/designing-teen-future-vip/learn/${st.stageNumber}`,
                scopedRole: role,
            });
        }
    }

    for (const ev of events.slice(0, 3)) {
        const isWebinar = ev.is_online !== false || ev.type === 'webinar';
        items.push({
            id: `cal-ev-${ev.id || ev.slug}`,
            type: isWebinar ? 'webinar' : 'in_person',
            typeLabel: isWebinar ? 'وبینار' : 'جلسه حضوری',
            title: ev.title,
            subtitle: isWebinar ? 'نشست زنده آنلاین' : 'کارگاه حضوری مرکز رشد',
            dateLabel: ev.date || 'این هفته',
            timeLabel: ev.time || '۱۸:۰۰',
            locationLabel: ev.location || (isWebinar ? 'اتاق وبینار آنلاین' : 'مرکز رشد دکتر بیدی'),
            actionLabel: 'مشاهده جزئیات رویداد',
            actionHref: ev.slug ? `/events/${ev.slug}` : '/events',
            scopedRole: role,
        });
    }

    const scopedCoaching =
        role === 'student' || role === 'parent'
            ? coachingSessions.filter(
                  (cs) => !input.studentId || Number(cs.studentId) === Number(input.studentId)
              )
            : coachingSessions;

    for (const cs of scopedCoaching) {
        items.push({
            id: `cal-coach-${cs.id}`,
            type: 'consultation',
            typeLabel: 'گفت‌وگوی مشاور',
            title: cs.title || 'جلسه گفت‌وگو و کوچینگ',
            subtitle:
                role === 'coach' || role === 'admin'
                    ? `دانش‌پذیر: ${cs.studentName || 'ثبت‌شده'}`
                    : 'جلسه همراهی و راهنمایی',
            dateLabel: cs.scheduledAt || 'هفته پیش‌رو',
            timeLabel: '۴۵ دقیقه',
            locationLabel: cs.mode === 'in_person' ? 'حضوری در مرکز' : 'گفت‌وگوی آنلاین',
            actionLabel:
                role === 'coach'
                    ? 'ثبت یادداشت و بازخورد'
                    : role === 'admin'
                      ? 'مدیریت کوچینگ'
                      : role === 'parent'
                        ? 'مشاهده خلاصه جلسه'
                        : 'مشاهده زمان جلسه',
            actionHref:
                role === 'coach'
                    ? '/panel/coach#sessions'
                    : role === 'admin'
                      ? '/admin/coaching'
                      : role === 'parent'
                        ? input.studentId
                            ? `/panel/parent/children/${input.studentId}`
                            : '/panel/parent'
                        : '/dashboard/sessions',
            scopedRole: role,
        });
    }

    if (role === 'coach' || role === 'admin') {
        for (const lead of leads) {
            if (lead.consultation_booking?.preferredSlot || lead.status === 'consultation_booked') {
                items.push({
                    id: `cal-lead-consult-${lead.id}`,
                    type: 'consultation',
                    typeLabel: 'گفت‌وگوی مشاور',
                    title: `گفت‌وگوی اولیه با ${lead.name || 'خانواده'}`,
                    subtitle: 'هماهنگی پذیرش و ارزیابی مسیر',
                    dateLabel: lead.consultation_booking?.preferredSlot || 'نیازمند هماهنگی زمان',
                    timeLabel: '۳۰ دقیقه',
                    locationLabel: 'تماس یا حضور در مرکز',
                    actionLabel: 'باز کردن در CRM',
                    actionHref: '/crm',
                    scopedRole: role,
                });
            }
        }
    }

    return items;
}

// =========================================================================
// Coach & Admin Lightweight Operational Queues (Deliverable A)
// =========================================================================
export interface CoachPendingFeedbackItem {
    id: number;
    studentId?: number;
    studentName: string;
    stageNumber: number;
    title: string;
    content: string;
    submittedAt: string;
    status: string;
    statusLabel?: string;
    feedback?: string | null;
    nextStep?: string | null;
    attachmentName?: string | null;
    attachmentSizeKb?: number | null;
    attachmentUrl?: string | null;
    externalUrl?: string | null;
    isDemoData?: boolean;
}

export function buildCoachOperationalQueue(input: {
    submissions?: Array<{
        id: number;
        studentName: string;
        stageNumber: number;
        title: string;
        content: string;
        submittedAt: string;
        status: string;
    }>;
    sessions?: Array<{
        id: number;
        student?: string;
        title?: string | null;
        scheduled_at?: string | null;
        status: string;
    }>;
}) {
    const feedbackQueue: CoachPendingFeedbackItem[] = (input.submissions || [])
        .filter((s) => s.status !== 'graded')
        .map((s) => ({
            id: s.id,
            studentName: s.studentName,
            stageNumber: s.stageNumber,
            title: s.title,
            content: s.content,
            submittedAt: s.submittedAt,
            status: s.status,
        }));

    const upcomingSessions = (input.sessions || []).filter(
        (s) => s.status === 'confirmed' || s.status === 'pending'
    );

    return {
        feedbackQueue,
        upcomingSessions,
    };
}

export interface AdminOperationalQueueItem {
    id: string;
    title: string;
    subtitle: string;
    meta: string;
    href: string;
}

export function buildAdminOperationalQueues(input: {
    leads?: any[];
    registeredAccounts?: any[];
}): {
    freshRegistrations: AdminOperationalQueueItem[];
    todaysFollowUps: AdminOperationalQueueItem[];
    noActionItems: AdminOperationalQueueItem[];
} {
    const leads = input.leads || [];
    const registeredAccounts = input.registeredAccounts || [];

    const freshRegistrations: AdminOperationalQueueItem[] = [
        ...registeredAccounts.slice(-5).reverse().map((acc, idx) => ({
            id: `reg-acc-${idx}-${acc.name}`,
            title: String(acc.name || 'کاربر جدید'),
            subtitle: acc.role === 'parent' ? 'والد تازه‌ثبت‌نام‌شده' : 'دانش‌آموز تازه‌ثبت‌نام‌شده',
            meta: String(acc.createdAt || 'امروز').slice(0, 10),
            href: '/crm',
        })),
        ...leads
            .filter((l) => normalizeLeadStatus(l.status) === 'registered')
            .slice(0, 5)
            .map((l) => ({
                id: `reg-lead-${l.id}`,
                title: String(l.name || 'ثبت‌نام جدید'),
                subtitle: String(l.service_type || l.funnel || 'ثبت‌نام برنامه'),
                meta: String(l.created_at || 'اخیر'),
                href: '/crm',
            })),
    ].slice(0, 6);

    const todaysFollowUps: AdminOperationalQueueItem[] = leads
        .filter((l) => {
            const st = normalizeLeadStatus(l.status);
            return st === 'contact_needed' || st === 'consultation_booked';
        })
        .slice(0, 6)
        .map((l) => ({
            id: `followup-${l.id}`,
            title: String(l.name || 'مخاطب'),
            subtitle: String(l.next_action || 'نیازمند پیگیری امروز'),
            meta: String(
                l.next_follow_up_date || l.consultation_booking?.preferredSlot || 'امروز'
            ),
            href: '/crm',
        }));

    const noActionItems: AdminOperationalQueueItem[] = leads
        .filter((l) => normalizeLeadStatus(l.status) === 'new')
        .slice(0, 6)
        .map((l) => ({
            id: `no-action-${l.id}`,
            title: String(l.name || 'سرنخ جدید'),
            subtitle: String(l.main_concern || l.need || 'بدون اقدام ثبت‌شده'),
            meta: String(l.created_at || 'جدید'),
            href: '/crm',
        }));

    return {
        freshRegistrations,
        todaysFollowUps,
        noActionItems,
    };
}

