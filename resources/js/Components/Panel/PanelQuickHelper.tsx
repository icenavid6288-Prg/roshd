import { useEffect, useRef, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    CalendarDays,
    ChevronLeft,
    ClipboardList,
    Clock3,
    HelpCircle,
    KeyRound,
    X,
} from 'lucide-react';
import {
    getContextualHelperItems,
    type AppStaffOrUserRole,
    type QuickHelperMenuItem,
} from '@/lib/panelExperienceLogic';
import type { PageProps } from '@/types';

interface PanelQuickHelperProps {
    role: AppStaffOrUserRole;
}

const HELPER_ICONS: Record<QuickHelperMenuItem['id'], typeof KeyRound> = {
    auth_recovery: KeyRound,
    submit_assignment: ClipboardList,
    book_session: CalendarDays,
    weekly_schedule: Clock3,
};

export default function PanelQuickHelper({ role }: PanelQuickHelperProps) {
    const { url } = usePage<PageProps>();
    const [open, setOpen] = useState(false);
    const [mobileTop, setMobileTop] = useState<number | null>(null);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const buttonRef = useRef<HTMLButtonElement | null>(null);
    const { contextTitle, items } = getContextualHelperItems(url || '/dashboard', role);

    useEffect(() => {
        if (!open) return;
        const updateMobileTop = () => {
            if (window.innerWidth < 640 && buttonRef.current) {
                const rect = buttonRef.current.getBoundingClientRect();
                setMobileTop(
                    Math.max(64, Math.min(window.innerHeight - 280, Math.round(rect.bottom + 8)))
                );
            } else {
                setMobileTop(null);
            }
        };
        updateMobileTop();
        const onPointerDown = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        };
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setOpen(false);
        };
        document.addEventListener('mousedown', onPointerDown);
        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('resize', updateMobileTop);
        return () => {
            document.removeEventListener('mousedown', onPointerDown);
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('resize', updateMobileTop);
        };
    }, [open]);

    return (
        <div ref={containerRef} className="relative inline-block" dir="rtl">
            <button
                ref={buttonRef}
                type="button"
                data-testid="panel-quick-helper-btn"
                aria-expanded={open}
                aria-haspopup="menu"
                onClick={() => setOpen((v) => !v)}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#C89A54]/60 bg-white px-3 py-2 text-xs font-black text-[var(--site-text)] transition-colors hover:border-[#C89A54] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89A54] dark:bg-[var(--site-card)] motion-reduce:transition-none"
            >
                <HelpCircle className="size-4 text-[#C9652B]" aria-hidden />
                <span>کمکت کنم؟</span>
            </button>

            {open && (
                <div
                    role="menu"
                    data-testid="panel-quick-helper-menu"
                    aria-label={contextTitle}
                    style={mobileTop !== null ? { top: `${mobileTop}px` } : undefined}
                    className="fixed inset-x-4 top-28 z-50 rounded-2xl border border-[#C89A54] bg-white p-3 shadow-2xl dark:bg-[var(--site-surface)] sm:absolute sm:inset-x-auto sm:left-0 sm:top-full sm:mt-2 sm:w-80"
                >
                    <div className="mb-2 flex items-center justify-between border-b border-[var(--site-border)] pb-2">
                        <span
                            data-testid="quick-helper-context-title"
                            className="text-xs font-black text-[var(--site-text)]"
                        >
                            {contextTitle}
                        </span>
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            aria-label="بستن منو"
                            className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-[var(--site-text-muted)] hover:bg-[var(--site-card)]"
                        >
                            <X className="size-3.5" />
                        </button>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        {items.map((item) => {
                            const Icon = HELPER_ICONS[item.id];
                            return (
                                <Link
                                    key={`${item.id}-${item.label}`}
                                    role="menuitem"
                                    href={item.href}
                                    onClick={() => setOpen(false)}
                                    className="group flex items-center gap-3 rounded-xl border border-transparent p-2.5 text-right transition-colors hover:border-[#C89A54]/55 hover:bg-[#FAF9F5] dark:hover:bg-[var(--site-card)] motion-reduce:transition-none"
                                >
                                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#C89A54]/50 bg-[#0B2F22] text-[#E2BC7D]">
                                        <Icon className="size-4" aria-hidden />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <strong className="block text-xs font-black text-[var(--site-text)]">
                                            {item.label}
                                        </strong>
                                        <span className="block text-[11px] leading-5 text-[var(--site-text-muted)]">
                                            {item.description}
                                        </span>
                                    </span>
                                    <ChevronLeft
                                        className="size-3.5 shrink-0 text-[var(--site-text-muted)] transition-transform group-hover:-translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                                        aria-hidden
                                    />
                                </Link>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
