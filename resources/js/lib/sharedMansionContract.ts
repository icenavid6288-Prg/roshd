/**
 * Shared Data Model & API Contract between Web («عمارت رشد») and Mobile (Expo).
 *
 * Aligns 1:1 with the 10 core domain entities without altering any file inside `/mobile`:
 *   User, Role, Course, Stage, Mission, Output, Portfolio, Feedback, Session, AssessmentLead
 * plus the synced `StartingPointResult` from «نقطهٔ شروع تو کجاست؟» (`/discover`).
 */

export type SharedRoleId = 'student' | 'parent' | 'coach' | 'instructor' | 'admin';

export type RequesterRole = 'parent' | 'teen';

export type AssessmentLeadStatus =
    | 'new'
    | 'contact_needed'
    | 'consultation_booked'
    | 'registered'
    | 'archived';

export interface RoleEntity {
    id: SharedRoleId;
    title: string;
    roomTitle: string;
    canViewConfidentialCoachNotes: boolean;
    canManageAssessmentLeads: boolean;
    canEditCurriculum: boolean;
}

export interface UserEntity {
    id: number;
    displayName: string;
    role: SharedRoleId;
    roles: SharedRoleId[];
    maskedPhone: string | null;
    gradeOrRelation: string | null;
    isDemoData: true;
}

export interface CourseEntity {
    id: number;
    slug: 'designing-teen-future-vip';
    title: 'طراحی آینده نوجوان';
    ageRange: '۱۳ تا ۲۰ سال';
    totalPhases: 6;
    totalStages: 12;
    /** Operational parameters remain honestly null/TBD until finalized by the center owner. */
    priceToman: number | null;
    durationLabel: string;
    scheduleLabel: string;
    capacityLabel: string;
    locationLabel: string;
    isPublished: boolean;
}

export interface StageEntity {
    stageNumber: number;
    phaseNumber: 1 | 2 | 3 | 4 | 5 | 6;
    phaseTitle: string;
    doorLabel: string;
    title: string;
    goal: string;
    question: string;
    activity: string;
    expectedDeliverable: string;
    parentSupportGuide: string;
    coachGuide: string;
    progressPercent: number;
    status: 'completed' | 'in_progress' | 'upcoming';
}

export interface MissionEntity {
    id: string;
    stageNumber: number;
    title: string;
    description: string;
    status: 'completed' | 'active' | 'upcoming';
    actionHref: string;
}

export interface OutputEntity {
    id: number;
    studentId: number;
    stageNumber: number;
    title: string;
    expectedDeliverable: string;
    submittedSummary: string | null;
    attachmentName: string | null;
    status: 'pending' | 'reviewed' | 'not_submitted';
    submittedAt: string | null;
    isDemoData: boolean;
}

export interface PortfolioEntity {
    stageIds: number[];
    updatedAt: string | null;
    storageMode: 'demo_local_and_server';
}

export interface FeedbackEntity {
    id: number;
    studentId: number;
    studentLabel: string;
    stageNumber: number;
    outputId: number | null;
    outputTitle: string;
    coachSummary: string;
    nextStep: string;
    createdAt: string | null;
    visibility: 'student_and_parent' | 'student_only';
    isDemoData: boolean;
}

export interface SessionEntity {
    id: number;
    studentId: number;
    studentLabel: string;
    coachLabel: string;
    audience: 'teen' | 'parent' | 'joint';
    title: string;
    scheduledAt: string;
    durationMinutes: number;
    mode: 'online' | 'in_person';
    status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
    /** Safe summary visible to Teen & Parent (never includes coach confidential notes). */
    publicSummary: string;
    /** Strictly stripped from Student/Parent API payloads; visible ONLY to Coach & Admin. */
    confidentialNote?: string | null;
    nextStep?: string | null;
    isDemoData: boolean;
}

export interface AssessmentLeadEntity {
    id: number;
    name: string;
    maskedPhone: string;
    requesterRole: RequesterRole;
    teenAgeRange: '۱۳–۱۴' | '۱۵–۱۷' | '۱۸–۲۰';
    topic: string;
    message: string;
    consentAccepted: boolean;
    status: AssessmentLeadStatus;
    assignedOwner: string;
    nextAction: string;
    nextFollowUpDate: string;
    createdAt: string;
    source: string;
    isDemoData: boolean;
}

export interface StartingPointResultEntity {
    role: RequesterRole;
    ageGroup: '13_14' | '15_17' | '18_20';
    priority: 'self_knowledge' | 'confidence' | 'skills_ai' | 'future_project';
    pace: 'calm_weekly' | 'guided_coach' | 'family_sync';
    primaryDoorNumber: number;
    nextRelatedDoorNumber: number;
    practicalActionTitle: string;
    practicalActionBody: string;
    updatedAt: string;
}

export interface MansionBootstrapPayload {
    apiVersion: '2026-04-mansion-v1';
    demoMode: true;
    activeRole: SharedRoleId;
    roles: RoleEntity[];
    user: UserEntity;
    course: CourseEntity;
    stages: StageEntity[];
    missions: MissionEntity[];
    outputs: OutputEntity[];
    portfolio: PortfolioEntity;
    feedbacks: FeedbackEntity[];
    sessions: SessionEntity[];
    startingPoint: StartingPointResultEntity | null;
    /** Populated only for `coach` and `admin`; empty array for `student` and `parent`. */
    assessmentLeads: AssessmentLeadEntity[];
}

export const SHARED_ROLE_REGISTRY: RoleEntity[] = [
    {
        id: 'student',
        title: 'نوجوان',
        roomTitle: 'کارگاه مسیر',
        canViewConfidentialCoachNotes: false,
        canManageAssessmentLeads: false,
        canEditCurriculum: false,
    },
    {
        id: 'parent',
        title: 'والد',
        roomTitle: 'ایوان همراهی',
        canViewConfidentialCoachNotes: false,
        canManageAssessmentLeads: false,
        canEditCurriculum: false,
    },
    {
        id: 'coach',
        title: 'کوچ / مدرس',
        roomTitle: 'رصدخانه همراهی',
        canViewConfidentialCoachNotes: true,
        canManageAssessmentLeads: true,
        canEditCurriculum: true,
    },
    {
        id: 'instructor',
        title: 'مدرس و تسهیلگر',
        roomTitle: 'استودیو مراحل ۱۲گانه',
        canViewConfidentialCoachNotes: true,
        canManageAssessmentLeads: false,
        canEditCurriculum: true,
    },
    {
        id: 'admin',
        title: 'مدیریت',
        roomTitle: 'تالار راهبری عمارت',
        canViewConfidentialCoachNotes: true,
        canManageAssessmentLeads: true,
        canEditCurriculum: true,
    },
];

export const MANSION_SINGLE_COURSE_SPEC: CourseEntity = {
    id: 100,
    slug: 'designing-teen-future-vip',
    title: 'طراحی آینده نوجوان',
    ageRange: '۱۳ تا ۲۰ سال',
    totalPhases: 6,
    totalStages: 12,
    priceToman: null,
    durationLabel: 'تعیین‌نشده / نیازمند تصمیم مالک',
    scheduleLabel: 'تعیین‌نشده / نیازمند تصمیم مالک',
    capacityLabel: 'تعیین‌نشده / نیازمند تصمیم مالک',
    locationLabel: 'تعیین‌نشده / نیازمند تصمیم مالک',
    isPublished: true,
};

export const SHARED_MANSION_API_ENDPOINTS = {
    contract: '/api/v1/mansion/contract',
    bootstrap: '/api/v1/mansion/bootstrap',
    portfolio: '/api/v1/mansion/portfolio',
    startingPoint: '/api/v1/mansion/starting-point',
    assessmentLeads: '/api/v1/mansion/assessment-leads',
    contactFormSubmit: '/leads',
    switchRole: '/demo/switch-role',
    mobileCourseDetail: '/api/v1/courses/designing-teen-future-vip',
    mobileLearningData: '/api/v1/student/learning',
    mobileCoachingSessions: '/api/v1/coaching/sessions',
} as const;
