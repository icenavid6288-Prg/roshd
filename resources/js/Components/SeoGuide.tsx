import { DesignSystemSwatchIcon } from '@/Components/ui/StudioIcons';

interface SeoGuideProps {
    onGenerate: () => void;
    titleValue: string;
    descriptionValue: string;
    titleLabel?: string;
    descriptionLabel?: string;
}

/**
 * Reusable on-page SEO guide + fields for admin content forms.
 */
export function SeoGuide({
    onGenerate,
    titleValue,
    descriptionValue,
    titleLabel = 'عنوان متا',
    descriptionLabel = 'توضیحات متا',
}: SeoGuideProps) {
    const titleOk = titleValue.length >= 10 && titleValue.length <= 70;
    const descOk = descriptionValue.length >= 40 && descriptionValue.length <= 170;

    return (
        <section className="rounded-2xl bg-[var(--site-surface)] p-6 shadow-[var(--site-shadow-card)] border border-[var(--site-border)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-sm font-black text-[var(--site-text)]">سئو (SEO)</h2>
                    <p className="mt-1 text-xs leading-6 text-[var(--site-text-muted)]">
                        این بخش مشخص می‌کند که صفحه‌تان در نتایج گوگل چطور دیده شود. اگر چیزی ننویسید، به‌صورت خودکار از عنوان و توضیحات شما ساخته می‌شود.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={onGenerate}
                    className="inline-flex items-center gap-2 rounded-xl bg-[var(--site-primary)] px-4 py-2.5 text-xs font-black text-[var(--site-primary-contrast)] transition-opacity hover:opacity-90 cursor-pointer"
                >
                    <DesignSystemSwatchIcon className="size-4" /> ساخت خودکار متا
                </button>
            </div>

            <div className="mt-5 grid gap-4">
                <div>
                    <div className="mb-1.5 flex items-center justify-between">
                        <label className="text-xs font-bold text-[var(--site-text-muted)]">{titleLabel}</label>
                        <span
                            className={`text-[0.65rem] font-bold ${
                                titleOk ? 'text-[var(--site-primary-ink)]' : 'text-[var(--site-accent-ink)]'
                            }`}
                        >
                            {titleValue.length} کاراکتر — ایده‌آل ۱۰ تا ۷۰
                        </span>
                    </div>
                    <input
                        value={titleValue}
                        readOnly
                        className="w-full rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] px-4 py-3 text-sm text-[var(--site-text)]"
                        dir="rtl"
                        placeholder="عنوان متا به‌صورت خودکار ساخته می‌شود..."
                    />
                    <p className="mt-1.5 text-[0.68rem] leading-5 text-[var(--site-text-muted)]">
                        در نتایج گوگل فقط حدود ۶۰ کاراکتر نمایش داده می‌شود؛ کلمه کلیدی اصلی را در ابتدای عنوان بگذارید.
                    </p>
                </div>
                <div>
                    <div className="mb-1.5 flex items-center justify-between">
                        <label className="text-xs font-bold text-[var(--site-text-muted)]">{descriptionLabel}</label>
                        <span
                            className={`text-[0.65rem] font-bold ${
                                descOk ? 'text-[var(--site-primary-ink)]' : 'text-[var(--site-accent-ink)]'
                            }`}
                        >
                            {descriptionValue.length} کاراکتر — ایده‌آل ۴۰ تا ۱۷۰
                        </span>
                    </div>
                    <textarea
                        value={descriptionValue}
                        readOnly
                        rows={3}
                        className="w-full resize-y rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] px-4 py-3 text-sm leading-7 text-[var(--site-text)]"
                        placeholder="توضیحات متا به‌صورت خودکار ساخته می‌شود..."
                    />
                    <p className="mt-1.5 text-[0.68rem] leading-5 text-[var(--site-text-muted)]">
                        توضیحی جذاب و حاوی کلمه کلیدی بنویسید؛ کاربر باید دلیل کلیک را متوجه شود.
                    </p>
                </div>
            </div>

            <div className="mt-5 rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] p-4 text-xs leading-6 text-[var(--site-text-muted)]">
                <strong className="text-[var(--site-primary-ink)]">راهنمای سئو:</strong> عنوان و توضیح کوتاه و دقیق بنویسید، کلمه کلیدی اصلی (مثلاً «دوره برنامه‌نویسی نوجوانان») را یک‌بار در متن بیاورید، و تصویر دوره حتماً داشته باشد — تصویر در نتایج گوگل نمایش داده می‌شود. محتوای تکراری ننویسید؛ هر دوره باید توصیف منحصربه‌فردی داشته باشد.
            </div>
        </section>
    );
}
