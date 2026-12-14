import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarDays,
    CheckCircle2,
    ClipboardList,
    ExternalLink,
    FolderKanban,
    Lock,
    Paperclip,
    ShieldCheck,
    SlidersHorizontal,
    Users,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import {
    MansionStatusIndicator,
    MansionSurfaceCard,
    MansionThresholdHeader,
} from '@/Components/Mansion/DesignSystem';
import MansionShell from '@/Components/Mansion/MansionShell';
import RoomSecondLayerDrawer from '@/Components/Mansion/RoomSecondLayerDrawer';
import ServicesHealthWidget from '@/Components/ServicesHealthWidget';
import SiteThemeColorCustomizer from '@/Components/Admin/SiteThemeColorCustomizer';
import {
    AcademyBookIcon,
    DesignSystemSwatchIcon,
} from '@/Components/ui/StudioIcons';
import {
    DELIVERABLE_STATUS_META,
    type AdminDeliverablesSummary,
    type DeliverableStatusKey,
} from '@/lib/deliverablePipeline';
import { formatNumber } from '@/lib/format';
import { DEMO_MODE_BANNER_LABEL, DEMO_MODE_LABEL } from '@/lib/mansionDemoAuth';
import { MAIN_COURSE_TITLE } from '@/lib/mansionRooms';
import type { AdminOperationalQueueItem } from '@/lib/panelExperienceLogic';
import type { PageProps } from '@/types';

interface AdminRecentDeliverable {
    id: number;
    studentName: string;
    stageNumber: number;
    title: string;
    submittedAt: string;
    statusKey: DeliverableStatusKey;
    statusLabel: string;
    hasFeedback: boolean;
    feedback?: string | null;
    nextStep?: string | null;
    attachmentName?: string | null;
    attachmentUrl?: string | null;
    externalUrl?: string | null;
    isDemoData?: boolean;
}

interface DashboardProps {
    authorized?: boolean;
    guardDeniedTitle?: string;
    guardDeniedMessage?: string;
    operational_queues?: {
        freshRegistrations: AdminOperationalQueueItem[];
        todaysFollowUps: AdminOperationalQueueItem[];
        noActionItems: AdminOperationalQueueItem[];
    };
    recent_audit_count?: number;
    deliverables_summary?: AdminDeliverablesSummary;
    recent_deliverables?: AdminRecentDeliverable[];
    course_overview?: {
        title: string;
        stages_count: number;
        phases_count: number;
        finalized_fields_count: number;
        tuition_label: string;
        capacity_label: string;
    };
    sessions_overview?: {
        total_sessions: number;
        upcoming_sessions: number;
        available_slots: number;
    };
    users_overview?: {
        students_count: number;
        parent_links_count: number;
        leads_count: number;
        roles_count: number;
    };
}

export default function Dashboard() {
    const {
        authorized = true,
        guardDeniedTitle,
        guardDeniedMessage,
        operational_queues,
        recent_audit_count = 0,
        deliverables_summary,
        recent_deliverables = [],
        course_overview,
        sessions_overview,
        users_overview,
        public_executive_specs,
    } = usePage<PageProps & DashboardProps>().props;

    const [analyticsDrawerOpen, setAnalyticsDrawerOpen] = useState(false);

    if (authorized === false) {
        return (
            <div
                className="catalog-paper-grain flex min-h-screen flex-col items-center justify-center bg-[#061C14] px-6 py-16 text-center text-[#FAF8F2]"
                dir="rtl"
                data-testid="admin-access-denied"
            >
                <Head title="ورود به تالار راهبری · عمارت رشد" />
                <div className="mansion-arch-chamber w-full max-w-md rounded-3xl p-8">
                    <span className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-[#C89A54] bg-[#0B2F22] text-[#E2BC7D]">
                        <Lock className="size-5" aria-hidden />
                    </span>
                    <h1 className="mt-4 text-lg font-black text-[#FAF8F2]">
                        {guardDeniedTitle || 'ورود به تالار راهبری نیازمند انتخاب نقش مدیریت است'}
                    </h1>
                    <p className="mt-2 text-xs leading-6 text-[#D7E2DA]">
                        {guardDeniedMessage ||
                            'برای مشاهدهٔ تالار راهبری، در صفحهٔ ورود نقش «مدیریت» را در حالت نمایشی انتخاب کنید.'}
                    </p>
                    <Link
                        href="/login?required=admin&next=%2Fadmin"
                        className="roshd-btn-primary mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl px-5 py-2.5 text-xs font-black"
                    >
                        انتخاب نقش مدیریت در صفحهٔ ورود
                    </Link>
                </div>
            </div>
        );
    }

    const queues = operational_queues || {
        freshRegistrations: [],
        todaysFollowUps: [],
        noActionItems: [],
    };

    const dlSummary = deliverables_summary || {
        total: recent_deliverables.length,
        submittedCount: 0,
        inReviewCount: 0,
        gradedCount: 0,
    };

    const queueColumns = [
        {
            id: 'fresh-registrations',
            title: 'ثبت‌نام‌های تازه (دادهٔ نمایشی)',
            items: queues.freshRegistrations,
            emptyText: 'ثبت‌نام تازه‌ای در صف نمونه نیست.',
            tone: 'emerald' as const,
        },
        {
            id: 'todays-followups',
            title: 'پیگیری امروز (دادهٔ نمایشی)',
            items: queues.todaysFollowUps,
            emptyText: 'موردی برای پیگیری امروز در صف نمونه نیست.',
            tone: 'copper' as const,
        },
        {
            id: 'no-action-items',
            title: 'موارد بدون اقدام (دادهٔ نمایشی)',
            items: queues.noActionItems,
            emptyText: 'همه سرنخ‌های نمونه حداقل یک اقدام ثبت‌شده دارند.',
            tone: 'amber' as const,
        },
    ];

    const sixPillars = [
        {
            title: '۱. نمای کلی و صف‌های عملیاتی',
            badge: 'حالت نمایشی',
            desc: `${formatNumber(queues.freshRegistrations.length + queues.todaysFollowUps.length)} پروندهٔ فعال در صف نمونه و ${formatNumber(recent_audit_count)} رخداد حسابرسی ثبت‌شده.`,
            href: '#deliverables-overview',
            cta: 'مشاهده صف خروجی‌ها ↓',
        },
        {
            title: '۲. CRM و درخواست‌های ارزیابی',
            badge: 'دادهٔ نمایشی',
            desc: `${formatNumber(users_overview?.leads_count ?? 0)} درخواست ارزیابی و پیگیری ثبت‌شده در صف تماس و گفت‌وگو.`,
            href: '/admin/leads',
            secondaryHref: '/crm',
            cta: 'درخواست‌های ارزیابی ←',
            secondaryCta: 'CRM ←',
        },
        {
            title: '۳. دوره و محتوای ۱۲ مرحله',
            badge: 'منبع محتوا',
            desc: `دورهٔ «${course_overview?.title || MAIN_COURSE_TITLE}» با ${formatNumber(course_overview?.stages_count ?? 12)} در در ${formatNumber(course_overview?.phases_count ?? 6)} فاز عملی.`,
            href: '/admin/courses',
            secondaryHref: '/admin/assignments',
            cta: 'مدیریت دوره و مراحل ←',
            secondaryCta: 'تکالیف ۱۲ در ←',
        },
        {
            title: '۴. جلسه، زمان‌بندی و ظرفیت',
            badge: 'دادهٔ نمایشی',
            desc: `${formatNumber(sessions_overview?.upcoming_sessions ?? 0)} جلسه پیش‌رو · ${formatNumber(sessions_overview?.available_slots ?? 0)} زمان آزاد کوچ · ظرفیت: ${course_overview?.capacity_label || 'به‌زودی'}`,
            href: '/dashboard/calendar',
            cta: 'گاه‌شمار و جلسه‌ها ←',
        },
        {
            title: '۵. کاربران و نقش‌های چهارگانه',
            badge: 'حالت نمایشی',
            desc: `${formatNumber(users_overview?.students_count ?? 0)} نوجوان نمونه، ${formatNumber(users_overview?.parent_links_count ?? 0)} پیوند والد-نوجوان و دسترسی ۴ نقش.`,
            href: '/admin/users',
            cta: 'مدیریت کاربران ←',
        },
        {
            title: '۶. مشخصات اجرایی و تماس',
            badge: 'منبع واحد حقیقت',
            desc: public_executive_specs?.hasAnyFinalizedCourseSpec
                ? `${formatNumber(public_executive_specs.finalizedCourseLabels.length)} مورد از ۵ مشخصهٔ دوره منتشر شده است.`
                : 'مشخصات دوره و راه‌های تماس رسمی قابل ویرایش مستقیم در حالت نمایشی.',
            href: '/admin/executive-specs',
            cta: 'ویرایش مشخصات اجرایی و تماس ←',
        },
    ];

    return (
        <MansionShell roomId="admin_hall" testId="admin-mansion-shell">
            <Head title={`تالار راهبری عمارت · مدیریت (${DEMO_MODE_BANNER_LABEL})`} />

            <div className="mx-auto flex w-full max-w-6xl flex-col gap-5" data-testid="admin-operational-dashboard">
                {/* Deep Emerald Threshold Header */}
                <MansionThresholdHeader
                    eyebrow={`تالار راهبری عمارت · ${DEMO_MODE_BANNER_LABEL}`}
                    title={`نمای راهبری شش‌گانه و صف‌های عملیاتی (${DEMO_MODE_BANNER_LABEL})`}
                    subtitle={`آمار داده‌ی نمونه (غیرواقعی): ${formatNumber(queues.freshRegistrations.length)} ثبت‌نام نمونه · ${formatNumber(queues.todaysFollowUps.length)} پیگیری نمونه · ${formatNumber(dlSummary.total)} خروجی نمونه · ${formatNumber(recent_audit_count)} رخداد حسابرسی نمونه`}
                    actions={
                        <div className="flex flex-wrap items-center gap-2.5">
                            <Link
                                href="/crm"
                                className="roshd-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-black"
                            >
                                <Users className="size-4" aria-hidden />
                                <span>دفتر عملیات عمارت (CRM)</span>
                            </Link>
                            <Link
                                href="/dashboard/calendar"
                                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#C89A54]/45 bg-[#061C14]/80 px-4 py-2.5 text-xs font-bold text-[#FAF8F2] transition hover:border-[#E2BC7D]"
                            >
                                <CalendarDays className="size-4 text-[#E2BC7D]" aria-hidden />
                                <span>گاه‌شمار عمارت</span>
                            </Link>
                            <button
                                type="button"
                                data-testid="admin-open-analytics-drawer"
                                onClick={() => setAnalyticsDrawerOpen(true)}
                                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[#C89A54]/45 bg-[#15543A]/75 px-4 py-2.5 text-xs font-bold text-[#E2BC7D] transition hover:text-[#FAF8F2]"
                            >
                                <SlidersHorizontal className="size-4" aria-hidden />
                                <span>وضعیت سرویس‌ها و تنظیمات</span>
                            </button>
                        </div>
                    }
                />

                {/* 6 Core Admin Domains (حالت نمایشی و دادهٔ نمایشی برچسب‌خورده) */}
                <section
                    aria-label="بخش‌های شش‌گانه مدیریت عمارت"
                    data-testid="admin-six-pillars"
                    className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3"
                >
                    {sixPillars.map((pillar) => (
                        <MansionSurfaceCard key={pillar.title} className="flex flex-col justify-between rounded-2xl p-4">
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <h2 className="text-xs font-black text-[#0B261C]">{pillar.title}</h2>
                                    <span className="rounded border border-[#C89A54]/45 bg-[#FDF5E8] px-2 py-0.5 text-[10px] font-black text-[#6B3D08]">
                                        {pillar.badge}
                                    </span>
                                </div>
                                <p className="mt-1.5 text-[11px] leading-5 text-[#274639]">{pillar.desc}</p>
                            </div>
                            <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] font-black">
                                <Link href={pillar.href} className="text-[#C9652B] hover:underline">
                                    {pillar.cta}
                                </Link>
                                {pillar.secondaryHref && (
                                    <Link href={pillar.secondaryHref} className="text-[#15543A] hover:underline">
                                        {pillar.secondaryCta || 'مشاهده ←'}
                                    </Link>
                                )}
                            </div>
                        </MansionSurfaceCard>
                    ))}
                </section>

                {/* Deliverables Count & Recent Submissions Queue */}
                <section
                    id="deliverables-overview"
                    data-testid="admin-deliverables-overview"
                    className="rounded-3xl border border-[#0B2F22]/15 bg-white p-5 shadow-soft"
                >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0B2F22]/10 pb-3.5">
                        <div>
                            <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#C9652B]">
                                <FolderKanban className="size-4" aria-hidden />
                                <span>وضعیت خروجی‌ها و پرونده‌های نوجوانان (دادهٔ نمایشی)</span>
                            </span>
                            <h2 className="mt-1 text-sm font-black text-[#0B261C]">
                                آمار و صف کلی تکالیف و دست‌ساخته‌های ارسال‌شده
                            </h2>
                        </div>
                        <Link
                            href="/admin/assignments"
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#0B2F22]/25 bg-[#FAF8F2] px-3.5 text-xs font-black text-[#0B261C] hover:border-[#C9652B]"
                        >
                            <ClipboardList className="size-3.5 text-[#C9652B]" aria-hidden />
                            <span>مدیریت تکالیف ۱۲ در ←</span>
                        </Link>
                    </div>

                    <div className="mt-3.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <div className="rounded-2xl border border-[#C89A54]/35 bg-[#FDF5E8] p-3 text-center">
                            <span className="block text-[11px] font-bold text-[#6B3D08]">ارسال‌شده (داده‌ی نمونه)</span>
                            <strong
                                data-testid="admin-deliverables-submitted-count"
                                className="mt-1 block text-lg font-black tabular-nums text-[#0B261C]"
                            >
                                {formatNumber(dlSummary.submittedCount)}
                            </strong>
                        </div>
                        <div className="rounded-2xl border border-[#C9652B]/35 bg-[#FDF0E8] p-3 text-center">
                            <span className="block text-[11px] font-bold text-[#7A2E0E]">در حال بررسی (داده‌ی نمونه)</span>
                            <strong
                                data-testid="admin-deliverables-inreview-count"
                                className="mt-1 block text-lg font-black tabular-nums text-[#0B261C]"
                            >
                                {formatNumber(dlSummary.inReviewCount)}
                            </strong>
                        </div>
                        <div className="rounded-2xl border border-[#15543A]/35 bg-[#EBF5F0] p-3 text-center">
                            <span className="block text-[11px] font-bold text-[#15543A]">بازخورد داده‌شده (داده‌ی نمونه)</span>
                            <strong
                                data-testid="admin-deliverables-graded-count"
                                className="mt-1 block text-lg font-black tabular-nums text-[#0B261C]"
                            >
                                {formatNumber(dlSummary.gradedCount)}
                            </strong>
                        </div>
                        <div className="rounded-2xl border border-[#0B2F22]/20 bg-[#FAF8F2] p-3 text-center">
                            <span className="block text-[11px] font-bold text-[#274639]">کل خروجی‌ها (داده‌ی نمونه)</span>
                            <strong
                                data-testid="admin-deliverables-total-count"
                                className="mt-1 block text-lg font-black tabular-nums text-[#0B261C]"
                            >
                                {formatNumber(dlSummary.total)}
                            </strong>
                        </div>
                    </div>

                    <div className="mt-4 space-y-2">
                        {recent_deliverables.slice(0, 6).map((item) => {
                            const meta =
                                DELIVERABLE_STATUS_META[item.statusKey] ||
                                DELIVERABLE_STATUS_META.submitted;
                            return (
                                <div
                                    key={item.id}
                                    data-testid={`admin-deliverable-row-${item.id}`}
                                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#0B2F22]/10 bg-[#FAF8F2] px-3.5 py-2.5 text-xs"
                                >
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2 font-black text-[#0B261C]">
                                            <span>{item.studentName}</span>
                                            <span className="text-[#C9652B]">درِ {formatNumber(item.stageNumber)}</span>
                                            <span className="truncate">{item.title}</span>
                                        </div>
                                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[#445C4F]">
                                            <span>ثبت: {item.submittedAt}</span>
                                            {item.nextStep && <span>· قدم بعدی: {item.nextStep}</span>}
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        {item.attachmentUrl && (
                                            <a
                                                href={item.attachmentUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1 rounded-lg border border-[#0B2F22]/20 bg-white px-2 py-1 text-[11px] font-black text-[#0B2F22]"
                                            >
                                                <Paperclip className="size-3 text-[#C9652B]" aria-hidden />
                                                <span>{item.attachmentName || 'فایل'}</span>
                                            </a>
                                        )}
                                        {item.externalUrl && (
                                            <a
                                                href={item.externalUrl}
                                                target="_blank"
                                                rel="noreferrer noopener"
                                                className="inline-flex items-center gap-1 rounded-lg border border-[#15543A]/25 bg-white px-2 py-1 text-[11px] font-black text-[#15543A]"
                                            >
                                                <ExternalLink className="size-3" aria-hidden />
                                                <span>لینک</span>
                                            </a>
                                        )}
                                        <MansionStatusIndicator
                                            label={item.statusLabel || meta.label}
                                            tone={meta.tone}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                        {recent_deliverables.length === 0 && (
                            <p className="rounded-xl border border-dashed border-[#0B2F22]/15 bg-[#FAF8F2] p-4 text-center text-xs text-[#445C4F]">
                                هنوز خروجی‌ای ثبت نشده است.
                            </p>
                        )}
                    </div>
                </section>

                {/* Lightweight 3-Column Operational Streams on Bright Ivory Surface */}
                <section
                    data-testid="admin-operational-queues"
                    className="grid gap-4 lg:grid-cols-3"
                >
                    {queueColumns.map((col) => (
                        <MansionSurfaceCard
                            key={col.id}
                            testId={`admin-queue-${col.id}`}
                            className="flex flex-col rounded-3xl p-5"
                        >
                            <div className="mb-3.5 flex items-center justify-between gap-2 border-b border-[#0B2F22]/10 pb-3">
                                <h2 className="text-sm font-black text-[#13221A]">
                                    {col.title}
                                </h2>
                                <MansionStatusIndicator
                                    label={`${formatNumber(col.items.length)} مورد`}
                                    tone={col.tone}
                                />
                            </div>

                            {col.items.length > 0 ? (
                                <ul className="space-y-2.5">
                                    {col.items.map((item) => (
                                        <li key={item.id}>
                                            <Link
                                                href={item.href}
                                                className="flex items-center justify-between gap-3 rounded-xl border border-[#0B2F22]/10 bg-[#FAF8F2] px-3.5 py-2.5 transition hover:border-[#C9652B]"
                                            >
                                                <div className="min-w-0">
                                                    <strong className="block truncate text-xs font-black text-[#13221A]">
                                                        {item.title}
                                                    </strong>
                                                    <p className="mt-0.5 truncate text-[11px] text-[#445C4F]">
                                                        {item.subtitle}
                                                    </p>
                                                </div>
                                                <div className="flex shrink-0 items-center gap-1.5 text-[10px] font-bold text-[#15543A]">
                                                    <span>{item.meta}</span>
                                                    <ArrowLeft className="size-3" aria-hidden />
                                                </div>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="rounded-xl border border-dashed border-[#0B2F22]/15 bg-[#FAF8F2] px-4 py-8 text-center text-xs font-bold text-[#445C4F]">
                                    {col.emptyText}
                                </p>
                            )}
                        </MansionSurfaceCard>
                    ))}
                </section>
            </div>

            {/* Second Layer inside Admin Hall: Honest Demo Readiness, Services Health & Theme */}
            <RoomSecondLayerDrawer
                open={analyticsDrawerOpen}
                onClose={() => setAnalyticsDrawerOpen(false)}
                title="لایهٔ دوم راهبری: وضعیت نسخهٔ نمایشی و سرویس‌ها"
                subtitle="مرور شفاف وضعیت بخش‌های فعال، اتصال سرویس‌های بیرونی و مدیریت برنامهٔ ۱۲ مرحله‌ای"
            >
                <div className="flex flex-col gap-6">
                    <div className="flex flex-wrap gap-2">
                        <Link
                            href="/admin/courses/100/edit"
                            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#C9652B] px-4 py-2 text-xs font-black text-[#FAF8F2] transition hover:bg-[#B35521]"
                        >
                            <DesignSystemSwatchIcon className="size-4" />
                            <span>مدیریت برنامهٔ ۱۲ مرحله‌ای «{MAIN_COURSE_TITLE}»</span>
                        </Link>
                        <Link
                            href="/admin/courses"
                            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#C89A54]/60 bg-white px-4 py-2 text-xs font-black text-[#1C2A22]"
                        >
                            <AcademyBookIcon className="size-4 text-[#C89A54]" />
                            <span>فهرست برنامه و مراحل</span>
                        </Link>
                        <Link
                            href="/admin/executive-specs"
                            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#15543A] bg-[#15543A] px-4 py-2 text-xs font-black text-[#FAF8F2]"
                        >
                            <SlidersHorizontal className="size-4 text-[#F5CE85]" />
                            <span>مشخصات اجرایی و تماس (منبع واحد حقیقت)</span>
                        </Link>
                        <Link
                            href="/panel/instructor"
                            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#C89A54]/60 bg-white px-4 py-2 text-xs font-black text-[#1C2A22]"
                        >
                            <span>استودیو مدرس</span>
                        </Link>
                    </div>

                    {/* Honest Demo Scope & Closed Legacy Routes Summary (Zero Fabricated Revenue/Store Data) */}
                    <div
                        data-testid="admin-demo-scope-summary"
                        className="rounded-2xl border border-[#C89A54]/45 bg-white p-5"
                    >
                        <div className="mb-3 flex items-center gap-2">
                            <ShieldCheck className="size-4 text-[#15543A]" aria-hidden />
                            <h3 className="text-xs font-black text-[#0B261C]">
                                وضعیت شفاف نسخهٔ نمایشی فعلی
                            </h3>
                        </div>
                        <ul className="space-y-2.5 text-xs font-bold text-[#163829]">
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#15543A]" aria-hidden />
                                <span>
                                    دورهٔ واحد فعال در مسیر عمومی: «{MAIN_COURSE_TITLE}» با ۱۲ مرحلهٔ مستند در ۶ فاز.
                                </span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#15543A]" aria-hidden />
                                <span>
                                    مسیرهای قدیمی فروشگاه، رویداد، مجله، سبد و پرداخت از دسترس عمومی و مسیر نمایش بسته شده‌اند.
                                </span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#15543A]" aria-hidden />
                                <span>
                                    ورود با نقش‌های چهارگانه در «{DEMO_MODE_LABEL}» بدون کد پیامکی ساختگی و بدون آمار فروش یا درآمد نمایشی اجرا می‌شود.
                                </span>
                            </li>
                        </ul>
                    </div>

                    <ServicesHealthWidget />

                    <SiteThemeColorCustomizer />
                </div>
            </RoomSecondLayerDrawer>
        </MansionShell>
    );
}

Dashboard.layout = (page: ReactNode) => page;
