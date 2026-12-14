import { Head, Link, usePage } from '@inertiajs/react';
import { ClipboardList } from 'lucide-react';
import type { ReactNode } from 'react';
import {
    MansionAssignmentRow,
    MansionThresholdHeader,
} from '@/Components/Mansion/DesignSystem';
import DeliverableUploadCard, {
    type DeliverableStageOption,
} from '@/Components/Panel/DeliverableUploadCard';
import UserDashboardLayout from '@/Layouts/UserDashboardLayout';
import {
    DELIVERABLE_STATUS_META,
    normalizeDeliverableStatus,
} from '@/lib/deliverablePipeline';
import { CANONICAL_DEMO_DOOR_STATE } from '@/lib/curriculum';
import { formatDate, formatNumber } from '@/lib/format';
import type { PageProps } from '@/types';

interface Assignment {
    id: number;
    title: string;
    course: string;
    lesson_id?: number | null;
    stage_number?: number;
    course_slug?: string | null;
    status: string;
    status_key?: 'submitted' | 'in_review' | 'graded';
    status_label?: string;
    score?: number | null;
    max_score: number;
    feedback?: string | null;
    next_step?: string | null;
    attachment_name?: string | null;
    attachment_url?: string | null;
    external_url?: string | null;
    submitted_at?: string | null;
    url?: string | null;
}

export default function DashboardAssignments() {
    const page = usePage<
        PageProps & {
            assignments: Assignment[];
            stats?: { pending: number; in_review?: number; graded: number; average_score: number };
            program_progress?: { current_stage_number?: number };
            roadmap_stages?: DeliverableStageOption[];
        }
    >();
    const {
        assignments = [],
        program_progress,
        roadmap_stages = [],
    } = page.props;
    const isFeedbackTab = page.url.includes('tab=feedback');

    const visibleAssignments = isFeedbackTab
        ? assignments.filter((a) => Boolean(a.feedback && a.feedback.trim()))
        : assignments;

    return (
        <UserDashboardLayout>
            <Head title={isFeedbackTab ? 'بازخوردهای مدرس و کوچ' : 'تکلیف‌ها و خروجی‌های من'} />
            <div className="mx-auto flex max-w-5xl flex-col gap-6" data-testid="assignments-page">
                <MansionThresholdHeader
                    eyebrow="کلاس‌ها و خروجی‌ها · کارگاه مسیر (حالت نمایشی)"
                    title={isFeedbackTab ? 'بازخوردهای مدرس و کوچ' : 'تکلیف‌ها و پروندهٔ خروجی‌های من'}
                    subtitle={
                        isFeedbackTab
                            ? 'مرور یادداشت‌ها و قدم‌های بعدی ثبت‌شده روی دست‌ساخته‌های شما.'
                            : 'خروجی هر مرحله را بارگذاری کنید و وضعیت سه‌مرحله‌ای (ارسال‌شده / در حال بررسی / بازخورد داده‌شده) را دنبال کنید.'
                    }
                    actions={
                        <div
                            className="inline-flex rounded-xl border border-[#C89A54]/45 bg-[#061C14]/80 p-1 text-xs font-bold"
                            role="tablist"
                            aria-label="فیلتر تکلیف‌ها و بازخوردها"
                        >
                            <Link
                                href="/dashboard/assignments"
                                data-testid="tab-all-assignments"
                                className={`min-h-[38px] rounded-lg px-3.5 py-2 transition-colors ${
                                    !isFeedbackTab
                                        ? 'bg-[#C9652B] font-black text-[#FAF8F2]'
                                        : 'text-[#D7E2DA] hover:text-[#FAF8F2]'
                                }`}
                            >
                                تکلیف‌ها
                            </Link>
                            <Link
                                href="/dashboard/assignments?tab=feedback"
                                data-testid="tab-feedbacks"
                                className={`min-h-[38px] rounded-lg px-3.5 py-2 transition-colors ${
                                    isFeedbackTab
                                        ? 'bg-[#C9652B] font-black text-[#FAF8F2]'
                                        : 'text-[#D7E2DA] hover:text-[#FAF8F2]'
                                }`}
                            >
                                بازخوردها
                            </Link>
                        </div>
                    }
                />

                {!isFeedbackTab && (
                    <DeliverableUploadCard
                        currentStageNumber={
                            program_progress?.current_stage_number ||
                            CANONICAL_DEMO_DOOR_STATE.currentStageNumber
                        }
                        stages={roadmap_stages}
                        redirectTo="/dashboard/assignments"
                    />
                )}

                <section className="flex flex-col gap-3.5">
                    {visibleAssignments.length > 0 ? (
                        visibleAssignments.map((assignment) => {
                            const statusKey =
                                assignment.status_key ||
                                normalizeDeliverableStatus(assignment.status);
                            const statusMeta = DELIVERABLE_STATUS_META[statusKey];
                            return (
                                <MansionAssignmentRow
                                    key={assignment.id}
                                    title={assignment.title}
                                    subtitle={`${assignment.course}${
                                        assignment.stage_number
                                            ? ` · درِ ${formatNumber(assignment.stage_number)}`
                                            : ''
                                    }${
                                        assignment.submitted_at
                                            ? ` · ارسال ${formatDate(assignment.submitted_at)}`
                                            : ''
                                    }`}
                                    statusLabel={assignment.status_label || statusMeta.label}
                                    statusTone={statusMeta.tone}
                                    scoreText={
                                        statusKey === 'graded' && assignment.score !== null && assignment.score !== undefined
                                            ? `${formatNumber(assignment.score)} از ${formatNumber(assignment.max_score)}`
                                            : undefined
                                    }
                                    feedbackText={assignment.feedback}
                                    nextStepText={assignment.next_step}
                                    attachmentName={assignment.attachment_name}
                                    attachmentUrl={assignment.attachment_url}
                                    externalUrl={assignment.external_url}
                                    actionLabel={statusKey === 'graded' ? 'مشاهده جزئیات' : 'باز کردن مرحله'}
                                    actionHref={assignment.url ?? '/dashboard/assignments'}
                                />
                            );
                        })
                    ) : (
                        <div className="mansion-parchment-surface rounded-2xl border-dashed px-5 py-14 text-center">
                            <ClipboardList className="mx-auto size-9 text-[#15543A]" />
                            <h3 className="mt-3 text-base font-black text-[#13221A]">
                                {isFeedbackTab
                                    ? 'هنوز بازخوردی روی تکالیف ثبت نشده است'
                                    : 'هنوز تکلیفی ارسال نکرده‌اید'}
                            </h3>
                            <p className="mx-auto mt-1.5 max-w-md text-xs leading-6 text-[#445C4F]">
                                پس از ارسال تمرین هر مرحله از دوره و بررسی مدرس، بازخورد و وضعیت آن در این صفحه نمایش داده می‌شود.
                            </p>
                            <Link
                                href="/dashboard/courses"
                                className="mt-4 inline-flex items-center gap-2 text-xs font-black text-[#0B2F22] hover:underline"
                            >
                                رفتن به دوره‌های من ←
                            </Link>
                        </div>
                    )}
                </section>
            </div>
        </UserDashboardLayout>
    );
}

DashboardAssignments.layout = (page: ReactNode) => page;
