import { Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarDays,
    Clock3,
    Filter,
    PlayCircle,
    Search,
} from 'lucide-react';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { MansionImageOrPlaceholder } from '@/Components/Mansion/MansionBrandPlaceholder';
import { PageHeader } from '@/Components/ui/PageHeader';
import { Pagination, type PaginationMeta } from '@/Components/ui/Pagination';
import { AcademyBookIcon } from '@/Components/ui/StudioIcons';
import { formatDate, formatNumber } from '@/lib/format';
import PublicLayout from '@/Layouts/PublicLayout';
import type { PageProps } from '@/types';

interface CategoryData {
    id: number;
    name: string;
    slug: string;
}

interface PostData {
    id: number;
    title: string;
    slug: string;
    excerpt?: string | null;
    cover_image?: string | null;
    video_url?: string | null;
    reading_time?: number | null;
    published_at?: string | null;
    author?: { name?: string } | null;
    category?: { name?: string; slug?: string } | null;
}

interface PaginatedPosts extends PaginationMeta {
    data: PostData[];
}

const sortOptions = [
    { value: 'latest', label: 'جدیدترین' },
    { value: 'oldest', label: 'قدیمی‌ترین' },
    { value: 'popular', label: 'محبوب‌ترین' },
    { value: 'reading_time', label: 'کوتاه‌ترین مطالعه' },
];

export default function BlogIndex() {
    const {
        posts = { data: [], current_page: 1, last_page: 1, per_page: 12, total: 0, links: [] },
        featured = null,
        categories = [],
        filters = { q: '', category: '', sort: 'latest' },
    } = usePage<
        PageProps & {
            posts: PaginatedPosts;
            featured: PostData | null;
            categories: CategoryData[];
            filters: { q: string; category: string; sort: string };
        }
    >().props;

    const [q, setQ] = useState(filters.q ?? '');

    useEffect(() => {
        setQ(filters.q ?? '');
    }, [filters.q]);

    const applyFilters = (next: Partial<typeof filters> = {}) => {
        const values = { ...filters, q, ...next };
        const params = Object.fromEntries(
            Object.entries(values).filter(([, value]) => value && value !== 'latest'),
        );
        router.get('/blog', params, { preserveState: true, preserveScroll: true, replace: true });
    };

    const submitSearch = (e: FormEvent) => {
        e.preventDefault();
        applyFilters({ q });
    };

    return (
        <div className="min-h-screen bg-[var(--site-bg)] text-[var(--site-text)] transition-colors">
            <PageHeader
                eyebrow="مجله تحلیلی و دانش‌نامه استعدادیابی"
                badgeLabel="ویژه والدین و نوجوانان"
                title="یادداشت‌های علمی درباره استعدادیابی، کوچینگ و مهارت‌های آینده"
                subtitle="مقالات تخصصی، راهنماهای کاربردی و تحلیل‌های استودیو رشد برای تصمیم‌گیری آگاهانه در مسیر تحصیلی و شغلی نوجوان."
                backgroundImage="/src/assets/images/studio_podcast_audio_1794427665752.jpg"
            />

            <section className="py-12 md:py-16">
                <div className="container-site">
                    {/* Studio Filter & Search Command Bar */}
                    <div className="rounded-3xl border border-[var(--site-border)] bg-[var(--site-surface)] p-5 shadow-[var(--site-shadow-card)] md:p-6">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                            <form onSubmit={submitSearch} className="relative flex-1">
                                <Search className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-[var(--site-text-muted)]" aria-hidden />
                                <input
                                    type="search"
                                    value={q}
                                    onChange={(e) => setQ(e.target.value)}
                                    placeholder="جستجو در عنوان و خلاصه مقالات..."
                                    className="w-full rounded-2xl border border-[var(--site-border)] bg-[var(--site-bg)] py-3.5 pl-4 pr-11 text-sm font-bold text-[var(--site-text)] outline-none transition-colors focus:border-[var(--site-primary)]"
                                />
                            </form>

                            <div className="flex flex-col gap-3 sm:flex-row">
                                <label className="flex min-w-44 items-center gap-2 rounded-2xl border border-[var(--site-border)] bg-[var(--site-bg)] px-3.5 text-sm">
                                    <Filter className="size-4 shrink-0 text-[var(--site-primary-ink)]" aria-hidden />
                                    <span className="sr-only">دسته‌بندی</span>
                                    <select
                                        value={filters.category ?? ''}
                                        onChange={(e) => applyFilters({ category: e.target.value })}
                                        className="w-full bg-transparent py-3 text-xs font-black text-[var(--site-text)] outline-none"
                                        aria-label="فیلتر دسته‌بندی"
                                    >
                                        <option value="">همه دسته‌ها</option>
                                        {categories.map((category) => (
                                            <option key={category.id} value={category.slug}>
                                                {category.name}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label className="flex min-w-44 items-center gap-2 rounded-2xl border border-[var(--site-border)] bg-[var(--site-bg)] px-3.5 text-sm">
                                    <span className="text-xs font-black text-[var(--site-accent-ink)]">مرتب‌سازی:</span>
                                    <select
                                        value={filters.sort ?? 'latest'}
                                        onChange={(e) => applyFilters({ sort: e.target.value })}
                                        className="w-full bg-transparent py-3 text-xs font-black text-[var(--site-text)] outline-none"
                                        aria-label="مرتب‌سازی مقالات"
                                    >
                                        {sortOptions.map((option) => (
                                            <option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            </div>
                        </div>

                        {categories.length > 0 && (
                            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--site-border)] pt-4">
                                <button
                                    type="button"
                                    onClick={() => applyFilters({ category: '' })}
                                    className={`whitespace-nowrap rounded-xl px-4 py-2 text-xs font-black transition-all cursor-pointer ${
                                        !filters.category
                                            ? 'bg-[var(--site-primary)] text-[var(--site-primary-contrast)] shadow-sm'
                                            : 'border border-[var(--site-border)] bg-[var(--site-bg)] text-[var(--site-text-muted)] hover:border-[var(--site-primary)]'
                                    }`}
                                >
                                    همه مقالات
                                </button>
                                {categories.map((category) => (
                                    <button
                                        key={category.id}
                                        type="button"
                                        onClick={() => applyFilters({ category: category.slug })}
                                        className={`whitespace-nowrap rounded-xl px-4 py-2 text-xs font-black transition-all cursor-pointer ${
                                            filters.category === category.slug
                                                ? 'bg-[var(--site-primary)] text-[var(--site-primary-contrast)] shadow-sm'
                                                : 'border border-[var(--site-border)] bg-[var(--site-bg)] text-[var(--site-text-muted)] hover:border-[var(--site-primary)]'
                                        }`}
                                    >
                                        {category.name}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="mt-6 flex items-center justify-between gap-4 text-xs font-bold text-[var(--site-text-muted)]">
                        <span style={{ fontVariantNumeric: 'tabular-nums' }}>{formatNumber(posts.total)} مقاله تخصصی</span>
                        {(filters.q || filters.category || filters.sort !== 'latest') && (
                            <Link href="/blog" className="font-black text-[var(--site-primary-ink)] hover:underline">
                                حذف فیلترها
                            </Link>
                        )}
                    </div>

                    {/* Featured Editorial Spotlight */}
                    {featured && (
                        <Link
                            href={`/blog/${featured.slug}`}
                            className="group mt-6 grid overflow-hidden rounded-3xl border border-[var(--site-border)] bg-[var(--site-surface)] text-[var(--site-text)] shadow-[var(--site-shadow-card)] md:grid-cols-12"
                        >
                            <div className="relative min-h-64 overflow-hidden bg-[#0B2F22] md:col-span-5">
                                <MansionImageOrPlaceholder
                                    src={featured.cover_image}
                                    alt={featured.title}
                                    title={featured.title}
                                    subtitle={featured.category?.name || 'یادداشت منتخب سردبیر'}
                                    imgClassName="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-105"
                                />
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                                <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-xl bg-[var(--site-accent)] px-3 py-1 text-xs font-black text-[var(--site-primary-contrast)]">
                                    <AcademyBookIcon className="size-3.5" />
                                    یادداشت منتخب سردبیر
                                </span>
                            </div>

                            <div className="flex flex-col justify-center gap-4 p-6 md:col-span-7 md:p-8">
                                <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-[var(--site-text-muted)]">
                                    {featured.category?.name && (
                                        <span className="rounded-lg bg-[var(--site-card)] border border-[var(--site-border)] px-2.5 py-1 font-black text-[var(--site-primary-ink)]">
                                            {featured.category.name}
                                        </span>
                                    )}
                                    {featured.author?.name && <span>{featured.author.name}</span>}
                                    {featured.published_at && (
                                        <span className="flex items-center gap-1">
                                            <CalendarDays className="size-3.5 text-[var(--site-accent-ink)]" />
                                            {formatDate(featured.published_at)}
                                        </span>
                                    )}
                                    {featured.reading_time ? (
                                        <span className="flex items-center gap-1">
                                            <Clock3 className="size-3.5 text-[var(--site-primary-ink)]" />
                                            {formatNumber(featured.reading_time)} دقیقه مطالعه
                                        </span>
                                    ) : null}
                                </div>

                                <h2 className="text-xl font-black leading-8 text-[var(--site-text)] transition-colors group-hover:text-[var(--site-primary-ink)] md:text-2xl">
                                    {featured.title}
                                </h2>
                                <p className="line-clamp-3 text-xs leading-7 text-[var(--site-text-muted)] md:text-sm">
                                    {featured.excerpt}
                                </p>
                                <div>
                                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--site-primary)] px-4 py-2.5 text-xs font-black text-[var(--site-primary-contrast)]">
                                        <span>مطالعه کامل مقاله</span>
                                        <ArrowLeft className="size-3.5" aria-hidden />
                                    </span>
                                </div>
                            </div>
                        </Link>
                    )}

                    {/* Posts Grid */}
                    {posts.data.length > 0 ? (
                        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {posts.data.map((post) => {
                                return (
                                    <Link
                                        key={post.id}
                                        href={`/blog/${post.slug}`}
                                        className="group flex flex-col overflow-hidden rounded-3xl border border-[var(--site-border)] bg-[var(--site-surface)] shadow-[var(--site-shadow-card)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[var(--site-primary)]"
                                    >
                                        <div className="relative h-48 overflow-hidden bg-[#0B2F22]">
                                            <MansionImageOrPlaceholder
                                                src={post.cover_image}
                                                alt={post.title}
                                                title={post.title}
                                                subtitle={post.category?.name || 'مجلهٔ عمارت رشد'}
                                                compact
                                                imgClassName="size-full object-cover transition duration-700 group-hover:scale-105"
                                            />
                                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                                            {post.category?.name && (
                                                <span className="absolute right-3.5 top-3.5 rounded-xl border border-white/15 bg-black/75 px-3 py-1 text-[11px] font-black text-white backdrop-blur-md">
                                                    {post.category.name}
                                                </span>
                                            )}
                                            {post.video_url && (
                                                <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1 rounded-xl bg-[var(--site-accent)] px-2.5 py-1 text-[11px] font-black text-[var(--site-primary-contrast)]">
                                                    <PlayCircle className="size-3.5" /> ویدیویی
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex flex-1 flex-col justify-between p-6">
                                            <div>
                                                <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[var(--site-text-muted)]">
                                                    {post.published_at && (
                                                        <span className="flex items-center gap-1">
                                                            <CalendarDays className="size-3.5 text-[var(--site-primary-ink)]" />
                                                            {formatDate(post.published_at)}
                                                        </span>
                                                    )}
                                                    {post.reading_time ? (
                                                        <>
                                                            <span>·</span>
                                                            <span>{formatNumber(post.reading_time)} دقیقه</span>
                                                        </>
                                                    ) : null}
                                                </div>

                                                <h2 className="mt-2.5 line-clamp-2 text-base font-black leading-7 text-[var(--site-text)] transition-colors group-hover:text-[var(--site-primary-ink)]">
                                                    {post.title}
                                                </h2>
                                                <p className="mt-2 line-clamp-2 text-xs leading-6 text-[var(--site-text-muted)]">
                                                    {post.excerpt}
                                                </p>
                                            </div>

                                            <div className="mt-5 flex items-center justify-between border-t border-[var(--site-border)] pt-4">
                                                <span className="text-xs font-bold text-[var(--site-text-muted)]">
                                                    {post.author?.name || 'تحریریه استودیو رشد'}
                                                </span>
                                                <span className="inline-flex items-center gap-1 text-xs font-black text-[var(--site-primary-ink)]">
                                                    <span>خواندن مقاله</span>
                                                    <ArrowLeft className="size-3.5" aria-hidden />
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="mt-8 flex flex-col items-center gap-3 rounded-3xl border border-[var(--site-border)] bg-[var(--site-surface)] p-12 text-center">
                            <Search className="size-8 text-[var(--site-primary-ink)]" aria-hidden />
                            <p className="text-sm font-black text-[var(--site-text)]">
                                مقاله‌ای با این مشخصات پیدا نشد.
                            </p>
                            <Link href="/blog" className="text-xs font-black text-[var(--site-primary-ink)] hover:underline">
                                نمایش همه مقالات ←
                            </Link>
                        </div>
                    )}

                    <Pagination
                        meta={posts}
                        path="/blog"
                        filters={{
                            q: filters.q,
                            category: filters.category,
                            sort: filters.sort === 'latest' ? undefined : filters.sort,
                        }}
                    />
                </div>
            </section>
        </div>
    );
}

BlogIndex.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
