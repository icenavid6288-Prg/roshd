import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    CalendarCheck2,
    CalendarDays,
    ClipboardList,
    GraduationCap,
    Route,
    TrendingUp,
} from 'lucide-react';
import type { ReactNode } from 'react';
import {
    MansionDataTable,
    MansionStatusIndicator,
    MansionSurfaceCard,
    MansionThresholdHeader,
} from '@/Components/Mansion/DesignSystem';
import MansionShell from '@/Components/Mansion/MansionShell';
import {
    ATTENDANCE_STATUS_META,
    type AttendanceRecord,
    type AttendanceSummary,
} from '@/lib/curriculum';
import { formatDate, formatNumber } from '@/lib/format';
import type { PageProps } from '@/types';

interface ChildCourse {
    id: number;
    title?: string | null;
    slug?: string | null;
    thumbnail?: string | null;
    duration_minutes: number;
    progress_percent: number;
    status: string;
}
interface ChildAssignment {
    id: number;
    course?: string | null;
    lesson?: string | null;
    title?: string | null;
    status: string;
    score?: number | null;
    max_score?: number | null;
    feedback?: string | null;
    submitted_at?: string | null;
}
interface ChildQuiz {
    id: number;
    course?: string | null;
    lesson?: string | null;
    title?: string | null;
    score: number;
    passed: boolean;
    submitted_at?: string | null;
}
interface ChildSession {
    id: number;
    coach?: string | null;
    scheduled_at?: string | null;
    duration_minutes?: number | null;
    status: string;
    public_summary?: string | null;
}
interface ChildGoal {
    id: number;
    title: string;
    status: string;
    due_date?: string | null;
    total_tasks: number;
    completed_tasks: number;
}
interface ChildStageSummary {
    stageNumber: number;
    phaseNumber: number;
    phaseTitle: string;
    title: string;
    goal: string;
    deliverable: string;
    progressPercent: number;
    status: string;
    assignmentScore: number | null;
    quizScore: number | null;
    quizPassed: boolean;
}
interface ChildActivity {
    type: string;
    title?: string | null;
    context?: string | null;
    status: string;
    at?: string | null;
}
interface InPersonCourse {
    title?: string | null;
    location?: string | null;
    schedule?: Record<string, unknown> | string[] | string | null;
    progress_percent: number;
}
interface ChildData {
    id: number;
    name?: string | null;
    avatar?: string | null;
    grade?: string | null;
    school?: string | null;
    age?: number | null;
    age_range?: string | null;
    talents?: string[];
    activity: ChildActivity[];
    in_person_courses: InPersonCourse[];
    attendance_summary?: AttendanceSummary;
    attendance_records?: AttendanceRecord[];
    stages?: ChildStageSummary[];
    stats: {
        courses: number;
        completed_courses: number;
        average_progress: number;
        pending_assignments: number;
        certificates: number;
        upcoming_sessions: number;
        active_goals: number;
        attendance_rate?: number;
    };
    courses: ChildCourse[];
    assignments: ChildAssignment[];
    quizzes: ChildQuiz[];
    sessions: ChildSession[];
    goals: ChildGoal[];
}

const goalStatus: Record<string, string> = {
    in_progress: 'در حال انجام',
    pending: 'در انتظار',
    achieved: 'دستاورد ثبت‌شده',
    done: 'انجام‌شده',
};
const sessionStatus: Record<string, string> = {
    pending: 'در انتظار',
    confirmed: 'تأیید شده',
    completed: 'انجام‌شده',
    cancelled: 'لغو شده',
};

export default function ChildReport() {
    const { child } = usePage<PageProps & { child: ChildData }>().props;

    return (
        <MansionShell roomId="parent_veranda" testId="parent-child-report-shell">
            <Head title={`گزارش کامل ${child.name ?? 'فرزند'} · ایوان همراهی`} />

            <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        href="/panel/parent"
                        className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-[#0B2F22]/15 bg-white px-4 py-1.5 text-xs font-black text-[#0B2F22] transition-colors hover:border-[#C9652B]"
                    >
                        <ArrowRight className="size-4 text-[#C9652B]" aria-hidden />
                        <span>بازگشت به ایوان همراهی</span>
                    </Link>
                    <span className="text-xs font-bold text-[#445C4F]">
                        فقط خلاصه عمومی جلسات کوچینگ قابل مشاهده است
                    </span>
                </div>

                {/* Deep Emerald Portal Threshold Header */}
                <MansionThresholdHeader
                    eyebrow={`ایوان همراهی (حالت نمایشی) · گزارش کیفی مسیر ۱۲ مرحله‌ای (${child.age_range || '۱۳ تا ۲۰ سال'})`}
                    title={child.name ?? 'فرزند'}
                    subtitle={
                        [
                            child.grade,
                            child.school,
                            child.age ? `${formatNumber(child.age)} سال` : null,
                        ]
                            .filter(Boolean)
                            .join(' · ') || 'برنامه یک‌ساله رشد'
                    }
                    actions={
                        <div className="flex items-center gap-2 rounded-xl border border-[#C89A54]/40 bg-[#061C14]/65 px-4 py-2.5 text-xs font-bold text-[#E2BC7D]">
                            <GraduationCap className="size-4 text-[#E2BC7D]" aria-hidden />
                            <span>وضعیت جامع مسیر</span>
                        </div>
                    }
                />

                {/* Key Metrics Grid on Crisp Ivory */}
                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                        {
                            label: 'میانگین پیشرفت برنامه',
                            value: `${formatNumber(child.stats.average_progress)}٪`,
                            icon: TrendingUp,
                        },
                        {
                            label: 'نرخ حضور و غیاب',
                            value: `${formatNumber(
                                child.stats.attendance_rate ??
                                    child.attendance_summary?.attendanceRate ??
                                    0
                            )}٪`,
                            icon: CalendarCheck2,
                        },
                        {
                            label: 'تکالیف در انتظار تصحیح',
                            value: child.stats.pending_assignments,
                            icon: ClipboardList,
                        },
                        {
                            label: 'جلسات کوچینگ پیش‌رو',
                            value: child.stats.upcoming_sessions,
                            icon: CalendarDays,
                        },
                    ].map((item) => (
                        <MansionSurfaceCard key={item.label} className="flex items-center gap-4">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#0B2F22]/10 bg-[#F3F0E6] text-[#15543A]">
                                <item.icon className="size-5" aria-hidden />
                            </span>
                            <div>
                                <strong className="block text-xl font-black tabular-nums text-[#13221A]">
                                    {typeof item.value === 'number'
                                        ? formatNumber(item.value)
                                        : item.value}
                                </strong>
                                <span className="text-xs font-bold text-[#445C4F]">
                                    {item.label}
                                </span>
                            </div>
                        </MansionSurfaceCard>
                    ))}
                </section>

                {/* Attendance 4-status Breakdown */}
                {child.attendance_summary && (
                    <MansionSurfaceCard className="rounded-3xl p-5 sm:p-6">
                        <h2 className="text-base font-black text-[#13221A]">
                            گزارش حضور و غیاب فرزندتان (۴ وضعیت)
                        </h2>
                        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {(
                                [
                                    ['present_in_person', child.attendance_summary.present_in_person],
                                    ['present_online', child.attendance_summary.present_online],
                                    ['late', child.attendance_summary.late],
                                    ['absent', child.attendance_summary.absent],
                                ] as const
                            ).map(([key, count]) => {
                                const meta = ATTENDANCE_STATUS_META[key];
                                return (
                                    <div
                                        key={key}
                                        className="rounded-xl border border-[#0B2F22]/10 bg-[#FAF8F2] p-3.5"
                                    >
                                        <span className="block text-xs font-bold text-[#445C4F]">
                                            {meta.label}
                                        </span>
                                        <div className="mt-1.5 text-lg font-black tabular-nums text-[#13221A]">
                                            {formatNumber(count)} جلسه
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </MansionSurfaceCard>
                )}

                {/* 12-Stage Curriculum Progress Grid */}
                {child.stages && child.stages.length > 0 && (
                    <MansionSurfaceCard className="rounded-3xl p-5 sm:p-6">
                        <div className="mb-4">
                            <span className="text-xs font-bold text-[#9E4718]">
                                نقشه پیشرفت ۱۲ مرحله‌ای
                            </span>
                            <h2 className="mt-1 text-xl font-black text-[#13221A]">
                                وضعیت مراحل رشد (فاز ۱ تا ۶)
                            </h2>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {child.stages.map((st) => (
                                <div
                                    key={st.stageNumber}
                                    className="rounded-xl border border-[#0B2F22]/10 bg-[#FAF8F2] p-4"
                                >
                                    <div className="flex items-center justify-between gap-2 text-xs">
                                        <span className="font-bold text-[#9E4718]">
                                            مرحله {formatNumber(st.stageNumber)} · فاز{' '}
                                            {formatNumber(st.phaseNumber)}
                                        </span>
                                        <span className="font-black text-[#15543A]">
                                            {formatNumber(st.progressPercent)}٪
                                        </span>
                                    </div>
                                    <h3 className="mt-2 text-sm font-black text-[#13221A]">
                                        {st.title}
                                    </h3>
                                    <p className="mt-1 line-clamp-2 text-xs text-[#445C4F]">
                                        {st.goal}
                                    </p>
                                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#0B2F22]/10">
                                        <span
                                            className="block h-full rounded-full bg-[#C9652B]"
                                            style={{ width: `${st.progressPercent}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </MansionSurfaceCard>
                )}

                <section className="grid gap-6 lg:grid-cols-2">
                    <MansionSurfaceCard className="rounded-3xl p-5 sm:p-6">
                        <div className="mb-4">
                            <span className="text-xs font-bold text-[#9E4718]">خروجی‌ها و بازخورد کیفی</span>
                            <h2 className="mt-1 text-xl font-black text-[#13221A]">وضعیت خروجی‌ها (بدون رتبه‌بندی)</h2>
                        </div>

                        <MansionDataTable
                            headers={['خروجی / تمرین', 'وضعیت مرور', 'تکمیل مرحله']}
                            isEmpty={child.assignments.length === 0}
                            emptyState={
                                <div className="rounded-2xl border border-dashed border-[#0B2F22]/15 bg-[#FAF8F2] px-4 py-8 text-center text-xs font-bold text-[#445C4F]">
                                    هنوز تکلیفی ارسال نشده است.
                                </div>
                            }
                        >
                            {child.assignments.map((assignment) => (
                                <tr key={assignment.id}>
                                    <td className="px-4 py-3">
                                        <strong className="block text-xs font-black text-[#13221A]">
                                            {assignment.title ?? 'تکلیف'}
                                        </strong>
                                        {assignment.feedback && (
                                            <span className="mt-0.5 block text-[11px] text-[#445C4F]">
                                                بازخورد کوچ: {assignment.feedback}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-xs">
                                        <MansionStatusIndicator
                                            label={
                                                assignment.status === 'graded'
                                                    ? 'تصحیح شده'
                                                    : 'در انتظار تصحیح'
                                            }
                                            tone={
                                                assignment.status === 'graded'
                                                    ? 'emerald'
                                                    : 'copper'
                                            }
                                        />
                                    </td>
                                    <td className="px-4 py-3 text-xs font-bold text-[#15543A]">
                                        {assignment.status === 'graded' ? 'آماده در پروندهٔ آینده' : 'در حال تکمیل'}
                                    </td>
                                </tr>
                            ))}
                        </MansionDataTable>
                    </MansionSurfaceCard>

                    {/* Public Coaching Summary ONLY — zero confidential notes */}
                    <MansionSurfaceCard className="rounded-3xl p-5 sm:p-6">
                        <div className="mb-4">
                            <span className="text-xs font-bold text-[#9E4718]">جلسات کوچینگ</span>
                            <h2 className="mt-1 text-xl font-black text-[#13221A]">
                                خلاصه جلسات کوچینگ و هدف‌ها
                            </h2>
                        </div>
                        <div className="flex flex-col gap-3">
                            {child.sessions.length > 0 ? (
                                child.sessions.map((session) => (
                                    <div
                                        key={session.id}
                                        className="space-y-2 rounded-2xl border border-[#0B2F22]/11 bg-[#FAF8F2] p-4"
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <div className="flex min-w-0 items-center gap-3">
                                                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#0B2F22]/10 bg-white text-[#15543A]">
                                                    <CalendarDays className="size-4" aria-hidden />
                                                </span>
                                                <div className="min-w-0">
                                                    <div className="text-sm font-black text-[#13221A]">
                                                        {session.coach
                                                            ? `جلسه با ${session.coach}`
                                                            : 'جلسه کوچینگ'}
                                                    </div>
                                                    <div className="text-xs font-bold text-[#445C4F]">
                                                        {session.scheduled_at
                                                            ? formatDate(session.scheduled_at)
                                                            : '—'}
                                                    </div>
                                                </div>
                                            </div>
                                            <MansionStatusIndicator
                                                label={sessionStatus[session.status] ?? session.status}
                                                tone={
                                                    session.status === 'completed'
                                                        ? 'emerald'
                                                        : 'amber'
                                                }
                                            />
                                        </div>
                                        {session.public_summary && (
                                            <div className="rounded-xl border border-[#15543A]/12 bg-white px-3 py-2 text-xs leading-6 text-[#13221A]">
                                                <strong className="font-black text-[#15543A]">
                                                    خلاصه قابل مشاهده برای والدین:{' '}
                                                </strong>
                                                {session.public_summary}
                                            </div>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <div className="rounded-2xl border border-dashed border-[#0B2F22]/15 bg-[#FAF8F2] px-5 py-8 text-center text-sm font-bold text-[#445C4F]">
                                    جلسه‌ای ثبت نشده است.
                                </div>
                            )}

                            {child.goals.map((goal) => (
                                <div
                                    key={goal.id}
                                    className="rounded-2xl border border-[#0B2F22]/11 bg-[#FAF8F2] p-4"
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <Route className="size-4 shrink-0 text-[#15543A]" aria-hidden />
                                            <span className="truncate text-sm font-black text-[#13221A]">
                                                {goal.title}
                                            </span>
                                        </div>
                                        <span className="shrink-0 text-xs font-bold text-[#445C4F]">
                                            {goalStatus[goal.status] ?? goal.status}
                                        </span>
                                    </div>
                                    {goal.total_tasks > 0 && (
                                        <div className="mt-3 flex items-center gap-2">
                                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#0B2F22]/10">
                                                <span
                                                    className="block h-full rounded-full bg-[#C9652B]"
                                                    style={{
                                                        width: `${Math.round(
                                                            (goal.completed_tasks / goal.total_tasks) *
                                                                100
                                                        )}%`,
                                                    }}
                                                />
                                            </div>
                                            <span className="text-[0.68rem] font-black text-[#445C4F]">
                                                {formatNumber(goal.completed_tasks)} از{' '}
                                                {formatNumber(goal.total_tasks)}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </MansionSurfaceCard>
                </section>
            </div>
        </MansionShell>
    );
}

ChildReport.layout = (page: ReactNode) => page;
