import { Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    BookOpen,
    Eye,
    Filter,
    Headphones,
    Layers,
    Lock,
    Search,
    Star,
} from 'lucide-react';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { PublicNextRoomBar, PublicRoomThreshold } from '@/Components/Mansion/PublicRoomFrame';
import { PageHeader } from '@/Components/ui/PageHeader';
import { Pagination, type PaginationMeta } from '@/Components/ui/Pagination';
import { AcademyBookIcon } from '@/Components/ui/StudioIcons';
import { formatNumber } from '@/lib/format';
import { resolveProductConsumptionMode } from '@/lib/mobileAppLogic';
import { useDynamicAppStore } from '@/lib/dynamicAppStore';
import PublicLayout from '@/Layouts/PublicLayout';
import type { PageProps } from '@/types';

interface CategoryData {
    id: number;
    name: string;
    slug: string;
}

interface ProductData {
    id: number;
    title: string;
    slug: string;
    type: string;
    description?: string | null;
    image?: string | null;
    price: number;
    discount_price?: number | null;
    download_price?: number | null;
    download_discount_price?: number | null;
    has_preview_file?: boolean;
    has_download_edition?: boolean;
    author?: string | null;
    pages?: number | null;
    audio_duration_seconds?: number | null;
    is_featured?: boolean;
    category?: { name?: string; slug?: string } | null;
}

interface PaginatedProducts extends PaginationMeta {
    data: ProductData[];
}

const typeOptions = [
    { value: '', label: 'همه محصولات درون‌برنامه‌ای' },
    { value: 'book', label: 'کتاب و ژورنال (مطالعه در اپ)' },
    { value: 'podcast', label: 'پادکست صوتی (پلیر در اپ)' },
];

const sortOptions = [
    { value: 'latest', label: 'جدیدترین' },
];

function resolveProductVisual(product: ProductData, index: number): string {
    if (product.image && product.image.trim().length > 0 && !product.image.includes('placeholder')) {
        return product.image;
    }
    if (product.type === 'podcast') {
        return '/src/assets/images/studio_podcast_audio_1794427665752.jpg';
    }
    const bookFallbacks = [
        '/src/assets/images/studio_book_journal_1794427664605.jpg',
        '/src/assets/images/studio_coaching_cards_1794427667971.jpg',
    ];
    return bookFallbacks[index % bookFallbacks.length];
}

export default function ShopIndex() {
    const {
        products: baseProducts = { data: [], current_page: 1, last_page: 1, per_page: 12, total: 0, links: [] },
        featured = [],
        categories = [],
        filters = { q: '', type: '', category: '', sort: 'latest' },
    } = usePage<
        PageProps & {
            products: PaginatedProducts;
            featured?: ProductData[];
            categories: CategoryData[];
            filters: { q: string; type: string; category: string; sort: string };
        }
    >().props;

    // Live Sync with Admin Panel Products (Books & Podcasts)
    const { appState } = useDynamicAppStore();
    const dynamicProducts: any[] = Array.isArray((appState as any)?.products)
        ? (appState as any).products
        : [];
    const fallbackProducts: ProductData[] = Array.isArray(baseProducts?.data) ? baseProducts.data : [];

    const syncedProductsList: ProductData[] = (
        dynamicProducts.length > 0
            ? dynamicProducts.map((p) => ({
                  id: p.id,
                  title: p.title,
                  slug: p.slug,
                  type: p.type,
                  description: p.description,
                  image: p.image,
                  price: p.price,
                  discount_price: p.discount_price,
                  author: p.author,
                  pages: p.pages,
                  is_featured: true,
                  category: { name: p.category || (p.type === 'podcast' ? 'پادکست' : 'کتاب') },
              }))
            : fallbackProducts
    ).filter((p) => {
        if (filters?.type && p.type !== filters.type) return false;
        const q = (filters?.q ?? '').trim();
        if (
            q &&
            !p.title.includes(q) &&
            !(p.description || '').includes(q) &&
            !(p.author || '').includes(q)
        ) {
            return false;
        }
        return true;
    });

    const products: PaginatedProducts = {
        ...baseProducts,
        total: syncedProductsList.length,
        data: syncedProductsList,
    };

    const [q, setQ] = useState(filters?.q ?? '');

    useEffect(() => {
        setQ(filters?.q ?? '');
    }, [filters?.q]);

    const applyFilters = (next: Partial<typeof filters> = {}) => {
        const values = { ...filters, q, ...next };
        const params = Object.fromEntries(
            Object.entries(values).filter(([, value]) => value && value !== 'latest'),
        );
        router.get('/shop', params, { preserveState: true, preserveScroll: true, replace: true });
    };

    const submitSearch = (e: FormEvent) => {
        e.preventDefault();
        applyFilters({ q });
    };

    const featuredItems = (featured.length > 0 ? featured : syncedProductsList).slice(0, 3);

    return (
        <div className="min-h-screen bg-[var(--site-bg)] text-[var(--site-text)] transition-colors">
            <PublicRoomThreshold roomId="library" />
            <PageHeader
                compactTop
                hideQuickNav
                eyebrow="کتابخانه عمارت · محصولات درون‌برنامه‌ای"
                badgeLabel="دسترسی امن در وب و اپلیکیشن"
                title="کتاب‌ها، دفترچه‌های تمرین و پادکست‌های اختصاصی رشد"
                subtitle="تمامی کتاب‌ها، ورک‌بوک‌های استعدادیابی و پادکست‌های صوتی دارای کتاب‌خوان و پلیر اختصاصی درون‌برنامه‌ای هستند و همواره در حساب کاربری شما در دسترس می‌مانند."
                backgroundImage="/src/assets/images/studio_book_journal_1794427664605.jpg"
                actions={
                    <Link
                        href="/mobile-app?screen=library"
                        className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl bg-[var(--site-primary)] px-5 py-3 text-xs font-black text-[var(--site-primary-contrast)] shadow-lg transition hover:opacity-90"
                    >
                        <BookOpen className="size-4" aria-hidden />
                        <span>ورود به کتابخانه و پلیر اپلیکیشن</span>
                    </Link>
                }
            />

            <section className="py-12 md:py-16">
                <div className="container-site">
                    {/* Studio Curated Showcase Banner */}
                    {featuredItems.length > 0 && !filters.q && !filters.type && !filters.category && (
                        <div className="mb-10 overflow-hidden rounded-3xl border border-[var(--site-border)] bg-[var(--site-surface)] p-6 text-[var(--site-text)] shadow-[var(--site-shadow-card)] md:p-8">
                            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--site-border)] pb-5">
                                <div>
                                    <span className="inline-flex items-center gap-2 text-xs font-black text-[var(--site-accent-ink)]">
                                        <AcademyBookIcon className="size-4" />
                                        منتخب کتابخانه رشد
                                    </span>
                                    <h2 className="mt-1.5 text-xl font-black text-[var(--site-text)] md:text-2xl">
                                        پرفروش‌ترین منابع خودشناسی و برنامه‌ریزی نوجوان
                                    </h2>
                                </div>
                                <span className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] px-3 py-1.5 text-xs font-bold text-[var(--site-text-muted)]">
                                    <Lock className="size-3.5 text-[var(--site-primary-ink)]" aria-hidden />
                                    نسخه دیجیتال محافظت‌شده درون‌برنامه‌ای
                                </span>
                            </div>

                            <div className="mt-6 grid gap-5 lg:grid-cols-3">
                                {featuredItems.map((item, idx) => {
                                    const isPodcast = item.type === 'podcast';
                                    const coverImg = resolveProductVisual(item, idx);
                                    return (
                                        <Link
                                            key={item.id}
                                            href={`/shop/${item.slug}`}
                                            className="group flex items-center gap-4 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] p-3.5 transition hover:-translate-y-1 hover:border-[var(--site-primary)]"
                                        >
                                            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[var(--site-bg)]">
                                                <img
                                                    src={coverImg}
                                                    alt={item.title}
                                                    referrerPolicy="no-referrer"
                                                    className="size-full object-cover transition duration-500 group-hover:scale-105"
                                                />
                                                <span className="absolute bottom-1.5 right-1.5 rounded-lg bg-black/80 px-2 py-0.5 text-[10px] font-black text-white">
                                                    {isPodcast ? 'پادکست' : 'کتاب'}
                                                </span>
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-1 text-[11px] font-black text-[var(--site-accent-ink)]">
                                                    <Star className="size-3 fill-current" aria-hidden />
                                                    <span>منتخب استودیو</span>
                                                </div>
                                                <h3 className="mt-1 line-clamp-2 text-sm font-black leading-6 text-[var(--site-text)] group-hover:text-[var(--site-primary-ink)]">
                                                    {item.title}
                                                </h3>
                                                <div className="mt-2 flex items-center justify-between text-xs font-black text-[var(--site-primary-ink)]">
                                                    <span>به‌زودی اعلام می‌شود</span>
                                                    <span className="inline-flex items-center gap-1 text-[11px] text-[var(--site-text-muted)] group-hover:text-[var(--site-text)]">
                                                        مشاهده <ArrowLeft className="size-3" />
                                                    </span>
                                                </div>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Studio Filter & Search Command Bar */}
                    <div className="rounded-3xl border border-[var(--site-border)] bg-[var(--site-surface)] p-5 shadow-[var(--site-shadow-card)] md:p-6">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                            <form onSubmit={submitSearch} className="relative flex-1">
                                <Search className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-[var(--site-text-muted)]" aria-hidden />
                                <input
                                    type="search"
                                    value={q}
                                    onChange={(e) => setQ(e.target.value)}
                                    placeholder="جستجو در نام کتاب، ژورنال، نویسنده یا پادکست..."
                                    className="w-full rounded-2xl border border-[var(--site-border)] bg-[var(--site-bg)] py-3.5 pl-4 pr-11 text-sm font-bold text-[var(--site-text)] outline-none transition-colors focus:border-[var(--site-primary)]"
                                />
                            </form>

                            <div className="flex flex-col gap-3 sm:flex-row">
                                {categories.length > 0 && (
                                    <label className="flex min-w-44 items-center gap-2 rounded-2xl border border-[var(--site-border)] bg-[var(--site-bg)] px-3.5 text-sm">
                                        <Filter className="size-4 shrink-0 text-[var(--site-primary-ink)]" aria-hidden />
                                        <span className="sr-only">دسته‌بندی</span>
                                        <select
                                            value={filters.category ?? ''}
                                            onChange={(e) => applyFilters({ category: e.target.value })}
                                            className="w-full bg-transparent py-3 text-xs font-black text-[var(--site-text)] outline-none"
                                            aria-label="فیلتر دسته‌بندی محصول"
                                        >
                                            <option value="">همه موضوعات</option>
                                            {categories.map((category) => (
                                                <option key={category.id} value={category.slug}>
                                                    {category.name}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                )}

                                <label className="flex min-w-44 items-center gap-2 rounded-2xl border border-[var(--site-border)] bg-[var(--site-bg)] px-3.5 text-sm">
                                    <span className="text-xs font-black text-[var(--site-accent-ink)]">مرتب‌سازی:</span>
                                    <select
                                        value={filters.sort ?? 'latest'}
                                        onChange={(e) => applyFilters({ sort: e.target.value })}
                                        className="w-full bg-transparent py-3 text-xs font-black text-[var(--site-text)] outline-none"
                                        aria-label="مرتب‌سازی محصولات"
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

                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--site-border)] pt-4">
                            {typeOptions.map((option) => {
                                const active = (filters.type ?? '') === option.value;
                                return (
                                    <button
                                        key={option.value}
                                        type="button"
                                        onClick={() => applyFilters({ type: option.value })}
                                        className={`whitespace-nowrap rounded-xl px-4 py-2 text-xs font-black transition-all cursor-pointer ${
                                            active
                                                ? 'bg-[var(--site-primary)] text-[var(--site-primary-contrast)] shadow-sm'
                                                : 'border border-[var(--site-border)] bg-[var(--site-bg)] text-[var(--site-text-muted)] hover:border-[var(--site-primary)]'
                                        }`}
                                    >
                                        {option.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="mt-6 flex items-center justify-between gap-4 text-xs font-bold text-[var(--site-text-muted)]">
                        <span style={{ fontVariantNumeric: 'tabular-nums' }}>
                            {formatNumber(products.total)} محصول آموزشی و فرهنگی
                        </span>
                        {(filters.q || filters.type || filters.category || filters.sort !== 'latest') && (
                            <Link href="/shop" className="font-black text-[var(--site-primary-ink)] hover:underline">
                                حذف فیلترها
                            </Link>
                        )}
                    </div>

                    {products.data.length > 0 ? (
                        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {products.data.map((product, idx) => {
                                const isBook = product.type === 'book';
                                const isPodcast = product.type === 'podcast';
                                const mode = resolveProductConsumptionMode({
                                    deliveryType: isPodcast ? 'in_app_podcast' : 'in_app_book',
                                    inAppOnly: true,
                                });
                                const coverImg = resolveProductVisual(product, idx);

                                return (
                                    <Link
                                        key={product.id}
                                        href={`/shop/${product.slug}`}
                                        className="group flex flex-col overflow-hidden rounded-3xl border border-[var(--site-border)] bg-[var(--site-surface)] shadow-[var(--site-shadow-card)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[var(--site-primary)]"
                                    >
                                        <div className="relative h-52 overflow-hidden bg-[var(--site-bg)]">
                                            <img
                                                src={coverImg}
                                                alt={product.title}
                                                loading="lazy"
                                                referrerPolicy="no-referrer"
                                                className="size-full object-cover transition duration-700 group-hover:scale-105"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

                                            <div className="absolute right-3.5 top-3.5 flex items-center gap-1.5">
                                                <span className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-black/75 px-3 py-1 text-[11px] font-black text-white backdrop-blur-md">
                                                    {isPodcast ? (
                                                        <Headphones className="size-3.5 text-[var(--site-primary)]" aria-hidden />
                                                    ) : (
                                                        <BookOpen className="size-3.5 text-[var(--site-primary)]" aria-hidden />
                                                    )}
                                                    {isBook
                                                        ? 'کتاب درون‌برنامه‌ای'
                                                        : isPodcast
                                                        ? 'پادکست صوتی'
                                                        : 'بسته آموزشی'}
                                                </span>
                                            </div>

                                            <div className="absolute inset-x-4 bottom-3 flex items-center justify-between text-xs font-bold text-white/90">
                                                <span className="truncate">{product.author || 'مرکز رشد دکتر بیدی'}</span>
                                                {product.pages ? (
                                                    <span className="text-[var(--site-accent)]" style={{ fontVariantNumeric: 'tabular-nums' }}>
                                                        {formatNumber(product.pages)} صفحه
                                                    </span>
                                                ) : null}
                                            </div>
                                        </div>

                                        <div className="flex flex-1 flex-col justify-between p-6">
                                            <div>
                                                <div className="flex items-center gap-2 text-xs font-bold text-[var(--site-accent-ink)]">
                                                    <Layers className="size-3.5" aria-hidden />
                                                    <span>{product.category?.name || mode.badgeLabel}</span>
                                                </div>

                                                <h2 className="mt-2 line-clamp-2 text-lg font-black leading-snug text-[var(--site-text)] transition-colors group-hover:text-[var(--site-primary-ink)]">
                                                    {product.title}
                                                </h2>

                                                {product.description && (
                                                    <p className="mt-2 line-clamp-2 text-xs leading-6 text-[var(--site-text-muted)]">
                                                        {product.description}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="mt-5 flex items-end justify-between gap-3 border-t border-[var(--site-border)] pt-4">
                                                <div className="flex flex-col">
                                                    <span className="text-[11px] font-bold text-[var(--site-text-muted)]">
                                                        هزینه دسترسی
                                                    </span>
                                                    <span className="text-sm font-black text-[var(--site-primary-ink)]">
                                                        به‌زودی اعلام می‌شود
                                                    </span>
                                                </div>

                                                <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[var(--site-primary)] px-4 py-2.5 text-xs font-black text-[var(--site-primary-contrast)] transition group-hover:opacity-90">
                                                    <Eye className="size-3.5" aria-hidden />
                                                    <span>{isPodcast ? 'شنیدن در اپ' : 'مطالعه و خرید'}</span>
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
                                محصولی با این مشخصات پیدا نشد.
                            </p>
                            <Link href="/shop" className="text-xs font-black text-[var(--site-primary-ink)] hover:underline">
                                نمایش همه محصولات کتابخانه ←
                            </Link>
                        </div>
                    )}

                    <Pagination
                        meta={products}
                        path="/shop"
                        filters={{
                            q: filters.q,
                            type: filters.type,
                            category: filters.category,
                            sort: filters.sort === 'latest' ? undefined : filters.sort,
                        }}
                    />
                </div>
            </section>

            <PublicNextRoomBar currentPath="/shop" />
        </div>
    );
}

ShopIndex.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
