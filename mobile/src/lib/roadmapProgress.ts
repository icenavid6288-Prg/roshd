export type DoorProgressStatus = 'completed' | 'current' | 'locked';

export interface UnifiedDoorProgress {
    stageNumber: number;
    phaseNumber: number;
    phaseTitle: string;
    doorLabel: string;
    title: string;
    deliverable: string;
    assignmentTitle: string;
    status: DoorProgressStatus;
    bookmarked: boolean;
    side: 'right' | 'left';
}

export interface UnifiedRoadmapProgressState {
    completedStageNumbers: number[];
    currentStageNumber: number;
    bookmarkedStageNumbers: number[];
    totalStages: 12;
}

export interface DerivedRoadmapProgress {
    state: UnifiedRoadmapProgressState;
    doors: UnifiedDoorProgress[];
    completedCount: number;
    totalStages: 12;
    progressPercent: number;
    progressFractionLabel: string;
    progressPercentLabel: string;
    progressSummaryLabel: string;
    currentDoor: UnifiedDoorProgress;
    bookmarkedCount: number;
    bookmarkedFractionLabel: string;
}

export const ROADMAP_PROGRESS_STORAGE_KEY = 'roshd_roadmap_progress_v2';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

function toFaDigits(value: number | string): string {
    return String(value).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

/**
 * Canonical 12-door curriculum aligned 1:1 with resources/js/lib/curriculum.ts
 * and resources/js/lib/roadmapProgress.ts.
 */
export const CANONICAL_MOBILE_CURRICULUM_DOORS: Array<{
    stageNumber: number;
    phaseNumber: number;
    phaseTitle: string;
    title: string;
    deliverable: string;
    assignmentTitle: string;
}> = [
    {
        stageNumber: 1,
        phaseNumber: 1,
        phaseTitle: 'خودشناسی و کشف استعداد',
        title: 'من کی هستم؟',
        deliverable: 'پروفایل خودشناسی کامل',
        assignmentTitle: 'نگارش پروفایل خودشناسی و ۵ استعداد کلیدی',
    },
    {
        stageNumber: 2,
        phaseNumber: 2,
        phaseTitle: 'عزت‌نفس، ذهنیت رشد، نظم و مدیریت شخصی',
        title: 'من می‌توانم',
        deliverable: 'دفترچه شواهد موفقیت و ذهنیت رشد',
        assignmentTitle: 'تدوین دفترچه شواهد موفقیت و ذهنیت رشد',
    },
    {
        stageNumber: 3,
        phaseNumber: 2,
        phaseTitle: 'عزت‌نفس، ذهنیت رشد، نظم و مدیریت شخصی',
        title: 'من خودم را مدیریت می‌کنم',
        deliverable: 'تقویم هفتگی متعادل و برنامه عادت ۲۱ روزه',
        assignmentTitle: 'طراحی برنامه هفتگی مطالعه، مهارت و استراحت',
    },
    {
        stageNumber: 4,
        phaseNumber: 3,
        phaseTitle: 'ارتباطات، فن بیان، ارائه و مهارت‌های انسانی',
        title: 'ارتباط با دیگران',
        deliverable: 'ساختار ارائه ۳ دقیقه‌ای و فن بیان شفاف',
        assignmentTitle: 'گزارش یک گفتگوی همدلانه و ساختار فن بیان شفاف',
    },
    {
        stageNumber: 5,
        phaseNumber: 3,
        phaseTitle: 'ارتباطات، فن بیان، ارائه و مهارت‌های انسانی',
        title: 'صدای من و ارائه',
        deliverable: 'ارائه ۳ دقیقه‌ای ضبط‌شده یا حضوری با بازخورد مدرس',
        assignmentTitle: 'متن ساختاریافته و اسلایدهای ارائه ۳ دقیقه‌ای',
    },
    {
        stageNumber: 6,
        phaseNumber: 3,
        phaseTitle: 'ارتباطات، فن بیان، ارائه و مهارت‌های انسانی',
        title: 'حل مسئله و کار تیمی',
        deliverable: 'بوم تحلیل مسئله و تقسیم وظایف پروژه تیمی',
        assignmentTitle: 'مستندسازی تقسیم نقش‌ها و راه‌حل پیشنهادی تیم',
    },
    {
        stageNumber: 7,
        phaseNumber: 4,
        phaseTitle: 'سواد دیجیتال، رسانه، امنیت و هوش مصنوعی',
        title: 'دنیای دیجیتال و هوش مصنوعی',
        deliverable: 'چک‌لیست امنیت دیجیتال شخصی و پرامپت‌نامه پژوهشی',
        assignmentTitle: 'طراحی راهنمای استفاده هوشمندانه و امن از AI در یادگیری',
    },
    {
        stageNumber: 8,
        phaseNumber: 5,
        phaseTitle: 'برند شخصی، تولید محتوا و ساخت نمونه‌کار',
        title: 'کشف مسیر تحصیلی و شغلی',
        deliverable: 'پورتفولیوی اولیه و نقشه مقایسه ۳ مسیر تحصیلی/شغلی',
        assignmentTitle: 'پرونده مقایسه ۳ مسیر تحصیلی/شغلی و نمونه‌کار اول',
    },
    {
        stageNumber: 9,
        phaseNumber: 6,
        phaseTitle: 'کشف مسئله، محصول، بازاریابی، فروش اخلاقی و پروژه کارآفرینانه',
        title: 'کشف مسئله واقعی',
        deliverable: 'پرونده تعریف مسئله و خلاصه ۵ مصاحبه کشف نیاز',
        assignmentTitle: 'انتخاب یک مسئله واقعی و گزارش گفت‌وگو با ۵ کاربر',
    },
    {
        stageNumber: 10,
        phaseNumber: 6,
        phaseTitle: 'کشف مسئله، محصول، بازاریابی، فروش اخلاقی و پروژه کارآفرینانه',
        title: 'خلق ارزش و محصول آزمایشی',
        deliverable: 'نسخه آزمایشی محصول/خدمت و جدول بازخورد کاربران',
        assignmentTitle: 'مستندسازی محصول آزمایشی و ۳ اصلاح بر اساس بازخورد',
    },
    {
        stageNumber: 11,
        phaseNumber: 6,
        phaseTitle: 'کشف مسئله، محصول، بازاریابی، فروش اخلاقی و پروژه کارآفرینانه',
        title: 'پروژه کارآفرینی نوجوان',
        deliverable: 'گزارش اجرای پروژه کارآفرینی، پیام معرفی و تراز ساده',
        assignmentTitle: 'گزارش نهایی اجرای پروژه کارآفرینی نوجوان',
    },
    {
        stageNumber: 12,
        phaseNumber: 6,
        phaseTitle: 'کشف مسئله، محصول، بازاریابی، فروش اخلاقی و پروژه کارآفرینانه',
        title: 'پرونده آینده و برنامه قدم بعدی',
        deliverable: 'پرونده جامع آینده (Portfolio) و برنامه اقدام گام بعدی',
        assignmentTitle: 'ارسال پرونده جامع آینده (Portfolio) و برنامه اقدام گام بعدی',
    },
];

export function sanitizeDoorStageNumbers(raw: unknown): number[] {
    if (!Array.isArray(raw)) return [];
    const unique = new Set<number>();
    for (const item of raw) {
        const n = Number(item);
        if (Number.isInteger(n) && n >= 1 && n <= 12) {
            unique.add(n);
        }
    }
    return Array.from(unique).sort((a, b) => a - b);
}

/**
 * Single canonical default progress state shared 1:1 with Web & Server API:
 * - Doors 1–3: completed
 * - Door 4 («ارتباط با دیگران»): current
 * - Doors 5–12: locked
 * - Initial Future Portfolio bookmarks: [1, 2, 3] (3/12)
 */
export const DEFAULT_ROADMAP_PROGRESS_STATE: UnifiedRoadmapProgressState = {
    completedStageNumbers: [1, 2, 3],
    currentStageNumber: 4,
    bookmarkedStageNumbers: [1, 2, 3],
    totalStages: 12,
};

export function getDoorProgressStatus(
    stageNumber: number,
    state: Pick<UnifiedRoadmapProgressState, 'completedStageNumbers' | 'currentStageNumber'> = DEFAULT_ROADMAP_PROGRESS_STATE
): DoorProgressStatus {
    if (state.completedStageNumbers.includes(stageNumber)) return 'completed';
    if (stageNumber === state.currentStageNumber) return 'current';
    return 'locked';
}

export function deriveRoadmapProgress(
    partial?: Partial<UnifiedRoadmapProgressState>
): DerivedRoadmapProgress {
    const completedStageNumbers =
        partial?.completedStageNumbers !== undefined
            ? sanitizeDoorStageNumbers(partial.completedStageNumbers)
            : [...DEFAULT_ROADMAP_PROGRESS_STATE.completedStageNumbers];

    const rawCurrent = Number(
        partial?.currentStageNumber ?? DEFAULT_ROADMAP_PROGRESS_STATE.currentStageNumber
    );
    const currentStageNumber =
        Number.isInteger(rawCurrent) && rawCurrent >= 1 && rawCurrent <= 12
            ? rawCurrent
            : DEFAULT_ROADMAP_PROGRESS_STATE.currentStageNumber;

    const bookmarkedStageNumbers =
        partial?.bookmarkedStageNumbers !== undefined
            ? sanitizeDoorStageNumbers(partial.bookmarkedStageNumbers)
            : [...DEFAULT_ROADMAP_PROGRESS_STATE.bookmarkedStageNumbers];

    const state: UnifiedRoadmapProgressState = {
        completedStageNumbers,
        currentStageNumber,
        bookmarkedStageNumbers,
        totalStages: 12,
    };

    const doors: UnifiedDoorProgress[] = CANONICAL_MOBILE_CURRICULUM_DOORS.map((stage, idx) => ({
        stageNumber: stage.stageNumber,
        phaseNumber: stage.phaseNumber,
        phaseTitle: stage.phaseTitle,
        doorLabel: `در ${toFaDigits(stage.stageNumber)}`,
        title: stage.title,
        deliverable: stage.deliverable,
        assignmentTitle: stage.assignmentTitle,
        status: getDoorProgressStatus(stage.stageNumber, state),
        bookmarked: bookmarkedStageNumbers.includes(stage.stageNumber),
        side: idx % 2 === 0 ? 'right' : 'left',
    }));

    const completedCount = doors.filter((d) => d.status === 'completed').length;
    const totalStages = 12 as const;
    const progressPercent = Math.round((completedCount / totalStages) * 100);
    const progressFractionLabel = `${toFaDigits(completedCount)}/${toFaDigits(totalStages)}`;
    const progressPercentLabel = `${toFaDigits(progressPercent)}٪`;
    const progressSummaryLabel = `${progressFractionLabel} · ${progressPercentLabel}`;
    const currentDoor =
        doors.find((d) => d.status === 'current') ??
        doors[currentStageNumber - 1] ??
        doors[3];
    const bookmarkedCount = bookmarkedStageNumbers.length;
    const bookmarkedFractionLabel = `${toFaDigits(bookmarkedCount)}/${toFaDigits(totalStages)}`;

    return {
        state,
        doors,
        completedCount,
        totalStages,
        progressPercent,
        progressFractionLabel,
        progressPercentLabel,
        progressSummaryLabel,
        currentDoor,
        bookmarkedCount,
        bookmarkedFractionLabel,
    };
}

export function toggleBookmarkedDoor(currentBookmarked: number[], stageNumber: number): number[] {
    const clean = sanitizeDoorStageNumbers(currentBookmarked);
    const n = Math.max(1, Math.min(12, Math.round(stageNumber)));
    if (clean.includes(n)) {
        return clean.filter((id) => id !== n);
    }
    return [...clean, n].sort((a, b) => a - b);
}
