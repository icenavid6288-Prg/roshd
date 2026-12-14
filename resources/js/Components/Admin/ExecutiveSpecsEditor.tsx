import { Link, router, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    Camera,
    CheckCircle2,
    Database,
    Eye,
    EyeOff,
    ExternalLink,
    Phone,
    RotateCcw,
    Save,
    Send,
    MessageCircle,
    ShieldCheck,
    Sparkles,
    Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
    buildPublicExecutiveProjection,
    createDefaultExecutiveSpecs,
    validateAndNormalizeExecutiveSpecs,
    type AssessmentModeOption,
    type DeliveryFormatOption,
    type ExecutiveSpecsConfig,
} from '@/lib/executiveSpecs';
import { TBD_LABEL } from '@/lib/mansionPhase2Content';
import type { PageProps } from '@/types';

interface DraftFormState {
    tuitionToman: string;
    showTuition: boolean;
    installmentNote: string;
    showInstallmentNote: boolean;
    durationLabel: string;
    showDuration: boolean;
    startScheduleNote: string;
    showStartSchedule: boolean;
    deliveryFormat: DeliveryFormatOption;
    showDeliveryFormat: boolean;
    capacityCount: string;
    showCapacity: boolean;
    locationOrPlatform: string;
    showLocationOrPlatform: boolean;
    assessmentMode: AssessmentModeOption;
    assessmentFeeToman: string;
    showAssessmentPricing: boolean;
    officialPhone: string;
    showOfficialPhone: boolean;
    instagramUrl: string;
    showInstagramUrl: boolean;
    telegramUrl: string;
    showTelegramUrl: boolean;
    whatsappUrl: string;
    showWhatsappUrl: boolean;
}

function toDraftState(specs?: ExecutiveSpecsConfig | null): DraftFormState {
    const s = specs || createDefaultExecutiveSpecs();
    return {
        tuitionToman: s.tuitionToman === null || s.tuitionToman === undefined ? '' : String(s.tuitionToman),
        showTuition: Boolean(s.showTuition),
        installmentNote: s.installmentNote || '',
        showInstallmentNote: Boolean(s.showInstallmentNote),
        durationLabel: s.durationLabel || '',
        showDuration: Boolean(s.showDuration),
        startScheduleNote: s.startScheduleNote || '',
        showStartSchedule: Boolean(s.showStartSchedule),
        deliveryFormat: s.deliveryFormat || '',
        showDeliveryFormat: Boolean(s.showDeliveryFormat),
        capacityCount: s.capacityCount === null || s.capacityCount === undefined ? '' : String(s.capacityCount),
        showCapacity: Boolean(s.showCapacity),
        locationOrPlatform: s.locationOrPlatform || '',
        showLocationOrPlatform: Boolean(s.showLocationOrPlatform),
        assessmentMode: s.assessmentMode || 'undecided',
        assessmentFeeToman:
            s.assessmentMode === 'paid' && s.assessmentFeeToman !== null && s.assessmentFeeToman !== undefined
                ? String(s.assessmentFeeToman)
                : '',
        showAssessmentPricing: Boolean(s.showAssessmentPricing),
        officialPhone: s.officialPhone || '',
        showOfficialPhone: Boolean(s.showOfficialPhone),
        instagramUrl: s.instagramUrl || '',
        showInstagramUrl: Boolean(s.showInstagramUrl),
        telegramUrl: s.telegramUrl || '',
        showTelegramUrl: Boolean(s.showTelegramUrl),
        whatsappUrl: s.whatsappUrl || '',
        showWhatsappUrl: Boolean(s.showWhatsappUrl),
    };
}

interface VisibilitySwitchProps {
    checked: boolean;
    onChange: (next: boolean) => void;
    testId: string;
    label?: string;
}

function VisibilitySwitch({ checked, onChange, testId, label }: VisibilitySwitchProps) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            data-testid={testId}
            onClick={() => onChange(!checked)}
            className={`inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-[11px] font-black transition ${
                checked
                    ? 'border-[#15543A] bg-[#15543A] text-[#FAF8F2] shadow-sm'
                    : 'border-[#0B2F22]/20 bg-[#FAF8F2] text-[#274639] hover:border-[#C89A54]'
            }`}
        >
            {checked ? (
                <Eye className="size-3.5 text-[#F5CE85]" aria-hidden />
            ) : (
                <EyeOff className="size-3.5 text-[#587064]" aria-hidden />
            )}
            <span>{label || (checked ? 'نمایش در سایت عمومی: روشن' : 'نمایش در سایت: خاموش')}</span>
        </button>
    );
}

interface ClearFieldButtonProps {
    onClick: () => void;
    testId: string;
    disabled?: boolean;
}

function ClearFieldButton({ onClick, testId, disabled }: ClearFieldButtonProps) {
    return (
        <button
            type="button"
            data-testid={testId}
            disabled={disabled}
            onClick={onClick}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/80 px-2.5 py-1.5 text-[11px] font-black text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-45"
        >
            <Trash2 className="size-3.5" aria-hidden />
            <span>پاک کردن</span>
        </button>
    );
}

export default function ExecutiveSpecsEditor() {
    const {
        executive_specs,
        flash,
        errors: pageErrors,
    } = usePage<PageProps & { errors?: Record<string, string> }>().props;

    const [draft, setDraft] = useState<DraftFormState>(() => toDraftState(executive_specs));
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [formErrorBanner, setFormErrorBanner] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [resetting, setResetting] = useState(false);
    const [confirmResetOpen, setConfirmResetOpen] = useState(false);
    const [localSuccess, setLocalSuccess] = useState<string | null>(null);

    useEffect(() => {
        if (executive_specs) {
            setDraft(toDraftState(executive_specs));
        }
    }, [executive_specs]);

    useEffect(() => {
        if (pageErrors && Object.keys(pageErrors).length > 0) {
            setFieldErrors(pageErrors);
        }
    }, [pageErrors]);

    const clearErrorFor = (key: string) => {
        setFieldErrors((prev) => {
            if (!prev[key]) return prev;
            const next = { ...prev };
            delete next[key];
            return next;
        });
        setFormErrorBanner(null);
    };

    const previewProjection = useMemo(() => {
        const res = validateAndNormalizeExecutiveSpecs(draft);
        if ('specs' in res) {
            return buildPublicExecutiveProjection(res.specs);
        }
        return buildPublicExecutiveProjection(executive_specs);
    }, [draft, executive_specs]);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        setLocalSuccess(null);
        setFormErrorBanner(null);

        const validated = validateAndNormalizeExecutiveSpecs(draft);
        if ('errors' in validated) {
            setFieldErrors(validated.errors);
            setFormErrorBanner('برخی از مقدارهای واردشده نیاز به اصلاح دارند؛ خطای هر فیلد زیر آن نمایش داده شده است.');
            return;
        }

        setFieldErrors({});
        setSaving(true);
        router.put('/admin/executive-specs', draft as unknown as Record<string, any>, {
            preserveScroll: true,
            onError: (errs) => {
                setFieldErrors(errs || {});
                setFormErrorBanner('ذخیره‌سازی انجام نشد؛ لطفاً خطاهای مشخص‌شده را بررسی کنید.');
            },
            onSuccess: (page) => {
                const nextSpecs = (page.props as PageProps)?.executive_specs;
                if (nextSpecs) {
                    setDraft(toDraftState(nextSpecs));
                }
                setLocalSuccess('مشخصات اجرایی دوره و راه‌های تماس رسمی ذخیره شد و در صفحات عمومی قابل مشاهده است.');
            },
            onFinish: () => {
                setSaving(false);
            },
        });
    };

    const handleResetAll = () => {
        setResetting(true);
        setFieldErrors({});
        setFormErrorBanner(null);
        setLocalSuccess(null);

        router.post(
            '/admin/executive-specs/reset',
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    setDraft(toDraftState(createDefaultExecutiveSpecs()));
                    setConfirmResetOpen(false);
                    setLocalSuccess('تمامی مشخصات اجرایی و راه‌های تماس پاک شدند و وضعیت عمومی به «به‌زودی اعلام می‌شود» بازگشت.');
                },
                onFinish: () => {
                    setResetting(false);
                },
            }
        );
    };

    const inputClass = (errKey?: string) =>
        `w-full rounded-xl border px-3.5 py-2.5 text-sm font-bold text-[#0B261C] outline-none transition ${
            errKey && fieldErrors[errKey]
                ? 'border-rose-500 bg-rose-50/60 focus:border-rose-600 focus:ring-2 focus:ring-rose-200'
                : 'border-[#0B2F22]/20 bg-white focus:border-[#15543A] focus:ring-2 focus:ring-[#15543A]/15'
        }`;

    return (
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6" dir="rtl" data-testid="executive-specs-editor">
            {/* Header & Honest Storage Notice */}
            <section className="rounded-3xl border border-[#C89A54]/60 bg-[#072118] p-6 text-[#FAF8F2] shadow-sm">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="space-y-2.5 max-w-3xl">
                        <div className="flex flex-wrap items-center gap-2">
                            <span
                                data-testid="exec-demo-mode-badge"
                                className="inline-flex items-center gap-1.5 rounded-full border border-[#E2BC7D]/55 bg-[#0F4730] px-3 py-1 text-[11px] font-black text-[#F5CE85]"
                            >
                                <ShieldCheck className="size-3.5" aria-hidden />
                                <span>حالت نمایشی</span>
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FAF8F2]/20 bg-white/10 px-3 py-1 text-[11px] font-bold text-[#E6ECE7]">
                                <span>منبع واحد حقیقت (Single Source of Truth)</span>
                            </span>
                            <span
                                dir="ltr"
                                className="inline-flex items-center gap-1 rounded-lg bg-black/30 px-2.5 py-1 font-mono text-[11px] font-bold text-[#E2BC7D]"
                            >
                                /courses/designing-teen-future
                            </span>
                        </div>

                        <h1 className="text-xl font-black text-[#FAF8F2] md:text-2xl">
                            مشخصات اجرایی دوره و راه‌های تماس رسمی
                        </h1>
                        <p className="text-xs leading-6 text-[#D8E5DD] sm:text-sm sm:leading-7">
                            این بخش تنها مرجع رسمی نمایش شهریه، مدت، زمان شروع، قالب، ظرفیت، محل برگزاری، هزینهٔ جلسهٔ ارزیابی و راه‌های تماس در سایت است.
                            هر موردی که خالی بماند یا کلید نمایش آن خاموش باشد، در سایت عمومی با عبارت «{TBD_LABEL}» نمایش داده می‌شود و کانال‌های تماس بدون مقدار پنهان می‌مانند.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <Link
                            href="/courses/designing-teen-future"
                            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#C89A54]/60 bg-[#0B2F22] px-3.5 py-2 text-xs font-black text-[#F5CE85] transition hover:bg-[#15543A]"
                        >
                            <span>مشاهده صفحه عمومی دوره</span>
                            <ExternalLink className="size-3.5" aria-hidden />
                        </Link>
                        <Link
                            href="/contact"
                            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#FAF8F2]/25 bg-white/10 px-3.5 py-2 text-xs font-black text-[#FAF8F2] transition hover:bg-white/15"
                        >
                            <span>مشاهده صفحه تماس و درخواست</span>
                            <ExternalLink className="size-3.5" aria-hidden />
                        </Link>
                    </div>
                </div>

                {/* Explicit Preview Storage Notice */}
                <div
                    data-testid="exec-storage-notice"
                    className="mt-5 flex flex-col gap-2 rounded-2xl border border-[#E2BC7D]/35 bg-[#0B2F22]/85 px-4 py-3 text-xs leading-6 text-[#F4EFE4] sm:flex-row sm:items-center sm:justify-between"
                >
                    <div className="flex items-start gap-2.5">
                        <Database className="mt-1 size-4 shrink-0 text-[#E2BC7D]" aria-hidden />
                        <div>
                            <strong className="font-black text-[#F5CE85]">ذخیره‌سازی نسخهٔ پیش‌نمایش (حالت نمایشی — داده‌ی نمونه):</strong>{' '}
                            تمامی تغییرات این فرم فقط در فضای ذخیره‌سازی محلی نسخهٔ پیش‌نمایش نگهداری می‌شوند و دیتابیس نهایی تولید یا درگاه بانکی نیستند.
                        </div>
                    </div>
                    {executive_specs?.updatedAt && (
                        <span className="shrink-0 text-[11px] font-bold text-[#D7E2DA]">
                            آخرین ذخیره: {new Date(executive_specs.updatedAt).toLocaleString('fa-IR')}
                        </span>
                    )}
                </div>
            </section>

            {/* Feedback Alerts */}
            {(localSuccess || flash?.success) && (
                <div
                    data-testid="exec-save-success"
                    role="status"
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/50 bg-emerald-50 px-4 py-3 text-xs font-black text-emerald-950"
                >
                    <div className="flex items-center gap-2">
                        <CheckCircle2 className="size-4 shrink-0 text-emerald-700" aria-hidden />
                        <span>{localSuccess || flash?.success}</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link href="/courses/designing-teen-future" className="text-emerald-800 underline hover:text-emerald-950">
                            بررسی صفحه دوره ←
                        </Link>
                        <Link href="/contact" className="text-emerald-800 underline hover:text-emerald-950">
                            بررسی صفحه تماس ←
                        </Link>
                    </div>
                </div>
            )}

            {(formErrorBanner || flash?.error || Object.keys(fieldErrors).length > 0) && (
                <div
                    data-testid="exec-validation-summary"
                    role="alert"
                    className="flex items-start gap-2.5 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-black text-rose-900"
                >
                    <AlertCircle className="mt-0.5 size-4 shrink-0 text-rose-700" aria-hidden />
                    <div>
                        <p>{formErrorBanner || flash?.error || 'لطفاً خطاهای ثبت‌شده در فرم را برطرف کنید.'}</p>
                    </div>
                </div>
            )}

            <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1fr_21rem]" noValidate>
                <div className="flex flex-col gap-6">
                    {/* Group 1: Tuition & Installments */}
                    <section className="rounded-3xl border border-[#0B2F22]/15 bg-white p-5 shadow-sm sm:p-6">
                        <div className="mb-4 flex items-center justify-between border-b border-[#0B2F22]/10 pb-3">
                            <div>
                                <h2 className="text-base font-black text-[#0B261C]">۱. شهریه و شرایط پرداخت دوره</h2>
                                <p className="mt-0.5 text-xs text-[#445C4F]">
                                    مبلغ نهایی دوره «طراحی آینده نوجوان» (هر دو مسیر designing-teen-future و VIP)
                                </p>
                            </div>
                        </div>

                        <div className="space-y-5">
                            {/* tuitionToman */}
                            <div className="rounded-2xl border border-[#0B2F22]/10 bg-[#FAF8F2]/80 p-4">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <label htmlFor="exec-tuitionToman" className="text-xs font-black text-[#0B261C]">
                                        مبلغ شهریه (تومان)
                                    </label>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <VisibilitySwitch
                                            checked={draft.showTuition}
                                            onChange={(next) => setDraft((p) => ({ ...p, showTuition: next }))}
                                            testId="exec-toggle-showTuition"
                                        />
                                        <ClearFieldButton
                                            testId="exec-clear-tuitionToman"
                                            disabled={!draft.tuitionToman && !draft.showTuition}
                                            onClick={() => {
                                                clearErrorFor('tuitionToman');
                                                setDraft((p) => ({ ...p, tuitionToman: '', showTuition: false }));
                                            }}
                                        />
                                    </div>
                                </div>
                                <input
                                    id="exec-tuitionToman"
                                    data-testid="exec-input-tuitionToman"
                                    type="text"
                                    inputMode="numeric"
                                    dir="ltr"
                                    value={draft.tuitionToman}
                                    onChange={(e) => {
                                        clearErrorFor('tuitionToman');
                                        setDraft((p) => ({ ...p, tuitionToman: e.target.value }));
                                    }}
                                    placeholder="مثلاً: 4500000 (خالی = به‌زودی اعلام می‌شود)"
                                    className={`mt-2.5 ${inputClass('tuitionToman')}`}
                                />
                                {fieldErrors.tuitionToman && (
                                    <p
                                        role="alert"
                                        data-testid="exec-error-tuitionToman"
                                        className="mt-2 flex items-center gap-1.5 text-xs font-black text-rose-700"
                                    >
                                        <AlertCircle className="size-3.5 shrink-0" aria-hidden />
                                        <span>{fieldErrors.tuitionToman}</span>
                                    </p>
                                )}
                            </div>

                            {/* installmentNote */}
                            <div className="rounded-2xl border border-[#0B2F22]/10 bg-[#FAF8F2]/80 p-4">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <label htmlFor="exec-installmentNote" className="text-xs font-black text-[#0B261C]">
                                        توضیح پرداخت یا اقساط (اختیاری)
                                    </label>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <VisibilitySwitch
                                            checked={draft.showInstallmentNote}
                                            onChange={(next) => setDraft((p) => ({ ...p, showInstallmentNote: next }))}
                                            testId="exec-toggle-showInstallmentNote"
                                        />
                                        <ClearFieldButton
                                            testId="exec-clear-installmentNote"
                                            disabled={!draft.installmentNote && !draft.showInstallmentNote}
                                            onClick={() =>
                                                setDraft((p) => ({
                                                    ...p,
                                                    installmentNote: '',
                                                    showInstallmentNote: false,
                                                }))
                                            }
                                        />
                                    </div>
                                </div>
                                <input
                                    id="exec-installmentNote"
                                    data-testid="exec-input-installmentNote"
                                    type="text"
                                    value={draft.installmentNote}
                                    onChange={(e) => setDraft((p) => ({ ...p, installmentNote: e.target.value }))}
                                    placeholder="مثلاً: امکان پرداخت در سه قسط پس از جلسه ارزیابی"
                                    className={`mt-2.5 ${inputClass('installmentNote')}`}
                                />
                            </div>
                        </div>
                    </section>

                    {/* Group 2: Schedule, Duration, Format, Capacity, Location */}
                    <section className="rounded-3xl border border-[#0B2F22]/15 bg-white p-5 shadow-sm sm:p-6">
                        <div className="mb-4 border-b border-[#0B2F22]/10 pb-3">
                            <h2 className="text-base font-black text-[#0B261C]">۲. مدت، تقویم شروع، قالب، ظرفیت و مکان</h2>
                            <p className="mt-0.5 text-xs text-[#445C4F]">
                                این موارد مستقیماً کارت‌های «وضعیت اجرایی دوره» را در صفحات دوره و پرسش‌های متداول تغذیه می‌کنند.
                            </p>
                        </div>

                        <div className="space-y-4">
                            {/* durationLabel */}
                            <div className="rounded-2xl border border-[#0B2F22]/10 bg-[#FAF8F2]/80 p-4">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <label htmlFor="exec-durationLabel" className="text-xs font-black text-[#0B261C]">
                                        مدت زمان دوره
                                    </label>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <VisibilitySwitch
                                            checked={draft.showDuration}
                                            onChange={(next) => setDraft((p) => ({ ...p, showDuration: next }))}
                                            testId="exec-toggle-showDuration"
                                        />
                                        <ClearFieldButton
                                            testId="exec-clear-durationLabel"
                                            disabled={!draft.durationLabel && !draft.showDuration}
                                            onClick={() =>
                                                setDraft((p) => ({ ...p, durationLabel: '', showDuration: false }))
                                            }
                                        />
                                    </div>
                                </div>
                                <input
                                    id="exec-durationLabel"
                                    data-testid="exec-input-durationLabel"
                                    type="text"
                                    value={draft.durationLabel}
                                    onChange={(e) => setDraft((p) => ({ ...p, durationLabel: e.target.value }))}
                                    placeholder="مثلاً: ۹ ماه آموزشی در ۶ فصل"
                                    className={`mt-2.5 ${inputClass()}`}
                                />
                            </div>

                            {/* startScheduleNote */}
                            <div className="rounded-2xl border border-[#0B2F22]/10 bg-[#FAF8F2]/80 p-4">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <label htmlFor="exec-startScheduleNote" className="text-xs font-black text-[#0B261C]">
                                        تاریخ / بازه شروع و زمان‌بندی
                                    </label>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <VisibilitySwitch
                                            checked={draft.showStartSchedule}
                                            onChange={(next) => setDraft((p) => ({ ...p, showStartSchedule: next }))}
                                            testId="exec-toggle-showStartSchedule"
                                        />
                                        <ClearFieldButton
                                            testId="exec-clear-startScheduleNote"
                                            disabled={!draft.startScheduleNote && !draft.showStartSchedule}
                                            onClick={() =>
                                                setDraft((p) => ({
                                                    ...p,
                                                    startScheduleNote: '',
                                                    showStartSchedule: false,
                                                }))
                                            }
                                        />
                                    </div>
                                </div>
                                <input
                                    id="exec-startScheduleNote"
                                    data-testid="exec-input-startScheduleNote"
                                    type="text"
                                    value={draft.startScheduleNote}
                                    onChange={(e) => setDraft((p) => ({ ...p, startScheduleNote: e.target.value }))}
                                    placeholder="مثلاً: پنج‌شنبه‌ها ساعت ۱۶ تا ۱۸"
                                    className={`mt-2.5 ${inputClass()}`}
                                />
                            </div>

                            {/* deliveryFormat */}
                            <div className="rounded-2xl border border-[#0B2F22]/10 bg-[#FAF8F2]/80 p-4">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <label htmlFor="exec-deliveryFormat" className="text-xs font-black text-[#0B261C]">
                                        قالب برگزاری
                                    </label>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <VisibilitySwitch
                                            checked={draft.showDeliveryFormat}
                                            onChange={(next) => setDraft((p) => ({ ...p, showDeliveryFormat: next }))}
                                            testId="exec-toggle-showDeliveryFormat"
                                        />
                                        <ClearFieldButton
                                            testId="exec-clear-deliveryFormat"
                                            disabled={!draft.deliveryFormat && !draft.showDeliveryFormat}
                                            onClick={() => {
                                                clearErrorFor('deliveryFormat');
                                                setDraft((p) => ({
                                                    ...p,
                                                    deliveryFormat: '',
                                                    showDeliveryFormat: false,
                                                }));
                                            }}
                                        />
                                    </div>
                                </div>
                                <select
                                    id="exec-deliveryFormat"
                                    data-testid="exec-input-deliveryFormat"
                                    value={draft.deliveryFormat}
                                    onChange={(e) => {
                                        clearErrorFor('deliveryFormat');
                                        setDraft((p) => ({
                                            ...p,
                                            deliveryFormat: e.target.value as DeliveryFormatOption,
                                        }));
                                    }}
                                    className={`mt-2.5 ${inputClass('deliveryFormat')}`}
                                >
                                    <option value="">تعیین‌نشده ({TBD_LABEL})</option>
                                    <option value="حضوری">حضوری</option>
                                    <option value="آنلاین">آنلاین</option>
                                    <option value="ترکیبی">ترکیبی (حضوری و آنلاین)</option>
                                </select>
                                {fieldErrors.deliveryFormat && (
                                    <p
                                        role="alert"
                                        data-testid="exec-error-deliveryFormat"
                                        className="mt-2 flex items-center gap-1.5 text-xs font-black text-rose-700"
                                    >
                                        <AlertCircle className="size-3.5 shrink-0" aria-hidden />
                                        <span>{fieldErrors.deliveryFormat}</span>
                                    </p>
                                )}
                            </div>

                            {/* capacityCount */}
                            <div className="rounded-2xl border border-[#0B2F22]/10 bg-[#FAF8F2]/80 p-4">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <label htmlFor="exec-capacityCount" className="text-xs font-black text-[#0B261C]">
                                        ظرفیت پذیرش (تعداد نفر)
                                    </label>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <VisibilitySwitch
                                            checked={draft.showCapacity}
                                            onChange={(next) => setDraft((p) => ({ ...p, showCapacity: next }))}
                                            testId="exec-toggle-showCapacity"
                                        />
                                        <ClearFieldButton
                                            testId="exec-clear-capacityCount"
                                            disabled={!draft.capacityCount && !draft.showCapacity}
                                            onClick={() => {
                                                clearErrorFor('capacityCount');
                                                setDraft((p) => ({
                                                    ...p,
                                                    capacityCount: '',
                                                    showCapacity: false,
                                                }));
                                            }}
                                        />
                                    </div>
                                </div>
                                <input
                                    id="exec-capacityCount"
                                    data-testid="exec-input-capacityCount"
                                    type="text"
                                    inputMode="numeric"
                                    dir="ltr"
                                    value={draft.capacityCount}
                                    onChange={(e) => {
                                        clearErrorFor('capacityCount');
                                        setDraft((p) => ({ ...p, capacityCount: e.target.value }));
                                    }}
                                    placeholder="مثلاً: 18 (خالی = به‌زودی اعلام می‌شود)"
                                    className={`mt-2.5 ${inputClass('capacityCount')}`}
                                />
                                {fieldErrors.capacityCount && (
                                    <p
                                        role="alert"
                                        data-testid="exec-error-capacityCount"
                                        className="mt-2 flex items-center gap-1.5 text-xs font-black text-rose-700"
                                    >
                                        <AlertCircle className="size-3.5 shrink-0" aria-hidden />
                                        <span>{fieldErrors.capacityCount}</span>
                                    </p>
                                )}
                            </div>

                            {/* locationOrPlatform */}
                            <div className="rounded-2xl border border-[#0B2F22]/10 bg-[#FAF8F2]/80 p-4">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <label htmlFor="exec-locationOrPlatform" className="text-xs font-black text-[#0B261C]">
                                        مکان برگزاری یا بستر آنلاین
                                    </label>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <VisibilitySwitch
                                            checked={draft.showLocationOrPlatform}
                                            onChange={(next) => setDraft((p) => ({ ...p, showLocationOrPlatform: next }))}
                                            testId="exec-toggle-showLocationOrPlatform"
                                        />
                                        <ClearFieldButton
                                            testId="exec-clear-locationOrPlatform"
                                            disabled={!draft.locationOrPlatform && !draft.showLocationOrPlatform}
                                            onClick={() =>
                                                setDraft((p) => ({
                                                    ...p,
                                                    locationOrPlatform: '',
                                                    showLocationOrPlatform: false,
                                                }))
                                            }
                                        />
                                    </div>
                                </div>
                                <input
                                    id="exec-locationOrPlatform"
                                    data-testid="exec-input-locationOrPlatform"
                                    type="text"
                                    value={draft.locationOrPlatform}
                                    onChange={(e) => setDraft((p) => ({ ...p, locationOrPlatform: e.target.value }))}
                                    placeholder="مثلاً: تهران / یا پلتفرم اسکای‌روم"
                                    className={`mt-2.5 ${inputClass()}`}
                                />
                            </div>
                        </div>
                    </section>

                    {/* Group 3: Assessment Session Pricing */}
                    <section className="rounded-3xl border border-[#0B2F22]/15 bg-white p-5 shadow-sm sm:p-6">
                        <div className="mb-4 flex flex-col gap-3 border-b border-[#0B2F22]/10 pb-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="text-base font-black text-[#0B261C]">۳. هزینهٔ جلسهٔ ارزیابی اولیه</h2>
                                <p className="mt-0.5 text-xs text-[#445C4F]">
                                    نمایش در صفحهٔ درخواست جلسهٔ ارزیابی (`/contact`) بدون ساختن هزینهٔ نمایشی
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                <VisibilitySwitch
                                    checked={draft.showAssessmentPricing}
                                    onChange={(next) => setDraft((p) => ({ ...p, showAssessmentPricing: next }))}
                                    testId="exec-toggle-showAssessmentPricing"
                                />
                                <ClearFieldButton
                                    testId="exec-clear-assessment"
                                    disabled={draft.assessmentMode === 'undecided' && !draft.assessmentFeeToman && !draft.showAssessmentPricing}
                                    onClick={() => {
                                        clearErrorFor('assessmentMode');
                                        clearErrorFor('assessmentFeeToman');
                                        setDraft((p) => ({
                                            ...p,
                                            assessmentMode: 'undecided',
                                            assessmentFeeToman: '',
                                            showAssessmentPricing: false,
                                        }));
                                    }}
                                />
                            </div>
                        </div>

                        <div className="grid gap-2.5 sm:grid-cols-3">
                            {(
                                [
                                    { value: 'undecided', label: 'تعیین‌نشده (به‌زودی اعلام می‌شود)' },
                                    { value: 'free', label: 'رایگان' },
                                    { value: 'paid', label: 'دارای مبلغ مشخص' },
                                ] as const
                            ).map((opt) => {
                                const selected = draft.assessmentMode === opt.value;
                                return (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        data-testid={`exec-assessment-mode-${opt.value}`}
                                        onClick={() => {
                                            clearErrorFor('assessmentMode');
                                            clearErrorFor('assessmentFeeToman');
                                            setDraft((p) => ({
                                                ...p,
                                                assessmentMode: opt.value,
                                                assessmentFeeToman: opt.value === 'paid' ? p.assessmentFeeToman : '',
                                            }));
                                        }}
                                        className={`cursor-pointer rounded-2xl border p-3.5 text-right text-xs font-black transition ${
                                            selected
                                                ? 'border-[#15543A] bg-[#15543A] text-[#FAF8F2] shadow-sm'
                                                : 'border-[#0B2F22]/15 bg-[#FAF8F2] text-[#0B261C] hover:border-[#C89A54]'
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                );
                            })}
                        </div>

                        {draft.assessmentMode === 'paid' && (
                            <div className="mt-4 rounded-2xl border border-[#0B2F22]/10 bg-[#FAF8F2]/80 p-4">
                                <label htmlFor="exec-assessmentFeeToman" className="block text-xs font-black text-[#0B261C]">
                                    مبلغ جلسهٔ ارزیابی (تومان) *
                                </label>
                                <input
                                    id="exec-assessmentFeeToman"
                                    data-testid="exec-input-assessmentFeeToman"
                                    type="text"
                                    inputMode="numeric"
                                    dir="ltr"
                                    value={draft.assessmentFeeToman}
                                    onChange={(e) => {
                                        clearErrorFor('assessmentFeeToman');
                                        setDraft((p) => ({ ...p, assessmentFeeToman: e.target.value }));
                                    }}
                                    placeholder="مثلاً: 500000"
                                    className={`mt-2 ${inputClass('assessmentFeeToman')}`}
                                />
                                {fieldErrors.assessmentFeeToman && (
                                    <p
                                        role="alert"
                                        data-testid="exec-error-assessmentFeeToman"
                                        className="mt-2 flex items-center gap-1.5 text-xs font-black text-rose-700"
                                    >
                                        <AlertCircle className="size-3.5 shrink-0" aria-hidden />
                                        <span>{fieldErrors.assessmentFeeToman}</span>
                                    </p>
                                )}
                            </div>
                        )}
                    </section>

                    {/* Group 4: Official Contact & Social Channels */}
                    <section className="rounded-3xl border border-[#0B2F22]/15 bg-white p-5 shadow-sm sm:p-6">
                        <div className="mb-4 border-b border-[#0B2F22]/10 pb-3">
                            <h2 className="text-base font-black text-[#0B261C]">۴. راه‌های تماس و شبکه‌های اجتماعی رسمی</h2>
                            <p className="mt-0.5 text-xs text-[#445C4F]">
                                فقط کانال‌هایی که هم مقدار معتبر دارند و هم کلید نمایش آن‌ها روشن باشد در صفحهٔ تماس و فوتر نمایش داده می‌شوند.
                            </p>
                        </div>

                        <div className="space-y-4">
                            {/* officialPhone */}
                            <div className="rounded-2xl border border-[#0B2F22]/10 bg-[#FAF8F2]/80 p-4">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <label
                                        htmlFor="exec-officialPhone"
                                        className="inline-flex items-center gap-1.5 text-xs font-black text-[#0B261C]"
                                    >
                                        <Phone className="size-3.5 text-[#15543A]" aria-hidden />
                                        <span>شماره تماس رسمی</span>
                                    </label>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <VisibilitySwitch
                                            checked={draft.showOfficialPhone}
                                            onChange={(next) => setDraft((p) => ({ ...p, showOfficialPhone: next }))}
                                            testId="exec-toggle-showOfficialPhone"
                                        />
                                        <ClearFieldButton
                                            testId="exec-clear-officialPhone"
                                            disabled={!draft.officialPhone && !draft.showOfficialPhone}
                                            onClick={() => {
                                                clearErrorFor('officialPhone');
                                                setDraft((p) => ({
                                                    ...p,
                                                    officialPhone: '',
                                                    showOfficialPhone: false,
                                                }));
                                            }}
                                        />
                                    </div>
                                </div>
                                <input
                                    id="exec-officialPhone"
                                    data-testid="exec-input-officialPhone"
                                    type="text"
                                    dir="ltr"
                                    value={draft.officialPhone}
                                    onChange={(e) => {
                                        clearErrorFor('officialPhone');
                                        setDraft((p) => ({ ...p, officialPhone: e.target.value }));
                                    }}
                                    placeholder="مثلاً: 02188112233 یا 09120000000"
                                    className={`mt-2.5 ${inputClass('officialPhone')}`}
                                />
                                {fieldErrors.officialPhone && (
                                    <p
                                        role="alert"
                                        data-testid="exec-error-officialPhone"
                                        className="mt-2 flex items-center gap-1.5 text-xs font-black text-rose-700"
                                    >
                                        <AlertCircle className="size-3.5 shrink-0" aria-hidden />
                                        <span>{fieldErrors.officialPhone}</span>
                                    </p>
                                )}
                            </div>

                            {/* instagramUrl */}
                            <div className="rounded-2xl border border-[#0B2F22]/10 bg-[#FAF8F2]/80 p-4">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <label
                                        htmlFor="exec-instagramUrl"
                                        className="inline-flex items-center gap-1.5 text-xs font-black text-[#0B261C]"
                                    >
                                        <Camera className="size-3.5 text-[#C9652B]" aria-hidden />
                                        <span>نشانی رسمی اینستاگرام</span>
                                    </label>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <VisibilitySwitch
                                            checked={draft.showInstagramUrl}
                                            onChange={(next) => setDraft((p) => ({ ...p, showInstagramUrl: next }))}
                                            testId="exec-toggle-showInstagramUrl"
                                        />
                                        <ClearFieldButton
                                            testId="exec-clear-instagramUrl"
                                            disabled={!draft.instagramUrl && !draft.showInstagramUrl}
                                            onClick={() => {
                                                clearErrorFor('instagramUrl');
                                                setDraft((p) => ({
                                                    ...p,
                                                    instagramUrl: '',
                                                    showInstagramUrl: false,
                                                }));
                                            }}
                                        />
                                    </div>
                                </div>
                                <input
                                    id="exec-instagramUrl"
                                    data-testid="exec-input-instagramUrl"
                                    type="url"
                                    dir="ltr"
                                    value={draft.instagramUrl}
                                    onChange={(e) => {
                                        clearErrorFor('instagramUrl');
                                        setDraft((p) => ({ ...p, instagramUrl: e.target.value }));
                                    }}
                                    placeholder="https://instagram.com/..."
                                    className={`mt-2.5 ${inputClass('instagramUrl')}`}
                                />
                                {fieldErrors.instagramUrl && (
                                    <p
                                        role="alert"
                                        data-testid="exec-error-instagramUrl"
                                        className="mt-2 flex items-center gap-1.5 text-xs font-black text-rose-700"
                                    >
                                        <AlertCircle className="size-3.5 shrink-0" aria-hidden />
                                        <span>{fieldErrors.instagramUrl}</span>
                                    </p>
                                )}
                            </div>

                            {/* telegramUrl */}
                            <div className="rounded-2xl border border-[#0B2F22]/10 bg-[#FAF8F2]/80 p-4">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <label
                                        htmlFor="exec-telegramUrl"
                                        className="inline-flex items-center gap-1.5 text-xs font-black text-[#0B261C]"
                                    >
                                        <Send className="size-3.5 text-[#15543A]" aria-hidden />
                                        <span>نشانی رسمی تلگرام</span>
                                    </label>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <VisibilitySwitch
                                            checked={draft.showTelegramUrl}
                                            onChange={(next) => setDraft((p) => ({ ...p, showTelegramUrl: next }))}
                                            testId="exec-toggle-showTelegramUrl"
                                        />
                                        <ClearFieldButton
                                            testId="exec-clear-telegramUrl"
                                            disabled={!draft.telegramUrl && !draft.showTelegramUrl}
                                            onClick={() => {
                                                clearErrorFor('telegramUrl');
                                                setDraft((p) => ({
                                                    ...p,
                                                    telegramUrl: '',
                                                    showTelegramUrl: false,
                                                }));
                                            }}
                                        />
                                    </div>
                                </div>
                                <input
                                    id="exec-telegramUrl"
                                    data-testid="exec-input-telegramUrl"
                                    type="url"
                                    dir="ltr"
                                    value={draft.telegramUrl}
                                    onChange={(e) => {
                                        clearErrorFor('telegramUrl');
                                        setDraft((p) => ({ ...p, telegramUrl: e.target.value }));
                                    }}
                                    placeholder="https://t.me/..."
                                    className={`mt-2.5 ${inputClass('telegramUrl')}`}
                                />
                                {fieldErrors.telegramUrl && (
                                    <p
                                        role="alert"
                                        data-testid="exec-error-telegramUrl"
                                        className="mt-2 flex items-center gap-1.5 text-xs font-black text-rose-700"
                                    >
                                        <AlertCircle className="size-3.5 shrink-0" aria-hidden />
                                        <span>{fieldErrors.telegramUrl}</span>
                                    </p>
                                )}
                            </div>

                            {/* whatsappUrl */}
                            <div className="rounded-2xl border border-[#0B2F22]/10 bg-[#FAF8F2]/80 p-4">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <label
                                        htmlFor="exec-whatsappUrl"
                                        className="inline-flex items-center gap-1.5 text-xs font-black text-[#0B261C]"
                                    >
                                        <MessageCircle className="size-3.5 text-[#15543A]" aria-hidden />
                                        <span>نشانی رسمی واتساپ</span>
                                    </label>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <VisibilitySwitch
                                            checked={draft.showWhatsappUrl}
                                            onChange={(next) => setDraft((p) => ({ ...p, showWhatsappUrl: next }))}
                                            testId="exec-toggle-showWhatsappUrl"
                                        />
                                        <ClearFieldButton
                                            testId="exec-clear-whatsappUrl"
                                            disabled={!draft.whatsappUrl && !draft.showWhatsappUrl}
                                            onClick={() => {
                                                clearErrorFor('whatsappUrl');
                                                setDraft((p) => ({
                                                    ...p,
                                                    whatsappUrl: '',
                                                    showWhatsappUrl: false,
                                                }));
                                            }}
                                        />
                                    </div>
                                </div>
                                <input
                                    id="exec-whatsappUrl"
                                    data-testid="exec-input-whatsappUrl"
                                    type="url"
                                    dir="ltr"
                                    value={draft.whatsappUrl}
                                    onChange={(e) => {
                                        clearErrorFor('whatsappUrl');
                                        setDraft((p) => ({ ...p, whatsappUrl: e.target.value }));
                                    }}
                                    placeholder="https://wa.me/..."
                                    className={`mt-2.5 ${inputClass('whatsappUrl')}`}
                                />
                                {fieldErrors.whatsappUrl && (
                                    <p
                                        role="alert"
                                        data-testid="exec-error-whatsappUrl"
                                        className="mt-2 flex items-center gap-1.5 text-xs font-black text-rose-700"
                                    >
                                        <AlertCircle className="size-3.5 shrink-0" aria-hidden />
                                        <span>{fieldErrors.whatsappUrl}</span>
                                    </p>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Action Bar */}
                    <section className="flex flex-col gap-3 rounded-3xl border border-[#C89A54]/60 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <button
                                type="submit"
                                data-testid="exec-save-btn"
                                disabled={saving || resetting}
                                className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl bg-[#15543A] px-6 py-2.5 text-sm font-black text-[#FAF8F2] shadow-sm transition hover:bg-[#0F4730] disabled:opacity-60"
                            >
                                <Save className="size-4 text-[#F5CE85]" aria-hidden />
                                <span>{saving ? 'در حال ذخیره و انتشار...' : 'ذخیره و انتشار در سایت عمومی'}</span>
                            </button>

                            {!confirmResetOpen ? (
                                <button
                                    type="button"
                                    data-testid="exec-reset-all"
                                    disabled={saving || resetting}
                                    onClick={() => setConfirmResetOpen(true)}
                                    className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-black text-rose-800 transition hover:bg-rose-100"
                                >
                                    <RotateCcw className="size-4" aria-hidden />
                                    <span>پاک کردن همه و بازگشت به «به‌زودی اعلام می‌شود»</span>
                                </button>
                            ) : (
                                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs">
                                    <span className="font-black text-rose-900">همه فیلدها خالی و پنهان شوند؟</span>
                                    <button
                                        type="button"
                                        data-testid="exec-confirm-reset-all"
                                        disabled={resetting}
                                        onClick={handleResetAll}
                                        className="cursor-pointer rounded-lg bg-rose-700 px-3 py-1.5 font-black text-white hover:bg-rose-800"
                                    >
                                        {resetting ? 'در حال بازنشانی...' : 'تأیید بازنشانی کامل'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setConfirmResetOpen(false)}
                                        className="cursor-pointer rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 font-bold text-rose-900"
                                    >
                                        انصراف
                                    </button>
                                </div>
                            )}
                        </div>
                    </section>
                </div>

                {/* Live Public Projection Preview Rail */}
                <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start" data-testid="exec-live-preview">
                    <div className="rounded-3xl border border-[#C89A54]/60 bg-[#FAF8F2] p-5 shadow-sm">
                        <div className="flex items-center gap-2 border-b border-[#0B2F22]/10 pb-3">
                            <Sparkles className="size-4 text-[#C9652B]" aria-hidden />
                            <h2 className="text-sm font-black text-[#0B261C]">پیش‌نمایش خروجی عمومی</h2>
                        </div>
                        <p className="mt-2 text-[11px] leading-5 text-[#445C4F]">
                            آنچه بازدیدکننده پس از ذخیره در صفحات دوره، تماس و فوتر می‌بیند:
                        </p>

                        <div className="mt-3 space-y-2.5">
                            {previewProjection.courseCards.map((card) => (
                                <div
                                    key={card.key}
                                    className={`rounded-2xl border p-3 ${
                                        card.isFinalized
                                            ? 'border-emerald-600/35 bg-white'
                                            : 'border-[#0B2F22]/10 bg-white/75'
                                    }`}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-[11px] font-bold text-[#445C4F]">{card.label}</span>
                                        <span
                                            className={`rounded-md px-1.5 py-0.5 text-[10px] font-black ${
                                                card.isFinalized
                                                    ? 'bg-emerald-100 text-emerald-900'
                                                    : 'bg-amber-100 text-amber-900'
                                            }`}
                                        >
                                            {card.isFinalized ? 'منتشرشده' : 'معلق'}
                                        </span>
                                    </div>
                                    <strong className="mt-1 block text-xs font-black text-[#0B261C]">
                                        {card.value}
                                    </strong>
                                </div>
                            ))}

                            <div className="rounded-2xl border border-[#0B2F22]/12 bg-white p-3">
                                <span className="block text-[11px] font-bold text-[#445C4F]">جلسهٔ ارزیابی اولیه</span>
                                <strong className="mt-1 block text-xs font-black text-[#0B261C]">
                                    {previewProjection.assessmentPricing.displayLabel}
                                </strong>
                            </div>

                            <div className="rounded-2xl border border-[#0B2F22]/12 bg-white p-3">
                                <span className="block text-[11px] font-bold text-[#445C4F]">کانال‌های رسمی فعال</span>
                                {previewProjection.contactChannels.hasAnyActiveChannel ? (
                                    <ul className="mt-1.5 space-y-1 text-[11px] font-bold text-[#15543A]">
                                        {previewProjection.contactChannels.phone && (
                                            <li dir="ltr" className="text-right">
                                                تلفن: {previewProjection.contactChannels.phone}
                                            </li>
                                        )}
                                        {previewProjection.contactChannels.instagramUrl && <li>اینستاگرام رسمی فعال</li>}
                                        {previewProjection.contactChannels.telegramUrl && <li>تلگرام رسمی فعال</li>}
                                        {previewProjection.contactChannels.whatsappUrl && <li>واتساپ رسمی فعال</li>}
                                    </ul>
                                ) : (
                                    <p className="mt-1 text-[11px] font-bold text-[#6F5838]">
                                        هیچ کانال تماسی منتشر نشده است (در سایت پنهان است).
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </aside>
            </form>
        </div>
    );
}
