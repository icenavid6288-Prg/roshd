import React, { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    ArrowLeft,
    CalendarClock,
    CheckCircle2,
    Loader2,
    Lock,
    Phone,
    User,
    X,
} from 'lucide-react';
import {
    INITIAL_CONSULTATION_SLOTS,
    MAIN_CONCERN_OPTIONS,
    TEEN_AGE_RANGES,
    validateLandingLeadInput,
    type MainConcernOption,
    type TeenAgeRange,
} from '@/lib/leadCapture';

interface CreatedLeadSummary {
    id: number;
    name: string;
    teen_age_range: string;
    main_concern: string;
}

interface LandingLeadModalProps {
    isOpen: boolean;
    onClose: () => void;
    onOpenAuthModal: () => void;
}

export default function LandingLeadModal({
    isOpen,
    onClose,
    onOpenAuthModal,
}: LandingLeadModalProps) {
    const [parentName, setParentName] = useState('');
    const [phone, setPhone] = useState('');
    const [teenAgeRange, setTeenAgeRange] = useState<TeenAgeRange | ''>('');
    const [mainConcern, setMainConcern] = useState<MainConcernOption | ''>('');

    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [createdLead, setCreatedLead] = useState<CreatedLeadSummary | null>(null);

    const [isBookingMode, setIsBookingMode] = useState(false);
    const [selectedSlot, setSelectedSlot] = useState<string>(INITIAL_CONSULTATION_SLOTS[0]);
    const [bookingNote, setBookingNote] = useState('');
    const [isBookingSubmitting, setIsBookingSubmitting] = useState(false);
    const [bookingSuccessMsg, setBookingSuccessMsg] = useState<string | null>(null);
    const [bookingError, setBookingError] = useState<string | null>(null);

    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKeyDown);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [isOpen, onClose]);

    const handleSubmitLead = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitError(null);

        const check = validateLandingLeadInput({
            parentName,
            phone,
            teenAgeRange,
            mainConcern,
        });

        if (!check.valid) {
            setFieldErrors(check.errors as Record<string, string>);
            setSubmitError(Object.values(check.errors)[0] || 'لطفاً فیلدهای ضروری را بررسی کنید.');
            return;
        }

        setFieldErrors({});
        setIsSubmitting(true);
        try {
            const res = await fetch('/api/leads/landing', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    parentName: check.normalized.parentName,
                    phone: check.normalized.phone,
                    teenAgeRange: check.normalized.teenAgeRange,
                    mainConcern: check.normalized.mainConcern,
                }),
            });
            const data = await res.json();
            if (!res.ok || !data?.ok) {
                if (data?.errors) {
                    setFieldErrors(data.errors);
                }
                setSubmitError(data?.message || 'ثبت درخواست با خطا مواجه شد. لطفاً دوباره تلاش کنید.');
                return;
            }

            setCreatedLead({
                id: Number(data.lead?.id || 0),
                name: String(data.lead?.name || check.normalized.parentName),
                teen_age_range: String(data.lead?.teen_age_range || check.normalized.teenAgeRange),
                main_concern: String(data.lead?.main_concern || check.normalized.mainConcern || ''),
            });
        } catch {
            setSubmitError('خطا در برقراری ارتباط با سرور. لطفاً دوباره تلاش کنید.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleBookConsultation = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!createdLead?.id) return;
        setBookingError(null);
        setIsBookingSubmitting(true);
        try {
            const res = await fetch(`/api/leads/${createdLead.id}/consultation`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    preferredSlot: selectedSlot,
                    note: bookingNote.trim(),
                }),
            });
            const data = await res.json();
            if (!res.ok || !data?.ok) {
                setBookingError(data?.message || 'امکان ثبت رزرو در حال حاضر وجود ندارد.');
                return;
            }
            setBookingSuccessMsg(
                data?.message ||
                    'درخواست گفت‌وگوی اولیه ثبت شد. ارسال پیامک و همگام‌سازی تقویم: نیازمند اتصال سرویس.'
            );
        } catch {
            setBookingError('خطا در ثبت رزرو گفت‌وگوی اولیه.');
        } finally {
            setIsBookingSubmitting(false);
        }
    };

    const discoverUrl = createdLead
        ? `/discover?leadId=${createdLead.id}&age=${encodeURIComponent(createdLead.teen_age_range)}&concern=${encodeURIComponent(createdLead.main_concern)}`
        : '/discover';

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[95] flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
                    dir="rtl"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="landing-lead-modal-title"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ opacity: 0, y: 24, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.98 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        onClick={(e) => e.stopPropagation()}
                        className="relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border p-6 shadow-2xl sm:max-w-lg sm:rounded-3xl sm:p-7"
                        style={{
                            backgroundColor: 'var(--site-surface)',
                            borderColor: 'var(--site-border)',
                            color: 'var(--site-text)',
                        }}
                    >
                        <div className="mb-5 flex items-start justify-between gap-4">
                            <div>
                                <p
                                    className="text-xs font-bold"
                                    style={{ color: 'var(--site-primary-ink)' }}
                                >
                                    فرم کوتاه دریافت نقشه اولیه
                                </p>
                                <h2
                                    id="landing-lead-modal-title"
                                    className="mt-1 text-lg font-black sm:text-xl"
                                    style={{ color: 'var(--site-text)' }}
                                >
                                    {createdLead
                                        ? 'نقشه اولیه برای شما ثبت شد'
                                        : 'دریافت نقشه اولیه فرزندم'}
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="بستن فرم"
                                className="flex size-11 shrink-0 items-center justify-center rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--site-primary)]"
                                style={{
                                    backgroundColor: 'var(--site-card)',
                                    borderColor: 'var(--site-border)',
                                    color: 'var(--site-text-muted)',
                                }}
                            >
                                <X className="size-4" />
                            </button>
                        </div>

                        {!createdLead ? (
                            <form onSubmit={handleSubmitLead} className="space-y-5" noValidate>
                                {submitError && (
                                    <div
                                        role="alert"
                                        className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs font-bold text-rose-500"
                                    >
                                        {submitError}
                                    </div>
                                )}

                                {/* 1. نام والد یا سرپرست */}
                                <div>
                                    <label
                                        htmlFor="lead-parent-name"
                                        className="mb-1.5 block text-xs font-black"
                                        style={{ color: 'var(--site-text)' }}
                                    >
                                        نام والد یا سرپرست <span className="text-rose-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <User
                                            className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2"
                                            style={{ color: 'var(--site-text-muted)' }}
                                            aria-hidden
                                        />
                                        <input
                                            id="lead-parent-name"
                                            name="parentName"
                                            type="text"
                                            required
                                            autoFocus
                                            value={parentName}
                                            onChange={(e) => {
                                                setParentName(e.target.value);
                                                if (submitError) setSubmitError(null);
                                                if (fieldErrors.parentName) {
                                                    setFieldErrors((prev) => ({ ...prev, parentName: '' }));
                                                }
                                            }}
                                            placeholder="مثلاً: مریم رضایی"
                                            aria-invalid={Boolean(fieldErrors.parentName)}
                                            className="min-h-[46px] w-full rounded-xl border py-3 pr-10 pl-4 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--site-primary)]"
                                            style={{
                                                backgroundColor: 'var(--site-card)',
                                                borderColor: fieldErrors.parentName
                                                    ? '#ef4444'
                                                    : 'var(--site-border)',
                                                color: 'var(--site-text)',
                                            }}
                                        />
                                    </div>
                                    {fieldErrors.parentName && (
                                        <p className="mt-1.5 text-[11px] font-bold text-rose-500">
                                            {fieldErrors.parentName}
                                        </p>
                                    )}
                                </div>

                                {/* 2. شماره موبایل */}
                                <div>
                                    <label
                                        htmlFor="lead-phone"
                                        className="mb-1.5 block text-xs font-black"
                                        style={{ color: 'var(--site-text)' }}
                                    >
                                        شماره موبایل <span className="text-rose-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <Phone
                                            className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2"
                                            style={{ color: 'var(--site-text-muted)' }}
                                            aria-hidden
                                        />
                                        <input
                                            id="lead-phone"
                                            name="phone"
                                            type="tel"
                                            inputMode="tel"
                                            required
                                            dir="ltr"
                                            value={phone}
                                            onChange={(e) => {
                                                setPhone(e.target.value);
                                                if (submitError) setSubmitError(null);
                                                if (fieldErrors.phone) {
                                                    setFieldErrors((prev) => ({ ...prev, phone: '' }));
                                                }
                                            }}
                                            placeholder="09123456789"
                                            aria-invalid={Boolean(fieldErrors.phone)}
                                            className="min-h-[46px] w-full rounded-xl border py-3 pr-10 pl-4 text-left text-sm font-bold tracking-wider transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--site-primary)]"
                                            style={{
                                                backgroundColor: 'var(--site-card)',
                                                borderColor: fieldErrors.phone
                                                    ? '#ef4444'
                                                    : 'var(--site-border)',
                                                color: 'var(--site-text)',
                                            }}
                                        />
                                    </div>
                                    {fieldErrors.phone && (
                                        <p className="mt-1.5 text-[11px] font-bold text-rose-500">
                                            {fieldErrors.phone}
                                        </p>
                                    )}
                                </div>

                                {/* 3. بازه سنی نوجوان */}
                                <fieldset>
                                    <legend
                                        className="mb-2 block text-xs font-black"
                                        style={{ color: 'var(--site-text)' }}
                                    >
                                        بازه سنی نوجوان <span className="text-rose-500">*</span>
                                    </legend>
                                    <div className="grid grid-cols-3 gap-2.5">
                                        {TEEN_AGE_RANGES.map((age) => {
                                            const active = teenAgeRange === age;
                                            return (
                                                <button
                                                    key={age}
                                                    type="button"
                                                    onClick={() => {
                                                        setTeenAgeRange(age);
                                                        if (submitError) setSubmitError(null);
                                                        if (fieldErrors.teenAgeRange) {
                                                            setFieldErrors((prev) => ({
                                                                ...prev,
                                                                teenAgeRange: '',
                                                            }));
                                                        }
                                                    }}
                                                    aria-pressed={active}
                                                    className="min-h-[46px] rounded-xl border px-3 py-2.5 text-center text-xs font-black transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--site-primary)] sm:text-sm"
                                                    style={
                                                        active
                                                            ? {
                                                                  backgroundColor: 'var(--site-primary)',
                                                                  borderColor: 'var(--site-primary)',
                                                                  color: 'var(--site-primary-contrast)',
                                                              }
                                                            : {
                                                                  backgroundColor: 'var(--site-card)',
                                                                  borderColor: fieldErrors.teenAgeRange
                                                                      ? '#ef4444'
                                                                      : 'var(--site-border)',
                                                                  color: 'var(--site-text)',
                                                              }
                                                    }
                                                >
                                                    {age} سال
                                                </button>
                                            );
                                        })}
                                    </div>
                                    {fieldErrors.teenAgeRange && (
                                        <p className="mt-1.5 text-[11px] font-bold text-rose-500">
                                            {fieldErrors.teenAgeRange}
                                        </p>
                                    )}
                                </fieldset>

                                {/* 4. دغدغه اصلی (اختیاری) */}
                                <fieldset>
                                    <legend
                                        className="mb-2 block text-xs font-black"
                                        style={{ color: 'var(--site-text)' }}
                                    >
                                        دغدغه اصلی{' '}
                                        <span
                                            className="font-bold"
                                            style={{ color: 'var(--site-text-muted)' }}
                                        >
                                            (اختیاری)
                                        </span>
                                    </legend>
                                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                        {MAIN_CONCERN_OPTIONS.map((concern) => {
                                            const active = mainConcern === concern;
                                            return (
                                                <button
                                                    key={concern}
                                                    type="button"
                                                    onClick={() =>
                                                        setMainConcern((prev) =>
                                                            prev === concern ? '' : concern
                                                        )
                                                    }
                                                    aria-pressed={active}
                                                    className="min-h-[44px] rounded-xl border px-3 py-2 text-xs font-bold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--site-primary)]"
                                                    style={
                                                        active
                                                            ? {
                                                                  backgroundColor:
                                                                      'rgb(var(--site-primary-rgb) / 0.16)',
                                                                  borderColor: 'var(--site-primary-ink)',
                                                                  color: 'var(--site-primary-ink)',
                                                              }
                                                            : {
                                                                  backgroundColor: 'var(--site-card)',
                                                                  borderColor: 'var(--site-border)',
                                                                  color: 'var(--site-text-muted)',
                                                              }
                                                    }
                                                >
                                                    {concern}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </fieldset>

                                {/* متن حریم خصوصی کوتاه */}
                                <div
                                    className="flex items-start gap-2 rounded-xl border px-3.5 py-3 text-xs leading-6"
                                    style={{
                                        backgroundColor: 'var(--site-card)',
                                        borderColor: 'var(--site-border)',
                                        color: 'var(--site-text-muted)',
                                    }}
                                >
                                    <Lock
                                        className="mt-1 size-3.5 shrink-0"
                                        style={{ color: 'var(--site-primary-ink)' }}
                                        aria-hidden
                                    />
                                    <span>
                                        اطلاعات شما فقط برای ارسال نتیجه و هماهنگی مشاوره استفاده می‌شود.
                                    </span>
                                </div>

                                <button
                                    type="submit"
                                    data-testid="submit-landing-lead-btn"
                                    disabled={isSubmitting}
                                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-black transition hover:opacity-95 disabled:opacity-55 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--site-accent)]"
                                    style={{
                                        backgroundColor: 'var(--site-primary)',
                                        color: 'var(--site-primary-contrast)',
                                    }}
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="size-4 animate-spin" />
                                            <span>در حال ثبت اطلاعات...</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>ثبت و دریافت نقشه اولیه</span>
                                            <ArrowLeft className="size-4" aria-hidden />
                                        </>
                                    )}
                                </button>
                            </form>
                        ) : (
                            <div className="space-y-5" data-testid="landing-lead-thank-you">
                                <div
                                    className="rounded-2xl border p-4"
                                    style={{
                                        backgroundColor: 'rgb(var(--site-primary-rgb) / 0.1)',
                                        borderColor: 'rgb(var(--site-primary-rgb) / 0.3)',
                                    }}
                                >
                                    <div className="flex items-start gap-3">
                                        <CheckCircle2
                                            className="mt-0.5 size-5 shrink-0"
                                            style={{ color: 'var(--site-primary-ink)' }}
                                        />
                                        <div className="text-xs leading-6 sm:text-sm">
                                            <p className="font-black" style={{ color: 'var(--site-text)' }}>
                                                {createdLead.name} گرامی، درخواست شما برای بازه سنی{' '}
                                                {createdLead.teen_age_range} سال با موفقیت در مرکز ثبت شد.
                                            </p>
                                            <p
                                                className="mt-1 text-xs"
                                                style={{ color: 'var(--site-text-muted)' }}
                                            >
                                                اکنون می‌توانید ارزیابی ۳ دقیقه‌ای را شروع کنید یا زمان گفت‌وگوی اولیه را رزرو نمایید.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2.5">
                                    <Link
                                        href={discoverUrl}
                                        data-testid="thank-you-start-discover-link"
                                        onClick={onClose}
                                        className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-black transition hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--site-accent)]"
                                        style={{
                                            backgroundColor: 'var(--site-primary)',
                                            color: 'var(--site-primary-contrast)',
                                        }}
                                    >
                                        <span>شروع ارزیابی ۳ دقیقه‌ای</span>
                                        <ArrowLeft className="size-4" aria-hidden />
                                    </Link>

                                    <button
                                        type="button"
                                        data-testid="thank-you-book-consultation-btn"
                                        onClick={() => setIsBookingMode((v) => !v)}
                                        className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border px-5 py-3 text-sm font-bold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--site-primary)]"
                                        style={{
                                            backgroundColor: 'var(--site-card)',
                                            borderColor: 'var(--site-border)',
                                            color: 'var(--site-text)',
                                        }}
                                    >
                                        <CalendarClock
                                            className="size-4"
                                            style={{ color: 'var(--site-accent-ink)' }}
                                            aria-hidden
                                        />
                                        <span>رزرو گفت‌وگوی اولیه</span>
                                    </button>
                                </div>

                                {isBookingMode && (
                                    <div
                                        className="rounded-2xl border p-4 space-y-3"
                                        style={{
                                            backgroundColor: 'var(--site-card)',
                                            borderColor: 'var(--site-border)',
                                        }}
                                    >
                                        {bookingSuccessMsg ? (
                                            <div className="space-y-2" data-testid="consultation-booked-confirmation">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span
                                                        className="text-xs font-black"
                                                        style={{ color: 'var(--site-primary-ink)' }}
                                                    >
                                                        زمان گفت‌وگو ثبت شد
                                                    </span>
                                                    <span className="rounded-lg bg-amber-500/15 px-2.5 py-1 text-[10px] font-black text-amber-700 dark:text-amber-300">
                                                        نیازمند اتصال سرویس
                                                    </span>
                                                </div>
                                                <p
                                                    className="text-xs leading-6"
                                                    style={{ color: 'var(--site-text-muted)' }}
                                                >
                                                    {bookingSuccessMsg}
                                                </p>
                                            </div>
                                        ) : (
                                            <form onSubmit={handleBookConsultation} className="space-y-3">
                                                {bookingError && (
                                                    <p role="alert" className="text-xs font-bold text-rose-500">
                                                        {bookingError}
                                                    </p>
                                                )}
                                                <div>
                                                    <label
                                                        htmlFor="consultation-slot-select"
                                                        className="mb-1.5 block text-xs font-black"
                                                        style={{ color: 'var(--site-text)' }}
                                                    >
                                                        زمان پیشنهادی برای گفت‌وگوی تلفنی
                                                    </label>
                                                    <select
                                                        id="consultation-slot-select"
                                                        value={selectedSlot}
                                                        onChange={(e) => setSelectedSlot(e.target.value)}
                                                        className="min-h-[44px] w-full rounded-xl border px-3 py-2.5 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--site-primary)]"
                                                        style={{
                                                            backgroundColor: 'var(--site-surface)',
                                                            borderColor: 'var(--site-border)',
                                                            color: 'var(--site-text)',
                                                        }}
                                                    >
                                                        {INITIAL_CONSULTATION_SLOTS.map((slot) => (
                                                            <option key={slot} value={slot}>
                                                                {slot}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div>
                                                    <label
                                                        htmlFor="consultation-note-input"
                                                        className="mb-1.5 block text-xs font-bold"
                                                        style={{ color: 'var(--site-text-muted)' }}
                                                    >
                                                        یادداشت کوتاه برای مشاور (اختیاری)
                                                    </label>
                                                    <input
                                                        id="consultation-note-input"
                                                        type="text"
                                                        value={bookingNote}
                                                        onChange={(e) => setBookingNote(e.target.value)}
                                                        placeholder="مثلاً: ترجیحاً بعد از ساعت ۱۷ تماس بگیرید"
                                                        className="min-h-[44px] w-full rounded-xl border px-3 py-2 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--site-primary)]"
                                                        style={{
                                                            backgroundColor: 'var(--site-surface)',
                                                            borderColor: 'var(--site-border)',
                                                            color: 'var(--site-text)',
                                                        }}
                                                    />
                                                </div>
                                                <button
                                                    type="submit"
                                                    data-testid="confirm-consultation-booking-btn"
                                                    disabled={isBookingSubmitting}
                                                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-black transition hover:opacity-90 disabled:opacity-55 cursor-pointer"
                                                    style={{
                                                        backgroundColor: 'var(--site-accent)',
                                                        color: 'var(--site-accent-contrast)',
                                                    }}
                                                >
                                                    {isBookingSubmitting ? (
                                                        <span>در حال ثبت رزرو...</span>
                                                    ) : (
                                                        <span>تایید درخواست گفت‌وگو</span>
                                                    )}
                                                </button>
                                            </form>
                                        )}
                                    </div>
                                )}

                                <div
                                    className="flex items-center justify-between border-t pt-4 text-xs"
                                    style={{ borderColor: 'var(--site-border)' }}
                                >
                                    <span style={{ color: 'var(--site-text-muted)' }}>
                                        قبلاً در مرکز رشد عضو شده‌اید؟
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            onClose();
                                            onOpenAuthModal();
                                        }}
                                        className="font-black hover:underline cursor-pointer"
                                        style={{ color: 'var(--site-primary-ink)' }}
                                    >
                                        ورود با شماره موبایل
                                    </button>
                                </div>
                            </div>
                        )}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
