import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    BookOpenCheck,
    Briefcase,
    CalendarCheck2,
    CheckCircle2,
    Compass,
    DoorOpen,
    HelpCircle,
    Info,
    ShieldAlert,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { PublicNextRoomBar } from '@/Components/Mansion/PublicRoomFrame';
import {
    useVisitorRole,
    WorkshopAtmosphereHeader,
} from '@/Components/Mansion/RoomAtmospheres';
import PublicLayout from '@/Layouts/PublicLayout';
import { PROGRAM_AGE_RANGE } from '@/lib/curriculum';
import { formatNumber } from '@/lib/format';
import {
    CORE_DISTINCTION_TITLE,
    MAIN_COURSE_HREF,
    PARENT_PROBLEM_STATEMENT,
    PROMISE_BOUNDARY_STATEMENT,
    WORKSHOP_TANGIBLE_OUTPUTS,
} from '@/lib/mansionPhase2Content';
import {
    ASSESSMENT_SESSION_CTA,
    MAIN_COURSE_TITLE,
} from '@/lib/mansionRooms';

import { buildPublicExecutiveProjection } from '@/lib/executiveSpecs';
import type { PageProps } from '@/types';

export default function CoursesIndex() {
    const { public_executive_specs } = usePage<PageProps>().props;
    const projection = public_executive_specs || buildPublicExecutiveProjection(null);
    const [visitorRole, setVisitorRole] = useVisitorRole();
    const isTeen = visitorRole === 'teen';

    const workbenchOverviewSection = (
        <section
            aria-label={`معرفی دورهٔ اصلی ${MAIN_COURSE_TITLE}`}
            data-testid="workshop-flagship-workbench"
            className="grid gap-6 rounded-3xl border-2 p-6 md:p-8 lg:grid-cols-12"
            style={{
                backgroundColor: '#FFFFFF',
                borderColor: '#C89A54',
            }}
        >
            <div className="space-y-4 lg:col-span-7">
                <div className="text-xs font-black" style={{ color: '#C9652B' }}>
                    میز طراحی تنها دورهٔ اصلی عمارت · ردهٔ سنی {PROGRAM_AGE_RANGE}
                </div>
                <h2 className="text-2xl font-black leading-snug md:text-3xl" style={{ color: '#0B2F22' }}>
                    دورهٔ «{MAIN_COURSE_TITLE}» — {CORE_DISTINCTION_TITLE}
                </h2>
                <p className="text-sm font-bold leading-7" style={{ color: '#0B2F22' }}>
                    «{PARENT_PROBLEM_STATEMENT}»
                </p>
                <p className="text-sm leading-8" style={{ color: '#274639' }}>
                    اینجا فهرست دوره‌های جداجدا نیست؛ همهٔ تمرین‌ها روی یک میز کار پیوسته کنار هم چیده شده‌اند تا نوجوان از شناخت خود تا ساخت پروژهٔ آزمایشی و تکمیل <strong>Future Portfolio</strong> کارنامهٔ عملی خودش را بسازد.
                </p>

                <div className="flex flex-wrap gap-3 pt-1">
                    <Link
                        href={MAIN_COURSE_HREF}
                        data-testid="workshop-to-flagship-course-cta"
                        className="inline-flex min-h-[46px] items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-black transition hover:opacity-92"
                        style={{ backgroundColor: '#0B2F22', color: '#FAF8F2' }}
                    >
                        <BookOpenCheck className="size-4 text-[#F5CE85]" aria-hidden />
                        <span>پروندهٔ کامل دورهٔ «{MAIN_COURSE_TITLE}»</span>
                        <ArrowLeft className="size-4" aria-hidden />
                    </Link>
                    <Link
                        href="/curriculum-roadmap"
                        className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border-2 px-5 py-2.5 text-xs font-black transition hover:bg-[#0B2F22] hover:text-[#FAF8F2]"
                        style={{
                            backgroundColor: '#FAF8F2',
                            borderColor: '#0B2F22',
                            color: '#0B2F22',
                        }}
                    >
                        <DoorOpen className="size-4 shrink-0" aria-hidden />
                        <span>قدم‌زدن در راهروی ۱۲ در</span>
                    </Link>
                </div>
            </div>

            {/* Studio Blueprint Note — Clean Reference to Course Page without Repeating TBD Lists */}
            <aside
                className="flex flex-col justify-between gap-4 rounded-2xl border p-5 lg:col-span-5"
                style={{
                    backgroundColor: '#F5F0E3',
                    borderColor: 'rgba(11, 47, 34, 0.2)',
                    color: '#0B2F22',
                }}
            >
                <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-black" style={{ color: '#C9652B' }}>
                        <ShieldAlert className="size-4 shrink-0" aria-hidden />
                        <span>اصل کار در کارگاه ساختن</span>
                    </div>
                    <p className="text-xs font-bold leading-7 sm:text-sm" style={{ color: '#0B2F22' }}>
                        {PROMISE_BOUNDARY_STATEMENT}
                    </p>
                    <p className="text-xs leading-6" style={{ color: '#274639' }}>
                        در این کارگاه هیچ وعدهٔ میان‌بری داده نمی‌شود؛ معیار پیشرفت، تمرین واقعی و دست‌ساخته‌هایی‌ست که نوجوان مرحله‌به‌مرحله تولید می‌کند.
                    </p>
                </div>

                <div className="space-y-2.5 border-t pt-4" style={{ borderColor: 'rgba(11, 47, 34, 0.16)' }}>
                    <Link
                        href={`${MAIN_COURSE_HREF}#execution-status`}
                        className="flex min-h-[42px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs font-black transition hover:border-[#C9652B]"
                        style={{
                            backgroundColor: '#FFFFFF',
                            borderColor: 'rgba(11, 47, 34, 0.18)',
                            color: '#0B2F22',
                        }}
                    >
                        <span className="inline-flex items-center gap-1.5">
                            <Info className="size-3.5 text-[#C9652B]" aria-hidden />
                            <span>
                                وضعیت جزئیات اجرایی دوره (
                                {projection.hasAnyFinalizedCourseSpec
                                    ? `${formatNumber(projection.finalizedCourseLabels.length)} مورد اعلام‌شده`
                                    : 'به‌زودی اعلام می‌شود'}
                                )
                            </span>
                        </span>
                        <ArrowLeft className="size-3.5 text-[#C9652B]" aria-hidden />
                    </Link>
                    <Link
                        href={`${MAIN_COURSE_HREF}#faq`}
                        className="flex min-h-[42px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs font-black transition hover:border-[#C9652B]"
                        style={{
                            backgroundColor: '#FFFFFF',
                            borderColor: 'rgba(11, 47, 34, 0.18)',
                            color: '#0B2F22',
                        }}
                    >
                        <span className="inline-flex items-center gap-1.5">
                            <HelpCircle className="size-3.5 text-[#C9652B]" aria-hidden />
                            <span>مطالعهٔ ۷ پرسش پرتکرار خانواده‌ها</span>
                        </span>
                        <ArrowLeft className="size-3.5 text-[#C9652B]" aria-hidden />
                    </Link>
                </div>
            </aside>
        </section>
    );

    const pinnedOutputsWallSection = (
        <section
            aria-label="دیوار ۹ دست‌ساختهٔ واقعی کارگاه"
            data-testid="workshop-outputs-grid"
            className="rounded-3xl border p-5 sm:p-7 md:p-8"
            style={{
                backgroundColor: '#F5F0E3',
                backgroundImage:
                    'radial-gradient(rgba(11, 47, 34, 0.09) 1px, transparent 1px)',
                backgroundSize: '18px 18px',
                borderColor: 'rgba(11, 47, 34, 0.2)',
            }}
        >
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="max-w-3xl space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-black" style={{ color: '#C9652B' }}>
                        <Briefcase className="size-4 shrink-0" aria-hidden />
                        <span>دیوار دست‌ساخته‌ها · {MAIN_COURSE_TITLE}</span>
                    </div>
                    <h2 className="text-xl font-black md:text-2xl" style={{ color: '#0B2F22' }}>
                        {isTeen
                            ? '۹ دست‌ساخته‌ای که روی میز کارگاه می‌سازی'
                            : '۹ دست‌ساختهٔ واقعی که نوجوان در کارگاه تولید می‌کند'}
                    </h2>
                    <p className="text-xs leading-7 sm:text-sm" style={{ color: '#274639' }}>
                        {isTeen
                            ? 'به‌جای حفظ‌کردن جزوه، روی هر برگه یک کار واقعی جلو می‌بری و در پایان همه را در کیف نمونه‌کار آینده می‌گذاری.'
                            : 'هر برگه به یک یا چند در از راهروی ۱۲ در وصل است و در پایان مجموعهٔ آن‌ها پروندهٔ عملی آیندهٔ نوجوان (Future Portfolio) را می‌سازد.'}
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    {isTeen && (
                        <Link
                            href="/discover"
                            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black transition hover:opacity-92"
                            style={{ backgroundColor: '#C9652B', color: '#FAF8F2' }}
                        >
                            <Compass className="size-3.5" aria-hidden />
                            <span>نقطهٔ شروع تو کجاست؟</span>
                        </Link>
                    )}
                    <Link
                        href="/curriculum-roadmap?view=list"
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-xs font-black transition hover:bg-[#0B2F22] hover:text-[#FAF8F2]"
                        style={{
                            backgroundColor: '#FFFFFF',
                            borderColor: '#0B2F22',
                            color: '#0B2F22',
                        }}
                    >
                        <span>مشاهدهٔ کل ۱۲ در</span>
                        <ArrowLeft className="size-3.5" aria-hidden />
                    </Link>
                </div>
            </div>

            {/* Pinned Architectural Drafting Sheets */}
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {WORKSHOP_TANGIBLE_OUTPUTS.map((output) => {
                    const doorsText =
                        output.doorNumbers.length === 1
                            ? `در ${formatNumber(output.doorNumbers[0])}`
                            : `درهای ${output.doorNumbers.map((n) => formatNumber(n)).join(' و ')}`;
                    return (
                        <article
                            key={output.id}
                            data-testid={`workshop-output-${output.id}`}
                            className="relative flex flex-col justify-between rounded-2xl border p-5 shadow-xs transition-colors hover:border-[#C9652B]"
                            style={{
                                backgroundColor: '#FFFFFF',
                                borderColor: 'rgba(11, 47, 34, 0.2)',
                            }}
                        >
                            {/* Drafting Sheet Top Pin Bar */}
                            <div
                                className="mb-3 flex items-center justify-between gap-2 border-b pb-2.5 text-xs font-black"
                                style={{ borderColor: 'rgba(11, 47, 34, 0.12)' }}
                            >
                                <span className="inline-flex items-center gap-1.5" style={{ color: '#C9652B' }}>
                                    <span
                                        className="inline-block size-2 rounded-full"
                                        style={{ backgroundColor: '#C9652B' }}
                                        aria-hidden
                                    />
                                    <span>برگهٔ {formatNumber(output.order)} از ۹</span>
                                </span>
                                <span
                                    className="rounded-md px-2 py-0.5 text-[11px] font-bold"
                                    style={{
                                        backgroundColor: '#FAF8F2',
                                        color: '#0B2F22',
                                        border: '1px solid rgba(11, 47, 34, 0.16)',
                                    }}
                                >
                                    {doorsText}
                                </span>
                            </div>

                            <div className="flex-1">
                                <h3
                                    className="text-base font-black leading-snug sm:text-lg"
                                    style={{ color: '#0B2F22' }}
                                >
                                    {output.title}
                                </h3>

                                <p className="mt-2 text-xs leading-6 sm:text-sm" style={{ color: '#274639' }}>
                                    {output.whatTeenBuilds}
                                </p>

                                <div
                                    className="mt-3.5 flex items-start gap-2 rounded-xl border-r-2 p-3 text-xs leading-6"
                                    style={{
                                        backgroundColor: '#FAF8F2',
                                        borderColor: '#C89A54',
                                        color: '#2E4E40',
                                    }}
                                >
                                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-[#C9652B]" aria-hidden />
                                    <span>{output.whyItMatters}</span>
                                </div>
                            </div>

                            <div className="mt-4 border-t pt-3" style={{ borderColor: 'rgba(11, 47, 34, 0.12)' }}>
                                <Link
                                    href={output.stageHref}
                                    className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-black hover:underline"
                                    style={{ color: '#0B2F22' }}
                                >
                                    <DoorOpen className="size-3.5 text-[#C9652B]" aria-hidden />
                                    <span>دیدن این دست‌ساخته در راهروی ۱۲ در</span>
                                    <ArrowLeft className="size-3.5 text-[#C9652B]" aria-hidden />
                                </Link>
                            </div>
                        </article>
                    );
                })}
            </div>
        </section>
    );

    return (
        <div
            className="min-h-screen transition-colors"
            style={{ backgroundColor: '#FAF8F2', color: '#0B2F22' }}
            data-testid="public-workshop-page"
        >
            <Head title={`کارگاه ساختن · دست‌ساخته‌های دورهٔ ${MAIN_COURSE_TITLE} | عمارت رشد`} />

            <WorkshopAtmosphereHeader
                eyebrow="بال شرقی عمارت · کارگاه ساختن"
                title="میز کار و دیوار دست‌ساخته‌ها"
                subtitle={
                    isTeen
                        ? `اینجا کارگاه تو در دورهٔ «${MAIN_COURSE_TITLE}» است؛ هر برگه روی این دیوار یک دست‌ساختهٔ واقعی است که قدم‌به‌قدم می‌سازی و به پروندهٔ آینده‌ات اضافه می‌کنی.`
                        : `به‌جای فهرست کلاس‌های پراکنده، اینجا ۹ دست‌ساختهٔ واقعی دورهٔ «${MAIN_COURSE_TITLE}» (${PROGRAM_AGE_RANGE}) را می‌بینید که نوجوان روی میز کار می‌سازد.`
                }
                role={visitorRole}
                onRoleChange={setVisitorRole}
                action={
                    <Link
                        href={MAIN_COURSE_HREF}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black transition hover:opacity-92"
                        style={{ backgroundColor: '#0B2F22', color: '#FAF8F2' }}
                    >
                        <BookOpenCheck className="size-3.5 text-[#F5CE85]" aria-hidden />
                        <span>صفحهٔ کامل دوره</span>
                    </Link>
                }
            />

            <div className="container-site space-y-8 py-8 md:py-10">
                {/* Real Role-Based Section Priority: Teen sees the 9-Artifact Wall FIRST; Parent sees the Flagship Course Desk FIRST */}
                {isTeen ? (
                    <>
                        {pinnedOutputsWallSection}
                        {workbenchOverviewSection}
                    </>
                ) : (
                    <>
                        {workbenchOverviewSection}
                        {pinnedOutputsWallSection}
                    </>
                )}

                {/* Room-Specific Closing Workbench Invitation */}
                <section
                    aria-label="گفت‌وگو دربارهٔ دست‌ساخته‌های کارگاه"
                    className="flex flex-col justify-between gap-4 rounded-3xl border p-6 sm:flex-row sm:items-center md:p-7"
                    style={{
                        backgroundColor: '#FFFFFF',
                        borderColor: 'rgba(11, 47, 34, 0.18)',
                    }}
                >
                    <div className="max-w-2xl space-y-1">
                        <div className="text-xs font-black" style={{ color: '#C9652B' }}>
                            از دیوار کارگاه تا نقطهٔ شروع اختصاصی
                        </div>
                        <p className="text-xs leading-7 sm:text-sm" style={{ color: '#274639' }}>
                            می‌خواهید بدانید فرزندتان یا خودتان با کدام دست‌ساخته‌ها بهتر ارتباط می‌گیرید؟ در گفت‌وگوی ارزیابی، وضعیت فعلی و نقطهٔ ورود متناسب بررسی می‌شود.
                        </p>
                    </div>
                    <Link
                        href={ASSESSMENT_SESSION_CTA.href}
                        className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-black transition hover:opacity-92"
                        style={{ backgroundColor: '#C9652B', color: '#FAF8F2' }}
                    >
                        <CalendarCheck2 className="size-4 shrink-0" aria-hidden />
                        <span>{ASSESSMENT_SESSION_CTA.label}</span>
                    </Link>
                </section>
            </div>

            <PublicNextRoomBar
                currentPath="/courses"
                variant="light"
                roomNote="از میز کارگاه به ایوان روشن بروید تا مرز حمایت خانواده و جایگاه کوچ را در عمل ببینید."
            />
        </div>
    );
}

CoursesIndex.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
