import { ArrowLeft, Clock, MapPin } from 'lucide-react';
import { Link } from '@inertiajs/react';
import { formatDuration, formatNumber } from '@/lib/format';

export interface CourseCardData {
    id: number;
    title: string;
    subtitle?: string | null;
    slug: string;
    thumbnail?: string | null;
    level: string;
    price: number;
    discount_price?: number | null;
    duration_minutes: number;
    students_count: number;
    rating_avg: number;
    progress_percent?: number;
    is_in_person?: boolean;
    instructor?: { user?: { name?: string } } | null;
}

const levelLabels: Record<string, string> = {
    beginner: 'مقدماتی',
    intermediate: 'متوسط',
    advanced: 'پیشرفته',
};

const STUDIO_FALLBACK_IMAGES = [
    '/src/assets/images/cinema_scene_future_1794416103666.jpg',
    '/src/assets/images/cinema_scene_talent_1794416101826.jpg',
    '/src/assets/images/cinema_scene_mentorship_1794416103202.jpg',
];

export function CourseCard({ course }: { course: CourseCardData }) {
    const coverImage =
        course.thumbnail && course.thumbnail.trim().length > 0
            ? course.thumbnail
            : STUDIO_FALLBACK_IMAGES[(course.id || 0) % STUDIO_FALLBACK_IMAGES.length];

    const instructorName = course.instructor?.user?.name || 'اساتید استودیو رشد';

    return (
        <Link
            href={`/courses/${course.slug}`}
            prefetch="hover"
            className="group flex flex-col overflow-hidden rounded-2xl border transition-all duration-200 hover:-translate-y-1"
            style={{
                backgroundColor: 'var(--site-surface)',
                borderColor: 'var(--site-border)',
                boxShadow: 'var(--site-shadow-card)',
            }}
        >
            {/* Widescreen 16:9 Studio Cover */}
            <div className="relative h-48 w-full overflow-hidden" style={{ backgroundColor: 'var(--site-bg)' }}>
                <img
                    src={coverImage}
                    alt={course.title}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                <div className="absolute right-3.5 top-3.5 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-lg border border-white/15 bg-black/70 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                        {levelLabels[course.level] ?? course.level}
                    </span>
                    {course.is_in_person && (
                        <span
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold"
                            style={{
                                backgroundColor: 'var(--site-accent)',
                                color: 'var(--site-accent-contrast)',
                            }}
                        >
                            <MapPin className="size-3" aria-hidden />
                            حضوری
                        </span>
                    )}
                </div>

                <div className="absolute inset-x-4 bottom-3 flex items-center justify-between gap-2 text-xs font-bold text-white/90">
                    <span className="truncate">{instructorName}</span>
                </div>
            </div>

            {/* Card Body */}
            <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                <div>
                    <h3
                        className="line-clamp-2 text-base font-black leading-snug sm:text-lg"
                        style={{ color: 'var(--site-text)' }}
                    >
                        {course.title}
                    </h3>

                    {course.subtitle && (
                        <p
                            className="mt-2 line-clamp-2 text-xs leading-6"
                            style={{ color: 'var(--site-text-muted)' }}
                        >
                            {course.subtitle}
                        </p>
                    )}

                    {/* Clean Unboxed Metadata Line */}
                    <div
                        className="mt-4 flex flex-wrap items-center gap-2 text-xs font-bold tabular-nums"
                        style={{ color: 'var(--site-text-muted)' }}
                    >
                        {course.duration_minutes > 0 && (
                            <span className="inline-flex items-center gap-1">
                                <Clock className="size-3.5" style={{ color: 'var(--site-primary-ink)' }} aria-hidden />
                                {formatDuration(course.duration_minutes)}
                            </span>
                        )}
                        <span aria-hidden="true">·</span>
                        <span style={{ color: 'var(--site-primary-ink)' }}>دوره تخصصی نوجوان</span>
                    </div>
                </div>

                {/* Progress Bar if enrolled */}
                {typeof course.progress_percent === 'number' && course.progress_percent > 0 && (
                    <div className="mt-4">
                        <div
                            className="flex items-center justify-between text-[11px] font-bold"
                            style={{ color: 'var(--site-text-muted)' }}
                        >
                            <span>پیشرفت دوره</span>
                            <span style={{ color: 'var(--site-primary-ink)' }}>
                                {formatNumber(course.progress_percent)}٪
                            </span>
                        </div>
                        <div
                            className="mt-1.5 h-1.5 overflow-hidden rounded-full"
                            style={{ backgroundColor: 'var(--site-border)' }}
                        >
                            <div
                                className="h-full rounded-full"
                                style={{
                                    width: `${Math.min(100, course.progress_percent)}%`,
                                    backgroundColor: 'var(--site-primary)',
                                }}
                            />
                        </div>
                    </div>
                )}

                {/* Footer Price & Action */}
                <div
                    className="mt-5 flex items-end justify-between gap-3 border-t pt-4"
                    style={{ borderColor: 'var(--site-border)' }}
                >
                    <div className="flex flex-col">
                        <span className="text-[11px] font-bold" style={{ color: 'var(--site-text-muted)' }}>
                            شهریه دوره
                        </span>
                        <span className="text-sm font-black" style={{ color: 'var(--site-primary-ink)' }}>
                            به‌زودی اعلام می‌شود
                        </span>
                    </div>

                    <span
                        className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-black transition-opacity group-hover:opacity-90"
                        style={{
                            backgroundColor: 'var(--site-primary)',
                            color: 'var(--site-primary-contrast)',
                        }}
                    >
                        <span>مشاهده دوره</span>
                        <ArrowLeft className="size-3.5" aria-hidden />
                    </span>
                </div>
            </div>
        </Link>
    );
}
