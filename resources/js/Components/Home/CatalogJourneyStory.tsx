import React, { useMemo, useState } from 'react';
import { Link } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowLeft,
    ArrowRight,
    Check,
} from 'lucide-react';
import {
    CATALOG_JOURNEY_STATIONS,
    CATALOG_PROGRAM_LINK_LABEL,
    CATALOG_SECTION_TITLE,
    CATALOG_TO_PROGRAM_CLARIFICATION,
    WHERE_AM_I_CARD_TITLE,
    WHERE_AM_I_CTA_HREF,
    WHERE_AM_I_CTA_LABEL,
    WHERE_AM_I_DISCLAIMER,
    WHERE_AM_I_INPUTS,
    resolveWhereAmIFunnelState,
    type CatalogJourneyStation,
    type WhereAmIInputId,
} from '@/lib/catalogJourney';
import { toFa } from '@/lib/format';

interface Props {
    onScrollToCurriculum: () => void;
}

const STATION_SCENE_IMAGES: Record<number, { src: string; figureCode: string; caption: string }> = {
    0: {
        src: '/src/assets/images/welcome_studio_sanctuary_1794570210808.jpg',
        figureCode: 'ایستگاه ۰۰',
        caption: 'نقطه مکث و گفت‌وگوی آغازین پیش از ورود به کارگاه‌ها',
    },
    1: {
        src: '/src/assets/images/cinema_scene_talent_1794416101826.jpg',
        figureCode: 'ایستگاه ۰۱',
        caption: 'کشف رغبت‌ها و استعدادهای پنهان در تمرین‌های مشاهده‌گرانه',
    },
    2: {
        src: '/src/assets/images/studio_book_journal_1794427664605.jpg',
        figureCode: 'ایستگاه ۰۲',
        caption: 'طراحی سیستم عادت، نظم شخصی و دفترچه تعهد عادت‌های پایدار',
    },
    3: {
        src: '/src/assets/images/roshd_hero_teens_project_1794706307149.jpg',
        figureCode: 'ایستگاه ۰۳',
        caption: 'تمرین گفتگو، حل تعارض و کار تیمی روی میز کارگاه',
    },
    4: {
        src: '/src/assets/images/cinema_scene_future_1794416103666.jpg',
        figureCode: 'ایستگاه ۰۴',
        caption: 'سواد دیجیتال و بهره‌گیری خلاقانه از ابزارهای هوش مصنوعی',
    },
    5: {
        src: '/src/assets/images/studio_coaching_cards_1794427667971.jpg',
        figureCode: 'ایستگاه ۰۵',
        caption: 'ساخت هویت حرفه‌ای، رزومه مهارتی و پورتفولیوی اولیه',
    },
    6: {
        src: '/src/assets/images/editorial_workshop_makers_1794744643319.jpg',
        figureCode: 'ایستگاه ۰۶',
        caption: 'کشف مسئله واقعی، ساخت نمونه اولیه محصول و اعتبارسنجی',
    },
    7: {
        src: '/src/assets/images/editorial_teen_pitch_showcase_1794744645567.jpg',
        figureCode: 'ایستگاه ۰۷',
        caption: 'ارائه نهایی پروژه و ترسیم نقشه آینده در حضور خانواده و منتورها',
    },
};

export default function CatalogJourneyStory({ onScrollToCurriculum }: Props) {
    const [selectedStationId, setSelectedStationId] = useState<string>(CATALOG_JOURNEY_STATIONS[0].id);
    const [selectedInputs, setSelectedInputs] = useState<WhereAmIInputId[]>(['interests', 'strengths']);

    const activeStationIndex = useMemo(() => {
        const idx = CATALOG_JOURNEY_STATIONS.findIndex((s) => s.id === selectedStationId);
        return idx >= 0 ? idx : 0;
    }, [selectedStationId]);

    const activeStation: CatalogJourneyStation = CATALOG_JOURNEY_STATIONS[activeStationIndex];

    const funnelState = useMemo(
        () => resolveWhereAmIFunnelState(selectedInputs),
        [selectedInputs]
    );

    const toggleWhereAmIInput = (id: WhereAmIInputId) => {
        setSelectedInputs((prev) => {
            if (prev.includes(id)) {
                return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
            }
            return [...prev, id];
        });
    };

    const goToRelativeStation = (delta: number) => {
        const nextIdx = (activeStationIndex + delta + CATALOG_JOURNEY_STATIONS.length) % CATALOG_JOURNEY_STATIONS.length;
        setSelectedStationId(CATALOG_JOURNEY_STATIONS[nextIdx].id);
    };

    const activeMedia =
        STATION_SCENE_IMAGES[activeStation.stationNumber] || STATION_SCENE_IMAGES[6];

    return (
        <section
            id="catalog-journey"
            data-testid="catalog-journey-section"
            className="catalog-paper-grain relative overflow-hidden border-b py-16 lg:py-28"
            style={{
                background:
                    'radial-gradient(circle at 82% 18%, rgba(201, 101, 43, 0.14) 0%, transparent 44%), radial-gradient(circle at 18% 72%, rgba(31, 102, 71, 0.28) 0%, transparent 52%), linear-gradient(180deg, #061C14 0%, #0B2F22 40%, #114230 76%, #082319 100%)',
                borderColor: 'rgba(200, 154, 84, 0.35)',
            }}
        >
            {/* Subtle Architectural Hill Contours in Background */}
            <svg
                viewBox="0 0 1440 720"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 size-full opacity-45"
                aria-hidden="true"
            >
                <path
                    d="M0 220 Q 380 140, 760 205 T 1440 165 L 1440 720 L 0 720 Z"
                    fill="#15543A"
                    fillOpacity="0.4"
                />
                <path
                    d="M0 220 Q 380 140, 760 205 T 1440 165"
                    fill="none"
                    stroke="#C89A54"
                    strokeOpacity="0.22"
                    strokeWidth="1.1"
                />
                <path
                    d="M0 410 Q 460 330, 920 395 T 1440 355 L 1440 720 L 0 720 Z"
                    fill="#0B2F22"
                    fillOpacity="0.74"
                />
            </svg>

            <div className="container-site relative z-10 space-y-14 lg:space-y-20">
                {/* ── Editorial Header & Architectural Cross-Reference Note ── */}
                <div className="grid gap-8 border-b pb-8 lg:grid-cols-12 lg:items-end" style={{ borderColor: 'rgba(200, 154, 84, 0.26)' }}>
                    <div className="space-y-3.5 lg:col-span-7">
                        <div className="flex items-center gap-2.5 text-xs font-bold tracking-wide" style={{ color: '#E2BC7D' }}>
                            <span
                                className="inline-block h-[2px] w-7"
                                style={{ backgroundColor: '#C9652B' }}
                                aria-hidden="true"
                            />
                            <span>فصل اول روایت · مسیر رشد در ۸ ایستگاه</span>
                        </div>

                        <h2
                            className="catalog-on-emerald-heading font-black tracking-tight"
                            style={{
                                fontSize: 'clamp(1.75rem, 3.1vw, 2.85rem)',
                                lineHeight: 1.24,
                                color: '#FFF5D9',
                                textWrap: 'balance',
                            }}
                        >
                            {CATALOG_SECTION_TITLE}
                        </h2>

                        <p className="max-w-2xl text-sm leading-8 sm:text-base" style={{ color: '#DCE6DF' }}>
                            مسیر رشد نوجوان یک جدول خشک درسی نیست؛ سفری پیوسته از مکث و خودشناسی تا ساخت عادت، تجربه کارگاهی و دفاع از پروژه واقعی است.
                        </p>
                    </div>

                    {/* Clean Unboxed Editorial Cross-Reference */}
                    <div
                        data-testid="catalog-curriculum-separation-note"
                        className="space-y-3 border-r pr-5 lg:col-span-5"
                        style={{ borderColor: 'rgba(201, 101, 43, 0.65)' }}
                    >
                        <p className="text-xs leading-7 sm:text-sm" style={{ color: '#DCE6DF' }}>
                            {CATALOG_TO_PROGRAM_CLARIFICATION}
                        </p>
                        <button
                            type="button"
                            data-testid="catalog-scroll-to-curriculum-btn"
                            onClick={onScrollToCurriculum}
                            className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 text-xs font-black underline decoration-[#C9652B] underline-offset-8 transition hover:opacity-85"
                            style={{ color: '#E2BC7D' }}
                        >
                            <span>{CATALOG_PROGRAM_LINK_LABEL}</span>
                            <ArrowDown className="size-3.5" style={{ color: '#C9652B' }} strokeWidth={2} aria-hidden />
                        </button>
                    </div>
                </div>

                {/* ═══════════════════════════════════════════════════════════════════════
                    8-STATION S-CURVE HORIZON RAIL + ASYMMETRIC PHOTO-EDITORIAL SPREAD
                   ═══════════════════════════════════════════════════════════════════════ */}
                <div className="space-y-10">
                    {/* ── DESKTOP (>= lg): Clean Architectural S-Curve Horizon Rail (No Boxy Card Clones) ── */}
                    <div className="hidden lg:block">
                        <div className="relative pt-3 pb-2">
                            <svg
                                viewBox="0 0 1200 64"
                                preserveAspectRatio="none"
                                className="pointer-events-none absolute top-6 right-[5%] left-[5%] h-12 w-[90%]"
                                aria-hidden="true"
                            >
                                <path
                                    d="M 1200 28 C 1020 6, 860 50, 680 26 C 500 4, 340 50, 160 26 C 90 16, 40 24, 0 28"
                                    fill="none"
                                    stroke="rgba(200, 154, 84, 0.22)"
                                    strokeWidth="6"
                                    strokeLinecap="round"
                                />
                                <path
                                    d="M 1200 28 C 1020 6, 860 50, 680 26 C 500 4, 340 50, 160 26 C 90 16, 40 24, 0 28"
                                    fill="none"
                                    stroke="#C9652B"
                                    strokeWidth="2"
                                    strokeDasharray="7 6"
                                    strokeLinecap="round"
                                />
                            </svg>

                            <div className="grid grid-cols-8 gap-2">
                                {CATALOG_JOURNEY_STATIONS.map((station, idx) => {
                                    const isActive = station.id === activeStation.id;
                                    const isPast = idx < activeStationIndex;
                                    const waveOffset = idx % 2 === 1 ? 'translate-y-2' : '-translate-y-1';

                                    return (
                                        <div
                                            key={station.id}
                                            className={`relative flex flex-col items-center text-center transition-transform duration-200 ${waveOffset}`}
                                        >
                                            <button
                                                type="button"
                                                data-testid={`catalog-station-btn-${station.stationNumber}`}
                                                onClick={() => setSelectedStationId(station.id)}
                                                aria-pressed={isActive}
                                                aria-label={`ایستگاه ${station.badgeLabel}: ${station.title}`}
                                                className="group flex cursor-pointer flex-col items-center focus-visible:outline-none"
                                            >
                                                <span
                                                    className="relative z-10 flex size-12 shrink-0 items-center justify-center rounded-full text-sm font-black tabular-nums transition-transform duration-200 group-hover:scale-105"
                                                    style={
                                                        isActive
                                                            ? {
                                                                  background:
                                                                      'linear-gradient(135deg, #D56E33 0%, #C9652B 100%)',
                                                                  border: '2px solid #FFF5D9',
                                                                  color: '#FFF5D9',
                                                                  boxShadow:
                                                                      '0 0 0 4px rgba(201, 101, 43, 0.28), 0 12px 24px -6px rgba(3, 12, 8, 0.9)',
                                                                  transform: 'scale(1.12)',
                                                              }
                                                            : isPast
                                                              ? {
                                                                    backgroundColor: '#15543A',
                                                                    border: '1.5px solid #C89A54',
                                                                    color: '#FFF5D9',
                                                                }
                                                              : {
                                                                    backgroundColor: '#082319',
                                                                    border: '1px solid rgba(200, 154, 84, 0.5)',
                                                                    color: '#E2BC7D',
                                                                }
                                                    }
                                                >
                                                    {station.badgeLabel}
                                                </span>

                                                <span
                                                    className="mt-2.5 text-[11px] font-bold"
                                                    style={{
                                                        color: isActive ? '#E2BC7D' : '#8FA398',
                                                    }}
                                                >
                                                    ایستگاه {station.badgeLabel}
                                                </span>

                                                <span
                                                    className="mt-0.5 text-xs font-black transition-colors"
                                                    style={{
                                                        color: isActive ? '#FFF5D9' : '#DCE6DF',
                                                    }}
                                                >
                                                    {station.title}
                                                </span>

                                                <span
                                                    className="mt-1.5 h-[2px] w-7 transition-opacity"
                                                    style={{
                                                        backgroundColor: '#C9652B',
                                                        opacity: isActive ? 1 : 0,
                                                    }}
                                                    aria-hidden="true"
                                                />
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* ── MOBILE (< lg): Compact Connected Station Rail ── */}
                    <div
                        data-testid="catalog-mobile-s-road"
                        className="relative lg:hidden"
                    >
                        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                            {CATALOG_JOURNEY_STATIONS.map((station) => {
                                const isActive = station.id === activeStation.id;
                                return (
                                    <button
                                        key={station.id}
                                        type="button"
                                        data-testid={`catalog-station-btn-${station.stationNumber}`}
                                        onClick={() => setSelectedStationId(station.id)}
                                        aria-pressed={isActive}
                                        aria-label={`ایستگاه ${station.badgeLabel}: ${station.title}`}
                                        className="flex min-h-[58px] cursor-pointer flex-col items-center justify-center rounded-xl px-1.5 py-2 text-center transition-all"
                                        style={
                                            isActive
                                                ? {
                                                      backgroundColor: '#C9652B',
                                                      border: '1.5px solid #FFF5D9',
                                                      color: '#FFF5D9',
                                                  }
                                                : {
                                                      backgroundColor: 'rgba(11, 47, 34, 0.72)',
                                                      border: '1px solid rgba(200, 154, 84, 0.32)',
                                                      color: '#FFF5D9',
                                                  }
                                        }
                                    >
                                        <span className="text-xs font-black tabular-nums">
                                            {station.badgeLabel}
                                        </span>
                                        <span className="mt-0.5 truncate text-[11px] font-bold">
                                            {station.title}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* ── Active Station Asymmetric Editorial Spread ── */}
                    <div
                        data-testid="catalog-active-station-detail"
                        className="grid items-stretch gap-8 pt-2 lg:grid-cols-12 lg:gap-12"
                    >
                        {/* Right Editorial Story Column (7 Cols) */}
                        <div className="flex flex-col justify-between space-y-6 lg:col-span-7">
                            <div className="space-y-4">
                                <div
                                    className="flex flex-wrap items-center gap-2.5 text-xs font-bold"
                                    style={{ color: '#E2BC7D' }}
                                >
                                    <span className="font-black tabular-nums" style={{ color: '#C9652B' }}>
                                        ایستگاه {activeStation.badgeLabel} از ۰۷
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span>{activeStation.relatedPhaseHint}</span>
                                </div>

                                <h3
                                    className="catalog-on-emerald-heading font-black"
                                    style={{
                                        fontSize: 'clamp(1.5rem, 2.5vw, 2.25rem)',
                                        lineHeight: 1.28,
                                        color: '#FFF5D9',
                                    }}
                                >
                                    {activeStation.title}
                                </h3>

                                {/* Editorial Pull-Quote Question */}
                                <blockquote
                                    className="border-y py-3.5 text-sm font-bold sm:text-base"
                                    style={{
                                        borderColor: 'rgba(200, 154, 84, 0.32)',
                                        color: '#E2BC7D',
                                    }}
                                >
                                    پرسش محوری این ایستگاه: «{activeStation.reflectionPrompt}»
                                </blockquote>

                                <p className="text-sm leading-8 sm:text-base" style={{ color: '#DCE6DF' }}>
                                    {activeStation.subtitle}
                                </p>
                            </div>

                            {/* Single Warm Archival Paper Output Slip + Station Navigation */}
                            <div className="space-y-4 pt-2">
                                <div
                                    className="catalog-cream-arch-panel flex flex-col justify-between gap-2 rounded-xl px-5 py-4 sm:flex-row sm:items-center"
                                    style={{ borderColor: 'rgba(200, 154, 84, 0.68)' }}
                                >
                                    <div>
                                        <div className="text-[11px] font-bold" style={{ color: '#9E4718' }}>
                                            دست‌آورد و خروجی ملموس نوجوان در این ایستگاه
                                        </div>
                                        <div className="mt-0.5 text-sm font-black sm:text-base" style={{ color: '#0B2F22' }}>
                                            {activeStation.outputCue}
                                        </div>
                                    </div>
                                    <span
                                        className="text-xs font-bold whitespace-nowrap"
                                        style={{ color: '#15543A' }}
                                    >
                                        ثبت در پرونده رشد
                                    </span>
                                </div>

                                <div className="flex items-center justify-between gap-3 pt-1">
                                    <div className="text-xs font-bold" style={{ color: '#C9BFA8' }}>
                                        حرکت در ایستگاه‌های سفر:
                                    </div>
                                    <div className="flex items-center gap-2.5">
                                        <button
                                            type="button"
                                            onClick={() => goToRelativeStation(-1)}
                                            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-black transition hover:bg-white/10"
                                            style={{
                                                borderColor: 'rgba(200, 154, 84, 0.48)',
                                                color: '#FFF5D9',
                                            }}
                                        >
                                            <ArrowRight className="size-3.5" strokeWidth={1.8} aria-hidden />
                                            <span>ایستگاه قبلی</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => goToRelativeStation(1)}
                                            className="roshd-btn-primary inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-black"
                                        >
                                            <span>ایستگاه بعدی</span>
                                            <ArrowLeft className="size-3.5" strokeWidth={1.8} aria-hidden />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Left Framed Studio Photograph Column (5 Cols) */}
                        <div className="lg:col-span-5">
                            <figure
                                className="catalog-arch-frame relative h-full min-h-[260px] overflow-hidden"
                                style={{
                                    backgroundColor: '#061C14',
                                    border: '1.5px solid rgba(200, 154, 84, 0.68)',
                                    boxShadow: '0 24px 52px -16px rgba(3, 12, 8, 0.85)',
                                }}
                            >
                                <img
                                    src={activeMedia.src}
                                    alt={activeStation.title}
                                    referrerPolicy="no-referrer"
                                    className="size-full object-cover object-center transition-all duration-500"
                                />
                                <div
                                    className="pointer-events-none absolute inset-0"
                                    style={{
                                        background:
                                            'linear-gradient(180deg, transparent 42%, rgba(6, 28, 20, 0.9) 100%)',
                                    }}
                                    aria-hidden="true"
                                />
                                <figcaption className="absolute inset-x-4 bottom-3.5 flex items-center justify-between gap-2 text-xs">
                                    <span className="font-bold" style={{ color: '#FFF5D9' }}>
                                        {activeMedia.caption}
                                    </span>
                                    <span className="shrink-0 font-black tabular-nums" style={{ color: '#E2BC7D' }}>
                                        {activeMedia.figureCode}
                                    </span>
                                </figcaption>
                            </figure>
                        </div>
                    </div>
                </div>

                {/* ═══════════════════════════════════════════════════════════════════════
                    «من کجای مسیرم؟» EDITORIAL SELF-DISCOVERY LEDGER (No 2x2 Box Clones)
                   ═══════════════════════════════════════════════════════════════════════ */}
                <div
                    id="where-am-i-card"
                    data-testid="where-am-i-card"
                    className="border-t pt-12 lg:pt-16"
                    style={{ borderColor: 'rgba(200, 154, 84, 0.32)' }}
                >
                    <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
                        {/* Right Column (6 Cols): Editorial Hairline Index of 4 Self-Discovery Dimensions */}
                        <div className="space-y-6 lg:col-span-6">
                            <div className="space-y-2.5">
                                <div className="flex items-center gap-2 text-xs font-bold" style={{ color: '#E2BC7D' }}>
                                    <span
                                        className="inline-block h-[2px] w-6"
                                        style={{ backgroundColor: '#C9652B' }}
                                        aria-hidden="true"
                                    />
                                    <span>قطب‌نمای تعاملی خودسنجی اولیه</span>
                                </div>

                                <h3
                                    className="catalog-on-emerald-heading font-black"
                                    style={{ fontSize: 'clamp(1.55rem, 2.6vw, 2.3rem)', color: '#FFF5D9' }}
                                    aria-label={WHERE_AM_I_CARD_TITLE}
                                >
                                    <span style={{ color: '#FFF5D9' }}>من کجای </span>
                                    <span style={{ color: '#E2BC7D' }}>مسیرم؟</span>
                                </h3>

                                <p className="text-xs leading-7 sm:text-sm" style={{ color: '#DCE6DF' }}>
                                    ابعاد زیر را روشن یا خاموش کنید تا ببینید چگونه در کارگاه‌های مرکز رشد، شناخت اولیه نوجوان به فرضیه مسیر و پروژه واقعی تبدیل می‌شود:
                                </p>
                            </div>

                            {/* 4-Row Architectural Hairline Ledger (Zero Boxy Card Clones) */}
                            <div
                                className="divide-y border-y"
                                style={{
                                    borderColor: 'rgba(200, 154, 84, 0.32)',
                                }}
                            >
                                {WHERE_AM_I_INPUTS.map((inputItem, idx) => {
                                    const isSelected = selectedInputs.includes(inputItem.id);
                                    return (
                                        <button
                                            key={inputItem.id}
                                            type="button"
                                            data-testid={`where-am-i-input-${inputItem.id}`}
                                            aria-pressed={isSelected}
                                            onClick={() => toggleWhereAmIInput(inputItem.id)}
                                            className="flex w-full cursor-pointer items-start justify-between gap-4 py-4 px-3 text-right transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9652B]"
                                            style={{
                                                backgroundColor: isSelected
                                                    ? 'rgba(21, 84, 58, 0.48)'
                                                    : 'transparent',
                                                borderColor: 'rgba(200, 154, 84, 0.24)',
                                            }}
                                        >
                                            <div className="flex items-start gap-3.5">
                                                <span
                                                    className="mt-0.5 text-sm font-black tabular-nums"
                                                    style={{
                                                        color: isSelected ? '#C9652B' : '#8FA398',
                                                    }}
                                                >
                                                    ۰{toFa(idx + 1)}
                                                </span>
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2.5">
                                                        <span
                                                            className="text-sm font-black sm:text-base"
                                                            style={{ color: '#FFF5D9' }}
                                                        >
                                                            {inputItem.title}
                                                        </span>
                                                        <span
                                                            className="text-[11px] font-bold"
                                                            style={{ color: '#E2BC7D' }}
                                                        >
                                                            · {inputItem.sampleCue}
                                                        </span>
                                                    </div>
                                                    <p
                                                        className="text-xs leading-6"
                                                        style={{ color: '#C9BFA8' }}
                                                    >
                                                        {inputItem.promptHint}
                                                    </p>
                                                </div>
                                            </div>

                                            <span
                                                className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-md border transition-colors"
                                                style={
                                                    isSelected
                                                        ? {
                                                              backgroundColor: '#C9652B',
                                                              borderColor: '#FFF5D9',
                                                              color: '#FFF5D9',
                                                          }
                                                        : {
                                                              backgroundColor: 'transparent',
                                                              borderColor: 'rgba(200, 154, 84, 0.45)',
                                                              color: 'transparent',
                                                          }
                                                }
                                                aria-hidden="true"
                                            >
                                                <Check className="size-3.5" strokeWidth={3} />
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Left Column (6 Cols): Warm Archival Paper Synthesis Sheet (Controlled <=25% Cream Surface) */}
                        <div
                            data-testid="where-am-i-funnel-map"
                            className="catalog-cream-arch-panel space-y-5 rounded-2xl p-5 sm:p-7 lg:col-span-6"
                        >
                            <div
                                className="flex flex-wrap items-center justify-between gap-2 border-b pb-3.5"
                                style={{ borderColor: 'rgba(200, 154, 84, 0.45)' }}
                            >
                                <span className="text-xs font-black sm:text-sm" style={{ color: '#0B2F22' }}>
                                    پرونده تحلیلی مسیر بر اساس ابعاد انتخاب‌شده
                                </span>
                                <span className="text-xs font-black tabular-nums" style={{ color: '#9E4718' }}>
                                    {toFa(funnelState.activeInputIds.length)} از ۴ بُعد فعال
                                </span>
                            </div>

                            {/* 3-Step Synthesis Flow with Clean Editorial Dividers */}
                            <div
                                className="grid gap-4 border-b pb-4 sm:grid-cols-2"
                                style={{ borderColor: 'rgba(200, 154, 84, 0.38)' }}
                            >
                                <div data-testid="funnel-stage-1" className="space-y-1">
                                    <div className="flex items-center justify-between text-xs font-bold" style={{ color: '#9E4718' }}>
                                        <span>۱. {funnelState.stages[0].title}</span>
                                        <span className="tabular-nums">{toFa(funnelState.stages[0].intensityPct)}٪</span>
                                    </div>
                                    <p className="text-xs font-black leading-6" style={{ color: '#0B2F22' }}>
                                        {funnelState.stages[0].subtitle}
                                    </p>
                                </div>

                                <div
                                    data-testid="funnel-stage-2"
                                    className="space-y-1 sm:border-r sm:pr-4"
                                    style={{ borderColor: 'rgba(200, 154, 84, 0.38)' }}
                                >
                                    <div className="flex items-center justify-between text-xs font-bold" style={{ color: '#15543A' }}>
                                        <span>۲. {funnelState.stages[1].title}</span>
                                        <span className="tabular-nums">{toFa(funnelState.stages[1].intensityPct)}٪</span>
                                    </div>
                                    <div className="text-xs font-black leading-6" style={{ color: '#0B2F22' }}>
                                        {funnelState.hypothesisTitle}
                                    </div>
                                </div>
                            </div>

                            {/* Stage 3: Possible Paths Ledger */}
                            <div data-testid="funnel-stage-3" className="space-y-3">
                                <div className="flex items-center justify-between text-xs font-black" style={{ color: '#0B2F22' }}>
                                    <span>۳. {funnelState.stages[2].title}</span>
                                    <span className="tabular-nums" style={{ color: '#9E4718' }}>
                                        آمادگی مسیر: {toFa(funnelState.stages[2].intensityPct)}٪
                                    </span>
                                </div>

                                <div
                                    className="divide-y border-y"
                                    style={{ borderColor: 'rgba(200, 154, 84, 0.42)' }}
                                    data-testid="where-am-i-possible-paths"
                                >
                                    {funnelState.possiblePaths.map((path) => (
                                        <div key={path.id} className="py-3">
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="text-xs font-black sm:text-sm" style={{ color: '#0B2F22' }}>
                                                    {path.title}
                                                </div>
                                                <span
                                                    className="shrink-0 text-xs font-black tabular-nums"
                                                    style={{ color: '#C9652B' }}
                                                >
                                                    تطابق {toFa(path.matchStrengthPct ?? 75)}٪
                                                </span>
                                            </div>
                                            <p className="mt-1 text-xs leading-6" style={{ color: '#2C4436' }}>
                                                {path.focusSummary}
                                            </p>
                                            <div className="mt-1 text-[11px] font-bold" style={{ color: '#15543A' }}>
                                                {path.startingStageHint}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2 pt-1">
                                <Link
                                    href={WHERE_AM_I_CTA_HREF}
                                    data-testid="where-am-i-discover-cta"
                                    className="roshd-btn-primary flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-black sm:text-sm"
                                >
                                    <span>{WHERE_AM_I_CTA_LABEL}</span>
                                    <ArrowLeft className="size-4" strokeWidth={1.85} aria-hidden />
                                </Link>
                                <p
                                    data-testid="where-am-i-disclaimer"
                                    className="text-center text-[11px] font-bold"
                                    style={{ color: '#2C4436' }}
                                >
                                    {WHERE_AM_I_DISCLAIMER}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
