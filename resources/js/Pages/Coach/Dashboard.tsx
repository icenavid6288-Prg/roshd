import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    CalendarDays,
    CheckCircle2,
    Clock3,
    ExternalLink,
    FolderCheck,
    Lock,
    MessageSquare,
    Paperclip,
    Save,
    Send,
    Trash2,
    Users,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import {
    MansionStatusIndicator,
    MansionSurfaceCard,
    MansionThresholdHeader,
} from '@/Components/Mansion/DesignSystem';
import MansionShell from '@/Components/Mansion/MansionShell';
import RoomSecondLayerDrawer from '@/Components/Mansion/RoomSecondLayerDrawer';
import {
    DELIVERABLE_STATUS_META,
    normalizeDeliverableStatus,
    type DeliverableStatusKey,
} from '@/lib/deliverablePipeline';
import { CANONICAL_DEMO_DOOR_STATE } from '@/lib/curriculum';
import { formatDate, formatDuration, formatNumber } from '@/lib/format';
import { buildCoachObservatoryModel } from '@/lib/mansionLogic';
import type { CoachPendingFeedbackItem } from '@/lib/panelExperienceLogic';
import type { PageProps } from '@/types';

interface Session {
    id: number;
    title?: string | null;
    scheduled_at?: string | null;
    student?: string;
    status: string;
    duration_minutes: number;
    meeting_link?: string | null;
    is_demo_url?: boolean;
    public_summary?: string | null;
    confidential_report?: string | null;
    report?: string | null;
    order_status?: string | null;
}

interface Goal {
    id: number;
    title: string;
    student?: string;
    student_id: number;
    status: string;
    due_date?: string | null;
    total_tasks: number;
    completed_tasks: number;
}

interface StudentOption {
    id: number;
    name: string;
    grade?: string;
    age?: number;
    progress_percent?: number;
    attendance_rate?: number;
    current_stage_number?: number;
    current_stage_title?: string;
    latest_output_title?: string;
    latest_output_status?: string;
    pending_outputs_count?: number;
    next_step?: string;
}

interface OverdueFollowUpItem {
    id: string;
    kind: 'pending_feedback' | 'stalled_step';
    studentId: number;
    studentLabel: string;
    stageNumber: number | null;
    title: string;
    reason: string;
    actionLabel: string;
    targetSection: string;
}

interface Slot {
    id: number;
    date?: string | null;
    start_time: string;
    end_time: string;
    is_booked: boolean;
}

export default function CoachDashboard() {
    const {
        profile,
        stats,
        sessions = [],
        goals = [],
        students = [],
        availability = [],
        submissions = [],
        pending_feedback_items = [],
        overdue_followups = [],
    } = usePage<
        PageProps & {
            profile: {
                name: string;
                avatar?: string | null;
                bio?: string | null;
            };
            stats: {
                students: number;
                upcoming_sessions: number;
                completed_sessions: number;
                active_goals: number;
                pending_feedbacks?: number;
                overdue_followups?: number;
                total_deliverables?: number;
            };
            submissions?: CoachPendingFeedbackItem[];
            pending_feedback_items?: CoachPendingFeedbackItem[];
            overdue_followups?: OverdueFollowUpItem[];
            sessions: Session[];
            goals: Goal[];
            students?: StudentOption[];
            availability?: Slot[];
        }
    >().props;

    const incomingDeliverables =
        submissions && submissions.length > 0 ? submissions : pending_feedback_items;

    const goalForm = useForm({
        student_id: String(students[0]?.id ?? ''),
        title: '',
        due_date: '',
    });
    const taskForm = useForm({ goal_id: String(goals[0]?.id ?? ''), title: '' });
    const slotForm = useForm({
        available_date: '',
        start_time: '10:00',
        end_time: '11:00',
        repeat_weeks: 1,
    });

    const [feedbackDrafts, setFeedbackDrafts] = useState<Record<number, string>>({});
    const [nextStepDrafts, setNextStepDrafts] = useState<Record<number, string>>({});
    const [statusDrafts, setStatusDrafts] = useState<Record<number, 'in_review' | 'graded'>>({});
    const [savingFeedbackId, setSavingFeedbackId] = useState<number | null>(null);
    const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);
    const [feedbackError, setFeedbackError] = useState<string | null>(null);
    const [expandedSessionId, setExpandedSessionId] = useState<number | null>(
        sessions[0]?.id ?? null
    );
    const [secondLayerTab, setSecondLayerTab] = useState<
        'feedback' | 'sessions' | 'tools' | null
    >(() => {
        if (typeof window === 'undefined') return null;
        if (window.location.hash === '#sessions') return 'sessions';
        if (window.location.hash === '#feedback-queue') return 'feedback';
        if (window.location.hash === '#goals' || window.location.hash === '#availability') {
            return 'tools';
        }
        return null;
    });

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const onHash = () => {
            if (window.location.hash === '#sessions') setSecondLayerTab('sessions');
            else if (window.location.hash === '#feedback-queue') setSecondLayerTab('feedback');
            else if (window.location.hash === '#goals' || window.location.hash === '#availability') {
                setSecondLayerTab('tools');
            }
        };
        window.addEventListener('hashchange', onHash);
        return () => window.removeEventListener('hashchange', onHash);
    }, []);

    const [sessionDrafts, setSessionDrafts] = useState<
        Record<
            number,
            {
                meeting_link: string;
                public_summary: string;
                confidential_report: string;
            }
        >
    >({});

    const getDraft = (session: Session) =>
        sessionDrafts[session.id] ?? {
            meeting_link: session.meeting_link ?? '',
            public_summary: session.public_summary ?? '',
            confidential_report: session.confidential_report ?? session.report ?? '',
        };

    const setDraftField = (
        session: Session,
        key: 'meeting_link' | 'public_summary' | 'confidential_report',
        value: string
    ) => {
        const cur = getDraft(session);
        setSessionDrafts((prev) => ({
            ...prev,
            [session.id]: { ...cur, [key]: value },
        }));
    };

    const saveSession = (session: Session, nextStatus?: string) => {
        const draft = getDraft(session);
        router.patch(
            `/panel/coach/sessions/${session.id}`,
            {
                status: nextStatus ?? session.status,
                meeting_link: draft.meeting_link,
                public_summary: draft.public_summary,
                confidential_report: draft.confidential_report,
            },
            { preserveScroll: true }
        );
    };

    const saveDeliverableReview = async (item: CoachPendingFeedbackItem) => {
        if (savingFeedbackId === item.id) return;
        const targetStatus: 'in_review' | 'graded' =
            statusDrafts[item.id] ?? (item.status === 'in_review' ? 'graded' : 'graded');
        const text = (feedbackDrafts[item.id] ?? item.feedback ?? '').trim();
        const nextStepText = (nextStepDrafts[item.id] ?? item.nextStep ?? '').trim();

        if (targetStatus === 'graded' && !text) {
            setFeedbackError(`برای ثبت وضعیت «بازخورد داده‌شده» روی «${item.title}»، متن بازخورد را وارد کنید.`);
            return;
        }

        setSavingFeedbackId(item.id);
        setFeedbackNotice(null);
        setFeedbackError(null);

        try {
            const res = await fetch(`/panel/coach/submissions/${item.id}/feedback`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-Demo-Role': 'coach',
                },
                credentials: 'same-origin',
                body: JSON.stringify({
                    status: targetStatus,
                    feedback: text,
                    next_step: nextStepText,
                }),
            });
            const payload = await res.json().catch(() => ({}));
            if (!res.ok || !payload?.success) {
                setFeedbackError(
                    payload?.message || 'ثبت بازخورد با خطا روبه‌رو شد؛ لطفاً دوباره تلاش کنید.'
                );
                return;
            }
            setFeedbackNotice(
                payload.message || `بازخورد و وضعیت برای «${item.title}» ثبت شد.`
            );
            router.reload({
                only: [
                    'submissions',
                    'pending_feedback_items',
                    'overdue_followups',
                    'students',
                    'stats',
                ],
            });
        } catch {
            setFeedbackError('ارتباط با سرور پیش‌نمایش برقرار نشد.');
        } finally {
            setSavingFeedbackId(null);
        }
    };

    const submitQuickFeedback = (item: CoachPendingFeedbackItem) => {
        void saveDeliverableReview(item);
    };

    const observatory = buildCoachObservatoryModel({
        coachName: profile.name,
        pendingFeedbackItems: pending_feedback_items,
        sessions,
    });

    const upcomingCount =
        stats?.upcoming_sessions ??
        sessions.filter((s) => s.status === 'confirmed' || s.status === 'pending').length;

    return (
        <MansionShell
            roomId="coach_observatory"
            pendingFeedbackCount={observatory.pendingFeedbackCount}
            testId="coach-mansion-shell"
        >
            <Head title="رصدخانه همراهی · عمارت رشد" />

            <div
                className="mx-auto flex w-full max-w-4xl flex-col gap-5"
                data-testid="coach-role-dashboard"
            >
                {/* 1. Bright Ivory Horizon Strip */}
                <MansionSurfaceCard className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs font-extrabold text-[#13221A]">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[#0B2F22]">رصدخانه همراهی · کوچ / مدرس (حالت نمایشی — داده‌ی نمونه)</span>
                        <span aria-hidden className="text-[#C9652B]">·</span>
                        <MansionStatusIndicator
                            label={`${formatNumber(observatory.pendingFeedbackCount)} بازخورد نمونه در صف`}
                            tone={observatory.pendingFeedbackCount > 0 ? 'copper' : 'emerald'}
                        />
                        <MansionStatusIndicator
                            label={`${formatNumber(upcomingCount)} جلسه نمونه`}
                            tone="neutral"
                            icon={Clock3}
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-3.5">
                        <Link
                            href="/panel/instructor"
                            data-testid="coach-to-instructor-studio-link"
                            className="inline-flex items-center gap-1.5 font-extrabold text-[#0B2F22] hover:text-[#C9652B] hover:underline"
                        >
                            <span>استودیو ویرایش ۱۲ مرحله</span>
                        </Link>
                        <Link
                            href="/crm"
                            className="inline-flex items-center gap-1.5 font-extrabold text-[#0B2F22] hover:text-[#C9652B] hover:underline"
                        >
                            <Users className="size-3.5 text-[#C9652B]" aria-hidden />
                            <span>دفتر عملیات عمارت (CRM)</span>
                        </Link>
                        <Link
                            href="/dashboard/calendar"
                            className="inline-flex items-center gap-1.5 font-extrabold text-[#0B2F22] hover:text-[#C9652B] hover:underline"
                        >
                            <CalendarDays className="size-3.5 text-[#C9652B]" aria-hidden />
                            <span>گاه‌شمار</span>
                        </Link>
                    </div>
                </MansionSurfaceCard>

                {/* 2. Deep Emerald Threshold Focus Header */}
                <MansionThresholdHeader
                    eyebrow={`رصدخانه همراهی (حالت نمایشی — داده‌ی نمونه) · ${observatory.coachName}`}
                    title={
                        observatory.pendingFeedbackCount > 0
                            ? `${formatNumber(observatory.pendingFeedbackCount)} مورد در صف بازخورد منتظر راهنمایی شماست`
                            : 'صف بازخوردها تا این لحظه بررسی شده است'
                    }
                    statusNode={
                        <MansionStatusIndicator
                            label={`جلسه نزدیک: ${observatory.upcomingSessionLabel}`}
                            tone="amber"
                            icon={Clock3}
                            onDark
                        />
                    }
                    metaRow={
                        <p
                            data-testid="coach-attention-item"
                            className="inline-flex items-start gap-2 rounded-xl border border-[#C89A54]/35 bg-[#061C14]/60 px-4 py-2.5 text-xs font-bold leading-6 text-[#FAF8F2] sm:text-sm"
                        >
                            <AlertCircle
                                className="mt-1 size-4 shrink-0 text-[#E2BC7D]"
                                aria-hidden
                            />
                            <span>مورد نیازمند توجه: {observatory.attentionItemLabel}</span>
                        </p>
                    }
                >
                    <div className="flex flex-col gap-4">
                        {observatory.topPendingFeedback && (
                            <div className="border-t border-[#C89A54]/25 pt-4 text-xs leading-6 text-[#D7E2DA]">
                                <strong className="font-black text-[#E2BC7D]">
                                    نوبت اول صف ({observatory.topPendingFeedback.studentName}):{' '}
                                </strong>
                                {observatory.topPendingFeedback.title}
                            </div>
                        )}

                        <div className="flex flex-col items-stretch justify-between gap-4 border-t border-[#C89A54]/25 pt-5 sm:flex-row sm:items-center">
                            <button
                                type="button"
                                data-testid="coach-start-feedbacks-cta"
                                onClick={() => setSecondLayerTab('feedback')}
                                className="roshd-btn-primary inline-flex min-h-[50px] cursor-pointer items-center justify-center gap-2.5 rounded-xl px-7 py-3 text-sm font-black"
                            >
                                <span>{observatory.primaryCtaLabel}</span>
                                <ArrowLeft className="size-4" aria-hidden />
                            </button>

                            <div className="flex flex-wrap items-center justify-center gap-4 text-xs sm:justify-end">
                                <button
                                    type="button"
                                    data-testid="coach-open-sessions-drawer"
                                    onClick={() => setSecondLayerTab('sessions')}
                                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 font-bold text-[#FAF8F2] underline-offset-4 hover:text-[#E2BC7D] hover:underline"
                                >
                                    <span>جلسات و یادداشت محرمانه</span>
                                </button>
                                <button
                                    type="button"
                                    data-testid="coach-open-tools-drawer"
                                    onClick={() => setSecondLayerTab('tools')}
                                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 font-bold text-[#E2BC7D] underline-offset-4 hover:text-[#FAF8F2] hover:underline"
                                >
                                    <span>هدف‌ها و زمان‌های آزاد</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </MansionThresholdHeader>

                {/* 2.5 Directly Visible Incoming Deliverables Queue & Review Desk */}
                <section
                    aria-label="صف خروجی‌های رسیده و ثبت بازخورد کوچ"
                    data-testid="coach-incoming-deliverables"
                    className="rounded-3xl border border-[#C89A54]/60 bg-white p-5 shadow-soft sm:p-6"
                >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0B2F22]/12 pb-3.5">
                        <div>
                            <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#C9652B]">
                                <FolderCheck className="size-4" aria-hidden />
                                <span>صف خروجی‌های رسیده نوجوانان (حالت نمایشی)</span>
                            </span>
                            <h2 className="mt-1 text-base font-black text-[#0B261C]">
                                بررسی فایل و لینک ارسالی، ثبت بازخورد و تعیین قدم بعدی
                            </h2>
                        </div>
                        <MansionStatusIndicator
                            label={`${formatNumber(pending_feedback_items.length)} در انتظار بررسی · از ${formatNumber(incomingDeliverables.length)} خروجی`}
                            tone={pending_feedback_items.length > 0 ? 'copper' : 'emerald'}
                        />
                    </div>

                    {feedbackNotice && (
                        <p
                            role="status"
                            data-testid="coach-feedback-notice"
                            className="mt-3 flex items-center gap-2 rounded-xl border border-[#15543A]/35 bg-[#EBF5F0] px-3.5 py-2.5 text-xs font-black text-[#0B261C]"
                        >
                            <CheckCircle2 className="size-4 shrink-0 text-[#15543A]" aria-hidden />
                            <span>{feedbackNotice}</span>
                        </p>
                    )}
                    {feedbackError && (
                        <p
                            role="alert"
                            data-testid="coach-feedback-error"
                            className="mt-3 flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-black text-red-800"
                        >
                            <AlertCircle className="size-4 shrink-0" aria-hidden />
                            <span>{feedbackError}</span>
                        </p>
                    )}

                    <div className="mt-4 space-y-3.5">
                        {incomingDeliverables.length > 0 ? (
                            incomingDeliverables.map((item) => {
                                const normStatus: DeliverableStatusKey = normalizeDeliverableStatus(
                                    item.status
                                );
                                const statusMeta = DELIVERABLE_STATUS_META[normStatus];
                                const selectedStatus =
                                    statusDrafts[item.id] ??
                                    (normStatus === 'in_review' ? 'graded' : 'graded');
                                const currentFeedback =
                                    feedbackDrafts[item.id] ?? item.feedback ?? '';
                                const currentNextStep =
                                    nextStepDrafts[item.id] ?? item.nextStep ?? '';

                                return (
                                    <article
                                        key={item.id}
                                        data-testid={`coach-deliverable-card-${item.id}`}
                                        className="rounded-2xl border border-[#0B2F22]/15 bg-[#FAF8F2] p-4"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2 text-[11px] font-black text-[#15543A]">
                                                    <span>{item.studentName}</span>
                                                    <span aria-hidden>·</span>
                                                    <span className="text-[#C9652B]">
                                                        درِ {formatNumber(item.stageNumber)}
                                                    </span>
                                                    <span aria-hidden>·</span>
                                                    <span>{item.submittedAt}</span>
                                                    {item.isDemoData && (
                                                        <span className="rounded border border-[#C89A54]/50 bg-[#FDF5E8] px-1.5 py-0.5 text-[10px] text-[#6B3D08]">
                                                            دادهٔ نمایشی
                                                        </span>
                                                    )}
                                                </div>
                                                <h3 className="mt-1 text-sm font-black text-[#0B261C]">
                                                    {item.title}
                                                </h3>
                                            </div>
                                            <MansionStatusIndicator
                                                label={item.statusLabel || statusMeta.label}
                                                tone={statusMeta.tone}
                                            />
                                        </div>

                                        {item.content && (
                                            <p className="mt-2 rounded-xl border border-[#0B2F22]/10 bg-white px-3.5 py-2.5 text-xs leading-6 text-[#0B261C]">
                                                {item.content}
                                            </p>
                                        )}

                                        {(item.attachmentUrl || item.attachmentName || item.externalUrl) && (
                                            <div className="mt-2.5 flex flex-wrap items-center gap-2">
                                                {item.attachmentUrl ? (
                                                    <a
                                                        href={item.attachmentUrl}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        data-testid={`coach-deliverable-attachment-${item.id}`}
                                                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#0B2F22]/25 bg-white px-3 py-1.5 text-xs font-black text-[#0B2F22] hover:border-[#C9652B]"
                                                    >
                                                        <Paperclip className="size-3.5 text-[#C9652B]" aria-hidden />
                                                        <span>
                                                            باز کردن / دانلود فایل: {item.attachmentName || 'پیوست'}
                                                        </span>
                                                    </a>
                                                ) : (
                                                    item.attachmentName && (
                                                        <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#0B2F22]/15 bg-white px-3 py-1.5 text-xs font-bold text-[#355446]">
                                                            <Paperclip className="size-3.5" aria-hidden />
                                                            <span>{item.attachmentName} (نمونه)</span>
                                                        </span>
                                                    )
                                                )}
                                                {item.externalUrl && (
                                                    <a
                                                        href={item.externalUrl}
                                                        target="_blank"
                                                        rel="noreferrer noopener"
                                                        data-testid={`coach-deliverable-url-${item.id}`}
                                                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#15543A]/30 bg-[#EBF5F0] px-3 py-1.5 text-xs font-black text-[#0B261C] hover:border-[#C9652B]"
                                                    >
                                                        <ExternalLink className="size-3.5" aria-hidden />
                                                        <span>مشاهده لینک خروجی</span>
                                                    </a>
                                                )}
                                            </div>
                                        )}

                                        <div className="mt-3 grid gap-2.5 border-t border-[#0B2F22]/10 pt-3 sm:grid-cols-12">
                                            <div className="sm:col-span-6">
                                                <label className="mb-1 block text-[11px] font-black text-[#0B261C]">
                                                    بازخورد سازنده کوچ
                                                </label>
                                                <textarea
                                                    rows={2}
                                                    data-testid={`coach-feedback-input-${item.id}`}
                                                    value={currentFeedback}
                                                    onChange={(e) =>
                                                        setFeedbackDrafts((prev) => ({
                                                            ...prev,
                                                            [item.id]: e.target.value,
                                                        }))
                                                    }
                                                    placeholder="نکته مثبت + پیشنهاد عملی برای بهبود خروجی..."
                                                    className="w-full rounded-xl border border-[#0B2F22]/25 bg-white px-3 py-2 text-xs leading-5 text-[#0B261C] outline-none focus:border-[#C9652B]"
                                                />
                                            </div>
                                            <div className="sm:col-span-4">
                                                <label className="mb-1 block text-[11px] font-black text-[#0B261C]">
                                                    قدم بعدی نوجوان
                                                </label>
                                                <input
                                                    type="text"
                                                    data-testid={`coach-nextstep-input-${item.id}`}
                                                    value={currentNextStep}
                                                    onChange={(e) =>
                                                        setNextStepDrafts((prev) => ({
                                                            ...prev,
                                                            [item.id]: e.target.value,
                                                        }))
                                                    }
                                                    placeholder="مثلاً: آماده کردن اسلاید ارائه ۳ دقیقه‌ای"
                                                    className="min-h-[38px] w-full rounded-xl border border-[#0B2F22]/25 bg-white px-3 text-xs font-bold text-[#0B261C] outline-none focus:border-[#C9652B]"
                                                />
                                                <select
                                                    data-testid={`coach-status-select-${item.id}`}
                                                    value={selectedStatus}
                                                    onChange={(e) =>
                                                        setStatusDrafts((prev) => ({
                                                            ...prev,
                                                            [item.id]: e.target.value as
                                                                | 'in_review'
                                                                | 'graded',
                                                        }))
                                                    }
                                                    className="mt-1.5 min-h-[34px] w-full rounded-lg border border-[#0B2F22]/20 bg-white px-2.5 text-[11px] font-black text-[#0B2F22]"
                                                >
                                                    <option value="in_review">وضعیت: در حال بررسی</option>
                                                    <option value="graded">وضعیت: بازخورد داده‌شده</option>
                                                </select>
                                            </div>
                                            <div className="flex items-end sm:col-span-2">
                                                <button
                                                    type="button"
                                                    data-testid={`coach-save-review-btn-${item.id}`}
                                                    disabled={savingFeedbackId === item.id}
                                                    onClick={() => void saveDeliverableReview(item)}
                                                    className="roshd-btn-emerald-cartouche inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-black disabled:opacity-60"
                                                >
                                                    <Send className="size-3.5" aria-hidden />
                                                    <span>ثبت</span>
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })
                        ) : (
                            <p className="rounded-xl border border-dashed border-[#0B2F22]/20 bg-[#FAF8F2] p-6 text-center text-xs font-bold text-[#355446]">
                                هنوز خروجی جدیدی از نوجوانان ثبت نشده است.
                            </p>
                        )}
                    </div>
                </section>

                {/* 3. Five Structured Coach Workflows: نوجوان‌ها، مرحله و خروجی، بازخورد، قدم بعدی، پیگیری عقب‌افتاده */}
                <section
                    aria-label="بخش‌های رصدخانه همراهی کوچ"
                    data-testid="coach-five-workflows"
                    className="grid gap-4 lg:grid-cols-12"
                >
                    {/* Teens, Stage, Output & Next Step */}
                    <MansionSurfaceCard className="rounded-3xl p-5 lg:col-span-7">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0B2F22]/12 pb-3">
                            <div>
                                <span className="text-[11px] font-black text-[#C9652B]">
                                    ۱. نوجوان‌ها · ۲. مرحله و خروجی · ۴. قدم بعدی
                                </span>
                                <h2 className="mt-0.5 text-sm font-black text-[#0B261C]">
                                    وضعیت نوجوانان تحت همراهی (نمونهٔ نمایشی)
                                </h2>
                            </div>
                            <span className="text-xs font-black text-[#15543A]">
                                {formatNumber(students.length)} پرونده
                            </span>
                        </div>

                        <div className="mt-3 space-y-2.5">
                            {students.map((st) => (
                                <div
                                    key={st.id}
                                    className="rounded-2xl border border-[#0B2F22]/14 bg-[#FAF8F2] p-3.5 text-xs"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <strong className="font-black text-[#0B261C]">{st.name}</strong>
                                        <MansionStatusIndicator
                                            label={`در ${formatNumber(st.current_stage_number ?? CANONICAL_DEMO_DOOR_STATE.currentStageNumber)}: ${st.current_stage_title || 'شروع مسیر'}`}
                                            tone="emerald"
                                        />
                                    </div>
                                    <div className="mt-2 grid gap-1.5 text-[11px] text-[#274639] sm:grid-cols-2">
                                        <div>
                                            <span className="font-black text-[#0B261C]">آخرین خروجی: </span>
                                            <span>{st.latest_output_title || 'در حال تکمیل'}</span>
                                        </div>
                                        <div>
                                            <span className="font-black text-[#0B261C]">قدم بعدی: </span>
                                            <span>{st.next_step || 'تعیین قدم بعدی با کوچ'}</span>
                                        </div>
                                    </div>
                                    <div className="mt-2.5 flex flex-wrap gap-3 text-[11px] font-black">
                                        <button
                                            type="button"
                                            onClick={() => setSecondLayerTab('feedback')}
                                            className="cursor-pointer text-[#C9652B] hover:underline"
                                        >
                                            ۳. ثبت بازخورد ({formatNumber(st.pending_outputs_count ?? 0)} در انتظار) ←
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setSecondLayerTab('tools')}
                                            className="cursor-pointer text-[#15543A] hover:underline"
                                        >
                                            تنظیم هدف و قدم بعدی ←
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </MansionSurfaceCard>

                    {/* Overdue Follow-ups & Feedback Shortcuts */}
                    <MansionSurfaceCard className="rounded-3xl p-5 lg:col-span-5">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0B2F22]/12 pb-3">
                            <div>
                                <span className="text-[11px] font-black text-[#9E4718]">
                                    ۵. صف پیگیری عقب‌افتاده (نمونهٔ نمایشی)
                                </span>
                                <h2 className="mt-0.5 text-sm font-black text-[#0B261C]">
                                    موارد نیازمند اقدام سریع
                                </h2>
                            </div>
                            <MansionStatusIndicator
                                label={`${formatNumber(overdue_followups.length)} مورد`}
                                tone={overdue_followups.length > 0 ? 'copper' : 'emerald'}
                            />
                        </div>

                        <div className="mt-3 space-y-2.5">
                            {overdue_followups.slice(0, 4).map((item) => (
                                <div
                                    key={item.id}
                                    className="rounded-2xl border border-[#C9652B]/25 bg-[#FAF8F2] p-3 text-xs"
                                >
                                    <div className="flex items-center justify-between gap-2 font-black text-[#0B261C]">
                                        <span className="truncate">{item.studentLabel}</span>
                                        {item.stageNumber && (
                                            <span className="text-[11px] text-[#C9652B]">
                                                در {formatNumber(item.stageNumber)}
                                            </span>
                                        )}
                                    </div>
                                    <p className="mt-1 font-bold text-[#0B261C]">{item.title}</p>
                                    <p className="mt-0.5 text-[11px] leading-5 text-[#274639]">
                                        {item.reason}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setSecondLayerTab(
                                                item.targetSection === 'feedback-queue' ? 'feedback' : 'tools'
                                            )
                                        }
                                        className="mt-2 inline-flex cursor-pointer items-center gap-1 text-[11px] font-black text-[#15543A] hover:text-[#C9652B] hover:underline"
                                    >
                                        <span>{item.actionLabel}</span>
                                        <ArrowLeft className="size-3" aria-hidden />
                                    </button>
                                </div>
                            ))}
                            {overdue_followups.length === 0 && (
                                <p className="rounded-xl border border-dashed border-[#0B2F22]/20 bg-[#FAF8F2] p-4 text-center text-xs font-bold text-[#274639]">
                                    در حال حاضر پیگیری عقب‌افتاده‌ای وجود ندارد.
                                </p>
                            )}
                        </div>
                    </MansionSurfaceCard>
                </section>
            </div>

            {/* Second Layer inside Coach Observatory: Feedback Queue, Sessions & Tools */}
            <RoomSecondLayerDrawer
                open={secondLayerTab !== null}
                onClose={() => setSecondLayerTab(null)}
                title="میز کار لایهٔ دوم رصدخانه"
                subtitle="ثبت بازخورد، تفکیک خلاصه عمومی والد از یادداشت محرمانه و تنظیم برنامه"
            >
                <div className="space-y-5">
                    <div className="flex flex-wrap gap-2 border-b border-[#0B2F22]/20 pb-3">
                        <button
                            type="button"
                            onClick={() => setSecondLayerTab('feedback')}
                            className={`min-h-[38px] cursor-pointer rounded-xl px-4 text-xs font-black ${
                                secondLayerTab === 'feedback'
                                    ? 'border-[1.5px] border-[#C9652B] bg-[#0B2F22] text-[#FAF8F2]'
                                    : 'border border-[#0B2F22]/30 bg-white text-[#0B261C]'
                            }`}
                        >
                            صف بازخوردها ({formatNumber(pending_feedback_items.length)})
                        </button>
                        <button
                            type="button"
                            onClick={() => setSecondLayerTab('sessions')}
                            className={`min-h-[38px] cursor-pointer rounded-xl px-4 text-xs font-black ${
                                secondLayerTab === 'sessions'
                                    ? 'border-[1.5px] border-[#C9652B] bg-[#0B2F22] text-[#FAF8F2]'
                                    : 'border border-[#0B2F22]/30 bg-white text-[#0B261C]'
                            }`}
                        >
                            جلسه‌های نزدیک ({formatNumber(sessions.length)})
                        </button>
                        <button
                            type="button"
                            onClick={() => setSecondLayerTab('tools')}
                            className={`min-h-[38px] cursor-pointer rounded-xl px-4 text-xs font-black ${
                                secondLayerTab === 'tools'
                                    ? 'border-[1.5px] border-[#C9652B] bg-[#0B2F22] text-[#FAF8F2]'
                                    : 'border border-[#0B2F22]/30 bg-white text-[#0B261C]'
                            }`}
                        >
                            هدف‌ها و زمان‌های آزاد
                        </button>
                    </div>

                    {secondLayerTab === 'feedback' && (
                        <section id="feedback-queue" data-testid="coach-feedback-queue" className="space-y-3">
                            {feedbackNotice && (
                                <p
                                    role="status"
                                    className="mansion-action-confirm flex items-center gap-2 rounded-xl border border-[#C9652B]/40 bg-[#FDF2EC] px-3.5 py-2.5 text-xs font-extrabold text-[#0B261C]"
                                >
                                    <CheckCircle2 className="size-4 shrink-0 text-[#C9652B]" aria-hidden />
                                    <span>{feedbackNotice}</span>
                                </p>
                            )}

                            {pending_feedback_items.length > 0 ? (
                                pending_feedback_items.map((item) => (
                                    <div
                                        key={item.id}
                                        data-testid={`coach-feedback-item-${item.id}`}
                                        className="rounded-xl border border-[#0B2F22]/25 bg-white p-4"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <strong className="text-xs font-black text-[#0B261C] md:text-sm">
                                                {item.studentName} — {item.title}
                                            </strong>
                                            <span className="text-[11px] font-bold text-[#163829]">
                                                مرحله {formatNumber(item.stageNumber)} · {item.submittedAt}
                                            </span>
                                        </div>
                                        <p className="mt-2 text-xs font-medium leading-6 text-[#0B261C]">
                                            {item.content}
                                        </p>
                                        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                                            <input
                                                type="text"
                                                value={feedbackDrafts[item.id] ?? ''}
                                                onChange={(e) =>
                                                    setFeedbackDrafts((prev) => ({
                                                        ...prev,
                                                        [item.id]: e.target.value,
                                                    }))
                                                }
                                                placeholder="یادداشت راهنما و بازخورد آرام برای دانش‌آموز..."
                                                className="min-h-[40px] flex-1 rounded-xl border border-[#0B2F22]/30 bg-white px-3 text-xs font-bold text-[#0B261C]"
                                            />
                                            <button
                                                type="button"
                                                disabled={
                                                    savingFeedbackId === item.id ||
                                                    !(feedbackDrafts[item.id] ?? '').trim()
                                                }
                                                onClick={() => submitQuickFeedback(item)}
                                                className="roshd-btn-emerald-cartouche inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-black"
                                            >
                                                <MessageSquare className="size-3.5" aria-hidden />
                                                <span>ثبت بازخورد</span>
                                            </button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="rounded-xl border border-dashed border-[#0B2F22]/30 bg-white px-4 py-8 text-center text-xs font-bold text-[#163829]">
                                    همه تمرین‌های ارسال‌شده تا این لحظه بررسی شده‌اند.
                                </div>
                            )}
                        </section>
                    )}

                    {secondLayerTab === 'sessions' && (
                        <section id="sessions" data-testid="coach-sessions-queue" className="space-y-3">
                            {sessions.length > 0 ? (
                                sessions.map((session) => {
                                    const draft = getDraft(session);
                                    const isExpanded = expandedSessionId === session.id;
                                    return (
                                        <div
                                            key={session.id}
                                            className="rounded-xl border border-[#C89A54]/35 bg-white p-4"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-3">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setExpandedSessionId(isExpanded ? null : session.id)
                                                    }
                                                    className="min-w-0 flex-1 cursor-pointer text-right"
                                                >
                                                    <h4 className="text-xs font-black text-[#1C2A22] md:text-sm">
                                                        {session.student ?? 'دانش‌آموز'} —{' '}
                                                        {session.title || 'جلسه کوچینگ'}
                                                    </h4>
                                                    <p className="mt-1 flex items-center gap-2 text-[11px] text-[#2F4639]">
                                                        <Clock3 className="size-3.5 text-[#C9652B]" aria-hidden />
                                                        <span>
                                                            {formatDate(session.scheduled_at)} ·{' '}
                                                            {formatDuration(session.duration_minutes)}
                                                        </span>
                                                    </p>
                                                </button>

                                                <div className="flex items-center gap-2">
                                                    <span className="text-[11px] font-black text-[#15543A]">
                                                        {session.status === 'completed'
                                                            ? 'تکمیل شده'
                                                            : session.status === 'confirmed'
                                                              ? 'تأیید شده'
                                                              : session.status === 'cancelled'
                                                                ? 'لغو شده'
                                                                : 'در انتظار'}
                                                    </span>
                                                    {session.meeting_link && (
                                                        <a
                                                            href={session.meeting_link}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="inline-flex items-center gap-1 text-[11px] font-black text-[#15543A]"
                                                        >
                                                            <span>لینک</span>
                                                            <ExternalLink className="size-3" aria-hidden />
                                                        </a>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setExpandedSessionId(
                                                                isExpanded ? null : session.id
                                                            )
                                                        }
                                                        className="min-h-[34px] cursor-pointer rounded-lg border border-[#C89A54]/45 bg-[#FAF9F5] px-2.5 text-[11px] font-bold text-[#1C2A22]"
                                                    >
                                                        {isExpanded ? 'بستن' : 'یادداشت و وضعیت'}
                                                    </button>
                                                </div>
                                            </div>

                                            {isExpanded && (
                                                <div className="mt-4 space-y-3 border-t border-[#C89A54]/25 pt-3">
                                                    <div>
                                                        <label className="mb-1 block text-[11px] font-bold text-[#2F4639]">
                                                            لینک جلسه
                                                        </label>
                                                        <input
                                                            dir="ltr"
                                                            value={draft.meeting_link}
                                                            onChange={(e) =>
                                                                setDraftField(
                                                                    session,
                                                                    'meeting_link',
                                                                    e.target.value
                                                                )
                                                            }
                                                            placeholder="#demo-coaching-session"
                                                            className="min-h-[40px] w-full rounded-xl border border-[#C89A54]/45 bg-[#FAF9F5] px-3 py-2 font-mono text-xs text-[#1C2A22]"
                                                        />
                                                    </div>

                                                    <div>
                                                        <label className="mb-1 block text-[11px] font-black text-[#15543A]">
                                                            خلاصه قابل مشاهده برای والدین
                                                        </label>
                                                        <textarea
                                                            rows={2}
                                                            value={draft.public_summary}
                                                            onChange={(e) =>
                                                                setDraftField(
                                                                    session,
                                                                    'public_summary',
                                                                    e.target.value
                                                                )
                                                            }
                                                            placeholder="این خلاصه در گزارش والدین نمایش داده می‌شود..."
                                                            className="w-full rounded-xl border border-[#15543A]/35 bg-[#FAF9F5] px-3 py-2 text-xs leading-6 text-[#1C2A22]"
                                                        />
                                                    </div>

                                                    <div>
                                                        <label className="mb-1 flex items-center gap-1.5 text-[11px] font-black text-[#C9652B]">
                                                            <Lock className="size-3.5" aria-hidden />
                                                            <span>
                                                                یادداشت محرمانه (فقط کوچ — مخفی از والد)
                                                            </span>
                                                        </label>
                                                        <textarea
                                                            rows={2}
                                                            value={draft.confidential_report}
                                                            onChange={(e) =>
                                                                setDraftField(
                                                                    session,
                                                                    'confidential_report',
                                                                    e.target.value
                                                                )
                                                            }
                                                            placeholder="مشاهدات محرمانه کوچ..."
                                                            className="w-full rounded-xl border border-[#C9652B]/40 bg-[#FAF9F5] px-3 py-2 text-xs leading-6 text-[#1C2A22]"
                                                        />
                                                    </div>

                                                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                                        <button
                                                            type="button"
                                                            onClick={() => saveSession(session)}
                                                            className="roshd-btn-emerald-cartouche inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-black"
                                                        >
                                                            <Save className="size-3.5" aria-hidden />
                                                            <span>ذخیره گزارش</span>
                                                        </button>

                                                        <div className="flex flex-wrap gap-2">
                                                            {session.status !== 'confirmed' && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        saveSession(session, 'confirmed')
                                                                    }
                                                                    className="min-h-[36px] cursor-pointer rounded-lg border border-[#C89A54]/45 bg-white px-3 text-[11px] font-black text-[#15543A]"
                                                                >
                                                                    تأیید جلسه
                                                                </button>
                                                            )}
                                                            {session.status !== 'completed' && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        saveSession(session, 'completed')
                                                                    }
                                                                    className="min-h-[36px] cursor-pointer rounded-lg border border-[#15543A]/40 bg-[#15543A]/15 px-3 text-[11px] font-black text-[#15543A]"
                                                                >
                                                                    ثبت اتمام
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="rounded-xl border border-dashed border-[#C89A54]/45 bg-white p-8 text-center text-xs font-bold text-[#2F4639]">
                                    جلسه‌ای برای نمایش ثبت نشده است.
                                </div>
                            )}
                        </section>
                    )}

                    {secondLayerTab === 'tools' && (
                        <div className="grid gap-5 md:grid-cols-2">
                            <div id="availability" className="space-y-3">
                                <h4 className="text-xs font-black text-[#1C2A22]">زمان‌های آزاد رزرو</h4>
                                <form
                                    className="grid gap-2 rounded-xl border border-[#C89A54]/35 bg-white p-3"
                                    onSubmit={(event) => {
                                        event.preventDefault();
                                        slotForm.post('/panel/coach/availability', {
                                            preserveScroll: true,
                                            onSuccess: () => slotForm.reset('available_date'),
                                        });
                                    }}
                                >
                                    <input
                                        type="date"
                                        value={slotForm.data.available_date}
                                        onChange={(e) =>
                                            slotForm.setData('available_date', e.target.value)
                                        }
                                        className="min-h-[38px] rounded-xl border border-[#C89A54]/40 bg-[#FAF9F5] px-3 text-xs text-[#1C2A22]"
                                    />
                                    <div className="grid grid-cols-2 gap-2">
                                        <input
                                            type="time"
                                            value={slotForm.data.start_time}
                                            onChange={(e) =>
                                                slotForm.setData('start_time', e.target.value)
                                            }
                                            className="min-h-[38px] rounded-xl border border-[#C89A54]/40 bg-[#FAF9F5] px-3 text-xs text-[#1C2A22]"
                                        />
                                        <input
                                            type="time"
                                            value={slotForm.data.end_time}
                                            onChange={(e) =>
                                                slotForm.setData('end_time', e.target.value)
                                            }
                                            className="min-h-[38px] rounded-xl border border-[#C89A54]/40 bg-[#FAF9F5] px-3 text-xs text-[#1C2A22]"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={slotForm.processing}
                                        className="roshd-btn-emerald-cartouche min-h-[38px] cursor-pointer rounded-xl px-3 text-xs font-black"
                                    >
                                        افزودن زمان آزاد
                                    </button>
                                </form>

                                <div className="space-y-2">
                                    {availability.map((slot) => (
                                        <div
                                            key={slot.id}
                                            className="flex items-center justify-between rounded-xl border border-[#C89A54]/35 bg-white px-3 py-2 text-xs font-bold text-[#1C2A22]"
                                        >
                                            <span>
                                                {slot.date} · {slot.start_time} تا {slot.end_time}
                                            </span>
                                            {slot.is_booked ? (
                                                <span className="text-[#C9652B]">رزرو شده</span>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        router.delete(
                                                            `/panel/coach/availability/${slot.id}`
                                                        )
                                                    }
                                                    className="cursor-pointer text-red-600"
                                                    aria-label="حذف زمان"
                                                >
                                                    <Trash2 className="size-3.5" aria-hidden />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div id="goals" className="space-y-3">
                                <h4 className="text-xs font-black text-[#1C2A22]">
                                    هدف‌های رشد دانش‌آموزان
                                </h4>
                                {students.length > 0 && (
                                    <form
                                        className="flex flex-col gap-2 rounded-xl border border-[#C89A54]/35 bg-white p-3"
                                        onSubmit={(event) => {
                                            event.preventDefault();
                                            goalForm.post('/panel/coach/goals', {
                                                preserveScroll: true,
                                                onSuccess: () => goalForm.reset('title'),
                                            });
                                        }}
                                    >
                                        <select
                                            value={goalForm.data.student_id}
                                            onChange={(e) =>
                                                goalForm.setData('student_id', e.target.value)
                                            }
                                            className="min-h-[38px] rounded-xl border border-[#C89A54]/40 bg-[#FAF9F5] px-3 text-xs text-[#1C2A22]"
                                        >
                                            {students.map((student) => (
                                                <option key={student.id} value={student.id}>
                                                    {student.name}
                                                </option>
                                            ))}
                                        </select>
                                        <input
                                            value={goalForm.data.title}
                                            onChange={(e) =>
                                                goalForm.setData('title', e.target.value)
                                            }
                                            placeholder="عنوان هدف رشد"
                                            className="min-h-[38px] rounded-xl border border-[#C89A54]/40 bg-[#FAF9F5] px-3 text-xs text-[#1C2A22]"
                                        />
                                        <button
                                            type="submit"
                                            disabled={goalForm.processing}
                                            className="roshd-btn-emerald-cartouche min-h-[38px] cursor-pointer rounded-xl px-3 text-xs font-black"
                                        >
                                            ثبت هدف
                                        </button>
                                    </form>
                                )}

                                <div className="space-y-2">
                                    {goals.map((goal) => (
                                        <div
                                            key={goal.id}
                                            className="flex items-start justify-between gap-2 rounded-xl border border-[#C89A54]/35 bg-white p-3"
                                        >
                                            <div>
                                                <strong className="block text-xs font-black text-[#1C2A22]">
                                                    {goal.title}
                                                </strong>
                                                <span className="text-[11px] text-[#2F4639]">
                                                    {goal.student} · {goal.completed_tasks}/
                                                    {goal.total_tasks} مورد
                                                </span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    router.patch(`/panel/coach/goals/${goal.id}`, {
                                                        status:
                                                            goal.status === 'achieved'
                                                                ? 'in_progress'
                                                                : 'achieved',
                                                    })
                                                }
                                                className="cursor-pointer rounded-lg border border-[#C89A54]/45 bg-[#FAF9F5] px-2.5 py-1 text-[10px] font-black text-[#15543A]"
                                            >
                                                {goal.status === 'achieved'
                                                    ? 'تکمیل شد'
                                                    : 'ثبت دستاورد'}
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                {goals.length > 0 && (
                                    <form
                                        className="flex flex-col gap-2 rounded-xl border border-dashed border-[#C89A54]/45 bg-white p-3"
                                        onSubmit={(event) => {
                                            event.preventDefault();
                                            taskForm.post('/panel/coach/tasks', {
                                                preserveScroll: true,
                                                onSuccess: () => taskForm.reset('title'),
                                            });
                                        }}
                                    >
                                        <select
                                            value={taskForm.data.goal_id}
                                            onChange={(e) =>
                                                taskForm.setData('goal_id', e.target.value)
                                            }
                                            className="min-h-[36px] rounded-lg border border-[#C89A54]/40 bg-[#FAF9F5] px-2.5 text-xs text-[#1C2A22]"
                                        >
                                            {goals.map((g) => (
                                                <option key={g.id} value={g.id}>
                                                    {g.title}
                                                </option>
                                            ))}
                                        </select>
                                        <input
                                            value={taskForm.data.title}
                                            onChange={(e) =>
                                                taskForm.setData('title', e.target.value)
                                            }
                                            placeholder="اقدامک بعدی..."
                                            className="min-h-[36px] rounded-lg border border-[#C89A54]/40 bg-[#FAF9F5] px-2.5 text-xs text-[#1C2A22]"
                                        />
                                        <button
                                            type="submit"
                                            className="roshd-btn-copper-cartouche min-h-[36px] cursor-pointer rounded-lg px-3 text-xs font-black"
                                        >
                                            افزودن اقدامک
                                        </button>
                                    </form>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </RoomSecondLayerDrawer>
        </MansionShell>
    );
}

CoachDashboard.layout = (page: ReactNode) => page;
