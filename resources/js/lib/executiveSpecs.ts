import { TBD_LABEL } from './mansionPhase2Content.js';

export type DeliveryFormatOption = '' | 'حضوری' | 'آنلاین' | 'ترکیبی';
export type AssessmentModeOption = 'undecided' | 'free' | 'paid';

export const CANONICAL_COURSE_ID = 100;
export const CANONICAL_COURSE_SLUGS = [
    'designing-teen-future',
    'designing-teen-future-vip',
] as const;

export interface ExecutiveSpecsConfig {
    // Tuition & Installments
    tuitionToman: number | null;
    showTuition: boolean;
    installmentNote: string;
    showInstallmentNote: boolean;

    // Program Logistics
    durationLabel: string;
    showDuration: boolean;
    startScheduleNote: string;
    showStartSchedule: boolean;
    deliveryFormat: DeliveryFormatOption;
    showDeliveryFormat: boolean;
    capacityCount: number | null;
    showCapacity: boolean;
    locationOrPlatform: string;
    showLocationOrPlatform: boolean;

    // Assessment Session Pricing
    assessmentMode: AssessmentModeOption;
    assessmentFeeToman: number | null;
    showAssessmentPricing: boolean;

    // Official Contact & Social Channels
    officialPhone: string;
    showOfficialPhone: boolean;
    instagramUrl: string;
    showInstagramUrl: boolean;
    telegramUrl: string;
    showTelegramUrl: boolean;
    whatsappUrl: string;
    showWhatsappUrl: boolean;

    // Audit metadata
    updatedAt: string | null;
}

export type ExecutiveSpecFieldKey =
    | 'tuitionToman'
    | 'installmentNote'
    | 'durationLabel'
    | 'startScheduleNote'
    | 'deliveryFormat'
    | 'capacityCount'
    | 'locationOrPlatform'
    | 'assessmentMode'
    | 'assessmentFeeToman'
    | 'officialPhone'
    | 'instagramUrl'
    | 'telegramUrl'
    | 'whatsappUrl';

export interface PublicCourseSpecCard {
    key: 'duration' | 'schedule' | 'format_and_location' | 'capacity' | 'tuition';
    label: string;
    value: string;
    note: string;
    isFinalized: boolean;
}

export interface PublicExecutiveProjection {
    courseCards: PublicCourseSpecCard[];
    finalizedCourseLabels: string[];
    undecidedCourseLabels: string[];
    hasAnyFinalizedCourseSpec: boolean;
    hasAllCourseSpecsFinalized: boolean;
    courseSpecsIntro: string;
    assessmentPricing: {
        isFinalized: boolean;
        mode: AssessmentModeOption;
        feeToman: number | null;
        displayLabel: string;
        note: string;
    };
    contactChannels: {
        phone: string | null;
        phoneHref: string | null;
        instagramUrl: string | null;
        telegramUrl: string | null;
        whatsappUrl: string | null;
        hasAnyActiveChannel: boolean;
    };
    faqNoticeText: string;
    canonicalCourse: {
        id: number;
        primarySlug: 'designing-teen-future';
        legacyVipSlug: 'designing-teen-future-vip';
        aliases: readonly string[];
    };
    rawFinalized: {
        tuitionToman: number | null;
        installmentNote: string | null;
        durationLabel: string | null;
        startScheduleNote: string | null;
        deliveryFormat: DeliveryFormatOption | null;
        capacityCount: number | null;
        locationOrPlatform: string | null;
    };
    updatedAt: string | null;
}

export function createDefaultExecutiveSpecs(): ExecutiveSpecsConfig {
    return {
        tuitionToman: null,
        showTuition: false,
        installmentNote: '',
        showInstallmentNote: false,
        durationLabel: '',
        showDuration: false,
        startScheduleNote: '',
        showStartSchedule: false,
        deliveryFormat: '',
        showDeliveryFormat: false,
        capacityCount: null,
        showCapacity: false,
        locationOrPlatform: '',
        showLocationOrPlatform: false,
        assessmentMode: 'undecided',
        assessmentFeeToman: null,
        showAssessmentPricing: false,
        officialPhone: '',
        showOfficialPhone: false,
        instagramUrl: '',
        showInstagramUrl: false,
        telegramUrl: '',
        showTelegramUrl: false,
        whatsappUrl: '',
        showWhatsappUrl: false,
        updatedAt: null,
    };
}

export function normalizeDigitsToAscii(raw: unknown): string {
    if (raw === null || raw === undefined) return '';
    return String(raw)
        .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
        .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

export function formatFaInt(num: number): string {
    const safe = Math.trunc(Number(num) || 0);
    const grouped = safe.toLocaleString('en-US');
    return grouped.replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
}

export function sanitizeSafeExternalUrl(raw: unknown): string | null {
    const trimmed = String(raw ?? '').trim();
    if (!trimmed) return null;
    if (/[\s<>'"`]/.test(trimmed)) return null;
    try {
        const parsed = new URL(trimmed);
        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
            return null;
        }
        if (!parsed.hostname || !parsed.hostname.includes('.')) {
            return null;
        }
        return parsed.toString();
    } catch {
        return null;
    }
}

export function normalizeDeliveryFormat(raw: unknown): DeliveryFormatOption | null {
    const val = String(raw ?? '').trim();
    if (!val) return '';
    if (val === 'حضوری' || val === 'in_person') return 'حضوری';
    if (val === 'آنلاین' || val === 'online') return 'آنلاین';
    if (val === 'ترکیبی' || val === 'hybrid') return 'ترکیبی';
    return null;
}

export function normalizeAssessmentMode(raw: unknown): AssessmentModeOption | null {
    const val = String(raw ?? '').trim();
    if (!val || val === 'undecided') return 'undecided';
    if (val === 'free') return 'free';
    if (val === 'paid') return 'paid';
    return null;
}

function parseOptionalNonNegativeInt(
    raw: unknown,
    fieldLabel: string
): { ok: true; value: number | null } | { ok: false; error: string } {
    if (raw === null || raw === undefined) {
        return { ok: true, value: null };
    }
    const ascii = normalizeDigitsToAscii(raw).trim();
    if (ascii === '') {
        return { ok: true, value: null };
    }
    const stripped = ascii.replace(/[,٬\s_]/g, '');
    if (!/^-?\d+$/.test(stripped)) {
        return { ok: false, error: `${fieldLabel} باید یک عدد صحیح معتبر باشد.` };
    }
    const num = Number(stripped);
    if (!Number.isSafeInteger(num)) {
        return { ok: false, error: `${fieldLabel} بیش از حد مجاز یا نامعتبر است.` };
    }
    if (num < 0) {
        return { ok: false, error: `${fieldLabel} نمی‌تواند عدد منفی باشد.` };
    }
    return { ok: true, value: num };
}

function parseBooleanFlag(raw: unknown): boolean {
    if (typeof raw === 'boolean') return raw;
    if (raw === 1 || raw === '1' || raw === 'true') return true;
    return false;
}

function validatePhone(raw: unknown): { ok: true; value: string } | { ok: false; error: string } {
    const ascii = normalizeDigitsToAscii(raw).trim();
    if (!ascii) return { ok: true, value: '' };
    if (!/^\+?[0-9\s\-()]+$/.test(ascii)) {
        return {
            ok: false,
            error: 'شماره تماس رسمی نامعتبر است؛ فقط از ارقام، فاصله، خط تیره یا + استفاده کنید.',
        };
    }
    const digitsOnly = ascii.replace(/\D/g, '');
    if (digitsOnly.length < 8 || digitsOnly.length > 15) {
        return {
            ok: false,
            error: 'شماره تماس رسمی باید بین ۸ تا ۱۵ رقم باشد (مثلاً 021... یا 09...).',
        };
    }
    return { ok: true, value: ascii };
}

function validateExternalUrlField(
    raw: unknown,
    label: string
): { ok: true; value: string } | { ok: false; error: string } {
    const trimmed = String(raw ?? '').trim();
    if (!trimmed) return { ok: true, value: '' };
    const safe = sanitizeSafeExternalUrl(trimmed);
    if (!safe) {
        return {
            ok: false,
            error: `${label} باید یک نشانی اینترنتی معتبر با https:// یا http:// باشد (مثلاً https://example.com/...).`,
        };
    }
    return { ok: true, value: safe };
}

export function sanitizeCourseSlugAlias(rawSlug: unknown): 'designing-teen-future' | 'designing-teen-future-vip' {
    const clean = String(rawSlug ?? '').trim().toLowerCase();
    return clean === 'designing-teen-future-vip'
        ? 'designing-teen-future-vip'
        : 'designing-teen-future';
}

export function validateAndNormalizeExecutiveSpecs(
    input: Partial<Record<keyof ExecutiveSpecsConfig, unknown>>
):
    | { ok: true; specs: ExecutiveSpecsConfig }
    | { ok: false; errors: Record<string, string>; message: string } {
    const errors: Record<string, string> = {};

    const tuitionRes = parseOptionalNonNegativeInt(input.tuitionToman, 'مبلغ شهریه');
    if ('error' in tuitionRes) {
        errors.tuitionToman = tuitionRes.error;
    }

    const capacityRes = parseOptionalNonNegativeInt(input.capacityCount, 'ظرفیت پذیرش');
    if ('error' in capacityRes) {
        errors.capacityCount = capacityRes.error;
    } else if (capacityRes.value !== null && capacityRes.value > 10000) {
        errors.capacityCount = 'ظرفیت پذیرش نباید بیشتر از ۱۰٬۰۰۰ نفر باشد.';
    }

    const deliveryFormat = normalizeDeliveryFormat(input.deliveryFormat);
    if (deliveryFormat === null) {
        errors.deliveryFormat = 'قالب برگزاری انتخاب‌شده معتبر نیست.';
    }

    const assessmentMode = normalizeAssessmentMode(input.assessmentMode);
    if (assessmentMode === null) {
        errors.assessmentMode = 'وضعیت هزینهٔ جلسهٔ ارزیابی معتبر نیست.';
    }

    const assessmentFeeRes = parseOptionalNonNegativeInt(
        input.assessmentFeeToman,
        'مبلغ جلسهٔ ارزیابی'
    );
    if ('error' in assessmentFeeRes) {
        errors.assessmentFeeToman = assessmentFeeRes.error;
    } else if (
        assessmentMode === 'paid' &&
        (assessmentFeeRes.value === null || assessmentFeeRes.value <= 0)
    ) {
        errors.assessmentFeeToman =
            'در حالت غیرایگان، مبلغ جلسهٔ ارزیابی باید عددی بزرگ‌تر از صفر تومان باشد.';
    }

    const phoneRes = validatePhone(input.officialPhone);
    if ('error' in phoneRes) {
        errors.officialPhone = phoneRes.error;
    }

    const instagramRes = validateExternalUrlField(input.instagramUrl, 'لینک اینستاگرام');
    if ('error' in instagramRes) {
        errors.instagramUrl = instagramRes.error;
    }

    const telegramRes = validateExternalUrlField(input.telegramUrl, 'لینک تلگرام');
    if ('error' in telegramRes) {
        errors.telegramUrl = telegramRes.error;
    }

    const whatsappRes = validateExternalUrlField(input.whatsappUrl, 'لینک واتساپ');
    if ('error' in whatsappRes) {
        errors.whatsappUrl = whatsappRes.error;
    }

    if (Object.keys(errors).length > 0) {
        const firstError =
            Object.values(errors)[0] || 'برخی از فیلدهای مشخصات اجرایی و تماس نامعتبر هستند.';
        return {
            ok: false,
            errors,
            message: firstError,
        };
    }

    const cleanSpecs: ExecutiveSpecsConfig = {
        tuitionToman: 'value' in tuitionRes ? tuitionRes.value : null,
        showTuition: parseBooleanFlag(input.showTuition),
        installmentNote: String(input.installmentNote ?? '').trim(),
        showInstallmentNote: parseBooleanFlag(input.showInstallmentNote),
        durationLabel: String(input.durationLabel ?? '').trim(),
        showDuration: parseBooleanFlag(input.showDuration),
        startScheduleNote: String(input.startScheduleNote ?? '').trim(),
        showStartSchedule: parseBooleanFlag(input.showStartSchedule),
        deliveryFormat: deliveryFormat ?? '',
        showDeliveryFormat: parseBooleanFlag(input.showDeliveryFormat),
        capacityCount: 'value' in capacityRes ? capacityRes.value : null,
        showCapacity: parseBooleanFlag(input.showCapacity),
        locationOrPlatform: String(input.locationOrPlatform ?? '').trim(),
        showLocationOrPlatform: parseBooleanFlag(input.showLocationOrPlatform),
        assessmentMode: assessmentMode ?? 'undecided',
        assessmentFeeToman:
            assessmentMode === 'paid' && 'value' in assessmentFeeRes
                ? assessmentFeeRes.value
                : assessmentMode === 'free'
                  ? 0
                  : null,
        showAssessmentPricing: parseBooleanFlag(input.showAssessmentPricing),
        officialPhone: 'value' in phoneRes ? phoneRes.value : '',
        showOfficialPhone: parseBooleanFlag(input.showOfficialPhone),
        instagramUrl: 'value' in instagramRes ? instagramRes.value : '',
        showInstagramUrl: parseBooleanFlag(input.showInstagramUrl),
        telegramUrl: 'value' in telegramRes ? telegramRes.value : '',
        showTelegramUrl: parseBooleanFlag(input.showTelegramUrl),
        whatsappUrl: 'value' in whatsappRes ? whatsappRes.value : '',
        showWhatsappUrl: parseBooleanFlag(input.showWhatsappUrl),
        updatedAt: new Date().toISOString(),
    };

    return {
        ok: true,
        specs: cleanSpecs,
    };
}

export function hydrateExecutiveSpecs(raw: unknown): ExecutiveSpecsConfig {
    const defaults = createDefaultExecutiveSpecs();
    if (!raw || typeof raw !== 'object') return defaults;
    const obj = raw as Record<string, unknown>;
    const normalized = validateAndNormalizeExecutiveSpecs(obj);
    if ('errors' in normalized) {
        return defaults;
    }
    return {
        ...normalized.specs,
        updatedAt: typeof obj.updatedAt === 'string' && obj.updatedAt ? obj.updatedAt : null,
    };
}

export function buildPublicExecutiveProjection(
    inputSpecs?: Partial<ExecutiveSpecsConfig> | null
): PublicExecutiveProjection {
    const specs = inputSpecs ? { ...createDefaultExecutiveSpecs(), ...inputSpecs } : createDefaultExecutiveSpecs();

    const durationText = specs.showDuration && specs.durationLabel.trim() ? specs.durationLabel.trim() : null;
    const scheduleText =
        specs.showStartSchedule && specs.startScheduleNote.trim() ? specs.startScheduleNote.trim() : null;
    const formatText = specs.showDeliveryFormat && specs.deliveryFormat ? specs.deliveryFormat : null;
    const locationText =
        specs.showLocationOrPlatform && specs.locationOrPlatform.trim()
            ? specs.locationOrPlatform.trim()
            : null;
    const capacityVal =
        specs.showCapacity && typeof specs.capacityCount === 'number' && specs.capacityCount >= 0
            ? specs.capacityCount
            : null;
    const tuitionVal =
        specs.showTuition && typeof specs.tuitionToman === 'number' && specs.tuitionToman >= 0
            ? specs.tuitionToman
            : null;
    const installmentText =
        specs.showInstallmentNote && specs.installmentNote.trim() ? specs.installmentNote.trim() : null;

    let formatLocationValue = TBD_LABEL;
    let formatLocationNote = 'شیوه و مکان دقیق برگزاری جلسات پس از تأیید نهایی اعلام می‌شود.';
    if (formatText && locationText) {
        formatLocationValue = `${formatText} · ${locationText}`;
        formatLocationNote = 'قالب و محل برگزاری مصوب مرکز رشد.';
    } else if (formatText) {
        formatLocationValue = formatText;
        formatLocationNote = 'قالب برگزاری تأیید شده است؛ نشانی یا بستر دقیق به‌زودی اعلام می‌شود.';
    } else if (locationText) {
        formatLocationValue = locationText;
        formatLocationNote = 'محل یا بستر برگزاری مشخص شده است؛ قالب نهایی به‌زودی اعلام می‌شود.';
    }

    let tuitionValue = TBD_LABEL;
    let tuitionNote = 'جزئیات شهریه و شرایط پس از تأیید نهایی صاحب مجموعه اعلام خواهد شد.';
    if (tuitionVal !== null) {
        tuitionValue = tuitionVal === 0 ? 'رایگان (۰ تومان)' : `${formatFaInt(tuitionVal)} تومان`;
        tuitionNote = installmentText
            ? `شرایط پرداخت / اقساط: ${installmentText}`
            : 'شهریهٔ مصوب و تأییدشده توسط مدیریت مرکز.';
    } else if (installmentText) {
        tuitionNote = `شرایط پرداخت: ${installmentText} (مبلغ نهایی شهریه: ${TBD_LABEL}).`;
    }

    const courseCards: PublicCourseSpecCard[] = [
        {
            key: 'duration',
            label: 'مدت زمان دوره',
            value: durationText || TBD_LABEL,
            note: durationText
                ? 'مدت زمان تأییدشده توسط مدیریت مرکز.'
                : 'ساختار زمانی نهایی پس از جمع‌بندی نهایی مرکز اعلام خواهد شد.',
            isFinalized: Boolean(durationText),
        },
        {
            key: 'schedule',
            label: 'تقویم و تاریخ شروع',
            value: scheduleText || TBD_LABEL,
            note: scheduleText
                ? 'برنامهٔ زمانی اعلام‌شده توسط مرکز.'
                : 'تاریخ شروع فصل جدید هنوز نهایی نشده است.',
            isFinalized: Boolean(scheduleText),
        },
        {
            key: 'format_and_location',
            label: 'قالب و محل برگزاری',
            value: formatLocationValue,
            note: formatLocationNote,
            isFinalized: Boolean(formatText || locationText),
        },
        {
            key: 'capacity',
            label: 'ظرفیت پذیرش',
            value: capacityVal !== null ? `${formatFaInt(capacityVal)} نفر` : TBD_LABEL,
            note:
                capacityVal !== null
                    ? 'سقف پذیرش مصوب برای این دوره.'
                    : 'سقف پذیرش هر گروه پس از نهایی‌شدن اجرا اعلام می‌گردد.',
            isFinalized: capacityVal !== null,
        },
        {
            key: 'tuition',
            label: 'شهریه و شرایط پرداخت',
            value: tuitionValue,
            note: tuitionNote,
            isFinalized: tuitionVal !== null || installmentText !== null,
        },
    ];

    const finalizedCourseLabels = courseCards.filter((c) => c.isFinalized).map((c) => c.label);
    const undecidedCourseLabels = courseCards.filter((c) => !c.isFinalized).map((c) => c.label);
    const hasAnyFinalizedCourseSpec = finalizedCourseLabels.length > 0;
    const hasAllCourseSpecsFinalized = undecidedCourseLabels.length === 0;

    let courseSpecsIntro: string;
    if (!hasAnyFinalizedCourseSpec) {
        courseSpecsIntro =
            'چون جزئیات اجرایی زیر هنوز به تأیید نهایی نرسیده‌اند، هیچ عدد، تاریخ یا قالب قطعی اعلام نمی‌شود و پس از نهایی‌شدن به‌صورت رسمی در همین بخش منتشر خواهد شد.';
    } else if (hasAllCourseSpecsFinalized) {
        courseSpecsIntro =
            'مشخصات اجرایی زیر مستقیماً توسط مدیریت مرکز تأیید و منتشر شده‌اند و مرجع رسمی شرایط دوره هستند.';
    } else {
        courseSpecsIntro = `بخشی از مشخصات اجرایی (${finalizedCourseLabels.join('، ')}) تأیید و منتشر شده است؛ موارد باقی‌مانده همچنان در وضعیت «${TBD_LABEL}» قرار دارند.`;
    }

    let assessmentPricing: PublicExecutiveProjection['assessmentPricing'] = {
        isFinalized: false,
        mode: 'undecided',
        feeToman: null,
        displayLabel: TBD_LABEL,
        note: 'هزینه یا رایگان‌بودن جلسهٔ ارزیابی هنوز نهایی نشده و به‌زودی اعلام می‌شود.',
    };
    if (specs.showAssessmentPricing) {
        if (specs.assessmentMode === 'free') {
            assessmentPricing = {
                isFinalized: true,
                mode: 'free',
                feeToman: 0,
                displayLabel: 'رایگان',
                note: 'هزینهٔ جلسهٔ ارزیابی و طراحی مسیر از سوی مرکز رایگان اعلام شده است.',
            };
        } else if (
            specs.assessmentMode === 'paid' &&
            typeof specs.assessmentFeeToman === 'number' &&
            specs.assessmentFeeToman > 0
        ) {
            assessmentPricing = {
                isFinalized: true,
                mode: 'paid',
                feeToman: specs.assessmentFeeToman,
                displayLabel: `${formatFaInt(specs.assessmentFeeToman)} تومان`,
                note: `هزینهٔ مصوب جلسهٔ ارزیابی: ${formatFaInt(specs.assessmentFeeToman)} تومان (در این پیش‌نمایش پرداخت آنلاین انجام نمی‌شود).`,
            };
        }
    }

    const phone =
        specs.showOfficialPhone && specs.officialPhone.trim() ? specs.officialPhone.trim() : null;
    const phoneDigitsForHref = phone ? phone.replace(/[^\d+]/g, '') : '';
    const phoneHref = phoneDigitsForHref ? `tel:${phoneDigitsForHref}` : null;
    const instagramUrl = specs.showInstagramUrl ? sanitizeSafeExternalUrl(specs.instagramUrl) : null;
    const telegramUrl = specs.showTelegramUrl ? sanitizeSafeExternalUrl(specs.telegramUrl) : null;
    const whatsappUrl = specs.showWhatsappUrl ? sanitizeSafeExternalUrl(specs.whatsappUrl) : null;

    let faqNoticeText: string;
    if (!hasAnyFinalizedCourseSpec) {
        faqNoticeText =
            'جزئیات اجرایی (مدت، تقویم، قالب برگزاری، ظرفیت، شهریه، وضعیت گواهینامه و شرایط انصراف) هنوز نهایی نشده‌اند؛ وضعیت به‌روز آن‌ها در بخش وضعیت اجرایی صفحهٔ دوره درج شده است.';
    } else if (hasAllCourseSpecsFinalized) {
        faqNoticeText =
            'مشخصات اجرایی دوره (مدت، تقویم شروع، قالب و محل، ظرفیت و شهریه) در بخش وضعیت اجرایی صفحهٔ دوره به‌روزرسانی و منتشر شده‌اند؛ وضعیت گواهینامه و شرایط انصراف در صورت افزوده‌شدن در همان بخش اطلاع‌رسانی می‌شود.';
    } else {
        faqNoticeText = `موارد تأییدشده شامل ${finalizedCourseLabels.join(' و ')} در بخش وضعیت اجرایی صفحهٔ دوره درج شده‌اند و سایر موارد (${undecidedCourseLabels.join('، ')}) همچنان «${TBD_LABEL}» هستند.`;
    }

    return {
        courseCards,
        finalizedCourseLabels,
        undecidedCourseLabels,
        hasAnyFinalizedCourseSpec,
        hasAllCourseSpecsFinalized,
        courseSpecsIntro,
        assessmentPricing,
        contactChannels: {
            phone,
            phoneHref,
            instagramUrl,
            telegramUrl,
            whatsappUrl,
            hasAnyActiveChannel: Boolean(phone || instagramUrl || telegramUrl || whatsappUrl),
        },
        faqNoticeText,
        canonicalCourse: {
            id: CANONICAL_COURSE_ID,
            primarySlug: 'designing-teen-future',
            legacyVipSlug: 'designing-teen-future-vip',
            aliases: CANONICAL_COURSE_SLUGS,
        },
        rawFinalized: {
            tuitionToman: tuitionVal,
            installmentNote: installmentText,
            durationLabel: durationText,
            startScheduleNote: scheduleText,
            deliveryFormat: formatText,
            capacityCount: capacityVal,
            locationOrPlatform: locationText,
        },
        updatedAt: specs.updatedAt || null,
    };
}
