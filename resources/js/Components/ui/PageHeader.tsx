import { Link, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import {
    Award,
    BookOpen,
    Boxes,
    Compass,
    GraduationCap,
    HeartHandshake,
    Lightbulb,
    MessageCircle,
    Newspaper,
    Phone,
    Rocket,
    Route,
    ShoppingBag,
    Target,
    Users,
    Video,
    type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import {
    AcademyBookIcon,
    BroadcastWaveIcon,
    MentorshipArchIcon,
    StudioFrameIcon,
    TalentCompassIcon,
} from '@/Components/ui/StudioIcons';
import { MansionImageOrPlaceholder } from '@/Components/Mansion/MansionBrandPlaceholder';
import type { PageProps } from '@/types';

interface PageHeaderProps {
    eyebrow: string;
    title: string;
    subtitle?: string | null;
    actions?: ReactNode;
    backgroundImage?: string;
    badgeLabel?: string;
    hideQuickNav?: boolean;
    compactTop?: boolean;
}

const icons: Record<string, LucideIcon> = {
    Award,
    BookOpen,
    Boxes,
    Compass,
    GraduationCap,
    HeartHandshake,
    Lightbulb,
    MessageCircle,
    Newspaper,
    Phone,
    Rocket,
    Route,
    ShoppingBag,
    Target,
    Users,
};

function resolveStudioBackdrop(url: string, eyebrow: string, customBg?: string): {
    frameImage: string;
    sectionTag: string;
    captionTitle: string;
    captionSub: string;
    metricCode: string;
} {
    if (customBg) {
        return {
            frameImage: customBg,
            sectionTag: 'مسیر تخصصی مرکز رشد',
            captionTitle: eyebrow,
            captionSub: 'معماری مسیر رشد و کارآفرینی دکتر بیدی',
            metricCode: 'برنامه عملیاتی',
        };
    }
    const lowerUrl = url.toLowerCase();
    if (lowerUrl.startsWith('/courses')) {
        return {
            frameImage: '/src/assets/images/cinema_scene_future_1794416103666.jpg',
            sectionTag: 'آکادمی مهارت‌های آینده',
            captionTitle: 'آموزش کاربردی و پروژه‌محور',
            captionSub: 'همراهی اساتید مجرب، تمرین عملی و گواهینامه معتبر',
            metricCode: 'دوره‌های تخصصی',
        };
    }
    if (lowerUrl.startsWith('/events')) {
        return {
            frameImage: '/src/assets/images/cinema_scene_mentorship_1794416103202.jpg',
            sectionTag: 'وبینارهای زنده و تعاملی',
            captionTitle: 'کلاس‌های آنلاین و کارگاه‌ها',
            captionSub: 'اتصال مستقیم به اتاق‌های اسکای‌روم و گوگل میت',
            metricCode: 'پخش زنده و بازپخش',
        };
    }
    if (lowerUrl.startsWith('/coaching') || lowerUrl.startsWith('/coaches')) {
        return {
            frameImage: '/src/assets/images/studio_coaching_cards_1794427667971.jpg',
            sectionTag: 'کوچینگ و راهبری فردی',
            captionTitle: 'جلسات اختصاصی یک‌به‌یک',
            captionSub: 'همراهی فردی در مسیر ۱۲ مرحله‌ای متناسب با استعداد نوجوان',
            metricCode: 'همراهی فردی',
        };
    }
    if (lowerUrl.startsWith('/shop') || lowerUrl.startsWith('/products')) {
        return {
            frameImage: '/src/assets/images/studio_book_journal_1794427664605.jpg',
            sectionTag: 'کتابخانه و انتشارات رشد',
            captionTitle: 'کتاب‌ها، ژورنال‌ها و پادکست‌ها',
            captionSub: 'مطالعه تعاملی فصل نخست و ابزارهای کارگاهی',
            metricCode: 'نسخه درون‌برنامه‌ای',
        };
    }
    if (lowerUrl.startsWith('/blog')) {
        return {
            frameImage: '/src/assets/images/studio_podcast_audio_1794427665752.jpg',
            sectionTag: 'مجله تحلیلی و مقالات',
            captionTitle: 'دانش‌نامه استعدادیابی نوجوان',
            captionSub: 'یادداشت‌های علمی برای والدین آینده‌نگر',
            metricCode: 'پژوهش‌های کاربردی',
        };
    }
    if (lowerUrl.startsWith('/services')) {
        return {
            frameImage: '/src/assets/images/cinema_scene_talent_1794416101826.jpg',
            sectionTag: 'خدمات تخصصی استعدادیابی',
            captionTitle: 'زیست‌بوم یکپارچه خدمات مرکز',
            captionSub: 'از کشف استعداد ذاتی تا اجرای پروژه‌های واقعی',
            metricCode: 'نقشه راه ۳ گامی',
        };
    }
    return {
        frameImage: '/src/assets/images/cinema_scene_talent_1794416101826.jpg',
        sectionTag: 'مرکز رشد و کارآفرینی دکتر بیدی',
        captionTitle: eyebrow || 'استعدادیابی و مهارت‌آموزی',
        captionSub: 'طراحی علمی مسیر آینده نوجوانان با همراهی گام‌به‌گام',
        metricCode: 'مسیر شخصی‌سازی‌شده',
    };
}

const studioQuickLinks = [
    { href: '/', label: 'لابی عمارت', icon: StudioFrameIcon },
    { href: '/curriculum-roadmap', label: 'تالار نقشه', icon: TalentCompassIcon },
    { href: '/courses', label: 'کارگاه', icon: AcademyBookIcon },
    { href: '/about', label: 'ایوان', icon: MentorshipArchIcon },
    { href: '/shop', label: 'کتابخانه', icon: AcademyBookIcon },
    { href: '/events', label: 'رویدادها', icon: BroadcastWaveIcon },
];

export function PageHeader({
    eyebrow,
    title,
    subtitle,
    actions,
    backgroundImage,
    badgeLabel,
    hideQuickNav = false,
    compactTop = false,
}: PageHeaderProps) {
    const page = usePage<PageProps & { pageContent?: { fields?: Record<string, { value?: string }> } | null }>();
    const { pageContent } = page.props;
    const currentUrl = page.url || '/';
    const fields = pageContent?.fields ?? {};
    const value = (key: string, fallback: string) => fields[key]?.value?.trim() || fallback;
    const eyebrowValue = value('hero_eyebrow', eyebrow);
    const titleValue = value('hero_title', title);
    const subtitleValue = value('hero_subtitle', subtitle ?? '');
    const customIconName = value('hero_icon', '');
    const CustomLucideIcon = customIconName && icons[customIconName] ? icons[customIconName] : null;

    const studioMeta = resolveStudioBackdrop(currentUrl, eyebrowValue, backgroundImage);

    return (
        <section
            className={`relative overflow-hidden border-b ${
                compactTop ? 'pb-8 pt-8 md:pb-10 md:pt-10' : 'pb-10 pt-28 md:pb-14 md:pt-36'
            }`}
            style={{
                backgroundColor: 'var(--site-bg)',
                borderColor: 'var(--site-border)',
                color: 'var(--site-text)',
            }}
        >
            <div className="container-site relative z-10">
                <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
                    {/* Right Column: Clean Editorial Copy (7 Cols) */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                        className="lg:col-span-7"
                    >
                        {/* Clean Unboxed Architectural Kicker Line */}
                        <div
                            className="flex flex-wrap items-center gap-2 text-xs font-bold"
                            style={{ color: 'var(--site-accent-ink)' }}
                        >
                            {CustomLucideIcon ? (
                                <CustomLucideIcon className="size-4 shrink-0" strokeWidth={1.6} aria-hidden />
                            ) : (
                                <TalentCompassIcon className="size-4 shrink-0" />
                            )}
                            <span>{eyebrowValue}</span>
                            <span style={{ color: 'var(--site-text-muted)' }} aria-hidden="true">·</span>
                            <span style={{ color: 'var(--site-text-muted)' }}>
                                {studioMeta.sectionTag}
                            </span>
                            {badgeLabel && (
                                <>
                                    <span style={{ color: 'var(--site-text-muted)' }} aria-hidden="true">·</span>
                                    <span style={{ color: 'var(--site-primary-ink)' }}>{badgeLabel}</span>
                                </>
                            )}
                        </div>

                        <h1
                            className="mt-3.5 max-w-3xl text-3xl font-black leading-tight sm:text-4xl lg:text-5xl"
                            style={{ color: 'var(--site-text)', textWrap: 'balance' }}
                        >
                            {titleValue}
                        </h1>

                        {subtitleValue && (
                            <p
                                className="mt-4 max-w-2xl text-sm leading-7 sm:text-base"
                                style={{ color: 'var(--site-text-muted)' }}
                            >
                                {subtitleValue}
                            </p>
                        )}

                        {actions && <div className="mt-6 flex flex-wrap items-center gap-3">{actions}</div>}
                    </motion.div>

                    {/* Left Column: Architectural Photography Frame (5 Cols) */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                        className="lg:col-span-5"
                    >
                        <div
                            className="group relative overflow-hidden rounded-2xl border"
                            style={{
                                borderColor: 'var(--site-border)',
                                backgroundColor: 'var(--site-surface)',
                                boxShadow: 'var(--site-shadow-card)',
                            }}
                        >
                            <div className="relative aspect-[16/9] overflow-hidden">
                                <MansionImageOrPlaceholder
                                    src={studioMeta.frameImage}
                                    alt={titleValue}
                                    title={studioMeta.captionTitle}
                                    subtitle={studioMeta.sectionTag}
                                    imgClassName="size-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                                />
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                                <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                                    <div className="min-w-0">
                                        <div className="text-xs font-bold text-white/80">
                                            {studioMeta.metricCode}
                                        </div>
                                        <div className="mt-0.5 truncate text-sm font-black text-white sm:text-base">
                                            {studioMeta.captionTitle}
                                        </div>
                                        <p className="mt-0.5 line-clamp-1 text-xs text-white/75">
                                            {studioMeta.captionSub}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Clean Quick Navigation Strip */}
                {!hideQuickNav && (
                    <div
                        className="mt-8 flex items-center justify-between gap-3 overflow-x-auto rounded-2xl border p-1.5"
                        style={{
                            backgroundColor: 'var(--site-surface)',
                            borderColor: 'var(--site-border)',
                        }}
                    >
                        <div className="flex items-center gap-1 sm:gap-1.5">
                            {studioQuickLinks.map((item) => {
                                const Icon = item.icon;
                                const isActive =
                                    item.href === '/'
                                        ? currentUrl === '/'
                                        : currentUrl.startsWith(item.href);
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-bold transition-colors"
                                        style={
                                            isActive
                                                ? {
                                                      backgroundColor: 'var(--site-primary)',
                                                      color: 'var(--site-primary-contrast)',
                                                  }
                                                : {
                                                      color: 'var(--site-text-muted)',
                                                  }
                                        }
                                    >
                                        <Icon className="size-3.5 shrink-0" />
                                        <span>{item.label}</span>
                                    </Link>
                                );
                            })}
                        </div>

                        <Link
                            href="/dashboard"
                            className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors md:inline-flex"
                            style={{
                                backgroundColor: 'var(--site-card)',
                                borderColor: 'var(--site-border)',
                                color: 'var(--site-accent-ink)',
                            }}
                        >
                            <Video className="size-3.5" strokeWidth={1.6} aria-hidden />
                            <span>پورتال و کارگاه مسیر</span>
                        </Link>
                    </div>
                )}
            </div>
        </section>
    );
}
