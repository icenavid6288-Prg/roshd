import { Link, router, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    Bell,
    CheckCircle2,
    ChevronDown,
    ChevronUp,
    ClipboardList,
    Clock,
    Edit3,
    MessageSquareQuote,
    PhoneCall,
    RefreshCw,
    Search,
    ShoppingBag,
    StickyNote,
    Target,
    Trash2,
    UserPlus,
} from 'lucide-react';
import { Fragment, useEffect, useState, type ReactNode } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    LEAD_STATUS_MAP,
    LEAD_STATUS_OPTIONS,
    maskIranPhone,
    normalizeLeadStatus,
    type CrmLeadStatus,
} from '@/lib/leadCapture';
import { toFa } from '@/lib/format';
import type { PageProps } from '@/types';

interface Activity {
    id: number;
    type: string;
    description: string;
    created_at: string;
}

interface ConsultationBooking {
    requestedAt?: string;
    requestedAtLabel?: string;
    preferredSlot: string;
    note?: string | null;
    serviceStatus?: string;
}

interface Lead {
    id: number;
    name: string;
    phone: string;
    masked_phone?: string;
    email?: string | null;
    need?: string | null;
    requester_role?: string | null;
    child_age?: string | null;
    teen_age_range?: string | null;
    main_concern?: string | null;
    grade?: string | null;
    service_type?: string | null;
    source: string;
    lead_source?: string;
    funnel?: string;
    status: string;
    next_action?: string;
    consultation_booking?: ConsultationBooking | null;
    created_at: string;
    lead_score: number;
    lead_score_breakdown: { source: number; onboarding: number; pricing: number; age: number };
    user: { id: number; name: string; phone: string } | null;
    activities: Activity[];
    isDemoData?: boolean;
}

interface Paginator {
    data: Lead[];
    links: Array<{ url: string | null; label: string; active: boolean }>;
    total: number;
}

interface FunnelStage {
    key: string;
    label: string;
    hint: string;
    count: number;
    percent_of_first: number | null;
    conversion_from_previous: number | null;
}

const sourceMeta: Record<string, string> = {
    landing_discovery: 'فرم نقشه اولیه لندینگ',
    discovery_wizard: 'ارزیابی ۳ دقیقه‌ای',
    website: 'وب‌سایت',
    registration: 'ثبت‌نام',
    instagram: 'اینستاگرام',
    eitaa: 'ایتا',
    referral: 'معرفی',
    other: 'سایر',
};

const activityMeta: Record<string, { icon: typeof StickyNote; cls: string; label: string }> = {
    note: { icon: StickyNote, cls: 'bg-slate-500/15 text-[var(--site-text-muted)]', label: 'یادداشت' },
    call: { icon: PhoneCall, cls: 'bg-violet-500/15 text-violet-600 dark:text-violet-300', label: 'تماس' },
    follow_up: { icon: Bell, cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-300', label: 'پیگیری' },
    status_change: { icon: RefreshCw, cls: 'bg-blue-500/15 text-blue-600 dark:text-blue-300', label: 'تغییر وضعیت' },
    registration: { icon: UserPlus, cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300', label: 'ثبت‌نام' },
    purchase: { icon: ShoppingBag, cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300', label: 'خرید' },
    survey: { icon: ClipboardList, cls: 'bg-teal-500/15 text-teal-600 dark:text-teal-300', label: 'فرم والدین' },
};

const funnelTones: Record<string, { bar: string; text: string }> = {
    leads: { bar: 'bg-sky-500', text: 'text-sky-600 dark:text-sky-300' },
    landing: { bar: 'bg-teal-500', text: 'text-teal-600 dark:text-teal-300' },
    consultation: { bar: 'bg-violet-500', text: 'text-violet-600 dark:text-violet-300' },
    purchases: { bar: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-300' },
};

export default function LeadsIndex() {
    const { leads, stats, filters, canUpdate, canDelete, conversionFunnel } = usePage<
        PageProps & {
            leads: Paginator;
            stats: Record<string, number>;
            filters: { search?: string; status?: string; sort?: string };
            canUpdate: boolean;
            canDelete: boolean;
            conversionFunnel: FunnelStage[];
        }
    >().props;

    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? '');
    const [sort, setSort] = useState(filters.sort ?? 'recent');
    const [localLeads, setLocalLeads] = useState<Lead[]>(leads.data ?? []);
    const [savingLeadId, setSavingLeadId] = useState<number | null>(null);
    const [expandedLeadId, setExpandedLeadId] = useState<number | null>(null);
    const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    useEffect(() => {
        setLocalLeads(leads.data ?? []);
    }, [leads.data]);

    const apply = (next?: { search?: string; status?: string; sort?: string }) => {
        router.get(
            '/admin/leads',
            {
                search: (next?.search ?? search) || undefined,
                status:
                    next?.status !== undefined
                        ? next.status || undefined
                        : status || undefined,
                sort: next?.sort ?? sort,
            },
            { preserveState: true, replace: true }
        );
    };

    const handleInlineStatusChange = async (leadId: number, nextStatusRaw: string) => {
        const nextStatus = nextStatusRaw as CrmLeadStatus;
        setSavingLeadId(leadId);
        setFeedbackMsg(null);

        try {
            const res = await fetch(`/admin/leads/${leadId}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify({ status: nextStatus }),
            });
            const data = await res.json();
            if (!res.ok || !data?.success) {
                setFeedbackMsg({
                    type: 'error',
                    text: data?.message || 'خطا در به‌روزرسانی وضعیت سرنخ.',
                });
                return;
            }

            setLocalLeads((prev) =>
                prev.map((item) =>
                    item.id === leadId
                        ? {
                              ...item,
                              status: nextStatus,
                              next_action: data.lead?.next_action || item.next_action,
                              activities: data.lead?.activities || item.activities,
                          }
                        : item
                )
            );
            setFeedbackMsg({
                type: 'success',
                text: data.message || 'وضعیت سرنخ با موفقیت به‌روزرسانی شد.',
            });
            router.reload({ only: ['leads', 'stats', 'conversionFunnel'] });
        } catch {
            setFeedbackMsg({
                type: 'error',
                text: 'خطای ارتباط در ذخیره وضعیت سرنخ.',
            });
        } finally {
            setSavingLeadId(null);
        }
    };

    const handleDeleteLead = async (lead: Lead) => {
        try {
            const res = await fetch(`/admin/leads/${lead.id}`, {
                method: 'DELETE',
                headers: { Accept: 'application/json' },
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok && data?.success) {
                setLocalLeads((prev) => prev.filter((item) => item.id !== lead.id));
                setFeedbackMsg({
                    type: 'success',
                    text: `سرنخ «${lead.name}» حذف شد.`,
                });
                router.reload({ only: ['leads', 'stats', 'conversionFunnel'] });
            } else {
                setFeedbackMsg({
                    type: 'error',
                    text: data?.message || 'حذف سرنخ انجام نشد.',
                });
            }
        } catch {
            setFeedbackMsg({
                type: 'error',
                text: 'خطا در ارتباط با سرور هنگام حذف سرنخ.',
            });
        }
    };

    const totalCount = stats.total ?? leads.total ?? 0;
    const registeredCount = stats.registered ?? 0;
    const realRegistrationRate =
        totalCount > 0 ? Math.round((registeredCount / totalCount) * 100) : 0;

    const statCards = [
        { label: 'کل سرنخ‌ها', value: totalCount, cls: 'text-[var(--site-text)]' },
        { label: 'جدید', value: stats.new ?? 0, cls: 'text-sky-600 dark:text-sky-300' },
        {
            label: 'تماس لازم',
            value: stats.contact_needed ?? 0,
            cls: 'text-amber-600 dark:text-amber-300',
        },
        {
            label: 'مشاوره رزروشده',
            value: stats.consultation_booked ?? 0,
            cls: 'text-violet-600 dark:text-violet-300',
        },
        {
            label: 'ثبت‌نام‌شده',
            value: registeredCount,
            cls: 'text-emerald-600 dark:text-emerald-300',
        },
        {
            label: 'درخواست جلسهٔ ارزیابی',
            value: stats.landing_discovery ?? 0,
            cls: 'text-[var(--site-primary-ink)]',
        },
    ];

    return (
        <div className="flex flex-col gap-6">
            {/* Header Banner */}
            <section className="catalog-portal-banner p-6 md:p-8">
                <div className="relative flex flex-wrap items-end justify-between gap-5">
                    <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs font-black text-[#C89A54]">
                            <Target className="size-4" />
                            <span>درخواست‌های جلسهٔ ارزیابی و پیگیری (حالت نمایشی)</span>
                        </div>
                        <h1 className="mt-3 text-2xl font-black text-[#FFF5D9] md:text-3xl">
                            صف شفاف درخواست‌های والدین و نوجوانان از تماس تا جلسهٔ ارزیابی
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-7 text-[#F4E6C0]/85">
                            درخواست‌های ثبت‌شده در فرم جلسهٔ ارزیابی مستقیماً در پایگاه دادهٔ نمایشی ذخیره می‌شوند و شماره موبایل‌ها به‌صورت ماسک‌شده نمایش داده می‌شوند.
                        </p>
                    </div>
                    {canUpdate && (
                        <Link
                            href="/admin/content/leads/create"
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#C89A54] bg-[#FFF5D9] px-4 py-2.5 text-sm font-black text-[#0B2F22] shadow-sm transition hover:opacity-95"
                        >
                            <UserPlus className="size-4 text-[#15543A]" />
                            <span>ثبت سرنخ دستی</span>
                        </Link>
                    )}
                </div>
            </section>

            {/* Real Stats Row (Zero Fake Numbers) */}
            <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {statCards.map((card) => (
                    <div
                        key={card.label}
                        className="catalog-portal-card p-4"
                    >
                        <div className={`text-2xl font-black ${card.cls}`}>{toFa(card.value)}</div>
                        <div className="mt-1 text-xs font-bold text-[var(--site-text-muted)]">
                            {card.label}
                        </div>
                    </div>
                ))}
            </section>

            {/* Real Conversion Funnel */}
            <section className="catalog-portal-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="flex items-center gap-2 text-sm font-black text-[var(--site-text)]">
                            <Target className="size-4 text-[var(--site-primary-ink)]" />
                            <span>مسیر پیگیری درخواست‌های جلسهٔ ارزیابی (بدون شمارندهٔ ساختگی)</span>
                        </h2>
                        <p className="mt-1 text-xs text-[var(--site-text-muted)]">
                            روند واقعی رسیدگی به درخواست‌های ثبت‌شده در حالت نمایشی بدون آمار بازاریابی یا ادعای فروش
                        </p>
                    </div>
                    <div className="rounded-xl border border-[#C89A54]/60 bg-[#15543A] px-3.5 py-2 text-xs font-black text-[#FFF5D9]">
                        درخواست‌های پیگیری‌شده: {toFa(realRegistrationRate)}٪
                    </div>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {(conversionFunnel ?? []).map((stage) => {
                        const tone = funnelTones[stage.key] ?? funnelTones.leads;
                        const pctVal = Math.min(100, Math.max(0, stage.percent_of_first ?? 0));
                        return (
                            <div
                                key={stage.key}
                                className="rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] p-3.5"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-black text-[var(--site-text)]">
                                        {stage.label}
                                    </span>
                                    <span className={`text-sm font-black ${tone.text}`}>
                                        {toFa(stage.count)}
                                    </span>
                                </div>
                                <div className="mt-1 text-[11px] text-[var(--site-text-muted)]">
                                    {stage.hint}
                                </div>
                                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--site-bg)]">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-l from-[#15543A] to-[#C9652B] transition-all"
                                        style={{ width: `${pctVal}%` }}
                                    />
                                </div>
                                <div className="mt-1.5 text-[11px] font-bold text-[var(--site-text-muted)]">
                                    {toFa(pctVal)}٪ از کل سرنخ‌ها
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Feedback Banner */}
            {feedbackMsg && (
                <div
                    role="status"
                    className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-bold ${
                        feedbackMsg.type === 'success'
                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                            : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                    }`}
                >
                    {feedbackMsg.type === 'success' ? (
                        <CheckCircle2 className="size-4 shrink-0" />
                    ) : (
                        <AlertCircle className="size-4 shrink-0" />
                    )}
                    <span>{feedbackMsg.text}</span>
                </div>
            )}

            {/* Search & Filter Bar */}
            <section className="catalog-portal-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                    <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[var(--site-text-muted)]" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && apply()}
                        placeholder="جستجو بر اساس نام، موبایل ماسک‌شده، بازه سنی یا دغدغه..."
                        aria-label="جستجوی سرنخ"
                        className="min-h-[44px] w-full rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] py-2.5 pl-3 pr-10 text-sm text-[var(--site-text)] outline-none focus:border-[#C9652B]"
                    />
                </div>

                <select
                    value={status}
                    onChange={(e) => {
                        const nextStatus = e.target.value;
                        setStatus(nextStatus);
                        apply({ status: nextStatus });
                    }}
                    aria-label="فیلتر بر اساس وضعیت"
                    className="min-h-[44px] rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] px-3.5 py-2.5 text-sm font-bold text-[var(--site-text)] outline-none focus:border-[#C9652B]"
                >
                    <option value="">همه وضعیت‌ها</option>
                    {LEAD_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>

                <div className="flex items-center gap-1 rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] p-1">
                    {[
                        ['recent', 'جدیدترین'],
                        ['score', 'اولویت'],
                    ].map(([key, label]) => (
                        <button
                            key={key}
                            type="button"
                            onClick={() => {
                                setSort(key);
                                apply({ sort: key });
                            }}
                            className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-black transition-colors cursor-pointer ${
                                sort === key
                                    ? 'bg-[#15543A] text-[#FFF5D9]'
                                    : 'text-[var(--site-text-muted)] hover:text-[var(--site-text)]'
                            }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                <button
                    type="button"
                    onClick={() => apply()}
                    className="roshd-btn-emerald-cartouche min-h-[44px] rounded-xl px-5 py-2.5 text-sm font-black transition hover:opacity-95 cursor-pointer"
                >
                    اعمال فیلتر
                </button>
            </section>

            {/* Desktop CRM Table */}
            <section className="catalog-portal-card hidden overflow-hidden lg:block">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-right text-xs">
                        <thead>
                            <tr className="border-b border-[var(--site-border)] bg-[var(--site-card)] text-[11px] font-black text-[var(--site-text-muted)]">
                                <th className="px-4 py-3.5">نام</th>
                                <th className="px-4 py-3.5">موبایل ماسک‌شده</th>
                                <th className="px-4 py-3.5">سن نوجوان</th>
                                <th className="px-4 py-3.5">دغدغه</th>
                                <th className="px-4 py-3.5">منبع</th>
                                <th className="px-4 py-3.5">وضعیت</th>
                                <th className="px-4 py-3.5">تاریخ ثبت</th>
                                <th className="px-4 py-3.5">اقدام بعدی</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--site-border)]">
                            {localLeads.map((lead) => {
                                const canonicalStatus = normalizeLeadStatus(lead.status);
                                const statusMeta = LEAD_STATUS_MAP[canonicalStatus] || LEAD_STATUS_MAP.new;
                                const srcKey = lead.lead_source || lead.source || 'website';
                                const isExpanded = expandedLeadId === lead.id;
                                const isSaving = savingLeadId === lead.id;
                                const maskedPhone = lead.masked_phone || maskIranPhone(lead.phone);

                                return (
                                    <Fragment key={lead.id}>
                                        <tr
                                            data-testid={`lead-row-${lead.id}`}
                                            className="align-top transition-colors hover:bg-[var(--site-card)]/60"
                                        >
                                            <td className="px-4 py-3.5">
                                                <div className="font-black text-[var(--site-text)]">
                                                    {lead.name}
                                                </div>
                                                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                                    <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                                                        {lead.requester_role === 'teen' ? 'نوجوان' : 'والد'}
                                                    </span>
                                                    {lead.isDemoData && (
                                                        <span className="rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                                                            نمونهٔ نمایشی
                                                        </span>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setExpandedLeadId(isExpanded ? null : lead.id)
                                                        }
                                                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--site-primary-ink)] hover:underline cursor-pointer"
                                                    >
                                                        <span>
                                                            سوابق ({toFa(lead.activities?.length ?? 0)})
                                                        </span>
                                                        {isExpanded ? (
                                                            <ChevronUp className="size-3" />
                                                        ) : (
                                                            <ChevronDown className="size-3" />
                                                        )}
                                                    </button>
                                                </div>
                                            </td>

                                            <td className="px-4 py-3.5 font-mono text-xs font-bold text-[var(--site-text)]" dir="ltr">
                                                {maskedPhone}
                                            </td>

                                            <td className="px-4 py-3.5 font-bold text-[var(--site-text)]">
                                                {lead.teen_age_range || lead.child_age || '—'}
                                            </td>

                                            <td className="px-4 py-3.5 max-w-[180px] text-[var(--site-text-muted)]">
                                                <div className="font-bold text-[var(--site-text)]">
                                                    {lead.main_concern || 'مشخص‌نشده'}
                                                </div>
                                                {lead.need && lead.need !== lead.main_concern && (
                                                    <div className="mt-0.5 line-clamp-1 text-[11px]">
                                                        {lead.need}
                                                    </div>
                                                )}
                                            </td>

                                            <td className="px-4 py-3.5">
                                                <div className="font-bold text-[var(--site-text)]">
                                                    {sourceMeta[srcKey] ?? srcKey}
                                                </div>
                                                <div className="mt-1 flex flex-wrap items-center gap-1">
                                                    <span
                                                        className="rounded-md border border-[var(--site-border)] bg-[var(--site-card)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--site-text-muted)]"
                                                        dir="ltr"
                                                    >
                                                        {srcKey}
                                                    </span>
                                                    <span className="rounded-md bg-teal-500/10 px-1.5 py-0.5 text-[10px] font-bold text-teal-700 dark:text-teal-300">
                                                        {lead.funnel || 'ارزیابی اولیه'}
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-4 py-3.5">
                                                <div className="space-y-1.5">
                                                    <select
                                                        value={canonicalStatus}
                                                        disabled={isSaving}
                                                        aria-label={`وضعیت سرنخ ${lead.name}`}
                                                        data-testid={`lead-status-select-${lead.id}`}
                                                        onChange={(e) =>
                                                            handleInlineStatusChange(lead.id, e.target.value)
                                                        }
                                                        className={`min-h-[38px] rounded-xl px-2.5 py-1.5 text-xs font-black ring-1 outline-none cursor-pointer ${statusMeta.toneClass}`}
                                                    >
                                                        {LEAD_STATUS_OPTIONS.map((opt) => (
                                                            <option
                                                                key={opt.value}
                                                                value={opt.value}
                                                                className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white"
                                                            >
                                                                {opt.label}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    {isSaving && (
                                                        <div className="text-[10px] font-bold text-[var(--site-primary-ink)]">
                                                            در حال ذخیره...
                                                        </div>
                                                    )}
                                                </div>
                                            </td>

                                            <td className="px-4 py-3.5 whitespace-nowrap font-bold text-[var(--site-text-muted)]">
                                                {lead.created_at}
                                            </td>

                                            <td className="px-4 py-3.5 min-w-[210px]">
                                                <div className="space-y-1.5">
                                                    <div className="font-bold leading-5 text-[var(--site-text)]">
                                                        {lead.next_action || 'تماس اولیه و پیگیری'}
                                                    </div>
                                                    {lead.consultation_booking && (
                                                        <div className="flex flex-wrap items-center gap-1 text-[10px] font-bold">
                                                            <span className="inline-flex items-center gap-1 rounded-md bg-violet-500/10 px-2 py-0.5 text-violet-700 dark:text-violet-300">
                                                                <Clock className="size-3" />
                                                                {lead.consultation_booking.preferredSlot}
                                                            </span>
                                                            <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-amber-700 dark:text-amber-300">
                                                                {lead.consultation_booking.serviceStatus ||
                                                                    'نیازمند اتصال سرویس'}
                                                            </span>
                                                        </div>
                                                    )}
                                                    <div className="flex items-center gap-2 pt-1">
                                                        {canUpdate && (
                                                            <Link
                                                                href={`/admin/content/leads/${lead.id}/edit`}
                                                                className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--site-primary-ink)] hover:underline"
                                                            >
                                                                <Edit3 className="size-3" />
                                                                <span>جزئیات</span>
                                                            </Link>
                                                        )}
                                                        {canDelete && (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleDeleteLead(lead)}
                                                                aria-label={`حذف ${lead.name}`}
                                                                className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 hover:underline cursor-pointer dark:text-rose-400"
                                                            >
                                                                <Trash2 className="size-3" />
                                                                <span>حذف</span>
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>

                                        {isExpanded && (
                                            <tr key={`${lead.id}-details`} className="bg-[var(--site-card)]/80">
                                                <td colSpan={8} className="px-6 py-4">
                                                    <div className="space-y-2">
                                                        <div className="text-xs font-black text-[var(--site-text)]">
                                                            تاریخچه پیگیری و رویدادهای سرنخ
                                                        </div>
                                                        {lead.activities && lead.activities.length > 0 ? (
                                                            <ol className="grid gap-2 md:grid-cols-2">
                                                                {lead.activities.map((activity) => {
                                                                    const meta =
                                                                        activityMeta[activity.type] ??
                                                                        activityMeta.note;
                                                                    const Icon = meta.icon;
                                                                    return (
                                                                        <li
                                                                            key={activity.id}
                                                                            className="flex items-start gap-2.5 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface)] p-3"
                                                                        >
                                                                            <span
                                                                                className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg ${meta.cls}`}
                                                                            >
                                                                                <Icon className="size-3" />
                                                                            </span>
                                                                            <div className="min-w-0 flex-1">
                                                                                <p className="text-xs leading-5 text-[var(--site-text)]">
                                                                                    {activity.description}
                                                                                </p>
                                                                                <span className="text-[10px] font-bold text-[var(--site-text-muted)]">
                                                                                    {meta.label} · {activity.created_at}
                                                                                </span>
                                                                            </div>
                                                                        </li>
                                                                    );
                                                                })}
                                                            </ol>
                                                        ) : (
                                                            <div className="flex items-center gap-2 text-xs text-[var(--site-text-muted)]">
                                                                <MessageSquareQuote className="size-4" />
                                                                <span>هنوز فعالیتی ثبت نشده است.</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </Fragment>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Mobile Card Layout (Zero Horizontal Overflow — Catalog CRM Cards) */}
            <section className="grid gap-4 lg:hidden">
                {localLeads.map((lead) => {
                    const canonicalStatus = normalizeLeadStatus(lead.status);
                    const statusMeta = LEAD_STATUS_MAP[canonicalStatus] || LEAD_STATUS_MAP.new;
                    const srcKey = lead.lead_source || lead.source || 'website';
                    const maskedPhone = lead.masked_phone || maskIranPhone(lead.phone);
                    const isSaving = savingLeadId === lead.id;

                    return (
                        <article
                            key={lead.id}
                            className="catalog-card-crm space-y-3 p-4"
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#C89A54]/60 bg-[#0B2F22] text-xs font-black text-[#C89A54]">
                                        {lead.name.slice(0, 1)}
                                    </span>
                                    <div>
                                        <h3 className="text-sm font-black text-[var(--site-text)]">
                                            {lead.name}
                                        </h3>
                                        <div
                                            className="mt-0.5 font-mono text-xs font-bold text-[var(--site-text-muted)]"
                                            dir="ltr"
                                        >
                                            {maskedPhone}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-1">
                                    <span className="rounded-lg border border-[#C89A54]/55 bg-[#15543A] px-2 py-0.5 text-[10px] font-black text-[#FFF5D9]">
                                        امتیاز: {toFa(lead.lead_score)}
                                    </span>
                                    <span className="text-[10px] font-bold text-[var(--site-text-muted)]">
                                        {lead.created_at}
                                    </span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] p-3 text-xs">
                                <div>
                                    <div className="text-[10px] font-bold text-[var(--site-text-muted)]">سن نوجوان</div>
                                    <div className="mt-0.5 font-black text-[var(--site-text)]">
                                        {lead.teen_age_range || lead.child_age || '—'}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-[10px] font-bold text-[var(--site-text-muted)]">دغدغه</div>
                                    <div className="mt-0.5 font-black text-[var(--site-text)]">
                                        {lead.main_concern || 'مشخص‌نشده'}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-[10px] font-bold text-[var(--site-text-muted)]">منبع</div>
                                    <div className="mt-0.5 font-bold text-[var(--site-text)]">
                                        {sourceMeta[srcKey] ?? srcKey}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-[10px] font-bold text-[var(--site-text-muted)]">مرحله قیف</div>
                                    <div className="mt-0.5 font-black text-[var(--site-primary-ink)]">
                                        {lead.funnel || 'ارزیابی اولیه'}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label
                                    htmlFor={`mobile-status-${lead.id}`}
                                    className="block text-[11px] font-black text-[var(--site-text-muted)]"
                                >
                                    وضعیت سرنخ (تغییر مستقیم)
                                </label>
                                <select
                                    id={`mobile-status-${lead.id}`}
                                    value={canonicalStatus}
                                    disabled={isSaving}
                                    onChange={(e) =>
                                        handleInlineStatusChange(lead.id, e.target.value)
                                    }
                                    className={`min-h-[44px] w-full rounded-xl px-3 py-2 text-xs font-black ring-1 outline-none ${statusMeta.toneClass}`}
                                >
                                    {LEAD_STATUS_OPTIONS.map((opt) => (
                                        <option
                                            key={opt.value}
                                            value={opt.value}
                                            className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white"
                                        >
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#C9652B]/35 bg-[#C9652B]/10 p-3 text-xs">
                                <div>
                                    <div className="text-[10px] font-black text-[#C9652B]">
                                        اقدام بعدی
                                    </div>
                                    <div className="mt-0.5 font-bold text-[var(--site-text)]">
                                        {lead.next_action || 'تماس اولیه و پیگیری'}
                                    </div>
                                </div>
                                {canUpdate && (
                                    <Link
                                        href={`/admin/content/leads/${lead.id}/edit`}
                                        className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#C89A54]/60 bg-[#0B2F22] px-3 py-1.5 text-[11px] font-black text-[#FFF5D9]"
                                    >
                                        <Edit3 className="size-3 text-[#C89A54]" />
                                        <span>پرونده</span>
                                    </Link>
                                )}
                            </div>
                        </article>
                    );
                })}
            </section>

            {localLeads.length === 0 && (
                <div className="flex flex-col items-center gap-3 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] py-16 text-center shadow-soft">
                    <Target className="size-8 text-[var(--site-text-muted)]" />
                    <p className="text-sm font-black text-[var(--site-text)]">
                        سرنخی با این فیلتر پیدا نشد.
                    </p>
                </div>
            )}

            {leads.links && leads.links.length > 3 && (
                <div className="flex items-center justify-center gap-1.5">
                    {leads.links.map((link, index) => (
                        <button
                            key={index}
                            type="button"
                            disabled={!link.url}
                            onClick={() => link.url && router.get(link.url)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                                link.active
                                    ? 'bg-[var(--site-primary)] text-[var(--site-primary-contrast)]'
                                    : 'bg-[var(--site-card)] text-[var(--site-text-muted)]'
                            }`}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

LeadsIndex.layout = (page: ReactNode) => <AdminLayout title="سرنخ‌ها و CRM">{page}</AdminLayout>;
