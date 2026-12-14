import { Link } from '@inertiajs/react';
import { Play, Calendar, Video, Clock, ArrowLeft } from 'lucide-react';
import { AcademyBookIcon, MentorshipArchIcon } from '@/Components/ui/StudioIcons';
import { formatNumber } from '@/lib/format';
import { vibrate } from '@/lib/haptics';

interface NextActionProps {
    session?: {
        id: number;
        scheduled_at?: string | null;
        duration_minutes: number;
        coach?: string | null;
        status: string;
    } | null;
    course?: {
        id: number;
        title: string;
        slug: string;
        thumbnail?: string | null;
        progress_percent: number;
        duration_minutes: number;
    } | null;
}

export default function NextActionCoachingCard({ session, course }: NextActionProps) {
    return (
        <div className="grid gap-6 lg:grid-cols-12">
            {/* Card 1: Upcoming Coaching Session (7 cols) */}
            <div className="catalog-card-calendar relative overflow-hidden p-6 text-[var(--site-text)] lg:col-span-7">
                <div className="relative z-10 flex flex-col justify-between h-full gap-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#C89A54]/60 bg-[#15543A] px-3 py-1 text-xs font-black text-[#FFF5D9]">
                            <Video className="size-3.5 text-[#C89A54]" />
                            جلسه کوچینگ پیش‌رو
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-lg border border-[#C89A54]/55 bg-[var(--site-card)] px-2.5 py-1 text-[0.68rem] font-bold text-[var(--site-accent-ink)]">
                                تأیید شده · آنلاین
                            </span>
                            <Link
                                href="/dashboard/reminders"
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--site-border)] bg-[var(--site-card)] px-2.5 py-1 text-[0.65rem] font-black text-[var(--site-primary-ink)] hover:border-[var(--site-border-strong)] transition-colors"
                                title="تنظیمات یادآوری خودکار پیامکی"
                            >
                                <span>پیامک یادآوری ۱ ساعت قبل فعال</span>
                            </Link>
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center gap-3">
                            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-[#C89A54]/60 bg-[#0B2F22] text-[#C89A54] shadow-sm">
                                <MentorshipArchIcon className="size-6" />
                            </span>
                            <div>
                                <h3 className="text-base font-black text-[var(--site-text)] md:text-lg">
                                    جلسه تحلیل استعدادیابی و هدایت تحصیلی
                                </h3>
                                <p className="text-xs font-bold text-[var(--site-text-muted)]">
                                    کوچینگ اختصاصی با {session?.coach ?? 'دکتر علیرضا بیدی'}
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-bold text-[var(--site-text-muted)]">
                            <div className="flex items-center gap-1.5">
                                <Calendar className="size-4 text-[var(--site-primary-ink)]" />
                                <span>{session?.scheduled_at ?? 'پنج‌شنبه ۱۷ آبان · ساعت ۱۶:۰۰'}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <Clock className="size-4 text-[#C9652B]" />
                                <span>مدت: {formatNumber(session?.duration_minutes ?? 60)} دقیقه</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                        <Link
                            href="/dashboard/sessions"
                            onClick={() => vibrate()}
                            className="roshd-btn-emerald-cartouche inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-5 py-3 text-xs font-black transition-opacity hover:opacity-95"
                        >
                            <Video className="size-4" />
                            ورود به اتاق جلسه تصویری
                        </Link>

                        <Link
                            href="/dashboard/sessions"
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] px-4 py-3 text-xs font-bold text-[var(--site-text)] transition-colors hover:border-[#C9652B]"
                        >
                            مشاهده دستور جلسه و آمادگی
                            <ArrowLeft className="size-3.5" />
                        </Link>
                    </div>
                </div>
            </div>

            {/* Card 2: Resume Last Course (5 cols) */}
            <div className="catalog-card-lesson relative overflow-hidden p-6 lg:col-span-5">
                <div className="flex flex-col justify-between h-full gap-4">
                    <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-xs font-black text-[var(--site-primary-ink)]">
                            <AcademyBookIcon className="size-4" />
                            ادامه یادگیری دوره فعال
                        </span>
                        <span className="rounded-lg border border-[#C89A54]/55 bg-[var(--site-card)] px-2.5 py-0.5 text-xs font-black text-[var(--site-primary-ink)] tabular-nums">
                            {formatNumber(course?.progress_percent ?? 60)}٪ تکمیل
                        </span>
                    </div>

                    <div>
                        <h4 className="text-sm font-black text-[var(--site-text)] md:text-base line-clamp-1">
                            {course?.title ?? 'طراحی مسیر آینده و کشف رسالت فردی نوجوانان'}
                        </h4>
                        <p className="mt-1 text-xs text-[var(--site-text-muted)]">
                            درس جاری: فصل ۱ · خودشناسی و هوش‌های چندگانه گاردنر
                        </p>

                        {/* Progress Bar */}
                        <div className="mt-4">
                            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--site-card)] border border-[var(--site-border)] p-0.5">
                                <div
                                    className="h-full rounded-full bg-gradient-to-l from-[#15543A] to-[#C9652B]"
                                    style={{ width: `${course?.progress_percent ?? 60}%` }}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2 pt-2">
                        <Link
                            href={course ? `/courses/${course.slug}` : '/dashboard/courses'}
                            onClick={() => vibrate()}
                            className="roshd-btn-copper-cartouche inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl py-3 text-xs font-black transition-opacity hover:opacity-95"
                        >
                            <Play className="size-3.5 fill-current" />
                            پخش ویدیو و ادامه درس
                        </Link>
                        <div className="flex items-center justify-between px-1 text-[0.68rem] text-[var(--site-text-muted)]">
                            <span>یادآوری پیامکی استمرار: فردا ۱۸:۰۰</span>
                            <Link href="/dashboard/reminders" className="font-bold text-[var(--site-primary-ink)] hover:underline">
                                تنظیمات یادآور
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
