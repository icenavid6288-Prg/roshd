import { Head, Link } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    CalendarCheck2,
    CheckCircle2,
    Compass,
    DoorOpen,
    HeartHandshake,
    Info,
    MessageSquareQuote,
    Scale,
    ShieldCheck,
    Sparkles,
    Users,
    XCircle,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { PublicNextRoomBar } from '@/Components/Mansion/PublicRoomFrame';
import {
    useVisitorRole,
    VerandaAtmosphereHeader,
} from '@/Components/Mansion/RoomAtmospheres';
import PublicLayout from '@/Layouts/PublicLayout';
import { formatNumber } from '@/lib/format';
import {
    MONTHLY_PARENT_SESSION_TOPICS,
    TBD_LABEL,
    VERANDA_NO_COMPARISON_PRINCIPLES,
    VERANDA_PARENT_POSTURES,
    VERANDA_SUPPORT_VS_CONTROL,
} from '@/lib/mansionPhase2Content';
import {
    ASSESSMENT_SESSION_CTA,
    MAIN_COURSE_TITLE,
} from '@/lib/mansionRooms';

const COACH_GUIDE_PILLARS = [
    'تبدیل مراحل ۱۲ در به قدم‌های کوچک، واقع‌بینانه و متناسب با سرعت هر نوجوان',
    'ارائهٔ بازخورد ساختاری روی تمرین‌ها، اولین سخنرانی، پروژه‌ها و پروندهٔ آینده',
    'حفظ حریم امن گفت‌وگوی نوجوان در کنار هم‌راستایی روشن و محترمانه با خانواده',
    'کمک به عبور از تردید، کمال‌گرایی یا افت انگیزه بدون فشار و مقایسه',
];

export default function CoachingIndex() {
    const [visitorRole, setVisitorRole] = useVisitorRole();
    const isTeen = visitorRole === 'teen';

    return (
        <div
            className="min-h-screen transition-colors"
            style={{ backgroundColor: '#FAF8F2', color: '#0B2F22' }}
            data-testid="public-veranda-page"
        >
            <Head title="ایوان خانواده و کوچ | عمارت رشد" />

            <VerandaAtmosphereHeader
                title="ایوان خانواده و کوچ"
                subtitle={
                    isTeen
                        ? 'ایوان جای گفت‌وگوی آرام خانواده و کوچ است تا در خانه فضای امنی برای تجربه‌کردن داشته باشی؛ بدون بازجویی، بدون مقایسه و بدون فشار مالی.'
                        : `در دورهٔ «${MAIN_COURSE_TITLE}»، والد «همراه آگاه، امن و حمایتگر» است؛ نه تماشاگر نگران و نه کنترل‌گر. در این ایوانِ روشن، مرز حمایت و کنترل و نقش کوچ را شفاف می‌بینید.`
                }
                role={visitorRole}
                onRoleChange={setVisitorRole}
            />

            <div className="container-site space-y-8 py-8 md:py-10">
                {/* Teen-Focused Sunlit Opening Note when role === 'teen' */}
                {isTeen && (
                    <section
                        data-testid="veranda-teen-perspective"
                        aria-label="پیام ایوان برای نوجوان"
                        className="flex flex-col justify-between gap-4 rounded-3xl border-2 p-6 sm:flex-row sm:items-center"
                        style={{
                            backgroundColor: '#FFFFFF',
                            borderColor: '#C9652B',
                        }}
                    >
                        <div className="max-w-2xl space-y-1.5">
                            <div className="flex items-center gap-1.5 text-xs font-black" style={{ color: '#C9652B' }}>
                                <MessageSquareQuote className="size-4 shrink-0" aria-hidden />
                                <span>این اتاق برای هم‌زبانی خانه با توست</span>
                            </div>
                            <p className="text-xs leading-7 sm:text-sm" style={{ color: '#274639' }}>
                                مالکیت پروژه و تمرین‌ها با خود توست. اینجا برای والدین روشن می‌کنیم چرا مقایسه و کنترل انگیزه را خاموش می‌کند و کوچ چطور حریم گفت‌وگوی تو را حفظ می‌کند.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2 shrink-0">
                            <Link
                                href="/curriculum-roadmap"
                                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black transition hover:opacity-92"
                                style={{ backgroundColor: '#0B2F22', color: '#FAF8F2' }}
                            >
                                <DoorOpen className="size-3.5 text-[#F5CE85]" aria-hidden />
                                <span>بازگشت به راهروی ۱۲ در</span>
                            </Link>
                            <Link
                                href="/discover"
                                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border-2 px-4 py-2 text-xs font-black transition"
                                style={{
                                    backgroundColor: '#FAF8F2',
                                    borderColor: '#0B2F22',
                                    color: '#0B2F22',
                                }}
                            >
                                <Compass className="size-3.5 text-[#C9652B]" aria-hidden />
                                <span>نقطهٔ شروع تو کجاست؟</span>
                            </Link>
                        </div>
                    </section>
                )}

                {/* 1. Core Parent Identity: Bright Sunlit Three-Arch Comparison (No Heavy Dark Boxes) */}
                <section
                    aria-label="جایگاه والد در عمارت رشد"
                    data-testid="veranda-parent-postures"
                    className="space-y-4"
                >
                    <div className="max-w-3xl space-y-1.5">
                        <div className="flex items-center gap-2 text-xs font-black" style={{ color: '#C9652B' }}>
                            <Users className="size-4 shrink-0" aria-hidden />
                            <span>سه الگوی رایج در خانه</span>
                        </div>
                        <h2 className="text-xl font-black leading-snug md:text-2xl" style={{ color: '#0B2F22' }}>
                            والد «همراه آگاه، امن و حمایتگر» است؛ نه تماشاگر نگران و نه کنترل‌گر
                        </h2>
                        <p className="text-xs leading-7 sm:text-sm" style={{ color: '#2E4E40' }}>
                            کیفیت گفت‌وگوی خانه به‌اندازهٔ خود تمرین‌ها در پایداری رشد نوجوان اثر دارد. تفاوت این سه رویکرد روشن است:
                        </p>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-3">
                        {VERANDA_PARENT_POSTURES.map((posture) => (
                            <article
                                key={posture.id}
                                className="flex flex-col justify-between rounded-t-[1.75rem] rounded-b-2xl border-2 p-6"
                                style={{
                                    backgroundColor: posture.isRecommended ? '#F3EBDC' : '#FFFFFF',
                                    borderColor: posture.isRecommended
                                        ? '#C89A54'
                                        : 'rgba(11, 47, 34, 0.14)',
                                    color: '#0B2F22',
                                }}
                            >
                                <div>
                                    <div className="flex items-center gap-2 text-xs font-black">
                                        {posture.isRecommended ? (
                                            <CheckCircle2 className="size-4 shrink-0 text-[#0B2F22]" aria-hidden />
                                        ) : (
                                            <AlertCircle className="size-4 shrink-0 text-[#C9652B]" aria-hidden />
                                        )}
                                        <span
                                            style={{
                                                color: posture.isRecommended ? '#0B2F22' : '#C9652B',
                                            }}
                                        >
                                            {posture.statusLabel}
                                        </span>
                                    </div>
                                    <h3
                                        className="mt-2.5 text-lg font-black"
                                        style={{ color: '#0B2F22' }}
                                    >
                                        {posture.title}
                                    </h3>
                                    <p
                                        className="mt-2.5 text-xs leading-7 sm:text-sm"
                                        style={{ color: '#274639' }}
                                    >
                                        {posture.description}
                                    </p>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                {/* 2. Conversational Support vs Control Comparison */}
                <section
                    aria-label="تفاوت حمایت و کنترل"
                    data-testid="veranda-support-vs-control"
                    className="rounded-3xl border p-6 md:p-8"
                    style={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#C89A54',
                    }}
                >
                    <div className="max-w-3xl space-y-1.5">
                        <div className="flex items-center gap-2 text-xs font-black" style={{ color: '#C9652B' }}>
                            <Scale className="size-4 shrink-0" aria-hidden />
                            <span>مرز عملی در رفتار روزمره</span>
                        </div>
                        <h2 className="text-xl font-black leading-snug md:text-2xl" style={{ color: '#0B2F22' }}>
                            تفاوت حمایت آگاهانه و کنترل‌گری
                        </h2>
                        <p className="text-xs leading-7 sm:text-sm" style={{ color: '#2E4E40' }}>
                            حمایت واقعی استقلال نوجوان را تقویت می‌کند؛ در حالی که کنترل‌گری انگیزهٔ درونی و حس مالکیت او را خاموش می‌سازد.
                        </p>
                    </div>

                    <div className="mt-6 space-y-3.5">
                        {VERANDA_SUPPORT_VS_CONTROL.map((row) => (
                            <div
                                key={row.axis}
                                className="grid gap-3 rounded-2xl border p-4 lg:grid-cols-12"
                                style={{
                                    backgroundColor: '#FAF8F2',
                                    borderColor: 'rgba(11, 47, 34, 0.14)',
                                }}
                            >
                                <div className="lg:col-span-3">
                                    <div className="text-xs font-black" style={{ color: '#C9652B' }}>
                                        محور گفت‌وگو
                                    </div>
                                    <div className="mt-1 text-sm font-black" style={{ color: '#0B2F22' }}>
                                        {row.axis}
                                    </div>
                                </div>
                                <div
                                    className="rounded-xl border-r-4 border p-3.5 lg:col-span-5"
                                    style={{
                                        backgroundColor: '#FFFFFF',
                                        borderColor: 'rgba(11, 47, 34, 0.16)',
                                        borderRightColor: '#0B2F22',
                                    }}
                                >
                                    <div className="flex items-center gap-1.5 text-xs font-black" style={{ color: '#0B2F22' }}>
                                        <CheckCircle2 className="size-3.5 shrink-0 text-[#0B2F22]" aria-hidden />
                                        <span>حمایت آگاهانه</span>
                                    </div>
                                    <p className="mt-1.5 text-xs leading-6" style={{ color: '#274639' }}>
                                        {row.supportive}
                                    </p>
                                </div>
                                <div
                                    className="rounded-xl border-r-4 border p-3.5 lg:col-span-4"
                                    style={{
                                        backgroundColor: '#FFFFFF',
                                        borderColor: 'rgba(201, 101, 43, 0.25)',
                                        borderRightColor: '#C9652B',
                                    }}
                                >
                                    <div className="flex items-center gap-1.5 text-xs font-black" style={{ color: '#C9652B' }}>
                                        <XCircle className="size-3.5 shrink-0 text-[#C9652B]" aria-hidden />
                                        <span>کنترل‌گری</span>
                                    </div>
                                    <p className="mt-1.5 text-xs leading-6" style={{ color: '#274639' }}>
                                        {row.controlling}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* 3. Avoiding Comparison & Financial Pressure + Coach as Path Guide */}
                <section aria-label="پرهیز از مقایسه و فشار مالی و نقش کوچ" className="grid gap-6 lg:grid-cols-12">
                    <article
                        className="rounded-3xl border p-6 lg:col-span-6"
                        style={{
                            backgroundColor: '#FFFFFF',
                            borderColor: 'rgba(11, 47, 34, 0.16)',
                        }}
                    >
                        <div className="flex items-center gap-2 text-xs font-black" style={{ color: '#C9652B' }}>
                            <ShieldCheck className="size-4 shrink-0" aria-hidden />
                            <span>امنیت روانی در خانه</span>
                        </div>
                        <h2 className="mt-2 text-lg font-black sm:text-xl" style={{ color: '#0B2F22' }}>
                            پرهیز از مقایسه و فشار مالی
                        </h2>
                        <ul className="mt-4 space-y-3">
                            {VERANDA_NO_COMPARISON_PRINCIPLES.map((principle) => (
                                <li
                                    key={principle}
                                    className="flex items-start gap-2.5 text-xs leading-7 sm:text-sm"
                                    style={{ color: '#274639' }}
                                >
                                    <CheckCircle2 className="mt-1 size-4 shrink-0 text-[#C9652B]" aria-hidden />
                                    <span>{principle}</span>
                                </li>
                            ))}
                        </ul>
                    </article>

                    <article
                        className="rounded-3xl border p-6 lg:col-span-6"
                        style={{
                            backgroundColor: '#FFFFFF',
                            borderColor: 'rgba(11, 47, 34, 0.16)',
                        }}
                    >
                        <div className="flex items-center gap-2 text-xs font-black" style={{ color: '#C9652B' }}>
                            <Sparkles className="size-4 shrink-0" aria-hidden />
                            <span>هم‌راستایی حرفه‌ای</span>
                        </div>
                        <h2 className="mt-2 text-lg font-black sm:text-xl" style={{ color: '#0B2F22' }}>
                            نقش کوچ به‌عنوان راهنمای مسیر
                        </h2>
                        <p className="mt-2 text-xs leading-7 sm:text-sm" style={{ color: '#2E4E40' }}>
                            کوچ نه معلم خصوصی درسی است و نه تصمیم‌گیرندهٔ جایگزین نوجوان؛ بلکه در کنار نوجوان و خانواده می‌ماند تا تمرین‌های ۱۲ در واقعی و پایدار پیش بروند:
                        </p>
                        <ul className="mt-4 space-y-3">
                            {COACH_GUIDE_PILLARS.map((point) => (
                                <li
                                    key={point}
                                    className="flex items-start gap-2.5 text-xs leading-7 sm:text-sm"
                                    style={{ color: '#274639' }}
                                >
                                    <Compass className="mt-1 size-4 shrink-0 text-[#C9652B]" aria-hidden />
                                    <span>{point}</span>
                                </li>
                            ))}
                        </ul>
                    </article>
                </section>

                {/* 4. General Titles of Monthly Parent Sessions — Single Brief TBD Mention */}
                <section
                    aria-label="عناوین کلی جلسات ماهانهٔ والدین"
                    data-testid="veranda-monthly-parent-topics"
                    className="rounded-3xl border p-6 md:p-8"
                    style={{
                        backgroundColor: '#FFFFFF',
                        borderColor: 'rgba(11, 47, 34, 0.16)',
                    }}
                >
                    <div className="max-w-3xl space-y-1.5">
                        <div className="flex items-center gap-2 text-xs font-black" style={{ color: '#C9652B' }}>
                            <HeartHandshake className="size-4 shrink-0" aria-hidden />
                            <span>محورهای هم‌اندیشی خانواده</span>
                        </div>
                        <h2 className="text-xl font-black md:text-2xl" style={{ color: '#0B2F22' }}>
                            عناوین کلی جلسات ماهانهٔ والدین
                        </h2>
                        <p className="text-xs leading-7 sm:text-sm" style={{ color: '#2E4E40' }}>
                            این ۵ محور برای آشنایی خانواده‌ها با جنس گفت‌وگوهای مشترک در کنار دورهٔ «{MAIN_COURSE_TITLE}» آمده‌اند.
                        </p>
                    </div>

                    <div
                        className="mt-4 flex items-start gap-2.5 rounded-2xl border p-4 text-xs leading-6"
                        style={{
                            backgroundColor: '#F3EBDC',
                            borderColor: 'rgba(200, 154, 84, 0.7)',
                            color: '#0B2F22',
                        }}
                    >
                        <Info className="mt-0.5 size-4 shrink-0 text-[#C9652B]" aria-hidden />
                        <span>
                            <strong>وضعیت برگزاری:</strong> زمان‌بندی و قالب برگزاری جلسات ماهانهٔ والدین و معرفی رسمی کوچ‌ها هنوز نهایی نشده و <strong>{TBD_LABEL}</strong>.
                        </span>
                    </div>

                    <div className="mt-5 grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
                        {MONTHLY_PARENT_SESSION_TOPICS.map((topic) => (
                            <div
                                key={topic.order}
                                className="rounded-2xl border p-4"
                                style={{
                                    backgroundColor: '#FAF8F2',
                                    borderColor: 'rgba(11, 47, 34, 0.14)',
                                }}
                            >
                                <div className="text-xs font-black" style={{ color: '#C9652B' }}>
                                    محور {formatNumber(topic.order)}
                                </div>
                                <h3 className="mt-1.5 text-sm font-black leading-6" style={{ color: '#0B2F22' }}>
                                    {topic.title}
                                </h3>
                                <p className="mt-1.5 text-xs leading-6" style={{ color: '#2E4E40' }}>
                                    {topic.focus}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* 5. Sunlit Conversational Closing Card (Room-Specific Sentence) */}
                <section
                    aria-label="گفت‌وگوی خانواده پیش از شروع"
                    className="grid gap-6 rounded-3xl border-2 p-6 md:p-8 lg:grid-cols-12"
                    style={{
                        background: 'linear-gradient(135deg, #F3EBDC 0%, #FFFFFF 100%)',
                        borderColor: '#C89A54',
                        color: '#0B2F22',
                    }}
                >
                    <div className="space-y-2.5 lg:col-span-7">
                        <div className="text-xs font-black" style={{ color: '#C9652B' }}>
                            آغاز گفت‌وگوی خانواده و کوچ
                        </div>
                        <h2 className="text-xl font-black md:text-2xl" style={{ color: '#0B2F22' }}>
                            دغدغه‌های خانه را پیش از شروع با هم بسنجیم
                        </h2>
                        <p className="text-xs leading-7 sm:text-sm" style={{ color: '#274639' }}>
                            اگر می‌خواهید بدانید سبک گفت‌وگوی فعلی خانه با ریتم دورهٔ «{MAIN_COURSE_TITLE}» چطور هم‌راستا می‌شود، در جلسهٔ ارزیابی بی‌تعارف دربارهٔ شرایط فرزندتان گفت‌وگو می‌کنیم.
                        </p>
                    </div>

                    <div className="flex flex-col justify-center gap-3 lg:col-span-5">
                        <Link
                            href={ASSESSMENT_SESSION_CTA.href}
                            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-black transition hover:opacity-92 sm:text-sm"
                            style={{ backgroundColor: '#C9652B', color: '#FAF8F2' }}
                        >
                            <CalendarCheck2 className="size-4 shrink-0" aria-hidden />
                            <span>{ASSESSMENT_SESSION_CTA.label}</span>
                        </Link>
                        <Link
                            href="/curriculum-roadmap"
                            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border-2 px-5 py-2.5 text-xs font-black transition hover:bg-[#0B2F22] hover:text-[#FAF8F2]"
                            style={{
                                backgroundColor: '#FFFFFF',
                                borderColor: '#0B2F22',
                                color: '#0B2F22',
                            }}
                        >
                            <span>دیدن نقش خانواده و کوچ در راهروی ۱۲ در</span>
                            <ArrowLeft className="size-4 shrink-0 text-[#C9652B]" aria-hidden />
                        </Link>
                    </div>
                </section>
            </div>

            <PublicNextRoomBar
                currentPath="/coaching"
                variant="light"
                roomNote="از ایوان به اتاق آینده بروید و با ۴ پرسش کوتاه ببینید کدام در برای شروع مناسب‌تر است."
            />
        </div>
    );
}

CoachingIndex.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
