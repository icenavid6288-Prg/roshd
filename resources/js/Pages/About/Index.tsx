import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    BookOpenCheck,
    Briefcase,
    CalendarCheck2,
    Compass,
    DoorOpen,
    HeartHandshake,
    HelpCircle,
    Info,
    Layers,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { MansionBrandPlaceholder } from '@/Components/Mansion/MansionBrandPlaceholder';
import { PublicNextRoomBar } from '@/Components/Mansion/PublicRoomFrame';
import {
    ArchiveFoundationAtmosphereHeader,
    useVisitorRole,
} from '@/Components/Mansion/RoomAtmospheres';
import PublicLayout from '@/Layouts/PublicLayout';
import { PROGRAM_AGE_RANGE } from '@/lib/curriculum';
import { formatNumber } from '@/lib/format';
import {
    CENTER_GROWTH_DEFINITION,
    CORE_DISTINCTION_TITLE,
    GROWTH_SEQUENCE_STEPS,
    MAIN_COURSE_HREF,
    PARENT_PROBLEM_STATEMENT,
    PROMISE_BOUNDARY_STATEMENT,
} from '@/lib/mansionPhase2Content';
import {
    ASSESSMENT_SESSION_CTA,
    MAIN_COURSE_TITLE,
    MANSION_BRAND_TITLE,
    MANSION_THRESHOLD_HEADLINE,
} from '@/lib/mansionRooms';

const PATH_PHILOSOPHY_CARDS = [
    {
        code: 'سند ۰۱',
        icon: Layers,
        title: CORE_DISTINCTION_TITLE,
        desc: 'به‌جای برچسب‌زدن با آزمون‌های کوتاه، نوجوان در توالی منظم شناخت تا طراحی آینده، توانمندی‌هایش را در عمل می‌سازد و محک می‌زند.',
    },
    {
        code: 'سند ۰۲',
        icon: Briefcase,
        title: 'کارنامهٔ عملی به‌جای وعدهٔ کلی',
        desc: 'هیچ بخشی به شنیدن تئوری ختم نمی‌شود؛ هر گام به یک دست‌ساختهٔ قابل بررسی در پروندهٔ آینده می‌رسد و هیچ وعدهٔ نتیجه یا درآمد فوری داده نمی‌شود.',
    },
    {
        code: 'سند ۰۳',
        icon: HeartHandshake,
        title: 'مثلث نوجوان، خانواده و کوچ',
        desc: 'والد همراه آگاه، امن و حمایتگر است (نه تماشاگر نگران و نه کنترل‌گر)، کوچ راهنمای اجرایی است و مالکیت یادگیری با خود نوجوان باقی می‌ماند.',
    },
];

export default function AboutIndex() {
    const [visitorRole, setVisitorRole] = useVisitorRole();
    const isTeen = visitorRole === 'teen';

    return (
        <div
            className="min-h-screen transition-colors"
            style={{ backgroundColor: '#FAF8F2', color: '#0B2F22' }}
            data-testid="public-about-center-page"
        >
            <Head title={`دربارهٔ مرکز · ${MANSION_BRAND_TITLE} | مرکز رشد دکتر بیدی`} />

            <ArchiveFoundationAtmosphereHeader
                title="بنیان فکری و آرشیو مرکز رشد دکتر بیدی"
                subtitle={
                    isTeen
                        ? `اینجا آرشیو فکری عمارت است؛ می‌بینی چرا به‌جای برچسب استعدادیابی، روی ساختن مهارت‌های واقعی برای نوجوانان ${PROGRAM_AGE_RANGE} سرمایه‌گذاری می‌کنیم.`
                        : `تعریف رشد، فلسفهٔ «${CORE_DISTINCTION_TITLE}» و منطق هشت‌گامی دورهٔ «${MAIN_COURSE_TITLE}» برای نوجوانان ${PROGRAM_AGE_RANGE}.`
                }
                role={visitorRole}
                onRoleChange={setVisitorRole}
            />

            <div className="container-site space-y-8 py-8 md:py-10">
                {/* 1. Archival Manifesto Monograph (Double-Bordered Editorial Sheet) */}
                <section
                    aria-label="تعریف رشد و فلسفهٔ مرکز"
                    data-testid="about-growth-definition"
                    className="grid gap-6 rounded-3xl border p-6 md:p-8 lg:grid-cols-12"
                    style={{
                        backgroundColor: '#FFFFFF',
                        borderColor: 'rgba(11, 47, 34, 0.2)',
                    }}
                >
                    <div className="space-y-4 lg:col-span-7">
                        <div className="text-xs font-black tracking-wide" style={{ color: '#C9652B' }}>
                            بیانیهٔ پایه · مرکز رشد دکتر بیدی
                        </div>
                        <h2 className="text-2xl font-black leading-snug md:text-3xl" style={{ color: '#0B2F22' }}>
                            «{MANSION_THRESHOLD_HEADLINE}»
                        </h2>
                        <p
                            className="border-r-4 pr-4 text-sm font-bold leading-7"
                            style={{ borderColor: '#C89A54', color: '#0B2F22' }}
                        >
                            {PARENT_PROBLEM_STATEMENT}
                        </p>
                        <p className="text-sm leading-8" style={{ color: '#274639' }}>
                            {CENTER_GROWTH_DEFINITION.lead}
                        </p>
                        <p className="text-sm leading-8" style={{ color: '#274639' }}>
                            به همین دلیل تجربهٔ عمومی مرکز روی یک برنامهٔ منسجم متمرکز شده است: <strong>دورهٔ «{MAIN_COURSE_TITLE}»</strong> برای ردهٔ سنی {PROGRAM_AGE_RANGE}. این برنامه جایگزین مدرسه نیست و <strong>{PROMISE_BOUNDARY_STATEMENT}</strong>
                        </p>

                        <div className="flex flex-wrap gap-3 pt-2">
                            {isTeen ? (
                                <>
                                    <Link
                                        href="/curriculum-roadmap"
                                        data-testid="about-corridor-cta"
                                        className="inline-flex min-h-[46px] items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-black transition hover:opacity-92"
                                        style={{ backgroundColor: '#0B2F22', color: '#FAF8F2' }}
                                    >
                                        <DoorOpen className="size-4 shrink-0 text-[#F5CE85]" aria-hidden />
                                        <span>باز کردن راهروی ۱۲ در</span>
                                    </Link>
                                    <Link
                                        href="/discover"
                                        data-testid="about-discover-cta"
                                        className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border-2 px-5 py-2.5 text-xs font-black transition hover:bg-[#0B2F22] hover:text-[#FAF8F2]"
                                        style={{
                                            backgroundColor: '#FAF8F2',
                                            borderColor: '#0B2F22',
                                            color: '#0B2F22',
                                        }}
                                    >
                                        <Compass className="size-4 shrink-0" aria-hidden />
                                        <span>نقطهٔ شروع تو کجاست؟</span>
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <Link
                                        href={MAIN_COURSE_HREF}
                                        data-testid="about-course-cta"
                                        className="inline-flex min-h-[46px] items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-black transition hover:opacity-92"
                                        style={{ backgroundColor: '#0B2F22', color: '#FAF8F2' }}
                                    >
                                        <BookOpenCheck className="size-4 shrink-0 text-[#F5CE85]" aria-hidden />
                                        <span>پروندهٔ کامل دورهٔ «{MAIN_COURSE_TITLE}»</span>
                                    </Link>
                                    <Link
                                        href={`${MAIN_COURSE_HREF}#faq`}
                                        data-testid="about-faq-jump-cta"
                                        className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border-2 px-5 py-2.5 text-xs font-black transition hover:bg-[#0B2F22] hover:text-[#FAF8F2]"
                                        style={{
                                            backgroundColor: '#FAF8F2',
                                            borderColor: '#0B2F22',
                                            color: '#0B2F22',
                                        }}
                                    >
                                        <HelpCircle className="size-4 shrink-0" aria-hidden />
                                        <span>پاسخ پرسش‌های پرتکرار</span>
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Dignified Archival Verification Note (Zero Unverified Bios/Photos, Zero Repeated TBD Spam) */}
                    <aside
                        className="flex flex-col justify-between rounded-2xl border-2 p-5 md:p-6 lg:col-span-5"
                        style={{
                            backgroundColor: '#F5F0E3',
                            borderColor: '#C89A54',
                            color: '#0B2F22',
                        }}
                    >
                        <div className="space-y-3">
                            <div className="h-36 overflow-hidden rounded-xl border border-[#C89A54]/60 shadow-xs">
                                <MansionBrandPlaceholder
                                    compact
                                    testId="about-archive-brand-placeholder"
                                    title="دربارهٔ مرکز رشد دکتر بیدی"
                                />
                            </div>
                            <div className="flex items-center gap-2 text-xs font-black" style={{ color: '#C9652B' }}>
                                <Info className="size-4 shrink-0" aria-hidden />
                                <span>اصل مستندسازی در آرشیو مرکز</span>
                            </div>
                            <h3 className="text-base font-black leading-7 sm:text-lg" style={{ color: '#0B2F22' }}>
                                انتشار معرفی رسمی دکتر بیدی و تیم تنها پس از تأیید نهایی
                            </h3>
                            <p className="text-xs leading-7" style={{ color: '#274639' }}>
                                در این آرشیو هیچ بیوگرافی، عنوان حرفه‌ای، عکس، عدد یا دیدگاه تأییدنشده‌ای درج نشده است. معرفی مستند دکتر بیدی و اعضای تیم کوچینگ پس از تأیید رسمی صاحب مجموعه در همین بخش افزوده خواهد شد.
                            </p>
                        </div>

                        <div className="mt-5 flex flex-col gap-2.5 border-t pt-4" style={{ borderColor: 'rgba(11, 47, 34, 0.16)' }}>
                            <Link
                                href={ASSESSMENT_SESSION_CTA.href}
                                data-testid="about-assessment-secondary-cta"
                                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-black transition hover:opacity-92"
                                style={{ backgroundColor: '#C9652B', color: '#FAF8F2' }}
                            >
                                <CalendarCheck2 className="size-4 shrink-0" aria-hidden />
                                <span>{ASSESSMENT_SESSION_CTA.label}</span>
                            </Link>
                            <Link
                                href="/curriculum-roadmap"
                                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 px-4 py-2 text-xs font-black transition hover:bg-[#0B2F22] hover:text-[#FAF8F2]"
                                style={{
                                    backgroundColor: '#FFFFFF',
                                    borderColor: '#0B2F22',
                                    color: '#0B2F22',
                                }}
                            >
                                <DoorOpen className="size-4 shrink-0 text-[#C9652B]" aria-hidden />
                                <span>مشاهدهٔ راهروی ۱۲ در</span>
                            </Link>
                        </div>
                    </aside>
                </section>

                {/* 2. Three Architectural Foundation Pillars (Stone-Ivory Ledger Cards) */}
                <section aria-label="ستون‌های تعریف رشد" className="grid gap-5 md:grid-cols-3">
                    {CENTER_GROWTH_DEFINITION.pillars.map((pillar, idx) => (
                        <article
                            key={pillar.title}
                            className="flex flex-col justify-between rounded-2xl border-t-4 border p-6"
                            style={{
                                backgroundColor: '#FFFFFF',
                                borderColor: 'rgba(11, 47, 34, 0.16)',
                                borderTopColor: idx === 1 ? '#C9652B' : '#0B2F22',
                            }}
                        >
                            <div>
                                <div className="text-[11px] font-black tracking-wide" style={{ color: '#C9652B' }}>
                                    ستون {formatNumber(idx + 1)} از ۳
                                </div>
                                <h3 className="mt-2 text-base font-black" style={{ color: '#0B2F22' }}>
                                    {pillar.title}
                                </h3>
                                <p className="mt-2.5 text-xs leading-7 sm:text-sm" style={{ color: '#2E4E40' }}>
                                    {pillar.body}
                                </p>
                            </div>
                        </article>
                    ))}
                </section>

                {/* 3. Archival Philosophy Dossiers + 8-Step Sequence Ledger */}
                <section
                    aria-label="اسناد فلسفهٔ آموزشی و توالی ۸ گام"
                    className="space-y-6 rounded-3xl border p-6 md:p-8"
                    style={{
                        backgroundColor: '#FFFFFF',
                        borderColor: 'rgba(11, 47, 34, 0.18)',
                    }}
                >
                    <div className="max-w-3xl space-y-1.5">
                        <div className="text-xs font-black" style={{ color: '#C9652B' }}>
                            آرشیو روش‌شناسی آموزشی
                        </div>
                        <h2 className="text-xl font-black md:text-2xl" style={{ color: '#0B2F22' }}>
                            سه اصل ثابت در طراحی برنامهٔ «{MAIN_COURSE_TITLE}»
                        </h2>
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                        {PATH_PHILOSOPHY_CARDS.map((item) => {
                            const Icon = item.icon;
                            return (
                                <article
                                    key={item.title}
                                    className="rounded-2xl border p-5"
                                    style={{
                                        backgroundColor: '#FAF8F2',
                                        borderColor: 'rgba(11, 47, 34, 0.16)',
                                    }}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-[11px] font-black" style={{ color: '#C9652B' }}>
                                            {item.code}
                                        </span>
                                        <span
                                            className="flex size-9 items-center justify-center rounded-xl"
                                            style={{ backgroundColor: '#0B2F22', color: '#F5CE85' }}
                                            aria-hidden
                                        >
                                            <Icon className="size-4" />
                                        </span>
                                    </div>
                                    <h3 className="mt-3.5 text-sm font-black sm:text-base" style={{ color: '#0B2F22' }}>
                                        {item.title}
                                    </h3>
                                    <p className="mt-2 text-xs leading-7" style={{ color: '#2E4E40' }}>
                                        {item.desc}
                                    </p>
                                </article>
                            );
                        })}
                    </div>

                    <div
                        className="rounded-2xl border p-4 md:p-5"
                        style={{
                            backgroundColor: '#FAF8F2',
                            borderColor: 'rgba(11, 47, 34, 0.16)',
                        }}
                    >
                        <div className="text-xs font-black" style={{ color: '#C9652B' }}>
                            توالی هشت‌گامی رشد
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-black" style={{ color: '#0B2F22' }}>
                            {GROWTH_SEQUENCE_STEPS.map((step, i) => (
                                <span key={step.order} className="inline-flex items-center gap-2">
                                    <span
                                        className="rounded-lg border px-2.5 py-1.5"
                                        style={{
                                            backgroundColor: '#FFFFFF',
                                            borderColor: 'rgba(11, 47, 34, 0.18)',
                                            color: '#0B2F22',
                                        }}
                                    >
                                        {formatNumber(step.order)}. {step.title}
                                    </span>
                                    {i < GROWTH_SEQUENCE_STEPS.length - 1 && (
                                        <ArrowLeft className="size-3.5 text-[#C9652B]" aria-hidden />
                                    )}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Clean Reference Strip to FAQ & Course Dossier instead of Repeating Full Accordion */}
                    <div
                        className="flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center"
                        style={{
                            backgroundColor: '#F5F0E3',
                            borderColor: 'rgba(200, 154, 84, 0.7)',
                        }}
                    >
                        <p className="text-xs font-bold leading-6" style={{ color: '#0B2F22' }}>
                            پرسش‌های پرتکرار خانواده‌ها و مرجع وضعیت اجرایی دوره به‌صورت یکجا در صفحهٔ دورهٔ «{MAIN_COURSE_TITLE}» گردآوری شده‌اند.
                        </p>
                        <Link
                            href={`${MAIN_COURSE_HREF}#faq`}
                            className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black transition hover:opacity-92"
                            style={{ backgroundColor: '#0B2F22', color: '#FAF8F2' }}
                        >
                            <span>مشاهدهٔ پرسش‌های پرتکرار</span>
                            <ArrowLeft className="size-3.5 text-[#F5CE85]" aria-hidden />
                        </Link>
                    </div>
                </section>
            </div>

            <PublicNextRoomBar
                currentPath="/about"
                variant="light"
                roomNote="از آرشیو فکری مرکز به تالار نقشه برگردید تا هر ۱۲ در را از نزدیک باز کنید."
            />
        </div>
    );
}

AboutIndex.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
