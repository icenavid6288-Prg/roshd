import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    BookOpen,
    CalendarDays,
    ClipboardCheck,
    Clock3,
    MapPin,
    MessageSquare,
    Video,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatNumber } from '@/lib/format';
import {
    UNIFIED_CALENDAR_TYPE_LABELS,
    type AppStaffOrUserRole,
    type UnifiedCalendarEventType,
    type UnifiedCalendarItem,
} from '@/lib/panelExperienceLogic';

const TYPE_ICON: Record<UnifiedCalendarEventType, typeof CalendarDays> = {
    in_person: MapPin,
    webinar: Video,
    exam: ClipboardCheck,
    assignment: BookOpen,
    consultation: MessageSquare,
};

const ROLE_SCOPE_LABEL: Record<AppStaffOrUserRole, string> = {
    student: 'برنامه اختصاصی دانش‌آموز (جلسات، تکلیف‌ها و آزمون‌های مسیر من)',
    parent: 'برنامه فرزند شما (کلاس‌های حضوری، وبینارهای خانواده، آزمون و زمان پیگیری)',
    coach: 'نمای کوچ (جلسات کوچینگ، کارگاه‌ها، موارد منتظر بازخورد و گفت‌وگوهای مشاوره)',
    admin: 'تقویم عملیاتی مرکز (همایش‌ها، کلاس‌ها، آزمون‌ها و گفت‌وگوهای پذیرش)',
    instructor: 'برنامه آموزشی مدرس',
};

export default function UnifiedCalendarBoard({
    items,
    role,
    compactLimit,
}: {
    items: UnifiedCalendarItem[];
    role: AppStaffOrUserRole;
    compactLimit?: number;
}) {
    const [activeType, setActiveType] = useState<'all' | UnifiedCalendarEventType>('all');

    const counts = useMemo(() => {
        const result: Record<string, number> = { all: items.length };
        (Object.keys(UNIFIED_CALENDAR_TYPE_LABELS) as UnifiedCalendarEventType[]).forEach((t) => {
            result[t] = items.filter((item) => item.type === t).length;
        });
        return result;
    }, [items]);

    const filteredItems = useMemo(() => {
        const base =
            activeType === 'all' ? items : items.filter((item) => item.type === activeType);
        return typeof compactLimit === 'number' ? base.slice(0, compactLimit) : base;
    }, [items, activeType, compactLimit]);

    const filterTabs: Array<{ key: 'all' | UnifiedCalendarEventType; label: string }> = [
        { key: 'all', label: 'همه' },
        { key: 'in_person', label: 'جلسه حضوری' },
        { key: 'webinar', label: 'وبینار' },
        { key: 'exam', label: 'آزمون' },
        { key: 'assignment', label: 'تکلیف' },
        { key: 'consultation', label: 'گفت‌وگوی مشاور' },
    ];

    return (
        <div className="space-y-4" data-testid="unified-calendar-board">
            <div className="mansion-parchment-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-4">
                <div>
                    <h2 className="text-base font-black text-[#0B261C] md:text-lg">
                        چینش زمانی ۵ نوع رویداد عمارت
                    </h2>
                    <p className="mt-1 text-xs font-bold text-[#163829]">
                        {ROLE_SCOPE_LABEL[role]}
                    </p>
                </div>

                <div
                    role="tablist"
                    aria-label="فیلتر نوع برنامه تقویم"
                    className="flex flex-wrap gap-1.5"
                >
                    {filterTabs.map((tab) => {
                        const selected = activeType === tab.key;
                        return (
                            <button
                                key={tab.key}
                                type="button"
                                role="tab"
                                aria-selected={selected}
                                data-testid={`calendar-filter-${tab.key}`}
                                onClick={() => setActiveType(tab.key)}
                                className={`min-h-[38px] cursor-pointer rounded-xl px-3 py-1.5 text-xs font-black transition-colors ${
                                    selected
                                        ? 'border-[1.5px] border-[#C9652B] bg-[#0B2F22] text-[#FAF8F2]'
                                        : 'border border-[#0B2F22]/30 bg-white text-[#0B261C] hover:border-[#C9652B]'
                                }`}
                            >
                                <span>{tab.label}</span>
                                <span
                                    className={`mr-1.5 ${
                                        selected ? 'text-[#F5CE85]' : 'text-[#163829]'
                                    }`}
                                >
                                    ({formatNumber(counts[tab.key] ?? 0)})
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {filteredItems.length > 0 ? (
                <div className="grid gap-3 md:grid-cols-2">
                    {filteredItems.map((item) => {
                        const Icon = TYPE_ICON[item.type] || CalendarDays;
                        return (
                            <article
                                key={item.id}
                                data-testid="unified-calendar-item"
                                className="mansion-parchment-surface flex flex-col justify-between gap-3 rounded-2xl p-5"
                            >
                                <div>
                                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
                                        <span className="inline-flex items-center gap-1.5 font-black text-[#0B2F22]">
                                            <Icon className="size-3.5 text-[#C9652B]" aria-hidden />
                                            <span>{item.typeLabel}</span>
                                        </span>
                                        <span className="inline-flex items-center gap-1 font-bold text-[#163829]">
                                            <Clock3 className="size-3.5 text-[#C9652B]" aria-hidden />
                                            <span>
                                                {item.dateLabel} · {item.timeLabel}
                                            </span>
                                        </span>
                                    </div>

                                    <h3 className="mt-2.5 text-sm font-black text-[#0B261C]">
                                        {item.title}
                                    </h3>
                                    <p className="mt-1 text-xs font-bold text-[#163829]">
                                        {item.subtitle}
                                    </p>
                                </div>

                                <div className="flex items-center justify-between gap-3 border-t border-[#0B2F22]/20 pt-3">
                                    <span className="truncate text-[11px] font-bold text-[#163829]">
                                        {item.locationLabel}
                                    </span>
                                    <Link
                                        href={item.actionHref}
                                        className="inline-flex min-h-[34px] shrink-0 items-center gap-1 text-xs font-black text-[#0B2F22] hover:text-[#9E4718] hover:underline"
                                    >
                                        <span>{item.actionLabel}</span>
                                        <ArrowLeft className="size-3.5" aria-hidden />
                                    </Link>
                                </div>
                            </article>
                        );
                    })}
                </div>
            ) : (
                <div
                    data-testid="calendar-empty-state"
                    className="mansion-parchment-surface rounded-2xl border-dashed px-6 py-10 text-center"
                >
                    <CalendarDays className="mx-auto size-8 text-[#0B2F22]" aria-hidden />
                    <h3 className="mt-3 text-sm font-black text-[#0B261C]">
                        زمان‌بندی برنامه‌ها به‌زودی اعلام می‌شود
                    </h3>
                    <p className="mt-1 text-xs font-bold text-[#163829]">
                        در حال حاضر موردی ثبت نشده است و زمان‌بندی دوره‌ها، کارگاه‌ها و وبینارها به‌زودی اعلام می‌شود.
                    </p>
                </div>
            )}
        </div>
    );
}
