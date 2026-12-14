import { Link, usePage } from '@inertiajs/react';
import BrandLogo from '@/Components/BrandLogo';
import ThemeToggle from '@/Components/ThemeToggle';
import {
    ArrowLeft,
    CheckCircle2,
    ShieldCheck,
} from 'lucide-react';
import {
    GoalFocusIcon,
    RoshdMonogramMark,
    TalentCompassIcon,
} from '@/Components/ui/StudioIcons';
import type { PropsWithChildren } from 'react';
import type { PageProps } from '@/types';

const defaultJourneyStations = ['شناخت', 'کشف', 'تجربه', 'مهارت', 'تصمیم', 'اجرا', 'استقلال'];
const defaultTrustItems = [
    'روش اختصاصی طراحی مسیر رشد',
    'کوچینگ تخصصی ۱ به ۱',
    'پشتیبانی مستمر خانواده‌ها',
];

export default function Guest({ children }: PropsWithChildren) {
    const { pageContent } = usePage<PageProps>().props;
    const fields = pageContent?.fields ?? {};
    const value = (key: string, fallback: string) => {
        const raw = fields[key]?.value;
        return raw && raw.trim() ? raw.trim() : fallback;
    };

    const panelKicker = value('panel_kicker', 'مسیر رشد، از همین‌جا آغاز می‌شود');
    const panelTitle = value('panel_title', 'هر نوجوان یک مسیر دارد؛');
    const panelTitleAccent = value('panel_title_accent', 'ما آن را کشف می‌کنیم.');
    const panelDescription = value('panel_description', 'از شناخت استعدادها تا طراحی مسیر، آموزش مهارت‌های آینده و همراهی تا استقلال؛ تمام مسیر با برنامه‌ای شخصی‌سازی‌شده برای فرزند شما.');
    const journeyLabel = value('journey_label', 'هفت ایستگاه سفر رشد');
    const journeyStations = value('journey_stations', defaultJourneyStations.join('،'))
        .split(/[,،\n]+/)
        .map((station) => station.trim())
        .filter(Boolean);
    const trustItems = [value('trust_1', defaultTrustItems[0]), value('trust_2', defaultTrustItems[1]), value('trust_3', defaultTrustItems[2])];
    const background = value('background_image', '');

    return (
        <div
            dir="rtl"
            className="relative flex min-h-screen flex-col overflow-hidden bg-[var(--site-bg)] text-[var(--site-text)]"
            style={background ? { backgroundImage: `url(${background})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
        >
            {background && <div className="absolute inset-0 bg-[var(--site-bg)]/85" aria-hidden />}

            {/* ── Brand bar ── */}
            <header className="container-site relative z-10 flex items-center justify-between py-6">
                <Link href="/" className="flex items-center gap-3">
                    <BrandLogo className="guest-brand-mark" />
                    <span className="flex flex-col leading-tight">
                        <span className="text-sm font-black text-[var(--site-text)]">مرکز رشد و کارآفرینی</span>
                        <span className="text-xs font-bold text-[var(--site-primary-ink)]">دکتر بیدی</span>
                    </span>
                </Link>
                <div className="flex items-center gap-2">
                    <ThemeToggle compact />
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-[var(--site-text-muted)] transition-colors hover:text-[var(--site-primary-ink)]"
                    >
                        <ArrowLeft className="size-4" aria-hidden />
                        بازگشت به سایت
                    </Link>
                </div>
            </header>

            {/* ── Auth shell ── */}
            <main className="container-site relative z-10 flex flex-1 items-center justify-center pb-12">
                <div className="grid w-full max-w-6xl items-stretch gap-6 lg:grid-cols-[1fr_1.05fr] lg:gap-8">
                    {/* ── Brand panel (desktop) — Deep Cypress & Emerald Stage with Bronze Frame ── */}
                    <aside className="catalog-portal-banner relative hidden overflow-hidden rounded-[2rem] border-2 border-[#C89A54] p-10 text-[#FFF5D9] lg:flex lg:flex-col lg:justify-between">
                        <div className="relative">
                            <div className="inline-flex items-center gap-2 rounded-xl border border-[#C89A54]/60 bg-[#0B2F22]/70 px-3 py-1 text-xs font-black text-[#E2BC7D]">
                                <span className="size-2 rounded-full bg-[#C9652B]" />
                                <span>{panelKicker}</span>
                            </div>
                            <h2 className="mt-5 text-3xl font-black leading-[1.35] text-[#FFF5D9]">
                                {panelTitle}
                                {panelTitleAccent && <span className="mt-1 block text-[#E2BC7D]">{panelTitleAccent}</span>}
                            </h2>
                            <p className="mt-4 max-w-sm text-sm leading-8 text-[#EBDCB5]">
                                {panelDescription}
                            </p>
                        </div>

                        {/* Journey timeline */}
                        <div className="relative mt-10">
                            <div className="mb-4 flex items-center gap-2 text-xs font-black text-[#E2BC7D]">
                                <TalentCompassIcon className="size-4" aria-hidden />
                                {journeyLabel}
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {journeyStations.map((station, i) => (
                                    <span
                                        key={station}
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#C89A54]/55 bg-[#0B2F22]/65 px-3 py-1.5 text-xs font-bold text-[#FFF5D9]"
                                    >
                                        <span className="flex size-5 items-center justify-center rounded-lg border border-[#C89A54] bg-[#C9652B] text-[0.62rem] font-black text-[#FFF5D9]">
                                            {i + 1}
                                        </span>
                                        {station}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Trust */}
                        <ul className="relative mt-10 space-y-3 border-t border-[#C89A54]/40 pt-6">
                            {trustItems.map((item) => (
                                <li key={item} className="flex items-center gap-2.5 text-sm font-bold text-[#EBDCB5]">
                                    <CheckCircle2 className="size-4 shrink-0 text-[#E2BC7D]" aria-hidden />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </aside>

                    {/* ── Form card (Catalog Cream Arch Panel with Bronze Frame) ── */}
                    <div className="catalog-cream-arch-panel relative rounded-[2rem] p-7 md:p-10">
                        <div className="relative">{children}</div>
                    </div>
                </div>
            </main>

            {/* ── Footer trust strip ── */}
            <footer className="container-site relative z-10 pb-6">
                <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-[var(--site-border)] pt-5 text-[0.7rem] font-bold text-[var(--site-text-muted)]">
                    <span className="inline-flex items-center gap-1.5">
                        <ShieldCheck className="size-3.5 text-[var(--site-primary-ink)]" aria-hidden />
                        اطلاعات شما نزد ما امن است
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <RoshdMonogramMark className="size-3.5 text-[var(--site-primary-ink)]" />
                        <GoalFocusIcon className="size-3.5 text-[var(--site-accent-ink)]" />
                        مرکز رشد و کارآفرینی دکتر بیدی
                    </span>
                </div>
            </footer>
        </div>
    );
}
