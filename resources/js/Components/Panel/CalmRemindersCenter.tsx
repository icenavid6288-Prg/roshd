import { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import {
    Bell,
    CalendarDays,
    Check,
    CheckCircle2,
    ClipboardList,
    MessageSquare,
    SlidersHorizontal,
    Video,
} from 'lucide-react';
import {
    aggregateCalmReminders,
    DEFAULT_IN_APP_REMINDER_PREFERENCES,
    toggleReminderCompletion,
    type CalmReminderCategory,
    type DashboardAssignmentLike,
    type DashboardSessionLike,
    type InAppReminderPreferences,
} from '@/lib/panelExperienceLogic';
import type { UnifiedScheduleItem } from '@/lib/curriculum';

interface CalmRemindersCenterProps {
    unifiedSchedule?: UnifiedScheduleItem[];
    assignments?: DashboardAssignmentLike[];
    sessions?: DashboardSessionLike[];
    initialCompletedIds?: string[];
    initialPreferences?: InAppReminderPreferences;
    compactLimit?: number;
    title?: string;
}

const CATEGORY_ICON_MAP: Record<CalmReminderCategory, typeof CalendarDays> = {
    assignment_deadline: ClipboardList,
    in_person_session: CalendarDays,
    webinar: Video,
    coach_feedback: MessageSquare,
};

export default function CalmRemindersCenter({
    unifiedSchedule = [],
    assignments = [],
    sessions = [],
    initialCompletedIds = [],
    initialPreferences = DEFAULT_IN_APP_REMINDER_PREFERENCES,
    compactLimit,
    title = 'مرکز یادآوری‌های پنل',
}: CalmRemindersCenterProps) {
    const [completedIds, setCompletedIds] = useState<string[]>(initialCompletedIds);
    const [prefs, setPrefs] = useState<InAppReminderPreferences>(initialPreferences);
    const [prefsOpen, setPrefsOpen] = useState(false);
    const [savedStatus, setSavedStatus] = useState<string | null>(null);

    useEffect(() => {
        setCompletedIds(initialCompletedIds);
    }, [initialCompletedIds]);

    useEffect(() => {
        setPrefs(initialPreferences);
    }, [initialPreferences]);

    const allReminders = aggregateCalmReminders({
        unifiedSchedule,
        assignments,
        sessions,
        completedIds,
    });

    const filteredReminders = allReminders.filter((item) => {
        if (item.category === 'assignment_deadline') return prefs.inAppAssignmentDeadlines;
        if (item.category === 'in_person_session' || item.category === 'webinar') {
            return prefs.inAppSessionsAndWebinars;
        }
        if (item.category === 'coach_feedback') return prefs.inAppCoachFeedback;
        return true;
    });

    const visibleReminders =
        typeof compactLimit === 'number'
            ? filteredReminders.slice(0, compactLimit)
            : filteredReminders;

    const persistState = async (
        nextCompletedIds: string[],
        nextPrefs: InAppReminderPreferences
    ) => {
        try {
            await fetch('/api/reminders/preferences', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify({
                    completedReminderIds: nextCompletedIds,
                    inAppReminderPrefs: nextPrefs,
                }),
            });
            setSavedStatus('تنظیمات درون‌پنل ذخیره شد.');
            window.setTimeout(() => setSavedStatus(null), 2600);
        } catch {
            // Keep responsive local state cleanly even on transient network errors
        }
    };

    const handleToggleDone = (id: string) => {
        const nextCompleted = toggleReminderCompletion(completedIds, id);
        setCompletedIds(nextCompleted);
        persistState(nextCompleted, prefs);
    };

    const handleTogglePref = (key: keyof InAppReminderPreferences) => {
        const nextPrefs: InAppReminderPreferences = {
            ...prefs,
            [key]: !prefs[key],
        };
        setPrefs(nextPrefs);
        persistState(completedIds, nextPrefs);
    };

    return (
        <section
            data-testid="calm-reminders-center"
            aria-label={title}
            className="rounded-2xl border border-[#C89A54]/45 bg-[var(--site-surface)] p-5 md:p-6"
        >
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-xl border border-[#C89A54]/60 bg-[#0B2F22] text-[#E2BC7D]">
                        <Bell className="size-4" aria-hidden />
                    </span>
                    <div>
                        <h2 className="text-sm font-black text-[var(--site-text)] md:text-base">
                            {title}
                        </h2>
                        <p className="text-[11px] font-medium text-[var(--site-text-muted)]">
                            تکالیف، جلسات حضوری، وبینارها و بازخورد کوچ
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        data-testid="reminders-inapp-prefs-toggle"
                        aria-expanded={prefsOpen}
                        onClick={() => setPrefsOpen((v) => !v)}
                        className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] px-3 py-1.5 text-xs font-bold text-[var(--site-text)] transition-colors hover:border-[#C89A54] motion-reduce:transition-none"
                    >
                        <SlidersHorizontal className="size-3.5 text-[var(--site-primary-ink)]" aria-hidden />
                        <span>تنظیمات اعلان پنل</span>
                    </button>
                    {typeof compactLimit === 'number' && (
                        <Link
                            href="/dashboard/reminders"
                            className="inline-flex min-h-[38px] items-center rounded-xl px-2.5 text-xs font-black text-[var(--site-primary-ink)] hover:underline"
                        >
                            همه یادآوری‌ها
                        </Link>
                    )}
                </div>
            </div>

            {savedStatus && (
                <p
                    role="status"
                    className="mt-3 text-[11px] font-bold text-[var(--site-primary-ink)]"
                >
                    {savedStatus}
                </p>
            )}

            {prefsOpen && (
                <div
                    data-testid="inapp-notification-settings"
                    className="mt-4 rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] p-4"
                >
                    <p className="mb-3 text-xs font-black text-[var(--site-text)]">
                        ترجیحات نمایش یادآوری در همین پنل
                    </p>
                    <div className="grid gap-2.5 sm:grid-cols-3">
                        <label className="flex min-h-[42px] cursor-pointer items-center justify-between gap-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface)] px-3 py-2 text-xs font-bold text-[var(--site-text)]">
                            <span>مهلت تکلیف در پنل</span>
                            <input
                                type="checkbox"
                                checked={prefs.inAppAssignmentDeadlines}
                                onChange={() => handleTogglePref('inAppAssignmentDeadlines')}
                                className="size-4 accent-[#15543A]"
                            />
                        </label>
                        <label className="flex min-h-[42px] cursor-pointer items-center justify-between gap-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface)] px-3 py-2 text-xs font-bold text-[var(--site-text)]">
                            <span>جلسه حضوری و وبینار در پنل</span>
                            <input
                                type="checkbox"
                                checked={prefs.inAppSessionsAndWebinars}
                                onChange={() => handleTogglePref('inAppSessionsAndWebinars')}
                                className="size-4 accent-[#15543A]"
                            />
                        </label>
                        <label className="flex min-h-[42px] cursor-pointer items-center justify-between gap-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface)] px-3 py-2 text-xs font-bold text-[var(--site-text)]">
                            <span>بازخورد کوچ در پنل</span>
                            <input
                                type="checkbox"
                                checked={prefs.inAppCoachFeedback}
                                onChange={() => handleTogglePref('inAppCoachFeedback')}
                                className="size-4 accent-[#15543A]"
                            />
                        </label>
                    </div>
                </div>
            )}

            <div className="mt-4 space-y-2.5">
                {visibleReminders.length > 0 ? (
                    visibleReminders.map((item) => {
                        const Icon = CATEGORY_ICON_MAP[item.category];
                        return (
                            <div
                                key={item.id}
                                data-testid="calm-reminder-item"
                                data-done={item.isDone ? 'true' : 'false'}
                                className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors motion-reduce:transition-none ${
                                    item.isDone
                                        ? 'border-[var(--site-border)] bg-[var(--site-bg)] opacity-75'
                                        : 'border-[var(--site-border)] bg-[var(--site-card)]'
                                }`}
                            >
                                <div className="flex min-w-0 flex-1 items-start gap-3">
                                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#C89A54]/45 bg-[#0B2F22] text-[#E2BC7D]">
                                        <Icon className="size-4" aria-hidden />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="text-[11px] font-black text-[#C9652B]">
                                                {item.categoryLabel}
                                            </span>
                                            {item.isDone && (
                                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--site-primary-ink)]">
                                                    <CheckCircle2 className="size-3" aria-hidden />
                                                    انجام شد
                                                </span>
                                            )}
                                        </div>
                                        <p
                                            className={`mt-0.5 truncate text-xs font-black text-[var(--site-text)] ${
                                                item.isDone ? 'line-through' : ''
                                            }`}
                                        >
                                            {item.title}
                                        </p>
                                        <p className="mt-0.5 line-clamp-1 text-[11px] text-[var(--site-text-muted)]">
                                            {item.metaLabel}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-2">
                                    <Link
                                        href={item.href}
                                        className="inline-flex min-h-[38px] items-center rounded-xl border border-[var(--site-border)] bg-[var(--site-surface)] px-3 py-1.5 text-xs font-bold text-[var(--site-text)] transition-colors hover:border-[#C89A54] motion-reduce:transition-none"
                                    >
                                        مشاهده
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => handleToggleDone(item.id)}
                                        aria-pressed={item.isDone}
                                        className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none ${
                                            item.isDone
                                                ? 'border-[#15543A]/45 bg-[#15543A]/15 text-[var(--site-primary-ink)]'
                                                : 'border-[#C89A54]/65 bg-[var(--site-surface)] text-[var(--site-primary-ink)] hover:border-[#15543A]'
                                        }`}
                                    >
                                        <Check className="size-3.5" aria-hidden />
                                        <span>انجام شد</span>
                                    </button>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="rounded-xl border border-dashed border-[var(--site-border)] bg-[var(--site-card)] px-4 py-6 text-center text-xs font-bold text-[var(--site-text-muted)]">
                        در این بخش مورد فعالی برای نمایش وجود ندارد.
                    </div>
                )}
            </div>
        </section>
    );
}
