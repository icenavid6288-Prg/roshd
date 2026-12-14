import React from 'react';
import {
    ArrowLeft,
    ArrowRight,
    Award,
    Crown,
    Lock,
    MessageSquare,
    ShieldCheck,
    Star,
    Users,
    Video,
} from 'lucide-react';
import { GoalFocusIcon } from '@/Components/ui/StudioIcons';

interface UpsellScreenProps {
    courseTitle?: string;
    courseSlug?: string;
    featureName?: string;
    onUpgrade?: () => void;
    onBack?: () => void;
    onPreviewCourse?: () => void;
    isDark?: boolean;
}

const faNum = (value: number | string) => {
    const map = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    return String(value).replace(/\d/g, (d) => map[Number(d)] ?? d);
};

export function UpsellScreen({
    courseTitle = 'طراحی آینده نوجوان (دوره جامع پریمیوم VIP)',
    featureName = 'اتاق یادگیری و محتوای دوره',
    onUpgrade,
    onBack,
    onPreviewCourse,
}: UpsellScreenProps) {
    return (
        <div className="space-y-4 max-w-xl mx-auto py-2">
            {/* Top Back Navigation */}
            {onBack && (
                <div className="flex items-center justify-between">
                    <button
                        type="button"
                        onClick={onBack}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--site-text)] transition hover:opacity-80 cursor-pointer"
                    >
                        <ArrowRight className="w-4 h-4 text-[var(--site-primary-ink)]" />
                        <span>بازگشت</span>
                    </button>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-xl bg-[var(--site-card)] border border-[var(--site-border)] text-[var(--site-accent-ink)] text-[10px] font-black">
                        <Lock className="w-3 h-3" />
                        <span>محتوای ویژه اعضا</span>
                    </span>
                </div>
            )}

            {/* Hero Upsell Card */}
            <div className="rounded-[28px] p-5 relative overflow-hidden bg-[var(--site-surface)] text-[var(--site-text)] shadow-[var(--site-shadow-card)] border border-[var(--site-accent)]">
                <div className="relative z-10 space-y-3.5">
                    <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[var(--site-card)] border border-[var(--site-accent)] text-[var(--site-accent-ink)] font-black text-[11px]">
                            <Crown className="w-3.5 h-3.5" />
                            <span>دسترسی ویژه (VIP)</span>
                        </span>
                        <div className="flex items-center gap-0.5 text-[var(--site-accent-ink)]">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <Star key={i} className="w-3 h-3 fill-current" />
                            ))}
                        </div>
                    </div>

                    <div>
                        <h1 className="font-black text-lg sm:text-xl leading-7 text-[var(--site-text)]">
                            دسترسی به {featureName} نیازمند عضویت VIP است
                        </h1>
                        <p className="text-xs text-[var(--site-text-muted)] leading-6 mt-1.5">
                            شما در حال تلاش برای مشاهده بخش‌های تخصصی دوره «{courseTitle}» هستید. با ارتقا به عضویت ویژه، دسترسی کامل به جلسات، اساتید و گواهینامه برای شما فعال می‌شود.
                        </p>
                    </div>

                    {/* Price & Guarantee */}
                    <div className="p-3.5 rounded-2xl bg-[var(--site-card)] border border-[var(--site-border)] flex items-center justify-between gap-3">
                        <div className="space-y-0.5">
                            <span className="text-[10px] text-[var(--site-accent-ink)] font-bold block">
                                تخفیف ویژه دوره جدید:
                            </span>
                            <div className="flex items-baseline gap-2">
                                <span className="font-black text-base text-[var(--site-primary-ink)]">
                                    {faNum('۵٬۴۰۰٬۰۰۰')} تومان
                                </span>
                                <span className="text-[11px] line-through text-[var(--site-text-muted)]">
                                    {faNum('۶٬۸۰۰٬۰۰۰')} تومان
                                </span>
                            </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-xl bg-[var(--site-accent)] text-[var(--site-primary-contrast)] font-black text-[11px] shrink-0">
                            ۲۰٪ تخفیف
                        </span>
                    </div>

                    {/* Primary Upgrade Button */}
                    <button
                        type="button"
                        onClick={onUpgrade}
                        className="w-full py-3.5 px-4 rounded-2xl bg-[var(--site-primary)] text-[var(--site-primary-contrast)] font-black text-sm shadow-lg flex items-center justify-center gap-2 transition hover:opacity-90 active:scale-[0.99] cursor-pointer"
                    >
                        <GoalFocusIcon className="w-4 h-4" />
                        <span>ارتقا به عضویت ویژه و فعال‌سازی دسترسی</span>
                    </button>
                </div>
            </div>

            {/* What Unlocks */}
            <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                    <span className="font-black text-xs text-[var(--site-text)]">
                        امکاناتی که با فعال‌سازی باز می‌شوند:
                    </span>
                    <span className="text-[10px] text-[var(--site-primary-ink)] font-bold">
                        ۴ دسترسی تخصصی
                    </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[
                        {
                            title: 'اتاق یادگیری و ویدیوهای تعاملی',
                            desc: 'مشاهده کامل تمام جلسات با قابلیت ثبت یادداشت، نشان‌گذاری و آزمون‌های سنجش مهارت.',
                            icon: Video,
                        },
                        {
                            title: 'گفتگوی خصوصی با اساتید دوره',
                            desc: 'پرسش و پاسخ فردی با دکتر بیدی و اساتید دوره تخصصی برای رفع اشکال مستمر.',
                            icon: MessageSquare,
                        },
                        {
                            title: 'حضور در کارگاه‌های حضوری و تقویم',
                            desc: 'دعوت‌نامه رسمی به سالن کارگاه VIP مرکز رشد و لینک اختصاصی وبینارهای زنده.',
                            icon: Users,
                        },
                        {
                            title: 'گواهینامه رسمی با مهر ویژه VIP',
                            desc: 'اعطای مدرک معتبر با کد استعلام آنلاین و گزارش ارزیابی استعدادیابی برای والدین.',
                            icon: Award,
                        },
                    ].map((feat, idx) => {
                        const Icon = feat.icon;
                        return (
                            <div
                                key={idx}
                                className="p-3.5 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] flex items-start gap-3 transition"
                            >
                                <div className="w-9 h-9 rounded-xl bg-[var(--site-card)] border border-[var(--site-border)] text-[var(--site-primary-ink)] flex items-center justify-center shrink-0">
                                    <Icon className="w-4.5 h-4.5" />
                                </div>
                                <div className="space-y-0.5 min-w-0">
                                    <div className="font-bold text-xs text-[var(--site-text)]">
                                        {feat.title}
                                    </div>
                                    <div className="text-[11px] leading-5 text-[var(--site-text-muted)]">
                                        {feat.desc}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Trust and Guarantee Bar */}
            <div className="p-3.5 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[var(--site-primary-ink)]" />
                    <span className="font-bold text-[var(--site-text)]">
                        ضمانت کیفیت آموزش و بازگشت وجه در جلسه اول
                    </span>
                </div>
                {onPreviewCourse && (
                    <button
                        type="button"
                        onClick={onPreviewCourse}
                        className="text-[11px] font-bold text-[var(--site-primary-ink)] inline-flex items-center gap-1 hover:underline cursor-pointer"
                    >
                        <span>مشاهده معرفی دوره</span>
                        <ArrowLeft className="w-3 h-3" />
                    </button>
                )}
            </div>
        </div>
    );
}
export default UpsellScreen;
