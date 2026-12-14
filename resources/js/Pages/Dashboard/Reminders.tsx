import type { ReactNode } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import UserDashboardLayout from '@/Layouts/UserDashboardLayout';
import CalmRemindersCenter from '@/Components/Panel/CalmRemindersCenter';
import {
    DEFAULT_IN_APP_REMINDER_PREFERENCES,
    type DashboardAssignmentLike,
    type DashboardSessionLike,
    type InAppReminderPreferences,
} from '@/lib/panelExperienceLogic';
import type { UnifiedScheduleItem } from '@/lib/curriculum';
import type { PageProps } from '@/types';

interface RemindersPageProps {
    unified_schedule?: UnifiedScheduleItem[];
    assignments?: DashboardAssignmentLike[];
    sessions?: DashboardSessionLike[];
    completed_reminder_ids?: string[];
    in_app_reminder_prefs?: InAppReminderPreferences;
}

export default function RemindersIndex() {
    const {
        unified_schedule = [],
        assignments = [],
        sessions = [],
        completed_reminder_ids = [],
        in_app_reminder_prefs = DEFAULT_IN_APP_REMINDER_PREFERENCES,
    } = usePage<PageProps & RemindersPageProps>().props;

    return (
        <UserDashboardLayout>
            <Head title="مرکز یادآوری‌های پنل" />
            <div className="mx-auto flex max-w-4xl flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <span className="text-[11px] font-bold text-[var(--site-primary-ink)]">
                            اعلان‌های درون‌پنل
                        </span>
                        <h1 className="mt-0.5 text-xl font-black text-[var(--site-text)] md:text-2xl">
                            مرکز یادآوری‌های آرام
                        </h1>
                        <p className="mt-1 text-xs leading-6 text-[var(--site-text-muted)]">
                            تنها مهلت تکالیف، جلسات حضوری، وبینارها و بازخورد کوچ در همین صفحه جمع‌آوری می‌شوند.
                        </p>
                    </div>
                    <Link
                        href="/dashboard"
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface)] px-4 py-2 text-xs font-bold text-[var(--site-text)] hover:border-[#C89A54]"
                    >
                        <ArrowRight className="size-3.5" aria-hidden />
                        <span>بازگشت به داشبورد</span>
                    </Link>
                </div>

                <CalmRemindersCenter
                    unifiedSchedule={unified_schedule}
                    assignments={assignments}
                    sessions={sessions}
                    initialCompletedIds={completed_reminder_ids}
                    initialPreferences={in_app_reminder_prefs}
                    title="یادآوری‌های فعال شما"
                />
            </div>
        </UserDashboardLayout>
    );
}

RemindersIndex.layout = (page: ReactNode) => page;
