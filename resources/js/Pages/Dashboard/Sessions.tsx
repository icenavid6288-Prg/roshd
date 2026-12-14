import { Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarDays,
    CheckCircle2,
    Clock3,
    ExternalLink,
    HeartHandshake,
    MapPin,
    Radio,
    Smartphone,
    Video,
} from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import UserDashboardLayout from '@/Layouts/UserDashboardLayout';
import { formatDate, formatDuration, formatNumber } from '@/lib/format';
import {
    ATTENDANCE_STATUS_META,
    type AttendanceRecord,
    type AttendanceSummary,
    type UnifiedScheduleItem,
    type UnifiedScheduleType,
} from '@/lib/curriculum';
import type { PageProps } from '@/types';

interface Session {
    id: number;
    title?: string | null;
    scheduled_at?: string | null;
    duration_minutes: number;
    status: string;
    meeting_link?: string | null;
    is_demo_url?: boolean;
    platform?: string | null;
    platform_label?: string | null;
    room_code?: string | null;
    coach?: string | null;
    can_cancel?: boolean;
    public_summary?: string | null;
}

const statusLabels: Record<string, string> = {
    pending: 'در انتظار تأیید',
    confirmed: 'تأیید شده و آماده ورود',
    completed: 'برگزار شده',
    cancelled: 'لغو شده',
};

const filterTabs: Array<{ value: 'all' | UnifiedScheduleType; label: string }> = [
    { value: 'all', label: 'همه برنامه‌ها' },
    { value: 'in_person_class', label: 'کلاس حضوری' },
    { value: 'webinar', label: 'وبینار آنلاین' },
    { value: 'seminar', label: 'سمینار' },
    { value: 'assignment_deadline', label: 'ددلاین تکلیف' },
    { value: 'coaching', label: 'کوچینگ فردی' },
];

export default function DashboardSessions() {
    const {
        sessions = [],
        unified_schedule = [],
        attendance_records = [],
        attendance_summary,
    } = usePage<
        PageProps & {
            sessions: Session[];
            unified_schedule?: UnifiedScheduleItem[];
            attendance_records?: AttendanceRecord[];
            attendance_summary?: AttendanceSummary;
        }
    >().props;

    const [activeFilter, setActiveFilter] = useState<'all' | UnifiedScheduleType>('all');

    const filteredSchedule = useMemo(() => {
        if (activeFilter === 'all') return unified_schedule;
        return unified_schedule.filter((item) => item.type === activeFilter);
    }, [unified_schedule, activeFilter]);

    return (
        <UserDashboardLayout>
            <div className="mx-auto flex max-w-6xl flex-col gap-7">
                <header className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="dashboard-eyebrow">
                                <span /> برنامه زمان‌بندی یکپارچه و حضور و غیاب
                            </span>
                            <span className="rounded-lg bg-amber-100 px-2 py-0.5 text-[10px] font-black text-amber-800">
                                داده آزمایشی
                            </span>
                        </div>
                        <h2 className="mt-2 text-2xl font-black text-navy dark:text-white">
                            تقویم آموزشی، جلسات کوچینگ و حضور و غیاب
                        </h2>
                        <p className="mt-2 text-sm leading-7 text-navy/60 dark:text-white/60">
                            کلاس‌های حضوری، وبینارها، سمینارها، ددلاین تکالیف و جلسات کوچینگ در یک نمای واحد.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                            href="/mobile-app?screen=sessions"
                            className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-black text-emerald-700 transition hover:bg-emerald-500/20 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                        >
                            <Smartphone className="size-4" />
                            مشاهده در پیش‌نمایش اپ موبایل
                        </Link>
                        <Link
                            href="/coaching"
                            className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-xs font-black text-white shadow-glow hover:bg-brand-600"
                        >
                            رزرو جلسه کوچینگ جدید
                            <ArrowLeft className="size-4" />
                        </Link>
                    </div>
                </header>

                {attendance_summary && (
                    <section className="mansion-parchment-surface rounded-3xl p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h3 className="text-base font-black text-[#13221A]">
                                    وضعیت حضور و غیاب چهارگانه (نرخ حضور: {formatNumber(attendance_summary.attendanceRate)}٪)
                                </h3>
                                <p className="text-xs text-[#445C4F]">
                                    ثبت‌شده توسط مدرس دوره · به‌روزرسانی مستقیم از پنل مدرس
                                </p>
                            </div>
                        </div>
                        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {(
                                [
                                    ['present_in_person', attendance_summary.present_in_person],
                                    ['present_online', attendance_summary.present_online],
                                    ['late', attendance_summary.late],
                                    ['absent', attendance_summary.absent],
                                ] as const
                            ).map(([statusKey, count]) => {
                                const meta = ATTENDANCE_STATUS_META[statusKey];
                                return (
                                    <div
                                        key={statusKey}
                                        className="rounded-2xl border border-[#0B2F22]/10 bg-[#FAF8F2] p-3.5"
                                    >
                                        <span className={`inline-flex rounded-lg px-2 py-0.5 text-[11px] font-black ${meta.badgeClass}`}>
                                            {meta.label}
                                        </span>
                                        <div className="mt-2 text-2xl font-black text-[#13221A]">
                                            {formatNumber(count)} <span className="text-xs font-bold text-[#445C4F]">جلسه</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {attendance_records.length > 0 && (
                            <div className="mt-4 overflow-x-auto rounded-2xl border border-[#0B2F22]/12">
                                <table className="w-full min-w-[34rem] border-collapse text-right text-xs">
                                    <thead className="border-b border-[#0B2F22]/12 bg-[#F3F0E6] font-black text-[#0B2F22]">
                                        <tr>
                                            <th className="px-4 py-3">جلسه</th>
                                            <th className="px-4 py-3">تاریخ</th>
                                            <th className="px-4 py-3">وضعیت</th>
                                            <th className="px-4 py-3">توضیح مدرس</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#0B2F22]/10 bg-white text-[#13221A]">
                                        {attendance_records.map((rec) => {
                                            const meta = ATTENDANCE_STATUS_META[rec.status];
                                            return (
                                                <tr key={rec.id} className="hover:bg-[#FAF8F2]">
                                                    <td className="px-4 py-3 font-black text-[#13221A]">{rec.sessionTitle}</td>
                                                    <td className="px-4 py-3 text-[#445C4F]">{rec.dateLabel}</td>
                                                    <td className="px-4 py-3">
                                                        <span className={`inline-flex rounded-lg px-2 py-0.5 text-[11px] font-black ${meta.badgeClass}`}>
                                                            {meta.label}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-[#445C4F]">{rec.note || '—'}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                )}

                {unified_schedule.length > 0 && (
                    <section className="rounded-3xl border border-navy/8 bg-white/90 p-5 shadow-soft dark:border-white/10 dark:bg-[#10261d]/90">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h3 className="text-base font-black text-navy dark:text-white">
                                    برنامه زمان‌بندی یکپارچه ۱۲ مرحله، رویدادها و ددلاین‌ها
                                </h3>
                                <p className="text-xs text-navy/50 dark:text-white/55">
                                    کلاس حضوری، وبینار، سمینار، تحویل تکلیف و کوچینگ
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {filterTabs.map((tab) => (
                                    <button
                                        key={tab.value}
                                        type="button"
                                        onClick={() => setActiveFilter(tab.value)}
                                        className={`rounded-xl px-3 py-1.5 text-xs font-black transition cursor-pointer ${
                                            activeFilter === tab.value
                                                ? 'bg-brand-600 text-white'
                                                : 'bg-soft-gray text-navy/65 hover:bg-brand-50 dark:bg-white/10 dark:text-white/75'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="mt-4 grid gap-3 md:grid-cols-2">
                            {filteredSchedule.map((item) => (
                                <article
                                    key={item.id}
                                    className="flex flex-col justify-between gap-3 rounded-2xl border border-navy/8 bg-soft-gray/35 p-4 dark:border-white/10 dark:bg-white/5"
                                >
                                    <div>
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span className="rounded-lg bg-brand-50 px-2.5 py-0.5 text-[11px] font-black text-brand-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                                                {item.typeLabel}
                                            </span>
                                            <div className="flex items-center gap-1.5">
                                                {item.isDemoUrl && (
                                                    <span className="rounded-lg bg-amber-100 px-2 py-0.5 text-[10px] font-black text-amber-800">
                                                        آدرس آزمایشی
                                                    </span>
                                                )}
                                                <span className="text-[11px] font-bold text-navy/50 dark:text-white/60">
                                                    {item.dateLabel} · {item.timeLabel}
                                                </span>
                                            </div>
                                        </div>
                                        <h4 className="mt-2 text-sm font-black text-navy dark:text-white">
                                            {item.title}
                                        </h4>
                                        <p className="mt-1 text-xs text-navy/60 dark:text-white/65">
                                            {item.subtitle}
                                        </p>
                                        <div className="mt-2 flex items-center gap-1.5 text-[11px] font-bold text-navy/55 dark:text-white/60">
                                            <MapPin className="size-3.5 text-brand-600 dark:text-emerald-300" />
                                            <span>{item.locationOrPlatform}</span>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-navy/5 pt-2.5 dark:border-white/10">
                                        {item.actionUrl && (
                                            item.actionUrl.startsWith('/') ? (
                                                <Link
                                                    href={item.actionUrl}
                                                    className="inline-flex items-center gap-1 rounded-xl bg-brand-600 px-3 py-1.5 text-[11px] font-black text-white"
                                                >
                                                    <span>مشاهده در پنل آموزش</span>
                                                    <ArrowLeft className="size-3.5" />
                                                </Link>
                                            ) : (
                                                <a
                                                    href={item.actionUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-black text-white"
                                                >
                                                    <span>ورود به جلسه (آدرس آزمایشی)</span>
                                                    <ExternalLink className="size-3" />
                                                </a>
                                            )
                                        )}
                                        {item.recordingUrl && (
                                            <a
                                                href={item.recordingUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1 rounded-xl border border-navy/10 px-3 py-1.5 text-[11px] font-bold text-navy/70 dark:border-white/15 dark:text-white/75"
                                            >
                                                <Video className="size-3" />
                                                <span>آرشیو ویدئو (آدرس آزمایشی)</span>
                                            </a>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    </section>
                )}

                <section className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-lg font-black text-navy dark:text-white">
                            جلسات کوچینگ اختصاصی شما
                        </h3>
                        <span className="rounded-lg bg-amber-100 px-2 py-0.5 text-[10px] font-black text-amber-800">
                            داده آزمایشی
                        </span>
                    </div>
                    {sessions.length > 0 ? (
                        sessions.map((session) => (
                            <article
                                key={session.id}
                                className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-navy/8 bg-white/90 p-5 shadow-soft transition hover:border-brand-500/40 dark:border-white/10 dark:bg-[#10261d]/90"
                            >
                                <div className="flex min-w-0 flex-1 items-start gap-4">
                                    <span className="flex size-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/15 to-teal-500/10 text-emerald-700 ring-1 ring-emerald-500/25 dark:from-emerald-400/20 dark:to-teal-500/10 dark:text-emerald-300">
                                        <Video className="size-6" />
                                        <span className="mt-1 text-[0.6rem] font-black">کوچینگ</span>
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[0.65rem] font-black text-amber-800">
                                                <Radio className="size-3" />
                                                {session.is_demo_url ? 'آدرس آزمایشی' : 'همگام با سیستم'}
                                            </span>
                                            {session.platform_label && (
                                                <span className="rounded-full bg-sky-500/10 px-2.5 py-0.5 text-[0.65rem] font-black text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
                                                    بستر: {session.platform_label}
                                                </span>
                                            )}
                                            {session.room_code && (
                                                <span className="rounded-full bg-brand-50 px-2.5 py-0.5 font-mono text-[0.65rem] font-bold text-brand-700">
                                                    کد اتاق: {session.room_code}
                                                </span>
                                            )}
                                        </div>

                                        <h3 className="mt-2 text-base font-black text-navy dark:text-white">
                                            {session.title ?? `جلسه تخصصی با ${session.coach ?? 'دکتر علیرضا بیدی'}`}
                                        </h3>

                                        <p className="mt-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                                            کوچ و راهبر: {session.coach ?? 'دکتر علیرضا بیدی'}
                                        </p>

                                        {session.public_summary && (
                                            <p className="mt-2 rounded-xl bg-soft-gray/50 px-3 py-2 text-xs leading-6 text-navy/75 dark:bg-white/5 dark:text-white/75">
                                                خلاصه جلسه: {session.public_summary}
                                            </p>
                                        )}

                                        <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs font-bold text-navy/55 dark:text-white/60">
                                            <span className="flex items-center gap-1.5">
                                                <CalendarDays className="size-3.5 text-brand-600 dark:text-brand-300" />
                                                {formatDate(session.scheduled_at)}
                                            </span>
                                            <span className="flex items-center gap-1.5">
                                                <Clock3 className="size-3.5 text-brand-600 dark:text-brand-300" />
                                                {formatDuration(session.duration_minutes)}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2.5">
                                    <span className="flex items-center gap-1 rounded-xl bg-brand-50 px-3 py-2 text-xs font-black text-brand-700 dark:bg-white/10 dark:text-emerald-300">
                                        <CheckCircle2 className="size-3.5" />
                                        {statusLabels[session.status] ?? session.status}
                                    </span>

                                    {session.meeting_link && (
                                        <a
                                            href={session.meeting_link}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2.5 text-xs font-black text-white shadow-md shadow-emerald-600/20 transition hover:brightness-110"
                                        >
                                            <span>ورود به جلسه (آدرس آزمایشی)</span>
                                            <ExternalLink className="size-3.5" />
                                        </a>
                                    )}

                                    {session.can_cancel && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                router.post(`/dashboard/sessions/${session.id}/cancel`)
                                            }
                                            className="rounded-xl bg-red-50 px-3 py-2 text-xs font-black text-red-600 dark:bg-red-500/15 dark:text-red-300"
                                        >
                                            لغو جلسه
                                        </button>
                                    )}
                                </div>
                            </article>
                        ))
                    ) : (
                        <div className="rounded-2xl border border-dashed border-brand-200 bg-white/55 px-5 py-14 text-center dark:border-white/15 dark:bg-white/5">
                            <HeartHandshake className="mx-auto size-8 text-brand-500" />
                            <p className="mt-3 text-sm font-bold text-navy/50 dark:text-white/60">
                                هنوز جلسه‌ای برای شما رزرو نشده است.
                            </p>
                            <Link
                                href="/coaching"
                                className="mt-3 inline-flex items-center gap-1 text-xs font-black text-brand-700 dark:text-emerald-300"
                            >
                                مشاهده کوچ‌ها <ArrowLeft className="size-3.5" />
                            </Link>
                        </div>
                    )}
                </section>
            </div>
        </UserDashboardLayout>
    );
}

DashboardSessions.layout = (page: ReactNode) => page;
