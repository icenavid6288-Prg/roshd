import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Briefcase,
    CalendarCheck2,
    CheckCircle2,
    Compass,
    DoorOpen,
    HeartHandshake,
    ShieldAlert,
    Sparkles,
    Users,
    XCircle,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { MansionFaqSection } from '@/Components/Mansion/MansionFaqSection';
import { PublicNextRoomBar } from '@/Components/Mansion/PublicRoomFrame';
import {
    useVisitorRole,
    WorkshopAtmosphereHeader,
} from '@/Components/Mansion/RoomAtmospheres';
import PublicLayout from '@/Layouts/PublicLayout';
import { PROGRAM_AGE_RANGE } from '@/lib/curriculum';
import { formatNumber } from '@/lib/format';
import { buildPublicExecutiveProjection } from '@/lib/executiveSpecs';
import {
    CORE_DISTINCTION_TITLE,
    COURSE_NOT_FOR_ITEMS,
    GROWTH_SEQUENCE_STEPS,
    PARENT_PROBLEM_STATEMENT,
    PROMISE_BOUNDARY_STATEMENT,
    WORKSHOP_TANGIBLE_OUTPUTS,
} from '@/lib/mansionPhase2Content';
import type { PageProps } from '@/types';
import {
    ASSESSMENT_SESSION_CTA,
    MAIN_COURSE_TITLE,
    MANSION_THRESHOLD_HEADLINE,
} from '@/lib/mansionRooms';

export default function CourseShow() {
    const { public_executive_specs } = usePage<PageProps>().props;
    const projection = public_executive_specs || buildPublicExecutiveProjection(null);
    const [visitorRole, setVisitorRole] = useVisitorRole();
    const isTeen = visitorRole === 'teen';

    const parentOverviewSection = (
        <section
            aria-label="مسئلهٔ والدین و تمایز دوره"
            className="grid gap-6 rounded-3xl border-2 p-6 md:p-8 lg:grid-cols-12"
            style={{ backgroundColor: '#FFFFFF', borderColor: '#C89A54' }}
        >
            <div className="space-y-4 lg:col-span-7">
                <div className="text-xs font-black" style={{ color: '#C9652B' }}>
                    دغدغهٔ اصلی خانواده‌ها · مخاطب {PROGRAM_AGE_RANGE}
                </div>
                <h2 className="text-2xl font-black leading-snug md:text-3xl" style={{ color: '#0B2F22' }}>
                    «{PARENT_PROBLEM_STATEMENT}»
                </h2>
                <p className="text-sm leading-8" style={{ color: '#274639' }}>
                    بسیاری از خانواده‌ها می‌بینند که فرزند نوجوان‌شان کنجکاوی و ظرفیت دارد، اما در نبود یک نقشهٔ مرحله‌به‌مرحله دچار سردرگمی، اتلاف وقت یا تردید نسبت به آینده می‌شود. دورهٔ «{MAIN_COURSE_TITLE}» برای نوجوانان <strong>{PROGRAM_AGE_RANGE}</strong> طراحی شده است تا به‌جای کلاس‌های پراکنده، یک ستون فقرات روشن برای یادگیری عملی داشته باشند.
                </p>

                <div
                    className="rounded-2xl border p-5"
                    style={{
                        backgroundColor: '#FAF8F2',
                        borderColor: 'rgba(11, 47, 34, 0.16)',
                    }}
                >
                    <div className="text-xs font-black" style={{ color: '#C9652B' }}>
                        تمایز محوری رویکرد ما
                    </div>
                    <h3 className="mt-1 text-base font-black sm:text-lg" style={{ color: '#0B2F22' }}>
                        {CORE_DISTINCTION_TITLE}
                    </h3>
                    <p className="mt-2 text-xs leading-7 sm:text-sm" style={{ color: '#274639' }}>
                        بر پایهٔ اصل <strong>«{MANSION_THRESHOLD_HEADLINE}»</strong>، ما به نوجوان یک برچسب ثابت و یک‌بارمصرف نمی‌دهیم؛ بلکه او را در یک توالی عملی پیش می‌بریم تا توانمندی‌هایش را از راه تمرین، تجربه و ساختن دست‌ساخته‌های واقعی بشناسد و پرورش دهد.
                    </p>
                </div>
            </div>

            {/* Explicit Promise Boundary + Direct Actions */}
            <aside
                className="flex flex-col justify-between gap-5 rounded-2xl border p-5 md:p-6 lg:col-span-5"
                style={{
                    backgroundColor: '#0B2F22',
                    borderColor: '#C89A54',
                    color: '#FAF8F2',
                }}
            >
                <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-black" style={{ color: '#F5CE85' }}>
                        <ShieldAlert className="size-4 text-[#C9652B]" aria-hidden />
                        <span>مرز صریح وعده در دورهٔ «{MAIN_COURSE_TITLE}»</span>
                    </div>
                    <h3 className="text-lg font-black leading-snug" style={{ color: '#FAF8F2' }}>
                        {PROMISE_BOUNDARY_STATEMENT}
                    </h3>
                    <p className="text-xs leading-7" style={{ color: '#DCE6DF' }}>
                        این برنامه جایگزین مدرسه نیست و وعدهٔ میان‌بر یا درآمد سریع نمی‌دهد. آنچه متعهدانه فراهم می‌کنیم، ساختار مرحله‌به‌مرحله، تمرین‌های واقعی، راهنمایی کوچ، چارچوب سالم برای خانواده و گردآوری شواهد عملی در کیف نمونه‌کار آینده است.
                    </p>
                </div>

                <div className="space-y-2.5 border-t pt-4" style={{ borderColor: 'rgba(200, 154, 84, 0.35)' }}>
                    <Link
                        href={ASSESSMENT_SESSION_CTA.href}
                        className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-black transition hover:opacity-92"
                        style={{ backgroundColor: '#C9652B', color: '#FAF8F2' }}
                    >
                        <CalendarCheck2 className="size-4 shrink-0" aria-hidden />
                        <span>{ASSESSMENT_SESSION_CTA.label}</span>
                    </Link>
                    <Link
                        href="/curriculum-roadmap"
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition hover:opacity-92"
                        style={{ backgroundColor: '#FAF8F2', color: '#0B2F22' }}
                    >
                        <DoorOpen className="size-4 shrink-0 text-[#C9652B]" aria-hidden />
                        <span>مرور راهروی ۱۲ در</span>
                    </Link>
                </div>
            </aside>
        </section>
    );

    const growthSequenceSection = (
        <section
            aria-label="توالی ۸ گام رشد"
            data-testid="course-growth-sequence"
            className="rounded-3xl border p-6 md:p-8"
            style={{
                backgroundColor: '#FFFFFF',
                borderColor: 'rgba(11, 47, 34, 0.18)',
            }}
        >
            <div className="max-w-3xl space-y-2">
                <div className="flex items-center gap-2 text-xs font-black" style={{ color: '#C9652B' }}>
                    <Compass className="size-4 shrink-0" aria-hidden />
                    <span>منطق پیشروی دوره</span>
                </div>
                <h2 className="text-xl font-black leading-snug md:text-2xl" style={{ color: '#0B2F22' }}>
                    توالی ۸ گام رشد در دورهٔ «{MAIN_COURSE_TITLE}»
                </h2>
                <p className="text-xs font-bold leading-7 sm:text-sm" style={{ color: '#274639' }}>
                    شناخت ← استعدادسازی ← کوچینگ ← توانمندسازی ← مهارت‌آموزی ← تجربه ← ارزش‌آفرینی ← طراحی آینده
                </p>
            </div>

            <ol className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                {GROWTH_SEQUENCE_STEPS.map((step) => (
                    <li
                        key={step.order}
                        className="flex flex-col justify-between rounded-2xl border p-4"
                        style={{
                            backgroundColor: '#FAF8F2',
                            borderColor: 'rgba(11, 47, 34, 0.15)',
                        }}
                    >
                        <div>
                            <div className="flex items-center justify-between gap-2">
                                <span
                                    className="inline-flex size-7 items-center justify-center rounded-lg text-xs font-black"
                                    style={{ backgroundColor: '#0B2F22', color: '#FAF8F2' }}
                                >
                                    {formatNumber(step.order)}
                                </span>
                                {step.order < GROWTH_SEQUENCE_STEPS.length && (
                                    <ArrowLeft className="size-4 text-[#C9652B]" aria-hidden />
                                )}
                            </div>
                            <h3 className="mt-3 text-base font-black" style={{ color: '#0B2F22' }}>
                                {step.title}
                            </h3>
                            <p className="mt-1.5 text-xs leading-6" style={{ color: '#2E4E40' }}>
                                {step.summary}
                            </p>
                        </div>
                    </li>
                ))}
            </ol>
        </section>
    );

    const outputsSection = (
        <section
            aria-label="دست‌ساخته‌های دوره"
            className="rounded-3xl border p-6 md:p-8"
            style={{
                backgroundColor: '#FFFFFF',
                borderColor: 'rgba(11, 47, 34, 0.18)',
            }}
        >
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="max-w-3xl space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-black" style={{ color: '#C9652B' }}>
                        <Briefcase className="size-4 shrink-0" aria-hidden />
                        <span>نمونه‌کارهای قابل ارائه و مستند</span>
                    </div>
                    <h2 className="text-xl font-black md:text-2xl" style={{ color: '#0B2F22' }}>
                        {isTeen
                            ? 'در پایان دوره چه دست‌ساخته‌هایی در پرونده‌ات داری؟'
                            : 'نوجوان با چه دست‌ساخته‌هایی از دوره بیرون می‌آید؟'}
                    </h2>
                </div>
                <Link
                    href="/courses"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-black transition hover:bg-[#0B2F22] hover:text-[#FAF8F2]"
                    style={{
                        backgroundColor: '#FAF8F2',
                        borderColor: '#0B2F22',
                        color: '#0B2F22',
                    }}
                >
                    <span>بازگشت به دیوار کارگاه ساختن</span>
                    <ArrowLeft className="size-3.5" aria-hidden />
                </Link>
            </div>

            <div className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {WORKSHOP_TANGIBLE_OUTPUTS.map((output) => (
                    <Link
                        key={output.id}
                        href={output.stageHref}
                        className="flex flex-col justify-between rounded-2xl border p-4 transition hover:border-[#C9652B]"
                        style={{
                            backgroundColor: '#FAF8F2',
                            borderColor: 'rgba(11, 47, 34, 0.15)',
                        }}
                    >
                        <div>
                            <div className="text-[11px] font-black" style={{ color: '#C9652B' }}>
                                دست‌ساختهٔ {formatNumber(output.order)} از ۹
                            </div>
                            <div className="mt-1 text-sm font-black" style={{ color: '#0B2F22' }}>
                                {output.title}
                            </div>
                            <p className="mt-1.5 text-xs leading-6" style={{ color: '#2E4E40' }}>
                                {output.whatTeenBuilds}
                            </p>
                        </div>
                        <div className="mt-3 flex items-center gap-1.5 text-xs font-black" style={{ color: '#0B2F22' }}>
                            <CheckCircle2 className="size-3.5 shrink-0 text-[#C9652B]" aria-hidden />
                            <span>مشاهده در راهروی ۱۲ در</span>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    );

    return (
        <div
            className="min-h-screen transition-colors"
            style={{ backgroundColor: '#FAF8F2', color: '#0B2F22' }}
            data-testid="public-course-show-page"
        >
            <Head title={`دورهٔ ${MAIN_COURSE_TITLE} | کارگاه ساختن عمارت رشد`} />

            <WorkshopAtmosphereHeader
                eyebrow={`پروندهٔ تنها دورهٔ اصلی عمارت · ردهٔ سنی ${PROGRAM_AGE_RANGE}`}
                title={`دورهٔ «${MAIN_COURSE_TITLE}»`}
                subtitle={
                    isTeen
                        ? 'اینجا نقشهٔ کامل ۸ گام رشد، ۹ دست‌ساختهٔ واقعی که می‌سازی و جایگاه خانواده و کوچ در کنارت را یکجا می‌بینی.'
                        : `${PARENT_PROBLEM_STATEMENT} — برنامهٔ یکپارچهٔ «${CORE_DISTINCTION_TITLE}» برای نوجوانان ${PROGRAM_AGE_RANGE} با کارنامهٔ عملی و پشتیبانی خانواده و کوچ.`
                }
                role={visitorRole}
                onRoleChange={setVisitorRole}
                action={
                    <Link
                        href={ASSESSMENT_SESSION_CTA.href}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition hover:opacity-92"
                        style={{ backgroundColor: '#C9652B', color: '#FAF8F2' }}
                    >
                        <CalendarCheck2 className="size-4 shrink-0" aria-hidden />
                        <span>{ASSESSMENT_SESSION_CTA.label}</span>
                    </Link>
                }
            />

            <div className="container-site space-y-8 py-8 md:py-10">
                {/* Real Role Ordering: Teen sees Outputs & 8-Step Sequence first; Parent sees Problem & Promise Boundary first */}
                {isTeen ? (
                    <>
                        {outputsSection}
                        {growthSequenceSection}
                        {parentOverviewSection}
                    </>
                ) : (
                    <>
                        {parentOverviewSection}
                        {growthSequenceSection}
                        {outputsSection}
                    </>
                )}

                {/* Parent Role & Coach Role + Who It Is NOT For */}
                <section aria-label="نقش والد، نقش کوچ و مرز مناسب‌بودن دوره" className="grid gap-6 lg:grid-cols-12">
                    <div
                        className="flex flex-col justify-between rounded-3xl border p-6 lg:col-span-6"
                        style={{ backgroundColor: '#FFFFFF', borderColor: 'rgba(11, 47, 34, 0.18)' }}
                    >
                        <div className="space-y-5">
                            <div className="flex items-center gap-2 text-xs font-black" style={{ color: '#C9652B' }}>
                                <HeartHandshake className="size-4 shrink-0" aria-hidden />
                                <span>پشتیبانی سه‌ضلعی در طول دوره</span>
                            </div>
                            <h2 className="text-xl font-black" style={{ color: '#0B2F22' }}>
                                نقش والد و نقش کوچ
                            </h2>

                            <div
                                className="rounded-2xl border p-4"
                                style={{ backgroundColor: '#FAF8F2', borderColor: 'rgba(11, 47, 34, 0.14)' }}
                            >
                                <div className="flex items-center gap-2 text-xs font-black" style={{ color: '#0B2F22' }}>
                                    <Users className="size-4 text-[#C9652B]" aria-hidden />
                                    <span>نقش والد: همراه آگاه، امن و حمایتگر</span>
                                </div>
                                <p className="mt-2 text-xs leading-7" style={{ color: '#274639' }}>
                                    والد نه تماشاگر نگران است و نه کنترل‌گر. با پرهیز از مقایسه و فشار مالی، فضای امنی برای آزمون‌وخطا می‌سازد و در کنار استقلال تدریجی نوجوان می‌ایستد.
                                </p>
                            </div>

                            <div
                                className="rounded-2xl border p-4"
                                style={{ backgroundColor: '#FAF8F2', borderColor: 'rgba(11, 47, 34, 0.14)' }}
                            >
                                <div className="flex items-center gap-2 text-xs font-black" style={{ color: '#0B2F22' }}>
                                    <Sparkles className="size-4 text-[#C9652B]" aria-hidden />
                                    <span>نقش کوچ: راهنمای عملی و هم‌راستاساز</span>
                                </div>
                                <p className="mt-2 text-xs leading-7" style={{ color: '#274639' }}>
                                    کوچ تمرین‌ها را به قدم‌های قابل اجرا تبدیل می‌کند، روی دست‌ساخته‌ها بازخورد سازنده می‌دهد و با حفظ حریم گفت‌وگوی نوجوان، ارتباط شفافی با خانواده نگه می‌دارد.
                                </p>
                            </div>
                        </div>

                        <div className="mt-5">
                            <Link
                                href="/coaching"
                                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border-2 px-4 py-2 text-xs font-black transition hover:bg-[#0B2F22] hover:text-[#FAF8F2]"
                                style={{
                                    backgroundColor: '#FAF8F2',
                                    borderColor: '#0B2F22',
                                    color: '#0B2F22',
                                }}
                            >
                                <span>گفت‌وگوی کامل در ایوان خانواده و کوچ</span>
                                <ArrowLeft className="size-4" aria-hidden />
                            </Link>
                        </div>
                    </div>

                    {/* Who this course is NOT for */}
                    <div
                        data-testid="course-not-for-section"
                        className="flex flex-col justify-between rounded-3xl border p-6 lg:col-span-6"
                        style={{
                            backgroundColor: '#FFFFFF',
                            borderColor: 'rgba(201, 101, 43, 0.4)',
                        }}
                    >
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 text-xs font-black" style={{ color: '#C9652B' }}>
                                <ShieldAlert className="size-4 shrink-0" aria-hidden />
                                <span>صداقت پیش از انتخاب</span>
                            </div>
                            <h2 className="text-xl font-black" style={{ color: '#0B2F22' }}>
                                این دوره برای چه کسی مناسب نیست؟
                            </h2>
                            <p className="text-xs leading-7 sm:text-sm" style={{ color: '#2E4E40' }}>
                                برای آنکه وقت و انرژی خانواده و نوجوان صرف برنامه‌ای نامتناسب نشود، صریح می‌گوییم این دوره در موقعیت‌های زیر انتخاب مناسبی نیست:
                            </p>

                            <ul className="space-y-3">
                                {COURSE_NOT_FOR_ITEMS.map((item) => (
                                    <li
                                        key={item}
                                        className="flex items-start gap-2.5 rounded-2xl border p-3.5 text-xs leading-6 sm:text-sm"
                                        style={{
                                            backgroundColor: '#FAF8F2',
                                            borderColor: 'rgba(11, 47, 34, 0.14)',
                                            color: '#0B2F22',
                                        }}
                                    >
                                        <XCircle className="mt-0.5 size-4 shrink-0 text-[#C9652B]" aria-hidden />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </section>

                {/* Single Authoritative Section for Course Execution Specs — Live Source of Truth */}
                <section
                    id="execution-status"
                    aria-label="جزئیات اجرایی و ثبت‌نام"
                    data-testid="course-tbd-specs"
                    className="scroll-mt-28 rounded-3xl border p-6 md:p-8"
                    style={{
                        backgroundColor: '#0B2F22',
                        borderColor: '#C89A54',
                        color: '#FAF8F2',
                    }}
                >
                    <div className="max-w-3xl space-y-2">
                        <div className="text-xs font-black" style={{ color: '#F5CE85' }}>
                            مرجع واحد وضعیت اجرایی دوره
                        </div>
                        <h2 className="text-xl font-black md:text-2xl" style={{ color: '#FAF8F2' }}>
                            مدت، تقویم، قالب برگزاری، ظرفیت و شهریه
                        </h2>
                        <p
                            data-testid="course-specs-intro"
                            className="text-xs leading-7 sm:text-sm"
                            style={{ color: '#DCE6DF' }}
                        >
                            {projection.courseSpecsIntro}
                        </p>
                    </div>

                    <div className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
                        {projection.courseCards.map((spec) => (
                            <div
                                key={spec.key}
                                data-testid={`course-spec-card-${spec.key}`}
                                className="rounded-2xl border p-4"
                                style={{
                                    backgroundColor: spec.isFinalized
                                        ? 'rgba(21, 84, 58, 0.45)'
                                        : 'rgba(250, 248, 242, 0.06)',
                                    borderColor: spec.isFinalized
                                        ? '#E2BC7D'
                                        : 'rgba(200, 154, 84, 0.4)',
                                }}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <div className="text-xs font-bold" style={{ color: '#DCE6DF' }}>
                                        {spec.label}
                                    </div>
                                    <span
                                        className="rounded-md px-1.5 py-0.5 text-[10px] font-black"
                                        style={{
                                            backgroundColor: spec.isFinalized
                                                ? 'rgba(245, 206, 133, 0.22)'
                                                : 'rgba(250, 248, 242, 0.1)',
                                            color: spec.isFinalized ? '#F5CE85' : '#DCE6DF',
                                        }}
                                    >
                                        {spec.isFinalized ? 'اعلام رسمی' : 'معلق'}
                                    </span>
                                </div>
                                <div
                                    data-testid={`course-spec-value-${spec.key}`}
                                    className="mt-2 text-sm font-black"
                                    style={{ color: '#F5CE85' }}
                                >
                                    {spec.value}
                                </div>
                                <p className="mt-1.5 text-[11px] leading-5" style={{ color: '#DCE6DF' }}>
                                    {spec.note}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div
                        data-testid="course-assessment-pricing-line"
                        className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-xs"
                        style={{
                            backgroundColor: 'rgba(250, 248, 242, 0.06)',
                            borderColor: 'rgba(200, 154, 84, 0.35)',
                            color: '#DCE6DF',
                        }}
                    >
                        <span>
                            وضعیت هزینهٔ جلسهٔ ارزیابی اولیه:{' '}
                            <strong style={{ color: '#F5CE85' }}>
                                {projection.assessmentPricing.displayLabel}
                            </strong>
                        </span>
                        <span className="text-[11px]">{projection.assessmentPricing.note}</span>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-3">
                        <Link
                            href={ASSESSMENT_SESSION_CTA.href}
                            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-black transition hover:opacity-92"
                            style={{ backgroundColor: '#C9652B', color: '#FAF8F2' }}
                        >
                            <CalendarCheck2 className="size-4 shrink-0" aria-hidden />
                            <span>{ASSESSMENT_SESSION_CTA.label}</span>
                        </Link>
                        <Link
                            href="/curriculum-roadmap"
                            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-black transition hover:opacity-92"
                            style={{ backgroundColor: '#FAF8F2', color: '#0B2F22' }}
                        >
                            <DoorOpen className="size-4 shrink-0 text-[#C9652B]" aria-hidden />
                            <span>باز کردن راهروی ۱۲ در</span>
                        </Link>
                    </div>
                </section>

                {/* Strictly 7 Documented FAQs with #faq Anchor */}
                <MansionFaqSection id="faq" testId="course-faq-section" />
            </div>

            <PublicNextRoomBar
                currentPath="/courses"
                variant="light"
                roomNote="اگر می‌خواهید شیوهٔ تعامل خانواده و کوچ را در کنار این دوره ببینید، وارد ایوان شوید."
            />
        </div>
    );
}

CourseShow.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
