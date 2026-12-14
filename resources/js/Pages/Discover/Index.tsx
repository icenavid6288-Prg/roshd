import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    Bookmark,
    BookmarkCheck,
    CalendarCheck2,
    Compass,
    DoorOpen,
    Footprints,
    Lightbulb,
    RotateCcw,
} from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';
import { PublicNextRoomBar } from '@/Components/Mansion/PublicRoomFrame';
import {
    FutureWindowAtmosphereHeader,
    useVisitorRole,
} from '@/Components/Mansion/RoomAtmospheres';
import { CURRICULUM_STAGES } from '@/lib/curriculum';
import { formatNumber } from '@/lib/format';
import {
    ASSESSMENT_SESSION_CTA,
    MAIN_COURSE_TITLE,
    formatPortfolioBookmarkCounter,
    getCorridorDoorMeta,
    type MansionVisitorRole,
} from '@/lib/mansionRooms';
import { useSharedRoadmapProgress } from '@/lib/roadmapProgress';
import type { StartingPointResultEntity } from '@/lib/sharedMansionContract';
import type { PageProps } from '@/types';

type StartingAgeGroup = '13_14' | '15_17' | '18_20';
type StartingPriority = 'identity' | 'habits' | 'expression' | 'project';
type StartingPace = 'guided' | 'practical' | 'family';

interface StartingPointRecommendation {
    headline: string;
    reasonText: string;
    primaryDoorNumber: number;
    nextRelatedDoorNumber: number;
    doorNumbers: number[];
    practicalActionTitle: string;
    practicalActionBody: string;
    nextRoomHref: string;
    nextRoomLabel: string;
}

const ROLE_CHOICES: Array<{ id: MansionVisitorRole; title: string; desc: string }> = [
    {
        id: 'teen',
        title: 'نوجوان هستم',
        desc: 'می‌خواهم ببینم از کدام درِ راهروی ۱۲ در شروع کنم و چه تمرین کوتاهی همین امروز انجام دهم.',
    },
    {
        id: 'parent',
        title: 'والد هستم',
        desc: 'می‌خواهم نقطهٔ ورود مناسب برای فرزندم و یک قدم گفت‌وگوی آرام در خانه را بشناسم.',
    },
];

const AGE_CHOICES: Array<{ id: StartingAgeGroup; title: string; desc: string }> = [
    {
        id: '13_14',
        title: '۱۳ تا ۱۴ سال',
        desc: 'تمرکز اولیه بر خودشناسی، ذهنیت رشد و ساختن عادت‌های ساده و پایدار',
    },
    {
        id: '15_17',
        title: '۱۵ تا ۱۷ سال',
        desc: 'تمرکز بر نظم شخصی، فن بیان، سواد دیجیتال و بررسی رشته و آیندهٔ شغلی',
    },
    {
        id: '18_20',
        title: '۱۸ تا ۲۰ سال',
        desc: 'تمرکز بر ساخت نمونه‌کار واقعی، حل مسئله و اجرای پروژهٔ آزمایشی',
    },
];

const PRIORITY_CHOICES: Array<{
    id: StartingPriority;
    title: string;
    desc: string;
    doors: number[];
    reasonParent: string;
    reasonTeen: string;
    actionParent: { title: string; body: string };
    actionTeen: { title: string; body: string };
}> = [
    {
        id: 'identity',
        title: 'شناخت ارزش‌ها و انتخاب جهت',
        desc: 'هنوز روشن نیست از کجا شروع کنیم و کدام شاخهٔ تحصیلی یا مهارتی سازگارتر است.',
        doors: [1, 2, 8],
        reasonParent:
            'وقتی سردرگمی در انتخاب جهت وجود دارد، شروع از خودشناسی و ذهنیت رشد (درهای ۱ و ۲) جلوی تصمیم‌های عجولانه را می‌گیرد و بعد درِ ۸ بررسی واقع‌بینانهٔ شغل و رشته را ممکن می‌کند.',
        reasonTeen:
            'وقتی هنوز مطمئن نیستی کدام شاخه به تو می‌خورد، درهای ۱ و ۲ کمک می‌کنند کنجکاوی‌ها و سبک یادگیری خودت را بشناسی و بعد در درِ ۸ سه گزینهٔ واقعی را مقایسه کنی.',
        actionParent: {
            title: 'گفت‌وگوی ۱۰ دقیقه‌ای بدون قضاوت',
            body: 'امشب بدون مقایسه و نصیحت از فرزندتان بپرسید: «در یک ماه گذشته کدام کار یا موضوع برایت آن‌قدر جالب بوده که گذر زمان را حس نکرده‌ای؟» و فقط پاسخ او را یادداشت کنید.',
        },
        actionTeen: {
            title: 'فهرست ۳ کنجکاوی واقعی در ۱۰ دقیقه',
            body: 'روی یک برگه سه موضوعی را بنویس که حتی بدون نمره و امتحان دوست داری درباره‌شان بخوانی یا امتحانشان کنی؛ این اولین یادداشت برای درِ ۱ است.',
        },
    },
    {
        id: 'habits',
        title: 'نظم شخصی، تمرکز و عبور از اهمال‌کاری',
        desc: 'نیاز به تقویم هفتگی متعادل، ذهنیت رشد و عادت‌سازی بدون فشار.',
        doors: [2, 3, 7],
        reasonParent:
            'اهمال‌کاری معمولاً نشانهٔ تنبلی نیست؛ نشانهٔ نبودن سیستم ساده و قابل اجراست. درهای ۲ و ۳ ذهنیت رشد و نظم هفتگی را می‌سازند و درِ ۷ حواس‌پرتی دیجیتال را مدیریت می‌کند.',
        reasonTeen:
            'برای اینکه نظم شخصی از غر زدن اطرافیان جدا شود و دست خودت بیفتد، درهای ۲ و ۳ کمک می‌کنند یک عادت کوچک ۲۱ روزه بسازی و درِ ۷ مصرف دیجیتال را به نفع خودت تنظیم کنی.',
        actionParent: {
            title: 'جایگزینی یک تذکر با یک پرسش حمایتی',
            body: 'به‌جای یادآوری چندبارهٔ برنامه‌ها، یک بار آرام بپرسید: «برای اینکه کار این هفته‌ات ساده‌تر شروع شود، چه چیز کوچکی در محیط خانه کمکت می‌کند؟»',
        },
        actionTeen: {
            title: 'قانون یک عادت ۱۵ دقیقه‌ای برای ۷ روز',
            body: 'فقط یک کار کوچک (مثل ۱۵ دقیقه مطالعه یا تمرین مهارت) را انتخاب کن، ساعت مشخصش را روی کاغذ بنویس و فقط تیک امروزش را بزن.',
        },
    },
    {
        id: 'expression',
        title: 'ارتباط سالم، فن بیان و اعتمادبه‌نفس',
        desc: 'تقویت ارائه در جمع، گفت‌وگوی مؤثر با خانواده و همکاری در تیم.',
        doors: [4, 5, 6],
        reasonParent:
            'اعتمادبه‌نفس در بیان با دستور «خجالت نکش» ساخته نمی‌شود؛ درهای ۴ تا ۶ به ترتیب گوش‌دادن فعال، ساختار پیام برای ارائهٔ ۳ دقیقه‌ای و تمرین کار تیمی را در محیط امن جلو می‌برند.',
        reasonTeen:
            'درهای ۴ تا ۶ کمک می‌کنند قبل از هر ارائهٔ سخت، اول گفت‌وگوی شفاف و بعد ساختار یک سخنرانی ۳ دقیقه‌ای واقعی را تمرین کنی تا صدایت با آرامش شنیده شود.',
        actionParent: {
            title: 'شنیدن یک ارائهٔ ۲ دقیقه‌ای در خانه',
            body: 'از فرزندتان بخواهید دربارهٔ یک فیلم، کتاب یا موضوع مورد علاقه‌اش ۲ دقیقه توضیح دهد؛ بدون قطع‌کردن حرفش گوش دهید و در پایان فقط دو نکتهٔ مثبت واقعی بگویید.',
        },
        actionTeen: {
            title: 'ضبط یک توضیح ۹۰ ثانیه‌ای برای خودت',
            body: 'یک موضوع که دوست داری را انتخاب کن و در ۹۰ ثانیه با صدای خودت توضیح بده «چرا این موضوع مهم است؟» — فقط برای خودت گوش بده تا یک نکتهٔ قابل بهبود پیدا کنی.',
        },
    },
    {
        id: 'project',
        title: 'ساخت نمونه‌کار و اجرای پروژهٔ واقعی',
        desc: 'تبدیل ایده و مسئلهٔ واقعی به محصول آزمایشی و پروندهٔ آینده.',
        doors: [8, 9, 10, 11, 12],
        reasonParent:
            'برای نوجوانی که آمادهٔ تجربهٔ عملی است، درهای ۹ تا ۱۲ کمک می‌کنند به‌جای خیال‌پردازی یا فشار مالی زودهنگام، یک مسئلهٔ واقعی اطرافش را بررسی کند و نسخهٔ آزمایشی کم‌هزینه بسازد.',
        reasonTeen:
            'اگر می‌خواهی از حرف به عمل بروی، درِ ۹ یاد می‌دهد چطور یک مشکل واقعی پیدا کنی، درِ ۱۰ و ۱۱ نسخهٔ آزمایشی بسازی و درِ ۱۲ همه‌چیز را در کیف نمونه‌کار آینده جمع کنی.',
        actionParent: {
            title: 'حمایت از مشاهدهٔ یک مسئلهٔ روزمره',
            body: 'با فرزندتان دربارهٔ یک مشکل ساده در مدرسه یا محله گفت‌وگو کنید و از او بپرسید: «اگر قرار بود با هزینهٔ خیلی کم یک کمک کوچک برای این مسئله طراحی شود، اولین پرسش از مخاطب چه بود؟»',
        },
        actionTeen: {
            title: 'ثبت ۳ مسئلهٔ واقعی اطراف خودت',
            body: 'در ۱۰ دقیقه سه دردسر کوچک که این هفته در مدرسه، خانه یا جمع دوستان دیدی یادداشت کن و جلوی هرکدام بنویس چه کسی بیشتر از آن اذیت می‌شود.',
        },
    },
];

const PACE_CHOICES: Array<{ id: StartingPace; title: string; desc: string }> = [
    {
        id: 'guided',
        title: 'شروع گام‌به‌گام با مرور درها',
        desc: 'ابتدا درهای پیشنهادی را در تالار نقشه باز کنیم و بعد وارد جلسهٔ ارزیابی شویم.',
    },
    {
        id: 'practical',
        title: 'تمرکز روی دست‌ساخته‌ها و نمونه‌کار',
        desc: 'اول ببینیم چه دست‌ساخته‌هایی تولید می‌شود و کدام‌ها را در کیف آینده نشان کنیم.',
    },
    {
        id: 'family',
        title: 'هم‌راستایی خانواده و کوچ پیش از شروع',
        desc: 'جایگاه والد و کوچ را در ایوان مرور کنیم و بعد گفت‌وگوی ارزیابی را هماهنگ کنیم.',
    },
];

function buildInitialPathSuggestion(params: {
    role: MansionVisitorRole;
    age: StartingAgeGroup;
    priority: StartingPriority;
    pace: StartingPace;
}): StartingPointRecommendation {
    const priorityObj =
        PRIORITY_CHOICES.find((p) => p.id === params.priority) ?? PRIORITY_CHOICES[0];

    const ageDoorMap: Record<StartingAgeGroup, number> = {
        '13_14': 1,
        '15_17': 3,
        '18_20': 8,
    };

    const combinedDoors = Array.from(
        new Set([ageDoorMap[params.age], ...priorityObj.doors])
    )
        .sort((a, b) => a - b)
        .slice(0, 3);

    const primaryDoorNumber = combinedDoors[0] ?? 1;
    const nextRelatedDoorNumber =
        combinedDoors[1] ?? Math.min(12, primaryDoorNumber + 1);

    const isParent = params.role === 'parent';
    const action = isParent ? priorityObj.actionParent : priorityObj.actionTeen;

    return {
        headline: isParent
            ? `پیشنهاد نقطهٔ ورود برای فرزندتان: ${priorityObj.title}`
            : `پیشنهاد نقطهٔ شروع برای تو: ${priorityObj.title}`,
        reasonText: isParent ? priorityObj.reasonParent : priorityObj.reasonTeen,
        primaryDoorNumber,
        nextRelatedDoorNumber,
        doorNumbers: combinedDoors,
        practicalActionTitle: action.title,
        practicalActionBody: action.body,
        nextRoomHref:
            params.pace === 'family'
                ? '/coaching'
                : params.pace === 'practical'
                  ? '/courses'
                  : `/curriculum-roadmap?stage=${primaryDoorNumber}`,
        nextRoomLabel:
            params.pace === 'family'
                ? 'رفتن به ایوان خانواده و کوچ'
                : params.pace === 'practical'
                  ? 'دیدن دیوار دست‌ساخته‌ها در کارگاه'
                  : `باز کردن در ${formatNumber(primaryDoorNumber)} در تالار نقشه`,
    };
}

export default function DiscoverIndex() {
    const pageProps = usePage<
        PageProps & {
            savedStartingPoint?: StartingPointResultEntity | null;
            portfolioStageIds?: number[];
        }
    >().props;
    const savedStartingPoint = pageProps.savedStartingPoint ?? null;
    const serverPortfolioIds = Array.isArray(pageProps.portfolioStageIds)
        ? pageProps.portfolioStageIds
        : undefined;

    const [persistedRole, setPersistedRole] = useVisitorRole();
    const activeRole: MansionVisitorRole =
        persistedRole ?? savedStartingPoint?.role ?? 'teen';

    const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
    const [age, setAge] = useState<StartingAgeGroup>(
        (savedStartingPoint?.ageGroup as StartingAgeGroup) || '15_17'
    );
    const [priority, setPriority] = useState<StartingPriority>(
        (savedStartingPoint?.priority as StartingPriority) || 'identity'
    );
    const [pace, setPace] = useState<StartingPace>(
        (savedStartingPoint?.pace as StartingPace) || 'guided'
    );
    const {
        progress,
        bookmarkedIds: portfolioIds,
        toggleBookmark,
    } = useSharedRoadmapProgress(serverPortfolioIds);
    const lastSavedKeyRef = useRef<string>(
        savedStartingPoint
            ? `${savedStartingPoint.role}:${savedStartingPoint.ageGroup}:${savedStartingPoint.priority}:${savedStartingPoint.pace}`
            : ''
    );

    const recommendation = useMemo(
        () => buildInitialPathSuggestion({ role: activeRole, age, priority, pace }),
        [activeRole, age, priority, pace]
    );

    // Sync Starting Point recommendation to shared server storage when Step 5 is reached
    useEffect(() => {
        if (step !== 5 || typeof window === 'undefined') return;
        const payloadKey = `${activeRole}:${age}:${priority}:${pace}`;
        if (lastSavedKeyRef.current === payloadKey) return;
        lastSavedKeyRef.current = payloadKey;
        fetch('/api/v1/mansion/starting-point', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
            body: JSON.stringify({
                role: activeRole,
                ageGroup: age,
                priority,
                pace,
                recommendedDoorNumbers: recommendation.doorNumbers,
                primaryDoorNumber: recommendation.primaryDoorNumber,
                headline: recommendation.headline,
            }),
        }).catch(() => {});
    }, [step, activeRole, age, priority, pace, recommendation]);

    const nextRelatedStage = useMemo(
        () =>
            CURRICULUM_STAGES.find(
                (s) => s.stageNumber === recommendation.nextRelatedDoorNumber
            ) ?? CURRICULUM_STAGES[1],
        [recommendation.nextRelatedDoorNumber]
    );

    const handleRolePick = (nextRole: MansionVisitorRole, advance = false) => {
        setPersistedRole(nextRole);
        if (advance) {
            setStep(2);
        }
    };

    const handleUnmarkPortfolio = (stageNum: number) => {
        toggleBookmark(stageNum);
    };

    return (
        <div
            className="min-h-screen transition-colors"
            style={{ backgroundColor: '#FAF8F2', color: '#0B2F22' }}
            data-testid="public-future-room-page"
        >
            <Head title="اتاق آینده · نقطهٔ شروع تو کجاست؟ | عمارت رشد" />

            <FutureWindowAtmosphereHeader
                title="اتاق آینده — نقطهٔ شروع تو کجاست؟"
                subtitle={
                    activeRole === 'parent'
                        ? `از پنجرهٔ این اتاق با ۴ پرسش کوتاه ببینید کدام درهای دورهٔ «${MAIN_COURSE_TITLE}» نقطهٔ ورود مناسب‌تری برای فرزندتان هستند و کدام قدم کوتاه را در خانه بردارید.`
                        : `از پنجرهٔ این اتاق با ۴ پرسش کوتاه ببین از کدام درِ راهروی ۱۲ در شروع کنی بهتر است، درِ بعدی مرتبط کدام است و همین امروز چه قدم ۱۰ دقیقه‌ای برداری.`
                }
                role={persistedRole}
                onRoleChange={(next) => handleRolePick(next, false)}
            />

            <div className="container-site space-y-7 py-8 md:py-10">
                {/* Explicit Non-Diagnostic Disclaimer */}
                <div
                    data-testid="starting-point-disclaimer"
                    role="note"
                    className="flex items-start gap-3 rounded-2xl border p-4 sm:p-5"
                    style={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#C89A54',
                    }}
                >
                    <AlertCircle className="mt-0.5 size-5 shrink-0 text-[#C9652B]" aria-hidden />
                    <div className="space-y-1 text-xs leading-6 sm:text-sm">
                        <div className="font-black" style={{ color: '#0B2F22' }}>
                            توضیح شفاف پیش از شروع
                        </div>
                        <p style={{ color: '#2E4E40' }}>
                            نتیجهٔ بخش «نقطهٔ شروع تو کجاست؟» <strong>فقط یک پیشنهاد مسیر اولیه</strong> برای آشنایی با درهای دورهٔ «{MAIN_COURSE_TITLE}» است و جایگزین ارزیابی تخصصی یا جلسهٔ طراحی مسیر نیست.
                        </p>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
                    {/* Interactive 4-Step Starting Point Wizard (8 Cols) */}
                    <section
                        aria-label="راهنمای نقطهٔ شروع تو کجاست؟"
                        className="rounded-3xl border p-5 sm:p-7 lg:col-span-8"
                        style={{
                            backgroundColor: '#FFFFFF',
                            borderColor: 'rgba(11, 47, 34, 0.18)',
                        }}
                    >
                        {/* Step Tabs */}
                        <div
                            role="tablist"
                            aria-label="گام‌های راهنمای نقطهٔ شروع"
                            className="mb-6 grid grid-cols-5 gap-1.5 rounded-2xl border p-1.5"
                            style={{
                                backgroundColor: '#FAF8F2',
                                borderColor: 'rgba(11, 47, 34, 0.14)',
                            }}
                        >
                            {[
                                { id: 1 as const, label: '۱. نقش' },
                                { id: 2 as const, label: '۲. سن' },
                                { id: 3 as const, label: '۳. اولویت' },
                                { id: 4 as const, label: '۴. سبک' },
                                { id: 5 as const, label: '۵. پیشنهاد' },
                            ].map((item) => {
                                const active = step === item.id;
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={active}
                                        onClick={() => setStep(item.id)}
                                        className="min-h-[42px] cursor-pointer rounded-xl px-1.5 py-2 text-center text-[11px] font-black transition sm:text-xs"
                                        style={{
                                            backgroundColor: active ? '#0B2F22' : 'transparent',
                                            color: active ? '#FAF8F2' : '#355446',
                                        }}
                                    >
                                        {item.label}
                                    </button>
                                );
                            })}
                        </div>

                        {step === 1 && (
                            <div className="space-y-4">
                                <div>
                                    <div className="text-xs font-black" style={{ color: '#C9652B' }}>
                                        پرسش ۱ از ۴
                                    </div>
                                    <h2 className="mt-1 text-lg font-black sm:text-xl" style={{ color: '#0B2F22' }}>
                                        از کدام زاویه به دنبال نقطهٔ شروع هستید؟
                                    </h2>
                                </div>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    {ROLE_CHOICES.map((choice) => {
                                        const selected = activeRole === choice.id;
                                        return (
                                            <button
                                                key={choice.id}
                                                type="button"
                                                onClick={() => handleRolePick(choice.id, true)}
                                                className="min-h-[86px] cursor-pointer rounded-2xl border p-4 text-right transition"
                                                style={{
                                                    backgroundColor: selected ? '#0B2F22' : '#FAF8F2',
                                                    borderColor: selected ? '#C9652B' : 'rgba(11, 47, 34, 0.18)',
                                                    color: selected ? '#FAF8F2' : '#0B2F22',
                                                }}
                                            >
                                                <div className="text-sm font-black">{choice.title}</div>
                                                <p
                                                    className="mt-1 text-xs leading-6"
                                                    style={{ color: selected ? '#DCE6DF' : '#355446' }}
                                                >
                                                    {choice.desc}
                                                </p>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="space-y-4">
                                <div>
                                    <div className="text-xs font-black" style={{ color: '#C9652B' }}>
                                        پرسش ۲ از ۴
                                    </div>
                                    <h2 className="mt-1 text-lg font-black sm:text-xl" style={{ color: '#0B2F22' }}>
                                        نوجوان در کدام بازهٔ سنی قرار دارد؟
                                    </h2>
                                </div>
                                <div className="grid gap-3">
                                    {AGE_CHOICES.map((choice) => {
                                        const selected = age === choice.id;
                                        return (
                                            <button
                                                key={choice.id}
                                                type="button"
                                                onClick={() => {
                                                    setAge(choice.id);
                                                    setStep(3);
                                                }}
                                                className="min-h-[72px] cursor-pointer rounded-2xl border p-4 text-right transition"
                                                style={{
                                                    backgroundColor: selected ? '#0B2F22' : '#FAF8F2',
                                                    borderColor: selected ? '#C9652B' : 'rgba(11, 47, 34, 0.18)',
                                                    color: selected ? '#FAF8F2' : '#0B2F22',
                                                }}
                                            >
                                                <div className="text-sm font-black">{choice.title}</div>
                                                <p
                                                    className="mt-1 text-xs leading-6"
                                                    style={{ color: selected ? '#DCE6DF' : '#355446' }}
                                                >
                                                    {choice.desc}
                                                </p>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {step === 3 && (
                            <div className="space-y-4">
                                <div>
                                    <div className="text-xs font-black" style={{ color: '#C9652B' }}>
                                        پرسش ۳ از ۴
                                    </div>
                                    <h2 className="mt-1 text-lg font-black sm:text-xl" style={{ color: '#0B2F22' }}>
                                        مهم‌ترین دغدغه یا نیاز فعلی کدام است؟
                                    </h2>
                                </div>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    {PRIORITY_CHOICES.map((choice) => {
                                        const selected = priority === choice.id;
                                        return (
                                            <button
                                                key={choice.id}
                                                type="button"
                                                onClick={() => {
                                                    setPriority(choice.id);
                                                    setStep(4);
                                                }}
                                                className="min-h-[90px] cursor-pointer rounded-2xl border p-4 text-right transition"
                                                style={{
                                                    backgroundColor: selected ? '#0B2F22' : '#FAF8F2',
                                                    borderColor: selected ? '#C9652B' : 'rgba(11, 47, 34, 0.18)',
                                                    color: selected ? '#FAF8F2' : '#0B2F22',
                                                }}
                                            >
                                                <div className="text-sm font-black">{choice.title}</div>
                                                <p
                                                    className="mt-1 text-xs leading-6"
                                                    style={{ color: selected ? '#DCE6DF' : '#355446' }}
                                                >
                                                    {choice.desc}
                                                </p>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {step === 4 && (
                            <div className="space-y-4">
                                <div>
                                    <div className="text-xs font-black" style={{ color: '#C9652B' }}>
                                        پرسش ۴ از ۴
                                    </div>
                                    <h2 className="mt-1 text-lg font-black sm:text-xl" style={{ color: '#0B2F22' }}>
                                        دوست دارید اولین قدم را چگونه بردارید؟
                                    </h2>
                                </div>
                                <div className="grid gap-3">
                                    {PACE_CHOICES.map((choice) => {
                                        const selected = pace === choice.id;
                                        return (
                                            <button
                                                key={choice.id}
                                                type="button"
                                                onClick={() => {
                                                    setPace(choice.id);
                                                    setStep(5);
                                                }}
                                                className="min-h-[76px] cursor-pointer rounded-2xl border p-4 text-right transition"
                                                style={{
                                                    backgroundColor: selected ? '#0B2F22' : '#FAF8F2',
                                                    borderColor: selected ? '#C9652B' : 'rgba(11, 47, 34, 0.18)',
                                                    color: selected ? '#FAF8F2' : '#0B2F22',
                                                }}
                                            >
                                                <div className="text-sm font-black">{choice.title}</div>
                                                <p
                                                    className="mt-1 text-xs leading-6"
                                                    style={{ color: selected ? '#DCE6DF' : '#355446' }}
                                                >
                                                    {choice.desc}
                                                </p>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {step === 5 && (
                            <div className="space-y-5" data-testid="starting-point-result">
                                <div
                                    className="rounded-2xl border p-4 text-xs leading-6 font-bold"
                                    style={{
                                        backgroundColor: '#FAF8F2',
                                        borderColor: '#C9652B',
                                        color: '#0B2F22',
                                    }}
                                >
                                    یادآوری: این خروجی <strong>فقط یک پیشنهاد مسیر اولیه</strong> است و جایگزین ارزیابی تخصصی یا جلسهٔ طراحی مسیر نیست.
                                </div>

                                <div>
                                    <div className="inline-flex items-center gap-1.5 text-xs font-black" style={{ color: '#C9652B' }}>
                                        <Compass className="size-4" aria-hidden />
                                        <span>پیشنهاد اولیه در دورهٔ «{MAIN_COURSE_TITLE}»</span>
                                    </div>
                                    <h2 className="mt-1.5 text-lg font-black sm:text-xl" style={{ color: '#0B2F22' }}>
                                        {recommendation.headline}
                                    </h2>
                                </div>

                                {/* 1. Reason for Suggestion + 2. Next Related Door + 3. Short Practical Step */}
                                <div className="grid gap-3.5 md:grid-cols-2">
                                    <div
                                        data-testid="starting-point-reason"
                                        className="rounded-2xl border p-4"
                                        style={{
                                            backgroundColor: '#FAF8F2',
                                            borderColor: 'rgba(11, 47, 34, 0.16)',
                                        }}
                                    >
                                        <div className="flex items-center gap-1.5 text-xs font-black" style={{ color: '#C9652B' }}>
                                            <Lightbulb className="size-4 shrink-0" aria-hidden />
                                            <span>چرا این پیشنهاد برای شما مناسب‌تر است؟</span>
                                        </div>
                                        <p className="mt-2 text-xs leading-7" style={{ color: '#274639' }}>
                                            {recommendation.reasonText}
                                        </p>
                                    </div>

                                    <div
                                        data-testid="starting-point-practical-step"
                                        className="rounded-2xl border-2 p-4"
                                        style={{
                                            backgroundColor: '#F5F0E3',
                                            borderColor: '#C89A54',
                                        }}
                                    >
                                        <div className="flex items-center gap-1.5 text-xs font-black" style={{ color: '#0B2F22' }}>
                                            <Footprints className="size-4 shrink-0 text-[#C9652B]" aria-hidden />
                                            <span>قدم عملی کوتاه (۱۰ تا ۱۵ دقیقه)</span>
                                        </div>
                                        <div className="mt-1.5 text-sm font-black" style={{ color: '#0B2F22' }}>
                                            {recommendation.practicalActionTitle}
                                        </div>
                                        <p className="mt-1.5 text-xs leading-6" style={{ color: '#274639' }}>
                                            {recommendation.practicalActionBody}
                                        </p>
                                    </div>
                                </div>

                                {/* Linked Next Related Door Highlight */}
                                <div
                                    data-testid="starting-point-next-door"
                                    className="flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center"
                                    style={{
                                        backgroundColor: '#FFFFFF',
                                        borderColor: 'rgba(11, 47, 34, 0.2)',
                                    }}
                                >
                                    <div className="space-y-1">
                                        <div className="text-[11px] font-black" style={{ color: '#C9652B' }}>
                                            درِ بعدی مرتبط پس از در {formatNumber(recommendation.primaryDoorNumber)}
                                        </div>
                                        <div className="text-sm font-black" style={{ color: '#0B2F22' }}>
                                            در {formatNumber(nextRelatedStage.stageNumber)} · {nextRelatedStage.title}
                                        </div>
                                        <p className="text-xs leading-6" style={{ color: '#2E4E40' }}>
                                            خروجی مورد انتظار: {nextRelatedStage.deliverable}
                                        </p>
                                    </div>
                                    <Link
                                        href={`/curriculum-roadmap?stage=${nextRelatedStage.stageNumber}`}
                                        className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-xs font-black transition hover:bg-[#0B2F22] hover:text-[#FAF8F2]"
                                        style={{
                                            backgroundColor: '#FAF8F2',
                                            borderColor: '#0B2F22',
                                            color: '#0B2F22',
                                        }}
                                    >
                                        <span>باز کردن در {formatNumber(nextRelatedStage.stageNumber)}</span>
                                        <ArrowLeft className="size-3.5" aria-hidden />
                                    </Link>
                                </div>

                                {/* Suggested Doors in the 12-Door Corridor */}
                                <div className="grid gap-3 md:grid-cols-3">
                                    {recommendation.doorNumbers.map((doorNum, idx) => {
                                        const st = CURRICULUM_STAGES.find((s) => s.stageNumber === doorNum);
                                        const meta = getCorridorDoorMeta(doorNum);
                                        if (!st) return null;
                                        return (
                                            <Link
                                                key={doorNum}
                                                href={`/curriculum-roadmap?stage=${doorNum}`}
                                                className="flex flex-col justify-between rounded-2xl border p-4 transition hover:border-[#C9652B]"
                                                style={{
                                                    backgroundColor: '#FAF8F2',
                                                    borderColor:
                                                        idx === 0 ? '#C9652B' : 'rgba(11, 47, 34, 0.18)',
                                                }}
                                            >
                                                <div>
                                                    <div className="text-[11px] font-black" style={{ color: '#C9652B' }}>
                                                        {idx === 0 ? 'نقطهٔ ورود پیشنهادی · ' : ''}
                                                        {meta.doorLabel} · فاز {formatNumber(st.phaseNumber)}
                                                    </div>
                                                    <div className="mt-1 text-sm font-black" style={{ color: '#0B2F22' }}>
                                                        {st.title}
                                                    </div>
                                                    <p className="mt-1.5 text-xs leading-6" style={{ color: '#355446' }}>
                                                        خروجی مورد انتظار: {st.deliverable}
                                                    </p>
                                                </div>
                                                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-black" style={{ color: '#0B2F22' }}>
                                                    <span>باز کردن این در</span>
                                                    <ArrowLeft className="size-3.5 text-[#C9652B]" aria-hidden />
                                                </span>
                                            </Link>
                                        );
                                    })}
                                </div>

                                <div
                                    className="flex flex-wrap items-center justify-between gap-3 border-t pt-4"
                                    style={{ borderColor: 'rgba(11, 47, 34, 0.14)' }}
                                >
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <Link
                                            href={ASSESSMENT_SESSION_CTA.href}
                                            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-black transition hover:opacity-92"
                                            style={{ backgroundColor: '#C9652B', color: '#FAF8F2' }}
                                        >
                                            <CalendarCheck2 className="size-4 shrink-0" aria-hidden />
                                            <span>{ASSESSMENT_SESSION_CTA.label}</span>
                                        </Link>
                                        <Link
                                            href={recommendation.nextRoomHref}
                                            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-black transition hover:opacity-92"
                                            style={{ backgroundColor: '#0B2F22', color: '#FAF8F2' }}
                                        >
                                            <DoorOpen className="size-4 text-[#F5CE85]" aria-hidden />
                                            <span>{recommendation.nextRoomLabel}</span>
                                        </Link>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setStep(1)}
                                        className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 text-xs font-bold hover:underline"
                                        style={{ color: '#355446' }}
                                    >
                                        <RotateCcw className="size-3.5" aria-hidden />
                                        <span>تکرار پرسش‌ها</span>
                                    </button>
                                </div>
                            </div>
                        )}

                        {step > 1 && step < 5 && (
                            <div
                                className="mt-6 flex items-center justify-between border-t pt-4"
                                style={{ borderColor: 'rgba(11, 47, 34, 0.14)' }}
                            >
                                <button
                                    type="button"
                                    onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : 1))}
                                    className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 text-xs font-bold"
                                    style={{ color: '#355446' }}
                                >
                                    <ArrowRight className="size-4" aria-hidden />
                                    <span>پرسش قبلی</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setStep(5)}
                                    className="min-h-[42px] cursor-pointer text-xs font-black hover:underline"
                                    style={{ color: '#C9652B' }}
                                >
                                    مشاهدهٔ سریع پیشنهاد اولیه
                                </button>
                            </div>
                        )}
                    </section>

                    {/* Honest Future Portfolio Bookmark Shelf (4 Cols) */}
                    <aside
                        data-testid="future-room-portfolio-summary"
                        aria-label="خروجی‌های نشان‌شده در کیف نمونه‌کار آینده"
                        className="rounded-3xl border p-5 sm:p-6 lg:col-span-4"
                        style={{
                            backgroundColor: '#0B2F22',
                            borderColor: '#C89A54',
                            color: '#FAF8F2',
                        }}
                    >
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 text-sm font-black">
                                <Bookmark className="size-4 text-[#C9652B]" aria-hidden />
                                <span>کیف نمونه‌کار آینده</span>
                            </div>
                            <span className="text-xs font-black tabular-nums" style={{ color: '#F5CE85' }}>
                                {formatNumber(progress.bookmarkedCount)} نشان‌شده از ۱۲
                            </span>
                        </div>

                        <div
                            className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-[11px] font-bold"
                            style={{
                                backgroundColor: 'rgba(250, 248, 242, 0.06)',
                                borderColor: 'rgba(200, 154, 84, 0.35)',
                                color: '#FAF8F2',
                            }}
                        >
                            <span>{progress.currentDoor.doorLabel} ({progress.currentDoor.title}) فعلی</span>
                            <span className="tabular-nums" style={{ color: '#F5CE85' }}>
                                {progress.progressSummaryLabel}
                            </span>
                        </div>

                        <p className="mt-2 text-xs leading-6" style={{ color: '#DCE6DF' }}>
                            {formatPortfolioBookmarkCounter(portfolioIds.length)}. این فهرست فقط برای نشان‌کردن دست‌ساخته‌های مورد علاقه است و با اپ موبایل همگام می‌ماند.
                        </p>

                        {portfolioIds.length > 0 ? (
                            <ul className="mt-4 space-y-2.5">
                                {portfolioIds.map((num) => {
                                    const st = CURRICULUM_STAGES.find((s) => s.stageNumber === num);
                                    if (!st) return null;
                                    return (
                                        <li
                                            key={num}
                                            className="flex items-start justify-between gap-2 rounded-xl border p-3 text-xs"
                                            style={{
                                                backgroundColor: 'rgba(250, 248, 242, 0.06)',
                                                borderColor: 'rgba(200, 154, 84, 0.35)',
                                            }}
                                        >
                                            <div className="flex items-start gap-2">
                                                <BookmarkCheck className="mt-0.5 size-3.5 shrink-0 text-[#F5CE85]" aria-hidden />
                                                <div>
                                                    <div className="font-black" style={{ color: '#F5CE85' }}>
                                                        در {formatNumber(num)} · {st.title}
                                                    </div>
                                                    <div className="mt-0.5 leading-5" style={{ color: '#FAF8F2' }}>
                                                        {st.deliverable}
                                                    </div>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleUnmarkPortfolio(num)}
                                                aria-label={`برداشتن نشان در ${formatNumber(num)}`}
                                                className="shrink-0 cursor-pointer rounded-md px-1.5 py-1 text-[10px] font-bold transition hover:bg-white/10"
                                                style={{ color: '#DCE6DF' }}
                                            >
                                                حذف نشان
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        ) : (
                            <div
                                className="mt-4 rounded-xl border p-4 text-xs leading-6"
                                style={{
                                    borderColor: 'rgba(200, 154, 84, 0.35)',
                                    color: '#DCE6DF',
                                }}
                            >
                                هنوز خروجی‌ای نشان نکرده‌اید. وارد تالار نقشه شوید و خروجی مورد انتظار درهایی را که برایتان جذاب است نشان کنید تا در کیف مرور شوند.
                            </div>
                        )}

                        <Link
                            href="/curriculum-roadmap"
                            className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-black transition hover:bg-white/10"
                            style={{ borderColor: '#C89A54', color: '#FAF8F2' }}
                        >
                            <DoorOpen className="size-4 text-[#F5CE85]" aria-hidden />
                            <span>نشان‌کردن خروجی‌ها در راهروی ۱۲ در</span>
                        </Link>
                    </aside>
                </div>
            </div>

            <PublicNextRoomBar
                currentPath="/discover"
                variant="light"
                roomNote="اگر می‌خواهید ریشهٔ فکری این برنامه و تعریف رشد را بخوانید، وارد اتاق دربارهٔ مرکز شوید."
            />
        </div>
    );
}

DiscoverIndex.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
