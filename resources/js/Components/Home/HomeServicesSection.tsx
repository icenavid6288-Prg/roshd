import React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { MentorshipArchIcon } from '@/Components/ui/StudioIcons';
import { formatPrice } from '@/lib/format';

interface HomeServicesSectionProps {
    services: any[];
}

export default function HomeServicesSection({ services }: HomeServicesSectionProps) {
    return (
        <div className="container mx-auto px-4 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
                <div>
                    <span className="text-xs font-bold text-[var(--site-accent-ink)] block mb-2">
                        جلسات فردی و ارزیابی تخصصی
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-[var(--site-text)] tracking-tight">
                        خدمات کوچینگ و استعدادیابی
                    </h2>
                </div>
                <Link
                    href="/coaching"
                    className="inline-flex items-center gap-2 text-sm font-bold text-[var(--site-primary-ink)] hover:gap-3 transition-all"
                >
                    <span>مشاهده برنامه‌های کوچینگ</span>
                    <ArrowLeft className="w-4 h-4" />
                </Link>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
                {services.map((service: any) => (
                    <div
                        key={service.id}
                        className="p-6 rounded-3xl bg-[var(--site-surface)] border border-[var(--site-border)] hover:border-[var(--site-primary)] transition-all flex flex-col justify-between shadow-[var(--site-shadow-card)]"
                    >
                        <div>
                            <div className="w-11 h-11 rounded-2xl bg-[var(--site-card)] border border-[var(--site-border)] text-[var(--site-primary-ink)] flex items-center justify-center mb-4">
                                <MentorshipArchIcon className="w-5 h-5" />
                            </div>
                            <h3 className="text-base sm:text-lg font-black text-[var(--site-text)] mb-2">
                                {service.title}
                            </h3>
                            <p className="text-xs sm:text-sm text-[var(--site-text-muted)] leading-relaxed mb-4">
                                {service.summary || service.description}
                            </p>
                            {Array.isArray(service.features) && service.features.length > 0 && (
                                <ul className="space-y-2 mb-5">
                                    {service.features.slice(0, 3).map((feat: string, i: number) => (
                                        <li
                                            key={i}
                                            className="flex items-center gap-2 text-xs text-[var(--site-text-muted)]"
                                        >
                                            <CheckCircle2 className="w-3.5 h-3.5 text-[var(--site-primary-ink)] shrink-0" />
                                            <span>{feat}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <div className="pt-4 border-t border-[var(--site-border)] flex items-center justify-between">
                            <span className="text-xs font-black text-[var(--site-primary-ink)]">
                                {formatPrice(service.price)}
                            </span>
                            <Link
                                href={`/services/${service.slug || 'talent-assessment'}`}
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--site-text)] hover:text-[var(--site-primary-ink)]"
                            >
                                <span>{service.cta_text || 'جزئیات و رزرو'}</span>
                                <ArrowLeft className="w-3.5 h-3.5" />
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
