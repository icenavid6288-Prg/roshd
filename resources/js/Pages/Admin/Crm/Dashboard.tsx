import { Link, usePage } from '@inertiajs/react';
import {
    Activity, ArrowLeft, ArrowUpLeft, BarChart3, Bell, BellRing, CalendarClock, Clock, Filter, Megaphone,
    MessageSquareQuote, PhoneCall, RefreshCw, ShoppingBag, StickyNote, Target, TrendingUp, UserPlus, Users,
} from 'lucide-react';
import type { ReactNode } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import type { PageProps } from '@/types';

interface Stats { total: number; new_this_week: number; customers: number; registered: number; linked: number; conversion_rate: number; registration_rate: number; to_customer_rate: number; }
interface FunnelStage { key: string; count: number; percent_of_total: number; conversion_from_previous: number | null; }
interface CampaignRun { status: string; recipients_count: number; sent_count: number; failed_count: number; started_at: string | null; completed_at: string | null; }
interface Campaign { id: number; name: string; channel: string; trigger: string; status: string; scheduled_at: string | null; total_recipients: number; sent_count: number; failed_count: number; latest_run: CampaignRun | null; }
interface ActivityItem { id: number; type: string; description: string; created_at: string; lead: { id: number; name: string; phone: string; status: string } | null; }
interface AttentionLead { id: number; name: string; phone: string; need?: string | null; status: string; last_activity_at: string; note?: string | null; }
interface Attention { stale: AttentionLead[]; follow_up: AttentionLead[]; consultation: AttentionLead[]; }
interface TrendDay { label: string; new: number; customers: number; }

const statusMeta: Record<string, { label: string; cls: string }> = {
    new: { label: 'جدید', cls: 'bg-sky-50 text-sky-700 ring-sky-200' },
    contacted: { label: 'تماس گرفته‌شده', cls: 'bg-violet-50 text-violet-700 ring-violet-200' },
    interested: { label: 'علاقه‌مند', cls: 'bg-amber-50 text-amber-700 ring-amber-200' },
    consultation: { label: 'مشاوره', cls: 'bg-blue-50 text-blue-700 ring-blue-200' },
    registered: { label: 'ثبت‌نام‌کرده', cls: 'bg-brand-100 text-brand-800 ring-brand-200' },
    customer: { label: 'مشتری', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
};

const stageColors: Record<string, { bar: string; text: string }> = {
    new: { bar: 'bg-sky-400', text: 'text-sky-600' },
    contacted: { bar: 'bg-violet-400', text: 'text-violet-600' },
    interested: { bar: 'bg-amber-400', text: 'text-amber-600' },
    consultation: { bar: 'bg-blue-400', text: 'text-blue-600' },
    registered: { bar: 'bg-brand-500', text: 'text-brand-600' },
    customer: { bar: 'bg-emerald-500', text: 'text-emerald-600' },
};

const channelMeta: Record<string, string> = { sms: 'پیامک', email: 'ایمیل', in_app: 'اعلان پنل' };
const triggerMeta: Record<string, string> = { manual: 'اجرای دستی', lead_created: 'ثبت لید جدید', course_purchased: 'خرید دوره', inactive_user: 'کاربر غیرفعال' };
const runStatusMeta: Record<string, { label: string; cls: string }> = {
    queued: { label: 'در صف اجرا', cls: 'bg-blue-50 text-blue-700' },
    running: { label: 'در حال اجرا', cls: 'bg-amber-50 text-amber-700' },
    completed: { label: 'آخرین اجرا موفق', cls: 'bg-emerald-50 text-emerald-700' },
    failed: { label: 'آخرین اجرا ناموفق', cls: 'bg-red-50 text-red-700' },
};

const activityMeta: Record<string, { icon: typeof StickyNote; cls: string; label: string }> = {
    note: { icon: StickyNote, cls: 'bg-soft-gray text-navy/60', label: 'یادداشت' },
    call: { icon: PhoneCall, cls: 'bg-violet-50 text-violet-600', label: 'تماس' },
    follow_up: { icon: Bell, cls: 'bg-amber-50 text-amber-600', label: 'پیگیری' },
    status_change: { icon: RefreshCw, cls: 'bg-blue-50 text-blue-600', label: 'تغییر مرحله' },
    registration: { icon: UserPlus, cls: 'bg-brand-100 text-brand-700', label: 'ثبت‌نام' },
    purchase: { icon: ShoppingBag, cls: 'bg-emerald-50 text-emerald-600', label: 'خرید' },
    reminder: { icon: Bell, cls: 'bg-amber-50 text-amber-600', label: 'یادآوری' },
};

export default function CrmDashboard() {
    const { stats, funnel, campaigns, attention, trend, trend_totals, activities } = usePage<PageProps & { stats: Stats; funnel: FunnelStage[]; campaigns: Campaign[]; attention: Attention; trend: TrendDay[]; trend_totals: { new: number; customers: number }; activities: ActivityItem[] }>().props;

    const kpis = [
        { label: 'کل سرنخ‌ها', value: stats.total, sub: `${stats.linked} متصل به حساب`, cls: 'text-[var(--site-text)]', icon: Users },
        { label: 'جدید این هفته', value: stats.new_this_week, sub: 'در انتظار اولین تماس', cls: 'text-[var(--site-primary-ink)]', icon: Filter },
        { label: 'مشتری', value: stats.customers, sub: 'خرید موفق داشته‌اند', cls: 'text-emerald-700 dark:text-emerald-300', icon: ShoppingBag },
        { label: 'نرخ تبدیل', value: `${stats.conversion_rate}٪`, sub: `${stats.registered} ثبت‌نام‌کرده`, cls: 'text-[#C9652B]', icon: TrendingUp },
    ];

    return <div className="flex flex-col gap-6">
        <section className="catalog-portal-banner p-6 md:p-8">
            <div className="relative flex flex-wrap items-end justify-between gap-5">
                <div>
                    <div className="flex items-center gap-2 text-xs font-black text-[#C89A54]"><Target className="size-4" /> داشبورد اختصاصی CRM</div>
                    <h1 className="mt-3 text-2xl font-black text-[#FFF5D9] md:text-3xl">از اولین بازدید تا خرید، همه‌چیز یکجا.</h1>
                    <p className="mt-2 max-w-2xl text-sm leading-7 text-[#F4E6C0]/85">قیف سرنخ‌ها، نرخ تبدیل هر مرحله، کمپین‌های در حال اجرا و آخرین فعالیت‌های تیم فروش — همه به‌صورت خودکار از دیتابیس.</p>
                </div>
                <Link href="/admin/leads" className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#C89A54] bg-[#FFF5D9] px-4 py-3 text-sm font-black text-[#0B2F22] shadow-sm hover:opacity-95"><Users className="size-4 text-[#15543A]" /> مدیریت سرنخ‌ها</Link>
            </div>
        </section>

        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {kpis.map((card) => {
                const Icon = card.icon;
                return <div key={card.label} className="catalog-portal-card p-4">
                    <div className="flex items-center justify-between"><span className="flex size-10 items-center justify-center rounded-xl border border-[#C89A54]/60 bg-[#0B2F22] text-[#C89A54]"><Icon className="size-4" aria-hidden /></span></div>
                    <div className={`mt-3 text-2xl font-black ${card.cls}`}>{card.value}</div>
                    <div className="mt-1 text-[0.68rem] font-black text-[var(--site-text)]">{card.label}</div>
                    <div className="mt-0.5 text-[0.62rem] font-bold text-[var(--site-text-muted)]">{card.sub}</div>
                </div>;
            })}
        </section>

        <section className="catalog-portal-card p-5">
            <div className="flex items-center justify-between">
                <div><h2 className="flex items-center gap-2 text-sm font-black text-[var(--site-text)]"><BellRing className="size-4 text-[#C9652B]" /> سرنخ‌های نیازمند توجه</h2><p className="mt-1 text-[0.68rem] text-[var(--site-text-muted)]">لیدهایی که همین امروز باید پیگیری شوند</p></div>
                <Link href="/admin/leads" className="inline-flex items-center gap-1 text-[0.68rem] font-black text-[var(--site-primary-ink)] hover:underline"><ArrowLeft className="size-3.5" /> همه سرنخ‌ها</Link>
            </div>
            <div className="mt-5 grid gap-4 lg:grid-cols-3">
                <AttentionCard
                    title="بی‌پاسخ بیش از ۳ روز"
                    description="آخرین فعالیتشان قدیمی است"
                    icon={Clock}
                    tone="amber"
                    leads={attention.stale}
                />
                <AttentionCard
                    title="پیگیری باز مانده"
                    description="یادداشت پیگیری هنوز بسته نشده"
                    icon={BellRing}
                    tone="blue"
                    leads={attention.follow_up}
                    showNote
                />
                <AttentionCard
                    title="در مرحله مشاوره"
                    description="آماده تبدیل به ثبت‌نام"
                    icon={PhoneCall}
                    tone="violet"
                    leads={attention.consultation}
                />
            </div>
        </section>

        <section className="catalog-portal-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div><h2 className="flex items-center gap-2 text-sm font-black text-[var(--site-text)]"><BarChart3 className="size-4 text-[var(--site-primary-ink)]" /> روند ۳۰ روز اخیر</h2><p className="mt-1 text-[0.68rem] text-[var(--site-text-muted)]">لیدهای جدید هر روز و مشتریانی که در همان روز تبدیل شدند</p></div>
                <div className="flex items-center gap-3 text-[0.65rem] font-black text-[var(--site-text-muted)]">
                    <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-[#15543A]" /> لید جدید: {trend_totals.new}</span>
                    <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-[#C9652B]" /> مشتری: {trend_totals.customers}</span>
                </div>
            </div>
            <div className="crm-trend-chart mt-5 h-64 w-full flex items-end gap-1.5 pt-4 pb-2 px-1 border-b border-[var(--site-border)]" dir="ltr">
                {(() => {
                    const maxDay = Math.max(1, ...trend.map((d) => Math.max(d.new, d.customers)));
                    return trend.map((day, idx) => (
                        <div key={`${day.label}-${idx}`} className="flex-1 flex flex-col items-center justify-end h-full gap-1 group" title={`${day.label}: لید ${day.new} | مشتری ${day.customers}`}>
                            <div className="w-full flex items-end justify-center gap-0.5 flex-1">
                                <div
                                    className="w-2 rounded-t bg-[#15543A] transition-all"
                                    style={{ height: `${Math.max(4, Math.round((day.new / maxDay) * 100))}%` }}
                                />
                                <div
                                    className="w-2 rounded-t bg-[#C9652B] transition-all"
                                    style={{ height: `${Math.max(4, Math.round((day.customers / maxDay) * 100))}%` }}
                                />
                            </div>
                            {idx % 5 === 0 && (
                                <span className="text-[9px] font-bold text-[var(--site-text-muted)] truncate">{day.label}</span>
                            )}
                        </div>
                    ));
                })()}
            </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-5">
            <section className="catalog-portal-card p-5 xl:col-span-3">
                <div className="flex items-center justify-between">
                    <div><h2 className="text-sm font-black text-[var(--site-text)]">قیف سرنخ‌ها</h2><p className="mt-1 text-[0.68rem] text-[var(--site-text-muted)]">تعداد سرنخ‌ها در هر مرحله و نرخ عبور به مرحله بعد</p></div>
                    <span className="rounded-lg border border-[var(--site-border)] bg-[var(--site-card)] px-2.5 py-1 text-[0.62rem] font-black text-[var(--site-primary-ink)]">نرخ تبدیل کل: {stats.conversion_rate}٪</span>
                </div>
                <div className="mt-6 space-y-3">
                    {funnel.map((stage, index) => {
                        const color = stageColors[stage.key] ?? stageColors.new;
                        const meta = statusMeta[stage.key] ?? statusMeta.new;
                        const width = stage.count > 0 ? Math.max(8, stage.percent_of_total) : 0;
                        return <div key={stage.key}>
                            {index > 0 && <div className="mb-3 flex items-center justify-center gap-2 text-[0.62rem] font-black text-[var(--site-text-muted)]"><ArrowUpLeft className="size-3 rotate-90 text-[#C9652B]" aria-hidden />{stage.conversion_from_previous !== null ? `${stage.conversion_from_previous}٪ عبور از مرحله قبل` : 'بدون داده'}</div>}
                            <div className="flex items-center gap-3">
                                <span className={`w-28 shrink-0 rounded-lg px-2 py-1 text-center text-[0.65rem] font-black ring-1 ${meta.cls}`}>{meta.label}</span>
                                <div className="h-7 flex-1 overflow-hidden rounded-lg border border-[var(--site-border)] bg-[var(--site-card)]">
                                    <div className="flex h-full items-center rounded-lg bg-gradient-to-l from-[#15543A] to-[#C9652B] px-3 text-[#FFF5D9]" style={{ width: `${width}%` }}><span className="truncate text-[0.68rem] font-black">{stage.count}</span></div>
                                </div>
                                <span className={`w-16 shrink-0 text-left text-[0.68rem] font-black ${color.text}`}>{stage.percent_of_total}٪</span>
                            </div>
                        </div>;
                    })}
                </div>
                <div className="mt-6 grid grid-cols-2 gap-3 rounded-xl border border-[#C89A54]/60 bg-[var(--site-card)] p-4 sm:grid-cols-3">
                    <div><div className="text-[0.62rem] font-black text-[var(--site-text-muted)]">نرخ ثبت‌نام (از کل لیدها)</div><div className="mt-1 text-lg font-black text-[var(--site-primary-ink)]">{stats.registration_rate}٪</div></div>
                    <div><div className="text-[0.62rem] font-black text-[var(--site-text-muted)]">تبدیل ثبت‌نام‌شده به مشتری</div><div className="mt-1 text-lg font-black text-[#C9652B]">{stats.to_customer_rate}٪</div></div>
                    <div className="col-span-2 sm:col-span-1"><div className="text-[0.62rem] font-black text-[var(--site-text-muted)]">مشتریان فعلی</div><div className="mt-1 text-lg font-black text-[var(--site-text)]">{stats.customers}</div></div>
                </div>
            </section>

            <section className="catalog-portal-card p-5 xl:col-span-2">
                <div className="flex items-center justify-between">
                    <div><h2 className="text-sm font-black text-[var(--site-text)]">کمپین‌های در حال اجرا</h2><p className="mt-1 text-[0.68rem] text-[var(--site-text-muted)]">کمپین‌های فعال و در صف ارسال</p></div>
                    <Link href="/admin/marketing" className="inline-flex items-center gap-1 text-[0.68rem] font-black text-[var(--site-primary-ink)] hover:underline"><Megaphone className="size-3.5" /> اتومارکتینگ</Link>
                </div>
                {campaigns.length > 0 ? <div className="mt-5 space-y-4">
                    {campaigns.map((campaign) => {
                        const total = campaign.total_recipients;
                        const progress = total > 0 ? Math.min(100, Math.round(campaign.sent_count / total * 100)) : 0;
                        return <div key={campaign.id} className="rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] p-4">
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <h3 className="truncate text-xs font-black text-[var(--site-text)]">{campaign.name}</h3>
                                    <div className="mt-1.5 flex flex-wrap gap-1.5 text-[0.6rem] font-bold">
                                        <span className="rounded-md bg-[var(--site-surface)] px-1.5 py-0.5 text-[var(--site-text-muted)]">{channelMeta[campaign.channel] ?? campaign.channel}</span>
                                        <span className="rounded-md bg-[var(--site-surface)] px-1.5 py-0.5 text-[var(--site-text-muted)]">{triggerMeta[campaign.trigger] ?? campaign.trigger}</span>
                                        {campaign.status === 'running' ? <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-amber-700">کمپین در حال اجرا</span> : <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-emerald-700">کمپین فعال</span>}
                                        {campaign.latest_run && <span className={`rounded-md px-1.5 py-0.5 ${runStatusMeta[campaign.latest_run.status]?.cls ?? 'bg-[var(--site-surface)] text-[var(--site-text-muted)]'}`}>{runStatusMeta[campaign.latest_run.status]?.label ?? campaign.latest_run.status}</span>}
                                        {campaign.scheduled_at && <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-1.5 py-0.5 text-blue-700"><CalendarClock className="size-3" /> {campaign.scheduled_at}</span>}
                                    </div>
                                </div>
                                <div className="shrink-0 text-left"><div className="text-xs font-black text-[var(--site-text)]">{progress}٪</div><div className="text-[0.6rem] font-bold text-[var(--site-text-muted)]">{campaign.sent_count} از {total}</div></div>
                            </div>
                            <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--site-surface)]"><div className="h-full rounded-full bg-gradient-to-l from-[#15543A] to-[#C9652B]" style={{ width: `${progress}%` }} /></div>
                            {campaign.latest_run && <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[0.6rem] font-bold text-[var(--site-text-muted)]"><span>{campaign.latest_run.sent_count} ارسال از {campaign.latest_run.recipients_count} گیرنده در آخرین اجرا</span>{campaign.latest_run.failed_count > 0 && <span className="text-red-600">{campaign.latest_run.failed_count} ناموفق</span>}{campaign.latest_run.completed_at && <span>{campaign.latest_run.completed_at}</span>}</div>}
                        </div>;
                    })}
                </div> : <div className="mt-6 flex flex-col items-center gap-2 rounded-xl border border-dashed border-[var(--site-border)] bg-[var(--site-card)] py-10 text-center"><Megaphone className="size-6 text-[var(--site-text-muted)]" /><p className="text-[0.7rem] font-black text-[var(--site-text-muted)]">کمپین فعالی در جریان نیست</p><Link href="/admin/marketing/create" className="mt-1 text-[0.68rem] font-black text-[var(--site-primary-ink)] hover:underline">ساخت کمپین جدید</Link></div>}
            </section>
        </div>

        <section className="catalog-portal-card p-5">
            <div className="flex items-center justify-between">
                <div><h2 className="flex items-center gap-2 text-sm font-black text-[var(--site-text)]"><Activity className="size-4 text-[var(--site-primary-ink)]" /> آخرین فعالیت سرنخ‌ها</h2><p className="mt-1 text-[0.68rem] text-[var(--site-text-muted)]">تازه‌ترین رویدادهای فرم، ثبت‌نام، خرید و یادآوری در سراسر قیف</p></div>
                <Link href="/admin/leads" className="inline-flex items-center gap-1 text-[0.68rem] font-black text-[var(--site-primary-ink)] hover:underline"><ArrowLeft className="size-3.5" /> همه سرنخ‌ها</Link>
            </div>
            {activities.length > 0 ? <ol className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {activities.map((activity) => {
                    const meta = activityMeta[activity.type] ?? activityMeta.note;
                    const Icon = meta.icon;
                    const leadStatus = activity.lead ? (statusMeta[activity.lead.status] ?? statusMeta.new) : null;
                    return <li key={activity.id} className="catalog-card-crm flex items-start gap-3 p-3.5">
                        <span className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl ${meta.cls}`}><Icon className="size-4" aria-hidden /></span>
                        <div className="min-w-0 flex-1">
                            {activity.lead ? <div className="flex items-center justify-between gap-2">
                                <Link href={`/admin/content/leads/${activity.lead.id}/edit`} className="truncate text-xs font-black text-[var(--site-text)] hover:text-[var(--site-primary-ink)]">{activity.lead.name}</Link>
                                {leadStatus && <span className={`shrink-0 rounded-full px-2 py-0.5 text-[0.58rem] font-black ring-1 ${leadStatus.cls}`}>{leadStatus.label}</span>}
                            </div> : <div className="text-xs font-black text-[var(--site-text-muted)]">سرنخ حذف‌شده</div>}
                            <p className="mt-1 text-[0.7rem] leading-5 text-[var(--site-text-muted)]">{activity.description}</p>
                            <div className="mt-1 flex items-center gap-1.5 text-[0.6rem] font-bold text-[var(--site-text-muted)]"><span>{meta.label}</span><span>•</span><span>{activity.created_at}</span>{activity.lead && <span dir="ltr">• {activity.lead.phone}</span>}</div>
                        </div>
                    </li>;
                })}
            </ol> : <div className="mt-6 flex flex-col items-center gap-2 rounded-xl border border-dashed border-[var(--site-border)] bg-[var(--site-card)] py-12 text-center"><MessageSquareQuote className="size-6 text-[var(--site-text-muted)]" /><p className="text-[0.7rem] font-black text-[var(--site-text-muted)]">هنوز فعالیتی ثبت نشده است — با اولین فرم تماس یا ثبت‌نام، اینجا پر می‌شود.</p></div>}
        </section>

        <section className="rounded-2xl border border-[#C89A54]/60 bg-[var(--site-card)] p-4">
            <div className="flex items-start gap-2 text-[0.7rem] leading-6 text-[var(--site-text-muted)]"><ArrowLeft className="mt-0.5 size-4 shrink-0 text-[var(--site-primary-ink)]" aria-hidden /><p>این داشبورد خودکار ساخته می‌شود: فرم تماس، ثبت‌نام، آنبوردینگ، خرید موفق و یادآوری‌های خودکار هرکدام لید می‌سازند و در همین قیف و تاریخچه دیده می‌شوند.</p></div>
        </section>
    </div>;
}

function AttentionCard({ title, description, icon: Icon, tone, leads, showNote }: { title: string; description: string; icon: typeof Clock; tone: 'amber' | 'blue' | 'violet'; leads: AttentionLead[]; showNote?: boolean; }) {
    const tones = {
        amber: { icon: 'bg-amber-50 text-amber-700', badge: 'bg-amber-100 text-amber-800', empty: 'text-amber-500/40' },
        blue: { icon: 'bg-blue-50 text-blue-700', badge: 'bg-blue-100 text-blue-800', empty: 'text-blue-500/40' },
        violet: { icon: 'bg-violet-50 text-violet-700', badge: 'bg-violet-100 text-violet-800', empty: 'text-violet-500/40' },
    }[tone];

    return <div className="flex flex-col rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] p-4">
        <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5"><span className={`flex size-9 items-center justify-center rounded-xl ${tones.icon}`}><Icon className="size-4" aria-hidden /></span><div><h3 className="text-xs font-black text-[var(--site-text)]">{title}</h3><p className="mt-0.5 text-[0.62rem] text-[var(--site-text-muted)]">{description}</p></div></div>
            {leads.length > 0 && <span className={`rounded-full px-2.5 py-1 text-[0.62rem] font-black ${tones.badge}`}>{leads.length}</span>}
        </div>
        <div className="mt-4 flex-1 space-y-2.5">
            {leads.length > 0 ? leads.map((lead) => {
                const leadStatus = statusMeta[lead.status] ?? statusMeta.new;
                return <div key={lead.id} className="catalog-card-crm p-3">
                    <div className="flex items-center justify-between gap-2">
                        <Link href={`/admin/content/leads/${lead.id}/edit`} className="truncate text-xs font-black text-[var(--site-text)] hover:text-[var(--site-primary-ink)]">{lead.name}</Link>
                        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[0.58rem] font-black ring-1 ${leadStatus.cls}`}>{leadStatus.label}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 text-[0.6rem] font-bold text-[var(--site-text-muted)]"><span dir="ltr">{lead.phone}</span><span>•</span><span>{lead.last_activity_at}</span></div>
                    {showNote && lead.note && <p className="mt-1.5 truncate text-[0.62rem] leading-4 text-[var(--site-text-muted)]" title={lead.note}>{lead.note}</p>}
                    {lead.need && <span className="mt-1.5 inline-block rounded-md border border-[var(--site-border)] bg-[var(--site-surface)] px-1.5 py-0.5 text-[0.6rem] font-bold text-[var(--site-text-muted)]">{lead.need}</span>}
                </div>;
            }) : <div className="flex flex-col items-center gap-1.5 rounded-lg border border-dashed border-[var(--site-border)] bg-[var(--site-surface)] py-8 text-center"><Icon className={`size-5 ${tones.empty}`} aria-hidden /><span className="text-[0.65rem] font-bold text-[var(--site-text-muted)]">فعلاً خالی است</span></div>}
        </div>
        <Link href={`/admin/leads`} className="mt-3 text-center text-[0.62rem] font-black text-[var(--site-primary-ink)] hover:underline">مشاهده در مدیریت سرنخ‌ها</Link>
    </div>;
}

CrmDashboard.layout = (page: ReactNode) => <AdminLayout title="داشبورد CRM">{page}</AdminLayout>;
