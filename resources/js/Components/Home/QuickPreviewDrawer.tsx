import React, { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import {
    X,
    Headphones,
    Calendar,
    Copy,
    Check,
    ExternalLink,
    ArrowLeft,
    CheckCircle2,
    Smartphone,
    User,
    Clock,
} from 'lucide-react';
import {
    AcademyBookIcon,
    BroadcastWaveIcon,
    MentorshipArchIcon,
} from '@/Components/ui/StudioIcons';
import { formatPrice, toFa } from '@/lib/format';

export interface InspectedStudioItem {
    type: 'webinar' | 'product' | 'course' | 'service';
    data: any;
}

interface QuickPreviewDrawerProps {
    item: InspectedStudioItem | null;
    onClose: () => void;
    onRequestConsultation?: (defaultTopic?: string) => void;
}

export default function QuickPreviewDrawer({
    item,
    onClose,
    onRequestConsultation,
}: QuickPreviewDrawerProps) {
    const [copiedCode, setCopiedCode] = useState(false);
    const [activeSampleIndex, setActiveSampleIndex] = useState(0);

    useEffect(() => {
        setCopiedCode(false);
        setActiveSampleIndex(0);
    }, [item]);

    useEffect(() => {
        if (!item) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [item, onClose]);

    if (!item) return null;

    const { type, data } = item;

    const handleCopyRoomCode = (code: string) => {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
            navigator.clipboard.writeText(code).catch(() => undefined);
        }
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 2000);
    };

    const isPodcast =
        type === 'product' &&
        (data.deliveryType === 'in_app_podcast' || data.type === 'podcast');

    const chapters: any[] =
        type === 'product' && Array.isArray(data.chaptersOrEpisodes)
            ? data.chaptersOrEpisodes
            : [];
    const activeChapter = chapters[activeSampleIndex] || chapters[0] || null;

    return (
        <div
            className="fixed inset-0 z-[95] flex justify-end bg-black/55 backdrop-blur-xs animate-fade-in"
            dir="rtl"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-label="پیش‌نمایش سریع"
        >
            <div
                className="relative flex h-full w-full max-w-xl flex-col overflow-hidden border-r shadow-2xl"
                style={{
                    backgroundColor: 'var(--site-surface)',
                    borderColor: 'var(--site-border)',
                    color: 'var(--site-text)',
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Drawer Header */}
                <div
                    className="flex shrink-0 items-center justify-between gap-4 border-b px-6 py-4"
                    style={{
                        backgroundColor: 'var(--site-card)',
                        borderColor: 'var(--site-border)',
                    }}
                >
                    <div className="flex items-center gap-3 min-w-0">
                        <div
                            className="flex size-9 shrink-0 items-center justify-center rounded-xl border"
                            style={{
                                backgroundColor: 'var(--site-surface)',
                                borderColor: 'var(--site-border)',
                                color: 'var(--site-primary-ink)',
                            }}
                        >
                            {type === 'webinar' && <BroadcastWaveIcon className="size-4" />}
                            {type === 'product' &&
                                (isPodcast ? (
                                    <Headphones className="size-4" strokeWidth={1.6} />
                                ) : (
                                    <AcademyBookIcon className="size-4" />
                                ))}
                            {type === 'course' && <AcademyBookIcon className="size-4" />}
                            {type === 'service' && <MentorshipArchIcon className="size-4" />}
                        </div>
                        <div className="min-w-0">
                            <span className="block text-[11px] font-bold" style={{ color: 'var(--site-primary-ink)' }}>
                                {type === 'webinar' && 'پیش‌نمایش وبینار و کارگاه زنده'}
                                {type === 'product' &&
                                    (isPodcast
                                        ? 'پیش‌نمایش پادکست صوتی رادیو رشد'
                                        : 'پیش‌نمایش کتاب و محصول آموزشی')}
                                {type === 'course' && 'پیش‌نمایش دوره تخصصی و سرفصل‌ها'}
                                {type === 'service' && 'پیش‌نمایش خدمات کوچینگ و ارزیابی'}
                            </span>
                            <h3 className="line-clamp-1 text-sm font-black" style={{ color: 'var(--site-text)' }}>
                                {data.title}
                            </h3>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="بستن پنل پیش‌نمایش"
                        className="flex size-8 shrink-0 items-center justify-center rounded-xl border transition-colors cursor-pointer"
                        style={{
                            backgroundColor: 'var(--site-surface)',
                            borderColor: 'var(--site-border)',
                            color: 'var(--site-text-muted)',
                        }}
                    >
                        <X className="size-4" />
                    </button>
                </div>

                {/* Drawer Scrollable Body */}
                <div className="flex-1 space-y-6 overflow-y-auto p-6">
                    {/* Top Cover & Summary Card */}
                    <div
                        className="rounded-2xl border p-5"
                        style={{
                            backgroundColor: 'var(--site-card)',
                            borderColor: 'var(--site-border)',
                        }}
                    >
                        <div className="flex items-start gap-4">
                            {(data.image || data.thumbnail || data.poster) && (
                                <img
                                    src={data.image || data.thumbnail || data.poster}
                                    alt={data.title}
                                    referrerPolicy="no-referrer"
                                    className="size-20 shrink-0 rounded-xl border object-cover"
                                    style={{ borderColor: 'var(--site-border)' }}
                                />
                            )}
                            <div className="min-w-0 flex-1">
                                <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px] font-bold" style={{ color: 'var(--site-primary-ink)' }}>
                                    {type === 'webinar' && <span>{data.platformLabel || data.location}</span>}
                                    {type === 'product' && <span>{data.posterTag || data.type}</span>}
                                    {type === 'course' && (
                                        <span>{data.delivery_mode || (data.is_vip ? 'دوره حضوری / آنلاین' : 'آنلاین')}</span>
                                    )}
                                    {data.durationOrVolume && (
                                        <>
                                            <span aria-hidden="true" style={{ color: 'var(--site-text-muted)' }}>·</span>
                                            <span style={{ color: 'var(--site-text-muted)' }}>{data.durationOrVolume}</span>
                                        </>
                                    )}
                                </div>

                                <h2 className="mb-2 text-base font-black leading-snug sm:text-lg" style={{ color: 'var(--site-text)' }}>
                                    {data.title}
                                </h2>

                                <p className="text-xs leading-relaxed sm:text-sm" style={{ color: 'var(--site-text-muted)' }}>
                                    {data.description || data.summary || data.subtitle}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* WEBINAR SPECIFIC DETAILS */}
                    {type === 'webinar' && (
                        <div className="space-y-4">
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div
                                    className="rounded-2xl border p-4"
                                    style={{ backgroundColor: 'var(--site-card)', borderColor: 'var(--site-border)' }}
                                >
                                    <span className="mb-1 block text-[11px] font-bold" style={{ color: 'var(--site-text-muted)' }}>
                                        زمان برگزاری
                                    </span>
                                    <div className="flex items-center gap-2 text-xs font-black" style={{ color: 'var(--site-text)' }}>
                                        <Calendar className="size-4" style={{ color: 'var(--site-primary-ink)' }} />
                                        <span>{data.event_date}</span>
                                    </div>
                                </div>

                                <div
                                    className="rounded-2xl border p-4"
                                    style={{ backgroundColor: 'var(--site-card)', borderColor: 'var(--site-border)' }}
                                >
                                    <span className="mb-1 block text-[11px] font-bold" style={{ color: 'var(--site-text-muted)' }}>
                                        سخنران و مدرس جلسه
                                    </span>
                                    <div className="flex items-center gap-2 text-xs font-black" style={{ color: 'var(--site-text)' }}>
                                        <User className="size-4" style={{ color: 'var(--site-primary-ink)' }} />
                                        <span>{data.speaker || 'دکتر علیرضا بیدی'}</span>
                                    </div>
                                </div>
                            </div>

                            {data.roomCode && (
                                <div
                                    className="flex items-center justify-between gap-4 rounded-2xl border p-4"
                                    style={{
                                        backgroundColor: 'rgb(var(--site-primary-ink-rgb) / 0.08)',
                                        borderColor: 'rgb(var(--site-primary-ink-rgb) / 0.22)',
                                    }}
                                >
                                    <div>
                                        <span className="mb-0.5 block text-xs font-bold" style={{ color: 'var(--site-primary-ink)' }}>
                                            کد اتاق ورود سریع ({data.platformLabel})
                                        </span>
                                        <span className="text-xs" style={{ color: 'var(--site-text-muted)' }}>
                                            {data.accessHint || 'ورود مستقیم با کد اتاق'}
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleCopyRoomCode(data.roomCode)}
                                        className="inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 font-mono text-xs font-black transition-colors cursor-pointer"
                                        style={{
                                            backgroundColor: 'var(--site-surface)',
                                            borderColor: 'var(--site-border)',
                                            color: 'var(--site-text)',
                                        }}
                                    >
                                        <span>{data.roomCode}</span>
                                        {copiedCode ? (
                                            <Check className="size-3.5" style={{ color: 'var(--site-primary-ink)' }} />
                                        ) : (
                                            <Copy className="size-3.5" style={{ color: 'var(--site-text-muted)' }} />
                                        )}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* PRODUCT SPECIFIC SAMPLE READER / AUDIO PREVIEW */}
                    {type === 'product' && (
                        <div className="space-y-5">
                            {Array.isArray(data.highlights) && data.highlights.length > 0 && (
                                <div className="space-y-2">
                                    <h4 className="text-xs font-black" style={{ color: 'var(--site-text)' }}>
                                        ویژگی‌های کلیدی این محصول:
                                    </h4>
                                    <div className="grid gap-2">
                                        {data.highlights.map((hl: string, idx: number) => (
                                            <div
                                                key={idx}
                                                className="flex items-center gap-2.5 rounded-xl border p-2.5 text-xs"
                                                style={{
                                                    backgroundColor: 'var(--site-card)',
                                                    borderColor: 'var(--site-border)',
                                                    color: 'var(--site-text-muted)',
                                                }}
                                            >
                                                <CheckCircle2 className="size-4 shrink-0" style={{ color: 'var(--site-primary-ink)' }} />
                                                <span>{hl}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {chapters.length > 0 && activeChapter && (
                                <div
                                    className="overflow-hidden rounded-2xl border"
                                    style={{
                                        backgroundColor: 'var(--site-card)',
                                        borderColor: 'var(--site-border)',
                                    }}
                                >
                                    <div
                                        className="flex items-center justify-between gap-2 border-b px-4 py-3"
                                        style={{ borderColor: 'var(--site-border)' }}
                                    >
                                        <div className="flex items-center gap-2 text-xs font-black" style={{ color: 'var(--site-primary-ink)' }}>
                                            <AcademyBookIcon className="size-4" />
                                            <span>
                                                {isPodcast
                                                    ? 'پیش‌نمایش نمونه اپیزود رایگان'
                                                    : 'مطالعه نمونه رایگان فصل اول در همین صفحه'}
                                            </span>
                                        </div>
                                        <span className="text-[11px] font-bold" style={{ color: 'var(--site-text-muted)' }}>
                                            {activeChapter.durationOrPages}
                                        </span>
                                    </div>

                                    {chapters.length > 1 && (
                                        <div className="flex flex-wrap gap-1.5 px-4 pt-3">
                                            {chapters.map((ch: any, idx: number) => {
                                                const active = activeSampleIndex === idx;
                                                return (
                                                    <button
                                                        key={ch.id || idx}
                                                        type="button"
                                                        onClick={() => setActiveSampleIndex(idx)}
                                                        className="rounded-lg border px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer"
                                                        style={
                                                            active
                                                                ? {
                                                                      backgroundColor: 'var(--site-primary)',
                                                                      borderColor: 'var(--site-primary)',
                                                                      color: 'var(--site-primary-contrast)',
                                                                  }
                                                                : {
                                                                      backgroundColor: 'var(--site-surface)',
                                                                      borderColor: 'var(--site-border)',
                                                                      color: 'var(--site-text-muted)',
                                                                  }
                                                        }
                                                    >
                                                        بخش {toFa(ch.number || idx + 1)}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}

                                    <div className="space-y-3 p-4 sm:p-5">
                                        <h5 className="text-sm font-black" style={{ color: 'var(--site-text)' }}>
                                            {activeChapter.title}
                                        </h5>
                                        <p className="whitespace-pre-line text-xs leading-7 sm:text-sm" style={{ color: 'var(--site-text-muted)' }}>
                                            {activeChapter.contentOrTranscript}
                                        </p>
                                        {activeChapter.keyTakeaway && (
                                            <div
                                                className="rounded-xl border p-3 text-xs font-bold"
                                                style={{
                                                    backgroundColor: 'rgb(var(--site-primary-ink-rgb) / 0.08)',
                                                    borderColor: 'rgb(var(--site-primary-ink-rgb) / 0.22)',
                                                    color: 'var(--site-primary-ink)',
                                                }}
                                            >
                                                نکته کلیدی: {activeChapter.keyTakeaway}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* COURSE SPECIFIC SYLLABUS PREVIEW */}
                    {type === 'course' && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div
                                    className="rounded-2xl border p-3.5"
                                    style={{ backgroundColor: 'var(--site-card)', borderColor: 'var(--site-border)' }}
                                >
                                    <span className="mb-1 block text-[11px] font-bold" style={{ color: 'var(--site-text-muted)' }}>
                                        مدت و تعداد جلسات
                                    </span>
                                    <div className="flex items-center gap-1.5 text-xs font-black" style={{ color: 'var(--site-text)' }}>
                                        <Clock className="size-3.5" style={{ color: 'var(--site-primary-ink)' }} />
                                        <span>
                                            {data.duration || '۲۰ ساعت'} ·{' '}
                                            {toFa(data.lessons_count || 18)} جلسه
                                        </span>
                                    </div>
                                </div>
                                <div
                                    className="rounded-2xl border p-3.5"
                                    style={{ backgroundColor: 'var(--site-card)', borderColor: 'var(--site-border)' }}
                                >
                                    <span className="mb-1 block text-[11px] font-bold" style={{ color: 'var(--site-text-muted)' }}>
                                        تیم مدرسین دوره
                                    </span>
                                    <div className="line-clamp-1 text-xs font-black" style={{ color: 'var(--site-text)' }}>
                                        {typeof data.instructor === 'string'
                                            ? data.instructor
                                            : data.instructor?.name ||
                                              data.instructor?.user?.name ||
                                              'دکتر علیرضا بیدی و اساتید رشد'}
                                    </div>
                                </div>
                            </div>

                            {Array.isArray(data.modules) && data.modules.length > 0 && (
                                <div className="space-y-2.5">
                                    <h4 className="text-xs font-black" style={{ color: 'var(--site-text)' }}>
                                        سرفصل‌های تخصصی دوره:
                                    </h4>
                                    {data.modules.map((mod: any) => (
                                        <div
                                            key={mod.id}
                                            className="rounded-2xl border p-3.5"
                                            style={{ backgroundColor: 'var(--site-card)', borderColor: 'var(--site-border)' }}
                                        >
                                            <div className="mb-1 text-xs font-black" style={{ color: 'var(--site-text)' }}>
                                                {mod.title}
                                            </div>
                                            {mod.instructorName && (
                                                <div className="text-[11px] font-bold" style={{ color: 'var(--site-primary-ink)' }}>
                                                    مدرس: {mod.instructorName} ({mod.instructorRole})
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* SERVICE SPECIFIC FEATURES */}
                    {type === 'service' && Array.isArray(data.features) && (
                        <div className="space-y-2.5">
                            <h4 className="text-xs font-black" style={{ color: 'var(--site-text)' }}>
                                خدمات و خروجی‌های این جلسه:
                            </h4>
                            {data.features.map((feat: string, idx: number) => (
                                <div
                                    key={idx}
                                    className="flex items-center gap-2.5 rounded-2xl border p-3 text-xs font-bold"
                                    style={{
                                        backgroundColor: 'var(--site-card)',
                                        borderColor: 'var(--site-border)',
                                        color: 'var(--site-text)',
                                    }}
                                >
                                    <CheckCircle2 className="size-4 shrink-0" style={{ color: 'var(--site-primary-ink)' }} />
                                    <span>{feat}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Drawer Sticky Footer Actions */}
                <div
                    className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t p-5"
                    style={{
                        backgroundColor: 'var(--site-card)',
                        borderColor: 'var(--site-border)',
                    }}
                >
                    <div>
                        <span className="block text-[11px]" style={{ color: 'var(--site-text-muted)' }}>
                            هزینه ثبت‌نام / تهیه:
                        </span>
                        <span className="text-base font-black tabular-nums" style={{ color: 'var(--site-primary-ink)' }}>
                            {formatPrice(data.discount_price ?? data.price)}
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        {type === 'webinar' && (
                            <>
                                <Link
                                    href={`/events/${data.slug}`}
                                    className="rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors"
                                    style={{
                                        backgroundColor: 'var(--site-surface)',
                                        borderColor: 'var(--site-border)',
                                        color: 'var(--site-text)',
                                    }}
                                >
                                    صفحه کامل وبینار
                                </Link>
                                {data.live_url && (
                                    <a
                                        href={data.live_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-black transition hover:opacity-90"
                                        style={{
                                            backgroundColor: 'var(--site-primary)',
                                            color: 'var(--site-primary-contrast)',
                                        }}
                                    >
                                        <span>ورود مستقیم به کلاس</span>
                                        <ExternalLink className="size-3.5" />
                                    </a>
                                )}
                            </>
                        )}

                        {type === 'product' && (
                            <>
                                <Link
                                    href="/mobile-app"
                                    className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-colors"
                                    style={{
                                        backgroundColor: 'var(--site-surface)',
                                        borderColor: 'var(--site-border)',
                                        color: 'var(--site-text)',
                                    }}
                                >
                                    <Smartphone className="size-3.5" style={{ color: 'var(--site-primary-ink)' }} />
                                    <span>باز کردن در اپ</span>
                                </Link>
                                <Link
                                    href={`/shop/${data.slug || data.id}`}
                                    className="inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-black transition hover:opacity-90"
                                    style={{
                                        backgroundColor: 'var(--site-primary)',
                                        color: 'var(--site-primary-contrast)',
                                    }}
                                >
                                    <span>مشاهده کامل و خرید</span>
                                    <ArrowLeft className="size-3.5" />
                                </Link>
                            </>
                        )}

                        {type === 'course' && (
                            <>
                                {onRequestConsultation && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            onClose();
                                            onRequestConsultation('راهنمایی ثبت‌نام در دوره‌ها');
                                        }}
                                        className="rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-colors cursor-pointer"
                                        style={{
                                            backgroundColor: 'var(--site-surface)',
                                            borderColor: 'var(--site-border)',
                                            color: 'var(--site-text)',
                                        }}
                                    >
                                        مشاوره رایگان دوره
                                    </button>
                                )}
                                <Link
                                    href={`/courses/${data.slug || data.id}`}
                                    className="inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-black transition hover:opacity-90"
                                    style={{
                                        backgroundColor: 'var(--site-primary)',
                                        color: 'var(--site-primary-contrast)',
                                    }}
                                >
                                    <span>صفحه دوره و ثبت‌نام</span>
                                    <ArrowLeft className="size-3.5" />
                                </Link>
                            </>
                        )}

                        {type === 'service' && (
                            <>
                                <Link
                                    href={`/services/${data.slug || 'talent-assessment'}`}
                                    className="rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-colors"
                                    style={{
                                        backgroundColor: 'var(--site-surface)',
                                        borderColor: 'var(--site-border)',
                                        color: 'var(--site-text)',
                                    }}
                                >
                                    صفحه خدمت
                                </Link>
                                {onRequestConsultation && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            onClose();
                                            onRequestConsultation('استعدادسنجی و نقشه راه نوجوان');
                                        }}
                                        className="inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-black transition hover:opacity-90 cursor-pointer"
                                        style={{
                                            backgroundColor: 'var(--site-primary)',
                                            color: 'var(--site-primary-contrast)',
                                        }}
                                    >
                                        <span>رزرو جلسه رایگان</span>
                                        <ArrowLeft className="size-3.5" />
                                    </button>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
