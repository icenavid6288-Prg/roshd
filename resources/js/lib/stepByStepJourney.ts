/**
 * Step-by-Step Progressive Journey Controller for the Landing Studio
 * Eliminates visual overload by guiding the user through 4 calm, sequential stages.
 */

export type GuidedJourneyStageId = 1 | 2 | 3 | 4;

export interface GuidedJourneyStageMeta {
    id: GuidedJourneyStageId;
    numberFa: string;
    shortTitle: string;
    fullTitle: string;
    subtitle: string;
    nextActionLabel: string;
}

export const GUIDED_JOURNEY_STAGES: GuidedJourneyStageMeta[] = [
    {
        id: 1,
        numberFa: '۰۱',
        shortTitle: '۱. آشنایی با استودیو',
        fullTitle: 'گام اول · آشنایی سینمایی با مرکز رشد دکتر بیدی',
        subtitle: 'در ۶۰ ثانیه با فضای استعدادیابی، کوچینگ و دوره‌های تخصصی آشنا شوید.',
        nextActionLabel: 'شروع گام ۲: پاسخ به ۴ سوال کوتاه استعدادیابی',
    },
    {
        id: 2,
        numberFa: '۰۲',
        shortTitle: '۲. استعدادیابی (۴ سوال)',
        fullTitle: 'گام دوم · تنظیم هوشمند مسیر در ۴ سوال کوتاه',
        subtitle: 'به ۴ سوال ساده پاسخ دهید تا مسیر متناسب با سن و هدف شما طراحی شود.',
        nextActionLabel: 'مشاهده گام ۳: نقشه راه و نمودار راداری من',
    },
    {
        id: 3,
        numberFa: '۰۳',
        shortTitle: '۳. نقشه راه و رادار من',
        fullTitle: 'گام سوم · نقشه راه ۳ گامی و نمودار راداری ۶ محوره',
        subtitle: 'کارنامه تحلیلی، ۳ گام پیشنهادی و ثبت شماره همراه جهت دریافت پیامک نقشه راه.',
        nextActionLabel: 'ادامه به گام ۴: وبینارها، دوره‌ها و کتابخانه',
    },
    {
        id: 4,
        numberFa: '۰۴',
        shortTitle: '۴. وبینارها و محصولات',
        fullTitle: 'گام چهارم · ورود به کلاس‌های زنده، دوره‌ها و کتابخانه رشد',
        subtitle: 'دسترسی مستقیم به وبینارهای اسکای‌روم، کتاب‌های درون‌برنامه‌ای و دوره‌های ۴ استاده.',
        nextActionLabel: 'بازگشت به گام ۱',
    },
];

export function getGuidedJourneyStage(stageId: GuidedJourneyStageId): GuidedJourneyStageMeta {
    return (
        GUIDED_JOURNEY_STAGES.find((stage) => stage.id === stageId) ??
        GUIDED_JOURNEY_STAGES[0]
    );
}

export function getNextGuidedJourneyStage(
    current: GuidedJourneyStageId
): GuidedJourneyStageId {
    if (current === 1) return 2;
    if (current === 2) return 3;
    if (current === 3) return 4;
    return 1;
}

export function getPreviousGuidedJourneyStage(
    current: GuidedJourneyStageId
): GuidedJourneyStageId {
    if (current === 4) return 3;
    if (current === 3) return 2;
    if (current === 2) return 1;
    return 1;
}
