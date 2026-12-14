import { useEffect, useState, type ReactNode } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    CalendarDays,
    CheckCircle2,
    Lock,
    Search,
    ShieldCheck,
    Users,
} from 'lucide-react';
import {
    MansionStatusIndicator,
    MansionSurfaceCard,
    MansionThresholdHeader,
} from '@/Components/Mansion/DesignSystem';
import MansionShell from '@/Components/Mansion/MansionShell';
import RoomSecondLayerDrawer from '@/Components/Mansion/RoomSecondLayerDrawer';
import DemoRoleSwitcher from '@/Components/DemoRoleSwitcher';
import { LEAD_STATUS_OPTIONS, type CrmLeadStatus } from '@/lib/leadCapture';
import { formatNumber } from '@/lib/format';
import {
    canAccessInternalCrm,
    createHttpCrmContactsService,
    filterUnifiedCrmProfiles,
    resolveEffectivePanelRole,
    type UnifiedCrmContactProfile,
} from '@/lib/panelExperienceLogic';
import type { PageProps } from '@/types';

const crmService = createHttpCrmContactsService();

interface CrmPageProps {
    authorized?: boolean;
    guardDeniedTitle?: string;
    guardDeniedMessage?: string;
    contacts?: UnifiedCrmContactProfile[];
    stats?: {
        total: number;
        leads: number;
        students: number;
        consultation_booked: number;
    };
}

export default function ProtectedCrmPage() {
    const {
        auth,
        demoSession,
        authorized: serverAuthorized,
        guardDeniedTitle,
        guardDeniedMessage,
        contacts: initialContacts = [],
        stats: initialStats,
    } = usePage<PageProps & CrmPageProps>().props;

    const effectiveRole = resolveEffectivePanelRole({
        activeDemoRole: demoSession?.activeRole,
        primaryRole: (auth?.user as any)?.primaryRole,
        userRoles: auth?.user?.roles,
    });

    const isAuthorized =
        Boolean(serverAuthorized) &&
        canAccessInternalCrm({
            activeDemoRole: demoSession?.activeRole,
            primaryRole: (auth?.user as any)?.primaryRole,
            userRoles: auth?.user?.roles,
        });

    const computeStats = (list: UnifiedCrmContactProfile[]) => ({
        total: list.length,
        leads: list.filter((c) => c.sourceType === 'lead').length,
        students: list.filter((c) => c.sourceType === 'student').length,
        consultation_booked: list.filter(
            (c) => c.enrollmentStatusKey === 'consultation_booked'
        ).length,
    });

    const [contacts, setContacts] = useState<UnifiedCrmContactProfile[]>(initialContacts);
    const [stats, setStats] = useState(initialStats || computeStats(initialContacts));
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [visibleCount, setVisibleCount] = useState(20);
    const [selectedProfile, setSelectedProfile] = useState<UnifiedCrmContactProfile | null>(null);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [draftStatus, setDraftStatus] = useState<CrmLeadStatus>('contact_needed');
    const [draftOwner, setDraftOwner] = useState('');
    const [draftFollowUpDate, setDraftFollowUpDate] = useState('');
    const [draftFollowUp, setDraftFollowUp] = useState('');
    const [savingId, setSavingId] = useState<number | null>(null);
    const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

    useEffect(() => {
        setContacts(initialContacts);
        setStats(initialStats || computeStats(initialContacts));
    }, [initialContacts, initialStats]);

    if (!isAuthorized) {
        return (
            <div
                className="catalog-paper-grain flex min-h-screen flex-col items-center justify-center bg-[#061C14] px-6 py-16 text-center text-[#FAF8F2]"
                dir="rtl"
                data-testid="crm-access-denied"
            >
                <Head title="دسترسی محدود به دفتر عملیات عمارت" />
                <div className="mansion-arch-chamber w-full max-w-md rounded-3xl p-8">
                    <span className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-[#C89A54] bg-[#0B2F22] text-[#E2BC7D]">
                        <Lock className="size-5" aria-hidden />
                    </span>
                    <h1 className="mt-4 text-lg font-black text-[#FAF8F2]">
                        {guardDeniedTitle || 'دسترسی به دفتر عملیات عمارت محدود است'}
                    </h1>
                    <p className="mt-2 text-xs leading-6 text-[#D7E2DA]">
                        {guardDeniedMessage ||
                            'این بخش محافظت‌شده فقط برای نقش‌های کوچ و مدیر مرکز رشد فعال است و در حساب فعلی قابل مشاهده نیست.'}
                    </p>

                    <div className="mt-6 flex flex-col items-center gap-3">
                        <Link
                            href={effectiveRole === 'parent' ? '/panel/parent' : '/dashboard'}
                            className="roshd-btn-primary inline-flex min-h-[44px] w-full items-center justify-center rounded-xl px-5 py-2.5 text-xs font-black"
                        >
                            بازگشت به اتاق خود
                        </Link>
                        {demoSession?.isDemoMode && <DemoRoleSwitcher />}
                    </div>
                </div>
            </div>
        );
    }

    const filteredContacts = filterUnifiedCrmProfiles(contacts, {
        search,
        role: roleFilter,
        status: statusFilter,
    });
    const visibleContacts = filteredContacts.slice(0, visibleCount);
    const hasMoreContacts = filteredContacts.length > visibleContacts.length;

    const handleOpenEdit = (profile: UnifiedCrmContactProfile) => {
        setEditingId(profile.sourceId);
        setDraftStatus(
            profile.enrollmentStatusKey === 'active_student'
                ? 'registered'
                : profile.enrollmentStatusKey
        );
        setDraftOwner(profile.assignedOwner || '');
        setDraftFollowUpDate(profile.nextFollowUpDate || '');
        setDraftFollowUp(profile.latestFollowUp || '');
        setFeedbackMsg(null);
    };

    const handleSaveFollowUp = async (contactId: number) => {
        setSavingId(contactId);
        setFeedbackMsg(null);
        try {
            const result = await crmService.updateFollowUp({
                contactId,
                status: draftStatus,
                nextAction: draftFollowUp,
                assignedOwner: draftOwner,
                nextFollowUpDate: draftFollowUpDate,
            });
            if (!result.ok) {
                setFeedbackMsg(result.message);
                return;
            }
            const refreshed = await crmService.listContacts();
            setContacts(refreshed);
            setStats(computeStats(refreshed));
            setEditingId(null);
            setFeedbackMsg('آخرین پیگیری با موفقیت ثبت شد.');
        } catch {
            setFeedbackMsg('خطا در برقراری ارتباط با سرور.');
        } finally {
            setSavingId(null);
        }
    };

    return (
        <MansionShell roomId="crm_hall" testId="crm-mansion-shell">
            <Head title="دفتر عملیات عمارت · CRM" />

            <div className="mx-auto flex w-full max-w-6xl flex-col gap-5" data-testid="crm-protected-view">
                {/* Deep Emerald Threshold Header */}
                <MansionThresholdHeader
                    eyebrow="دفتر عملیات عمارت (حالت نمایشی) · ویژه کوچ و مدیر"
                    title="پرونده واحد خانواده‌ها و نوجوانان در مسیر نور"
                    subtitle="خط زمانی ۷ مرحله‌ای هر مسافر از ورود تا دوره بعد، مسئول پیگیری و تاریخ اقدام بعدی در قالب یک پرونده آرام و خوانا."
                    statusNode={
                        <MansionStatusIndicator
                            label={`${formatNumber(stats.total)} پرونده فعال`}
                            tone="emerald"
                            icon={ShieldCheck}
                            onDark
                        />
                    }
                    actions={
                        <div className="grid grid-cols-2 gap-2.5 text-center sm:grid-cols-4">
                            <div className="rounded-xl border border-[#C89A54]/35 bg-[#061C14]/75 px-3 py-2">
                                <strong className="block text-base font-black tabular-nums text-[#FAF8F2]">
                                    {formatNumber(stats.total)}
                                </strong>
                                <span className="text-[10px] text-[#E2BC7D]">کل پرونده‌ها</span>
                            </div>
                            <div className="rounded-xl border border-[#C89A54]/35 bg-[#061C14]/75 px-3 py-2">
                                <strong className="block text-base font-black tabular-nums text-[#FAF8F2]">
                                    {formatNumber(stats.leads)}
                                </strong>
                                <span className="text-[10px] text-[#E2BC7D]">سرنخ</span>
                            </div>
                            <div className="rounded-xl border border-[#C89A54]/35 bg-[#061C14]/75 px-3 py-2">
                                <strong className="block text-base font-black tabular-nums text-[#FAF8F2]">
                                    {formatNumber(stats.consultation_booked)}
                                </strong>
                                <span className="text-[10px] text-[#E2BC7D]">جلسه رزروشده</span>
                            </div>
                            <div className="rounded-xl border border-[#C89A54]/35 bg-[#061C14]/75 px-3 py-2">
                                <strong className="block text-base font-black tabular-nums text-[#FAF8F2]">
                                    {formatNumber(stats.students)}
                                </strong>
                                <span className="text-[10px] text-[#E2BC7D]">دانش‌آموز فعال</span>
                            </div>
                        </div>
                    }
                />

                {/* Bright Ivory Filter Bar */}
                <MansionSurfaceCard className="grid gap-3 p-4 md:grid-cols-[1fr_11rem_13rem]">
                    <div className="relative">
                        <Search
                            className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#0B2F22]"
                            aria-hidden
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setVisibleCount(20);
                            }}
                            placeholder="جستجو در نام، دغدغه، مرحله سفر یا پیگیری..."
                            className="min-h-[42px] w-full rounded-xl border border-[#0B2F22]/30 bg-white pr-9 pl-3 text-xs font-bold text-[#0B261C] outline-none focus:border-[#C9652B]"
                        />
                    </div>
                    <select
                        aria-label="فیلتر نقش"
                        value={roleFilter}
                        onChange={(e) => {
                            setRoleFilter(e.target.value);
                            setVisibleCount(20);
                        }}
                        className="min-h-[42px] rounded-xl border border-[#0B2F22]/30 bg-white px-3 text-xs font-bold text-[#0B261C] outline-none focus:border-[#C9652B]"
                    >
                        <option value="">همه نقش‌ها</option>
                        <option value="والد">والد</option>
                        <option value="دانش‌آموز">دانش‌آموز</option>
                    </select>
                    <select
                        aria-label="فیلتر وضعیت ثبت‌نام"
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setVisibleCount(20);
                        }}
                        className="min-h-[42px] rounded-xl border border-[#0B2F22]/30 bg-white px-3 text-xs font-bold text-[#0B261C] outline-none focus:border-[#C9652B]"
                    >
                        <option value="">همه وضعیت‌ها</option>
                        {LEAD_STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                        <option value="active_student">ثبت‌نام فعال</option>
                    </select>
                </MansionSurfaceCard>

                {feedbackMsg && (
                    <p
                        role="status"
                        className="mansion-action-confirm flex items-center gap-2 rounded-xl border border-[#C9652B]/40 bg-[#FDF2EC] px-4 py-2.5 text-xs font-extrabold text-[#0B261C]"
                    >
                        <CheckCircle2 className="size-4 text-[#C9652B]" aria-hidden />
                        <span>{feedbackMsg}</span>
                    </p>
                )}

                {/* Unified Traveler Ivory Dossiers */}
                {visibleContacts.length > 0 ? (
                    <div className="space-y-4">
                        {visibleContacts.map((profile) => {
                            const isEditing =
                                editingId === profile.sourceId && profile.sourceType === 'lead';
                            return (
                                <MansionSurfaceCard
                                    key={profile.id}
                                    testId="crm-unified-profile-card"
                                    active={isEditing}
                                    className="rounded-3xl p-5 sm:p-6"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#0B2F22]/20 pb-3.5">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h2 className="text-sm font-black text-[#0B261C] md:text-base">
                                                    {profile.fullName}
                                                </h2>
                                                <MansionStatusIndicator
                                                    label={profile.enrollmentStatusLabel}
                                                    tone={
                                                        profile.enrollmentStatusKey === 'active_student' ||
                                                        profile.enrollmentStatusKey === 'registered'
                                                            ? 'emerald'
                                                            : profile.enrollmentStatusKey === 'contact_needed'
                                                              ? 'copper'
                                                              : 'amber'
                                                    }
                                                />
                                            </div>
                                            <p className="mt-1 text-xs font-bold text-[#0B2F22]">
                                                <span>{profile.role}</span>
                                                <span aria-hidden className="mx-1.5 text-[#C9652B]">·</span>
                                                <span
                                                    dir="ltr"
                                                    className="inline-block tabular-nums text-[#163829]"
                                                >
                                                    {profile.contactRef}
                                                </span>
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setSelectedProfile(profile)}
                                                className="min-h-[38px] cursor-pointer rounded-xl border border-[#0B2F22]/30 bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#0B261C] hover:border-[#C9652B]"
                                            >
                                                نمای کامل پرونده
                                            </button>
                                            {profile.sourceType === 'lead' && !isEditing && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleOpenEdit(profile)}
                                                    className="roshd-btn-emerald-cartouche min-h-[38px] cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-black"
                                                >
                                                    ثبت پیگیری
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                        <div className="rounded-xl border border-[#0B2F22]/20 bg-[#FAF8F2] p-3">
                                            <dt className="text-[11px] font-black text-[#163829]">
                                                آخرین اقدام
                                            </dt>
                                            <dd className="mt-1 text-xs font-bold leading-6 text-[#0B261C]">
                                                {profile.latestFollowUp}
                                            </dd>
                                        </div>
                                        <div className="rounded-xl border border-[#0B2F22]/20 bg-[#FAF8F2] p-3">
                                            <dt className="text-[11px] font-black text-[#163829]">
                                                مسئول پیگیری
                                            </dt>
                                            <dd className="mt-1 text-xs font-black text-[#0B261C]">
                                                {profile.assignedOwner}
                                            </dd>
                                        </div>
                                        <div className="rounded-xl border border-[#0B2F22]/20 bg-[#FAF8F2] p-3">
                                            <dt className="text-[11px] font-black text-[#163829]">
                                                تاریخ پیگیری بعدی
                                            </dt>
                                            <dd className="mt-1 flex items-center gap-1.5 text-xs font-black text-[#0B261C]">
                                                <CalendarDays
                                                    className="size-3.5 shrink-0 text-[#C9652B]"
                                                    aria-hidden
                                                />
                                                <span>{profile.nextFollowUpDate}</span>
                                            </dd>
                                        </div>
                                        <div className="rounded-xl border border-[#0B2F22]/20 bg-[#FAF8F2] p-3">
                                            <dt className="text-[11px] font-black text-[#163829]">
                                                دغدغه و نیاز
                                            </dt>
                                            <dd className="mt-1 text-xs font-bold text-[#0B261C]">
                                                {profile.concern}
                                            </dd>
                                        </div>
                                        <div className="rounded-xl border border-[#0B2F22]/20 bg-[#FAF8F2] p-3">
                                            <dt className="text-[11px] font-black text-[#163829]">
                                                جلسه و رویداد
                                            </dt>
                                            <dd className="mt-1 text-xs font-bold text-[#0B261C]">
                                                {profile.session} · {profile.event}
                                            </dd>
                                        </div>
                                        <div className="rounded-xl border border-[#0B2F22]/20 bg-[#FAF8F2] p-3">
                                            <dt className="text-[11px] font-black text-[#163829]">
                                                به‌روزرسانی
                                            </dt>
                                            <dd className="mt-1 text-xs font-bold text-[#0B261C]">
                                                {profile.updatedAtLabel}
                                            </dd>
                                        </div>
                                    </dl>

                                    {/* 7-Step Luminous Journey Timeline on Bright Ivory Surface */}
                                    {Array.isArray(profile.timeline) && profile.timeline.length > 0 && (
                                        <div
                                            data-testid="crm-contact-timeline"
                                            className="mt-4 rounded-xl border border-[#0B2F22]/20 bg-[#FAF8F2] p-3.5"
                                        >
                                            <div className="mb-2.5 flex items-center justify-between text-[11px] font-black text-[#0B261C]">
                                                <span>
                                                    خط زمانی مسیر: ورود ← ارزیابی ← ثبت‌نام ← حضور ← تکلیف ← بازخورد ← دوره بعد
                                                </span>
                                                <span className="h-[2px] w-16 rounded-full bg-[#C9652B]" aria-hidden />
                                            </div>
                                            <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
                                                {profile.timeline.map((step) => (
                                                    <li
                                                        key={step.key}
                                                        data-step-status={step.status}
                                                        aria-current={
                                                            step.status === 'current' ? 'step' : undefined
                                                        }
                                                        title={step.detail}
                                                        className={`rounded-lg px-2.5 py-2 text-center ${
                                                            step.status === 'current'
                                                                ? 'border-[1.5px] border-[#C9652B] bg-[#0B2F22] text-[#FAF8F2]'
                                                                : step.status === 'done'
                                                                  ? 'border border-[#0B2F22]/35 bg-[#E6F4EC] text-[#0B261C]'
                                                                  : 'border border-[#0B2F22]/25 bg-white text-[#0B261C]'
                                                        }`}
                                                    >
                                                        <span className="block text-[11px] font-black">
                                                            {step.label}
                                                        </span>
                                                        <span
                                                            className={`mt-0.5 block truncate text-[10px] font-bold ${
                                                                step.status === 'current'
                                                                    ? 'text-[#F5CE85]'
                                                                    : 'text-[#163829]'
                                                            }`}
                                                        >
                                                            {step.status === 'done'
                                                                ? 'انجام شد'
                                                                : step.status === 'current'
                                                                  ? 'مرحله فعلی'
                                                                  : 'پیش‌رو'}
                                                        </span>
                                                    </li>
                                                ))}
                                            </ol>
                                        </div>
                                    )}

                                    {isEditing && (
                                        <div className="mt-4 grid gap-3 rounded-xl border border-[#C9652B] bg-[#FAF8F2] p-4 md:grid-cols-2 lg:grid-cols-[11rem_11rem_11rem_1fr_auto_auto]">
                                            <select
                                                aria-label="وضعیت ثبت‌نام"
                                                value={draftStatus}
                                                onChange={(e) =>
                                                    setDraftStatus(e.target.value as CrmLeadStatus)
                                                }
                                                className="min-h-[40px] rounded-xl border border-[#0B2F22]/30 bg-white px-3 text-xs font-bold text-[#0B261C]"
                                            >
                                                {LEAD_STATUS_OPTIONS.map((opt) => (
                                                    <option key={opt.value} value={opt.value}>
                                                        {opt.label}
                                                    </option>
                                                ))}
                                            </select>
                                            <input
                                                type="text"
                                                aria-label="مسئول پیگیری"
                                                value={draftOwner}
                                                onChange={(e) => setDraftOwner(e.target.value)}
                                                placeholder="مسئول پیگیری..."
                                                className="min-h-[40px] rounded-xl border border-[#0B2F22]/30 bg-white px-3 text-xs font-bold text-[#0B261C]"
                                            />
                                            <input
                                                type="text"
                                                aria-label="تاریخ پیگیری بعدی"
                                                value={draftFollowUpDate}
                                                onChange={(e) => setDraftFollowUpDate(e.target.value)}
                                                placeholder="تاریخ پیگیری بعدی..."
                                                className="min-h-[40px] rounded-xl border border-[#0B2F22]/30 bg-white px-3 text-xs font-bold text-[#0B261C]"
                                            />
                                            <input
                                                type="text"
                                                aria-label="آخرین اقدام"
                                                value={draftFollowUp}
                                                onChange={(e) => setDraftFollowUp(e.target.value)}
                                                placeholder="آخرین اقدام و توضیح کوتاه..."
                                                className="min-h-[40px] rounded-xl border border-[#0B2F22]/30 bg-white px-3 text-xs font-bold text-[#0B261C]"
                                            />
                                            <button
                                                type="button"
                                                disabled={savingId === profile.sourceId}
                                                onClick={() => handleSaveFollowUp(profile.sourceId)}
                                                className="roshd-btn-primary min-h-[40px] cursor-pointer rounded-xl px-4 text-xs font-black"
                                            >
                                                ذخیره
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setEditingId(null)}
                                                className="min-h-[40px] cursor-pointer rounded-xl border border-[#0B2F22]/30 bg-white px-3 text-xs font-bold text-[#0B261C]"
                                            >
                                                انصراف
                                            </button>
                                        </div>
                                    )}
                                </MansionSurfaceCard>
                            );
                        })}

                        {hasMoreContacts && (
                            <div className="flex flex-col items-center gap-2 pt-2">
                                <p className="text-xs font-bold text-[#163829]">
                                    نمایش {visibleContacts.length} از {filteredContacts.length} پرونده
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setVisibleCount((prev) => prev + 20)}
                                    className="roshd-btn-emerald-cartouche min-h-[44px] cursor-pointer rounded-xl px-5 py-2 text-xs font-black"
                                >
                                    نمایش ۲۰ پرونده بیشتر
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <div
                        data-testid="crm-empty-state"
                        className="mansion-parchment-surface rounded-2xl border-dashed px-6 py-12 text-center"
                    >
                        <Users className="mx-auto size-8 text-[#0B2F22]" aria-hidden />
                        <h2 className="mt-3 text-sm font-black text-[#0B261C]">
                            پرونده‌ای با این مشخصات ثبت نشده است
                        </h2>
                        <p className="mt-1 text-xs font-bold text-[#163829]">
                            با ثبت فرم‌های ورودی یا پاک کردن فیلترهای جستجو، پروفایل‌های واقعی اینجا نمایش داده می‌شوند.
                        </p>
                    </div>
                )}
            </div>

            <RoomSecondLayerDrawer
                open={selectedProfile !== null}
                onClose={() => setSelectedProfile(null)}
                title={selectedProfile ? `پرونده مسافر: ${selectedProfile.fullName}` : ''}
                subtitle="نمایش کامل جزئیات مراحل و گام بعدی در دفتر عملیات عمارت"
            >
                {selectedProfile && (
                    <div className="space-y-4">
                        <div className="rounded-xl border border-[#0B2F22]/25 bg-white p-4">
                            <div className="text-xs font-bold text-[#163829]">
                                {selectedProfile.role} · {selectedProfile.enrollmentStatusLabel}
                            </div>
                            <p className="mt-2 text-sm font-black text-[#0B261C]">
                                دغدغه اصلی: {selectedProfile.concern}
                            </p>
                            <p className="mt-1 text-xs font-bold text-[#163829]">
                                آخرین پیگیری: {selectedProfile.latestFollowUp}
                            </p>
                        </div>

                        <ol className="space-y-2">
                            {selectedProfile.timeline.map((step) => (
                                <li
                                    key={step.key}
                                    aria-current={step.status === 'current' ? 'step' : undefined}
                                    className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-xs ${
                                        step.status === 'current'
                                            ? 'border-[1.5px] border-[#C9652B] bg-[#0B2F22] text-[#FAF8F2]'
                                            : 'border border-[#0B2F22]/25 bg-white text-[#0B261C]'
                                    }`}
                                >
                                    <div>
                                        <strong className="font-black">
                                            {step.label}
                                        </strong>
                                        <span
                                            className={`mt-0.5 block text-[11px] font-bold ${
                                                step.status === 'current'
                                                    ? 'text-[#E6F2EC]'
                                                    : 'text-[#163829]'
                                            }`}
                                        >
                                            {step.detail}
                                        </span>
                                    </div>
                                    <MansionStatusIndicator
                                        label={
                                            step.status === 'done'
                                                ? 'انجام شد'
                                                : step.status === 'current'
                                                  ? 'مرحله فعلی'
                                                  : 'پیش‌رو'
                                        }
                                        tone={
                                            step.status === 'done'
                                                ? 'emerald'
                                                : step.status === 'current'
                                                  ? 'copper'
                                                  : 'neutral'
                                        }
                                        onDark={step.status === 'current'}
                                    />
                                </li>
                            ))}
                        </ol>
                    </div>
                )}
            </RoomSecondLayerDrawer>
        </MansionShell>
    );
}

ProtectedCrmPage.layout = (page: ReactNode) => page;
