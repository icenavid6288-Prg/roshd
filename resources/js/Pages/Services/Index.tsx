import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { getServiceVisualIcon, getServiceVisualVariant } from '@/Components/ServiceVisual';
import { MansionImageOrPlaceholder } from '@/Components/Mansion/MansionBrandPlaceholder';
import { PageHeader } from '@/Components/ui/PageHeader';
import { GoalFocusIcon, MentorshipArchIcon, TalentCompassIcon } from '@/Components/ui/StudioIcons';
import PublicLayout from '@/Layouts/PublicLayout';
import type { PageProps } from '@/types';

interface ServiceData {
    id: number;
    title: string;
    slug: string;
    summary?: string | null;
    description?: string | null;
    icon?: string | null;
    price?: number | null;
    features?: string[] | null;
    cta_text?: string | null;
    cta_url?: string | null;
}

const SERVICE_STUDIO_PHOTOS = [
    '/src/assets/images/cinema_scene_talent_1794416101826.jpg',
    '/src/assets/images/cinema_scene_mentorship_1794416103202.jpg',
    '/src/assets/images/cinema_scene_future_1794416103666.jpg',
    '/src/assets/images/studio_coaching_cards_1794427667971.jpg',
    '/src/assets/images/studio_book_journal_1794427664605.jpg',
    '/src/assets/images/studio_podcast_audio_1794427665752.jpg',
];

export default function ServicesIndex() {
    const { services = [] } = usePage<PageProps & { services: ServiceData[] }>().props;

    return (
        <div className="min-h-screen bg-[var(--site-bg)] text-[var(--site-text)] transition-colors">
            <PageHeader
                eyebrow="زیست‌بوم خدمات تخصصی مرکز رشد"
                badgeLabel="مسیر ۱۲ مرحله‌ای رشد و کارآفرینی"
                title="راهکارهای جامع برای هر مرحله از مسیر آینده نوجوان"
                subtitle="از ارزیابی علمی استعداد و کشف رغبت تا کوچینگ تخصصی، مهارت‌آموزی و اجرای پروژه واقعی؛ هر خدمت با یک نقشه راه روشن طراحی شده است."
                backgroundImage="/src/assets/images/cinema_scene_talent_1794416101826.jpg"
                actions={
                    <div className="flex flex-wrap items-center gap-3">
                        <Link
                            href="/contact"
                            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl bg-[var(--site-primary)] px-6 py-3 text-xs font-black text-[var(--site-primary-contrast)] shadow-lg transition hover:opacity-90"
                        >
                            <TalentCompassIcon className="size-4" />
                            <span>دریافت مشاوره رایگان انتخاب مسیر</span>
                        </Link>
                        <Link
                            href="/discover"
                            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-xs font-bold text-white transition hover:bg-white/15"
                        >
                            <GoalFocusIcon className="size-4 text-[var(--site-accent)]" />
                            <span>مشاهده نمودار راداری استعدادیابی</span>
                        </Link>
                    </div>
                }
            />

            <section className="py-12 md:py-16">
                <div className="container-site">
                    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <span className="inline-flex items-center gap-2 text-xs font-black text-[var(--site-accent-ink)]">
                                <MentorshipArchIcon className="size-4" />
                                خدمات جامع استودیو
                            </span>
                            <h2 className="mt-1 text-2xl font-black text-[var(--site-text)] md:text-3xl">
                                مسیرهای اختصاصی استعدادیابی، کوچینگ و مهارت
                            </h2>
                        </div>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {services.map((service, idx) => {
                            const variant = getServiceVisualVariant(service.slug, service.icon);
                            const Icon = getServiceVisualIcon(variant);
                            const photo = SERVICE_STUDIO_PHOTOS[idx % SERVICE_STUDIO_PHOTOS.length];

                            return (
                                <Link
                                    key={service.id}
                                    href={`/services/${service.slug}`}
                                    data-variant={variant}
                                    className="group flex flex-col overflow-hidden rounded-3xl border border-[var(--site-border)] bg-[var(--site-surface)] shadow-[var(--site-shadow-card)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[var(--site-primary)]"
                                >
                                    <div className="relative h-48 overflow-hidden bg-[#0B2F22]">
                                        <MansionImageOrPlaceholder
                                            src={photo}
                                            alt={service.title}
                                            title={service.title}
                                            subtitle="خدمات تخصصی عمارت رشد"
                                            compact
                                            imgClassName="size-full object-cover transition duration-700 group-hover:scale-105"
                                        />
                                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />

                                        <div className="absolute right-3.5 top-3.5 flex items-center gap-2">
                                            <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/75 px-3 py-1.5 text-xs font-black text-white backdrop-blur-md">
                                                <Icon className="size-3.5 text-[var(--site-primary)]" aria-hidden />
                                                <span>خدمت ۰{idx + 1}</span>
                                            </span>
                                        </div>

                                        <span className="absolute left-3.5 top-3.5 rounded-xl bg-[var(--site-accent)] px-3 py-1 text-xs font-black text-[var(--site-primary-contrast)]">
                                            به‌زودی اعلام می‌شود
                                        </span>
                                    </div>

                                    <div className="flex flex-1 flex-col justify-between p-6">
                                        <div>
                                            <h3 className="text-lg font-black text-[var(--site-text)] transition-colors group-hover:text-[var(--site-primary-ink)]">
                                                {service.title}
                                            </h3>
                                            <p className="mt-2 line-clamp-2 text-xs leading-6 text-[var(--site-text-muted)]">
                                                {service.summary ?? service.description}
                                            </p>

                                            {service.features && service.features.length > 0 && (
                                                <ul className="mt-4 flex flex-col gap-2 border-t border-[var(--site-border)] pt-4">
                                                    {service.features.slice(0, 3).map((feature) => (
                                                        <li
                                                            key={feature}
                                                            className="flex items-center gap-2 text-xs font-bold text-[var(--site-text-muted)]"
                                                        >
                                                            <CheckCircle2
                                                                className="size-3.5 shrink-0 text-[var(--site-primary-ink)]"
                                                                aria-hidden
                                                            />
                                                            <span className="line-clamp-1">{feature}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </div>

                                        <div className="mt-5 flex items-center justify-between border-t border-[var(--site-border)] pt-4">
                                            <span className="text-xs font-bold text-[var(--site-text-muted)]">
                                                برنامه اختصاصی + پشتیبانی
                                            </span>
                                            <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[var(--site-primary)] px-4 py-2 text-xs font-black text-[var(--site-primary-contrast)] transition group-hover:opacity-90">
                                                <span>{service.cta_text ?? 'مشاهده جزئیات'}</span>
                                                <ArrowLeft className="size-3.5" aria-hidden />
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </section>
        </div>
    );
}

ServicesIndex.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
