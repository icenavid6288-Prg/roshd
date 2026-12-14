import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, BookOpen, Clock3, Compass, MapPin } from 'lucide-react';
import type { ReactNode } from 'react';
import UserDashboardLayout from '@/Layouts/UserDashboardLayout';
import { formatDuration, formatPrice } from '@/lib/format';
import type { PanelCourseLike } from '@/lib/panelExperienceLogic';
import type { PageProps } from '@/types';

export default function DiscoverCourses() {
    const { discover_courses = [], recommendations = [] } = usePage<
        PageProps & { discover_courses?: PanelCourseLike[]; recommendations?: PanelCourseLike[] }
    >().props;

    const catalogCourses = discover_courses.length > 0 ? discover_courses : recommendations;

    return (
        <UserDashboardLayout>
            <Head title="کشف دوره‌ها" />
            <div className="mx-auto flex max-w-5xl flex-col gap-6" data-testid="discover-courses-page">
                <header className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <span className="text-xs font-bold text-[var(--site-primary-ink)]">
                            مسیرهای مکمل مرکز رشد
                        </span>
                        <h2 className="mt-1 text-xl font-black text-[var(--site-text)] md:text-2xl">
                            کشف دوره‌ها
                        </h2>
                        <p className="mt-1 text-xs leading-6 text-[var(--site-text-muted)] md:text-sm">
                            سایر برنامه‌ها و کارگاه‌های مکمل که در بخش «بیشتر» جدا از برنامه فعال شما نگهداری می‌شوند.
                        </p>
                    </div>
                    <Link
                        href="/dashboard/courses"
                        className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-black text-[var(--site-primary-ink)] underline-offset-4 hover:underline"
                    >
                        <span>بازگشت به دوره‌های من</span>
                        <ArrowLeft className="size-3.5" aria-hidden />
                    </Link>
                </header>

                {catalogCourses.length > 0 ? (
                    <section className="grid gap-4 md:grid-cols-2">
                        {catalogCourses.map((course) => {
                            const finalPrice = course.discount_price ?? course.price;
                            return (
                                <Link
                                    key={course.id}
                                    href={`/courses/${course.slug}`}
                                    data-testid={`discover-course-card-${course.slug}`}
                                    className="group flex flex-col justify-between rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] p-5 transition-colors hover:border-[#C89A54]"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[var(--site-text-muted)]">
                                            <span className="inline-flex items-center gap-1 text-[var(--site-primary-ink)]">
                                                <Compass className="size-3.5" aria-hidden />
                                                {course.level || 'برنامه مکمل'}
                                            </span>
                                            {course.is_in_person && (
                                                <span className="inline-flex items-center gap-1">
                                                    <MapPin className="size-3.5" aria-hidden />
                                                    حضوری و کارگاهی
                                                </span>
                                            )}
                                        </div>

                                        <h3 className="mt-3 text-base font-black leading-7 text-[var(--site-text)] group-hover:text-[var(--site-primary-ink)]">
                                            {course.title}
                                        </h3>
                                    </div>

                                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--site-border)] pt-3.5 text-xs">
                                        <span className="inline-flex items-center gap-1.5 text-[var(--site-text-muted)]">
                                            <Clock3 className="size-3.5" aria-hidden />
                                            {formatDuration(course.duration_minutes ?? 360)}
                                        </span>
                                        <span className="font-black tabular-nums text-[var(--site-text)]">
                                            {typeof finalPrice === 'number' && finalPrice > 0
                                                ? formatPrice(finalPrice)
                                                : 'مشاهده جزئیات'}
                                        </span>
                                    </div>
                                </Link>
                            );
                        })}
                    </section>
                ) : (
                    <div className="rounded-2xl border border-dashed border-[var(--site-border)] bg-[var(--site-surface)] px-5 py-14 text-center">
                        <BookOpen className="mx-auto size-8 text-[var(--site-primary-ink)]" />
                        <p className="mt-3 text-sm font-bold text-[var(--site-text)]">
                            در حال حاضر دوره مکملی خارج از ثبت‌نام فعال شما وجود ندارد.
                        </p>
                    </div>
                )}
            </div>
        </UserDashboardLayout>
    );
}

DiscoverCourses.layout = (page: ReactNode) => page;
