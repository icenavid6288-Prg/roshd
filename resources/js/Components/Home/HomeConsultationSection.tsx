import React, { useEffect, useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, Eye, HeartHandshake, PhoneCall } from 'lucide-react';
import { formatPrice, validateIranMobile } from '@/lib/format';
import type { InspectedStudioItem } from './QuickPreviewDrawer';

interface HomeConsultationSectionProps {
    services?: any[];
    defaultTopic?: string;
    onInspect?: (item: InspectedStudioItem) => void;
}

export default function HomeConsultationSection({
    services = [],
    defaultTopic = 'استعدادسنجی و نقشه راه نوجوان',
    onInspect,
}: HomeConsultationSectionProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        phone: '',
        topic: defaultTopic,
        description: '',
    });

    useEffect(() => {
        if (defaultTopic) {
            setData('topic', defaultTopic);
        }
    }, [defaultTopic]);

    const [submitted, setSubmitted] = useState(false);
    const [phoneClientError, setPhoneClientError] = useState<string | null>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const phoneValidation = validateIranMobile(data.phone);
        if (phoneValidation !== true) {
            setPhoneClientError(phoneValidation);
            return;
        }
        setPhoneClientError(null);
        post('/consultation-request', {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setSubmitted(true);
            },
        });
    };

    return (
        <div className="space-y-6">
            <div className="grid lg:grid-cols-12 gap-6 items-start">
                {/* Right Column: Interactive Consultation Reservation Form */}
                <div
                    className="lg:col-span-7 rounded-2xl border p-6 sm:p-7"
                    style={{
                        backgroundColor: 'var(--site-card)',
                        borderColor: 'var(--site-border)',
                        color: 'var(--site-text)',
                    }}
                >
                    <div className="mb-5">
                        <span
                            className="inline-flex items-center gap-2 px-3 py-1 rounded-lg border text-xs font-bold mb-3"
                            style={{
                                backgroundColor: 'rgb(var(--site-primary-rgb) / 0.1)',
                                borderColor: 'rgb(var(--site-primary-ink-rgb, var(--site-primary-rgb)) / 0.28)',
                                color: 'var(--site-primary-ink)',
                            }}
                        >
                            <PhoneCall className="w-3.5 h-3.5" />
                            <span>جلسه معارفه و ارزیابی اولیه رایگان</span>
                        </span>
                        <h2
                            className="text-xl sm:text-2xl font-black mb-2 leading-snug"
                            style={{ color: 'var(--site-text)' }}
                        >
                            رزرو سریع مشاوره اختصاصی با تیم ارشد رشد
                        </h2>
                        <p
                            className="text-xs sm:text-sm leading-relaxed"
                            style={{ color: 'var(--site-text-muted)' }}
                        >
                            شماره تماس خود را ثبت کنید تا مشاوران مرکز رشد در کمتر از ۲۴ ساعت برای تحلیل وضعیت نوجوانتان با شما تماس بگیرند.
                        </p>
                    </div>

                    <div
                        className="p-5 sm:p-6 rounded-2xl border"
                        style={{
                            backgroundColor: 'var(--site-surface)',
                            borderColor: 'var(--site-border)',
                            color: 'var(--site-text)',
                        }}
                    >
                        {submitted ? (
                            <div className="text-center py-6">
                                <div
                                    className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                                    style={{
                                        backgroundColor: 'rgb(var(--site-primary-rgb) / 0.14)',
                                        color: 'var(--site-primary-ink)',
                                    }}
                                >
                                    <CheckCircle2 className="w-7 h-7" />
                                </div>
                                <h3 className="text-lg font-black mb-1.5" style={{ color: 'var(--site-text)' }}>
                                    درخواست شما با موفقیت ثبت شد
                                </h3>
                                <p
                                    className="text-xs sm:text-sm mb-5 leading-relaxed"
                                    style={{ color: 'var(--site-text-muted)' }}
                                >
                                    همکاران ما به‌زودی برای هماهنگی زمان جلسه مشاوره رایگان با شما تماس می‌گیرند.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setSubmitted(false)}
                                    className="border font-bold py-2 px-5 rounded-xl transition-colors text-xs cursor-pointer"
                                    style={{
                                        backgroundColor: 'var(--site-card)',
                                        borderColor: 'var(--site-border)',
                                        color: 'var(--site-text)',
                                    }}
                                >
                                    ثبت درخواست جدید
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-3.5">
                                <div className="grid sm:grid-cols-2 gap-3.5">
                                    <div>
                                        <label
                                            className="block text-xs font-bold mb-1"
                                            style={{ color: 'var(--site-text)' }}
                                        >
                                            نام و نام خانوادگی
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            className="w-full px-3.5 py-2.5 rounded-xl border outline-none transition-all text-sm"
                                            style={{
                                                backgroundColor: 'var(--site-card)',
                                                borderColor: 'var(--site-border)',
                                                color: 'var(--site-text)',
                                            }}
                                            placeholder="نام و نام خانوادگی"
                                        />
                                        {errors.name && (
                                            <p className="text-rose-500 text-xs mt-1">{errors.name}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            className="block text-xs font-bold mb-1"
                                            style={{ color: 'var(--site-text)' }}
                                        >
                                            شماره موبایل
                                        </label>
                                        <input
                                            type="tel"
                                            required
                                            value={data.phone}
                                            onChange={(e) => {
                                                setData('phone', e.target.value);
                                                if (phoneClientError) setPhoneClientError(null);
                                            }}
                                            className="w-full px-3.5 py-2.5 rounded-xl border outline-none transition-all text-left text-sm tabular-nums"
                                            style={{
                                                backgroundColor: 'var(--site-card)',
                                                borderColor: 'var(--site-border)',
                                                color: 'var(--site-text)',
                                            }}
                                            dir="ltr"
                                            placeholder="09123456789"
                                        />
                                        {(phoneClientError || errors.phone) && (
                                            <p className="text-rose-500 text-xs mt-1">
                                                {phoneClientError || errors.phone}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label
                                        className="block text-xs font-bold mb-1"
                                        style={{ color: 'var(--site-text)' }}
                                    >
                                        موضوع مشاوره
                                    </label>
                                    <select
                                        value={data.topic}
                                        onChange={(e) => setData('topic', e.target.value)}
                                        className="w-full px-3.5 py-2.5 rounded-xl border outline-none transition-all text-sm"
                                        style={{
                                            backgroundColor: 'var(--site-card)',
                                            borderColor: 'var(--site-border)',
                                            color: 'var(--site-text)',
                                        }}
                                    >
                                        <option value="استعدادسنجی و نقشه راه نوجوان">
                                            استعدادسنجی و نقشه راه نوجوان
                                        </option>
                                        <option value="کوچینگ فردی و هدف‌گذاری">
                                            کوچینگ فردی و هدف‌گذاری
                                        </option>
                                        <option value="انتخاب رشته و مسیر تحصیلی">
                                            انتخاب رشته و مسیر تحصیلی
                                        </option>
                                        <option value="راهنمایی ثبت‌نام در دوره‌ها">
                                            راهنمایی ثبت‌نام در دوره‌ها
                                        </option>
                                    </select>
                                </div>

                                <div>
                                    <label
                                        className="block text-xs font-bold mb-1"
                                        style={{ color: 'var(--site-text)' }}
                                    >
                                        توضیحات تکمیلی (اختیاری)
                                    </label>
                                    <textarea
                                        rows={2}
                                        value={data.description}
                                        onChange={(e) => setData('description', e.target.value)}
                                        className="w-full px-3.5 py-2 rounded-xl border outline-none transition-all text-sm"
                                        style={{
                                            backgroundColor: 'var(--site-card)',
                                            borderColor: 'var(--site-border)',
                                            color: 'var(--site-text)',
                                        }}
                                        placeholder="سن نوجوان یا دغدغه اصلی خود را بنویسید..."
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full font-black py-3 rounded-xl transition-all disabled:opacity-50 text-sm cursor-pointer hover:opacity-95"
                                    style={{
                                        backgroundColor: 'var(--site-primary)',
                                        color: 'var(--site-primary-contrast)',
                                    }}
                                >
                                    {processing ? 'در حال ثبت درخواست...' : 'ثبت فوری درخواست مشاوره رایگان'}
                                </button>
                            </form>
                        )}
                    </div>
                </div>

                {/* Left Column: Specialized Coaching & Talent Assessment Packages */}
                <div className="lg:col-span-5 space-y-3.5">
                    <div className="flex items-center justify-between mb-1">
                        <h3 className="text-base font-black" style={{ color: 'var(--site-text)' }}>
                            بسته‌های کوچینگ و استعدادیابی
                        </h3>
                        <Link
                            href="/coaching"
                            className="text-xs font-bold inline-flex items-center gap-1"
                            style={{ color: 'var(--site-primary-ink)' }}
                        >
                            <span>صفحه کوچینگ</span>
                            <ArrowLeft className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    {services.map((service: any) => (
                        <div
                            key={service.id}
                            onClick={() => onInspect?.({ type: 'service', data: service })}
                            className="p-4 rounded-2xl border transition-all cursor-pointer"
                            style={{
                                backgroundColor: 'var(--site-card)',
                                borderColor: 'var(--site-border)',
                            }}
                        >
                            <div className="flex items-start justify-between gap-3 mb-2">
                                <div className="flex items-center gap-2.5">
                                    <div
                                        className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0"
                                        style={{
                                            backgroundColor: 'var(--site-surface)',
                                            borderColor: 'var(--site-border)',
                                            color: 'var(--site-primary-ink)',
                                        }}
                                    >
                                        <HeartHandshake className="w-4 h-4" />
                                    </div>
                                    <h4
                                        className="text-xs sm:text-sm font-black leading-snug"
                                        style={{ color: 'var(--site-text)' }}
                                    >
                                        {service.title}
                                    </h4>
                                </div>
                            </div>
                            <p
                                className="text-xs leading-relaxed mb-3 line-clamp-2"
                                style={{ color: 'var(--site-text-muted)' }}
                            >
                                {service.summary || service.description}
                            </p>
                            <div
                                className="flex items-center justify-between pt-2.5 border-t"
                                style={{ borderColor: 'var(--site-border)' }}
                            >
                                <span
                                    className="text-xs font-black tabular-nums"
                                    style={{ color: 'var(--site-primary-ink)' }}
                                >
                                    {formatPrice(service.price)}
                                </span>
                                <span
                                    className="inline-flex items-center gap-1 text-[11px] font-bold"
                                    style={{ color: 'var(--site-accent-ink)' }}
                                >
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>مشاهده جزئیات</span>
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
