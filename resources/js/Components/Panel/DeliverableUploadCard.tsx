import { router } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle2,
    FileUp,
    Info,
    Link2,
    Loader2,
    Paperclip,
    Send,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { formatNumber } from '@/lib/format';
import { CANONICAL_DEMO_DOOR_STATE } from '@/lib/curriculum';
import {
    ALLOWED_DELIVERABLE_EXTENSIONS,
    DEMO_DELIVERABLE_STORAGE_NOTICE,
    MAX_DELIVERABLE_FILE_BYTES,
    validateDeliverableUploadInput,
} from '@/lib/deliverablePipeline';

export interface DeliverableStageOption {
    stageNumber: number;
    title: string;
    deliverable?: string;
}

interface DeliverableUploadCardProps {
    currentStageNumber: number;
    todayMissionTitle?: string;
    stages?: DeliverableStageOption[];
    redirectTo?: '/dashboard' | '/dashboard/assignments';
    onSubmitted?: () => void;
    testId?: string;
}

export default function DeliverableUploadCard({
    currentStageNumber,
    todayMissionTitle,
    stages = [],
    redirectTo = '/dashboard',
    onSubmitted,
    testId = 'teen-deliverable-upload-card',
}: DeliverableUploadCardProps) {
    const initialStage = Math.max(
        1,
        Math.min(12, currentStageNumber || CANONICAL_DEMO_DOOR_STATE.currentStageNumber)
    );
    const findDeliverableHint = (num: number) =>
        stages.find((s) => s.stageNumber === num)?.deliverable ||
        stages.find((s) => s.stageNumber === num)?.title ||
        '';

    const [stageNumber, setStageNumber] = useState<number>(initialStage);
    const [uploadMode, setUploadMode] = useState<'file' | 'link'>('file');
    const [title, setTitle] = useState<string>(() => findDeliverableHint(initialStage));
    const [content, setContent] = useState<string>('');
    const [externalUrl, setExternalUrl] = useState<string>('');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleStageChange = (nextNum: number) => {
        const prevDefault = findDeliverableHint(stageNumber);
        setStageNumber(nextNum);
        const nextDefault = findDeliverableHint(nextNum);
        if (!title.trim() || title.trim() === prevDefault.trim()) {
            setTitle(nextDefault);
        }
        setFieldErrors({});
        setSubmitError(null);
    };

    const handleFileSelect = (file: File | null) => {
        setSelectedFile(file);
        setSubmitSuccess(null);
        setSubmitError(null);
        if (!file) {
            setFieldErrors((prev) => {
                const copy = { ...prev };
                delete copy.attachment;
                return copy;
            });
            return;
        }
        const check = validateDeliverableUploadInput({
            title: title || 'خروجی نمونه',
            stageNumber,
            content: content || 'نمونه فایل',
            file: {
                fileName: file.name,
                fileSizeBytes: file.size,
                mimeType: file.type,
            },
        });
        if (check.errors.attachment) {
            setFieldErrors((prev) => ({ ...prev, attachment: check.errors.attachment }));
        } else {
            setFieldErrors((prev) => {
                const copy = { ...prev };
                delete copy.attachment;
                return copy;
            });
        }
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setSubmitSuccess(null);
        setSubmitError(null);

        const validation = validateDeliverableUploadInput({
            title,
            stageNumber,
            content,
            externalUrl: uploadMode === 'link' ? externalUrl : '',
            file:
                uploadMode === 'file' && selectedFile
                    ? {
                          fileName: selectedFile.name,
                          fileSizeBytes: selectedFile.size,
                          mimeType: selectedFile.type,
                      }
                    : null,
        });

        if (!validation.ok) {
            setFieldErrors(validation.errors);
            setSubmitError(
                Object.values(validation.errors)[0] || 'لطفاً فیلدهای فرم را بررسی کنید.'
            );
            return;
        }

        setFieldErrors({});
        setIsSubmitting(true);

        try {
            const formData = new FormData();
            formData.append('stage_number', String(stageNumber));
            formData.append('title', title.trim());
            formData.append('content', content.trim());
            formData.append('redirect_to', redirectTo);
            if (uploadMode === 'link' && externalUrl.trim()) {
                formData.append('external_url', externalUrl.trim());
            }
            if (uploadMode === 'file' && selectedFile) {
                formData.append('attachment', selectedFile);
            }

            const res = await fetch('/panel/student/deliverables', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'X-Demo-Role': 'student',
                },
                credentials: 'same-origin',
                body: formData,
            });

            const payload = await res.json().catch(() => ({}));
            if (!res.ok || !payload?.success) {
                const serverErrors =
                    payload?.errors && typeof payload.errors === 'object' ? payload.errors : {};
                setFieldErrors(serverErrors);
                setSubmitError(
                    payload?.message || 'ارسال خروجی با خطا روبه‌رو شد؛ لطفاً دوباره تلاش کنید.'
                );
                return;
            }

            setSubmitSuccess(
                payload.message ||
                    'خروجی شما با وضعیت «ارسال‌شده» ثبت شد و در صف بررسی کوچ قرار گرفت.'
            );
            setContent('');
            setExternalUrl('');
            setSelectedFile(null);
            onSubmitted?.();
            router.reload({
                only: [
                    'assignments',
                    'assignment_stats',
                    'roadmap_stages',
                    'program_progress',
                    'stats',
                ],
            });
        } catch {
            setSubmitError('ارتباط با سرور پیش‌نمایش برقرار نشد؛ لطفاً دوباره تلاش کنید.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const maxMb = Math.round(MAX_DELIVERABLE_FILE_BYTES / (1024 * 1024));

    return (
        <section
            data-testid={testId}
            className="rounded-3xl border border-[#C89A54]/60 bg-white p-5 shadow-soft sm:p-6"
        >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#0B2F22]/12 pb-4">
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#C9652B]">
                            <FileUp className="size-4" aria-hidden />
                            <span>ارسال تکلیف و دست‌ساختهٔ پروندهٔ آینده</span>
                        </span>
                        <span className="rounded-md border border-[#C89A54]/55 bg-[#FDF5E8] px-2 py-0.5 text-[11px] font-black text-[#6B3D08]">
                            حالت نمایشی — داده‌ی نمونه
                        </span>
                    </div>
                    <h2 className="mt-1.5 text-base font-black text-[#0B2F22] sm:text-lg">
                        بارگذاری خروجی برای درِ {formatNumber(stageNumber)}
                    </h2>
                    {todayMissionTitle && (
                        <p className="mt-1 text-xs font-bold text-[#355446]">
                            متصل به مأموریت امروز: {todayMissionTitle}
                        </p>
                    )}
                </div>

                <div className="inline-flex rounded-xl border border-[#0B2F22]/20 bg-[#FAF8F2] p-1 text-xs font-black">
                    <button
                        type="button"
                        data-testid="deliverable-mode-file-btn"
                        onClick={() => setUploadMode('file')}
                        className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg px-3 transition-colors ${
                            uploadMode === 'file'
                                ? 'bg-[#0B2F22] text-[#FAF8F2]'
                                : 'text-[#0B2F22] hover:bg-white'
                        }`}
                    >
                        <Paperclip className="size-3.5" aria-hidden />
                        <span>بارگذاری فایل</span>
                    </button>
                    <button
                        type="button"
                        data-testid="deliverable-mode-link-btn"
                        onClick={() => setUploadMode('link')}
                        className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg px-3 transition-colors ${
                            uploadMode === 'link'
                                ? 'bg-[#0B2F22] text-[#FAF8F2]'
                                : 'text-[#0B2F22] hover:bg-white'
                        }`}
                    >
                        <Link2 className="size-3.5" aria-hidden />
                        <span>ارسال لینک</span>
                    </button>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <div className="grid gap-3.5 sm:grid-cols-12">
                    <div className="sm:col-span-4">
                        <label
                            htmlFor="deliverable-stage-select"
                            className="mb-1.5 block text-xs font-black text-[#0B2F22]"
                        >
                            مرتبط با کدام درِ مسیر؟
                        </label>
                        <select
                            id="deliverable-stage-select"
                            data-testid="deliverable-stage-select"
                            value={stageNumber}
                            onChange={(e) => handleStageChange(Number(e.target.value))}
                            className="min-h-[42px] w-full rounded-xl border border-[#0B2F22]/25 bg-[#FAF8F2] px-3 text-xs font-bold text-[#0B2F22] outline-none focus:border-[#C9652B]"
                        >
                            {Array.from({ length: 12 }, (_, idx) => idx + 1).map((num) => {
                                const st = stages.find((s) => s.stageNumber === num);
                                return (
                                    <option key={num} value={num}>
                                        درِ {formatNumber(num)}
                                        {st ? `: ${st.title}` : ''}
                                    </option>
                                );
                            })}
                        </select>
                        {fieldErrors.stageNumber && (
                            <p className="mt-1 text-[11px] font-bold text-red-700">
                                {fieldErrors.stageNumber}
                            </p>
                        )}
                    </div>

                    <div className="sm:col-span-8">
                        <label
                            htmlFor="deliverable-title-input"
                            className="mb-1.5 block text-xs font-black text-[#0B2F22]"
                        >
                            عنوان خروجی یا تکلیف
                        </label>
                        <input
                            id="deliverable-title-input"
                            data-testid="deliverable-title-input"
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="مثلاً: نقشه ۵ استعداد کلیدی یا نمونه اولیه محصول"
                            className="min-h-[42px] w-full rounded-xl border border-[#0B2F22]/25 bg-white px-3.5 text-xs font-bold text-[#0B2F22] outline-none focus:border-[#C9652B]"
                        />
                        {fieldErrors.title && (
                            <p className="mt-1 text-[11px] font-bold text-red-700">
                                {fieldErrors.title}
                            </p>
                        )}
                    </div>
                </div>

                <div>
                    <label
                        htmlFor="deliverable-content-input"
                        className="mb-1.5 block text-xs font-black text-[#0B2F22]"
                    >
                        توضیح دست‌ساخته و آموخته‌ها
                    </label>
                    <textarea
                        id="deliverable-content-input"
                        data-testid="deliverable-content-input"
                        rows={3}
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="بنویس چه ساختی، چه تجربه‌ای از این مرحله به دست آوردی و کجا نیاز به نظر کوچ داری..."
                        className="w-full rounded-xl border border-[#0B2F22]/25 bg-white p-3.5 text-xs leading-6 text-[#0B2F22] outline-none focus:border-[#C9652B]"
                    />
                    {fieldErrors.content && (
                        <p className="mt-1 text-[11px] font-bold text-red-700">
                            {fieldErrors.content}
                        </p>
                    )}
                </div>

                {uploadMode === 'file' ? (
                    <div className="rounded-2xl border border-dashed border-[#0B2F22]/30 bg-[#FAF8F2] p-4">
                        <label
                            htmlFor="deliverable-file-input"
                            className="block text-xs font-black text-[#0B2F22]"
                        >
                            فایل پیوست (اختیاری اگر توضیح یا لینک ثبت شده باشد · حداکثر{' '}
                            {formatNumber(maxMb)} مگابایت)
                        </label>
                        <p className="mt-1 text-[11px] font-bold text-[#355446]">
                            فرمت‌های مجاز: فقط تصویر (PNG، JPG، WEBP) و PDF ({ALLOWED_DELIVERABLE_EXTENSIONS.join(' ، ')})
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-3">
                            <input
                                id="deliverable-file-input"
                                data-testid="deliverable-file-input"
                                type="file"
                                accept="image/png,image/jpeg,image/webp,application/pdf,.pdf,.png,.jpg,.jpeg,.webp"
                                onChange={(e) => handleFileSelect(e.target.files?.[0] ?? null)}
                                className="block w-full max-w-sm cursor-pointer text-xs font-bold text-[#0B2F22] file:ml-3 file:cursor-pointer file:rounded-lg file:border file:border-[#0B2F22]/25 file:bg-white file:px-3 file:py-2 file:text-xs file:font-black file:text-[#0B2F22]"
                            />
                            {selectedFile && (
                                <span
                                    data-testid="deliverable-selected-file-label"
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#15543A]/35 bg-[#EBF5F0] px-2.5 py-1 text-[11px] font-black text-[#0B261C]"
                                >
                                    <Paperclip className="size-3.5" aria-hidden />
                                    <span>
                                        {selectedFile.name} (
                                        {formatNumber(Math.max(1, Math.round(selectedFile.size / 1024)))}{' '}
                                        KB)
                                    </span>
                                </span>
                            )}
                        </div>
                        {fieldErrors.attachment && (
                            <p
                                data-testid="deliverable-attachment-error"
                                className="mt-2 text-xs font-bold text-red-700"
                            >
                                {fieldErrors.attachment}
                            </p>
                        )}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-[#0B2F22]/20 bg-[#FAF8F2] p-4">
                        <label
                            htmlFor="deliverable-url-input"
                            className="block text-xs font-black text-[#0B2F22]"
                        >
                            نشانی خروجی آنلاین (لینک پروژه، ارائه یا فایل ابری شما)
                        </label>
                        <input
                            id="deliverable-url-input"
                            data-testid="deliverable-url-input"
                            type="url"
                            dir="ltr"
                            value={externalUrl}
                            onChange={(e) => setExternalUrl(e.target.value)}
                            placeholder="https://example.com/my-project-demo"
                            className="mt-2 min-h-[42px] w-full rounded-xl border border-[#0B2F22]/25 bg-white px-3.5 text-xs font-bold text-[#0B2F22] outline-none focus:border-[#C9652B]"
                        />
                        {fieldErrors.externalUrl && (
                            <p
                                data-testid="deliverable-url-error"
                                className="mt-1.5 text-xs font-bold text-red-700"
                            >
                                {fieldErrors.externalUrl}
                            </p>
                        )}
                    </div>
                )}

                {submitError && (
                    <div
                        data-testid="deliverable-submit-error"
                        className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-bold text-red-800"
                    >
                        <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                        <span>{submitError}</span>
                    </div>
                )}

                {submitSuccess && (
                    <div
                        data-testid="deliverable-submit-success"
                        className="flex items-start gap-2 rounded-xl border border-[#15543A]/40 bg-[#EBF5F0] px-3.5 py-2.5 text-xs font-bold text-[#0B261C]"
                    >
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#15543A]" aria-hidden />
                        <span>{submitSuccess}</span>
                    </div>
                )}

                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-1.5 text-[11px] font-bold leading-5 text-[#355446]">
                        <Info className="mt-0.5 size-3.5 shrink-0 text-[#C9652B]" aria-hidden />
                        <span>{DEMO_DELIVERABLE_STORAGE_NOTICE}</span>
                    </div>

                    <button
                        type="submit"
                        data-testid="deliverable-submit-btn"
                        disabled={isSubmitting}
                        className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0B2F22] px-5 py-2.5 text-xs font-black text-[#FAF8F2] transition hover:bg-[#144B37] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSubmitting ? (
                            <Loader2 className="size-4 animate-spin" aria-hidden />
                        ) : (
                            <Send className="size-4 text-[#F5CE85]" aria-hidden />
                        )}
                        <span>
                            {isSubmitting ? 'در حال ثبت خروجی...' : 'ثبت و ارسال در پروندهٔ آینده'}
                        </span>
                    </button>
                </div>
            </form>
        </section>
    );
}
