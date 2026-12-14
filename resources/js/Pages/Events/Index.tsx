import { Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarDays,
    Clock3,
    ExternalLink,
    Radio,
    Search,
    Smartphone,
    Users,
    Video,
} from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { BroadcastWaveIcon } from '@/Components/ui/StudioIcons';
import { PublicNextRoomBar, PublicRoomThreshold } from '@/Components/Mansion/PublicRoomFrame';
import { PageHeader } from '@/Components/ui/PageHeader';
import PublicLayout from '@/Layouts/PublicLayout';
import type { PageProps } from '@/types';
import { formatDate, formatNumber } from '@/lib/format';
import { useDynamicAppStore } from '@/lib/dynamicAppStore';

interface EventData {
    id: number;
    slug: string;
    title: string;
    type: string;
    summary?: string;
    poster?: string;
    live_url?: string | null;
    platformLabel?: string;
    roomCode?: string;
    participantsCount?: number;
    event_date?: string;
    duration_minutes?: number;
    location?: string;
    speaker?: string;
    price: number;
    discount_price?: number | null;
}

const WEBINAR_FALLBACK_POSTERS = [
    '/src/assets/images/cinema_scene_mentorship_1794416103202.jpg',
    '/src/assets/images/cinema_scene_future_1794416103666.jpg',
    '/src/assets/images/cinema_scene_talent_1794416101826.jpg',
];

export default function EventsIndex() {
    const {
        events: baseEvents = { data: [] },
        filters = { type: '', q: '' },
    } = usePage<
        PageProps & {
            events: { data: EventData[] };
            filters: { type: string; q: string };
        }
    >().props;

    // Live Sync with Admin Panel Webinars & Online Sessions (exclude demo placeholders)
    const { appState } = useDynamicAppStore();
    const dynamicEvents: EventData[] = Array.isArray((appState as any)?.events)
        ? (appState as any).events.filter((ev: any) => !ev?.isDemoData && !String(ev?.event_date || '').includes('اردیبهشت'))
        : [];
    const fallbackEvents: EventData[] = Array.isArray(baseEvents?.data)
        ? baseEvents.data.filter((ev: any) => !ev?.isDemoData && !String(ev?.event_date || '').includes('اردیبهشت'))
        : [];
    const sourceEvents = fallbackEvents.length > 0 ? fallbackEvents : dynamicEvents;

    const syncedList: EventData[] = sourceEvents.filter((item) => {
        if (filters?.type && item.type !== filters.type) return false;
        const q = (filters?.q ?? '').trim();
        if (
            q &&
            !item.title.includes(q) &&
            !(item.summary || '').includes(q) &&
            !(item.speaker || '').includes(q)
        ) {
            return false;
        }
        return true;
    });

    const events = { data: syncedList };

    const [q, setQ] = useState(filters?.q || '');

    const apply = (next: Partial<typeof filters>) => {
        const params = { ...filters, q, ...next };
        router.get(
            '/events',
            Object.fromEntries(Object.entries(params).filter(([, v]) => v)),
            { preserveState: true, replace: true }
        );
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        apply({ q });
    };

    return (
        <div className="min-h-screen bg-[var(--site-bg)] text-[var(--site-text)] transition-colors">
            <PublicRoomThreshold roomId="events_hall" />
            <PageHeader
                compactTop
                hideQuickNav
                eyebrow="تالار رویدادها · پخش زنده و وبینارهای تعاملی"
                badgeLabel="اتصال مستقیم اسکای‌روم و گوگل میت"
                title="وبینارها، سمینارها و کلاس‌های آنلاین زنده"
                subtitle="بدون نیاز به نصب برنامه جانبی؛ مستقیماً از طریق سایت یا اپلیکیشن وارد اتاق کلاس آنلاین شوید و با اساتید گفتگو کنید."
                backgroundImage="/src/assets/images/cinema_scene_mentorship_1794416103202.jpg"
                actions={
                    <Link
                        href="/mobile-app?screen=sessions"
                        className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl bg-[var(--site-primary)] px-5 py-3 text-xs font-black text-[var(--site-primary-contrast)] shadow-lg transition hover:opacity-90"
                    >
                        <Smartphone className="size-4" aria-hidden />
                        <span>مشاهده اتاق‌های زنده در اپلیکیشن موبایل</span>
                    </Link>
                }
            />

            <section className="py-12 md:py-16">
                <div className="container-site">
                    {/* Studio Filter & Search Bar */}
                    <div className="flex flex-col gap-4 rounded-3xl border border-[var(--site-border)] bg-[var(--site-surface)] p-5 shadow-[var(--site-shadow-card)] md:flex-row md:items-center md:justify-between md:p-6">
                        <div className="flex flex-wrap gap-2">
                            {[
                                { value: '', label: 'همه وبینارها و جلسات' },
                                { value: 'webinar', label: 'وبینار و کلاس آنلاین' },
                                { value: 'seminar', label: 'سمینار و کارگاه تخصصی' },
                            ].map((tab) => (
                                <button
                                    key={tab.value}
                                    type="button"
                                    onClick={() => apply({ type: tab.value })}
                                    className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-black transition cursor-pointer ${
                                        filters.type === tab.value
                                            ? 'bg-[var(--site-primary)] text-[var(--site-primary-contrast)] shadow-sm'
                                            : 'border border-[var(--site-border)] bg-[var(--site-card)] text-[var(--site-text-muted)] hover:text-[var(--site-text)]'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        <form onSubmit={submit} className="relative w-full md:w-80">
                            <Search className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-[var(--site-text-muted)]" />
                            <input
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                placeholder="جستجوی وبینار، موضوع یا استاد..."
                                className="w-full rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] py-3 pl-4 pr-10 text-xs font-bold text-[var(--site-text)] outline-none placeholder:text-[var(--site-text-muted)] focus:border-[var(--site-primary)]"
                            />
                        </form>
                    </div>

                    {/* Studio Webinar Grid or Empty State */}
                    {events.data.length === 0 ? (
                        <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-[var(--site-border)] bg-[var(--site-surface)] px-6 py-16 text-center shadow-[var(--site-shadow-card)]">
                            <span className="flex size-14 items-center justify-center rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] text-[var(--site-primary-ink)]">
                                <CalendarDays className="size-7" aria-hidden />
                            </span>
                            <h2 className="mt-4 text-xl font-black text-[var(--site-text)]">
                                به‌زودی اعلام می‌شود
                            </h2>
                            <p className="mt-2 max-w-lg text-sm leading-7 text-[var(--site-text-muted)]">
                                تقویم رویدادها، وبینارها و کارگاه‌های زنده جدید مرکز رشد و کارآفرینی دکتر بیدی در حال برنامه‌ریزی است و به‌زودی در این صفحه منتشر می‌شود.
                            </p>
                            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                                <Link
                                    href="/curriculum-roadmap"
                                    className="inline-flex items-center gap-2 rounded-2xl bg-[var(--site-primary)] px-5 py-3 text-xs font-black text-[var(--site-primary-contrast)] transition hover:opacity-90"
                                >
                                    <span>مشاهده نقشه ۱۲ مرحله‌ای رشد</span>
                                    <ArrowLeft className="size-4" aria-hidden />
                                </Link>
                                <Link
                                    href="/contact"
                                    className="inline-flex items-center gap-2 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] px-5 py-3 text-xs font-black text-[var(--site-text)] transition hover:border-[var(--site-primary)]"
                                >
                                    <span>اطلاع‌رسانی رویدادهای بعدی</span>
                                </Link>
                            </div>
                        </div>
                    ) : (
                    <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {events.data.map((event, idx) => {
                            const isLiveReady = Boolean(event.live_url);
                            const posterSrc =
                                event.poster && event.poster.trim().length > 0
                                    ? event.poster
                                    : WEBINAR_FALLBACK_POSTERS[idx % WEBINAR_FALLBACK_POSTERS.length];

                            return (
                                <article
                                    key={event.id}
                                    className="group flex flex-col overflow-hidden rounded-3xl border border-[var(--site-border)] bg-[var(--site-surface)] shadow-[var(--site-shadow-card)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[var(--site-primary)]"
                                >
                                    <div className="relative h-52 overflow-hidden bg-black/90">
                                        <img
                                            src={posterSrc}
                                            alt={event.title}
                                            referrerPolicy="no-referrer"
                                            className="size-full object-cover transition duration-700 group-hover:scale-105"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />

                                        <div className="absolute right-3.5 top-3.5 flex flex-wrap gap-1.5">
                                            <span className="rounded-xl border border-white/15 bg-black/70 px-3 py-1 text-[11px] font-black text-white backdrop-blur-md">
                                                {event.type === 'webinar' ? 'وبینار آنلاین' : 'کارگاه تخصصی'}
                                            </span>
                                            {isLiveReady && (
                                                <span className="inline-flex items-center gap-1 rounded-xl bg-rose-700/95 px-2.5 py-1 text-[11px] font-black text-white">
                                                    <BroadcastWaveIcon className="size-3.5" />
                                                    اتاق فعال
                                                </span>
                                            )}
                                        </div>

                                        {event.roomCode && (
                                            <span className="absolute left-3.5 top-3.5 rounded-xl border border-white/15 bg-black/75 px-2.5 py-1 font-mono text-[10px] font-bold text-[#E7CD8B] backdrop-blur-md">
                                                کد اتاق: {event.roomCode}
                                            </span>
                                        )}

                                        <div className="absolute inset-x-4 bottom-3 flex items-center justify-between text-xs font-bold text-white/85">
                                            <span className="truncate">{event.speaker || 'دکتر علیرضا بیدی'}</span>
                                            {event.platformLabel && (
                                                <span className="inline-flex shrink-0 items-center gap-1 text-[#E7CD8B]">
                                                    <Video className="size-3.5" />
                                                    {event.platformLabel}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex flex-1 flex-col justify-between p-6">
                                        <div>
                                            <h2 className="line-clamp-2 text-lg font-black leading-snug text-[var(--site-text)] transition-colors group-hover:text-[var(--site-primary-ink)]">
                                                {event.title}
                                            </h2>

                                            {event.summary && (
                                                <p className="mt-2 line-clamp-2 text-xs leading-6 text-[var(--site-text-muted)]">
                                                    {event.summary}
                                                </p>
                                            )}

                                            {/* Clean Unboxed Metadata */}
                                            <div
                                                className="mt-4 flex flex-wrap items-center gap-2 text-xs font-bold text-[var(--site-text-muted)]"
                                                style={{ fontVariantNumeric: 'tabular-nums' }}
                                            >
                                                {event.event_date && (
                                                    <span className="inline-flex items-center gap-1">
                                                        <CalendarDays className="size-3.5 text-[var(--site-primary-ink)]" />
                                                        {formatDate(event.event_date)}
                                                    </span>
                                                )}
                                                {event.duration_minutes && (
                                                    <>
                                                        <span>·</span>
                                                        <span className="inline-flex items-center gap-1">
                                                            <Clock3 className="size-3.5 text-[var(--site-primary-ink)]" />
                                                            {formatNumber(event.duration_minutes)} دقیقه
                                                        </span>
                                                    </>
                                                )}
                                                {event.participantsCount && (
                                                    <>
                                                        <span>·</span>
                                                        <span className="inline-flex items-center gap-1 text-[var(--site-accent-ink)]">
                                                            <Users className="size-3.5" />
                                                            {formatNumber(event.participantsCount)} نفر
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        <div className="mt-5 flex flex-col gap-2.5 border-t border-[var(--site-border)] pt-4">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-black text-[var(--site-primary-ink)]">
                                                    به‌زودی اعلام می‌شود
                                                </span>
                                                <Link
                                                    href={`/events/${event.slug}`}
                                                    className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl bg-[var(--site-primary)] px-4 py-2 text-xs font-black text-[var(--site-primary-contrast)] transition hover:opacity-90"
                                                >
                                                    <span>جزئیات و ثبت‌نام</span>
                                                    <ArrowLeft className="size-3.5" />
                                                </Link>
                                            </div>

                                            {event.live_url && (
                                                <a
                                                    href={event.live_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] py-2.5 text-xs font-black text-[var(--site-primary-ink)] transition hover:border-[var(--site-primary)]"
                                                >
                                                    <Radio className="size-3.5" />
                                                    <span>ورود به کلاس آنلاین</span>
                                                    <ExternalLink className="size-3.5" />
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                    )}
                </div>
            </section>

            <PublicNextRoomBar currentPath="/events" />
        </div>
    );
}

EventsIndex.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
