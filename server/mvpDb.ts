import fs from 'fs';
import path from 'path';
import {
    AttendanceRecord,
    AttendanceStatus,
    CANONICAL_DEMO_DOOR_STATE,
    CURRICULUM_PHASES,
    CURRICULUM_STAGES,
    CurriculumStage,
    PROGRAM_AGE_RANGE,
    StudentProgressSnapshot,
    buildUnifiedSchedule,
    computeAttendanceSummary,
    computeProgramProgress,
    createCanonicalDemoStudentSnapshot,
    projectChildReportForParent,
} from '../resources/js/lib/curriculum';
import {
    createInitialDynamicAppState,
    DynamicAppState,
} from '../resources/js/lib/dynamicAppStore';
import { mockAdminSettings, mockCourses, mockProducts } from '../resources/js/lib/mockData';
import {
    type CrmLeadStatus,
    LEAD_STATUS_MAP,
    maskIranPhone,
    normalizeLeadStatus,
    validateAssessmentLeadInput,
    validateLandingLeadInput,
    type AssessmentLeadInput,
    type LandingLeadInput,
} from '../resources/js/lib/leadCapture';
import {
    buildAdminOperationalQueues,
    buildCoachOperationalQueue,
    buildRoleScopedCalendarItems,
    buildUnifiedCrmProfiles,
    DEFAULT_IN_APP_REMINDER_PREFERENCES,
} from '../resources/js/lib/panelExperienceLogic';
import {
    createSafeAuditEvent,
    type AuditEventType,
} from '../resources/js/lib/authSecurity';
import {
    getMansionDemoRoleMeta,
    sanitizeDemoPersonaLabel,
} from '../resources/js/lib/mansionDemoAuth';
import {
    getCorridorDoorMeta,
    sanitizePortfolioStageIds,
} from '../resources/js/lib/mansionRooms';
import {
    MANSION_SINGLE_COURSE_SPEC,
    SHARED_ROLE_REGISTRY,
    type AssessmentLeadEntity,
    type FeedbackEntity,
    type MansionBootstrapPayload,
    type MissionEntity,
    type OutputEntity,
    type SessionEntity,
    type SharedRoleId,
    type StageEntity,
    type StartingPointResultEntity,
} from '../resources/js/lib/sharedMansionContract';
import {
    buildPublicExecutiveProjection,
    createDefaultExecutiveSpecs,
    hydrateExecutiveSpecs,
    validateAndNormalizeExecutiveSpecs,
    type ExecutiveSpecsConfig,
    type PublicExecutiveProjection,
} from '../resources/js/lib/executiveSpecs';
import {
    DELIVERABLE_STATUS_META,
    normalizeDeliverableStatus,
    normalizeSafeExternalUrl,
    projectDeliverablesForParent,
    summarizeDeliverablesForAdmin,
} from '../resources/js/lib/deliverablePipeline';

export type DemoRole = 'student' | 'parent' | 'instructor' | 'coach' | 'admin';

export interface MvpUserPersona {
    id: number;
    name: string;
    phone: string;
    email: string;
    roles: string[];
    primaryRole: DemoRole;
    is_first_login?: boolean;
    grade?: string;
    age?: number;
    school?: string;
    bio?: string;
    specialty?: string;
}

export interface MvpStudentRecord {
    id: number;
    name: string;
    phone: string;
    email: string;
    grade: string;
    age: number;
    school: string;
    coachId: number;
    isDemoData: true;
}

export interface ParentChildLink {
    id: number;
    parentId: number;
    studentId: number;
    relation: string;
    linkedAt: string;
}

export interface AssignmentSubmissionRecord {
    id: number;
    studentId: number;
    studentName: string;
    stageNumber: number;
    assignmentId: number;
    title: string;
    courseSlug: string;
    courseTitle: string;
    content: string;
    submissionMode?: 'file' | 'link' | 'text';
    externalUrl?: string | null;
    attachmentMeta: {
        fileName: string;
        fileSizeKb: number;
        mimeType: string;
        storedFileName?: string | null;
        isDemoAttachment: true;
    } | null;
    status: 'pending' | 'submitted' | 'in_review' | 'graded';
    score: number | null;
    maxScore: number;
    feedback: string | null;
    nextStep?: string | null;
    reviewedBy?: string | null;
    reviewedAt?: string | null;
    submittedAt: string;
    gradedAt: string | null;
    isDemoData: boolean;
}

export interface QuizAttemptRecord {
    id: number;
    studentId: number;
    stageNumber: number;
    quizId: number;
    title: string;
    answers: Record<number, number[]>;
    score: number;
    passed: boolean;
    inProgress: boolean;
    submittedAt: string;
    isDemoData: boolean;
}

export interface CoachingSessionRecord {
    id: number;
    studentId: number;
    studentName: string;
    coachId: number;
    coachName: string;
    title: string;
    scheduledAt: string;
    isoDate: string;
    durationMinutes: number;
    mode: 'online' | 'in_person';
    meetingLink: string;
    isDemoUrl: true;
    status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
    publicSummary: string;
    confidentialReport: string;
    isDemoData: boolean;
}

export interface CoachGoalRecord {
    id: number;
    studentId: number;
    studentName: string;
    title: string;
    status: 'in_progress' | 'achieved';
    dueDate: string | null;
    tasks: Array<{ id: number; title: string; done: boolean }>;
}

export interface AvailabilitySlotRecord {
    id: number;
    coachId: number;
    date: string;
    startTime: string;
    endTime: string;
    isBooked: boolean;
}

export interface LessonNoteRecord {
    studentId: number;
    lessonId: number;
    content: string;
    updatedAt: string;
}

export interface MvpDatabaseSchema {
    version: number;
    activeDemoRole: DemoRole;
    selectedChildId: number | null;
    personas: Record<DemoRole, MvpUserPersona>;
    students: MvpStudentRecord[];
    parentChildLinks: ParentChildLink[];
    stages: CurriculumStage[];
    studentProgress: Record<
        number,
        {
            completedSessionIds: number[];
            completedActivityIds: number[];
            bookmarkedLessonIds: number[];
            notes: Record<number, string>;
        }
    >;
    submissions: AssignmentSubmissionRecord[];
    quizAttempts: QuizAttemptRecord[];
    attendanceRecords: AttendanceRecord[];
    coachingSessions: CoachingSessionRecord[];
    goals: CoachGoalRecord[];
    availabilitySlots: AvailabilitySlotRecord[];
    events: any[];
    registeredEventSlugs: string[];
    leads: any[];
    contacts: any[];
    tickets: any[];
    otpChallenges: Record<
        string,
        {
            challenge: string;
            code: string;
            fullName: string;
            phone: string;
            mode: string;
            expiresAt: number;
            attempts: number;
        }
    >;
    registeredAccounts: Array<{
        phone: string;
        name: string;
        referralCode?: string;
        role: DemoRole;
        createdAt: string;
    }>;
    appState: DynamicAppState;
    settings: Record<string, any[]>;
    cartItems?: Array<{
        id: number;
        title: string;
        slug: string;
        type: string;
        image?: string | null;
        price: number;
        discount_price?: number | null;
        final_price: number;
        purchase_mode: 'online' | 'download';
        purchase_mode_label: string;
        quantity: number;
        total: number;
        stock: number;
    }>;
    cartCoupon?: { code: string; discount: number } | null;
    orders?: Array<{
        order_number: string;
        status: string;
        subtotal: number;
        discount: number;
        total: number;
        coupon?: { code: string; discount: number } | null;
        billing: { name: string; email: string; phone?: string | null };
        items: Array<{
            id: number;
            title: string;
            unit_price: number;
            quantity: number;
            total: number;
            course_slug?: string | null;
            product_slug?: string | null;
        }>;
        createdAt: string;
    }>;
    auditLogs: Array<{
        id: number;
        action: string;
        actor: string;
        route: string;
        created_at: string;
    }>;
    portfolioStageIds?: number[];
    portfolioUpdatedAt?: string | null;
    startingPoint?: StartingPointResultEntity | null;
    executiveSpecs: ExecutiveSpecsConfig;
}

function getDbPath(): string {
    return process.env.MVP_DB_PATH
        ? path.resolve(process.env.MVP_DB_PATH)
        : path.resolve(process.cwd(), 'storage/app/mvp-db.json');
}

const DB_VERSION = 3;

export function createSeedMvpDb(): MvpDatabaseSchema {
    const personas: Record<DemoRole, MvpUserPersona> = {
        student: {
            id: 1,
            name: 'نوید محمدی',
            phone: '09123456789',
            email: 'navid@roshd.ir',
            roles: ['student'],
            primaryRole: 'student',
            is_first_login: false,
            grade: 'پایه یازدهم',
            age: 16,
            school: 'دبیرستان علامه حلی',
            bio: `دانش‌پذیر دوره یک‌ساله رشد نوجوانان (${PROGRAM_AGE_RANGE})`,
        },
        parent: {
            id: 4,
            name: 'مریم محمدی',
            phone: '09358889900',
            email: 'parent@roshd.ir',
            roles: ['parent'],
            primaryRole: 'parent',
            is_first_login: false,
        },
        instructor: {
            id: 2,
            name: 'استاد سارا رضایی',
            phone: '09122223344',
            email: 'rezaei@roshd.ir',
            roles: ['instructor'],
            primaryRole: 'instructor',
            is_first_login: false,
            specialty: 'مدرس مهارت‌های مدیریت شخصی و طراحی محصول آزمایشی',
        },
        coach: {
            id: 3,
            name: 'دکتر علیرضا بیدی',
            phone: '09120000001',
            email: 'drbidi@roshd.ir',
            roles: ['coach'],
            primaryRole: 'coach',
            is_first_login: false,
            specialty: 'کوچ ارشد استعدادیابی و کارآفرینی نوجوان (۱۳ تا ۲۰ سال)',
        },
        admin: {
            id: 5,
            name: 'مدیر سیستم مرکز رشد',
            phone: '09120000099',
            email: 'admin@roshd.ir',
            roles: ['super-admin', 'admin'],
            primaryRole: 'admin',
            is_first_login: false,
        },
    };

    const students: MvpStudentRecord[] = [
        {
            id: 1,
            name: 'نوید محمدی',
            phone: '09123456789',
            email: 'navid@roshd.ir',
            grade: 'پایه یازدهم',
            age: 16,
            school: 'دبیرستان علامه حلی',
            coachId: 3,
            isDemoData: true,
        },
        {
            id: 10,
            name: 'آرمان رضایی',
            phone: '09121112233',
            email: 'arman@gmail.com',
            grade: 'پایه نهم',
            age: 15,
            school: 'دبیرستان شهید بهشتی',
            coachId: 3,
            isDemoData: true,
        },
    ];

    return {
        version: DB_VERSION,
        activeDemoRole: 'student',
        selectedChildId: 1,
        personas,
        students,
        parentChildLinks: [
            {
                id: 1,
                parentId: 4,
                studentId: 1,
                relation: 'والد (مادر)',
                linkedAt: 'ثبت‌شده',
            },
        ],
        stages: JSON.parse(JSON.stringify(CURRICULUM_STAGES)),
        studentProgress: {
            1: {
                completedSessionIds: [1001, 1002, 1003],
                completedActivityIds: [2001, 2002, 2003],
                bookmarkedLessonIds: [1004],
                notes: {
                    1001: 'پنج استعداد برتر من: تحلیل سیستمی، حل مسئله، فن بیان، یادگیری سریع و طراحی.',
                },
            },
            10: {
                completedSessionIds: [1001],
                completedActivityIds: [2001],
                bookmarkedLessonIds: [],
                notes: {},
            },
        },
        submissions: [
            {
                id: 1,
                studentId: 1,
                studentName: 'نوید محمدی',
                stageNumber: 1,
                assignmentId: 3001,
                title: 'نگارش پروفایل خودشناسی و ۵ استعداد کلیدی',
                courseSlug: 'designing-teen-future-vip',
                courseTitle: 'برنامه جامع رشد و کارآفرینی نوجوان (۱۳ تا ۲۰ سال)',
                content: 'فهرست ارزش‌های شخصی و تحلیل ۵ استعداد برتر در قالب فایل تمرین ثبت شد (دادهٔ نمایشی).',
                submissionMode: 'file',
                externalUrl: null,
                attachmentMeta: {
                    fileName: 'navid-stage1-identity-map.pdf',
                    fileSizeKb: 312,
                    mimeType: 'application/pdf',
                    storedFileName: null,
                    isDemoAttachment: true,
                },
                status: 'graded',
                score: 96,
                maxScore: 100,
                feedback: 'دقیق، شفاف و منطبق با شواهد عملی کارگاه حضوری (دادهٔ نمایشی).',
                nextStep: 'انتخاب ۳ موقعیت واقعی این هفته برای به‌کارگیری استعداد تحلیل سیستمی (دادهٔ نمایشی).',
                reviewedBy: 'کوچ همراه (دادهٔ نمایشی)',
                reviewedAt: 'ثبت‌شده',
                submittedAt: 'ثبت‌شده',
                gradedAt: 'ثبت‌شده',
                isDemoData: true,
            },
            {
                id: 2,
                studentId: 1,
                studentName: 'نوید محمدی',
                stageNumber: 2,
                assignmentId: 3002,
                title: 'تدوین دفترچه شواهد موفقیت و ذهنیت رشد',
                courseSlug: 'designing-teen-future-vip',
                courseTitle: 'برنامه جامع رشد و کارآفرینی نوجوان (۱۳ تا ۲۰ سال)',
                content: 'شواهد ذهنیت رشد و بازنگری تجربه‌های یادگیری ثبت شد (دادهٔ نمایشی).',
                submissionMode: 'text',
                externalUrl: null,
                attachmentMeta: null,
                status: 'graded',
                score: 94,
                maxScore: 100,
                feedback: 'ثبت شواهد رشد و عبور از چالش‌ها با دقت انجام شده است (دادهٔ نمایشی).',
                nextStep: 'تثبیت عادت‌های در ۳ و آماده‌سازی برای در ۴ (دادهٔ نمایشی).',
                reviewedBy: 'کوچ همراه (دادهٔ نمایشی)',
                reviewedAt: 'ثبت‌شده',
                submittedAt: 'ثبت‌شده',
                gradedAt: 'ثبت‌شده',
                isDemoData: true,
            },
            {
                id: 3,
                studentId: 1,
                studentName: 'نوید محمدی',
                stageNumber: 3,
                assignmentId: 3003,
                title: 'طراحی برنامه هفتگی مطالعه، مهارت و استراحت',
                courseSlug: 'designing-teen-future-vip',
                courseTitle: 'برنامه جامع رشد و کارآفرینی نوجوان (۱۳ تا ۲۰ سال)',
                content: 'تقویم هفتگی متعادل و برنامهٔ عادت ۲۱ روزه تنظیم و ثبت شد (دادهٔ نمایشی).',
                submissionMode: 'text',
                externalUrl: null,
                attachmentMeta: null,
                status: 'graded',
                score: 95,
                maxScore: 100,
                feedback: 'تقویم هفتگی متعادل و برنامهٔ عادت آمادهٔ ورود به در ۴ است (دادهٔ نمایشی).',
                nextStep: 'تمرکز بر در ۴ (ارتباط با دیگران) و ساختار ارائه ۳ دقیقه‌ای (دادهٔ نمایشی).',
                reviewedBy: 'کوچ همراه (دادهٔ نمایشی)',
                reviewedAt: 'ثبت‌شده',
                submittedAt: 'ثبت‌شده',
                gradedAt: 'ثبت‌شده',
                isDemoData: true,
            },
        ],
        quizAttempts: [
            {
                id: 1,
                studentId: 1,
                stageNumber: 1,
                quizId: 4001,
                title: 'آزمون کوتاه مرحله ۱: من کی هستم؟',
                answers: { 11: [0], 12: [0] },
                score: 100,
                passed: true,
                inProgress: false,
                submittedAt: 'ثبت‌شده',
                isDemoData: true,
            },
        ],
        attendanceRecords: [
            {
                id: 1,
                studentId: 1,
                stageNumber: 1,
                sessionTitle: 'جلسه مرحله ۱: من کی هستم؟ (کارگاه حضوری)',
                dateLabel: 'به‌زودی اعلام می‌شود',
                status: 'present_in_person',
                note: 'مشارکت فعال در تمرین گروهی (داده آزمایشی)',
                markedBy: 'استاد سارا رضایی',
                updatedAt: 'ثبت‌شده',
                isDemoData: true,
            },
            {
                id: 2,
                studentId: 1,
                stageNumber: 2,
                sessionTitle: 'جلسه مرحله ۲: من می‌توانم (وبینار آنلاین)',
                dateLabel: 'به‌زودی اعلام می‌شود',
                status: 'present_online',
                note: 'حضور کامل در وبینار اسکای‌روم (داده آزمایشی)',
                markedBy: 'استاد سارا رضایی',
                updatedAt: 'ثبت‌شده',
                isDemoData: true,
            },
            {
                id: 3,
                studentId: 10,
                stageNumber: 1,
                sessionTitle: 'جلسه مرحله ۱: من کی هستم؟ (کارگاه حضوری)',
                dateLabel: 'به‌زودی اعلام می‌شود',
                status: 'late',
                note: '۱۵ دقیقه تأخیر در ورود به کارگاه (داده آزمایشی)',
                markedBy: 'استاد سارا رضایی',
                updatedAt: 'ثبت‌شده',
                isDemoData: true,
            },
        ],
        coachingSessions: [
            {
                id: 201,
                studentId: 1,
                studentName: 'نوید محمدی',
                coachId: 3,
                coachName: 'دکتر علیرضا بیدی',
                title: 'جلسه کوچینگ مرحله ۱ تا ۳ · تثبیت عادت‌های مطالعه و کشف مسیر',
                scheduledAt: 'به‌زودی اعلام می‌شود',
                isoDate: '',
                durationMinutes: 60,
                mode: 'online',
                meetingLink: '#demo-coaching-session-201',
                isDemoUrl: true,
                status: 'confirmed',
                publicSummary: 'برنامه‌ریزی گام‌به‌گام مراحل اول تا سوم و هماهنگی با خانواده در حال پیگیری است.',
                confidentialReport: 'یادداشت محرمانه کوچ: نوجوان درباره انتخاب رشته با خانواده اختلاف نظر جزئی دارد؛ نیاز به گفتگوی بدون تنش در جلسه بعدی.',
                isDemoData: true,
            },
            {
                id: 202,
                studentId: 1,
                studentName: 'نوید محمدی',
                coachId: 3,
                coachName: 'دکتر علیرضا بیدی',
                title: 'جلسه ارزیابی اولیه خودشناسی و استعدادیابی',
                scheduledAt: 'به‌زودی اعلام می‌شود',
                isoDate: '',
                durationMinutes: 60,
                mode: 'in_person',
                meetingLink: '#demo-coaching-session-202',
                isDemoUrl: true,
                status: 'completed',
                publicSummary: 'نقاط قوت تحلیلی و ارتباطی شناسایی شد و تمرین دفترچه شواهد آغاز گردید.',
                confidentialReport: 'یادداشت محرمانه کوچ: اعتمادبه‌نفس در جمع‌های جدید نیاز به تمرین تدریجی دارد.',
                isDemoData: true,
            },
        ],
        goals: [
            {
                id: 1,
                studentId: 1,
                studentName: 'نوید محمدی',
                title: 'تکمیل مراحل ۱ تا ۳ (خودشناسی و مدیریت شخصی)',
                status: 'in_progress',
                dueDate: null,
                tasks: [
                    { id: 1, title: 'ثبت ۵ استعداد کلیدی در مرحله ۱', done: true },
                    { id: 2, title: 'اجرای برنامه هفتگی به مدت ۲ هفته', done: false },
                ],
            },
            {
                id: 2,
                studentId: 1,
                studentName: 'نوید محمدی',
                title: 'آماده‌سازی ارائه ۳ دقیقه‌ای در مرحله ۵',
                status: 'in_progress',
                dueDate: null,
                tasks: [{ id: 3, title: 'نگارش متن شروع طوفانی ارائه', done: false }],
            },
        ],
        availabilitySlots: [],
        events: [],
        registeredEventSlugs: [],
        leads: [
            {
                id: 1,
                name: 'آرمان رضایی',
                phone: '09121112233',
                email: 'arman@gmail.com',
                need: 'مسیر تحصیلی/شغلی — ثبت‌نام در برنامه یک‌ساله رشد نوجوان (۱۳ تا ۲۰ سال)',
                child_age: '۱۵–۱۷',
                teen_age_range: '۱۵–۱۷',
                main_concern: 'مسیر تحصیلی/شغلی',
                grade: 'پایه نهم',
                service_type: 'برنامه جامع ۱۲ مرحله‌ای',
                source: 'website',
                lead_source: 'website',
                funnel: 'ارزیابی اولیه',
                status: 'consultation_booked',
                next_action: 'تماس راهنما و هماهنگی زمان جلسه (داده آزمایشی)',
                created_at: 'ثبت‌شده',
                createdAtIso: '2026-04-21T10:00:00Z',
                lead_score: 92,
                lead_score_breakdown: { source: 25, onboarding: 27, pricing: 20, age: 20 },
                user: { id: 10, name: 'آرمان رضایی', phone: '09121112233' },
                activities: [
                    { id: 1, type: 'call', description: 'تماس راهنما ثبت شد (داده آزمایشی).', created_at: 'ثبت‌شده' },
                ],
                isDemoData: true,
            },
        ],
        contacts: [],
        tickets: [],
        otpChallenges: {},
        registeredAccounts: [
            {
                phone: '09123456789',
                name: 'نوید محمدی',
                role: 'student',
                createdAt: '2026-04-15T10:00:00Z',
            },
            {
                phone: '09358889900',
                name: 'مریم محمدی',
                role: 'parent',
                createdAt: '2026-04-15T10:00:00Z',
            },
        ],
        appState: createInitialDynamicAppState(),
        settings: JSON.parse(JSON.stringify(mockAdminSettings)),
        cartItems: [],
        cartCoupon: null,
        orders: [],
        auditLogs: [
            {
                id: 1,
                action: 'راه‌اندازی مخزن پایدار MVP آموزشی (فایل JSON)',
                actor: 'سیستم',
                route: 'mvp-db',
                created_at: new Date().toISOString(),
            },
        ],
        portfolioStageIds: [...CANONICAL_DEMO_DOOR_STATE.completedStageNumbers],
        portfolioUpdatedAt: null,
        startingPoint: null,
        executiveSpecs: createDefaultExecutiveSpecs(),
    };
}

let cachedDb: MvpDatabaseSchema | null = null;

export function resetMvpDbCache(): void {
    cachedDb = null;
}

export function loadMvpDb(): MvpDatabaseSchema {
    if (cachedDb) return cachedDb;
    const dbPath = getDbPath();
    try {
        if (fs.existsSync(dbPath)) {
            const raw = fs.readFileSync(dbPath, 'utf-8');
            const parsed = JSON.parse(raw) as MvpDatabaseSchema;
            if (parsed && parsed.version === DB_VERSION && Array.isArray(parsed.stages)) {
                if (!Array.isArray(parsed.registeredEventSlugs)) {
                    parsed.registeredEventSlugs = [];
                }
                if (!Array.isArray(parsed.cartItems)) {
                    parsed.cartItems = [];
                }
                if (!Array.isArray(parsed.orders)) {
                    parsed.orders = [];
                }
                if (!Array.isArray(parsed.portfolioStageIds)) {
                    parsed.portfolioStageIds = [...CANONICAL_DEMO_DOOR_STATE.completedStageNumbers];
                } else {
                    const sanitized = sanitizePortfolioStageIds(parsed.portfolioStageIds);
                    const isUneditedLegacySeed =
                        !parsed.portfolioUpdatedAt &&
                        sanitized.length === 2 &&
                        sanitized[0] === 1 &&
                        sanitized[1] === 5;
                    parsed.portfolioStageIds = isUneditedLegacySeed
                        ? [...CANONICAL_DEMO_DOOR_STATE.completedStageNumbers]
                        : sanitized;
                }
                if (parsed.portfolioUpdatedAt === undefined) {
                    parsed.portfolioUpdatedAt = null;
                }
                if (parsed.startingPoint === undefined) {
                    parsed.startingPoint = null;
                }
                parsed.executiveSpecs = hydrateExecutiveSpecs(parsed.executiveSpecs);
                parsed.stages = parsed.stages.map((st) => {
                    const canonical = CURRICULUM_STAGES.find(
                        (c) => c.stageNumber === Number(st.stageNumber)
                    );
                    return canonical
                        ? {
                              ...st,
                              phaseNumber: canonical.phaseNumber,
                              phaseTitle: canonical.phaseTitle,
                              assignment: st.assignment
                                  ? {
                                        ...st.assignment,
                                        title: canonical.assignment.title,
                                        description: canonical.assignment.description,
                                    }
                                  : canonical.assignment,
                          }
                        : st;
                });
                if (Array.isArray(parsed.submissions)) {
                    parsed.submissions = parsed.submissions.map((sub) => {
                        if (
                            sub.isDemoData &&
                            sub.studentId === 1 &&
                            sub.stageNumber === 2 &&
                            (sub.status !== 'graded' ||
                                String(sub.title || '').includes('ثبت ۳ تجربه'))
                        ) {
                            return {
                                ...sub,
                                title: 'تدوین دفترچه شواهد موفقیت و ذهنیت رشد',
                                content:
                                    'شواهد ذهنیت رشد و بازنگری تجربه‌های یادگیری ثبت شد (دادهٔ نمایشی).',
                                status: 'graded' as const,
                                score: sub.score ?? 94,
                                feedback:
                                    sub.feedback ||
                                    'ثبت شواهد رشد و عبور از چالش‌ها با دقت انجام شده است (دادهٔ نمایشی).',
                                nextStep:
                                    'تثبیت عادت‌های در ۳ و آماده‌سازی برای در ۴ (دادهٔ نمایشی).',
                                reviewedBy: sub.reviewedBy || 'کوچ همراه (دادهٔ نمایشی)',
                                reviewedAt: sub.reviewedAt || 'ثبت‌شده',
                                gradedAt: sub.gradedAt || 'ثبت‌شده',
                            };
                        }
                        return sub;
                    });
                    const hasDemoStage3Sub = parsed.submissions.some(
                        (sub) => sub.studentId === 1 && sub.stageNumber === 3
                    );
                    if (!hasDemoStage3Sub) {
                        const nextSubId =
                            parsed.submissions.reduce((m, s) => Math.max(m, Number(s.id || 0)), 0) +
                            1;
                        parsed.submissions.push({
                            id: nextSubId,
                            studentId: 1,
                            studentName: 'نوید محمدی',
                            stageNumber: 3,
                            assignmentId: 3003,
                            title: 'طراحی برنامه هفتگی مطالعه، مهارت و استراحت',
                            courseSlug: 'designing-teen-future-vip',
                            courseTitle: 'برنامه جامع رشد و کارآفرینی نوجوان (۱۳ تا ۲۰ سال)',
                            content:
                                'تقویم هفتگی متعادل و برنامهٔ عادت ۲۱ روزه تنظیم و ثبت شد (دادهٔ نمایشی).',
                            submissionMode: 'text',
                            externalUrl: null,
                            attachmentMeta: null,
                            status: 'graded',
                            score: 95,
                            maxScore: 100,
                            feedback:
                                'تقویم هفتگی متعادل و برنامهٔ عادت آمادهٔ ورود به در ۴ است (دادهٔ نمایشی).',
                            nextStep:
                                'تمرکز بر در ۴ (ارتباط با دیگران) و ساختار ارائه ۳ دقیقه‌ای (دادهٔ نمایشی).',
                            reviewedBy: 'کوچ همراه (دادهٔ نمایشی)',
                            reviewedAt: 'ثبت‌شده',
                            submittedAt: 'ثبت‌شده',
                            gradedAt: 'ثبت‌شده',
                            isDemoData: true,
                        });
                    }
                }
                cachedDb = parsed;
                return cachedDb;
            }
        }
    } catch {
        // Re-seed if corrupted or missing
    }
    const seed = createSeedMvpDb();
    saveMvpDb(seed);
    return seed;
}

export function saveMvpDb(db: MvpDatabaseSchema): void {
    cachedDb = db;
    const dbPath = getDbPath();
    try {
        const dir = path.dirname(dbPath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        const tmpPath = `${dbPath}.tmp`;
        fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf-8');
        fs.renameSync(tmpPath, dbPath);
    } catch (err) {
        console.error('Failed to persist mvp-db.json:', err);
    }
}

export const DEMO_SAMPLE_LEADS: any[] = [
    {
        id: 9001,
        name: 'متقاضی نمونهٔ ۱ (دادهٔ نمایشی)',
        phone: '09000000001',
        email: null,
        requester_role: 'parent',
        teen_age_range: '۱۵–۱۷',
        child_age: '۱۵–۱۷',
        topic: 'آشنایی با ۱۲ مرحله دورهٔ «طراحی آینده نوجوان» و نقش والد',
        main_concern: 'آشنایی با ۱۲ مرحله دورهٔ «طراحی آینده نوجوان» و نقش والد',
        need: 'نمونهٔ نمایشی برای بررسی نمای پنل مدیریت و کوچ — دادهٔ واقعی نیست.',
        message: 'نمونهٔ نمایشی صرفاً برای پیش‌نمایش ساختار پیگیری.',
        consent_accepted: true,
        service_type: 'جلسهٔ ارزیابی و طراحی مسیر (نمونهٔ نمایشی)',
        source: 'demo_sample_only',
        lead_source: 'demo_sample_only',
        funnel: 'نمونهٔ نمایشی (غیرواقعی)',
        status: 'new',
        next_action: 'نمونهٔ نمایشی — پیگیری واقعی انجام نمی‌شود',
        assigned_owner: 'تیم همراهی (نمایشی)',
        next_follow_up_date: 'تعیین‌نشده',
        created_at: 'نمونهٔ نمایشی',
        createdAtIso: '',
        lead_score: 0,
        lead_score_breakdown: { source: 0, onboarding: 0, pricing: 0, age: 0 },
        user: null,
        consultation_booking: null,
        activities: [
            {
                id: 1,
                type: 'note',
                description: 'ردیف نمونهٔ نمایشی ثابت (از فایل ذخیره خوانده نشده است).',
                created_at: 'نمونهٔ نمایشی',
            },
        ],
        isDemoData: true,
    },
];

export function getStudentSnapshot(
    db: MvpDatabaseSchema,
    studentId: number
): StudentProgressSnapshot {
    const prog = db.studentProgress[studentId] || {
        completedSessionIds: [],
        completedActivityIds: [],
        bookmarkedLessonIds: [],
        notes: {},
    };
    const studentSubmissions = db.submissions.filter((s) => s.studentId === studentId);
    const studentAttempts = db.quizAttempts.filter(
        (a) => a.studentId === studentId && !a.inProgress
    );

    const assignmentScores: Record<
        number,
        { score: number | null; feedback: string | null; status: string }
    > = {};
    for (const sub of studentSubmissions) {
        assignmentScores[sub.assignmentId] = {
            score: sub.score,
            feedback: sub.feedback,
            status: sub.status,
        };
    }

    const quizScores: Record<number, { score: number; passed: boolean }> = {};
    for (const att of studentAttempts) {
        const existing = quizScores[att.quizId];
        if (!existing || att.score >= existing.score) {
            quizScores[att.quizId] = {
                score: att.score,
                passed: att.passed,
            };
        }
    }

    const canonicalDemo = studentId === 1 ? createCanonicalDemoStudentSnapshot() : null;
    const mergeUnique = (base: number[], extra?: number[]) =>
        extra ? Array.from(new Set([...base, ...extra])) : base;

    return {
        completedSessionIds: mergeUnique(prog.completedSessionIds, canonicalDemo?.completedSessionIds),
        completedActivityIds: mergeUnique(prog.completedActivityIds, canonicalDemo?.completedActivityIds),
        submittedAssignmentIds: mergeUnique(
            studentSubmissions.map((s) => s.assignmentId),
            canonicalDemo?.submittedAssignmentIds
        ),
        passedQuizIds: mergeUnique(
            studentAttempts.filter((a) => a.passed).map((a) => a.quizId),
            canonicalDemo?.passedQuizIds
        ),
        assignmentScores,
        quizScores,
    };
}

export function buildStudentDashboardProps(db: MvpDatabaseSchema, studentId = 1) {
    const student = db.students.find((s) => s.id === studentId) || db.students[0];
    const snapshot = getStudentSnapshot(db, student.id);
    const programProgress = computeProgramProgress(db.stages, snapshot);
    const attendanceRecords = db.attendanceRecords.filter((r) => r.studentId === student.id);
    const attendanceSummary = computeAttendanceSummary(attendanceRecords);
    const studentSessions = db.coachingSessions.filter((s) => s.studentId === student.id);
    const unifiedSchedule = buildUnifiedSchedule({
        stages: db.stages,
        events: db.events,
        coachingSessions: studentSessions,
    });
    const studentSubmissions = db.submissions.filter((s) => s.studentId === student.id);
    const studentGoals = db.goals.filter((g) => g.studentId === student.id);

    const gradedList = studentSubmissions.filter((s) => s.status === 'graded' && s.score !== null);
    const avgScore =
        gradedList.length > 0
            ? Math.round(gradedList.reduce((acc, s) => acc + (s.score ?? 0), 0) / gradedList.length)
            : 0;

    return {
        onboarding_incomplete: false,
        age_range: PROGRAM_AGE_RANGE,
        phases: CURRICULUM_PHASES,
        roadmap_stages: programProgress.stages,
        program_progress: {
            overall_percent: programProgress.overallPercent,
            completed_stages: programProgress.completedStagesCount,
            total_stages: programProgress.stages.length,
            current_stage_number: programProgress.currentStageNumber,
        },
        current_door_meta: getCorridorDoorMeta(programProgress.currentStageNumber),
        portfolio_stage_ids: sanitizePortfolioStageIds(db.portfolioStageIds || []),
        starting_point: db.startingPoint || null,
        attendance_summary: attendanceSummary,
        attendance_records: attendanceRecords,
        unified_schedule: unifiedSchedule,
        profile: {
            name: sanitizeDemoPersonaLabel(student.name),
            avatar: null,
            role: `نوجوان در مسیر «طراحی آینده نوجوان» (${PROGRAM_AGE_RANGE}) · حالت نمایشی`,
        },
        stats: {
            courses_count: 1,
            average_progress: programProgress.overallPercent,
            active_goals: studentGoals.filter((g) => g.status !== 'achieved').length,
            upcoming_sessions: unifiedSchedule.filter((i) => i.type !== 'assignment_deadline').length,
            pending: studentSubmissions.filter((s) => normalizeDeliverableStatus(s.status) !== 'graded').length,
            in_review: studentSubmissions.filter((s) => normalizeDeliverableStatus(s.status) === 'in_review').length,
            graded: gradedList.length,
            average_score: avgScore,
            attendance_rate: attendanceSummary.attendanceRate,
        },
        courses: [
            {
                id: mockCourses[0].id,
                title: `طراحی آینده نوجوان (${PROGRAM_AGE_RANGE})`,
                slug: mockCourses[0].slug,
                thumbnail: mockCourses[0].thumbnail,
                duration_minutes: 1080,
                progress_percent: programProgress.overallPercent,
                status: 'active',
                is_enrolled: true,
                is_in_person: true,
                location: 'برنامهٔ حضوری و آنلاین عمارت رشد (دادهٔ نمایشی)',
                next_session_label: unifiedSchedule[0]
                    ? `${unifiedSchedule[0].title} · ${unifiedSchedule[0].dateLabel} · ${unifiedSchedule[0].timeLabel}`
                    : studentSessions[0]?.scheduledAt || 'تعیین‌نشده / نمونهٔ نمایشی',
            },
        ],
        discover_courses: [],
        sessions: studentSessions.map((cs) => ({
            id: cs.id,
            title: sanitizeDemoPersonaLabel(cs.title),
            scheduled_at: cs.scheduledAt,
            duration_minutes: cs.durationMinutes,
            status: cs.status,
            coach: sanitizeDemoPersonaLabel(cs.coachName),
            platform_label: cs.mode === 'in_person' ? 'حضوری در مرکز' : 'اتاق آنلاین آزمایشی',
            room_code: `DEMO-${cs.id}`,
            meeting_link: cs.meetingLink,
            is_demo_url: true,
            public_summary: cs.publicSummary,
            is_demo_data: true,
        })),
        goals: studentGoals.map((g) => ({
            id: g.id,
            title: g.title,
            status: g.status,
            due_date: g.dueDate,
            total_tasks: g.tasks.length,
            completed_tasks: g.tasks.filter((t) => t.done).length,
        })),
        assignments: studentSubmissions.map((sub) => {
            const statusKey = normalizeDeliverableStatus(sub.status);
            const statusMeta = DELIVERABLE_STATUS_META[statusKey];
            return {
                id: sub.id,
                title: sub.title,
                course: sub.courseTitle,
                course_slug: sub.courseSlug,
                lesson_id: sub.stageNumber,
                stage_number: sub.stageNumber,
                content: sub.content,
                status: sub.status === 'graded' ? 'graded' : statusKey,
                status_key: statusKey,
                status_label: statusMeta.label,
                score: sub.score,
                max_score: sub.maxScore,
                feedback: sub.feedback,
                next_step: sub.nextStep || null,
                attachment_name: sub.attachmentMeta?.fileName ?? null,
                attachment_size_kb: sub.attachmentMeta?.fileSizeKb ?? null,
                attachment_url: sub.attachmentMeta?.storedFileName
                    ? `/api/submissions/${sub.id}/attachment`
                    : null,
                external_url: normalizeSafeExternalUrl(sub.externalUrl),
                submitted_at: sub.submittedAt,
                url: `/dashboard/courses/${sub.courseSlug}/learn/${sub.stageNumber}`,
                is_demo_data: sub.isDemoData,
            };
        }),
        assignment_stats: {
            pending: studentSubmissions.filter((s) => normalizeDeliverableStatus(s.status) !== 'graded').length,
            in_review: studentSubmissions.filter((s) => normalizeDeliverableStatus(s.status) === 'in_review').length,
            graded: gradedList.length,
            average_score: avgScore,
        },
    };
}

export function buildLearningPlayerProps(
    db: MvpDatabaseSchema,
    courseSlug: string,
    requestedLessonId?: number,
    studentId = 1
) {
    const snapshot = getStudentSnapshot(db, studentId);
    const programProgress = computeProgramProgress(db.stages, snapshot);
    const prog = db.studentProgress[studentId] || {
        completedSessionIds: [],
        completedActivityIds: [],
        bookmarkedLessonIds: [],
        notes: {},
    };

    const groupedByPhase = CURRICULUM_PHASES.map((phase) => {
        const phaseStages = programProgress.stages.filter((s) => s.phaseNumber === phase.number);
        const lessons = phaseStages.map((stage) => {
            const session = stage.sessions[0];
            const submission = db.submissions.find(
                (sub) => sub.studentId === studentId && sub.assignmentId === stage.assignment.id
            );
            const attempts = db.quizAttempts.filter(
                (att) => att.studentId === studentId && att.quizId === stage.quiz.id
            );
            const openAttempt = attempts.find((att) => att.inProgress);
            const lastCompletedAttempt = [...attempts].reverse().find((att) => !att.inProgress);

            return {
                id: stage.stageNumber,
                stage_number: stage.stageNumber,
                session_id: session.id,
                activity_id: stage.activities[0].id,
                title: `مرحله ${stage.stageNumber}: ${stage.title}`,
                type: session.mode,
                duration_minutes: session.durationMinutes,
                is_free: true,
                locked: false,
                progress_percent: stage.progressPercent,
                status: stage.status === 'completed' ? 'completed' : 'in_progress',
                session_completed: stage.sessionCompleted,
                activity_completed: stage.activityCompleted,
                activity: stage.activities[0],
                goal: stage.goal,
                deliverable: stage.deliverable,
                location_or_platform: session.locationOrPlatform,
                join_url: session.joinUrl,
                recording_url: session.recordingUrl,
                is_demo_url: true,
                video_url: null,
                content: `هدف مرحله: ${stage.goal}\n\nخروجی قابل تحویل: ${stage.deliverable}\n\nزمان برگزاری: ${session.dateLabel} · ${session.timeLabel}\nمکان/بستر: ${session.locationOrPlatform}\nلینک آزمایشی ورود: ${session.joinUrl}\nآرشیو ویدئو (آدرس آزمایشی): ${session.recordingUrl || 'پس از برگزاری ثبت می‌شود'}`,
                attachments: [
                    {
                        title: `${stage.assignment.attachmentMeta.title} (${stage.assignment.attachmentMeta.fileName} · ${stage.assignment.attachmentMeta.fileSizeKb} KB · داده آزمایشی)`,
                        url: `#demo-attachment-${stage.assignment.id}`,
                    },
                ],
                assignment: {
                    id: stage.assignment.id,
                    title: stage.assignment.title,
                    description: `${stage.assignment.description}\nپیوست راهنما: ${stage.assignment.attachmentMeta.fileName} (${stage.assignment.attachmentMeta.fileSizeKb} KB · داده آزمایشی)`,
                    max_score: stage.assignment.maxScore,
                    due_days: 7,
                    submission: submission
                        ? {
                              id: submission.id,
                              content: submission.content,
                              attachment: submission.attachmentMeta?.fileName ?? null,
                              attachment_url: submission.attachmentMeta?.storedFileName
                                  ? `/api/submissions/${submission.id}/attachment`
                                  : null,
                              external_url: normalizeSafeExternalUrl(submission.externalUrl),
                              status: submission.status,
                              status_key: normalizeDeliverableStatus(submission.status),
                              status_label:
                                  DELIVERABLE_STATUS_META[
                                      normalizeDeliverableStatus(submission.status)
                                  ].label,
                              score: submission.score,
                              feedback: submission.feedback,
                              next_step: submission.nextStep || null,
                              submitted_at: submission.submittedAt,
                          }
                        : null,
                },
                quiz: {
                    id: stage.quiz.id,
                    title: stage.quiz.title,
                    description: stage.quiz.description,
                    passing_score: stage.quiz.passingScore,
                    time_limit_minutes: stage.quiz.timeLimitMinutes,
                    questions_count: stage.quiz.questions.length,
                    attempts_count: attempts.filter((a) => !a.inProgress).length,
                    in_progress: Boolean(openAttempt),
                    in_progress_attempt_id: openAttempt?.id ?? null,
                    last_attempt: lastCompletedAttempt
                        ? {
                              id: lastCompletedAttempt.id,
                              score: lastCompletedAttempt.score,
                              passed: lastCompletedAttempt.passed,
                              submitted_at: lastCompletedAttempt.submittedAt,
                          }
                        : null,
                    questions: stage.quiz.questions.map((q) => ({
                        id: q.id,
                        type: 'single',
                        question: q.question,
                        options: q.options,
                        score: q.score,
                    })),
                },
            };
        });

        return {
            id: phase.number,
            title: `فاز ${phase.number}: ${phase.title}`,
            lessons,
        };
    }).filter((m) => m.lessons.length > 0);

    const flatLessons = groupedByPhase.flatMap((m) => m.lessons);
    const targetLessonId = requestedLessonId ?? programProgress.currentStageNumber;
    const currentLesson =
        flatLessons.find((l) => l.id === targetLessonId) || flatLessons[0];

    return {
        course: {
            id: 100,
            title: `برنامه یک‌ساله رشد و کارآفرینی نوجوان (${PROGRAM_AGE_RANGE})`,
            slug: courseSlug || 'designing-teen-future-vip',
            thumbnail: '/images/vip-teen-future.svg',
            is_in_person: true,
            location: 'تهران، سالن کارگاه مرکز رشد + وبینار آنلاین (داده آزمایشی)',
            schedule: [
                { day: 'سه‌شنبه‌ها', time: '۱۷:۰۰ تا ۱۸:۳۰', label: 'کلاس حضوری (داده آزمایشی)' },
                { day: 'پنج‌شنبه‌ها', time: '۱۸:۳۰ تا ۲۰:۰۰', label: 'وبینار آنلاین (داده آزمایشی)' },
            ],
            in_person_description:
                'نقشه کامل ۶ فاز و ۱۲ مرحله عملی ویژه نوجوانان ۱۳ تا ۲۰ سال با پیگیری مدرس و کوچ.',
        },
        enrollment: {
            preview: false,
            progress_percent: programProgress.overallPercent,
            certificate: null,
        },
        lessons: groupedByPhase,
        currentLesson,
        note: prog.notes[currentLesson.id] ?? '',
        bookmarked: prog.bookmarkedLessonIds.includes(currentLesson.id),
    };
}

export function buildInstructorDashboardProps(db: MvpDatabaseSchema) {
    const instructor = db.personas.instructor;
    const learners = db.students.map((st) => {
        const snap = getStudentSnapshot(db, st.id);
        const prog = computeProgramProgress(db.stages, snap);
        const att = computeAttendanceSummary(
            db.attendanceRecords.filter((r) => r.studentId === st.id)
        );
        return {
            id: st.id,
            name: st.name,
            phone: st.phone,
            grade: st.grade,
            age: st.age,
            course: `برنامه رشد نوجوان (${PROGRAM_AGE_RANGE})`,
            progress_percent: prog.overallPercent,
            attendance_rate: att.attendanceRate,
            status: prog.overallPercent === 100 ? 'completed' : 'active',
        };
    });

    return {
        profile: {
            name: instructor.name,
            avatar: null,
            bio: instructor.specialty,
            instructor: {
                specialty: instructor.specialty,
            },
        },
        stats: {
            courses: 1,
            published_courses: 1,
            learners: learners.length,
            lessons: db.stages.length,
            pending_submissions: db.submissions.filter((s) => s.status === 'pending').length,
        },
        courses: [
            {
                id: 100,
                title: `برنامه یک‌ساله رشد و کارآفرینی نوجوان (${PROGRAM_AGE_RANGE})`,
                slug: 'designing-teen-future-vip',
                thumbnail: '/images/vip-teen-future.svg',
                is_published: true,
                students_count: learners.length,
                lessons_count: db.stages.length,
                enrollments_count: learners.length,
                rating_avg: null,
            },
        ],
        stages: db.stages,
        learners,
        submissions: db.submissions.map((sub) => ({
            id: sub.id,
            student: sanitizeDemoPersonaLabel(sub.studentName),
            student_id: sub.studentId,
            stage_number: sub.stageNumber,
            title: sub.title,
            course: sub.courseTitle,
            content: sub.content,
            attachment_meta: sub.attachmentMeta,
            attachment_url: sub.attachmentMeta ? `#submitted-file-${sub.id}` : null,
            status: sub.status,
            score: sub.score,
            max_score: sub.maxScore,
            feedback: sub.feedback,
            submitted_at: sub.submittedAt,
            is_demo_data: sub.isDemoData,
        })),
        attendance_records: db.attendanceRecords.map((r) => ({
            ...r,
            markedBy: sanitizeDemoPersonaLabel(r.markedBy),
        })),
    };
}

export function recordAuditEvent(
    db: MvpDatabaseSchema,
    input: {
        eventType: AuditEventType;
        action: string;
        actor: string;
        actorRole: DemoRole | 'guest';
        route: string;
        targetId?: string | number | null;
        metadata?: Record<string, string | number | boolean | null>;
    }
) {
    const nextId = db.auditLogs.reduce((m, a) => Math.max(m, Number(a.id || 0)), 0) + 1;
    const evt = createSafeAuditEvent({
        id: nextId,
        eventType: input.eventType,
        action: input.action,
        actor: input.actor,
        actorRole: input.actorRole,
        route: input.route,
        targetId: input.targetId,
        metadata: input.metadata,
    });
    db.auditLogs.push(evt);
    if (db.auditLogs.length > 250) {
        db.auditLogs = db.auditLogs.slice(-250);
    }
    return evt;
}

export function buildCoachDashboardProps(db: MvpDatabaseSchema) {
    const coach = db.personas.coach;
    const coachSessions = db.coachingSessions.filter((s) => s.coachId === coach.id);
    const coachSlots = db.availabilitySlots.filter((s) => s.coachId === coach.id);
    const mappedSessions = coachSessions.map((s) => ({
        id: s.id,
        student: s.studentName,
        student_id: s.studentId,
        title: s.title,
        scheduled_at: s.scheduledAt,
        duration_minutes: s.durationMinutes,
        mode: s.mode,
        status: s.status,
        meeting_link: s.meetingLink,
        is_demo_url: s.isDemoUrl,
        public_summary: s.publicSummary,
        confidential_report: s.confidentialReport,
        report: s.confidentialReport,
        order_status: null,
        is_demo_data: s.isDemoData,
    }));

    const operationalQueue = buildCoachOperationalQueue({
        submissions: db.submissions,
        sessions: mappedSessions,
    });

    const overdueFollowUps = [
        ...db.submissions
            .filter((s) => s.status !== 'graded')
            .map((s) => ({
                id: `sub-${s.id}`,
                kind: 'pending_feedback' as const,
                studentId: s.studentId,
                studentLabel: sanitizeDemoPersonaLabel(s.studentName),
                stageNumber: s.stageNumber,
                title: `در انتظار بازخورد: ${s.title}`,
                reason: `خروجی در ${s.stageNumber} هنوز بررسی نشده است (نمونهٔ نمایشی)`,
                actionLabel: 'ثبت بازخورد و قدم بعدی',
                targetSection: 'feedback-queue',
            })),
        ...db.goals
            .filter((g) => g.status !== 'achieved' && g.tasks.some((t) => !t.done))
            .map((g) => ({
                id: `goal-${g.id}`,
                kind: 'stalled_step' as const,
                studentId: g.studentId,
                studentLabel: sanitizeDemoPersonaLabel(g.studentName),
                stageNumber: null as number | null,
                title: `پیگیری قدم ناتمام: ${g.title}`,
                reason: `${g.tasks.filter((t) => !t.done).length} اقدامک باز مانده نیازمند یادآوری در جلسه (نمونهٔ نمایشی)`,
                actionLabel: 'مشاهده در هدف‌ها و قدم بعدی',
                targetSection: 'goals',
            })),
    ];

    const allSubmissionsEnriched = [...db.submissions]
        .sort((a, b) => {
            const aGraded = normalizeDeliverableStatus(a.status) === 'graded' ? 1 : 0;
            const bGraded = normalizeDeliverableStatus(b.status) === 'graded' ? 1 : 0;
            if (aGraded !== bGraded) return aGraded - bGraded;
            return b.id - a.id;
        })
        .map((sub) => {
            const statusKey = normalizeDeliverableStatus(sub.status);
            const meta = DELIVERABLE_STATUS_META[statusKey];
            return {
                id: sub.id,
                studentId: sub.studentId,
                studentName: sanitizeDemoPersonaLabel(sub.studentName),
                stageNumber: sub.stageNumber,
                title: sub.title,
                content: sub.content,
                submittedAt: sub.submittedAt,
                status: statusKey,
                statusLabel: meta.label,
                feedback: sub.feedback || null,
                nextStep: sub.nextStep || null,
                attachmentName: sub.attachmentMeta?.fileName ?? null,
                attachmentSizeKb: sub.attachmentMeta?.fileSizeKb ?? null,
                attachmentUrl: sub.attachmentMeta?.storedFileName
                    ? `/api/submissions/${sub.id}/attachment`
                    : null,
                externalUrl: normalizeSafeExternalUrl(sub.externalUrl),
                isDemoData: Boolean(sub.isDemoData),
            };
        });

    return {
        profile: {
            name: sanitizeDemoPersonaLabel(coach.name),
            avatar: null,
            bio: coach.specialty,
            coach: {
                specialty: coach.specialty,
                is_available: true,
            },
        },
        stats: {
            students: db.students.length,
            upcoming_sessions: coachSessions.filter(
                (s) => s.status === 'confirmed' || s.status === 'pending'
            ).length,
            completed_sessions: coachSessions.filter((s) => s.status === 'completed').length,
            active_goals: db.goals.filter((g) => g.status !== 'achieved').length,
            pending_feedbacks: operationalQueue.feedbackQueue.length,
            overdue_followups: overdueFollowUps.length,
            total_deliverables: allSubmissionsEnriched.length,
        },
        submissions: allSubmissionsEnriched,
        pending_feedback_items: allSubmissionsEnriched.filter((s) => s.status !== 'graded'),
        overdue_followups: overdueFollowUps,
        upcoming_sessions_queue: operationalQueue.upcomingSessions.map((s) => ({
            ...s,
            student: sanitizeDemoPersonaLabel(s.student),
        })),
        sessions: mappedSessions.map((s) => ({
            ...s,
            student: sanitizeDemoPersonaLabel(s.student),
        })),
        goals: db.goals.map((g) => ({
            id: g.id,
            title: g.title,
            student: sanitizeDemoPersonaLabel(g.studentName),
            student_id: g.studentId,
            status: g.status,
            due_date: g.dueDate,
            total_tasks: g.tasks.length,
            completed_tasks: g.tasks.filter((t) => t.done).length,
            tasks: g.tasks,
        })),
        students: db.students.map((st) => {
            const snap = getStudentSnapshot(db, st.id);
            const prog = computeProgramProgress(db.stages, snap);
            const att = computeAttendanceSummary(
                db.attendanceRecords.filter((r) => r.studentId === st.id)
            );
            const stSubs = db.submissions.filter((sub) => sub.studentId === st.id);
            const latestSub = stSubs[stSubs.length - 1];
            const stGoals = db.goals.filter((g) => g.studentId === st.id);
            const nextOpenTask = stGoals
                .flatMap((g) => g.tasks)
                .find((t) => !t.done)?.title;
            const currentStage =
                prog.stages.find((s) => s.stageNumber === prog.currentStageNumber) ||
                prog.stages[0];
            return {
                id: st.id,
                name: sanitizeDemoPersonaLabel(st.name),
                grade: st.grade,
                age: st.age,
                progress_percent: prog.overallPercent,
                attendance_rate: att.attendanceRate,
                current_stage_number: prog.currentStageNumber,
                current_stage_title: currentStage?.title || 'شروع مسیر',
                latest_output_title: latestSub?.title || currentStage?.deliverable || 'در حال آماده‌سازی',
                latest_output_status: latestSub
                    ? DELIVERABLE_STATUS_META[normalizeDeliverableStatus(latestSub.status)].label
                    : 'در انتظار ارسال',
                pending_outputs_count: stSubs.filter(
                    (s) => normalizeDeliverableStatus(s.status) !== 'graded'
                ).length,
                next_step:
                    latestSub?.nextStep ||
                    nextOpenTask ||
                    `پیشروی در در ${prog.currentStageNumber}: ${currentStage?.deliverable || ''}`,
            };
        }),
        availability: coachSlots.map((slot) => ({
            id: slot.id,
            date: slot.date,
            start_time: slot.startTime,
            end_time: slot.endTime,
            is_booked: slot.isBooked,
        })),
    };
}

export function buildAdminOperationalProps(
    db: MvpDatabaseSchema,
    options: { demoSampleOnly?: boolean } = {}
) {
    const visibleLeads = options.demoSampleOnly ? DEMO_SAMPLE_LEADS : db.leads || [];
    const queues = buildAdminOperationalQueues({
        leads: visibleLeads,
        registeredAccounts: db.registeredAccounts || [],
    });

    const deliverablesSummary = summarizeDeliverablesForAdmin(db.submissions || []);
    const recentDeliverables = [...(db.submissions || [])]
        .sort((a, b) => b.id - a.id)
        .slice(0, 8)
        .map((sub) => {
            const statusKey = normalizeDeliverableStatus(sub.status);
            return {
                id: sub.id,
                studentName: sanitizeDemoPersonaLabel(sub.studentName),
                stageNumber: sub.stageNumber,
                title: sub.title,
                submittedAt: sub.submittedAt,
                statusKey,
                statusLabel: DELIVERABLE_STATUS_META[statusKey].label,
                hasFeedback: Boolean(sub.feedback),
                feedback: sub.feedback || null,
                nextStep: sub.nextStep || null,
                attachmentName: sub.attachmentMeta?.fileName ?? null,
                attachmentUrl: sub.attachmentMeta?.storedFileName
                    ? `/api/submissions/${sub.id}/attachment`
                    : null,
                externalUrl: normalizeSafeExternalUrl(sub.externalUrl),
                isDemoData: Boolean(sub.isDemoData),
            };
        });

    const projection = buildPublicExecutiveProjection(db.executiveSpecs);

    return {
        operational_queues: queues,
        recent_audit_count: (db.auditLogs || []).length,
        deliverables_summary: deliverablesSummary,
        recent_deliverables: recentDeliverables,
        demo_door_state: {
            completed_stages: CANONICAL_DEMO_DOOR_STATE.completedStagesCount,
            current_stage_number: CANONICAL_DEMO_DOOR_STATE.currentStageNumber,
            current_door_title: CANONICAL_DEMO_DOOR_STATE.currentDoor.title,
            total_stages: CANONICAL_DEMO_DOOR_STATE.totalStages,
            overall_percent: CANONICAL_DEMO_DOOR_STATE.overallPercent,
            progress_label: CANONICAL_DEMO_DOOR_STATE.progressSummaryLabel,
        },
        course_overview: {
            title: MANSION_SINGLE_COURSE_SPEC.title,
            stages_count: db.stages.length,
            phases_count: CURRICULUM_PHASES.length,
            finalized_fields_count: projection.finalizedCourseLabels.length,
            tuition_label:
                projection.courseCards.find((c) => c.key === 'tuition')?.value ||
                'به‌زودی اعلام می‌شود',
            capacity_label:
                projection.courseCards.find((c) => c.key === 'capacity')?.value ||
                'به‌زودی اعلام می‌شود',
        },
        sessions_overview: {
            total_sessions: (db.coachingSessions || []).length,
            upcoming_sessions: (db.coachingSessions || []).filter(
                (s) => s.status === 'confirmed' || s.status === 'pending'
            ).length,
            available_slots: (db.availabilitySlots || []).filter((s) => !s.isBooked).length,
        },
        users_overview: {
            students_count: (db.students || []).length,
            parent_links_count: (db.parentChildLinks || []).length,
            leads_count: visibleLeads.length,
            roles_count: 4,
        },
    };
}

export function buildRoleCalendarProps(db: MvpDatabaseSchema) {
    const role = db.activeDemoRole || 'student';
    return {
        calendar_role: role,
        calendar_items: [],
    };
}

export function buildParentDashboardProps(
    db: MvpDatabaseSchema,
    requestedStudentId?: number
) {
    const parent = db.personas.parent;
    const links = db.parentChildLinks.filter((l) => l.parentId === parent.id);
    const linkedStudentIds = links.map((l) => l.studentId);
    const linkedStudents = db.students.filter((st) => linkedStudentIds.includes(st.id));

    const childrenSummaries = linkedStudents.map((st) => {
        const snap = getStudentSnapshot(db, st.id);
        const prog = computeProgramProgress(db.stages, snap);
        const att = computeAttendanceSummary(
            db.attendanceRecords.filter((r) => r.studentId === st.id)
        );
        const subs = db.submissions.filter((s) => s.studentId === st.id);
        const sessions = db.coachingSessions.filter((s) => s.studentId === st.id);
        const stGoals = db.goals.filter((g) => g.studentId === st.id);

        return {
            id: st.id,
            name: st.name,
            avatar: null,
            grade: st.grade,
            school: st.school,
            age: st.age,
            url: `/panel/parent/children/${st.id}`,
            stats: {
                courses: 1,
                average_progress: prog.overallPercent,
                pending_assignments: subs.filter((s) => s.status === 'pending').length,
                certificates: 0,
                upcoming_sessions: sessions.filter(
                    (s) => s.status === 'confirmed' || s.status === 'pending'
                ).length,
                active_goals: stGoals.filter((g) => g.status !== 'achieved').length,
                attendance_rate: att.attendanceRate,
            },
        };
    });

    const selectedStudent =
        linkedStudents.find((st) => st.id === (requestedStudentId || db.selectedChildId)) ||
        linkedStudents[0] ||
        null;

    let selectedChildReport: ReturnType<typeof projectChildReportForParent> | null = null;
    if (selectedStudent) {
        const snap = getStudentSnapshot(db, selectedStudent.id);
        const prog = computeProgramProgress(db.stages, snap);
        const attRecords = db.attendanceRecords.filter((r) => r.studentId === selectedStudent.id);
        const subs = db.submissions.filter((s) => s.studentId === selectedStudent.id);
        const quizzes = db.quizAttempts.filter(
            (q) => q.studentId === selectedStudent.id && !q.inProgress
        );
        const sessions = db.coachingSessions.filter((s) => s.studentId === selectedStudent.id);
        const stGoals = db.goals.filter((g) => g.studentId === selectedStudent.id);

        selectedChildReport = projectChildReportForParent({
            student: {
                ...selectedStudent,
                name: sanitizeDemoPersonaLabel(selectedStudent.name),
                school: sanitizeDemoPersonaLabel(selectedStudent.school),
            },
            stages: prog.stages,
            overallPercent: prog.overallPercent,
            attendanceRecords: attRecords.map((r) => ({
                ...r,
                markedBy: sanitizeDemoPersonaLabel(r.markedBy),
            })),
            assignments: subs.map((s) => ({
                id: s.id,
                title: s.title,
                course: s.courseTitle,
                status: s.status,
                score: s.score,
                max_score: s.maxScore,
                feedback: s.feedback,
                submitted_at: s.submittedAt,
            })),
            quizzes: quizzes.map((q) => ({
                id: q.id,
                title: q.title,
                course: `برنامه رشد نوجوان (${PROGRAM_AGE_RANGE})`,
                score: q.score,
                passed: q.passed,
                submitted_at: q.submittedAt,
            })),
            coachingSessions: sessions.map((cs) => ({
                ...cs,
                title: sanitizeDemoPersonaLabel(cs.title),
                studentName: sanitizeDemoPersonaLabel(cs.studentName),
                coachName: sanitizeDemoPersonaLabel(cs.coachName),
            })),
            goals: stGoals.map((g) => ({
                id: g.id,
                title: g.title,
                status: g.status,
                due_date: g.dueDate,
                total_tasks: g.tasks.length,
                completed_tasks: g.tasks.filter((t) => t.done).length,
            })),
        });
    }

    const avgProgress =
        childrenSummaries.length > 0
            ? Math.round(
                  childrenSummaries.reduce((acc, c) => acc + c.stats.average_progress, 0) /
                      childrenSummaries.length
              )
            : 0;

    let childExtras: Record<string, any> = {
        child_assignments: [],
        child_sessions: [],
        child_unified_schedule: [],
        child_roadmap_stages: [],
        child_program_progress: null,
        child_attendance_rate: 0,
    };
    if (selectedStudent) {
        const snap = getStudentSnapshot(db, selectedStudent.id);
        const prog = computeProgramProgress(db.stages, snap);
        const attSummary = computeAttendanceSummary(
            db.attendanceRecords.filter((r) => r.studentId === selectedStudent.id)
        );
        const childSubs = db.submissions.filter((s) => s.studentId === selectedStudent.id);
        const childCoachSessions = db.coachingSessions.filter(
            (s) => s.studentId === selectedStudent.id
        );
        const childSchedule = buildUnifiedSchedule({
            stages: db.stages,
            events: db.events,
            coachingSessions: childCoachSessions,
        });
        childExtras = {
            child_assignments: childSubs.map((sub) => {
                const statusKey = normalizeDeliverableStatus(sub.status);
                return {
                    id: sub.id,
                    title: sub.title,
                    course: sub.courseTitle,
                    lesson_id: sub.stageNumber,
                    stage_number: sub.stageNumber,
                    status: statusKey,
                    status_label: DELIVERABLE_STATUS_META[statusKey].label,
                    feedback: sub.feedback,
                    next_step: sub.nextStep || null,
                    attachment_name: sub.attachmentMeta?.fileName ?? null,
                    attachment_url: sub.attachmentMeta?.storedFileName
                        ? `/api/submissions/${sub.id}/attachment`
                        : null,
                    external_url: normalizeSafeExternalUrl(sub.externalUrl),
                    submitted_at: sub.submittedAt,
                    url: `/panel/parent/children/${selectedStudent.id}`,
                };
            }),
            child_deliverables_summary: projectDeliverablesForParent(childSubs),
            // Strictly public fields ONLY (never confidentialReport)
            child_sessions: childCoachSessions.map((cs) => ({
                id: cs.id,
                title: sanitizeDemoPersonaLabel(cs.title),
                scheduled_at: cs.scheduledAt,
                status: cs.status,
                coach: sanitizeDemoPersonaLabel(cs.coachName),
                platform_label: cs.mode === 'in_person' ? 'حضوری در مرکز' : 'آنلاین',
                public_summary: cs.publicSummary,
            })),
            child_unified_schedule: childSchedule,
            child_roadmap_stages: prog.stages,
            child_program_progress: {
                overall_percent: prog.overallPercent,
                completed_stages: prog.completedStagesCount,
                total_stages: prog.stages.length,
                current_stage_number: prog.currentStageNumber,
            },
            child_attendance_rate: attSummary.attendanceRate,
        };
    }

    const selectedCurrentDoorNum = Number(
        (childExtras.child_program_progress as any)?.current_stage_number ||
            CANONICAL_DEMO_DOOR_STATE.currentStageNumber
    );

    return {
        profile: {
            name: sanitizeDemoPersonaLabel(parent.name),
            relation: 'والد همراه',
        },
        selected_child_id: selectedStudent?.id ?? null,
        children: childrenSummaries.map((c) => ({
            ...c,
            name: sanitizeDemoPersonaLabel(c.name),
            school: sanitizeDemoPersonaLabel(c.school),
        })),
        child: selectedChildReport,
        ...childExtras,
        current_door_meta: getCorridorDoorMeta(selectedCurrentDoorNum),
        portfolio_stage_ids: sanitizePortfolioStageIds(db.portfolioStageIds || []),
        starting_point: db.startingPoint || null,
        completed_reminder_ids: db.appState.completedReminderIds || [],
        in_app_reminder_prefs:
            db.appState.inAppReminderPrefs || DEFAULT_IN_APP_REMINDER_PREFERENCES,
        stats: {
            children_count: childrenSummaries.length,
            courses_count: childrenSummaries.length,
            average_progress: avgProgress,
            pending_assignments: childrenSummaries.reduce(
                (acc, c) => acc + c.stats.pending_assignments,
                0
            ),
            certificates: 0,
            upcoming_sessions: childrenSummaries.reduce(
                (acc, c) => acc + c.stats.upcoming_sessions,
                0
            ),
        },
    };
}

export function buildProtectedCrmProps(
    db: MvpDatabaseSchema,
    authorized: boolean,
    options: { demoSampleOnly?: boolean } = {}
) {
    if (!authorized) {
        return {
            authorized: false,
            contacts: [],
            stats: {
                total: 0,
                leads: 0,
                students: 0,
                consultation_booked: 0,
            },
        };
    }

    const visibleLeads = options.demoSampleOnly ? DEMO_SAMPLE_LEADS : db.leads || [];
    const rawContacts = buildUnifiedCrmProfiles({
        leads: visibleLeads,
        students: db.students || [],
        coachingSessions: db.coachingSessions || [],
        events: db.events || [],
        registeredEventSlugs: db.registeredEventSlugs || [],
        parentChildLinks: db.parentChildLinks || [],
        attendanceRecords: db.attendanceRecords || [],
        submissions: db.submissions || [],
        quizAttempts: db.quizAttempts || [],
    });

    const contacts = rawContacts.map((c) => ({
        ...c,
        fullName: sanitizeDemoPersonaLabel(c.fullName),
        assignedOwner: sanitizeDemoPersonaLabel(c.assignedOwner),
        latestFollowUp: sanitizeDemoPersonaLabel(c.latestFollowUp),
    }));

    return {
        authorized: true,
        contacts,
        stats: {
            total: contacts.length,
            leads: contacts.filter((c) => c.sourceType === 'lead').length,
            students: contacts.filter((c) => c.sourceType === 'student').length,
            consultation_booked: contacts.filter(
                (c) => c.enrollmentStatusKey === 'consultation_booked'
            ).length,
        },
    };
}

export function markAttendanceInDb(
    db: MvpDatabaseSchema,
    payload: {
        studentId: number;
        stageNumber?: number;
        sessionTitle: string;
        dateLabel: string;
        status: AttendanceStatus;
        note?: string;
        markedBy: string;
    }
): AttendanceRecord {
    const existing = db.attendanceRecords.find(
        (r) =>
            r.studentId === payload.studentId &&
            (payload.stageNumber
                ? r.stageNumber === payload.stageNumber
                : r.sessionTitle === payload.sessionTitle)
    );
    const now = new Date().toISOString().slice(0, 10);
    if (existing) {
        existing.status = payload.status;
        existing.note = payload.note ?? existing.note ?? null;
        existing.markedBy = payload.markedBy;
        existing.updatedAt = now;
        existing.dateLabel = payload.dateLabel || existing.dateLabel;
        saveMvpDb(db);
        return existing;
    }

    const nextId =
        db.attendanceRecords.reduce((max, r) => Math.max(max, r.id), 0) + 1;
    const record: AttendanceRecord = {
        id: nextId,
        studentId: payload.studentId,
        stageNumber: payload.stageNumber ?? null,
        sessionTitle: payload.sessionTitle,
        dateLabel: payload.dateLabel,
        status: payload.status,
        note: payload.note ?? null,
        markedBy: payload.markedBy,
        updatedAt: now,
        isDemoData: false,
    };
    db.attendanceRecords.push(record);
    saveMvpDb(db);
    return record;
}

export function buildAdminUsersProps(db: MvpDatabaseSchema) {
    const byPhone = new Map<string, any>();

    Object.values(db.personas).forEach((p, idx) => {
        const key = `persona-${p.primaryRole}-${p.id}`;
        byPhone.set(key, {
            id: p.id || idx + 1,
            name: sanitizeDemoPersonaLabel(p.name),
            email: `demo-${p.primaryRole}@example.invalid`,
            phone: maskIranPhone(p.phone),
            is_active: true,
            created_at: 'نمونهٔ نمایشی',
            roles: Array.isArray(p.roles) ? p.roles : [p.primaryRole],
            enrollments_count: p.primaryRole === 'student' ? 1 : 0,
            orders_count: 0,
        });
    });

    db.students.forEach((st) => {
        const key = `student-${st.id}`;
        if (!byPhone.has(key)) {
            byPhone.set(key, {
                id: 20 + st.id,
                name: sanitizeDemoPersonaLabel(st.name),
                email: `teen-demo-${st.id}@example.invalid`,
                phone: maskIranPhone(st.phone),
                is_active: true,
                created_at: 'نمونهٔ نمایشی',
                roles: ['student'],
                enrollments_count: 1,
                orders_count: 0,
            });
        }
    });

    db.registeredAccounts.forEach((acc, i) => {
        const masked = maskIranPhone(acc.phone);
        const alreadyExists = Array.from(byPhone.values()).some((u) => u.phone === masked);
        if (!alreadyExists) {
            byPhone.set(`acc-${i}`, {
                id: 100 + i,
                name: sanitizeDemoPersonaLabel(acc.name),
                email: `account-demo-${i + 1}@example.invalid`,
                phone: masked,
                is_active: true,
                created_at: acc.createdAt?.slice(0, 10) || 'نمونهٔ نمایشی',
                roles: [acc.role || 'student'],
                enrollments_count: 0,
                orders_count: 0,
            });
        }
    });

    const userRows = Array.from(byPhone.values());
    return {
        users: {
            data: userRows,
            links: [],
            total: userRows.length,
        },
        roleOptions: [
            { value: 'super-admin', label: 'مدیر ارشد' },
            { value: 'admin', label: 'مدیر اجرایی' },
            { value: 'instructor', label: 'مدرس' },
            { value: 'coach', label: 'کوچ' },
            { value: 'student', label: 'دانش‌آموز' },
            { value: 'parent', label: 'والد' },
        ],
        summary: {
            total: userRows.length,
            active: userRows.filter((u) => u.is_active).length,
            staff: userRows.filter((u) =>
                u.roles.some((r: string) => ['super-admin', 'admin', 'instructor', 'coach'].includes(r))
            ).length,
        },
        roles: ['super-admin', 'admin', 'instructor', 'coach', 'student', 'parent'],
        filters: { search: '', role: '', status: '' },
    };
}

function todayFaDateLabel(): string {
    try {
        return new Intl.DateTimeFormat('fa-IR', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        }).format(new Date());
    } catch {
        return new Date().toISOString().slice(0, 10);
    }
}

export function createLandingLeadInDb(
    db: MvpDatabaseSchema,
    input: LandingLeadInput
): { ok: true; lead: any } | { ok: false; errors: Record<string, string>; message: string } {
    const validation = validateLandingLeadInput(input);
    if (!validation.valid) {
        const firstError =
            Object.values(validation.errors)[0] || 'لطفاً فیلدهای ضروری را به‌درستی تکمیل کنید.';
        return {
            ok: false,
            errors: validation.errors as Record<string, string>,
            message: firstError,
        };
    }

    const { parentName, phone, teenAgeRange, mainConcern } = validation.normalized;
    const nextId = db.leads.reduce((m, l) => Math.max(m, Number(l.id || 0)), 0) + 1;
    const nowIso = new Date().toISOString();
    const createdAtLabel = todayFaDateLabel();
    const concernText = mainConcern || 'شناخت استعداد و مسیر رشد';

    const leadRecord = {
        id: nextId,
        name: parentName,
        phone,
        email: null,
        need: concernText,
        child_age: teenAgeRange,
        teen_age_range: teenAgeRange,
        main_concern: mainConcern || 'مشخص‌نشده',
        service_type: 'نقشه اولیه مسیر ۱۲ مرحله‌ای',
        source: 'landing_discovery',
        lead_source: 'landing_discovery',
        funnel: 'ارزیابی اولیه',
        status: 'new' as CrmLeadStatus,
        next_action: 'شروع ارزیابی ۳ دقیقه‌ای یا هماهنگی گفت‌وگوی اولیه',
        created_at: createdAtLabel,
        createdAtIso: nowIso,
        lead_score: mainConcern ? 82 : 74,
        lead_score_breakdown: {
            source: 25,
            onboarding: mainConcern ? 22 : 14,
            pricing: 15,
            age: 20,
        },
        user: null,
        consultation_booking: null,
        activities: [
            {
                id: 1,
                type: 'survey',
                description: `فرم نقشه اولیه والدین ثبت شد (بازه سنی: ${teenAgeRange}${mainConcern ? ` · دغدغه: ${mainConcern}` : ''}).`,
                created_at: createdAtLabel,
            },
        ],
        isDemoData: false,
    };

    db.leads.unshift(leadRecord);
    db.auditLogs.push({
        id: db.auditLogs.reduce((m, a) => Math.max(m, a.id), 0) + 1,
        action: `ثبت سرنخ جدید از صفحه لندینگ (${parentName} · بازه ${teenAgeRange})`,
        actor: 'فرم والدین /',
        route: '/api/leads/landing',
        created_at: nowIso,
    });
    saveMvpDb(db);

    return { ok: true, lead: leadRecord };
}

export function bookLeadConsultationInDb(
    db: MvpDatabaseSchema,
    leadId: number,
    payload: { preferredSlot?: string; note?: string }
): { ok: true; lead: any } | { ok: false; message: string } {
    const lead = db.leads.find((l) => Number(l.id) === Number(leadId));
    if (!lead) {
        return { ok: false, message: 'پرونده سرنخ موردنظر یافت نشد.' };
    }

    const nowIso = new Date().toISOString();
    const dateLabel = todayFaDateLabel();
    const preferredSlot =
        String(payload.preferredSlot || '').trim() || 'شنبه · ساعت ۱۶:۰۰ تا ۱۸:۰۰';
    const note = String(payload.note || '').trim();

    lead.status = 'consultation_booked';
    lead.funnel = lead.funnel || 'ارزیابی اولیه';
    lead.next_action = `گفت‌وگوی اولیه (${preferredSlot}) — نیازمند اتصال سرویس پیامک/تقویم`;
    lead.consultation_booking = {
        requestedAt: nowIso,
        requestedAtLabel: dateLabel,
        preferredSlot,
        note: note || null,
        serviceStatus: 'نیازمند اتصال سرویس',
    };

    const nextActId =
        (Array.isArray(lead.activities)
            ? lead.activities.reduce((m: number, a: any) => Math.max(m, Number(a.id || 0)), 0)
            : 0) + 1;
    lead.activities = [
        ...(Array.isArray(lead.activities) ? lead.activities : []),
        {
            id: nextActId,
            type: 'follow_up',
            description: `درخواست رزرو گفت‌وگوی اولیه ثبت شد (${preferredSlot}) — ارسال پیامک و همگام‌سازی تقویم: نیازمند اتصال سرویس.`,
            created_at: dateLabel,
        },
    ];

    db.auditLogs.push({
        id: db.auditLogs.reduce((m, a) => Math.max(m, a.id), 0) + 1,
        action: `رزرو گفت‌وگوی اولیه برای سرنخ #${lead.id} (${lead.name})`,
        actor: 'والد',
        route: `/api/leads/${lead.id}/consultation`,
        created_at: nowIso,
    });
    saveMvpDb(db);

    return { ok: true, lead };
}

export function updateLeadStatusInDb(
    db: MvpDatabaseSchema,
    leadId: number,
    rawStatus: string,
    nextActionInput?: string,
    extras?: { assignedOwner?: string; nextFollowUpDate?: string }
): { ok: true; lead: any } | { ok: false; message: string } {
    const lead = db.leads.find((l) => Number(l.id) === Number(leadId));
    if (!lead) {
        return { ok: false, message: 'سرنخ موردنظر پیدا نشد.' };
    }

    const validStatuses: CrmLeadStatus[] = [
        'new',
        'contact_needed',
        'consultation_booked',
        'registered',
        'archived',
    ];
    if (!validStatuses.includes(rawStatus as CrmLeadStatus)) {
        return { ok: false, message: 'وضعیت انتخاب‌شده معتبر نیست.' };
    }

    const nextStatus = rawStatus as CrmLeadStatus;
    const prevLabel = LEAD_STATUS_MAP[normalizeLeadStatus(lead.status)]?.label || lead.status;
    const nextLabel = LEAD_STATUS_MAP[nextStatus]?.label || nextStatus;

    lead.status = nextStatus;
    if (extras?.assignedOwner !== undefined) {
        lead.assigned_owner = String(extras.assignedOwner).trim();
    }
    if (extras?.nextFollowUpDate !== undefined) {
        lead.next_follow_up_date = String(extras.nextFollowUpDate).trim();
    }
    if (nextActionInput !== undefined) {
        lead.next_action = String(nextActionInput).trim();
    } else if (nextStatus === 'contact_needed') {
        lead.next_action = 'تماس تلفنی مشاور با والد برای هماهنگی ارزیابی';
    } else if (nextStatus === 'consultation_booked') {
        lead.next_action = lead.consultation_booking?.preferredSlot
            ? `گفت‌وگوی اولیه (${lead.consultation_booking.preferredSlot})`
            : 'تایید زمان گفت‌وگوی اولیه با والد';
    } else if (nextStatus === 'registered') {
        lead.next_action = 'تکمیل ثبت‌نام و فعال‌سازی برنامه ۱۲ مرحله‌ای';
    } else if (nextStatus === 'archived') {
        lead.next_action = 'بایگانی‌شده';
    } else {
        lead.next_action = 'بررسی اولیه سرنخ';
    }

    const nowIso = new Date().toISOString();
    const dateLabel = todayFaDateLabel();
    const nextActId =
        (Array.isArray(lead.activities)
            ? lead.activities.reduce((m: number, a: any) => Math.max(m, Number(a.id || 0)), 0)
            : 0) + 1;
    lead.activities = [
        ...(Array.isArray(lead.activities) ? lead.activities : []),
        {
            id: nextActId,
            type: 'status_change',
            description: `تغییر وضعیت از «${prevLabel}» به «${nextLabel}»`,
            created_at: dateLabel,
        },
    ];

    recordAuditEvent(db, {
        eventType: 'crm_followup_updated',
        action: `به‌روزرسانی پرونده CRM #${lead.id} به «${nextLabel}»`,
        actor: db.personas[db.activeDemoRole]?.name || 'مدیر سیستم',
        actorRole: db.activeDemoRole,
        route: `/api/crm/contacts/${lead.id}/follow-up`,
        targetId: lead.id,
        metadata: { status: nextStatus },
    });
    saveMvpDb(db);

    return { ok: true, lead };
}

export function buildAdminLeadsProps(
    db: MvpDatabaseSchema,
    filters: { search?: string; status?: string; sort?: string } = {},
    options: { demoSampleOnly?: boolean } = {}
) {
    const sourceLeads = options.demoSampleOnly ? DEMO_SAMPLE_LEADS : db.leads || [];
    const allLeads = sourceLeads.map((lead, idx) => {
        const normalizedStatus = normalizeLeadStatus(lead.status);
        const source = lead.lead_source || lead.source || 'website';
        const phoneRaw = String(lead.phone || '');
        const rawName = String(lead.name || lead.fullName || 'متقاضی نمونه (نمایشی)');
        return {
            id: lead.id || idx + 1,
            name: sanitizeDemoPersonaLabel(rawName),
            phone: maskIranPhone(phoneRaw),
            masked_phone: maskIranPhone(phoneRaw),
            email: null,
            requester_role: lead.requester_role || (source === 'landing_discovery' ? 'parent' : 'parent'),
            topic: lead.topic || lead.main_concern || lead.need || '—',
            message: lead.message || '',
            need: lead.need || lead.topic || lead.main_concern || lead.goalId || '—',
            child_age: lead.teen_age_range || lead.child_age || lead.ageGroup || '—',
            teen_age_range: lead.teen_age_range || lead.child_age || lead.ageGroup || '—',
            main_concern: lead.main_concern || lead.topic || lead.need || 'مشخص‌نشده',
            grade: lead.grade || null,
            service_type: lead.service_type || 'جلسهٔ ارزیابی و طراحی مسیر',
            source,
            lead_source: source,
            funnel: lead.funnel || 'ارزیابی اولیه',
            status: normalizedStatus,
            next_action:
                lead.next_action ||
                (normalizedStatus === 'consultation_booked'
                    ? 'هماهنگی زمان جلسهٔ ارزیابی'
                    : normalizedStatus === 'new'
                      ? 'بررسی و تماس اولیه با متقاضی'
                      : 'پیگیری وضعیت'),
            consultation_booking: lead.consultation_booking || null,
            created_at: lead.created_at || 'امروز',
            createdAtIso: lead.createdAtIso || '',
            lead_score: typeof lead.lead_score === 'number' ? lead.lead_score : 75,
            lead_score_breakdown: lead.lead_score_breakdown || {
                source: 25,
                onboarding: 20,
                pricing: 15,
                age: 15,
            },
            user: lead.user
                ? {
                      ...lead.user,
                      name: sanitizeDemoPersonaLabel(lead.user.name),
                      phone: maskIranPhone(lead.user.phone),
                  }
                : null,
            activities: Array.isArray(lead.activities) ? lead.activities : [],
            isDemoData: Boolean(lead.isDemoData),
        };
    });

    const searchQuery = String(filters.search || '').trim().toLowerCase();
    const statusFilter = String(filters.status || '').trim();
    const sortMode = String(filters.sort || 'recent');

    let filteredLeads = allLeads.filter((lead) => {
        if (statusFilter && lead.status !== statusFilter) {
            return false;
        }
        if (searchQuery) {
            const haystack = [
                lead.name,
                lead.masked_phone,
                lead.need,
                lead.main_concern,
                lead.teen_age_range,
                lead.lead_source,
                lead.funnel,
            ]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();
            return haystack.includes(searchQuery);
        }
        return true;
    });

    if (sortMode === 'score') {
        filteredLeads = [...filteredLeads].sort((a, b) => b.lead_score - a.lead_score);
    } else {
        filteredLeads = [...filteredLeads].sort((a, b) => Number(b.id) - Number(a.id));
    }

    const totalCount = allLeads.length;
    const landingCount = allLeads.filter((l) => l.lead_source === 'landing_discovery').length;
    const consultationCount = allLeads.filter((l) => l.status === 'consultation_booked').length;
    const registeredCount = allLeads.filter((l) => l.status === 'registered').length;
    const pct = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

    return {
        leads: {
            data: filteredLeads,
            links: [],
            total: filteredLeads.length,
        },
        stats: {
            total: totalCount,
            new: allLeads.filter((l) => l.status === 'new').length,
            contact_needed: allLeads.filter((l) => l.status === 'contact_needed').length,
            consultation_booked: consultationCount,
            registered: registeredCount,
            archived: allLeads.filter((l) => l.status === 'archived').length,
            landing_discovery: landingCount,
        },
        conversionFunnel: [
            {
                key: 'leads',
                label: 'کل سرنخ‌های ذخیره‌شده',
                hint: 'داده‌های واقعی ثبت‌شده در سیستم',
                count: totalCount,
                percent_of_first: totalCount > 0 ? 100 : 0,
                conversion_from_previous: null,
            },
            {
                key: 'landing',
                label: 'لیدهای فرم لندینگ والدین',
                hint: 'منبع: landing_discovery',
                count: landingCount,
                percent_of_first: pct(landingCount, totalCount),
                conversion_from_previous: pct(landingCount, totalCount),
            },
            {
                key: 'consultation',
                label: 'مشاوره رزروشده',
                hint: 'درخواست گفت‌وگوی اولیه',
                count: consultationCount,
                percent_of_first: pct(consultationCount, totalCount),
                conversion_from_previous: pct(consultationCount, totalCount),
            },
            {
                key: 'purchases',
                label: 'ثبت‌نام‌شده',
                hint: 'تبدیل‌شده به دانش‌پذیر',
                count: registeredCount,
                percent_of_first: pct(registeredCount, totalCount),
                conversion_from_previous: pct(registeredCount, consultationCount || totalCount),
            },
        ],
        funnelRange: 30,
        canUpdate: true,
        canDelete: true,
        filters: {
            search: filters.search || '',
            status: filters.status || '',
            sort: sortMode,
        },
    };
}

export function buildCartProps(db: MvpDatabaseSchema) {
    const items = Array.isArray(db.cartItems) ? db.cartItems : [];
    const subtotal = items.reduce((acc, item) => acc + Number(item.total || 0), 0);
    const discount = db.cartCoupon ? Math.min(subtotal, Number(db.cartCoupon.discount || 0)) : 0;
    const total = Math.max(0, subtotal - discount);
    return {
        items,
        totals: { subtotal, discount, total, count: items.reduce((acc, i) => acc + Number(i.quantity || 1), 0) },
        coupon: db.cartCoupon || null,
    };
}

export function addProductToCartInDb(
    db: MvpDatabaseSchema,
    productId: number,
    quantity = 1,
    purchaseMode: 'online' | 'download' = 'online'
) {
    const found =
        mockProducts.find((p) => Number(p.id) === Number(productId)) || mockProducts[0];
    if (!found) {
        return { ok: false as const, message: 'محصول موردنظر یافت نشد.' };
    }
    if (!Array.isArray(db.cartItems)) {
        db.cartItems = [];
    }
    const qty = Math.max(1, Math.min(10, Number(quantity) || 1));
    const safePrice = 0; // Unpriced in preview ("به‌زودی اعلام می‌شود")
    const existing = db.cartItems.find((i) => Number(i.id) === Number(found.id));
    if (existing) {
        existing.quantity = Math.min(existing.stock, existing.quantity + qty);
        existing.total = existing.final_price * existing.quantity;
    } else {
        db.cartItems.push({
            id: found.id,
            title: found.title,
            slug: found.slug,
            type: found.deliveryType === 'in_app_podcast' ? 'podcast' : 'book',
            image: found.image || null,
            price: safePrice,
            discount_price: null,
            final_price: safePrice,
            purchase_mode: purchaseMode === 'download' ? 'download' : 'online',
            purchase_mode_label:
                found.deliveryType === 'in_app_podcast'
                    ? 'نسخه صوتی درون‌برنامه‌ای'
                    : 'نسخه مطالعه درون‌برنامه‌ای',
            quantity: qty,
            total: safePrice * qty,
            stock: 10,
        });
    }
    saveMvpDb(db);
    return { ok: true as const, product: found };
}

export function updateCartItemQtyInDb(
    db: MvpDatabaseSchema,
    productId: number,
    quantity: number
) {
    if (!Array.isArray(db.cartItems)) db.cartItems = [];
    const target = db.cartItems.find((i) => Number(i.id) === Number(productId));
    if (target) {
        target.quantity = Math.max(1, Math.min(target.stock || 10, Number(quantity) || 1));
        target.total = target.final_price * target.quantity;
        saveMvpDb(db);
    }
}

export function removeCartItemInDb(db: MvpDatabaseSchema, productId: number) {
    if (!Array.isArray(db.cartItems)) db.cartItems = [];
    db.cartItems = db.cartItems.filter((i) => Number(i.id) !== Number(productId));
    saveMvpDb(db);
}

export function createPreviewOrderFromCartInDb(db: MvpDatabaseSchema) {
    const cartProps = buildCartProps(db);
    if (!Array.isArray(db.orders)) db.orders = [];
    const persona = db.personas[db.activeDemoRole] || db.personas.student;
    const orderNum = `RSH-${1000 + db.orders.length + 1}`;
    const order = {
        order_number: orderNum,
        status: 'preview_pending',
        subtotal: cartProps.totals.subtotal,
        discount: cartProps.totals.discount,
        total: cartProps.totals.total,
        coupon: cartProps.coupon,
        billing: {
            name: persona?.name || 'کاربر مرکز رشد',
            email: persona?.email || 'user@roshd.ir',
            phone: persona?.phone || null,
        },
        items: cartProps.items.map((item) => ({
            id: item.id,
            title: item.title,
            unit_price: item.final_price,
            quantity: item.quantity,
            total: item.total,
            course_slug: null,
            product_slug: item.slug,
        })),
        createdAt: new Date().toISOString(),
    };
    db.orders.unshift(order);
    saveMvpDb(db);
    return order;
}

export function buildCheckoutOrderProps(db: MvpDatabaseSchema, orderNumber?: string) {
    if (!Array.isArray(db.orders)) db.orders = [];
    let order = orderNumber
        ? db.orders.find((o) => o.order_number === orderNumber) || null
        : db.orders[0] || null;
    if (!order) {
        order = createPreviewOrderFromCartInDb(db);
    }
    return {
        order,
        coupon: order.coupon || null,
        payment: { enabled: false, gateway: 'local' },
    };
}

export function buildAdminCrmDashboardProps(
    db: MvpDatabaseSchema,
    options: { demoSampleOnly?: boolean } = {}
) {
    const leads = options.demoSampleOnly
        ? DEMO_SAMPLE_LEADS
        : Array.isArray(db.leads)
          ? db.leads
          : [];
    const total = leads.length;
    const newCount = leads.filter((l) => normalizeLeadStatus(l.status) === 'new').length;
    const contactedCount = leads.filter((l) => normalizeLeadStatus(l.status) === 'contact_needed').length;
    const consultationCount = leads.filter((l) => normalizeLeadStatus(l.status) === 'consultation_booked').length;
    const registeredCount = leads.filter((l) => normalizeLeadStatus(l.status) === 'registered').length;
    const linkedCount = leads.filter((l) => Boolean(l.user?.id)).length;
    const pct = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

    const mapAttentionLead = (l: any) => ({
        id: Number(l.id || 1),
        name: String(l.name || 'مخاطب'),
        phone: maskIranPhone(String(l.phone || '')),
        need: l.main_concern || l.need || null,
        status: l.status === 'consultation_booked' ? 'consultation' : normalizeLeadStatus(l.status),
        last_activity_at: String(l.created_at || 'ثبت‌شده'),
        note: l.next_action || null,
    });

    const activities = leads.flatMap((l: any) =>
        (Array.isArray(l.activities) ? l.activities : []).map((a: any, idx: number) => ({
            id: Number(a.id || idx + 1) + Number(l.id || 0) * 100,
            type: String(a.type || 'note'),
            description: String(a.description || ''),
            created_at: String(a.created_at || 'ثبت‌شده'),
            lead: {
                id: Number(l.id || 1),
                name: String(l.name || 'مخاطب'),
                phone: maskIranPhone(String(l.phone || '')),
                status: l.status === 'consultation_booked' ? 'consultation' : normalizeLeadStatus(l.status),
            },
        }))
    ).slice(0, 12);

    return {
        stats: {
            total,
            new_this_week: newCount,
            customers: registeredCount,
            registered: registeredCount,
            linked: linkedCount,
            conversion_rate: pct(registeredCount, total),
            registration_rate: pct(registeredCount, total),
            to_customer_rate: pct(registeredCount, total),
        },
        funnel: [
            { key: 'new', count: total, percent_of_total: total > 0 ? 100 : 0, conversion_from_previous: null },
            { key: 'contacted', count: contactedCount, percent_of_total: pct(contactedCount, total), conversion_from_previous: pct(contactedCount, total) },
            { key: 'consultation', count: consultationCount, percent_of_total: pct(consultationCount, total), conversion_from_previous: pct(consultationCount, contactedCount || total) },
            { key: 'registered', count: registeredCount, percent_of_total: pct(registeredCount, total), conversion_from_previous: pct(registeredCount, consultationCount || total) },
        ],
        campaigns: [],
        attention: {
            stale: leads.filter((l) => normalizeLeadStatus(l.status) === 'new').map(mapAttentionLead),
            follow_up: leads.filter((l) => normalizeLeadStatus(l.status) === 'contact_needed').map(mapAttentionLead),
            consultation: leads.filter((l) => normalizeLeadStatus(l.status) === 'consultation_booked').map(mapAttentionLead),
        },
        trend: [],
        trend_totals: { new: newCount, customers: registeredCount },
        activities,
    };
}

// =========================================================================
// Shared Mansion Contract Builders & Synced Persistence (Site + Expo App)
// =========================================================================

export function createAssessmentLeadInDb(
    db: MvpDatabaseSchema,
    input: AssessmentLeadInput
): { ok: true; lead: any } | { ok: false; errors: Record<string, string>; message: string } {
    const validation = validateAssessmentLeadInput(input);
    if (!validation.valid) {
        const firstError =
            Object.values(validation.errors)[0] || 'لطفاً فیلدهای فرم جلسهٔ ارزیابی را تکمیل کنید.';
        return {
            ok: false,
            errors: validation.errors as Record<string, string>,
            message: firstError,
        };
    }

    const { name, phone, requesterRole, teenAgeRange, topic, message, consent } =
        validation.normalized;
    const nextId = db.leads.reduce((m, l) => Math.max(m, Number(l.id || 0)), 0) + 1;
    const nowIso = new Date().toISOString();
    const createdAtLabel = todayFaDateLabel();
    const roleLabel = requesterRole === 'teen' ? 'نوجوان' : 'والد';

    const ageRangeDisplay = teenAgeRange || 'اعلام در گفت‌وگو';
    const leadRecord = {
        id: nextId,
        name,
        phone,
        email: null,
        requester_role: requesterRole,
        teen_age_range: ageRangeDisplay,
        child_age: ageRangeDisplay,
        topic,
        main_concern: topic,
        need: message ? `${topic} — ${message}` : topic,
        message,
        consent_accepted: consent,
        service_type: 'جلسهٔ ارزیابی و طراحی مسیر',
        source: 'assessment_form_demo',
        lead_source: 'assessment_form_demo',
        funnel: 'درخواست جلسهٔ ارزیابی',
        status: 'new' as CrmLeadStatus,
        next_action: `تماس اولیه با ${roleLabel} برای هماهنگی جلسهٔ ارزیابی (حالت نمایشی)`,
        created_at: createdAtLabel,
        createdAtIso: nowIso,
        lead_score: 85,
        lead_score_breakdown: { source: 25, onboarding: 25, pricing: 15, age: teenAgeRange ? 20 : 0 },
        user: null,
        consultation_booking: null,
        activities: [
            {
                id: 1,
                type: 'survey',
                description: `درخواست جلسهٔ ارزیابی از طرف ${roleLabel} (بازه ${ageRangeDisplay} · محور: ${topic}) در حالت نمایشی ثبت شد.`,
                created_at: createdAtLabel,
            },
        ],
        isDemoData: true,
    };

    db.leads.unshift(leadRecord);
    recordAuditEvent(db, {
        eventType: 'crm_followup_updated',
        action: `ثبت درخواست جلسهٔ ارزیابی #${nextId} (${roleLabel} · بازه ${teenAgeRange}) در حالت نمایشی`,
        actor: name,
        actorRole: requesterRole === 'teen' ? 'student' : 'parent',
        route: '/leads',
        targetId: nextId,
    });
    saveMvpDb(db);

    return { ok: true, lead: leadRecord };
}

export function savePortfolioStagesInDb(
    db: MvpDatabaseSchema,
    stageIdsInput: unknown
): { stageIds: number[]; updatedAt: string } {
    const clean = sanitizePortfolioStageIds(stageIdsInput);
    const updatedAt = new Date().toISOString();
    db.portfolioStageIds = clean;
    db.portfolioUpdatedAt = updatedAt;
    saveMvpDb(db);
    return { stageIds: clean, updatedAt };
}

export function saveStartingPointInDb(
    db: MvpDatabaseSchema,
    input: Partial<StartingPointResultEntity>
): StartingPointResultEntity {
    const clampedPrimary = Math.max(1, Math.min(12, Math.round(Number(input.primaryDoorNumber) || 1)));
    const clampedNext = Math.max(1, Math.min(12, Math.round(Number(input.nextRelatedDoorNumber) || 2)));
    const result: StartingPointResultEntity = {
        role: input.role === 'teen' ? 'teen' : 'parent',
        ageGroup:
            input.ageGroup === '13_14' || input.ageGroup === '18_20' ? input.ageGroup : '15_17',
        priority:
            input.priority === 'confidence' ||
            input.priority === 'skills_ai' ||
            input.priority === 'future_project'
                ? input.priority
                : 'self_knowledge',
        pace:
            input.pace === 'guided_coach' || input.pace === 'family_sync'
                ? input.pace
                : 'calm_weekly',
        primaryDoorNumber: clampedPrimary,
        nextRelatedDoorNumber: clampedNext,
        practicalActionTitle: String(input.practicalActionTitle || '').trim() || 'شروع از در پیشنهادی',
        practicalActionBody: String(input.practicalActionBody || '').trim(),
        updatedAt: new Date().toISOString(),
    };
    db.startingPoint = result;
    saveMvpDb(db);
    return result;
}

export function buildMansionBootstrapPayload(
    db: MvpDatabaseSchema,
    roleOverride?: SharedRoleId,
    options: { demoSampleOnly?: boolean } = {}
): MansionBootstrapPayload {
    const activeRole: SharedRoleId = roleOverride || db.activeDemoRole || 'student';
    const canSeeConfidential = activeRole === 'coach' || activeRole === 'instructor' || activeRole === 'admin';
    const canSeeLeads = activeRole === 'coach' || activeRole === 'admin';

    const student = db.students[0];
    const snapshot = getStudentSnapshot(db, student.id);
    const prog = computeProgramProgress(db.stages, snapshot);
    const roleMeta = getMansionDemoRoleMeta(activeRole);
    const activePersona = db.personas[activeRole === 'instructor' ? 'instructor' : activeRole === 'admin' ? 'admin' : activeRole === 'coach' ? 'coach' : activeRole === 'parent' ? 'parent' : 'student'];

    const stages: StageEntity[] = prog.stages.map((st) => {
        const doorMeta = getCorridorDoorMeta(st.stageNumber);
        return {
            stageNumber: st.stageNumber,
            phaseNumber: st.phaseNumber as 1 | 2 | 3 | 4 | 5 | 6,
            phaseTitle: st.phaseTitle,
            doorLabel: doorMeta.doorLabel,
            title: st.title,
            goal: st.goal,
            question: doorMeta.question,
            activity: doorMeta.activity,
            expectedDeliverable: st.deliverable,
            parentSupportGuide: doorMeta.parentRole,
            coachGuide: doorMeta.coachRole,
            progressPercent: st.progressPercent,
            status:
                st.status === 'completed'
                    ? 'completed'
                    : st.stageNumber === prog.currentStageNumber
                      ? 'in_progress'
                      : 'upcoming',
        };
    });

    const missions: MissionEntity[] = stages.map((st) => ({
        id: `mission-door-${st.stageNumber}`,
        stageNumber: st.stageNumber,
        title: `مأموریت ${st.doorLabel}: ${st.title}`,
        description: st.activity,
        status:
            st.status === 'completed'
                ? 'completed'
                : st.stageNumber === prog.currentStageNumber
                  ? 'active'
                  : 'upcoming',
        actionHref: `/dashboard/courses/designing-teen-future-vip/learn/${st.stageNumber}`,
    }));

    const outputs: OutputEntity[] = stages.map((st) => {
        const sub = [...db.submissions]
            .reverse()
            .find((s) => s.studentId === student.id && s.stageNumber === st.stageNumber);
        return {
            id: sub ? sub.id : 1000 + st.stageNumber,
            studentId: student.id,
            stageNumber: st.stageNumber,
            title: sub ? sub.title : st.expectedDeliverable,
            expectedDeliverable: st.expectedDeliverable,
            submittedSummary: sub ? sub.content : null,
            attachmentName: sub?.attachmentMeta?.fileName ?? null,
            status: sub
                ? normalizeDeliverableStatus(sub.status) === 'graded'
                    ? 'reviewed'
                    : 'pending'
                : 'not_submitted',
            submittedAt: sub ? sub.submittedAt : null,
            isDemoData: true,
        };
    });

    const feedbacks: FeedbackEntity[] = db.submissions
        .filter((s) => Boolean(s.feedback))
        .map((s) => ({
            id: s.id,
            studentId: s.studentId,
            studentLabel: sanitizeDemoPersonaLabel(s.studentName),
            stageNumber: s.stageNumber,
            outputId: s.id,
            outputTitle: s.title,
            coachSummary: String(s.feedback || ''),
            nextStep: s.nextStep || `پیشروی به در ${Math.min(12, s.stageNumber + 1)}`,
            createdAt: s.gradedAt,
            visibility: 'student_and_parent',
            isDemoData: true,
        }));

    const sessions: SessionEntity[] = db.coachingSessions.map((cs) => ({
        id: cs.id,
        studentId: cs.studentId,
        studentLabel: sanitizeDemoPersonaLabel(cs.studentName),
        coachLabel: sanitizeDemoPersonaLabel(cs.coachName),
        audience: activeRole === 'parent' ? 'parent' : 'teen',
        title: sanitizeDemoPersonaLabel(cs.title),
        scheduledAt: cs.scheduledAt,
        durationMinutes: cs.durationMinutes,
        mode: cs.mode,
        status: cs.status,
        publicSummary: cs.publicSummary,
        ...(canSeeConfidential ? { confidentialNote: cs.confidentialReport } : {}),
        isDemoData: true,
    }));

    const sourceLeadsForBootstrap = options.demoSampleOnly ? DEMO_SAMPLE_LEADS : db.leads || [];
    const assessmentLeads: AssessmentLeadEntity[] = canSeeLeads
        ? sourceLeadsForBootstrap.map((lead, idx) => ({
              id: Number(lead.id || idx + 1),
              name: sanitizeDemoPersonaLabel(lead.name || lead.fullName || 'متقاضی نمونه (نمایشی)'),
              maskedPhone: maskIranPhone(String(lead.phone || '')),
              requesterRole: lead.requester_role === 'teen' ? 'teen' : 'parent',
              teenAgeRange:
                  lead.teen_age_range === '۱۳–۱۴' || lead.teen_age_range === '۱۸–۲۰'
                      ? lead.teen_age_range
                      : '۱۵–۱۷',
              topic: String(lead.topic || lead.main_concern || lead.need || 'بررسی مسیر'),
              message: String(lead.message || ''),
              consentAccepted: Boolean(lead.consent_accepted ?? true),
              status: normalizeLeadStatus(lead.status),
              assignedOwner: sanitizeDemoPersonaLabel(lead.assigned_owner || 'تیم همراهی (نمایشی)'),
              nextAction: String(lead.next_action || 'بررسی اولیه'),
              nextFollowUpDate: String(lead.next_follow_up_date || 'تعیین‌نشده'),
              createdAt: String(lead.created_at || 'امروز'),
              source: String(lead.source || 'assessment_form_demo'),
              isDemoData: true,
          }))
        : [];

    const projection = buildPublicExecutiveProjection(db.executiveSpecs);
    const durationCard = projection.courseCards.find((c) => c.key === 'duration');
    const scheduleCard = projection.courseCards.find((c) => c.key === 'schedule');
    const capacityCard = projection.courseCards.find((c) => c.key === 'capacity');
    const formatLocationCard = projection.courseCards.find((c) => c.key === 'format_and_location');

    return {
        apiVersion: '2026-04-mansion-v1',
        demoMode: true,
        activeRole,
        roles: SHARED_ROLE_REGISTRY,
        user: {
            id: activePersona.id,
            displayName: roleMeta.displayName,
            role: activeRole,
            roles: [activeRole],
            maskedPhone: maskIranPhone(activePersona.phone),
            gradeOrRelation: activePersona.grade || roleMeta.roomTitle,
            isDemoData: true,
        },
        course: {
            ...MANSION_SINGLE_COURSE_SPEC,
            priceToman: projection.rawFinalized.tuitionToman,
            durationLabel: durationCard?.value || MANSION_SINGLE_COURSE_SPEC.durationLabel,
            scheduleLabel: scheduleCard?.value || MANSION_SINGLE_COURSE_SPEC.scheduleLabel,
            capacityLabel: capacityCard?.value || MANSION_SINGLE_COURSE_SPEC.capacityLabel,
            locationLabel: formatLocationCard?.value || MANSION_SINGLE_COURSE_SPEC.locationLabel,
        },
        stages,
        missions,
        outputs,
        portfolio: {
            stageIds: sanitizePortfolioStageIds(db.portfolioStageIds || []),
            updatedAt: db.portfolioUpdatedAt || null,
            storageMode: 'demo_local_and_server',
        },
        feedbacks,
        sessions,
        startingPoint: db.startingPoint || null,
        assessmentLeads,
    };
}

export function saveExecutiveSpecsInDb(
    db: MvpDatabaseSchema,
    input: Record<string, unknown>,
    actorRole: DemoRole = 'admin'
):
    | {
          ok: true;
          executiveSpecs: ExecutiveSpecsConfig;
          publicProjection: PublicExecutiveProjection;
      }
    | {
          ok: false;
          errors: Record<string, string>;
          message: string;
      } {
    const validated = validateAndNormalizeExecutiveSpecs(input || {});
    if ('errors' in validated) {
        return {
            ok: false,
            errors: validated.errors,
            message: validated.message,
        };
    }
    db.executiveSpecs = validated.specs;
    const projection = buildPublicExecutiveProjection(db.executiveSpecs);

    if (db.appState?.vipConfig) {
        db.appState.vipConfig = {
            ...db.appState.vipConfig,
            price: projection.rawFinalized.tuitionToman ?? 0,
            scheduleSummary:
                projection.rawFinalized.startScheduleNote || 'به‌زودی اعلام می‌شود',
            capacity: projection.rawFinalized.capacityCount ?? 0,
        };
    }

    if (Array.isArray(db.appState?.courses)) {
        db.appState.courses = db.appState.courses.map((course) => {
            if (
                course.id === 100 ||
                course.slug === 'designing-teen-future' ||
                course.slug === 'designing-teen-future-vip'
            ) {
                return {
                    ...course,
                    price: projection.rawFinalized.tuitionToman ?? 0,
                    max_students: projection.rawFinalized.capacityCount ?? 0,
                };
            }
            return course;
        });
    }

    recordAuditEvent(db, {
        eventType: 'executive_specs_updated',
        action: 'به‌روزرسانی مشخصات اجرایی دوره و راه‌های تماس رسمی',
        actor: getMansionDemoRoleMeta(actorRole).displayName,
        actorRole,
        route: '/admin/executive-specs',
        targetId: 'designing-teen-future',
        metadata: {
            finalizedCourseFields: projection.finalizedCourseLabels.length,
            hasActiveContact: projection.contactChannels.hasAnyActiveChannel,
            assessmentMode: projection.assessmentPricing.mode,
        },
    });

    saveMvpDb(db);
    return {
        ok: true,
        executiveSpecs: db.executiveSpecs,
        publicProjection: projection,
    };
}

export function resetExecutiveSpecsInDb(
    db: MvpDatabaseSchema,
    actorRole: DemoRole = 'admin'
): {
    executiveSpecs: ExecutiveSpecsConfig;
    publicProjection: PublicExecutiveProjection;
} {
    const defaults = createDefaultExecutiveSpecs();
    db.executiveSpecs = defaults;
    const projection = buildPublicExecutiveProjection(defaults);

    if (db.appState?.vipConfig) {
        db.appState.vipConfig = {
            ...db.appState.vipConfig,
            price: 0,
            scheduleSummary: 'به‌زودی اعلام می‌شود',
            capacity: 0,
        };
    }

    if (Array.isArray(db.appState?.courses)) {
        db.appState.courses = db.appState.courses.map((course) => {
            if (
                course.id === 100 ||
                course.slug === 'designing-teen-future' ||
                course.slug === 'designing-teen-future-vip'
            ) {
                return {
                    ...course,
                    price: 0,
                    max_students: 0,
                };
            }
            return course;
        });
    }

    recordAuditEvent(db, {
        eventType: 'executive_specs_updated',
        action: 'بازنشانی تمام مشخصات اجرایی و راه‌های تماس به وضعیت به‌زودی اعلام می‌شود',
        actor: getMansionDemoRoleMeta(actorRole).displayName,
        actorRole,
        route: '/admin/executive-specs',
        targetId: 'designing-teen-future',
    });

    saveMvpDb(db);
    return {
        executiveSpecs: db.executiveSpecs,
        publicProjection: projection,
    };
}




