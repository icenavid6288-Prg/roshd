import { Link, useForm, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    CalendarDays,
    Clock3,
    ExternalLink,
    MapPin,
    Radio,
    ShoppingCart,
    Smartphone,
    Users,
    Video,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { PageHeader } from '@/Components/ui/PageHeader';
import PublicLayout from '@/Layouts/PublicLayout';
import type { PageProps } from '@/types';
import { formatDate, formatNumber, formatPrice } from '@/lib/format';

interface EventData {
    id: number;
    slug: string;
    title: string;
    type: string;
    summary?: string;
    description?: string;
    poster?: string;
    live_url?: string | null;
    platformLabel?: string;
    roomCode?: string;
    accessHint?: string;
    participantsCount?: number;
    video_url?: string;
    video_path?: string;
    event_date?: string;
    duration_minutes?: number;
    location?: string;
    speaker?: string;
    price: number;
    discount_price?: number | null;
}

export default function EventShow() {
    const { event, has_access, auth } = usePage<PageProps & { event: EventData | null; has_access: boolean }>().props;
    const form = useForm({});

    if (!event) {
        return (
            <div className="min-h-screen bg-[var(--site-bg)] text-[var(--site-text)] transition-colors" dir="rtl">
                <PageHeader
                    eyebrow="رویدادها و کارگاه‌ها"
                    badgeLabel="برنامه‌ریزی رویدادهای پیش‌رو"
                    title="جزئیات این رویداد به‌زودی اعلام می‌شود"
                    subtitle="در حال حاضر اطلاعات ثبت‌شده‌ای برای این شناسه رویداد منتشر نشده است. می‌توانید تقویم برنامه ۱۲ مرحله‌ای یا صفحه رویدادها را مشاهده کنید."
                    actions={
                        <div className="flex flex-wrap items-center gap-3">
                            <Link
                                href="/events"
                                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/15"
                            >
                                <ArrowRight className="size-4" />
                                <span>بازگشت به صفحه رویدادها</span>
                            </Link>
                            <Link
                                href="/curriculum-roadmap"
                                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl bg-[var(--site-primary)] px-5 py-2.5 text-xs font-black text-[var(--site-primary-contrast)] transition hover:opacity-90"
                            >
                                <span>مشاهده مسیر ۱۲ مرحله‌ای</span>
                            </Link>
                        </div>
                    }
                />
                <main className="container-site py-12 md:py-16">
                    <div className="rounded-3xl border border-[var(--site-border)] bg-[var(--site-surface)] p-8 text-center shadow-[var(--site-shadow-card)]">
                        <CalendarDays className="mx-auto size-10 text-[var(--site-primary)]" aria-hidden />
                        <h2 className="mt-4 text-lg font-black text-[var(--site-text)]">
                            رویداد انتخاب‌شده در دسترس نیست
                        </h2>
                        <p className="mx-auto mt-2 max-w-xl text-sm leading-7 text-[var(--site-text-muted)]">
                            برنامه رویدادهای جدید مرکز رشد و کارآفرینی دکتر بیدی پس از نهایی‌شدن زمان‌بندی اطلاع‌رسانی می‌شود.
                        </p>
                        <div className="mt-6 flex flex-wrap justify-center gap-3">
                            <Link
                                href="/events"
                                className="roshd-btn-primary inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-xs font-black"
                            >
                                <ArrowRight className="size-4" />
                                <span>لیست رویدادها</span>
                            </Link>
                            <Link
                                href="/contact"
                                className="inline-flex items-center gap-2 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] px-5 py-3 text-xs font-bold text-[var(--site-text)]"
                            >
                                <span>درخواست راهنمایی</span>
                            </Link>
                        </div>
                    </div>
                </main>
            </div>
        );
    }

    const finalPrice = event.discount_price ?? event.price;
    const free = finalPrice === 0;
    const buy = () => form.post(`/events/${event.slug}/checkout`);
    const posterSrc =
        event.poster && event.poster.trim().length > 0
            ? event.poster
            : '/src/assets/images/cinema_scene_mentorship_1794416103202.jpg';

    return (
        <div className="min-h-screen bg-[var(--site-bg)] text-[var(--site-text)] transition-colors">
            <PageHeader
                eyebrow={event.type === 'webinar' ? 'وبینار و کلاس آنلاین زنده' : 'سمینار و کارگاه تخصصی'}
                badgeLabel={event.platformLabel || 'پخش زنده استودیو'}
                title={event.title}
                subtitle={event.summary}
                backgroundImage={posterSrc}
                actions={
                    <div className="flex flex-wrap items-center gap-3">
                        <Link
                            href="/events"
                            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/15"
                        >
                            <ArrowRight className="size-4" />
                            <span>بازگشت به لیست وبینارها</span>
                        </Link>
                        <Link
                            href="/mobile-app?screen=sessions"
                            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl bg-[var(--site-primary)] px-5 py-2.5 text-xs font-black text-[var(--site-primary-contrast)] transition hover:opacity-90"
                        >
                            <Smartphone className="size-4" />
                            <span>ورود از طریق اپلیکیشن موبایل</span>
                        </Link>
                    </div>
                }
            />

            <main className="container-site py-12 md:py-16">
                <article className="overflow-hidden rounded-3xl border border-[var(--site-border)] bg-[var(--site-surface)] shadow-[var(--site-shadow-card)]">
                    <div className="grid lg:grid-cols-12">
                        <div className="relative min-h-72 bg-black/90 lg:col-span-5">
                            <img
                                src={posterSrc}
                                alt={event.title}
                                referrerPolicy="no-referrer"
                                className="size-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                            {event.roomCode && (
                                <span className="absolute right-4 top-4 rounded-xl border border-white/15 bg-black/75 px-3 py-1.5 font-mono text-xs font-bold text-[#E7CD8B] backdrop-blur-md">
                                    کد اتاق: {event.roomCode}
                                </span>
                            )}
                        </div>

                        <div className="p-6 md:p-10 lg:col-span-7">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] px-3 py-1 text-xs font-black text-[var(--site-primary-ink)]">
                                    {event.type === 'webinar' ? 'وبینار و کلاس آنلاین' : 'سمینار و کارگاه'}
                                </span>
                                {event.platformLabel && (
                                    <span className="inline-flex items-center gap-1 rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] px-3 py-1 text-xs font-black text-[var(--site-accent-ink)]">
                                        <Video className="size-3.5" />
                                        {event.platformLabel}
                                    </span>
                                )}
                            </div>

                            <h2 className="mt-4 text-2xl font-black text-[var(--site-text)] md:text-3xl">
                                {event.title}
                            </h2>

                            {event.summary && (
                                <p className="mt-3 text-sm leading-8 text-[var(--site-text-muted)]">
                                    {event.summary}
                                </p>
                            )}

                            <div
                                className="mt-6 flex flex-wrap gap-4 text-xs font-bold text-[var(--site-text-muted)]"
                                style={{ fontVariantNumeric: 'tabular-nums' }}
                            >
                                {event.event_date && (
                                    <span className="flex items-center gap-1.5">
                                        <CalendarDays className="size-4 text-[var(--site-primary-ink)]" />
                                        {formatDate(event.event_date)}
                                    </span>
                                )}
                                {event.duration_minutes && (
                                    <span className="flex items-center gap-1.5">
                                        <Clock3 className="size-4 text-[var(--site-primary-ink)]" />
                                        {formatNumber(event.duration_minutes)} دقیقه
                                    </span>
                                )}
                                {event.location && (
                                    <span className="flex items-center gap-1.5">
                                        <MapPin className="size-4 text-[var(--site-primary-ink)]" />
                                        {event.location}
                                    </span>
                                )}
                                {event.participantsCount && (
                                    <span className="flex items-center gap-1.5">
                                        <Users className="size-4 text-[var(--site-accent-ink)]" />
                                        {formatNumber(event.participantsCount)} نفر ثبت‌نام‌شده
                                    </span>
                                )}
                            </div>

                            {event.speaker && (
                                <p className="mt-5 text-sm font-black text-[var(--site-primary-ink)]">
                                    مدرس و سخنران: {event.speaker}
                                </p>
                            )}

                            {event.accessHint && (
                                <div className="mt-4 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] p-3.5 text-xs font-bold text-[var(--site-text-muted)]">
                                    راهنمای ورود: {event.accessHint}
                                </div>
                            )}

                            <div className="mt-6 flex flex-wrap items-center gap-3">
                                {event.live_url && (
                                    <a
                                        href={event.live_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 whitespace-nowrap rounded-2xl bg-rose-700 px-6 py-3.5 text-xs font-black text-white shadow-lg transition hover:bg-rose-800"
                                    >
                                        <Radio className="size-4" />
                                        <span>ورود به اتاق کلاس (آدرس آزمایشی)</span>
                                        <ExternalLink className="size-4" />
                                    </a>
                                )}

                                {has_access || free ? (
                                    <span className="rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] px-4 py-3.5 text-xs font-black text-[var(--site-primary-ink)]">
                                        {free ? 'شرکت در این وبینار رایگان است' : 'ثبت‌نام آزمایشی شما در این رویداد فعال است'}
                                    </span>
                                ) : auth.user ? (
                                    <button
                                        type="button"
                                        onClick={buy}
                                        disabled={form.processing}
                                        className="inline-flex items-center gap-2 whitespace-nowrap rounded-2xl bg-[var(--site-primary)] px-5 py-3.5 text-xs font-black text-[var(--site-primary-contrast)] cursor-pointer hover:opacity-90"
                                    >
                                        <ShoppingCart className="size-4" /> ثبت‌نام آزمایشی (بدون پرداخت واقعی) · {formatPrice(finalPrice)}
                                    </button>
                                ) : (
                                    <Link
                                        href="/login"
                                        className="whitespace-nowrap rounded-2xl bg-[var(--site-primary)] px-5 py-3.5 text-xs font-black text-[var(--site-primary-contrast)] hover:opacity-90"
                                    >
                                        ورود آزمایشی برای ثبت‌نام
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-[var(--site-border)] p-6 md:p-10">
                        <h3 className="text-lg font-black text-[var(--site-text)]">
                            درباره این وبینار و سرفصل‌های جلسه
                        </h3>
                        <p className="mt-3 whitespace-pre-line text-sm leading-8 text-[var(--site-text-muted)]">
                            {event.description || event.summary}
                        </p>
                        {(has_access || free) && (event.video_url || event.video_path) && (
                            <div className="mt-8 overflow-hidden rounded-2xl bg-black">
                                <video
                                    controls
                                    className="aspect-video w-full"
                                    src={event.video_path || event.video_url}
                                    poster={posterSrc}
                                >
                                    <track kind="captions" />
                                </video>
                            </div>
                        )}
                    </div>
                </article>
            </main>
        </div>
    );
}

EventShow.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
