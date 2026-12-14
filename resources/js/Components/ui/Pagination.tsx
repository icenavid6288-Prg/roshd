import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface PaginationMeta {
    current_page: number;
    last_page: number;
    total: number;
    per_page: number;
}

interface PaginationProps {
    meta: PaginationMeta;
    path: string;
    filters?: Record<string, string | undefined>;
}

function pageUrl(path: string, page: number, filters: Record<string, string | undefined>) {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
        if (value) params.set(key, value);
    });

    if (page > 1) params.set('page', String(page));
    const query = params.toString();
    return query ? `${path}?${query}` : path;
}

export function Pagination({ meta, path, filters = {} }: PaginationProps) {
    if (meta.last_page <= 1) return null;

    const start = Math.max(1, Math.min(meta.current_page - 2, meta.last_page - 4));
    const end = Math.min(meta.last_page, start + 4);
    const pages = Array.from({ length: end - start + 1 }, (_, index) => start + index);

    return (
        <nav className="mt-10 flex flex-wrap items-center justify-center gap-2" aria-label="صفحه‌بندی">
            <Link
                href={pageUrl(path, Math.max(1, meta.current_page - 1), filters)}
                preserveScroll
                preserveState
                className={`flex size-10 items-center justify-center rounded-xl border transition-colors ${
                    meta.current_page === 1 ? 'pointer-events-none opacity-35' : ''
                }`}
                style={{
                    backgroundColor: 'var(--site-surface)',
                    borderColor: 'var(--site-border)',
                    color: 'var(--site-text)',
                }}
                aria-label="صفحه قبل"
            >
                <ChevronRight className="size-4" aria-hidden />
            </Link>

            {pages.map((page) => {
                const isCurrent = page === meta.current_page;
                return (
                    <Link
                        key={page}
                        href={pageUrl(path, page, filters)}
                        preserveScroll
                        preserveState
                        className="flex size-10 items-center justify-center rounded-xl border text-sm font-bold tabular-nums transition-colors"
                        style={
                            isCurrent
                                ? {
                                      backgroundColor: 'var(--site-primary)',
                                      borderColor: 'var(--site-primary)',
                                      color: 'var(--site-primary-contrast)',
                                  }
                                : {
                                      backgroundColor: 'var(--site-surface)',
                                      borderColor: 'var(--site-border)',
                                      color: 'var(--site-text-muted)',
                                  }
                        }
                        aria-current={isCurrent ? 'page' : undefined}
                    >
                        {page.toLocaleString('fa-IR')}
                    </Link>
                );
            })}

            <Link
                href={pageUrl(path, Math.min(meta.last_page, meta.current_page + 1), filters)}
                preserveScroll
                preserveState
                className={`flex size-10 items-center justify-center rounded-xl border transition-colors ${
                    meta.current_page === meta.last_page ? 'pointer-events-none opacity-35' : ''
                }`}
                style={{
                    backgroundColor: 'var(--site-surface)',
                    borderColor: 'var(--site-border)',
                    color: 'var(--site-text)',
                }}
                aria-label="صفحه بعد"
            >
                <ChevronLeft className="size-4" aria-hidden />
            </Link>
        </nav>
    );
}
