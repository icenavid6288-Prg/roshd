import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, BookOpen, CalendarDays, CheckCircle2, Clock3, MapPin } from 'lucide-react';
import type { ReactNode } from 'react';
import UserDashboardLayout from '@/Layouts/UserDashboardLayout';
import { formatDuration, formatNumber } from '@/lib/format';
import { separateEnrolledAndDiscoverCourses, type PanelCourseLike } from '@/lib/panelExperienceLogic';
import type { PageProps } from '@/types';

const statusLabels: Record<string, string> = {
    active: 'در حال یادگیری',
    completed: 'تکمیل شده',
    pending: 'در انتظار تأیید',
};

export default function DashboardCourses() {
    const { courses = [] } = usePage<PageProps & { courses: PanelCourseLike[] }>().props;
    const { enrolledCourses } = separateEnrolledAndDiscoverCourses(courses);

    return (
        <UserDashboardLayout>
            <Head title="دوره‌های من" />
            <div className="mx-auto flex max-w-5xl flex-col gap-6" data-testid="my-courses-page">
                <header className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <span className="text-xs font-extrabold text-[#0F4730]">
                            مسیر فعال ثبت‌نام‌شده
                        </span>
                        <h2 className="mt-1 text-xl font-black text-[#0B261C] md:text-2xl">
                            دوره‌های من
                        </h2>
                        <p className="mt-1 text-xs font-bold leading-6 text-[#163829] md:text-sm">
                            دوره‌های فعال شما در این بخش قرار دارد؛ برای مرور فهرست دوره‌های دیگر از صفحه کشف دوره‌ها استفاده کنید.
                        </p>
                    </div>
                    <Link
                        href="/dashboard/discover-courses"
                        data-testid="link-to-discover-courses"
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#0B2F22]/28 bg-white px-3.5 py-2 text-xs font-black text-[#0B261C] hover:border-[#C9652B]"
                    >
                        <span>کشف دوره‌های دیگر</span>
                        <ArrowLeft className="size-3.5 text-[#C9652B]" aria-hidden />
                    </Link>
                </header>

                <section className="space-y-4">
                    {enrolledCourses.length > 0 ? (
                        enrolledCourses.map((course) => {
                            const progress = course.progress_percent ?? 0;
                            return (
                                <article
                                    key={course.id}
                                    data-testid={`enrolled-course-${course.slug}`}
                                    className="mansion-parchment-surface rounded-2xl border border-[#0B2F22]/30 bg-white p-6 text-[#0B261C] md:p-7"
                                >
                                    <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                                        <div className="min-w-0 flex-1 space-y-3">
                                            <div className="flex flex-wrap items-center gap-3 text-xs font-extrabold">
                                                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#15543A]/45 bg-[#EBF5F0] px-3 py-1 text-[#0B261C]">
                                                    <CheckCircle2 className="size-3.5 text-[#0F4730]" aria-hidden />
                                                    {statusLabels[course.status || 'active'] ?? 'در حال یادگیری'}
                                                </span>
                                                {course.is_in_person && (
                                                    <span className="inline-flex items-center gap-1.5 text-[#163829]">
                                                        <MapPin className="size-3.5 text-[#C9652B]" aria-hidden />
                                                        {course.location || 'حضوری + آنلاین'}
                                                    </span>
                                                )}
                                            </div>

                                            <h3 className="text-lg font-black text-[#0B261C] md:text-xl">
                                                {course.title}
                                            </h3>

                                            {course.next_session_label && (
                                                <p className="flex items-center gap-2 text-xs font-bold text-[#163829]">
                                                    <CalendarDays className="size-4 shrink-0 text-[#C9652B]" aria-hidden />
                                                    <span>رویداد / جلسه پیش‌رو: {course.next_session_label}</span>
                                                </p>
                                            )}

                                            <div className="max-w-md pt-1">
                                                <div className="flex items-center justify-between text-xs font-extrabold text-[#163829]">
                                                    <span className="flex items-center gap-1.5">
                                                        <Clock3 className="size-3.5 text-[#0F4730]" aria-hidden />
                                                        {formatDuration(course.duration_minutes ?? 1080)}
                                                    </span>
                                                    <span className="tabular-nums font-black text-[#0B261C]">
                                                        {formatNumber(progress)}٪ تکمیل‌شده
                                                    </span>
                                                </div>
                                                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full border border-[#0B2F22]/25 bg-[#F3F0E6]">
                                                    <span
                                                        className="block h-full rounded-full bg-[#C9652B]"
                                                        style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <Link
                                            href={`/dashboard/courses/${course.slug}/learn`}
                                            data-testid="my-course-continue-btn"
                                            className="roshd-btn-primary inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-black"
                                        >
                                            <span>ادامه یادگیری و مراحل</span>
                                            <ArrowLeft className="size-4" aria-hidden />
                                        </Link>
                                    </div>
                                </article>
                            );
                        })
                    ) : (
                        <div className="mansion-parchment-surface rounded-2xl border border-dashed border-[#0B2F22]/30 bg-white px-5 py-14 text-center">
                            <BookOpen className="mx-auto size-8 text-[#0F4730]" />
                            <p className="mt-3 text-sm font-bold text-[#0B261C]">
                                هنوز در دوره‌ای ثبت‌نام نکرده‌اید.
                            </p>
                            <Link
                                href="/dashboard/discover-courses"
                                className="mt-3 inline-block text-xs font-black text-[#0F4730] hover:underline"
                            >
                                مشاهده فهرست دوره‌ها در کشف دوره‌ها ←
                            </Link>
                        </div>
                    )}
                </section>
            </div>
        </UserDashboardLayout>
    );
}

DashboardCourses.layout = (page: ReactNode) => page;
