import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    CalendarCheck2,
    Camera,
    CheckCircle2,
    Compass,
    DoorOpen,
    ExternalLink,
    FileText,
    HeartHandshake,
    Info,
    MessageCircle,
    Phone,
    Send,
    ShieldAlert,
} from 'lucide-react';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { PublicNextRoomBar } from '@/Components/Mansion/PublicRoomFrame';
import {
    ReceptionDeskHeader,
    useVisitorRole,
} from '@/Components/Mansion/RoomAtmospheres';
import PublicLayout from '@/Layouts/PublicLayout';
import {
    ASSESSMENT_TOPICS_BY_ROLE,
    CONTACT_DRY_RUN_AFTER_MESSAGE,
    CONTACT_DRY_RUN_BEFORE_NOTICE,
    extractLeadAttribution,
    validateAssessmentLeadInput,
    type TeenAgeRange,
} from '@/lib/leadCapture';
import { PROMISE_BOUNDARY_STATEMENT } from '@/lib/mansionPhase2Content';
import {
    ASSESSMENT_SESSION_CTA,
} from '@/lib/mansionRooms';
import { buildPublicExecutiveProjection } from '@/lib/executiveSpecs';
import type { PageProps } from '@/types';

type AssessmentRequesterRole = 'parent' | 'teen';

interface AssessmentLeadFormData {
    name: string;
    phone: string;
    requesterRole: AssessmentRequesterRole;
    teenAgeRange: TeenAgeRange | '';
    topic: string;
    need: string;
    message: string;
    consent: boolean;
    utm_source: string;
    utm_medium: string;
    utm_campaign: string;
    source: string;
    ref: string;
}

const AGE_RANGE_OPTIONS: Array<{ value: TeenAgeRange | ''; label: string }> = [
    { value: '', label: 'اختیاری — در گفت‌وگو اعلام می‌شود' },
    { value: '۱۳–۱۴', label: '۱۳ تا ۱۴ سال' },
    { value: '۱۵–۱۷', label: '۱۵ تا ۱۷ سال' },
    { value: '۱۸–۲۰', label: '۱۸ تا ۲۰ سال' },
];

export default function ContactIndex() {
    const { public_executive_specs } = usePage<PageProps>().props;
    const projection = public_executive_specs || buildPublicExecutiveProjection(null);
    const { assessmentPricing, contactChannels } = projection;

    const [visitorRole, setVisitorRole] = useVisitorRole();
    const isTeen = visitorRole === 'teen';
    const initialRole: AssessmentRequesterRole = isTeen ? 'teen' : 'parent';

    const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
    const [submitErrorBanner, setSubmitErrorBanner] = useState<string | null>(null);

    const initialAttribution =
        typeof window !== 'undefined' ? extractLeadAttribution(window.location.search) : {};

    const lead = useForm<AssessmentLeadFormData>({
        name: '',
        phone: '',
        requesterRole: initialRole,
        teenAgeRange: '',
        topic: ASSESSMENT_TOPICS_BY_ROLE[initialRole][0],
        need: ASSESSMENT_TOPICS_BY_ROLE[initialRole][0],
        message: '',
        consent: false,
        utm_source: initialAttribution.utm_source || '',
        utm_medium: initialAttribution.utm_medium || '',
        utm_campaign: initialAttribution.utm_campaign || '',
        source: initialAttribution.source || '',
        ref: initialAttribution.ref || '',
    });

    useEffect(() => {
        if (visitorRole === 'teen' || visitorRole === 'parent') {
            const topics: readonly string[] = ASSESSMENT_TOPICS_BY_ROLE[visitorRole];
            lead.setData((prev) => ({
                ...prev,
                requesterRole: visitorRole,
                topic: topics.includes(prev.topic) ? prev.topic : topics[0],
                need: topics.includes(prev.topic) ? prev.topic : topics[0],
            }));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [visitorRole]);

    const currentTopics = ASSESSMENT_TOPICS_BY_ROLE[lead.data.requesterRole];

    const submitLead = (e: FormEvent) => {
        e.preventDefault();
        setSubmitErrorBanner(null);
        const validation = validateAssessmentLeadInput({
            name: lead.data.name,
            phone: lead.data.phone,
            requesterRole: lead.data.requesterRole,
            teenAgeRange: lead.data.teenAgeRange,
            topic: lead.data.topic,
            message: lead.data.message,
            consent: lead.data.consent,
            utm_source: lead.data.utm_source,
            utm_medium: lead.data.utm_medium,
            utm_campaign: lead.data.utm_campaign,
            source: lead.data.source,
            ref: lead.data.ref,
        });

        if (!validation.valid) {
            setClientErrors(validation.errors);
            setSubmitErrorBanner('لطفاً فیلدهای مشخص‌شده را با دقت تکمیل کنید.');
            return;
        }

        setClientErrors({});
        lead.post('/leads', {
            preserveScroll: true,
            onError: () => {
                setSubmitErrorBanner('ارسال فرم با خطا روبه‌رو شد؛ لطفاً مقادیر فرم را بررسی کنید.');
            },
        });
    };

    return (
        <div
            className="min-h-screen transition-colors"
            style={{ backgroundColor: '#FAF8F2', color: '#0B2F22' }}
            data-testid="public-assessment-session-page"
        >
            <Head title={`${ASSESSMENT_SESSION_CTA.label} | عمارت رشد`} />

            <ReceptionDeskHeader
                title={ASSESSMENT_SESSION_CTA.label}
                subtitle={
                    isTeen
                        ? 'این میز پذیرش برای هماهنگی یک گفت‌وگوی اولیه با خودت و خانواده‌ات است تا ببینیم از کدام بخش دورهٔ «طراحی آینده نوجوان» شروع کنی مناسب‌تر است.'
                        : 'این صفحه صرفاً برای ثبت درخواست گفت‌وگوی ارزیابی و بررسی تناسب دورهٔ «طراحی آینده نوجوان» با شرایط فرزندتان است؛ نه فروش مستقیم کلاس.'
                }
                role={visitorRole}
                onRoleChange={setVisitorRole}
            />

            <section className="py-8 md:py-12">
                <div className="container-site space-y-6">
                    {/* Prominent Unmistakable Nature-of-Form Notice */}
                    <div
                        data-testid="assessment-request-only-notice"
                        className="flex items-start gap-3 rounded-2xl border-2 p-4 md:p-5"
                        style={{
                            backgroundColor: '#FFFFFF',
                            borderColor: '#C9652B',
                            color: '#0B2F22',
                        }}
                    >
                        <ShieldAlert className="mt-0.5 size-5 shrink-0 text-[#C9652B]" aria-hidden />
                        <div className="space-y-1 text-xs leading-6 sm:text-sm">
                            <div className="font-black" style={{ color: '#0B2F22' }}>
                                حالت نمایشی و پیش‌نویس اولیه — اطلاعات این فرم ذخیره نمی‌شود و درخواستی ثبت نمی‌گردد
                            </div>
                            <p style={{ color: '#274639' }}>
                                {CONTACT_DRY_RUN_BEFORE_NOTICE} ارسال این فرم به معنای رزرو نوبت، پرداخت وجه یا ثبت‌نام نهایی نیست. {PROMISE_BOUNDARY_STATEMENT}
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-8 lg:grid-cols-12">
                        {/* Request Form (7 Cols) */}
                        <form
                            onSubmit={submitLead}
                            noValidate
                            dir="rtl"
                            className="rounded-3xl border p-6 md:p-8 lg:col-span-7"
                            style={{
                                backgroundColor: '#FFFFFF',
                                borderColor: '#C89A54',
                            }}
                        >
                            <div className="flex items-center gap-2 text-xs font-black" style={{ color: '#C9652B' }}>
                                <CalendarCheck2 className="size-4 shrink-0" aria-hidden />
                                <span>برگهٔ آزمایشی (حالت نمایشی · پیش‌نویس اولیه · بدون ذخیرهٔ اطلاعات)</span>
                            </div>
                            <h2 className="mt-2 text-xl font-black md:text-2xl" style={{ color: '#0B2F22' }}>
                                پیش‌نمایش فرم «{ASSESSMENT_SESSION_CTA.label}»
                            </h2>
                            <p className="mt-2 text-xs leading-6" style={{ color: '#355446' }}>
                                این فرم در نسخهٔ نمایشی فقط برای بررسی ساختار و اعتبارسنجی فعال است؛ هیچ اطلاعاتی ذخیره نمی‌شود و هنوز درخواستی ثبت نخواهد شد.
                            </p>

                            {/* Explicit Draft Privacy & Non-Persistence Notice */}
                            <div
                                data-testid="contact-draft-privacy-persistence-notice"
                                className="mt-4 rounded-2xl border border-[#C9652B]/45 bg-[#FFF8EB] p-3.5 text-xs leading-6 text-[#0B2F22]"
                            >
                                <div className="font-black text-[#7A2E0E]">
                                    توجه مهم: حالت نمایشی، پیش‌نویس اولیهٔ حریم خصوصی و عدم ذخیره‌سازی
                                </div>
                                <p className="mt-1 text-[11px] leading-6 text-[#274639]">
                                    متن صفحهٔ{' '}
                                    <Link href="/privacy" className="font-black underline text-[#0B2F22]">
                                        حریم خصوصی و رضایت‌نامهٔ والدین
                                    </Link>{' '}
                                    در وضعیت <strong>«پیش‌نویس اولیه»</strong> است و هنوز به تأیید نهایی حقوقی نرسیده است. تا زمان نهایی‌شدن، سرور هیچ دادهٔ شخصی را در فایل، پایگاه‌داده یا گزارش ذخیره نمی‌کند و <strong>هیچ درخواستی ثبت نمی‌شود</strong>؛ لطفاً اطلاعات شخصی واقعی یا حساس وارد نکنید.
                                </p>
                            </div>

                            {/* Assessment Session Fee / Free / TBD Status */}
                            <div
                                data-testid="assessment-pricing-status"
                                className="mt-4 flex flex-col gap-1 rounded-2xl border p-4 text-xs"
                                style={{
                                    backgroundColor: assessmentPricing.isFinalized ? '#EEF6F1' : '#FAF8F2',
                                    borderColor: assessmentPricing.isFinalized
                                        ? '#15543A'
                                        : 'rgba(11, 47, 34, 0.16)',
                                    color: '#0B2F22',
                                }}
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="font-bold" style={{ color: '#274639' }}>
                                        وضعیت هزینهٔ جلسهٔ ارزیابی اولیه:
                                    </span>
                                    <strong
                                        data-testid="assessment-pricing-label"
                                        className="rounded-lg bg-white px-2.5 py-1 text-xs font-black"
                                        style={{ color: '#0B2F22' }}
                                    >
                                        {assessmentPricing.displayLabel}
                                    </strong>
                                </div>
                                <p className="text-[11px] leading-5" style={{ color: '#274639' }}>
                                    {assessmentPricing.note}
                                </p>
                            </div>

                            <div className="mt-6 flex flex-col gap-4">
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label
                                            htmlFor="lead-role"
                                            className="mb-1.5 block text-xs font-black"
                                            style={{ color: '#0B2F22' }}
                                        >
                                            درخواست از طرف *
                                        </label>
                                        <select
                                            id="lead-role"
                                            data-testid="assessment-role-select"
                                            value={lead.data.requesterRole}
                                            onChange={(e) => {
                                                const nextRole = (e.target.value === 'teen' ? 'teen' : 'parent') as AssessmentRequesterRole;
                                                const nextTopic = ASSESSMENT_TOPICS_BY_ROLE[nextRole][0];
                                                setVisitorRole(nextRole);
                                                lead.setData((prev) => ({
                                                    ...prev,
                                                    requesterRole: nextRole,
                                                    topic: nextTopic,
                                                    need: nextTopic,
                                                }));
                                            }}
                                            className="w-full rounded-2xl border px-4 py-3.5 text-sm font-bold outline-none transition focus:border-[#C9652B]"
                                            style={{
                                                backgroundColor: '#FAF8F2',
                                                borderColor: 'rgba(11, 47, 34, 0.22)',
                                                color: '#0B2F22',
                                            }}
                                        >
                                            <option value="parent">والد هستم</option>
                                            <option value="teen">نوجوان هستم</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="lead-age-range"
                                            className="mb-1.5 block text-xs font-black"
                                            style={{ color: '#0B2F22' }}
                                        >
                                            بازهٔ سنی نوجوان (اختیاری)
                                        </label>
                                        <select
                                            id="lead-age-range"
                                            data-testid="assessment-age-select"
                                            value={lead.data.teenAgeRange}
                                            onChange={(e) =>
                                                lead.setData('teenAgeRange', e.target.value as TeenAgeRange | '')
                                            }
                                            className="w-full rounded-2xl border px-4 py-3.5 text-sm font-bold outline-none transition focus:border-[#C9652B]"
                                            style={{
                                                backgroundColor: '#FAF8F2',
                                                borderColor: 'rgba(11, 47, 34, 0.22)',
                                                color: '#0B2F22',
                                            }}
                                        >
                                            {AGE_RANGE_OPTIONS.map((opt) => (
                                                <option key={opt.value || 'optional'} value={opt.value}>
                                                    {opt.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="lead-name"
                                        className="mb-1.5 block text-xs font-black"
                                        style={{ color: '#0B2F22' }}
                                    >
                                        نام و نام خانوادگی *
                                    </label>
                                    <input
                                        id="lead-name"
                                        type="text"
                                        required
                                        value={lead.data.name}
                                        onChange={(e) => lead.setData('name', e.target.value)}
                                        className="w-full rounded-2xl border px-4 py-3.5 text-sm font-bold outline-none transition focus:border-[#C9652B]"
                                        style={{
                                            backgroundColor: '#FAF8F2',
                                            borderColor: 'rgba(11, 47, 34, 0.22)',
                                            color: '#0B2F22',
                                        }}
                                        placeholder="نام و نام خانوادگی خود را وارد کنید"
                                    />
                                    {(clientErrors.name || lead.errors.name) && (
                                        <p className="mt-1 text-xs font-bold text-rose-700">
                                            {clientErrors.name || lead.errors.name}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="lead-phone"
                                        className="mb-1.5 block text-xs font-black"
                                        style={{ color: '#0B2F22' }}
                                    >
                                        شماره تماس جهت هماهنگی *
                                    </label>
                                    <input
                                        id="lead-phone"
                                        type="tel"
                                        required
                                        dir="ltr"
                                        value={lead.data.phone}
                                        onChange={(e) => lead.setData('phone', e.target.value)}
                                        className="w-full rounded-2xl border px-4 py-3.5 text-right text-sm font-bold outline-none transition focus:border-[#C9652B]"
                                        style={{
                                            backgroundColor: '#FAF8F2',
                                            borderColor: 'rgba(11, 47, 34, 0.22)',
                                            color: '#0B2F22',
                                        }}
                                        placeholder="09xxxxxxxxx"
                                    />
                                    {(clientErrors.phone || lead.errors.phone) && (
                                        <p className="mt-1 text-xs font-bold text-rose-700">
                                            {clientErrors.phone || lead.errors.phone}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="lead-need"
                                        className="mb-1.5 block text-xs font-black"
                                        style={{ color: '#0B2F22' }}
                                    >
                                        موضوع اصلی گفت‌وگو در جلسه
                                    </label>
                                    <select
                                        id="lead-need"
                                        value={lead.data.topic}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            lead.setData((prev) => ({
                                                ...prev,
                                                topic: val,
                                                need: val,
                                            }));
                                        }}
                                        className="w-full rounded-2xl border px-4 py-3.5 text-sm font-bold outline-none transition focus:border-[#C9652B]"
                                        style={{
                                            backgroundColor: '#FAF8F2',
                                            borderColor: 'rgba(11, 47, 34, 0.22)',
                                            color: '#0B2F22',
                                        }}
                                    >
                                        {currentTopics.map((topicOption) => (
                                            <option key={topicOption} value={topicOption}>
                                                {topicOption}
                                            </option>
                                        ))}
                                    </select>
                                    {(clientErrors.topic || lead.errors.topic) && (
                                        <p className="mt-1 text-xs font-bold text-rose-700">
                                            {clientErrors.topic || lead.errors.topic}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="lead-message"
                                        className="mb-1.5 block text-xs font-black"
                                        style={{ color: '#0B2F22' }}
                                    >
                                        توضیح کوتاه دربارهٔ وضعیت فعلی یا پرسش شما (اختیاری)
                                    </label>
                                    <textarea
                                        id="lead-message"
                                        rows={3}
                                        value={lead.data.message}
                                        onChange={(e) => lead.setData('message', e.target.value)}
                                        className="w-full rounded-2xl border px-4 py-3 text-sm font-medium outline-none transition focus:border-[#C9652B]"
                                        style={{
                                            backgroundColor: '#FAF8F2',
                                            borderColor: 'rgba(11, 47, 34, 0.22)',
                                            color: '#0B2F22',
                                        }}
                                        placeholder="اگر نکتهٔ مهمی برای طرح در جلسهٔ ارزیابی دارید بنویسید..."
                                    />
                                </div>

                                <label className="flex items-start gap-2.5 text-xs leading-6" style={{ color: '#274639' }}>
                                    <input
                                        type="checkbox"
                                        checked={Boolean(lead.data.consent)}
                                        onChange={(e) => lead.setData('consent', e.target.checked)}
                                        className="mt-1 size-4 shrink-0 rounded accent-[#0B2F22]"
                                        required
                                    />
                                    <span>
                                        می‌دانم این فرم فقط درخواست اولیه برای «{ASSESSMENT_SESSION_CTA.label}» است (نه رزرو قطعی یا ثبت‌نام) و{' '}
                                        <Link
                                            href="/privacy"
                                            className="font-black underline"
                                            style={{ color: '#0B2F22' }}
                                        >
                                            پیش‌نویس اولیهٔ حریم خصوصی و رضایت‌نامهٔ والدین
                                        </Link>{' '}
                                        را مطالعه کرده‌ام.
                                    </span>
                                </label>
                                {(clientErrors.consent || lead.errors.consent) && (
                                    <p className="text-xs font-bold text-rose-700">
                                        {clientErrors.consent || lead.errors.consent}
                                    </p>
                                )}

                                {submitErrorBanner && (
                                    <div
                                        role="alert"
                                        className="rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-800"
                                    >
                                        {submitErrorBanner}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={lead.processing}
                                    data-testid="assessment-submit-btn"
                                    className="inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-black transition hover:opacity-92 disabled:opacity-60"
                                    style={{ backgroundColor: '#C9652B', color: '#FAF8F2' }}
                                >
                                    <HeartHandshake className="size-5" aria-hidden />
                                    <span>
                                        {lead.processing
                                            ? 'در حال بررسی آزمایشی فرم...'
                                            : `ارسال آزمایشی ${ASSESSMENT_SESSION_CTA.label} (بدون ذخیره‌سازی)`}
                                    </span>
                                </button>

                                {lead.recentlySuccessful && (
                                    <div
                                        role="status"
                                        data-testid="assessment-submit-success"
                                        className="flex items-start gap-2 rounded-2xl border p-3.5 text-xs font-bold leading-6"
                                        style={{
                                            backgroundColor: '#FAF8F2',
                                            borderColor: '#0B2F22',
                                            color: '#0B2F22',
                                        }}
                                    >
                                        <CheckCircle2 className="mt-1 size-4 shrink-0 text-[#C9652B]" aria-hidden />
                                        <span>{CONTACT_DRY_RUN_AFTER_MESSAGE}</span>
                                    </div>
                                )}
                            </div>
                        </form>

                        {/* Honest Official Contact Status (Natural Prose, Zero Fabricated Channels, Zero Repeated TBD Table) */}
                        <div className="flex flex-col gap-5 lg:col-span-5">
                            <div
                                data-testid="official-channels-status-card"
                                className="rounded-3xl border p-6"
                                style={{ backgroundColor: '#FFFFFF', borderColor: 'rgba(11, 47, 34, 0.18)' }}
                            >
                                <div className="flex items-center gap-2 text-xs font-black" style={{ color: '#C9652B' }}>
                                    <Info className="size-4 shrink-0" aria-hidden />
                                    <span>راه‌های تماس و شبکه‌های اجتماعی رسمی</span>
                                </div>
                                <h3 className="mt-1.5 text-base font-black" style={{ color: '#0B2F22' }}>
                                    وضعیت راه‌های تماس رسمی مرکز
                                </h3>

                                {contactChannels.hasAnyActiveChannel ? (
                                    <div className="mt-3 space-y-2.5" data-testid="official-channels-active-list">
                                        <p className="text-xs leading-6" style={{ color: '#274639' }}>
                                            راه‌های تماس تاییدشده و منتشرشده توسط مدیریت مرکز رشد در زیر در دسترس هستند:
                                        </p>
                                        <div className="space-y-2">
                                            {contactChannels.phone && contactChannels.phoneHref && (
                                                <a
                                                    href={contactChannels.phoneHref}
                                                    data-testid="official-channel-phone"
                                                    className="flex min-h-[44px] items-center justify-between rounded-2xl border px-3.5 py-2.5 text-xs font-black transition hover:border-[#C9652B]"
                                                    style={{
                                                        backgroundColor: '#FAF8F2',
                                                        borderColor: 'rgba(11, 47, 34, 0.16)',
                                                        color: '#0B2F22',
                                                    }}
                                                >
                                                    <span className="inline-flex items-center gap-2">
                                                        <Phone className="size-4 text-[#15543A]" aria-hidden />
                                                        <span>شماره تماس رسمی</span>
                                                    </span>
                                                    <span dir="ltr" className="font-mono text-xs">
                                                        {contactChannels.phone}
                                                    </span>
                                                </a>
                                            )}

                                            {contactChannels.instagramUrl && (
                                                <a
                                                    href={contactChannels.instagramUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    data-testid="official-channel-instagram"
                                                    className="flex min-h-[44px] items-center justify-between rounded-2xl border px-3.5 py-2.5 text-xs font-black transition hover:border-[#C9652B]"
                                                    style={{
                                                        backgroundColor: '#FAF8F2',
                                                        borderColor: 'rgba(11, 47, 34, 0.16)',
                                                        color: '#0B2F22',
                                                    }}
                                                >
                                                    <span className="inline-flex items-center gap-2">
                                                        <Camera className="size-4 text-[#C9652B]" aria-hidden />
                                                        <span>صفحه رسمی اینستاگرام</span>
                                                    </span>
                                                    <ExternalLink className="size-3.5 text-[#587064]" aria-hidden />
                                                </a>
                                            )}

                                            {contactChannels.telegramUrl && (
                                                <a
                                                    href={contactChannels.telegramUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    data-testid="official-channel-telegram"
                                                    className="flex min-h-[44px] items-center justify-between rounded-2xl border px-3.5 py-2.5 text-xs font-black transition hover:border-[#C9652B]"
                                                    style={{
                                                        backgroundColor: '#FAF8F2',
                                                        borderColor: 'rgba(11, 47, 34, 0.16)',
                                                        color: '#0B2F22',
                                                    }}
                                                >
                                                    <span className="inline-flex items-center gap-2">
                                                        <Send className="size-4 text-[#15543A]" aria-hidden />
                                                        <span>کانال / ارتباط رسمی تلگرام</span>
                                                    </span>
                                                    <ExternalLink className="size-3.5 text-[#587064]" aria-hidden />
                                                </a>
                                            )}

                                            {contactChannels.whatsappUrl && (
                                                <a
                                                    href={contactChannels.whatsappUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    data-testid="official-channel-whatsapp"
                                                    className="flex min-h-[44px] items-center justify-between rounded-2xl border px-3.5 py-2.5 text-xs font-black transition hover:border-[#C9652B]"
                                                    style={{
                                                        backgroundColor: '#FAF8F2',
                                                        borderColor: 'rgba(11, 47, 34, 0.16)',
                                                        color: '#0B2F22',
                                                    }}
                                                >
                                                    <span className="inline-flex items-center gap-2">
                                                        <MessageCircle className="size-4 text-[#15543A]" aria-hidden />
                                                        <span>پیام‌رسان رسمی واتساپ</span>
                                                    </span>
                                                    <ExternalLink className="size-3.5 text-[#587064]" aria-hidden />
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <p
                                        data-testid="official-channels-empty-notice"
                                        className="mt-2.5 text-xs leading-7 sm:text-sm"
                                        style={{ color: '#274639' }}
                                    >
                                        شماره تماس مستقیم، نشانی ایمیل و شبکه‌های اجتماعی رسمی مرکز هنوز توسط صاحب مجموعه برای انتشار عمومی نهایی نشده‌اند؛ بنابراین برای حفظ صداقت هیچ شماره یا نشانی غیررسمی نمایش داده نمی‌شود و هماهنگی گفت‌وگوی اولیه از طریق همین فرم انجام می‌گیرد.
                                    </p>
                                )}

                                <div className="mt-4 border-t pt-4" style={{ borderColor: 'rgba(11, 47, 34, 0.12)' }}>
                                    <Link
                                        href="/privacy"
                                        className="inline-flex min-h-[42px] items-center gap-2 text-xs font-black underline"
                                        style={{ color: '#0B2F22' }}
                                    >
                                        <FileText className="size-4 text-[#C9652B]" aria-hidden />
                                        <span>مطالعهٔ پیش‌نویس اولیهٔ حریم خصوصی و رضایت‌نامهٔ والدین</span>
                                    </Link>
                                </div>
                            </div>

                            <div
                                className="rounded-3xl border p-6"
                                style={{
                                    backgroundColor: '#F5F0E3',
                                    borderColor: '#C89A54',
                                    color: '#0B2F22',
                                }}
                            >
                                <h3 className="text-sm font-black" style={{ color: '#0B2F22' }}>
                                    پیش از گفت‌وگو می‌خواهید تصویر روشن‌تری داشته باشید؟
                                </h3>
                                <p className="mt-2 text-xs leading-6" style={{ color: '#274639' }}>
                                    می‌توانید در اتاق آینده پیشنهاد نقطهٔ ورود و یک قدم ۱۰ دقیقه‌ای ببینید یا در تالار نقشه، درهای ۱۲ گانه را مرور کنید.
                                </p>
                                <div className="mt-4 flex flex-wrap gap-2.5">
                                    <Link
                                        href="/discover"
                                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black transition hover:opacity-92"
                                        style={{ backgroundColor: '#0B2F22', color: '#FAF8F2' }}
                                    >
                                        <Compass className="size-3.5 text-[#F5CE85]" aria-hidden />
                                        <span>نقطهٔ شروع تو کجاست؟</span>
                                    </Link>
                                    <Link
                                        href="/curriculum-roadmap"
                                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border-2 px-4 py-2 text-xs font-black transition hover:bg-[#0B2F22] hover:text-[#FAF8F2]"
                                        style={{
                                            backgroundColor: '#FFFFFF',
                                            borderColor: '#0B2F22',
                                            color: '#0B2F22',
                                        }}
                                    >
                                        <DoorOpen className="size-3.5 text-[#C9652B]" aria-hidden />
                                        <span>راهروی ۱۲ در</span>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <PublicNextRoomBar
                currentPath="/contact"
                variant="light"
                roomNote="در حال بررسی اتاق‌های عمارت هستید؟ از تالار نقشه می‌توانید ۱۲ درِ دوره را گام‌به‌گام ببینید."
            />
        </div>
    );
}

ContactIndex.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
