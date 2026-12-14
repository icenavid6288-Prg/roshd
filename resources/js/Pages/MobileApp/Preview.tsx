import React, { useMemo, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Bookmark,
    BookmarkCheck,
    BookOpen,
    Briefcase,
    Check,
    CheckCircle2,
    Compass,
    DoorOpen,
    FileCheck2,
    FolderKanban,
    Home,
    Info,
    Landmark,
    Lock,
    Send,
    ShieldCheck,
    UserCheck,
    Users,
} from 'lucide-react';
import {
    MansionArchivePillarsArt,
    MansionCoachAtelierArt,
    MansionCorridorDoorSvg,
    MansionCorridorVaultBanner,
    MansionFutureDossierArt,
    MansionLobbyThresholdArt,
    MansionParentVerandaArt,
} from '@/Components/MobilePreview/MansionStoryArt';
import { TEASER_PALETTE } from '@/Components/Mansion/Teaser/teaserTokens';
import { CANONICAL_DEMO_DOOR_STATE, CURRICULUM_STAGES, PROGRAM_AGE_RANGE } from '@/lib/curriculum';
import {
    CORRIDOR_DOORS_META,
    MAIN_COURSE_TITLE,
    MANSION_BRAND_TITLE,
    MANSION_THRESHOLD_HEADLINE,
    PUBLIC_MANSION_ROOMS,
    getCorridorDoorMeta,
} from '@/lib/mansionRooms';
import {
    ASSESSMENT_TOPICS_BY_ROLE,
    CONTACT_DRY_RUN_AFTER_MESSAGE,
    CONTACT_DRY_RUN_BEFORE_NOTICE,
    validateAssessmentLeadInput,
} from '@/lib/leadCapture';
import { useSharedRoadmapProgress } from '@/lib/roadmapProgress';
import type { PageProps } from '@/types';

type MobileScreenId = 'home' | 'roadmap' | 'futureFile' | 'parentView' | 'coachQueue' | 'specs' | 'assessment';

const faNum = (value: number | string) => {
    const map = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    return String(value).replace(/\d/g, (d) => map[Number(d)] ?? d);
};

const ROADMAP_CURRENT_STAGE = CANONICAL_DEMO_DOOR_STATE.currentStageNumber;
const ROADMAP_ROW_HEIGHT = 114;
const ROADMAP_SVG_WIDTH = 320;
const ROADMAP_RIGHT_X = 244;
const ROADMAP_LEFT_X = 76;

type DoorStatus = 'completed' | 'active' | 'locked';

const CANONICAL_ROADMAP_DOORS = CURRICULUM_STAGES.map((stage, index) => {
    const side: 'right' | 'left' = index % 2 === 0 ? 'right' : 'left';
    const status: DoorStatus =
        stage.stageNumber < ROADMAP_CURRENT_STAGE
            ? 'completed'
            : stage.stageNumber === ROADMAP_CURRENT_STAGE
              ? 'active'
              : 'locked';
    return {
        num: stage.stageNumber,
        title: stage.title,
        deliverable: stage.deliverable,
        assignmentTitle: stage.assignment.title,
        side,
        status,
        x: side === 'right' ? ROADMAP_RIGHT_X : ROADMAP_LEFT_X,
        y: index * ROADMAP_ROW_HEIGHT + ROADMAP_ROW_HEIGHT / 2,
    };
});

function buildCorridorRunnerSvgPath(points: Array<{ x: number; y: number }>): string {
    if (points.length === 0) return '';
    return points
        .map((pt, idx) => {
            if (idx === 0) return `M ${pt.x} ${pt.y}`;
            const prev = points[idx - 1];
            const midY = (prev.y + pt.y) / 2;
            return `C ${prev.x} ${midY}, ${pt.x} ${midY}, ${pt.x} ${pt.y}`;
        })
        .join(' ');
}

const ROADMAP_TOTAL_HEIGHT = CANONICAL_ROADMAP_DOORS.length * ROADMAP_ROW_HEIGHT;
const ROADMAP_FULL_PATH_D = buildCorridorRunnerSvgPath(CANONICAL_ROADMAP_DOORS);
const ROADMAP_ACTIVE_PATH_D = buildCorridorRunnerSvgPath(
    CANONICAL_ROADMAP_DOORS.slice(0, ROADMAP_CURRENT_STAGE)
);
const ROADMAP_LOCKED_PATH_D = buildCorridorRunnerSvgPath(
    CANONICAL_ROADMAP_DOORS.slice(ROADMAP_CURRENT_STAGE - 1)
);

const PARENT_EVENING_PROMPTS = [
    'امشب فقط ۵ دقیقه بدون نظر دادن یا اصلاح کردن، حرف نوجوان دربارهٔ گفت‌وگوی امروز را بشنوید.',
    'بپرسید: «در تمرین درِ ۴ چه لحظه‌ای حس کردی طرف مقابل حرف تو را دقیق شنید؟»',
    'تلاش و قدم‌های واقعی امروز را ببینید، بی‌آن‌که با نمره یا دیگران مقایسه کنید.',
];

interface DeliverableEntry {
    id: number;
    stageNumber: number;
    studentName: string;
    title: string;
    status: 'تأییدشده' | 'در حال بررسی';
    feedback: string;
}

const MANSION_ROOM_TO_POCKET_TAB: Record<string, MobileScreenId> = {
    map_hall: 'roadmap',
    workshop: 'futureFile',
    veranda: 'parentView',
    future_room: 'futureFile',
    about_center: 'specs',
};

export default function MobileAppPreview() {
    const pageProps = usePage<PageProps & { portfolioStageIds?: number[] }>().props;
    const serverPortfolioIds = Array.isArray(pageProps.portfolioStageIds)
        ? pageProps.portfolioStageIds
        : undefined;
    const { progress, bookmarkedIds, toggleBookmark } = useSharedRoadmapProgress(serverPortfolioIds);

    const [currentScreen, setCurrentScreen] = useState<MobileScreenId>('home');
    const [toast, setToast] = useState<string | null>(null);
    const [selectedDoorNum, setSelectedDoorNum] = useState<number>(progress.currentDoor.stageNumber);

    const [deliverableTitle, setDeliverableTitle] = useState('');
    const [deliverableLink, setDeliverableLink] = useState('');
    const [deliverablesList, setDeliverablesList] = useState<DeliverableEntry[]>([
        {
            id: 4,
            stageNumber: 4,
            studentName: 'نوجوان نمونهٔ ۱ (نمایشی)',
            title: CURRICULUM_STAGES[3].deliverable,
            status: 'در حال بررسی',
            feedback: 'نمونهٔ نمایشی: در صف بررسی کوچ داخل رصدخانه قرار دارد.',
        },
        {
            id: 3,
            stageNumber: 3,
            studentName: 'نوجوان نمونهٔ ۲ (نمایشی)',
            title: CURRICULUM_STAGES[2].deliverable,
            status: 'تأییدشده',
            feedback: 'نمونهٔ نمایشی: تقویم هفتگی و برنامهٔ عادت ممهور و تأیید شد.',
        },
        {
            id: 2,
            stageNumber: 2,
            studentName: 'نوجوان نمونهٔ ۳ (نمایشی)',
            title: CURRICULUM_STAGES[1].deliverable,
            status: 'تأییدشده',
            feedback: 'نمونهٔ نمایشی: شواهد عبور از چالش در پرونده ثبت شد.',
        },
        {
            id: 1,
            stageNumber: 1,
            studentName: 'نوجوان نمونهٔ ۱ (نمایشی)',
            title: CURRICULUM_STAGES[0].deliverable,
            status: 'تأییدشده',
            feedback: 'نمونهٔ نمایشی: پروفایل خودشناسی تأیید و بایگانی شد.',
        },
    ]);

    const [promptIndex, setPromptIndex] = useState(0);
    const [promptDoneTonight, setPromptDoneTonight] = useState(false);
    const [coachFeedbackInput, setCoachFeedbackInput] = useState('');

    // Assessment request state (dry-run only — never persisted)
    const [assessmentName, setAssessmentName] = useState('');
    const [assessmentPhone, setAssessmentPhone] = useState('');
    const [assessmentRole, setAssessmentRole] = useState<'teen' | 'parent'>('teen');
    const [assessmentConsent, setAssessmentConsent] = useState(false);
    const [assessmentErrors, setAssessmentErrors] = useState<Record<string, string>>({});
    const [assessmentSuccess, setAssessmentSuccess] = useState(false);

    const showToast = (msg: string) => {
        setToast(msg);
        window.setTimeout(() => setToast(null), 3200);
    };

    const handleSubmitDeliverable = (e: React.FormEvent) => {
        e.preventDefault();
        if (!deliverableTitle.trim()) {
            showToast('لطفاً عنوان دست‌ساختهٔ این در را وارد کنید.');
            return;
        }
        setDeliverablesList((prev) => [
            {
                id: Date.now(),
                stageNumber: CANONICAL_DEMO_DOOR_STATE.currentStageNumber,
                studentName: 'شما (حالت نمایشی)',
                title: deliverableTitle.trim(),
                status: 'در حال بررسی',
                feedback: deliverableLink.trim()
                    ? 'سند نمونه به پروندهٔ آینده افزوده شد (ذخیرهٔ سرور غیرفعال است).'
                    : 'دست‌ساخته در نسخهٔ نمایشی ثبت شد.',
            },
            ...prev,
        ]);
        setDeliverableTitle('');
        setDeliverableLink('');
        showToast('برگهٔ جدید به پروندهٔ آینده (نمایشی) اضافه شد.');
    };

    const handleApproveSample = (id: number) => {
        const note = coachFeedbackInput.trim() || 'بازخورد نمونه: شواهد روشن بود؛ درِ ۴ آمادهٔ جمع‌بندی است.';
        setDeliverablesList((prev) =>
            prev.map((item) =>
                item.id === id
                    ? { ...item, status: 'تأییدشده', feedback: note }
                    : item
            )
        );
        setCoachFeedbackInput('');
        showToast('مُهر تأیید کوچ روی پروندهٔ نمایشی ثبت شد.');
    };

    const handleAssessmentSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const result = validateAssessmentLeadInput({
            name: assessmentName,
            phone: assessmentPhone,
            requesterRole: assessmentRole,
            topic: ASSESSMENT_TOPICS_BY_ROLE[assessmentRole][0],
            consent: assessmentConsent,
        });
        if (!result.valid) {
            setAssessmentErrors(result.errors);
            return;
        }
        setAssessmentErrors({});
        setAssessmentSuccess(true);
        showToast('پیش‌نمایش آزمایشی پذیرش انجام شد؛ هیچ داده‌ای ذخیره نشد.');
    };

    const navTabs: Array<{ id: MobileScreenId; label: string; icon: React.ReactNode }> = [
        { id: 'home', label: 'لابی', icon: <Home className="h-4 w-4" aria-hidden /> },
        { id: 'roadmap', label: '۱۲ در', icon: <DoorOpen className="h-4 w-4" aria-hidden /> },
        { id: 'futureFile', label: 'پرونده', icon: <Briefcase className="h-4 w-4" aria-hidden /> },
        { id: 'parentView', label: 'والد', icon: <Users className="h-4 w-4" aria-hidden /> },
        { id: 'coachQueue', label: 'کوچ', icon: <UserCheck className="h-4 w-4" aria-hidden /> },
        { id: 'specs', label: 'مشخصات', icon: <Info className="h-4 w-4" aria-hidden /> },
    ];

    const currentDoorStage =
        CURRICULUM_STAGES.find((s) => s.stageNumber === progress.currentDoor.stageNumber) ??
        CANONICAL_DEMO_DOOR_STATE.currentDoor;
    const roadmapDoors = useMemo(
        () =>
            progress.doors.map((door, index) => {
                const side: 'right' | 'left' = index % 2 === 0 ? 'right' : 'left';
                const visualStatus: DoorStatus =
                    door.status === 'current' ? 'active' : door.status;
                return {
                    num: door.stageNumber,
                    title: door.title,
                    deliverable: door.deliverable,
                    assignmentTitle: door.assignmentTitle,
                    side,
                    canonicalStatus: door.status,
                    status: visualStatus,
                    bookmarked: door.bookmarked,
                    x: side === 'right' ? ROADMAP_RIGHT_X : ROADMAP_LEFT_X,
                    y: index * ROADMAP_ROW_HEIGHT + ROADMAP_ROW_HEIGHT / 2,
                };
            }),
        [progress.doors]
    );
    const selectedStage =
        CURRICULUM_STAGES.find((s) => s.stageNumber === selectedDoorNum) ?? CURRICULUM_STAGES[3];
    const selectedDoorProgress =
        progress.doors.find((d) => d.stageNumber === selectedDoorNum) ?? progress.currentDoor;
    const selectedDoorMeta = getCorridorDoorMeta(selectedDoorNum);
    const pendingItem = deliverablesList.find((d) => d.status === 'در حال بررسی') ?? deliverablesList[0];

    const handleToggleDoorBookmark = (stageNumber: number) => {
        const wasBookmarked = bookmarkedIds.includes(stageNumber);
        toggleBookmark(stageNumber);
        showToast(
            wasBookmarked
                ? `نشان در ${faNum(stageNumber)} از کیف نمونه‌کار آینده برداشته شد.`
                : `خروجی در ${faNum(stageNumber)} در کیف نمونه‌کار آینده (مشترک با وب) نشان شد.`
        );
    };

    return (
        <div
            dir="rtl"
            className="min-h-screen font-sans"
            style={{
                backgroundColor: TEASER_PALETTE.creamSurface,
                color: TEASER_PALETTE.inkEmerald,
            }}
        >
            <Head title={`همراه عمارت رشد (نسخهٔ موبایل) | ${MANSION_BRAND_TITLE}`} />

            {/* Website-Matched Top Bar (No Pills, Clean Emerald Crest + Single Action) */}
            <header
                className="border-b"
                style={{
                    backgroundColor: TEASER_PALETTE.emeraldBase,
                    borderColor: 'rgba(200, 154, 84, 0.45)',
                    color: TEASER_PALETTE.textLight,
                }}
            >
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
                    <div className="flex items-center gap-3">
                        <span
                            className="flex h-10 w-10 items-center justify-center rounded-t-xl rounded-b-md border text-sm font-black"
                            style={{
                                backgroundColor: TEASER_PALETTE.emeraldDeep,
                                borderColor: TEASER_PALETTE.goldMid,
                                color: TEASER_PALETTE.goldLight,
                            }}
                            aria-hidden
                        >
                            ر
                        </span>
                        <div>
                            <div className="text-sm font-black tracking-tight" style={{ color: TEASER_PALETTE.textLight }}>
                                {MANSION_BRAND_TITLE} در جیب نوجوان
                            </div>
                            <div className="text-[11px] font-bold" style={{ color: TEASER_PALETTE.textGoldAccessible }}>
                                {MAIN_COURSE_TITLE} · حالت نمایشی · داده‌ی نمونه
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <nav className="hidden items-center gap-1 lg:flex" aria-label="فضاهای عمارت در پیش‌نمایش">
                            {navTabs.map((tab) => {
                                const active = currentScreen === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setCurrentScreen(tab.id)}
                                        className="min-h-[40px] cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-extrabold transition-colors"
                                        style={
                                            active
                                                ? { backgroundColor: TEASER_PALETTE.copperCore, color: TEASER_PALETTE.textLight }
                                                : { color: TEASER_PALETTE.textSecondary }
                                        }
                                    >
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </nav>

                        <Link
                            href="/?view=lobby"
                            className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-black transition-opacity hover:opacity-90"
                            style={{
                                backgroundColor: TEASER_PALETTE.emeraldDeep,
                                borderColor: TEASER_PALETTE.goldMid,
                                color: TEASER_PALETTE.textLight,
                            }}
                        >
                            <span>بازگشت به عمارت وب</span>
                            <ArrowLeft className="h-3.5 w-3.5" style={{ color: TEASER_PALETTE.goldLight }} aria-hidden />
                        </Link>
                    </div>
                </div>
            </header>

            <main className="mx-auto grid max-w-6xl items-start gap-8 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:py-8">
                {/* Pocket Mansion Device Frame */}
                <div className="flex justify-center lg:col-span-6">
                    <div
                        className="relative flex w-full max-w-[392px] flex-col overflow-hidden rounded-[2.4rem] border-[7px]"
                        style={{
                            height: '790px',
                            backgroundColor: TEASER_PALETTE.creamSurface,
                            borderColor: TEASER_PALETTE.emeraldDeep,
                            boxShadow: '0 24px 48px -22px rgba(4, 20, 14, 0.34)',
                        }}
                    >
                        {/* Mansion Top Threshold Chrome */}
                        <div
                            className="flex shrink-0 items-center justify-between border-b px-4 pt-3 pb-2.5"
                            style={{
                                backgroundColor: TEASER_PALETTE.emeraldDeep,
                                borderColor: 'rgba(200, 154, 84, 0.45)',
                                color: TEASER_PALETTE.textLight,
                            }}
                        >
                            <div className="flex items-center gap-2">
                                <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                                    <path
                                        d="M 4 21 L 4 11 Q 4 5 12 2 Q 20 5 20 11 L 20 21 Z"
                                        fill={TEASER_PALETTE.emeraldMid}
                                        stroke={TEASER_PALETTE.goldMid}
                                        strokeWidth="1.6"
                                    />
                                    <circle cx="12" cy="12" r="2" fill={TEASER_PALETTE.copperGlow} />
                                </svg>
                                <span className="text-[12px] font-black" style={{ color: TEASER_PALETTE.textLight }}>
                                    {MANSION_BRAND_TITLE}
                                </span>
                            </div>
                            <span
                                className="text-[10px] font-bold"
                                style={{ color: TEASER_PALETTE.textGoldAccessible }}
                            >
                                حالت نمایشی · داده‌ی نمونه
                            </span>
                        </div>

                        {/* Toast */}
                        {toast && (
                            <div
                                role="status"
                                className="mx-3 mt-2 rounded-xl border px-3 py-2 text-center text-[11px] font-bold"
                                style={{
                                    backgroundColor: TEASER_PALETTE.emeraldBase,
                                    borderColor: TEASER_PALETTE.goldMid,
                                    color: TEASER_PALETTE.goldHighlight,
                                }}
                            >
                                {toast}
                            </div>
                        )}

                        {/* Scrollable Pocket Mansion Content */}
                        <div className="flex-1 overflow-y-auto overscroll-contain">
                            {/* ═══ SCREEN 1: لابی عمارت ═══ */}
                            {currentScreen === 'home' && (
                                <div>
                                    {/* Deep Emerald Lobby Threshold + Open Door 4 + 12 In-World Arches */}
                                    <section
                                        style={{
                                            backgroundColor: TEASER_PALETTE.emeraldBase,
                                            color: TEASER_PALETTE.textLight,
                                            borderBottom: `2px solid ${TEASER_PALETTE.goldMid}`,
                                        }}
                                    >
                                        <MansionLobbyThresholdArt
                                            completedCount={progress.completedCount}
                                            activeDoorNumber={progress.currentDoor.stageNumber}
                                        />

                                        <div className="px-5 pt-2 pb-5">
                                            <div
                                                className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold"
                                                style={{ color: TEASER_PALETTE.textGoldAccessible }}
                                            >
                                                <span data-testid="mobile-preview-lobby-progress">
                                                    در {faNum(progress.currentDoor.stageNumber)} از {faNum(progress.totalStages)} · {progress.progressSummaryLabel}
                                                </span>
                                                <span>درهای ۱ تا {faNum(progress.completedCount)} تأییدشده</span>
                                            </div>

                                            <h1
                                                className="mt-2 text-[22px] font-black leading-[1.35]"
                                                style={{ color: TEASER_PALETTE.goldHighlight }}
                                            >
                                                در {faNum(currentDoorStage.stageNumber)}: {currentDoorStage.title}
                                            </h1>

                                            <p
                                                className="mt-1.5 text-[12px] leading-[1.75]"
                                                style={{ color: TEASER_PALETTE.textSecondary }}
                                            >
                                                مأموریت امروز در کارگاه: {currentDoorStage.assignment.title} — خروجی این مرحله در پروندهٔ آینده ({progress.bookmarkedFractionLabel} نشان‌شده) ثبت می‌شود.
                                            </p>

                                            <div className="mt-4 flex flex-col gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedDoorNum(progress.currentDoor.stageNumber);
                                                        setCurrentScreen('roadmap');
                                                    }}
                                                    className="flex min-h-[46px] w-full cursor-pointer items-center justify-between rounded-xl px-4 py-3 text-[13px] font-black transition-opacity hover:opacity-92"
                                                    style={{
                                                        backgroundColor: TEASER_PALETTE.copperCore,
                                                        color: TEASER_PALETTE.textLight,
                                                    }}
                                                >
                                                    <span>گشودن در {faNum(progress.currentDoor.stageNumber)} در راهروی ۱۲ در</span>
                                                    <ArrowLeft className="h-4 w-4" aria-hidden />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => setCurrentScreen('futureFile')}
                                                    className="min-h-[38px] cursor-pointer text-center text-[11px] font-extrabold underline-offset-4 hover:underline"
                                                    style={{ color: TEASER_PALETTE.textGoldAccessible }}
                                                >
                                                    ثبت یا مرور خروجی این در در پروندهٔ آینده ({faNum(progress.bookmarkedCount)} نشان‌شده از ۱۲)
                                                </button>
                                            </div>
                                        </div>
                                    </section>

                                    {/* 5 Mansion Rooms Navigation inside Ivory Courtyard */}
                                    <section className="px-4 pt-5 pb-24">
                                        <div className="mb-3 flex items-center justify-between">
                                            <h2
                                                className="text-[14px] font-black"
                                                style={{ color: TEASER_PALETTE.inkEmerald }}
                                            >
                                                ۵ اتاق اصلی عمارت رشد
                                            </h2>
                                            <span
                                                className="text-[10px] font-bold"
                                                style={{ color: TEASER_PALETTE.inkMuted }}
                                            >
                                                {MANSION_THRESHOLD_HEADLINE}
                                            </span>
                                        </div>

                                        <div className="space-y-2.5">
                                            {PUBLIC_MANSION_ROOMS.map((room, idx) => {
                                                const targetTab = MANSION_ROOM_TO_POCKET_TAB[room.id] ?? 'roadmap';
                                                return (
                                                    <button
                                                        key={room.id}
                                                        type="button"
                                                        onClick={() => setCurrentScreen(targetTab)}
                                                        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-t-2xl rounded-b-xl border p-3.5 text-right transition-colors hover:border-[#C9652B]"
                                                        style={{
                                                            backgroundColor: '#FFFFFF',
                                                            borderColor: 'rgba(200, 154, 84, 0.45)',
                                                        }}
                                                    >
                                                        <div className="flex min-w-0 items-center gap-3">
                                                            <span
                                                                className="flex h-9 w-8 shrink-0 items-center justify-center rounded-t-full rounded-b-md border text-[11px] font-black"
                                                                style={{
                                                                    backgroundColor: TEASER_PALETTE.emeraldBase,
                                                                    borderColor: TEASER_PALETTE.goldMid,
                                                                    color: TEASER_PALETTE.goldLight,
                                                                }}
                                                            >
                                                                {faNum(idx + 1)}
                                                            </span>
                                                            <div className="min-w-0">
                                                                <div
                                                                    className="text-[12.5px] font-black"
                                                                    style={{ color: TEASER_PALETTE.inkEmerald }}
                                                                >
                                                                    {room.title}
                                                                </div>
                                                                <div
                                                                    className="truncate text-[10.5px] font-medium"
                                                                    style={{ color: TEASER_PALETTE.inkMuted }}
                                                                >
                                                                    {room.wingLabel} · ویژه {room.audience}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <ArrowLeft
                                                            className="h-3.5 w-3.5 shrink-0"
                                                            style={{ color: TEASER_PALETTE.copperCore }}
                                                            aria-hidden
                                                        />
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </section>
                                </div>
                            )}

                            {/* ═══ SCREEN 2: راهروی ۱۲ در (Mansion 12-Door Corridor) ═══ */}
                            {currentScreen === 'roadmap' && (
                                <div className="pb-24">
                                    {/* Corridor Vault Header matching CorridorAtmosphereHeader */}
                                    <div
                                        style={{
                                            backgroundColor: TEASER_PALETTE.emeraldBase,
                                            borderBottom: `2px solid ${TEASER_PALETTE.goldMid}`,
                                            color: TEASER_PALETTE.textLight,
                                        }}
                                    >
                                        <MansionCorridorVaultBanner />
                                        <div className="px-4 pt-1 pb-4">
                                            <div
                                                className="flex items-center justify-between text-[11px] font-bold"
                                                style={{ color: TEASER_PALETTE.textGoldAccessible }}
                                            >
                                                <span>تالار نقشه · راهروی ۱۲ در</span>
                                                <span data-testid="mobile-preview-roadmap-progress" className="tabular-nums">
                                                    {progress.progressSummaryLabel}
                                                </span>
                                            </div>
                                            <h1
                                                className="mt-1 text-[19px] font-black"
                                                style={{ color: TEASER_PALETTE.textLight }}
                                            >
                                                {MAIN_COURSE_TITLE}
                                            </h1>
                                            <p
                                                className="mt-0.5 text-[11px] leading-[1.65]"
                                                style={{ color: TEASER_PALETTE.textSecondary }}
                                            >
                                                درهای ۱ تا {faNum(progress.completedCount)} تأییدشده · در {faNum(progress.currentDoor.stageNumber)} «{currentDoorStage.title}» در پیش روی توست · {faNum(progress.bookmarkedCount)} نشان‌شده در کیف آینده.
                                            </p>
                                        </div>
                                    </div>

                                    {/* Selected Door Inspection Panel inside Ivory Parchment */}
                                    <div
                                        className="mx-3.5 mt-3.5 rounded-2xl border p-4"
                                        style={{
                                            backgroundColor: '#FFFFFF',
                                            borderColor: TEASER_PALETTE.goldMid,
                                        }}
                                    >
                                        <div className="flex items-center justify-between gap-2 text-[11px] font-black">
                                            <span style={{ color: TEASER_PALETTE.copperCore }}>
                                                {selectedDoorMeta.doorLabel} · {selectedStage.phaseTitle}
                                            </span>
                                            <span style={{ color: TEASER_PALETTE.inkMuted }}>
                                                {selectedDoorProgress.status === 'completed'
                                                    ? 'گشوده و تأییدشده'
                                                    : selectedDoorProgress.status === 'current'
                                                      ? 'در فعلی'
                                                      : 'بسته · پیش‌رو'}
                                            </span>
                                        </div>
                                        <h2
                                            className="mt-1 text-[15px] font-black"
                                            style={{ color: TEASER_PALETTE.inkEmerald }}
                                        >
                                            {selectedStage.title}
                                        </h2>
                                        <p
                                            className="mt-1.5 text-[11.5px] leading-[1.75]"
                                            style={{ color: TEASER_PALETTE.inkMuted }}
                                        >
                                            {selectedDoorMeta.question}
                                        </p>
                                        <div
                                            className="mt-2.5 rounded-xl border p-2.5 text-[11px] leading-[1.7]"
                                            style={{
                                                backgroundColor: TEASER_PALETTE.creamSurface,
                                                borderColor: 'rgba(11, 47, 34, 0.14)',
                                                color: TEASER_PALETTE.inkEmerald,
                                            }}
                                        >
                                            <span className="font-black">خروجی پروندهٔ آینده: </span>
                                            <span>{selectedStage.deliverable}</span>
                                        </div>

                                        <div className="mt-3 flex flex-col gap-2">
                                            <button
                                                type="button"
                                                data-testid="mobile-preview-toggle-bookmark-btn"
                                                aria-pressed={selectedDoorProgress.bookmarked}
                                                onClick={() => handleToggleDoorBookmark(selectedDoorNum)}
                                                className="flex min-h-[42px] w-full cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2 text-[12px] font-black transition-opacity hover:opacity-92"
                                                style={
                                                    selectedDoorProgress.bookmarked
                                                        ? {
                                                              backgroundColor: TEASER_PALETTE.emeraldBase,
                                                              borderColor: TEASER_PALETTE.goldMid,
                                                              color: TEASER_PALETTE.textLight,
                                                          }
                                                        : {
                                                              backgroundColor: TEASER_PALETTE.creamSurface,
                                                              borderColor: TEASER_PALETTE.copperCore,
                                                              color: TEASER_PALETTE.inkEmerald,
                                                          }
                                                }
                                            >
                                                <span className="inline-flex items-center gap-1.5">
                                                    {selectedDoorProgress.bookmarked ? (
                                                        <BookmarkCheck className="h-3.5 w-3.5 text-[#F5CE85]" aria-hidden />
                                                    ) : (
                                                        <Bookmark className="h-3.5 w-3.5 text-[#C9652B]" aria-hidden />
                                                    )}
                                                    <span>
                                                        {selectedDoorProgress.bookmarked
                                                            ? 'نشان‌شده در کیف آینده (برداشتن نشان)'
                                                            : 'نشان‌کردن خروجی در کیف آینده'}
                                                    </span>
                                                </span>
                                                <span className="text-[11px] tabular-nums">
                                                    {progress.bookmarkedFractionLabel}
                                                </span>
                                            </button>

                                            {selectedDoorProgress.status === 'current' && (
                                                <button
                                                    type="button"
                                                    onClick={() => setCurrentScreen('futureFile')}
                                                    className="flex min-h-[42px] w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2 text-[12px] font-black transition-opacity hover:opacity-92"
                                                    style={{
                                                        backgroundColor: TEASER_PALETTE.copperCore,
                                                        color: TEASER_PALETTE.textLight,
                                                    }}
                                                >
                                                    <span>ارسال دست‌ساخته در {faNum(progress.currentDoor.stageNumber)} به پروندهٔ آینده</span>
                                                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {/* 12-Door Architectural Corridor Canvas (Exact testids preserved, authentic Mansion Doors) */}
                                    <div
                                        data-testid="roadmap-zigzag-canvas"
                                        className="relative mx-auto mt-4 w-full max-w-[356px] overflow-hidden rounded-3xl border px-2 py-3"
                                        style={{
                                            minHeight: `${ROADMAP_TOTAL_HEIGHT + 24}px`,
                                            backgroundColor: TEASER_PALETTE.emeraldDeep,
                                            borderColor: TEASER_PALETTE.goldMid,
                                        }}
                                    >
                                        {/* Corridor Stone Floor Perspective Guides + Golden Runner SVG */}
                                        <svg
                                            data-testid="roadmap-serpentine-svg"
                                            viewBox={`0 0 ${ROADMAP_SVG_WIDTH} ${ROADMAP_TOTAL_HEIGHT}`}
                                            className="pointer-events-none absolute inset-x-0 top-3 h-full w-full"
                                            fill="none"
                                            aria-hidden="true"
                                        >
                                            {/* Subtle corridor masonry rails */}
                                            <line x1="24" y1="0" x2="24" y2={ROADMAP_TOTAL_HEIGHT} stroke={TEASER_PALETTE.goldMid} strokeOpacity="0.16" strokeWidth="1" />
                                            <line x1={ROADMAP_SVG_WIDTH - 24} y1="0" x2={ROADMAP_SVG_WIDTH - 24} y2={ROADMAP_TOTAL_HEIGHT} stroke={TEASER_PALETTE.goldMid} strokeOpacity="0.16" strokeWidth="1" />
                                            <line x1={ROADMAP_SVG_WIDTH / 2} y1="0" x2={ROADMAP_SVG_WIDTH / 2} y2={ROADMAP_TOTAL_HEIGHT} stroke={TEASER_PALETTE.goldMid} strokeOpacity="0.1" strokeWidth="1" strokeDasharray="4 8" />

                                            {/* Runner base track */}
                                            <path
                                                d={ROADMAP_FULL_PATH_D}
                                                stroke={TEASER_PALETTE.goldMid}
                                                strokeOpacity="0.22"
                                                strokeWidth="12"
                                                strokeLinecap="round"
                                            />
                                            {/* Upcoming closed corridor path */}
                                            <path
                                                d={ROADMAP_LOCKED_PATH_D}
                                                stroke={TEASER_PALETTE.goldMid}
                                                strokeOpacity="0.4"
                                                strokeWidth="2.4"
                                                strokeDasharray="6 6"
                                                strokeLinecap="round"
                                            />
                                            {/* Lit golden runner connecting completed Doors 1..3 up to open Door 4 */}
                                            <path
                                                d={ROADMAP_ACTIVE_PATH_D}
                                                stroke={TEASER_PALETTE.goldLight}
                                                strokeWidth="3.5"
                                                strokeLinecap="round"
                                            />
                                        </svg>

                                        {/* All 12 Mansion Pointed-Arch Doors along left/right corridor bays */}
                                        <div className="relative z-10">
                                            {roadmapDoors.map((door) => {
                                                const isSelected = selectedDoorNum === door.num;
                                                const isCompleted = door.status === 'completed';
                                                const isActive = door.status === 'active';
                                                const isRightSide = door.side === 'right';

                                                return (
                                                    <div
                                                        key={door.num}
                                                        data-door-number={door.num}
                                                        data-door-status={door.canonicalStatus}
                                                        data-door-bookmarked={door.bookmarked ? 'true' : 'false'}
                                                        className={`flex items-center px-1.5 ${
                                                            isRightSide ? 'flex-row' : 'flex-row-reverse'
                                                        }`}
                                                        style={{ height: `${ROADMAP_ROW_HEIGHT}px` }}
                                                    >
                                                        {/* Mansion Pointed-Arch Doorway Button */}
                                                        <button
                                                            type="button"
                                                            onClick={() => setSelectedDoorNum(door.num)}
                                                            aria-pressed={isSelected}
                                                            aria-label={`در ${faNum(door.num)}: ${door.title}`}
                                                            className={`relative flex shrink-0 cursor-pointer flex-col items-center justify-center rounded-2xl p-1 transition-transform ${
                                                                isActive ? 'scale-105' : 'hover:scale-[1.03]'
                                                            }`}
                                                            style={{
                                                                backgroundColor: isSelected
                                                                    ? 'rgba(247, 220, 160, 0.14)'
                                                                    : 'transparent',
                                                                border: isSelected
                                                                    ? `1px solid ${TEASER_PALETTE.goldLight}`
                                                                    : '1px solid transparent',
                                                            }}
                                                        >
                                                            <MansionCorridorDoorSvg
                                                                doorNumber={door.num}
                                                                status={door.status}
                                                            />
                                                            {isCompleted && (
                                                                <span
                                                                    className="mt-0.5 inline-flex items-center gap-0.5 text-[9px] font-black"
                                                                    style={{ color: TEASER_PALETTE.goldLight }}
                                                                >
                                                                    <Check className="h-2.5 w-2.5" aria-hidden />
                                                                    <span>گشوده</span>
                                                                </span>
                                                            )}
                                                            {isActive && (
                                                                <span
                                                                    className="mt-0.5 text-[9.5px] font-black"
                                                                    style={{ color: TEASER_PALETTE.copperGlow }}
                                                                >
                                                                    در فعلی
                                                                </span>
                                                            )}
                                                            {!isCompleted && !isActive && (
                                                                <span
                                                                    className="mt-0.5 inline-flex items-center gap-0.5 text-[9px] font-bold"
                                                                    style={{ color: 'rgba(231, 240, 234, 0.58)' }}
                                                                >
                                                                    <Lock className="h-2.5 w-2.5" aria-hidden />
                                                                    <span>بسته</span>
                                                                </span>
                                                            )}
                                                        </button>

                                                        {/* Door Plaque & Deliverable beside the Arch */}
                                                        <button
                                                            type="button"
                                                            onClick={() => setSelectedDoorNum(door.num)}
                                                            className={`min-w-0 flex-1 cursor-pointer px-2.5 py-2 ${
                                                                isRightSide ? 'text-right' : 'text-left'
                                                            }`}
                                                        >
                                                            <div
                                                                className="text-[10px] font-black"
                                                                style={{
                                                                    color: isActive
                                                                        ? TEASER_PALETTE.copperGlow
                                                                        : isCompleted
                                                                          ? TEASER_PALETTE.goldLight
                                                                          : 'rgba(231, 240, 234, 0.65)',
                                                                }}
                                                            >
                                                                در {faNum(door.num)}
                                                            </div>
                                                            <div
                                                                className="mt-0.5 truncate text-[12.5px] font-black leading-[1.4]"
                                                                style={{
                                                                    color:
                                                                        door.status === 'locked'
                                                                            ? 'rgba(250, 248, 242, 0.72)'
                                                                            : TEASER_PALETTE.creamSurface,
                                                                }}
                                                            >
                                                                {door.title}
                                                            </div>
                                                            <div
                                                                className="mt-0.5 line-clamp-2 text-[10px] leading-[1.55]"
                                                                style={{
                                                                    color:
                                                                        door.status === 'locked'
                                                                            ? 'rgba(231, 240, 234, 0.5)'
                                                                            : TEASER_PALETTE.textSecondary,
                                                                }}
                                                            >
                                                                {door.deliverable}
                                                            </div>
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* ═══ SCREEN 3: پروندهٔ آینده (Future Portfolio Dossier inside اتاق آینده) ═══ */}
                            {currentScreen === 'futureFile' && (
                                <div className="pb-24">
                                    <MansionFutureDossierArt />

                                    <div className="space-y-4 px-4 pt-4">
                                        <header>
                                            <div
                                                className="text-[11px] font-extrabold"
                                                style={{ color: TEASER_PALETTE.copperCore }}
                                            >
                                                اتاق آینده · کارگاه ساختن · {progress.progressSummaryLabel} · {faNum(progress.bookmarkedCount)} نشان‌شده از ۱۲
                                            </div>
                                            <h1
                                                className="mt-1 text-[19px] font-black"
                                                style={{ color: TEASER_PALETTE.inkEmerald }}
                                            >
                                                پروندهٔ آینده (Future Portfolio)
                                            </h1>
                                            <p
                                                className="mt-1 text-[12px] leading-[1.7]"
                                                style={{ color: TEASER_PALETTE.inkMuted }}
                                            >
                                                خروجی هر در پس از تأیید کوچ، با مُهر آن در داخل این دفتر صحافی‌شده ثبت می‌شود و فهرست نشان‌شده‌ها با وب هماهنگ است.
                                            </p>
                                        </header>

                                        {/* Shared Bookmarked Future Portfolio Shelf (Synced 1:1 with Web) */}
                                        <div
                                            data-testid="mobile-preview-bookmarked-portfolio"
                                            className="rounded-2xl border p-3.5"
                                            style={{
                                                backgroundColor: TEASER_PALETTE.emeraldBase,
                                                borderColor: TEASER_PALETTE.goldMid,
                                                color: TEASER_PALETTE.textLight,
                                            }}
                                        >
                                            <div className="flex items-center justify-between gap-2 text-[11.5px] font-black">
                                                <span className="inline-flex items-center gap-1.5">
                                                    <BookmarkCheck className="h-3.5 w-3.5 text-[#F5CE85]" aria-hidden />
                                                    <span>کیف نمونه‌کار نشان‌شده (مشترک با وب)</span>
                                                </span>
                                                <span
                                                    data-testid="mobile-preview-bookmark-count"
                                                    className="tabular-nums"
                                                    style={{ color: TEASER_PALETTE.goldLight }}
                                                >
                                                    {progress.bookmarkedFractionLabel}
                                                </span>
                                            </div>
                                            {bookmarkedIds.length > 0 ? (
                                                <div className="mt-2.5 space-y-1.5">
                                                    {bookmarkedIds.map((stageNum) => {
                                                        const door = progress.doors.find((d) => d.stageNumber === stageNum);
                                                        if (!door) return null;
                                                        return (
                                                            <div
                                                                key={stageNum}
                                                                className="flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-[11px]"
                                                                style={{
                                                                    backgroundColor: TEASER_PALETTE.emeraldDeep,
                                                                    borderColor: 'rgba(200, 154, 84, 0.35)',
                                                                }}
                                                            >
                                                                <div className="min-w-0">
                                                                    <div className="font-black" style={{ color: TEASER_PALETTE.goldLight }}>
                                                                        {door.doorLabel} · {door.title}
                                                                    </div>
                                                                    <div className="truncate text-[10.5px]" style={{ color: TEASER_PALETTE.textSecondary }}>
                                                                        {door.deliverable}
                                                                    </div>
                                                                </div>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleToggleDoorBookmark(stageNum)}
                                                                    className="shrink-0 cursor-pointer rounded-lg px-2 py-1 text-[10px] font-bold"
                                                                    style={{
                                                                        backgroundColor: 'rgba(250, 248, 242, 0.1)',
                                                                        color: TEASER_PALETTE.textLight,
                                                                    }}
                                                                >
                                                                    حذف نشان
                                                                </button>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            ) : (
                                                <p className="mt-2 text-[11px] leading-6" style={{ color: TEASER_PALETTE.textSecondary }}>
                                                    هنوز خروجی‌ای نشان نشده است؛ از تب «۱۲ در» یا صفحهٔ وب خروجی دلخواهت را نشان کن.
                                                </p>
                                            )}
                                        </div>

                                        {/* Add sample artifact for active Door 4 */}
                                        <form
                                            onSubmit={handleSubmitDeliverable}
                                            className="rounded-2xl border p-3.5"
                                            style={{
                                                backgroundColor: '#FFFFFF',
                                                borderColor: TEASER_PALETTE.goldMid,
                                            }}
                                        >
                                            <div
                                                className="text-[12px] font-black"
                                                style={{ color: TEASER_PALETTE.inkEmerald }}
                                            >
                                                ثبت دست‌ساختهٔ در {faNum(currentDoorStage.stageNumber)}: {currentDoorStage.title} (حالت نمایشی)
                                            </div>
                                            <input
                                                type="text"
                                                value={deliverableTitle}
                                                onChange={(e) => setDeliverableTitle(e.target.value)}
                                                placeholder="عنوان سند یا تمرین (مثلاً خلاصهٔ گفت‌وگوی ۵ دقیقه‌ای)"
                                                className="mt-2.5 w-full rounded-xl border px-3 py-2 text-[12px]"
                                                style={{
                                                    backgroundColor: TEASER_PALETTE.creamSurface,
                                                    borderColor: 'rgba(11, 47, 34, 0.2)',
                                                    color: TEASER_PALETTE.inkEmerald,
                                                }}
                                            />
                                            <input
                                                type="text"
                                                value={deliverableLink}
                                                onChange={(e) => setDeliverableLink(e.target.value)}
                                                placeholder="لینک یا توضیح کوتاه (اختیاری)"
                                                className="mt-2 w-full rounded-xl border px-3 py-2 text-[12px]"
                                                style={{
                                                    backgroundColor: TEASER_PALETTE.creamSurface,
                                                    borderColor: 'rgba(11, 47, 34, 0.2)',
                                                    color: TEASER_PALETTE.inkEmerald,
                                                }}
                                            />
                                            <button
                                                type="submit"
                                                className="mt-2.5 flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-[12px] font-black transition-opacity hover:opacity-92"
                                                style={{
                                                    backgroundColor: TEASER_PALETTE.copperCore,
                                                    color: TEASER_PALETTE.textLight,
                                                }}
                                            >
                                                <Send className="h-3.5 w-3.5" aria-hidden />
                                                <span>افزودن برگه به پروندهٔ آینده (نمایشی)</span>
                                            </button>
                                        </form>

                                        {/* Stamped Dossier Pages */}
                                        <div className="space-y-2.5">
                                            <h2
                                                className="text-[13px] font-black"
                                                style={{ color: TEASER_PALETTE.inkEmerald }}
                                            >
                                                برگه‌های ممهور پروندهٔ آینده
                                            </h2>
                                            {deliverablesList.map((entry) => {
                                                const isApproved = entry.status === 'تأییدشده';
                                                return (
                                                    <article
                                                        key={entry.id}
                                                        className="rounded-2xl border p-3.5"
                                                        style={{
                                                            backgroundColor: '#FFFFFF',
                                                            borderColor: isApproved
                                                                ? 'rgba(21, 84, 58, 0.32)'
                                                                : 'rgba(201, 101, 43, 0.5)',
                                                        }}
                                                    >
                                                        <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold">
                                                            <span style={{ color: TEASER_PALETTE.copperCore }}>
                                                                در {faNum(entry.stageNumber)}
                                                            </span>
                                                            <span
                                                                className="inline-flex items-center gap-1"
                                                                style={{
                                                                    color: isApproved
                                                                        ? TEASER_PALETTE.emeraldBright
                                                                        : TEASER_PALETTE.copperCore,
                                                                }}
                                                            >
                                                                <FileCheck2 className="h-3.5 w-3.5" aria-hidden />
                                                                <span>{entry.status}</span>
                                                            </span>
                                                        </div>
                                                        <div
                                                            className="mt-1 text-[13px] font-black"
                                                            style={{ color: TEASER_PALETTE.inkEmerald }}
                                                        >
                                                            {entry.title}
                                                        </div>
                                                        <p
                                                            className="mt-1 text-[11px] leading-[1.65]"
                                                            style={{ color: TEASER_PALETTE.inkMuted }}
                                                        >
                                                            {entry.feedback}
                                                        </p>
                                                    </article>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* ═══ SCREEN 4: ایوان خانواده و کوچ (Parent Veranda) ═══ */}
                            {currentScreen === 'parentView' && (
                                <div className="pb-24">
                                    <MansionParentVerandaArt />

                                    <div className="space-y-4 px-4 pt-4">
                                        <header>
                                            <div
                                                className="flex items-center gap-2 text-[11px] font-extrabold"
                                                style={{ color: TEASER_PALETTE.copperCore }}
                                            >
                                                <Landmark className="h-3.5 w-3.5" aria-hidden />
                                                <span>ایوان خانواده و کوچ · ایوان همراهی</span>
                                            </div>
                                            <h1
                                                className="mt-1 text-[19px] font-black"
                                                style={{ color: TEASER_PALETTE.inkEmerald }}
                                            >
                                                همراهی آگاهانه؛ بدون مقایسه
                                            </h1>
                                        </header>

                                        {/* Parent Growth Lamp (from Parent/Dashboard.tsx) */}
                                        <div
                                            className="rounded-2xl border p-3.5"
                                            style={{
                                                backgroundColor: '#FFFFFF',
                                                borderColor: 'rgba(21, 84, 58, 0.35)',
                                            }}
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span
                                                    className="text-[12px] font-black"
                                                    style={{ color: TEASER_PALETTE.inkEmerald }}
                                                >
                                                    چراغ وضعیت رشد (نمونه)
                                                </span>
                                                <span
                                                    className="inline-flex items-center gap-1 text-[12px] font-black"
                                                    style={{ color: TEASER_PALETTE.emeraldBright }}
                                                >
                                                    <CheckCircle2 className="h-4 w-4" aria-hidden />
                                                    <span>آرام</span>
                                                </span>
                                            </div>
                                            <p
                                                className="mt-1.5 text-[11.5px] leading-[1.7]"
                                                style={{ color: TEASER_PALETTE.inkMuted }}
                                            >
                                                درهای ۱ تا {faNum(progress.completedCount)} تثبیت شده و نوجوان اکنون روی در {faNum(currentDoorStage.stageNumber)} («{currentDoorStage.title}») کار می‌کند.
                                            </p>
                                        </div>

                                        {/* Before / Now / Next Mansion Arc */}
                                        <div
                                            className="rounded-2xl border p-3.5"
                                            style={{
                                                backgroundColor: TEASER_PALETTE.creamWarm,
                                                borderColor: TEASER_PALETTE.goldMid,
                                            }}
                                        >
                                            <div
                                                className="text-[11px] font-black"
                                                style={{ color: TEASER_PALETTE.inkEmerald }}
                                            >
                                                کمان مسیر اکنون · {progress.progressSummaryLabel}
                                            </div>
                                            <div
                                                className="mt-2 flex items-center justify-between gap-2 text-[11px]"
                                                style={{ color: TEASER_PALETTE.inkMuted }}
                                            >
                                                <span>قبل: در ۳ · نظم</span>
                                                <span className="font-black" style={{ color: TEASER_PALETTE.copperCore }}>
                                                    اکنون: در {faNum(currentDoorStage.stageNumber)} · {currentDoorStage.title}
                                                </span>
                                                <span>بعدی: در ۵</span>
                                            </div>
                                        </div>

                                        {/* Tonight's One Calm Home Prompt */}
                                        <div
                                            className="rounded-2xl border p-4"
                                            style={{
                                                backgroundColor: TEASER_PALETTE.emeraldBase,
                                                borderColor: TEASER_PALETTE.goldMid,
                                                color: TEASER_PALETTE.textLight,
                                            }}
                                        >
                                            <div
                                                className="text-[11px] font-extrabold"
                                                style={{ color: TEASER_PALETTE.textGoldAccessible }}
                                            >
                                                نقش والد در در ۴ · گفت‌وگوی امشب
                                            </div>
                                            <p
                                                className="mt-2 text-[12.5px] font-bold leading-[1.8]"
                                                style={{ color: TEASER_PALETTE.textLight }}
                                            >
                                                {PARENT_EVENING_PROMPTS[promptIndex]}
                                            </p>
                                            <p
                                                className="mt-2 text-[11px] leading-[1.7]"
                                                style={{ color: TEASER_PALETTE.textSecondary }}
                                            >
                                                مرز نقش خانواده: {CORRIDOR_DOORS_META[3].parentRole}
                                            </p>
                                            <div className="mt-3.5 flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => setPromptDoneTonight((v) => !v)}
                                                    className="flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[11.5px] font-black"
                                                    style={{
                                                        backgroundColor: promptDoneTonight
                                                            ? TEASER_PALETTE.emeraldBright
                                                            : TEASER_PALETTE.copperCore,
                                                        color: TEASER_PALETTE.textLight,
                                                    }}
                                                >
                                                    <Check className="h-3.5 w-3.5" aria-hidden />
                                                    <span>{promptDoneTonight ? 'امشب گفتگو انجام شد' : 'علامت‌زدن انجام شد'}</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setPromptIndex((i) => (i + 1) % PARENT_EVENING_PROMPTS.length);
                                                        setPromptDoneTonight(false);
                                                    }}
                                                    className="min-h-[40px] cursor-pointer rounded-xl border px-3 py-2 text-[11px] font-bold"
                                                    style={{
                                                        borderColor: TEASER_PALETTE.goldMid,
                                                        color: TEASER_PALETTE.goldHighlight,
                                                    }}
                                                >
                                                    پیشنهاد بعدی
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* ═══ SCREEN 5: رصدخانه همراهی (Coach Atelier) ═══ */}
                            {currentScreen === 'coachQueue' && (
                                <div className="pb-24">
                                    <MansionCoachAtelierArt />

                                    <div className="space-y-4 px-4 pt-4">
                                        <header>
                                            <div
                                                className="text-[11px] font-extrabold"
                                                style={{ color: TEASER_PALETTE.copperCore }}
                                            >
                                                رصدخانه همراهی · داده‌های نمایشی
                                            </div>
                                            <h1
                                                className="mt-1 text-[19px] font-black"
                                                style={{ color: TEASER_PALETTE.inkEmerald }}
                                            >
                                                میز بررسی دست‌ساخته‌ها
                                            </h1>
                                            <p
                                                className="mt-1 text-[11.5px] leading-[1.7]"
                                                style={{ color: TEASER_PALETTE.inkMuted }}
                                            >
                                                نقش کوچ در در ۴: {CORRIDOR_DOORS_META[3].coachRole}
                                            </p>
                                        </header>

                                        {pendingItem && (
                                            <div
                                                className="rounded-2xl border p-4"
                                                style={{
                                                    backgroundColor: '#FFFFFF',
                                                    borderColor: TEASER_PALETTE.copperCore,
                                                }}
                                            >
                                                <div className="flex items-center justify-between text-[11px] font-black">
                                                    <span style={{ color: TEASER_PALETTE.copperCore }}>
                                                        در انتظار بررسی · در {faNum(pendingItem.stageNumber)}
                                                    </span>
                                                    <span style={{ color: TEASER_PALETTE.inkMuted }}>
                                                        {pendingItem.studentName}
                                                    </span>
                                                </div>
                                                <div
                                                    className="mt-1.5 text-[13.5px] font-black"
                                                    style={{ color: TEASER_PALETTE.inkEmerald }}
                                                >
                                                    {pendingItem.title}
                                                </div>
                                                <textarea
                                                    rows={2}
                                                    value={coachFeedbackInput}
                                                    onChange={(e) => setCoachFeedbackInput(e.target.value)}
                                                    placeholder="بازخورد کوتاه و روشن کوچ برای نوجوان..."
                                                    className="mt-2.5 w-full rounded-xl border px-3 py-2 text-[12px]"
                                                    style={{
                                                        backgroundColor: TEASER_PALETTE.creamSurface,
                                                        borderColor: 'rgba(11, 47, 34, 0.2)',
                                                        color: TEASER_PALETTE.inkEmerald,
                                                    }}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => handleApproveSample(pendingItem.id)}
                                                    disabled={pendingItem.status === 'تأییدشده'}
                                                    className="mt-2.5 flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-[12px] font-black disabled:opacity-55"
                                                    style={{
                                                        backgroundColor: TEASER_PALETTE.emeraldBase,
                                                        color: TEASER_PALETTE.textLight,
                                                    }}
                                                >
                                                    <Check className="h-3.5 w-3.5" style={{ color: TEASER_PALETTE.goldLight }} aria-hidden />
                                                    <span>
                                                        {pendingItem.status === 'تأییدشده'
                                                            ? 'مُهر تأیید ثبت شد'
                                                            : 'تأیید و ثبت در پروندهٔ آینده (نمایشی)'}
                                                    </span>
                                                </button>
                                            </div>
                                        )}

                                        <div className="space-y-2">
                                            <h2
                                                className="text-[12.5px] font-black"
                                                style={{ color: TEASER_PALETTE.inkEmerald }}
                                            >
                                                نمونه‌های ثبت‌شده در کارگاه (حالت نمایشی)
                                            </h2>
                                            {deliverablesList.slice(0, 4).map((item) => (
                                                <div
                                                    key={item.id}
                                                    className="flex items-center justify-between gap-2 rounded-xl border p-3"
                                                    style={{
                                                        backgroundColor: TEASER_PALETTE.creamWarm,
                                                        borderColor: 'rgba(200, 154, 84, 0.45)',
                                                    }}
                                                >
                                                    <div className="min-w-0">
                                                        <div
                                                            className="truncate text-[12px] font-black"
                                                            style={{ color: TEASER_PALETTE.inkEmerald }}
                                                        >
                                                            در {faNum(item.stageNumber)} · {item.title}
                                                        </div>
                                                        <div
                                                            className="truncate text-[10.5px]"
                                                            style={{ color: TEASER_PALETTE.inkMuted }}
                                                        >
                                                            {item.studentName}
                                                        </div>
                                                    </div>
                                                    <span
                                                        className="shrink-0 text-[10.5px] font-black"
                                                        style={{
                                                            color:
                                                                item.status === 'تأییدشده'
                                                                    ? TEASER_PALETTE.emeraldBright
                                                                    : TEASER_PALETTE.copperCore,
                                                        }}
                                                    >
                                                        {item.status}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* ═══ SCREEN 6: دربارهٔ مرکز و مشخصات اجرایی ═══ */}
                            {currentScreen === 'specs' && (
                                <div className="space-y-4 px-4 pt-4 pb-24">
                                    <MansionArchivePillarsArt />

                                    <header>
                                        <div
                                            className="flex items-center gap-1.5 text-[11px] font-extrabold"
                                            style={{ color: TEASER_PALETTE.copperCore }}
                                        >
                                            <BookOpen className="h-3.5 w-3.5" aria-hidden />
                                            <span>دربارهٔ مرکز · بنیان و مشخصات اجرایی</span>
                                        </div>
                                        <h1
                                            className="mt-1 text-[19px] font-black"
                                            style={{ color: TEASER_PALETTE.inkEmerald }}
                                        >
                                            {MANSION_THRESHOLD_HEADLINE}
                                        </h1>
                                        <p
                                            className="mt-1 text-[12px] leading-[1.75]"
                                            style={{ color: TEASER_PALETTE.inkMuted }}
                                        >
                                            در مرکز رشد دکتر بیدی، به‌جای برچسب‌زدن به نوجوان با یک آزمون، در ۶ فاز و ۱۲ درِ پیوسته روی ساختن مهارت و پروندهٔ آینده تمرکز می‌کنیم.
                                        </p>
                                    </header>

                                    <div
                                        className="divide-y rounded-2xl border bg-white"
                                        style={{ borderColor: TEASER_PALETTE.goldMid }}
                                    >
                                        {[
                                            { label: 'دورهٔ اصلی', value: `${MAIN_COURSE_TITLE} (${PROGRAM_AGE_RANGE})` },
                                            { label: 'ساختار مسیر', value: '۶ فاز آموزشی · ۱۲ در پیوسته' },
                                            { label: 'شهریهٔ دوره', value: 'به‌زودی اعلام می‌شود' },
                                            { label: 'ظرفیت پذیرش', value: 'به‌زودی اعلام می‌شود' },
                                            { label: 'مدت زمان دوره', value: 'به‌زودی اعلام می‌شود' },
                                        ].map((row) => (
                                            <div key={row.label} className="flex items-center justify-between gap-3 px-4 py-3 text-[12px]">
                                                <span className="font-bold" style={{ color: TEASER_PALETTE.inkMuted }}>
                                                    {row.label}
                                                </span>
                                                <span className="font-black" style={{ color: TEASER_PALETTE.inkEmerald }}>
                                                    {row.value}
                                                </span>
                                            </div>
                                        ))}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setAssessmentSuccess(false);
                                            setAssessmentErrors({});
                                            setCurrentScreen('assessment');
                                        }}
                                        className="flex min-h-[46px] w-full cursor-pointer items-center justify-between rounded-xl px-4 py-3 text-[13px] font-black transition-opacity hover:opacity-92"
                                        style={{
                                            backgroundColor: TEASER_PALETTE.copperCore,
                                            color: TEASER_PALETTE.textLight,
                                        }}
                                    >
                                        <span>میز پذیرش · جلسهٔ ارزیابی و طراحی مسیر</span>
                                        <ArrowLeft className="h-4 w-4" aria-hidden />
                                    </button>
                                </div>
                            )}

                            {/* ═══ SCREEN 7: میز پذیرش (Dry-Run Assessment Intake) ═══ */}
                            {currentScreen === 'assessment' && (
                                <div className="space-y-4 px-4 pt-4 pb-24">
                                    <button
                                        type="button"
                                        onClick={() => setCurrentScreen('specs')}
                                        className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 text-[11.5px] font-black"
                                        style={{ color: TEASER_PALETTE.inkEmerald }}
                                    >
                                        <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                                        <span>بازگشت به مشخصات اجرایی</span>
                                    </button>

                                    <header
                                        className="rounded-2xl border p-4"
                                        style={{
                                            backgroundColor: TEASER_PALETTE.emeraldBase,
                                            borderColor: TEASER_PALETTE.goldMid,
                                            color: TEASER_PALETTE.textLight,
                                        }}
                                    >
                                        <div
                                            className="text-[11px] font-extrabold"
                                            style={{ color: TEASER_PALETTE.textGoldAccessible }}
                                        >
                                            میز پذیرش عمارت رشد · حالت نمایشی
                                        </div>
                                        <h1 className="mt-1 text-[18px] font-black" style={{ color: TEASER_PALETTE.textLight }}>
                                            درخواست جلسهٔ ارزیابی و طراحی مسیر
                                        </h1>
                                        <p className="mt-1.5 text-[11px] leading-[1.7]" style={{ color: TEASER_PALETTE.textSecondary }}>
                                            {CONTACT_DRY_RUN_BEFORE_NOTICE}
                                        </p>
                                    </header>

                                    {assessmentSuccess ? (
                                        <div
                                            className="rounded-2xl border p-4"
                                            style={{
                                                backgroundColor: '#FFFFFF',
                                                borderColor: TEASER_PALETTE.emeraldBright,
                                            }}
                                        >
                                            <div
                                                className="flex items-center gap-1.5 text-[13px] font-black"
                                                style={{ color: TEASER_PALETTE.emeraldBright }}
                                            >
                                                <ShieldCheck className="h-4 w-4" aria-hidden />
                                                <span>آزمایش فرم با موفقیت انجام شد</span>
                                            </div>
                                            <p
                                                className="mt-2 text-[12px] leading-[1.75]"
                                                style={{ color: TEASER_PALETTE.inkEmerald }}
                                            >
                                                {CONTACT_DRY_RUN_AFTER_MESSAGE}
                                            </p>
                                        </div>
                                    ) : (
                                        <form
                                            onSubmit={handleAssessmentSubmit}
                                            className="space-y-3 rounded-2xl border bg-white p-4"
                                            style={{ borderColor: TEASER_PALETTE.goldMid }}
                                        >
                                            <div className="flex gap-2">
                                                {(['teen', 'parent'] as const).map((r) => (
                                                    <button
                                                        key={r}
                                                        type="button"
                                                        onClick={() => setAssessmentRole(r)}
                                                        className="min-h-[40px] flex-1 cursor-pointer rounded-xl border text-[12px] font-black transition-colors"
                                                        style={
                                                            assessmentRole === r
                                                                ? {
                                                                      backgroundColor: TEASER_PALETTE.emeraldBase,
                                                                      borderColor: TEASER_PALETTE.goldMid,
                                                                      color: TEASER_PALETTE.textLight,
                                                                  }
                                                                : {
                                                                      backgroundColor: TEASER_PALETTE.creamSurface,
                                                                      borderColor: 'rgba(11, 47, 34, 0.2)',
                                                                      color: TEASER_PALETTE.inkEmerald,
                                                                  }
                                                        }
                                                    >
                                                        {r === 'teen' ? 'نوجوان هستم' : 'والد هستم'}
                                                    </button>
                                                ))}
                                            </div>

                                            <div>
                                                <label className="block text-[11px] font-black" style={{ color: TEASER_PALETTE.inkEmerald }}>
                                                    نام و نام خانوادگی
                                                </label>
                                                <input
                                                    type="text"
                                                    value={assessmentName}
                                                    onChange={(e) => setAssessmentName(e.target.value)}
                                                    placeholder="مثال: سارا حسینی"
                                                    className="mt-1 w-full rounded-xl border px-3 py-2 text-[12px]"
                                                    style={{
                                                        backgroundColor: TEASER_PALETTE.creamSurface,
                                                        borderColor: 'rgba(11, 47, 34, 0.22)',
                                                    }}
                                                />
                                                {assessmentErrors.name && (
                                                    <p className="mt-1 text-[10.5px] font-bold text-red-700">{assessmentErrors.name}</p>
                                                )}
                                            </div>

                                            <div>
                                                <label className="block text-[11px] font-black" style={{ color: TEASER_PALETTE.inkEmerald }}>
                                                    شماره همراه
                                                </label>
                                                <input
                                                    type="tel"
                                                    value={assessmentPhone}
                                                    onChange={(e) => setAssessmentPhone(e.target.value)}
                                                    placeholder="۰۹۱۲۰۰۰۰۰۰۰"
                                                    className="mt-1 w-full rounded-xl border px-3 py-2 text-[12px] tabular-nums"
                                                    style={{
                                                        backgroundColor: TEASER_PALETTE.creamSurface,
                                                        borderColor: 'rgba(11, 47, 34, 0.22)',
                                                    }}
                                                />
                                                {assessmentErrors.phone && (
                                                    <p className="mt-1 text-[10.5px] font-bold text-red-700">{assessmentErrors.phone}</p>
                                                )}
                                            </div>

                                            <label className="flex cursor-pointer items-start gap-2 text-[11px] leading-[1.6]" style={{ color: TEASER_PALETTE.inkMuted }}>
                                                <input
                                                    type="checkbox"
                                                    checked={assessmentConsent}
                                                    onChange={(e) => setAssessmentConsent(e.target.checked)}
                                                    className="mt-1"
                                                />
                                                <span>تأیید می‌کنم این فرم در حالت نمایشی است و هیچ اطلاعاتی ثبت یا ارسال نمی‌شود.</span>
                                            </label>
                                            {assessmentErrors.consent && (
                                                <p className="text-[10.5px] font-bold text-red-700">{assessmentErrors.consent}</p>
                                            )}

                                            <button
                                                type="submit"
                                                className="min-h-[44px] w-full cursor-pointer rounded-xl px-4 py-2.5 text-[12.5px] font-black"
                                                style={{
                                                    backgroundColor: TEASER_PALETTE.copperCore,
                                                    color: TEASER_PALETTE.textLight,
                                                }}
                                            >
                                                آزمایش ثبت درخواست (بدون ذخیره)
                                            </button>
                                        </form>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Pocket Mansion Bottom Tab Bar */}
                        <nav
                            aria-label="ناوبری پایین اپ عمارت رشد"
                            className="grid shrink-0 grid-cols-6 border-t px-1 py-1.5"
                            style={{
                                backgroundColor: TEASER_PALETTE.emeraldDeep,
                                borderColor: 'rgba(200, 154, 84, 0.45)',
                            }}
                        >
                            {navTabs.map((tab) => {
                                const isActive = currentScreen === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setCurrentScreen(tab.id)}
                                        className="flex min-h-[46px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 transition-colors"
                                        style={
                                            isActive
                                                ? {
                                                      backgroundColor: TEASER_PALETTE.copperCore,
                                                      color: TEASER_PALETTE.textLight,
                                                  }
                                                : {
                                                      color: TEASER_PALETTE.textSecondary,
                                                  }
                                        }
                                    >
                                        {tab.icon}
                                        <span className="whitespace-nowrap text-[10px] font-black">{tab.label}</span>
                                    </button>
                                );
                            })}
                        </nav>
                    </div>
                </div>

                {/* Desktop Architectural Reference Column (Eliminates "desert island" empty void) */}
                <aside className="hidden space-y-5 lg:col-span-6 lg:block">
                    <div
                        className="rounded-3xl border p-6"
                        style={{
                            backgroundColor: TEASER_PALETTE.emeraldBase,
                            borderColor: TEASER_PALETTE.goldMid,
                            color: TEASER_PALETTE.textLight,
                        }}
                    >
                        <div className="text-xs font-extrabold" style={{ color: TEASER_PALETTE.textGoldAccessible }}>
                            هم‌خوانی معماری وب و همراهِ جیبی عمارت رشد
                        </div>
                        <h2 className="mt-1.5 text-xl font-black" style={{ color: TEASER_PALETTE.textLight }}>
                            همان عمارت، در مقیاس دست نوجوان
                        </h2>
                        <p className="mt-2 text-xs leading-7" style={{ color: TEASER_PALETTE.textSecondary }}>
                            تمامی صحنه‌ها، طاق‌های جناغی، پالت سبز زمردی و عاجی و مسی، راهروی ۱۲ در، پروندهٔ صحافی‌شدهٔ آینده، ایوان خانواده و کوچ، و مشخصات اجرایی مستقیم از معماری عمارت وب استخراج و در جیب نوجوان بازچینی شده‌اند.
                        </p>

                        <div className="mt-4 grid grid-cols-2 gap-3">
                            <div
                                className="rounded-2xl border p-3.5"
                                style={{
                                    backgroundColor: TEASER_PALETTE.emeraldDeep,
                                    borderColor: 'rgba(200, 154, 84, 0.4)',
                                }}
                            >
                                <div className="text-[11px] font-bold" style={{ color: TEASER_PALETTE.textGoldAccessible }}>
                                    وضعیت فعلی مسیر (نمایشی)
                                </div>
                                <div className="mt-1 text-sm font-black" style={{ color: TEASER_PALETTE.textLight }}>
                                    در {faNum(currentDoorStage.stageNumber)} · {currentDoorStage.title}
                                </div>
                                <div className="mt-0.5 text-[11px]" style={{ color: TEASER_PALETTE.textSecondary }}>
                                    {progress.progressSummaryLabel} · درهای ۱ تا {faNum(progress.completedCount)} تأییدشده · {progress.bookmarkedFractionLabel} نشان‌شده
                                </div>
                            </div>

                            <div
                                className="rounded-2xl border p-3.5"
                                style={{
                                    backgroundColor: TEASER_PALETTE.emeraldDeep,
                                    borderColor: 'rgba(200, 154, 84, 0.4)',
                                }}
                            >
                                <div className="text-[11px] font-bold" style={{ color: TEASER_PALETTE.textGoldAccessible }}>
                                    مشخصات اجرایی ثبت‌شده
                                </div>
                                <div className="mt-1 text-sm font-black" style={{ color: TEASER_PALETTE.textLight }}>
                                    به‌زودی اعلام می‌شود
                                </div>
                                <div className="mt-0.5 text-[11px]" style={{ color: TEASER_PALETTE.textSecondary }}>
                                    شهریه، ظرفیت و مدت دوره در حال نهایی‌سازی است
                                </div>
                            </div>
                        </div>
                    </div>

                    <div
                        className="rounded-3xl border bg-white p-6"
                        style={{ borderColor: 'rgba(200, 154, 84, 0.5)' }}
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-black" style={{ color: TEASER_PALETTE.inkEmerald }}>
                                ۵ اتاق عمارت و پیوند زنده با اپ
                            </h3>
                            <FolderKanban className="h-4 w-4" style={{ color: TEASER_PALETTE.copperCore }} aria-hidden />
                        </div>

                        <div className="mt-3 divide-y" style={{ borderColor: 'rgba(11, 47, 34, 0.1)' }}>
                            {PUBLIC_MANSION_ROOMS.map((room) => {
                                const pocketTab = MANSION_ROOM_TO_POCKET_TAB[room.id] ?? 'roadmap';
                                const active = currentScreen === pocketTab;
                                return (
                                    <div key={room.id} className="flex items-center justify-between gap-3 py-3">
                                        <div className="min-w-0">
                                            <div className="text-xs font-black" style={{ color: TEASER_PALETTE.inkEmerald }}>
                                                {room.title}
                                            </div>
                                            <div className="mt-0.5 truncate text-[11px]" style={{ color: TEASER_PALETTE.inkMuted }}>
                                                {room.purpose}
                                            </div>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setCurrentScreen(pocketTab)}
                                                className="cursor-pointer rounded-lg border px-2.5 py-1.5 text-[11px] font-black transition-colors"
                                                style={
                                                    active
                                                        ? {
                                                              backgroundColor: TEASER_PALETTE.copperCore,
                                                              borderColor: TEASER_PALETTE.copperCore,
                                                              color: TEASER_PALETTE.textLight,
                                                          }
                                                        : {
                                                              backgroundColor: TEASER_PALETTE.creamSurface,
                                                              borderColor: TEASER_PALETTE.goldMid,
                                                              color: TEASER_PALETTE.inkEmerald,
                                                          }
                                                }
                                            >
                                                نمایش در گوشی
                                            </button>
                                            <Link
                                                href={room.href}
                                                className="inline-flex items-center gap-1 text-[11px] font-bold hover:underline"
                                                style={{ color: TEASER_PALETTE.copperCore }}
                                            >
                                                <Compass className="h-3.5 w-3.5" aria-hidden />
                                                <span>وب</span>
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </aside>
            </main>
        </div>
    );
}
