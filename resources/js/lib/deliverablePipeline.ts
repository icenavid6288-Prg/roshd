export type DeliverableStatusKey = 'submitted' | 'in_review' | 'graded';

export interface DeliverableStatusMeta {
    key: DeliverableStatusKey;
    label: string;
    tone: 'amber' | 'copper' | 'emerald';
    hint: string;
}

export const DELIVERABLE_STATUS_META: Record<DeliverableStatusKey, DeliverableStatusMeta> = {
    submitted: {
        key: 'submitted',
        label: 'ارسال‌شده',
        tone: 'amber',
        hint: 'خروجی ثبت شده و در صف مشاهده کوچ است.',
    },
    in_review: {
        key: 'in_review',
        label: 'در حال بررسی',
        tone: 'copper',
        hint: 'کوچ یا مدرس در حال مرور فایل و نوشتن بازخورد است.',
    },
    graded: {
        key: 'graded',
        label: 'بازخورد داده‌شده',
        tone: 'emerald',
        hint: 'بازخورد و قدم بعدی ثبت شده و قابل مشاهده برای نوجوان و والد است.',
    },
};

export const DEMO_DELIVERABLE_STORAGE_NOTICE =
    'حالت نمایشی — داده‌ی نمونه: فایل و اطلاعات این خروجی فقط به‌صورت موقت در فضای پیش‌نمایش ذخیره می‌شوند و فضای ابری یا پروندهٔ رسمی دوره نیستند.';

export const MAX_DELIVERABLE_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_DELIVERABLE_EXTENSIONS = [
    '.pdf',
    '.png',
    '.jpg',
    '.jpeg',
    '.webp',
] as const;

export const ALLOWED_DELIVERABLE_MIME_TYPES = new Set<string>([
    'application/pdf',
    'image/png',
    'image/jpeg',
    'image/jpg',
    'image/webp',
]);

export const DELIVERABLE_ALLOWED_TYPE_ERROR =
    'فرمت فایل مجاز نیست. فقط فایل‌های تصویری (PNG، JPG، WEBP) و PDF با حداکثر حجم ۵ مگابایت پذیرفته می‌شوند.';

/**
 * Verifies file header magic bytes on the server so renamed archives or executables
 * cannot bypass extension/MIME checks.
 */
export function hasValidDeliverableMagicBytes(ext: string, bytes: Uint8Array): boolean {
    const cleanExt = String(ext || '').trim().toLowerCase();
    if (!bytes || bytes.length < 4) return false;

    if (cleanExt === '.pdf') {
        // %PDF-
        return (
            bytes.length >= 5 &&
            bytes[0] === 0x25 &&
            bytes[1] === 0x50 &&
            bytes[2] === 0x44 &&
            bytes[3] === 0x46 &&
            bytes[4] === 0x2d
        );
    }

    if (cleanExt === '.png') {
        // 89 50 4E 47 0D 0A 1A 0A
        return (
            bytes.length >= 8 &&
            bytes[0] === 0x89 &&
            bytes[1] === 0x50 &&
            bytes[2] === 0x4e &&
            bytes[3] === 0x47 &&
            bytes[4] === 0x0d &&
            bytes[5] === 0x0a &&
            bytes[6] === 0x1a &&
            bytes[7] === 0x0a
        );
    }

    if (cleanExt === '.jpg' || cleanExt === '.jpeg') {
        // FF D8 FF
        return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    }

    if (cleanExt === '.webp') {
        // RIFF....WEBP
        return (
            bytes.length >= 12 &&
            bytes[0] === 0x52 &&
            bytes[1] === 0x49 &&
            bytes[2] === 0x46 &&
            bytes[3] === 0x46 &&
            bytes[8] === 0x57 &&
            bytes[9] === 0x45 &&
            bytes[10] === 0x42 &&
            bytes[11] === 0x50
        );
    }

    return false;
}

export function normalizeDeliverableStatus(raw?: string | null): DeliverableStatusKey {
    const clean = String(raw || '').trim().toLowerCase();
    if (clean === 'graded' || clean === 'reviewed') {
        return 'graded';
    }
    if (clean === 'in_review' || clean === 'reviewing') {
        return 'in_review';
    }
    return 'submitted';
}

export function extractSafeExtension(fileName: string): string {
    const base = String(fileName || '').trim().toLowerCase();
    const dotIdx = base.lastIndexOf('.');
    if (dotIdx <= 0 || dotIdx === base.length - 1) return '';
    return base.slice(dotIdx).replace(/[^a-z0-9.]/g, '');
}

export function normalizeSafeExternalUrl(raw?: string | null): string | null {
    const trimmed = String(raw || '').trim();
    if (!trimmed) return null;
    try {
        const parsed = new URL(trimmed);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
            return parsed.toString();
        }
        return null;
    } catch {
        return null;
    }
}

export interface DeliverableUploadValidationInput {
    title?: string | null;
    stageNumber?: number | string | null;
    content?: string | null;
    externalUrl?: string | null;
    file?: {
        fileName: string;
        fileSizeBytes: number;
        mimeType?: string | null;
    } | null;
}

export interface DeliverableUploadValidationResult {
    ok: boolean;
    errors: Record<string, string>;
    normalized?: {
        title: string;
        stageNumber: number;
        content: string;
        externalUrl: string | null;
        safeExtension: string | null;
    };
}

export function validateDeliverableUploadInput(
    input: DeliverableUploadValidationInput
): DeliverableUploadValidationResult {
    const errors: Record<string, string> = {};

    const stageNumber = Math.round(Number(input.stageNumber || 1));
    if (!Number.isFinite(stageNumber) || stageNumber < 1 || stageNumber > 12) {
        errors.stageNumber = 'شماره درِ انتخاب‌شده باید بین ۱ تا ۱۲ باشد.';
    }

    const title = String(input.title || '').trim();
    if (title.length < 3 || title.length > 140) {
        errors.title = 'عنوان خروجی باید بین ۳ تا ۱۴۰ کاراکتر باشد.';
    }

    const content = String(input.content || '').trim();
    if (content.length > 2000) {
        errors.content = 'توضیح خروجی نباید بیشتر از ۲۰۰۰ کاراکتر باشد.';
    }

    const rawExternalUrl = String(input.externalUrl || '').trim();
    const safeExternalUrl = rawExternalUrl ? normalizeSafeExternalUrl(rawExternalUrl) : null;
    if (rawExternalUrl && !safeExternalUrl) {
        errors.externalUrl = 'لینک واردشده معتبر نیست؛ فقط پیوندهای http یا https مجاز هستند.';
    }

    let safeExtension: string | null = null;
    if (input.file) {
        const ext = extractSafeExtension(input.file.fileName);
        if (
            !ext ||
            !(ALLOWED_DELIVERABLE_EXTENSIONS as readonly string[]).includes(ext)
        ) {
            errors.attachment = DELIVERABLE_ALLOWED_TYPE_ERROR;
        } else {
            safeExtension = ext;
        }

        const mime = String(input.file.mimeType || '').trim().toLowerCase();
        if (mime && !ALLOWED_DELIVERABLE_MIME_TYPES.has(mime)) {
            errors.attachment = DELIVERABLE_ALLOWED_TYPE_ERROR;
        }

        if (input.file.fileSizeBytes <= 0) {
            errors.attachment = 'فایل انتخاب‌شده خالی است.';
        } else if (input.file.fileSizeBytes > MAX_DELIVERABLE_FILE_BYTES) {
            errors.attachment = 'حجم فایل نباید بیشتر از ۵ مگابایت باشد.';
        }
    }

    if (!input.file && !safeExternalUrl && content.length < 5) {
        errors.content =
            'حداقل یک فایل، یک لینک خروجی یا توضیح کوتاه (حداقل ۵ کاراکتر) ثبت کنید.';
    }

    if (Object.keys(errors).length > 0) {
        return { ok: false, errors };
    }

    return {
        ok: true,
        errors: {},
        normalized: {
            title,
            stageNumber,
            content:
                content ||
                (input.file
                    ? `فایل «${input.file.fileName}» بارگذاری شد.`
                    : `لینک خروجی ثبت شد: ${safeExternalUrl}`),
            externalUrl: safeExternalUrl,
            safeExtension,
        },
    };
}

export interface AdminDeliverablesSummary {
    total: number;
    submittedCount: number;
    inReviewCount: number;
    gradedCount: number;
}

export function summarizeDeliverablesForAdmin(
    submissions: Array<{ status?: string | null }> = []
): AdminDeliverablesSummary {
    let submittedCount = 0;
    let inReviewCount = 0;
    let gradedCount = 0;

    for (const sub of submissions) {
        const norm = normalizeDeliverableStatus(sub.status);
        if (norm === 'graded') gradedCount += 1;
        else if (norm === 'in_review') inReviewCount += 1;
        else submittedCount += 1;
    }

    return {
        total: submissions.length,
        submittedCount,
        inReviewCount,
        gradedCount,
    };
}

export interface ParentDeliverableSummaryItem {
    id: number;
    stageNumber: number;
    title: string;
    content: string;
    submittedAt: string;
    statusKey: DeliverableStatusKey;
    statusLabel: string;
    statusTone: 'amber' | 'copper' | 'emerald';
    feedback: string | null;
    nextStep: string | null;
    attachmentName: string | null;
    attachmentUrl: string | null;
    externalUrl: string | null;
    isDemoData: boolean;
}

/**
 * Non-competitive projection for Parents: preserves qualitative progress,
 * coach feedback summary, and attachments/links WITHOUT numerical rank or score.
 */
export function projectDeliverablesForParent(
    submissions: Array<{
        id: number;
        stageNumber: number;
        title: string;
        content?: string | null;
        submittedAt?: string | null;
        status?: string | null;
        feedback?: string | null;
        nextStep?: string | null;
        attachmentMeta?: { fileName: string; storedFileName?: string | null } | null;
        externalUrl?: string | null;
        isDemoData?: boolean;
    }> = []
): ParentDeliverableSummaryItem[] {
    return submissions.map((sub) => {
        const statusKey = normalizeDeliverableStatus(sub.status);
        const meta = DELIVERABLE_STATUS_META[statusKey];
        return {
            id: sub.id,
            stageNumber: sub.stageNumber,
            title: sub.title,
            content: String(sub.content || ''),
            submittedAt: String(sub.submittedAt || 'ثبت‌شده'),
            statusKey,
            statusLabel: meta.label,
            statusTone: meta.tone,
            feedback: sub.feedback ? String(sub.feedback) : null,
            nextStep: sub.nextStep ? String(sub.nextStep) : null,
            attachmentName: sub.attachmentMeta?.fileName ?? null,
            attachmentUrl: sub.attachmentMeta?.storedFileName
                ? `/api/submissions/${sub.id}/attachment`
                : null,
            externalUrl: normalizeSafeExternalUrl(sub.externalUrl),
            isDemoData: Boolean(sub.isDemoData),
        };
    });
}
