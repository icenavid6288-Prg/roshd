export interface OobeWelcomeBeat {
    id: 'hello' | 'vision' | 'preparing';
    eyebrow: string;
    headline: string;
    subtext: string;
    durationMs: number;
    showLogo: boolean;
    showProgressSpinner: boolean;
}

export interface BuildOobeBeatsOptions {
    brandTitle?: string;
    customHeadline?: string;
}

export const DEFAULT_OOBE_BRAND_TITLE = 'مرکز رشد و کارآفرینی دکتر بیدی';

export function buildOobeWelcomeBeats(options: BuildOobeBeatsOptions = {}): OobeWelcomeBeat[] {
    const brandTitle = (options.brandTitle || '').trim() || DEFAULT_OOBE_BRAND_TITLE;
    const customHeadline = (options.customHeadline || '').trim();

    return [
        {
            id: 'hello',
            eyebrow: brandTitle,
            headline: 'سلام، خوش آمدید',
            subtext: 'شروع یک تجربه تازه برای کشف استعداد و ساخت آینده',
            durationMs: 1850,
            showLogo: true,
            showProgressSpinner: false,
        },
        {
            id: 'vision',
            eyebrow: 'طراحی هوشمند مسیر رشد',
            headline: customHeadline || 'ما اینجا هستیم تا مسیر شما را بسازیم',
            subtext: 'فقط چند پرسش کوتاه برای چیدن نقشه راه اختصاصی شما',
            durationMs: 2100,
            showLogo: false,
            showProgressSpinner: false,
        },
        {
            id: 'preparing',
            eyebrow: 'آماده‌سازی استودیو',
            headline: 'در حال آماده‌سازی پرده تعاملی برای شما...',
            subtext: 'لطفاً چند لحظه صبر کنید، همه‌چیز تا لحظاتی دیگر آماده است',
            durationMs: 1850,
            showLogo: false,
            showProgressSpinner: true,
        },
    ];
}

export function computeTotalOobeDurationMs(beats: OobeWelcomeBeat[]): number {
    return beats.reduce((sum, beat) => sum + Math.max(0, beat.durationMs), 0);
}

export function shouldAutoSkipOobe(search: string): boolean {
    if (!search) return false;
    try {
        const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
        return (
            params.get('autostart') === '1' ||
            params.get('skipIntro') === '1' ||
            params.get('stage') !== null
        );
    } catch {
        return false;
    }
}

export function getNextBeatIndex(currentIndex: number, totalBeats: number): number | 'complete' {
    if (totalBeats <= 0) return 'complete';
    const next = currentIndex + 1;
    if (next >= totalBeats) return 'complete';
    return next;
}
