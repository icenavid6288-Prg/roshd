import React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowLeft, BookOpen, Eye } from 'lucide-react';
import { formatPrice } from '@/lib/format';
import type { InspectedStudioItem } from './QuickPreviewDrawer';

interface HomeCoursesSectionProps {
    courses: any[];
    onInspect?: (item: InspectedStudioItem) => void;
}

export default function HomeCoursesSection({ courses, onInspect }: HomeCoursesSectionProps) {
    return (
        <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-4">
                <div>
                    <span
                        className="text-xs font-bold block mb-1"
                        style={{ color: 'var(--site-primary-ink)' }}
                    >
                        آموزش‌های جامع و پروژه‌محور (حضوری + آنلاین)
                    </span>
                    <h2
                        className="text-xl sm:text-2xl font-black tracking-tight"
                        style={{ color: 'var(--site-text)' }}
                    >
                        دوره‌های تخصصی مرکز رشد
                    </h2>
                </div>
                <Link
                    href="/courses"
                    className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold hover:gap-3 transition-all whitespace-nowrap shrink-0"
                    style={{ color: 'var(--site-primary-ink)' }}
                >
                    <span>آرشیو کامل دوره‌ها</span>
                    <ArrowLeft className="w-4 h-4" />
                </Link>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
                {courses.map((course: any) => {
                    const imageSrc =
                        course.poster ||
                        course.thumbnail ||
                        '/src/assets/images/cinema_scene_talent_1794416101826.jpg';
                    return (
                        <div
                            key={course.id}
                            onClick={() => onInspect?.({ type: 'course', data: course })}
                            className="group rounded-2xl overflow-hidden border transition-all duration-200 flex flex-col justify-between cursor-pointer"
                            style={{
                                backgroundColor: 'var(--site-card)',
                                borderColor: 'var(--site-border)',
                                boxShadow: 'var(--site-shadow-card)',
                            }}
                        >
                            <div>
                                <div className="relative h-48 overflow-hidden">
                                    {imageSrc ? (
                                        <img
                                            src={imageSrc}
                                            alt={course.title}
                                            referrerPolicy="no-referrer"
                                            loading="lazy"
                                            decoding="async"
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        />
                                    ) : (
                                        <div
                                            className="w-full h-full flex items-center justify-center"
                                            style={{ color: 'var(--site-text-muted)' }}
                                        >
                                            <BookOpen className="w-8 h-8 opacity-40" />
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                                    <div className="absolute top-3 right-3 left-3 flex items-center justify-between gap-2">
                                        <span className="cinema-media-caption px-3 py-1 rounded-lg bg-black/75 backdrop-blur-md border border-white/15 text-[11px] font-bold text-[#F3F1EC]">
                                            {course.delivery_mode ||
                                                (course.is_in_person ? 'حضوری + آنلاین' : 'آنلاین')}
                                        </span>
                                        {course.is_vip && (
                                            <span
                                                className="px-2.5 py-1 rounded-lg text-[10px] font-black"
                                                style={{
                                                    backgroundColor: 'var(--site-accent)',
                                                    color: 'var(--site-accent-contrast)',
                                                }}
                                            >
                                                دوره VIP
                                            </span>
                                        )}
                                    </div>
                                    {course.duration && (
                                        <div className="cinema-media-caption absolute bottom-3 right-3.5 left-3.5 text-[11px] font-bold text-[#D6DBD8]">
                                            {course.duration} · {course.category || 'مهارت و استعدادیابی'}
                                        </div>
                                    )}
                                </div>

                                <div className="p-5">
                                    <h3
                                        className="text-base font-black transition-colors line-clamp-2 leading-snug mb-2"
                                        style={{ color: 'var(--site-text)' }}
                                    >
                                        {course.title}
                                    </h3>

                                    <p
                                        className="text-xs line-clamp-2 leading-relaxed"
                                        style={{ color: 'var(--site-text-muted)' }}
                                    >
                                        {course.summary || course.subtitle || course.description}
                                    </p>
                                </div>
                            </div>

                            <div
                                className="px-5 py-4 border-t flex items-center justify-between gap-2"
                                style={{
                                    borderColor: 'var(--site-border)',
                                    backgroundColor: 'var(--site-surface)',
                                }}
                            >
                                <div
                                    className="text-sm font-black tabular-nums"
                                    style={{ color: 'var(--site-primary-ink)' }}
                                >
                                    {formatPrice(course.discount_price ?? course.price)}
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onInspect?.({ type: 'course', data: course });
                                        }}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                                        style={{
                                            backgroundColor: 'var(--site-card)',
                                            borderColor: 'var(--site-border)',
                                            color: 'var(--site-text)',
                                        }}
                                    >
                                        <Eye
                                            className="w-3.5 h-3.5"
                                            style={{ color: 'var(--site-primary-ink)' }}
                                        />
                                        <span>پیش‌نمایش سرفصل‌ها</span>
                                    </button>
                                    <Link
                                        href={`/courses/${course.slug || course.id}`}
                                        onClick={(e) => e.stopPropagation()}
                                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-xs font-black whitespace-nowrap transition hover:opacity-95"
                                        style={{
                                            backgroundColor: 'var(--site-primary)',
                                            color: 'var(--site-primary-contrast)',
                                        }}
                                    >
                                        <span>ثبت‌نام</span>
                                        <ArrowLeft className="w-3 h-3" />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
