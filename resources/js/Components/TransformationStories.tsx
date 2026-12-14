import { useState } from 'react';
import { Star, Quote, ArrowLeft, ArrowRight, CheckCircle2, Award } from 'lucide-react';
import { vibrate } from '@/lib/haptics';

interface Story {
    id: number;
    name: string;
    role: string;
    age: string;
    city: string;
    beforeState: string;
    afterState: string;
    quote: string;
    resultMetric: string;
    program: string;
}

const STORIES: Story[] = [
    {
        id: 1,
        name: 'سجاد محمدی',
        role: 'دانش‌آموز پایه دهم',
        age: '۱۶ ساله',
        city: 'تهران',
        beforeState: 'سردرگمی شدید بین ریاضی و انسانی و افت انگیزه تحصیلی به دلیل فشار اطرافیان',
        afterState: 'کشف هوش فضایی و تجسمی بالا در تست گاردنر؛ انتخاب باانگیزه رشته مهندسی معماری و افزایش معدل به ۱۹.۴',
        quote: 'همیشه فکر می‌کردم اگر پزشکی نخوانم شکست خورده‌ام. جلسه تحلیل اختصاصی با دکتر بیدی نگاهم را به زندگی تغییر داد و فهمیدم رسالت من کجاست.',
        resultMetric: 'رتبه ۱ استعدادیابی استانی',
        program: 'دوره جامع طراحی مسیر آینده + کوچینگ فردی',
    },
    {
        id: 2,
        name: 'خانم دکتر رضایی',
        role: 'مادر نیلوفر (دانش‌آموز کنکوری)',
        age: 'والدین',
        city: 'اصفهان',
        beforeState: 'استرس شدید کنکور، درگیری‌های مداوم خانوادگی بر سر ساعت مطالعه و بی‌هدفی',
        afterState: 'برنامه‌ریزی علمی بدون تنش، یادگیری مدیریت ذهن در آزمون، و قبولی در رشته هدف',
        quote: 'بزرگ‌ترین کمکی که مرکز دکتر بیدی به ما کرد، آرامش به خانه برگشتن بود. فرزندم به جای اضطراب، برای هدفش مشتاقانه تلاش می‌کرد.',
        resultMetric: 'قبولی دانشگاه تهران',
        program: 'بسته کوچینگ مدیریت اضطراب و هدایت تحصیلی',
    },
    {
        id: 3,
        name: 'امیرعلی صابری',
        role: 'فارغ‌التحصیل دوره کارآفرینی',
        age: '۱۷ ساله',
        city: 'مشهد',
        beforeState: 'علاقه‌مند به بیزینس اما بدون مهارت عملی و ترس شدید از صحبت در جمع و فروش',
        afterState: 'راه‌اندازی اولین فروشگاه آنلاین صنایع خلاق، اجرای اولین ارائه عمومی موفق در کارگاه',
        quote: 'در مدرسه هیچ‌وقت سواد مالی و ارتباطی به ما یاد ندادند. این دوره‌ها باعث شد در ۱۷ سالگی اولین درآمدم را به صورت مستقل کسب کنم.',
        resultMetric: 'راه‌اندازی اولین کسب‌وکار شخصی',
        program: 'کارگاه کوچینگ و مهارت‌های ارتباط موثر',
    },
];

export default function TransformationStories() {
    const [currentIndex, setCurrentIndex] = useState(0);

    const prev = () => {
        vibrate();
        setCurrentIndex((i) => (i === 0 ? STORIES.length - 1 : i - 1));
    };

    const next = () => {
        vibrate();
        setCurrentIndex((i) => (i === STORIES.length - 1 ? 0 : i + 1));
    };

    const story = STORIES[currentIndex];

    return (
        <section className="relative overflow-hidden bg-[var(--site-bg)] py-16 text-[var(--site-text)] md:py-24">
            <div className="container-site relative z-10">
                {/* Header */}
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <div className="inline-flex items-center gap-2 text-xs font-black text-[var(--site-accent-ink)]">
                            <Award className="size-4" />
                            داستان‌های تحول واقعی
                        </div>
                        <h2 className="mt-2 text-2xl font-black text-[var(--site-text)] md:text-4xl">
                            قبل و بعد: تغییرات ماندگار در زندگی نوجوانان و خانواده‌ها
                        </h2>
                    </div>

                    {/* Navigation Buttons */}
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={prev}
                            className="flex size-11 items-center justify-center rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] text-[var(--site-text)] transition-colors hover:border-[var(--site-primary)] hover:bg-[var(--site-card)] cursor-pointer"
                            aria-label="داستان قبلی"
                        >
                            <ArrowRight className="size-5" />
                        </button>
                        <button
                            type="button"
                            onClick={next}
                            className="flex size-11 items-center justify-center rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] text-[var(--site-text)] transition-colors hover:border-[var(--site-primary)] hover:bg-[var(--site-card)] cursor-pointer"
                            aria-label="داستان بعدی"
                        >
                            <ArrowLeft className="size-5" />
                        </button>
                    </div>
                </div>

                {/* Main Transformation Spotlight Card */}
                <div className="mt-10 overflow-hidden rounded-[2rem] border border-[var(--site-border)] bg-[var(--site-surface)] p-8 shadow-[var(--site-shadow-card)] md:p-12">
                    <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
                        {/* Quote & Info (7 cols) */}
                        <div className="flex flex-col gap-6 lg:col-span-7">
                            <div className="flex items-center gap-3">
                                <span className="flex size-12 items-center justify-center rounded-2xl bg-[var(--site-accent)] font-black text-[var(--site-primary-contrast)]">
                                    {story.name.slice(0, 1)}
                                </span>
                                <div>
                                    <h3 className="text-lg font-black text-[var(--site-text)] md:text-xl">{story.name}</h3>
                                    <p className="text-xs font-bold text-[var(--site-text-muted)]">{story.role} · {story.city}</p>
                                </div>
                                <div className="mr-auto flex gap-1">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                        <Star key={i} className="size-4 fill-[var(--site-accent)] text-[var(--site-accent)]" />
                                    ))}
                                </div>
                            </div>

                            <blockquote className="relative text-base font-bold leading-9 text-[var(--site-text)] md:text-lg">
                                <Quote className="absolute -right-4 -top-3 size-8 -scale-x-100 text-[var(--site-border-strong)] opacity-40" />
                                «{story.quote}»
                            </blockquote>

                            <div className="flex flex-wrap items-center gap-3 pt-2">
                                <span className="rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] px-3.5 py-1.5 text-xs font-black text-[var(--site-primary-ink)]">
                                    {story.program}
                                </span>
                                <span className="rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] px-3.5 py-1.5 text-xs font-black text-[var(--site-accent-ink)]">
                                    {story.resultMetric}
                                </span>
                            </div>
                        </div>

                        {/* Before / After Comparison Column (5 cols) */}
                        <div className="flex flex-col gap-4 rounded-3xl border border-[var(--site-border)] bg-[var(--site-card)] p-6 lg:col-span-5">
                            {/* Before Box */}
                            <div className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-4 text-xs">
                                <span className="font-black text-rose-500">وضعیت قبل از همراهی:</span>
                                <p className="mt-1.5 leading-6 text-[var(--site-text-muted)]">{story.beforeState}</p>
                            </div>

                            {/* After Box */}
                            <div className="rounded-2xl border border-[var(--site-primary)] bg-[var(--site-surface)] p-4 text-xs">
                                <span className="flex items-center gap-1.5 font-black text-[var(--site-primary-ink)]">
                                    <CheckCircle2 className="size-4" /> وضعیت پس از ارزیابی و کوچینگ:
                                </span>
                                <p className="mt-1.5 leading-6 text-[var(--site-text)]">{story.afterState}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Story Indicators */}
                <div className="mt-6 flex justify-center gap-2">
                    {STORIES.map((_, idx) => (
                        <button
                            key={idx}
                            type="button"
                            onClick={() => {
                                vibrate();
                                setCurrentIndex(idx);
                            }}
                            className={`h-2 rounded-full transition-all cursor-pointer ${
                                currentIndex === idx ? 'w-8 bg-[var(--site-primary)]' : 'w-2 bg-[var(--site-border-strong)]'
                            }`}
                            aria-label={`رفتن به داستان ${idx + 1}`}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
