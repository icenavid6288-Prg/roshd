import { normalizeDigits } from './format';

export const TEEN_AGE_RANGES = ['۱۳–۱۴', '۱۵–۱۷', '۱۸–۲۰'] as const;
export type TeenAgeRange = (typeof TEEN_AGE_RANGES)[number];

export const MAIN_CONCERN_OPTIONS = [
    'استعداد',
    'اعتمادبه‌نفس',
    'مهارت و ارتباط',
    'مسیر تحصیلی/شغلی',
    'تولید محتوا',
    'کارآفرینی',
] as const;
export type MainConcernOption = (typeof MAIN_CONCERN_OPTIONS)[number];

export type CrmLeadStatus =
    | 'new'
    | 'contact_needed'
    | 'consultation_booked'
    | 'registered'
    | 'archived';

export interface CrmLeadStatusMeta {
    value: CrmLeadStatus;
    label: string;
    toneClass: string;
}

export const LEAD_STATUS_OPTIONS: CrmLeadStatusMeta[] = [
    {
        value: 'new',
        label: 'جدید',
        toneClass: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 ring-sky-500/25',
    },
    {
        value: 'contact_needed',
        label: 'تماس لازم',
        toneClass: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 ring-amber-500/25',
    },
    {
        value: 'consultation_booked',
        label: 'مشاوره رزرو شد',
        toneClass: 'bg-violet-500/10 text-violet-700 dark:text-violet-300 ring-violet-500/25',
    },
    {
        value: 'registered',
        label: 'ثبت‌نام شد',
        toneClass: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 ring-emerald-500/25',
    },
    {
        value: 'archived',
        label: 'بایگانی',
        toneClass: 'bg-slate-500/10 text-slate-600 dark:text-slate-300 ring-slate-500/25',
    },
];

export const LEAD_STATUS_MAP: Record<CrmLeadStatus, CrmLeadStatusMeta> = LEAD_STATUS_OPTIONS.reduce(
    (acc, item) => {
        acc[item.value] = item;
        return acc;
    },
    {} as Record<CrmLeadStatus, CrmLeadStatusMeta>
);

export function normalizeLeadStatus(rawStatus: string | null | undefined): CrmLeadStatus {
    const val = String(rawStatus || '').trim();
    if (val === 'new') return 'new';
    if (val === 'contact_needed' || val === 'contacted' || val === 'interested') {
        return 'contact_needed';
    }
    if (val === 'consultation_booked' || val === 'consultation') {
        return 'consultation_booked';
    }
    if (val === 'registered' || val === 'customer') {
        return 'registered';
    }
    if (val === 'archived') {
        return 'archived';
    }
    return 'new';
}

export function maskIranPhone(rawPhone: string | null | undefined): string {
    const digits = normalizeDigits(String(rawPhone || '')).replace(/\D/g, '');
    if (!digits) return '—';
    if (digits.length >= 10) {
        return `${digits.slice(0, 4)}***${digits.slice(-4)}`;
    }
    if (digits.length >= 5) {
        return `${digits.slice(0, 2)}***${digits.slice(-2)}`;
    }
    return '***';
}

export interface LeadAttribution {
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
    source?: string;
    ref?: string;
}

const ATTRIBUTION_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'source', 'ref'] as const;

export function sanitizeAttributionValue(raw: unknown): string {
    return String(raw ?? '')
        .replace(/[\u0000-\u001F\u007F<>]/g, '')
        .trim()
        .slice(0, 80);
}

/**
 * Pure parser for lead-source / campaign attribution (e.g. utm_source=instagram, ref=ig_bio).
 * Prepared for future CRM attribution; NEVER persisted or logged with personal data in dry-run mode.
 */
export function extractLeadAttribution(
    input: string | URLSearchParams | Record<string, unknown> | null | undefined
): LeadAttribution {
    const out: LeadAttribution = {};
    if (!input) return out;

    if (typeof input === 'string' || input instanceof URLSearchParams) {
        const params =
            typeof input === 'string'
                ? new URLSearchParams(input.startsWith('?') ? input.slice(1) : input)
                : input;
        for (const key of ATTRIBUTION_KEYS) {
            const val = sanitizeAttributionValue(params.get(key));
            if (val) {
                out[key] = val;
            }
        }
        return out;
    }

    if (typeof input === 'object') {
        const record = input as Record<string, unknown>;
        const nested =
            record.attribution && typeof record.attribution === 'object'
                ? (record.attribution as Record<string, unknown>)
                : null;
        for (const key of ATTRIBUTION_KEYS) {
            const val = sanitizeAttributionValue(record[key] ?? nested?.[key]);
            if (val) {
                out[key] = val;
            }
        }
    }

    return out;
}

export const CONTACT_DRY_RUN_BEFORE_NOTICE =
    'این فرم در حالت نمایشی و با متن «پیش‌نویس اولیه» حریم خصوصی فعال است؛ اطلاعات شما در هیچ پایگاه‌داده یا فایلی ذخیره نمی‌شود و هنوز درخواستی ثبت نمی‌گردد.';

export const CONTACT_DRY_RUN_AFTER_MESSAGE =
    'ارسال آزمایشی شما دریافت و اعتبارسنجی شد، اما به دلیل فعال بودن حالت نمایشی و «پیش‌نویس اولیه»، هیچ اطلاعاتی ذخیره نشده و درخواستی ثبت نگردیده است.';

export interface LandingLeadInput {
    parentName: string;
    phone: string;
    teenAgeRange: string;
    mainConcern?: string;
    consent?: boolean | string;
    attribution?: LeadAttribution;
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
    source?: string;
    ref?: string;
}

export interface NormalizedLandingLeadInput {
    parentName: string;
    phone: string;
    teenAgeRange: TeenAgeRange;
    mainConcern: MainConcernOption | '';
    consent: boolean;
    attribution: LeadAttribution;
}

export interface LandingLeadValidationResult {
    valid: boolean;
    errors: Partial<Record<'parentName' | 'phone' | 'teenAgeRange' | 'mainConcern' | 'consent', string>>;
    normalized: NormalizedLandingLeadInput;
}

export function validateLandingLeadInput(
    input: LandingLeadInput,
    options: { requireConsent?: boolean } = {}
): LandingLeadValidationResult {
    const parentName = String(input.parentName || '').trim();
    const cleanPhone = normalizeDigits(String(input.phone || '')).replace(/[\s-]/g, '');
    const rawAge = String(input.teenAgeRange || '').trim();
    const rawConcern = String(input.mainConcern || '').trim();
    const consent =
        input.consent === true ||
        input.consent === 'true' ||
        input.consent === '1' ||
        input.consent === 'on';
    const attribution = extractLeadAttribution(input as unknown as Record<string, unknown>);

    const errors: LandingLeadValidationResult['errors'] = {};

    if (parentName.length < 2) {
        errors.parentName = 'لطفاً نام والد یا سرپرست را وارد کنید (حداقل ۲ حرف).';
    }

    if (!/^09\d{9}$/.test(cleanPhone)) {
        errors.phone = 'لطفاً شماره موبایل معتبر ۱۱ رقمی (با شروع ۰۹) وارد کنید.';
    }

    const isAgeValid = (TEEN_AGE_RANGES as readonly string[]).includes(rawAge);
    if (!isAgeValid) {
        errors.teenAgeRange = 'لطفاً بازه سنی نوجوان را انتخاب کنید.';
    }

    const isConcernValid =
        rawConcern === '' || (MAIN_CONCERN_OPTIONS as readonly string[]).includes(rawConcern);
    if (!isConcernValid) {
        errors.mainConcern = 'دغدغه انتخاب‌شده معتبر نیست.';
    }

    if (options.requireConsent && !consent) {
        errors.consent =
            'تایید رضایت‌نامه و آگاهی از وضعیت پیش‌نویس حریم خصوصی پیش از ارسال الزامی است.';
    }

    return {
        valid: Object.keys(errors).length === 0,
        errors,
        normalized: {
            parentName,
            phone: cleanPhone,
            teenAgeRange: (isAgeValid ? rawAge : '۱۵–۱۷') as TeenAgeRange,
            mainConcern: (isConcernValid ? rawConcern : '') as MainConcernOption | '',
            consent,
            attribution,
        },
    };
}

export function mapAgeRangeToDiscoveryGroup(ageRange: string): '13_14' | '15_17' | '18_20' {
    if (ageRange === '۱۳–۱۴') return '13_14';
    if (ageRange === '۱۸–۲۰') return '18_20';
    return '15_17';
}

export function mapConcernToSmartGoalId(
    concern: string
): 'talent' | 'planning' | 'communication' | 'entrepreneurship' {
    if (concern === 'اعتمادبه‌نفس' || concern === 'مهارت و ارتباط') return 'communication';
    if (concern === 'کارآفرینی' || concern === 'تولید محتوا') return 'entrepreneurship';
    return 'talent';
}

export const INITIAL_CONSULTATION_SLOTS = [
    'شنبه · ساعت ۱۶:۰۰ تا ۱۸:۰۰',
    'دوشنبه · ساعت ۱۷:۰۰ تا ۱۹:۰۰',
    'چهارشنبه · ساعت ۱۶:۰۰ تا ۱۸:۰۰',
    'پنج‌شنبه · ساعت ۱۰:۰۰ تا ۱۳:۰۰',
] as const;

export const ASSESSMENT_TOPICS_BY_ROLE = {
    parent: [
        'انتخاب مسیر و اولویت‌بندی مهارت‌ها برای نوجوان',
        'انگیزه، نظم شخصی و دوری از فشار و مقایسه در خانه',
        'آشنایی با ۱۲ مرحله دورهٔ «طراحی آینده نوجوان» و نقش والد',
        'سؤال دربارهٔ شرایط حضور و جلسهٔ ارزیابی اولیه',
    ],
    teen: [
        'پیداکردن نقطهٔ شروع خودم و کشف علایق واقعی',
        'ساختن اعتمادبه‌نفس، بیان نظر و پروژهٔ عملی واقعی',
        'یادگیری مهارت‌های دیجیتال، هوش مصنوعی و آیندهٔ شغلی',
        'سؤال دربارهٔ اینکه کدام درهای مسیر ۱۲گانه به درد من می‌خورد',
    ],
} as const;

export interface AssessmentLeadInput {
    name: string;
    phone: string;
    requesterRole: 'parent' | 'teen' | string;
    teenAgeRange?: string;
    topic: string;
    message?: string;
    consent: boolean | string;
    attribution?: LeadAttribution;
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
    source?: string;
    ref?: string;
}

export interface NormalizedAssessmentLeadInput {
    name: string;
    phone: string;
    requesterRole: 'parent' | 'teen';
    teenAgeRange: TeenAgeRange | '';
    topic: string;
    message: string;
    consent: boolean;
    attribution: LeadAttribution;
}

export interface AssessmentLeadValidationResult {
    valid: boolean;
    errors: Partial<
        Record<'name' | 'phone' | 'requesterRole' | 'teenAgeRange' | 'topic' | 'message' | 'consent', string>
    >;
    normalized: NormalizedAssessmentLeadInput;
}

export function validateAssessmentLeadInput(
    input: AssessmentLeadInput
): AssessmentLeadValidationResult {
    const name = String(input.name || '').trim();
    const cleanPhone = normalizeDigits(String(input.phone || '')).replace(/[\s-]/g, '');
    const rawRole = String(input.requesterRole || '').trim();
    const requesterRole: 'parent' | 'teen' = rawRole === 'teen' ? 'teen' : 'parent';
    const rawAge = String(input.teenAgeRange || '').trim();
    const topic = String(input.topic || '').trim();
    const message = String(input.message || '').trim();
    const consent =
        input.consent === true ||
        input.consent === 'true' ||
        input.consent === '1' ||
        input.consent === 'on';
    const attribution = extractLeadAttribution(input as unknown as Record<string, unknown>);

    const errors: AssessmentLeadValidationResult['errors'] = {};

    if (name.length < 2) {
        errors.name = 'لطفاً نام خود را با حداقل ۲ حرف وارد کنید.';
    }

    if (!/^09\d{9}$/.test(cleanPhone)) {
        errors.phone = 'لطفاً شماره موبایل معتبر ۱۱ رقمی (با شروع ۰۹) وارد کنید.';
    }

    if (rawRole !== 'parent' && rawRole !== 'teen') {
        errors.requesterRole = 'لطفاً نقش درخواست‌کننده (والد یا نوجوان) را مشخص کنید.';
    }

    const isAgeValid = rawAge === '' || (TEEN_AGE_RANGES as readonly string[]).includes(rawAge);
    if (!isAgeValid) {
        errors.teenAgeRange = 'بازه سنی انتخاب‌شده معتبر نیست.';
    }

    if (topic.length < 3) {
        errors.topic = 'لطفاً محور مورد نظر برای جلسهٔ ارزیابی را انتخاب کنید.';
    }

    if (message.length > 1000) {
        errors.message = 'متن پیام نباید بیشتر از ۱۰۰۰ کاراکتر باشد.';
    }

    if (!consent) {
        errors.consent =
            'تایید رضایت‌نامه و آگاهی از وضعیت پیش‌نویس حریم خصوصی پیش از ارسال الزامی است.';
    }

    return {
        valid: Object.keys(errors).length === 0,
        errors,
        normalized: {
            name,
            phone: cleanPhone,
            requesterRole,
            teenAgeRange: (isAgeValid ? rawAge : '') as TeenAgeRange | '',
            topic: topic || ASSESSMENT_TOPICS_BY_ROLE[requesterRole][0],
            message,
            consent,
            attribution,
        },
    };
}


