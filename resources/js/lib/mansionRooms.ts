import { toPersianDigitsStr } from './panelExperienceLogic.js';

export type PublicMansionRoomId =
    | 'lobby'
    | 'map_hall'
    | 'workshop'
    | 'veranda'
    | 'future_room'
    | 'about_center'
    | 'assessment_session';

export type RoomAudienceTag = 'والد و نوجوان' | 'نوجوان' | 'والد و کوچ';

export type MansionVisitorRole = 'parent' | 'teen';

export const MAIN_COURSE_TITLE = 'طراحی آینده نوجوان';
export const MANSION_BRAND_TITLE = 'عمارت رشد';
export const MANSION_THRESHOLD_HEADLINE = 'استعداد یافتنی نیست؛ ساختنی است.';

export const ASSESSMENT_SESSION_CTA = {
    label: 'جلسهٔ ارزیابی و طراحی مسیر',
    shortLabel: 'جلسهٔ ارزیابی و مسیر',
    href: '/contact',
} as const;

export const FUTURE_PORTFOLIO_STORAGE_KEY = 'roshd_future_portfolio_v1';
export const VISITOR_ROLE_STORAGE_KEY = 'roshd_mansion_visitor_role_v1';
export const THRESHOLD_DISMISSED_STORAGE_KEY = 'roshd_mansion_threshold_dismissed_v1';
export const TEASER_SEEN_STORAGE_KEY = 'roshd_mansion_teaser_seen_v1';
export const TEASER_TOTAL_SCENES = 6;
export const TEASER_SCENE_DURATION_MS = 4000;

export interface CinematicTeaserScene {
    number: 1 | 2 | 3 | 4 | 5 | 6;
    id:
        | 'closed_door'
        | 'light_and_opening'
        | 'corridor_12_doors'
        | 'workshop_outputs'
        | 'family_coach_veranda'
        | 'future_portfolio_finale';
    headline: string;
    subtitle?: string;
    hookLine?: string;
    detailLines?: string[];
    closingBrand?: string;
    /** Reading-load calibrated scene duration in milliseconds */
    durationMs: number;
}

export const CINEMATIC_TEASER_SCENES: CinematicTeaserScene[] = [
    {
        number: 1,
        id: 'closed_door',
        headline: 'آینده از کجا شروع می‌شود؟',
        subtitle: 'برای نوجوان ۱۳ تا ۲۰ سال',
        hookLine: 'نه با یک آزمون؛ با ساختنِ مسیرت',
        durationMs: 4600,
    },
    {
        number: 2,
        id: 'light_and_opening',
        headline: 'استعداد یافتنی نیست؛ ساختنی است.',
        durationMs: 4200,
    },
    {
        number: 3,
        id: 'corridor_12_doors',
        headline: '۱۲ در. یک مسیر مرحله‌به‌مرحله.',
        subtitle: 'طراحی آینده نوجوان',
        durationMs: 4800,
    },
    {
        number: 4,
        id: 'workshop_outputs',
        headline: 'اینجا فقط یاد نمی‌گیرد؛ می‌سازد.',
        hookLine: 'خروجی هر مرحله، داخل پروندهٔ آینده جمع\u00A0می‌شود.',
        durationMs: 6200,
    },
    {
        number: 5,
        id: 'family_coach_veranda',
        headline: 'خانواده همراه است. کوچ راه را روشن می‌کند.',
        hookLine: 'حمایت آگاهانه و گفت‌وگوی امن، بی‌آن‌که کنترل جای انتخاب را\u00A0بگیرد',
        durationMs: 4800,
    },
    {
        number: 6,
        id: 'future_portfolio_finale',
        headline: 'قدم بعدی، از شناخت نقطهٔ شروع آغاز می‌شود.',
        subtitle: 'جلسهٔ ارزیابی و طراحی مسیر',
        detailLines: [
            'در جلسهٔ ارزیابی و طراحی مسیر، وضعیت فعلی، مسئلهٔ اصلی و تناسب این مسیر با نوجوان بررسی\u00A0می‌شود.',
            'خروجی جلسه: نقطهٔ شروع و قدم بعدی\u00A0روشن.',
        ],
        closingBrand: 'عمارت رشد · طراحی آینده نوجوان',
        durationMs: 6400,
    },
];

export function getTeaserSceneDurationMs(sceneNumber: 1 | 2 | 3 | 4 | 5 | 6): number {
    return CINEMATIC_TEASER_SCENES[sceneNumber - 1]?.durationMs ?? TEASER_SCENE_DURATION_MS;
}

export function clampTeaserScene(scene: number): 1 | 2 | 3 | 4 | 5 | 6 {
    if (!Number.isFinite(scene) || scene <= 1) return 1;
    if (scene >= TEASER_TOTAL_SCENES) return 6;
    return Math.round(scene) as 1 | 2 | 3 | 4 | 5 | 6;
}

export function stepTeaserScene(
    current: number,
    delta: -1 | 1
): 1 | 2 | 3 | 4 | 5 | 6 {
    return clampTeaserScene(current + delta);
}

export interface WheelGestureGuardState {
    latched: boolean;
    lastEventAt: number;
    cooldownUntil: number;
    accumulatedDelta: number;
    lastDirection: -1 | 0 | 1;
    peakAbsDelta: number;
    gestureStartedAt: number;
}

export interface WheelGestureGuardConfig {
    /** Required unbroken stillness (zero wheel events) before a fresh gesture is accepted */
    silenceResetMs: number;
    /** Minimum transition lock window after advancing a scene */
    transitionLockMs: number;
    /** Accumulated scroll delta (px) required to trigger a single step */
    deltaThreshold: number;
}

export const DEFAULT_WHEEL_GESTURE_CONFIG: WheelGestureGuardConfig = {
    silenceResetMs: 1600,
    transitionLockMs: 1000,
    deltaThreshold: 40,
};

export function createWheelGestureState(): WheelGestureGuardState {
    return {
        latched: false,
        lastEventAt: 0,
        cooldownUntil: 0,
        accumulatedDelta: 0,
        lastDirection: 0,
        peakAbsDelta: 0,
        gestureStartedAt: 0,
    };
}

/**
 * Normalizes raw browser WheelEvent deltas into pixel-equivalent units on the dominant axis
 * (DOM_DELTA_LINE=1 => *32px, DOM_DELTA_PAGE=2 => *400px).
 */
export function normalizeWheelDeltaPx(
    deltaY: number,
    deltaX = 0,
    deltaMode = 0
): number {
    const safeY = Number.isFinite(deltaY) ? deltaY : 0;
    const safeX = Number.isFinite(deltaX) ? deltaX : 0;
    const dominant = Math.abs(safeY) >= Math.abs(safeX) ? safeY : safeX;
    if (deltaMode === 1) return dominant * 32;
    if (deltaMode === 2) return dominant * 400;
    return dominant;
}

/**
 * Pure timestamp-enforced wheel gesture latch:
 * Guarantees that ANY single continuous scroll gesture — whether a rapid trackpad burst,
 * decaying inertia tail, or a multi-second stream of spaced-out wheel ticks — advances AT MOST
 * ONE scene and refuses new steps until genuine unbroken scroll stillness (`silenceResetMs`) elapses.
 */
export function consumeWheelGestureEvent(
    state: WheelGestureGuardState,
    deltaPx: number,
    nowMs: number,
    config: WheelGestureGuardConfig = DEFAULT_WHEEL_GESTURE_CONFIG
): -1 | 0 | 1 {
    const elapsedSinceLast =
        state.lastEventAt > 0 ? nowMs - state.lastEventAt : Number.POSITIVE_INFINITY;

    if (elapsedSinceLast >= config.silenceResetMs && nowMs >= state.cooldownUntil) {
        state.latched = false;
        state.accumulatedDelta = 0;
        state.lastDirection = 0;
        state.peakAbsDelta = 0;
        state.gestureStartedAt = nowMs;
    }

    // Always stamp arrival time — even tiny decaying inertia ticks extend active gesture state
    state.lastEventAt = nowMs;
    if (state.gestureStartedAt === 0) {
        state.gestureStartedAt = nowMs;
    }

    if (state.latched || nowMs < state.cooldownUntil) {
        return 0;
    }

    if (!Number.isFinite(deltaPx) || deltaPx === 0) {
        return 0;
    }

    const absDelta = Math.abs(deltaPx);
    if (absDelta > state.peakAbsDelta) {
        state.peakAbsDelta = absDelta;
    }

    const dir: -1 | 1 = deltaPx > 0 ? 1 : -1;
    if (state.lastDirection !== 0 && state.lastDirection !== dir) {
        state.accumulatedDelta = 0;
    }
    state.lastDirection = dir;
    state.accumulatedDelta += deltaPx;

    if (Math.abs(state.accumulatedDelta) < config.deltaThreshold) {
        return 0;
    }

    const step: -1 | 1 = state.accumulatedDelta > 0 ? 1 : -1;
    state.latched = true;
    state.accumulatedDelta = 0;
    state.cooldownUntil = nowMs + config.transitionLockMs;
    return step;
}

export interface PublicMansionRoom {
    id: PublicMansionRoomId;
    title: string;
    shortTitle: string;
    href: string;
    audience: RoomAudienceTag;
    purpose: string;
    parentNote: string;
    teenNote: string;
    wingLabel: string;
    nextRoomId: PublicMansionRoomId;
    /** Architectural floorplan node coordinates inside a 960x540 SVG blueprint */
    blueprintPos: {
        x: number;
        y: number;
        w: number;
        h: number;
    };
}

export const PUBLIC_MANSION_ROOMS: PublicMansionRoom[] = [
    {
        id: 'map_hall',
        title: 'تالار نقشه',
        shortTitle: 'تالار نقشه',
        href: '/curriculum-roadmap',
        audience: 'والد و نوجوان',
        purpose: 'راهروی ۱۲ در دورهٔ «طراحی آینده نوجوان»؛ هر در یک پرسش، تمرین عملی، دست‌ساختهٔ مشخص و نقش والد و کوچ دارد',
        parentNote: 'ببینید فرزندتان پشت هر در چه تمرینی انجام می‌دهد، چه سندی می‌سازد و نقش حمایتی خانواده چیست.',
        teenNote: 'درهای راهرو را یکی‌یکی باز کن، ببین در هر مرحله چه چیزی می‌سازی و خروجی‌های دلخواهت را نشان کن.',
        wingLabel: 'بال شمالی عمارت',
        nextRoomId: 'workshop',
        blueprintPos: { x: 330, y: 24, w: 300, h: 138 },
    },
    {
        id: 'workshop',
        title: 'کارگاه ساختن',
        shortTitle: 'کارگاه ساختن',
        href: '/courses',
        audience: 'نوجوان',
        purpose: 'میز کار و دیوار ۹ خروجی واقعی دورهٔ «طراحی آینده نوجوان»؛ از پروفایل اولیه تا Future Portfolio',
        parentNote: 'مرور مسئلهٔ اصلی والدین، ساختار یکپارچهٔ دورهٔ «طراحی آینده نوجوان» و ۹ دست‌ساختهٔ واقعی آن.',
        teenNote: 'اینجا دیوار کارهای واقعی توست؛ ببین در طول دوره چه چیزهایی می‌سازی و چطور به راهرو وصل می‌شوند.',
        wingLabel: 'بال شرقی عمارت',
        nextRoomId: 'veranda',
        blueprintPos: { x: 660, y: 186, w: 274, h: 146 },
    },
    {
        id: 'veranda',
        title: 'ایوان خانواده و کوچ',
        shortTitle: 'ایوان خانواده',
        href: '/coaching',
        audience: 'والد و کوچ',
        purpose: 'فضای گفت‌وگوی خانواده و کوچ؛ تفاوت حمایت آگاهانه و کنترل‌گری، پرهیز از مقایسه و راهنمایی گام‌به‌گام',
        parentNote: 'مرز روشن میان حمایت و کنترل، پرهیز از مقایسه و فشار مالی، و سرفصل‌های هم‌اندیشی والدین.',
        teenNote: 'در ایوان، حریم گفت‌وگوی تو با کوچ حفظ می‌شود و خانواده یاد می‌گیرد بدون فشار کنارت بایستد.',
        wingLabel: 'بال غربی عمارت',
        nextRoomId: 'future_room',
        blueprintPos: { x: 26, y: 186, w: 274, h: 146 },
    },
    {
        id: 'future_room',
        title: 'اتاق آینده',
        shortTitle: 'اتاق آینده',
        href: '/discover',
        audience: 'والد و نوجوان',
        purpose: 'پنجره‌ای رو به افق: «نقطهٔ شروع تو کجاست؟» همراه با دلیل پیشنهاد، درِ بعدی مرتبط و قدم عملی کوتاه',
        parentNote: 'با ۴ پرسش کوتاه، پیشنهاد نقطهٔ شروع و یک گفت‌وگوی عملی کوتاه برای آشنایی اولیه با فرزندتان بگیرید.',
        teenNote: 'ببین از کدام درِ راهرو شروع کنی منطقی‌تر است و فهرست خروجی‌های نشان‌شده‌ات را مرور کن.',
        wingLabel: 'بال جنوب غربی',
        nextRoomId: 'about_center',
        blueprintPos: { x: 96, y: 368, w: 334, h: 144 },
    },
    {
        id: 'about_center',
        title: 'دربارهٔ مرکز',
        shortTitle: 'دربارهٔ مرکز',
        href: '/about',
        audience: 'والد و نوجوان',
        purpose: 'بنیان فکری و آرشیو منطق آموزشی مرکز رشد دکتر بیدی؛ تعریف رشد و اصل «استعدادسازی به جای استعدادیابی»',
        parentNote: 'منطق آموزشی مرکز، تعریف رشد و دلیل پرهیز از ادعاهای تأییدنشده یا وعده‌های غیرواقعی.',
        teenNote: 'چرا اینجا به‌جای برچسب‌زدن و آزمون‌های کلیشه‌ای، روی ساختن مهارت و پروژهٔ واقعی تمرکز داریم.',
        wingLabel: 'بال جنوب شرقی',
        nextRoomId: 'map_hall',
        blueprintPos: { x: 530, y: 368, w: 334, h: 144 },
    },
];

export interface CurrentPublicRoomContext {
    id: PublicMansionRoomId;
    title: string;
    shortTitle: string;
    subtitle: string;
    href: string;
    audience: RoomAudienceTag;
    isLobby: boolean;
}

const LOBBY_CONTEXT: CurrentPublicRoomContext = {
    id: 'lobby',
    title: 'لابی عمارت رشد',
    shortTitle: 'لابی',
    subtitle: 'نقشهٔ زندهٔ عمارت و انتخاب اتاق متناسب با نیاز والد یا نوجوان',
    href: '/',
    audience: 'والد و نوجوان',
    isLobby: true,
};

export function getPublicRoomById(id: PublicMansionRoomId): PublicMansionRoom | null {
    return PUBLIC_MANSION_ROOMS.find((room) => room.id === id) ?? null;
}

export function resolveCurrentPublicRoom(pathname: string): CurrentPublicRoomContext {
    const clean = (pathname || '/').split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';

    if (clean === '/' || clean === '/home' || clean === '/web') {
        return LOBBY_CONTEXT;
    }

    if (clean === '/curriculum-roadmap' || clean.startsWith('/curriculum-roadmap/')) {
        const room = getPublicRoomById('map_hall')!;
        return {
            id: room.id,
            title: room.title,
            shortTitle: room.shortTitle,
            subtitle: room.purpose,
            href: room.href,
            audience: room.audience,
            isLobby: false,
        };
    }

    if (clean === '/courses' || clean.startsWith('/courses/')) {
        const room = getPublicRoomById('workshop')!;
        return {
            id: room.id,
            title: room.title,
            shortTitle: room.shortTitle,
            subtitle: room.purpose,
            href: room.href,
            audience: room.audience,
            isLobby: false,
        };
    }

    if (clean === '/coaching' || clean.startsWith('/coaching/')) {
        const room = getPublicRoomById('veranda')!;
        return {
            id: room.id,
            title: room.title,
            shortTitle: room.shortTitle,
            subtitle: room.purpose,
            href: room.href,
            audience: room.audience,
            isLobby: false,
        };
    }

    if (clean === '/discover' || clean.startsWith('/discover/')) {
        const room = getPublicRoomById('future_room')!;
        return {
            id: room.id,
            title: room.title,
            shortTitle: room.shortTitle,
            subtitle: room.purpose,
            href: room.href,
            audience: room.audience,
            isLobby: false,
        };
    }

    if (
        clean === '/about' ||
        clean.startsWith('/about/') ||
        clean === '/services' ||
        clean.startsWith('/services/') ||
        clean === '/privacy'
    ) {
        const room = getPublicRoomById('about_center')!;
        return {
            id: room.id,
            title: room.title,
            shortTitle: room.shortTitle,
            subtitle: room.purpose,
            href: room.href,
            audience: room.audience,
            isLobby: false,
        };
    }

    return {
        id: 'assessment_session',
        title: ASSESSMENT_SESSION_CTA.label,
        shortTitle: 'جلسهٔ ارزیابی',
        subtitle: 'ثبت درخواست گفت‌وگوی اولیه برای شناخت وضعیت فعلی و طراحی مسیر نوجوان',
        href: '/contact',
        audience: 'والد و نوجوان',
        isLobby: false,
    };
}

export function getNextPublicRoom(pathname: string): PublicMansionRoom {
    const current = resolveCurrentPublicRoom(pathname);
    const matched = getPublicRoomById(current.id);
    if (matched) {
        return getPublicRoomById(matched.nextRoomId) ?? PUBLIC_MANSION_ROOMS[0];
    }
    return PUBLIC_MANSION_ROOMS[0];
}

export function getOrderedMansionRoomsForRole(
    role: MansionVisitorRole | null
): PublicMansionRoom[] {
    const order: PublicMansionRoomId[] =
        role === 'parent'
            ? ['workshop', 'veranda', 'map_hall', 'about_center', 'future_room']
            : role === 'teen'
              ? ['map_hall', 'workshop', 'future_room', 'veranda', 'about_center']
              : ['map_hall', 'workshop', 'veranda', 'future_room', 'about_center'];

    return order
        .map((id) => getPublicRoomById(id))
        .filter((room): room is PublicMansionRoom => room !== null);
}

export function getDefaultActiveRoomForRole(
    role: MansionVisitorRole | null
): PublicMansionRoomId {
    return role === 'parent' ? 'workshop' : 'map_hall';
}

export function formatPortfolioBookmarkCounter(
    count: number,
    total = 12
): string {
    const safeCount = Math.max(0, Math.min(total, Math.round(count)));
    return `${toPersianDigitsStr(safeCount)} نشان‌شده از ${toPersianDigitsStr(total)} خروجی مورد انتظار`;
}

// =========================================================================
// 12-Door Corridor Enrichment (Question, Activity, Deliverable, Parent/Coach Role)
// Deliverables match CURRICULUM_STAGES exactly without altering approved content.
// =========================================================================
export interface CorridorDoorMeta {
    stageNumber: number;
    doorLabel: string;
    question: string;
    activity: string;
    deliverable: string;
    parentRole: string;
    coachRole: string;
    portfolioCategory: string;
}

export const CORRIDOR_DOORS_META: CorridorDoorMeta[] = [
    {
        stageNumber: 1,
        doorLabel: 'در ۱',
        question: 'ارزش‌های اصلی من کدام‌اند و در چه موقعیت‌هایی احساس توانمندی و کنجکاوی واقعی دارم؟',
        activity: 'ترسیم جدول ارزش‌های شخصی، ثبت ۵ موقعیت درخشش روزمره و گفت‌وگوی خودشناختی بدون قضاوت.',
        deliverable: 'پروفایل خودشناسی کامل',
        parentRole: 'شنیدن بدون مقایسه و پرهیز از برچسب‌زدن؛ ثبت سه ویژگی مثبت مشاهده‌شده در رفتار روزمره نوجوان.',
        coachRole: 'هدایت پرسش‌های باز خودشناسی و کمک به تفکیک علایق اصیل نوجوان از انتظارات بیرونی.',
        portfolioCategory: 'بخش ۱ · هویت و خودشناسی',
    },
    {
        stageNumber: 2,
        doorLabel: 'در ۲',
        question: 'وقتی با اشتباه یا چالش روبه‌رو می‌شوم، چطور به‌جای کنار کشیدن، از آن ابزار ساختن بسازم؟',
        activity: 'بازنویسی گفت‌وگوهای درونی بازدارنده به جملات ذهنیت رشد و ثبت ۳ تجربه عبور از یک چالش واقعی.',
        deliverable: 'دفترچه شواهد موفقیت و ذهنیت رشد',
        parentRole: 'تشویق تلاش، استمرار و روش حل مسئله به‌جای تمرکز صرف روی نمره یا نتیجهٔ لحظه‌ای.',
        coachRole: 'بازتاب پیشرفت‌های کوچک و کمک به بازتعریف خطا به‌عنوان دادهٔ قابل اصلاح.',
        portfolioCategory: 'بخش ۲ · ذهنیت رشد',
    },
    {
        stageNumber: 3,
        doorLabel: 'در ۳',
        question: 'چگونه زمان، انرژی و حواس‌پرتی‌هایم را طوری بچینم که هم به درس برسم و هم به ساختن مهارت؟',
        activity: 'اولویت‌بندی کارهای مهم هفته، طراحی بلوک‌های تمرکز و اجرای پایش یک عادت ۲۱ روزهٔ واقع‌بینانه.',
        deliverable: 'تقویم هفتگی متعادل و برنامه عادت ۲۱ روزه',
        parentRole: 'احترام به توافق زمان‌بندی و فراهم کردن محیط آرامِ اجرا، بدون کنترل‌گری لحظه‌به‌لحظه.',
        coachRole: 'بررسی واقع‌بینانه بودن برنامه هفتگی و اصلاح موانع استمرار در جلسات پیگیری.',
        portfolioCategory: 'بخش ۲ · نظم شخصی',
    },
    {
        stageNumber: 4,
        doorLabel: 'در ۴',
        question: 'چطور حرفم را شفاف بزنم، فعالانه گوش بدهم و در ارتباط با خانواده و هم‌سالان مرز سالم بگذارم؟',
        activity: 'تمرین گوش دادن فعال ۵ دقیقه‌ای بدون قطع کلام و تنظیم ساختار یک گفت‌وگوی محترمانه و روشن.',
        deliverable: 'ساختار ارائه ۳ دقیقه‌ای و فن بیان شفاف',
        parentRole: 'تمرین گفت‌وگوی دوطرفه در خانه و دادن فرصت کامل به نوجوان برای بیان دیدگاهش.',
        coachRole: 'شبیه‌سازی موقعیت‌های ارتباطی و دادن بازخورد دقیق روی لحن، وضوح پیام و گوش‌دادن.',
        portfolioCategory: 'بخش ۳ · ارتباطات و بیان',
    },
    {
        stageNumber: 5,
        doorLabel: 'در ۵',
        question: 'چگونه پیامم را در ۳ دقیقه ساختارمند، قابل‌فهم و بدون اضطراب فلج‌کننده در جمع ارائه می‌دهم؟',
        activity: 'طراحی شروع ۳۰ ثانیه‌ای، چیدمان پیام مرکزی با مثال روشن و اجرای تمرینی ارائه ۳ دقیقه‌ای.',
        deliverable: 'ارائه ۳ دقیقه‌ای ضبط‌شده یا حضوری با بازخورد مدرس',
        parentRole: 'تبدیل شدن به نخستین مخاطب حمایتیِ تمرین ارائه و پرهیز از نقد تند در اولین اجراها.',
        coachRole: 'ارائهٔ بازخورد ساختاری روی شروع، بدنه، زبان بدن و مدیریت استرس صحنه.',
        portfolioCategory: 'بخش ۳ · صدای من و ارائه',
    },
    {
        stageNumber: 6,
        doorLabel: 'در ۶',
        question: 'وقتی در یک تیم اختلاف نظر پیش می‌آید، چطور مسئله را تحلیل و نقش‌ها را منصفانه تقسیم کنیم؟',
        activity: 'شبیه‌سازی حل یک مسئلهٔ گروهی، ترسیم بوم تحلیل ریشهٔ مسئله و تقسیم مسئولیت‌های قابل‌سنجش.',
        deliverable: 'بوم تحلیل مسئله و تقسیم وظایف پروژه تیمی',
        parentRole: 'پرهیز از حل فوری مشکلات گروهی به‌جای نوجوان و گفت‌وگو دربارهٔ راه‌حل‌های پیشنهادی خودش.',
        coachRole: 'تسهیل تقسیم نقش منصفانه و آموزش حل تعارض مبتنی بر هدف مشترک تیم.',
        portfolioCategory: 'بخش ۳ · کار تیمی و تحلیل',
    },
    {
        stageNumber: 7,
        doorLabel: 'در ۷',
        question: 'چگونه از ابزارهای دیجیتال و هوش مصنوعی به‌صورت ایمن، اخلاقی و خلاقانه برای یادگیری استفاده کنم؟',
        activity: 'ممیزی حریم خصوصی حساب‌های شخصی، راستی‌آزمایی ۳ محتوای آنلاین و نوشتن پرامپت‌های پژوهشی.',
        deliverable: 'چک‌لیست امنیت دیجیتال شخصی و پرامپت‌نامه پژوهشی',
        parentRole: 'توافق شفاف بر سر اصول ایمنی دیجیتال در خانه به‌جای ممنوعیت‌های ناگهانی و پنهان‌کاری.',
        coachRole: 'آموزش تفکر انتقادی در برابر خروجی هوش مصنوعی و تبدیل ابزار دیجیتال به دستیار پژوهش.',
        portfolioCategory: 'بخش ۴ · سواد دیجیتال و AI',
    },
    {
        stageNumber: 8,
        doorLabel: 'در ۸',
        question: 'مهارت‌هایی که می‌سازم به کدام مسیرهای تحصیلی و شغلی آینده پیوند می‌خورند؟',
        activity: 'پژوهش واقعی دربارهٔ ۳ مسیر تحصیلی یا شغلی، گفت‌وگو با یک فرد شاغل و گردآوری اولین نمونه‌کار.',
        deliverable: 'پورتفولیوی اولیه و نقشه مقایسه ۳ مسیر تحصیلی/شغلی',
        parentRole: 'گشودن فضا برای بررسی چند گزینهٔ واقعی و پرهیز از تحمیل یک رشتهٔ ازپیش‌تعیین‌شده.',
        coachRole: 'تحلیل شواهد واقعی، مقایسهٔ معیارها و کمک به چیدمان استاندارد اولین نمونه‌کار.',
        portfolioCategory: 'بخش ۵ · نقشه مسیر و پورتفولیو',
    },
    {
        stageNumber: 9,
        doorLabel: 'در ۹',
        question: 'کدام مسئلهٔ واقعی در مدرسه، محله یا زندگی روزمره ارزش آن را دارد که برایش راه‌حل بسازم؟',
        activity: 'مشاهدهٔ میدانی، ثبت ۱۰ دغدغهٔ واقعی اطراف و انجام ۵ گفت‌وگوی کوتاه کشف نیاز با مخاطبان.',
        deliverable: 'پرونده تعریف مسئله و خلاصه ۵ مصاحبه کشف نیاز',
        parentRole: 'همراهی در فراهم‌کردن دسترسی ایمن برای گفت‌وگو با مخاطبان واقعی در محیط آشنا.',
        coachRole: 'کمک به صورت‌بندی دقیق مسئله تا راه‌حل بر پایهٔ نیاز واقعی شکل بگیرد نه حدس.',
        portfolioCategory: 'بخش ۶ · کشف مسئله واقعی',
    },
    {
        stageNumber: 10,
        doorLabel: 'در ۱۰',
        question: 'ساده‌ترین نسخهٔ آزمایشی راه‌حلم چیست و مخاطب واقعی دربارهٔ آن چه بازخوردی می‌دهد؟',
        activity: 'ساخت نمونهٔ اولیهٔ کم‌هزینه (کاغذی یا دیجیتال)، تست با چند مخاطب و ثبت ۳ اصلاح مبتنی بر بازخورد.',
        deliverable: 'نسخه آزمایشی محصول/خدمت و جدول بازخورد کاربران',
        parentRole: 'پشتیبانی از روحیهٔ آزمون‌وخطا و یادآوری اینکه نسخهٔ اول قرار نیست بی‌نقص باشد.',
        coachRole: 'جلوگیری از کمال‌گرایی، طراحی آزمایش ساده و تحلیل صادقانهٔ بازخورد کاربران.',
        portfolioCategory: 'بخش ۶ · محصول آزمایشی',
    },
    {
        stageNumber: 11,
        doorLabel: 'در ۱۱',
        question: 'چگونه ارزش ساخته‌شده را صادقانه معرفی کنم، هزینه‌ها را بشناسم و مینی‌پروژه را به اجرا برسانم؟',
        activity: 'نوشتن پیام معرفی شفاف بدون اغراق، تنظیم جدول سادهٔ هزینه و منابع و اجرای مینی‌پروژهٔ کارآفرینانه.',
        deliverable: 'گزارش اجرای پروژه کارآفرینی، پیام معرفی و تراز ساده',
        parentRole: 'حمایت اخلاقی و نظارت ایمن بر اجرای پروژه در حالی که مالکیت تصمیم و اجرا با نوجوان می‌ماند.',
        coachRole: 'پایش اخلاق حرفه‌ای، برآورد واقع‌بینانهٔ منابع و ثبت درس‌آموخته‌های اجرای واقعی.',
        portfolioCategory: 'بخش ۶ · اجرای پروژه',
    },
    {
        stageNumber: 12,
        doorLabel: 'در ۱۲',
        question: 'از این ۱۲ در چه چیزهایی ساخته‌ام و قدم عملی بعدی من برای فصل جدید زندگی چیست؟',
        activity: 'گردآوری کامل دستاوردهای مراحل ۱ تا ۱۱ در پروندهٔ نهایی، ارائهٔ جمع‌بندی و نگارش برنامهٔ اقدام فصل بعد.',
        deliverable: 'پرونده جامع آینده (Portfolio) و برنامه اقدام گام بعدی',
        parentRole: 'حضور در ارائهٔ نهایی، شنیدن روایت رشد از زبان نوجوان و همراهی با برنامهٔ اقدام فصل بعد.',
        coachRole: 'جمع‌بندی شواهد رشد، تحویل بازخورد نهایی و تنظیم گام‌های مستقل بعدی برای نوجوان.',
        portfolioCategory: 'بخش ۶ · پرونده جامع آینده',
    },
];

export function getCorridorDoorMeta(stageNumber: number): CorridorDoorMeta {
    const clamped = clampRoadmapStage(stageNumber, 12);
    return CORRIDOR_DOORS_META.find((d) => d.stageNumber === clamped) ?? CORRIDOR_DOORS_META[0];
}

// =========================================================================
// Future Portfolio Bag («کیف نمونه‌کار آینده») & Visitor Lens Helpers
// =========================================================================
export function sanitizePortfolioStageIds(raw: unknown): number[] {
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

export function toggleFuturePortfolioStage(currentIds: number[], stageNumber: number): number[] {
    const clamped = clampRoadmapStage(stageNumber, 12);
    const clean = sanitizePortfolioStageIds(currentIds);
    if (clean.includes(clamped)) {
        return clean.filter((id) => id !== clamped);
    }
    return [...clean, clamped].sort((a, b) => a - b);
}

export function readFuturePortfolioIds(): number[] {
    if (typeof window === 'undefined') return [];
    try {
        const raw = window.localStorage.getItem(FUTURE_PORTFOLIO_STORAGE_KEY);
        if (!raw) return [];
        return sanitizePortfolioStageIds(JSON.parse(raw));
    } catch {
        return [];
    }
}

export function writeFuturePortfolioIds(ids: number[]): number[] {
    const clean = sanitizePortfolioStageIds(ids);
    if (typeof window !== 'undefined') {
        try {
            window.localStorage.setItem(FUTURE_PORTFOLIO_STORAGE_KEY, JSON.stringify(clean));
            window.dispatchEvent(new CustomEvent('roshd:portfolio-updated', { detail: clean }));
        } catch {
            // Ignore storage restrictions cleanly
        }
    }
    return clean;
}

export function readVisitorRole(): MansionVisitorRole | null {
    if (typeof window === 'undefined') return null;
    try {
        const savedLocal = window.localStorage.getItem(VISITOR_ROLE_STORAGE_KEY);
        if (savedLocal === 'parent' || savedLocal === 'teen') return savedLocal;
        const savedSession = window.sessionStorage.getItem(VISITOR_ROLE_STORAGE_KEY);
        if (savedSession === 'parent' || savedSession === 'teen') {
            window.localStorage.setItem(VISITOR_ROLE_STORAGE_KEY, savedSession);
            return savedSession;
        }
        return null;
    } catch {
        return null;
    }
}

export function writeVisitorRole(role: MansionVisitorRole): void {
    if (typeof window === 'undefined') return;
    try {
        window.localStorage.setItem(VISITOR_ROLE_STORAGE_KEY, role);
        window.sessionStorage.setItem(VISITOR_ROLE_STORAGE_KEY, role);
        window.dispatchEvent(new CustomEvent('roshd:visitor-role-updated', { detail: role }));
    } catch {
        // Ignore storage restrictions cleanly
    }
}

export const SESSION_ENTERED_STORAGE_KEY = 'roshd_session_entered_v1';

export function shouldShowThresholdOnEntry(options: {
    search?: string;
    sessionEntered?: boolean;
    thresholdDismissed?: boolean;
}): boolean {
    const params = new URLSearchParams(
        options.search
            ? options.search.startsWith('?')
                ? options.search.slice(1)
                : options.search
            : ''
    );
    if (params.get('threshold') === '1' || params.get('teaser') === '1') {
        return true;
    }
    if (params.get('view') === 'lobby') {
        return false;
    }
    if (options.sessionEntered || options.thresholdDismissed) {
        return false;
    }
    return true;
}

export function hasSessionEntered(): boolean {
    if (typeof window === 'undefined') return false;
    try {
        return (
            window.sessionStorage.getItem(SESSION_ENTERED_STORAGE_KEY) === '1' ||
            window.sessionStorage.getItem(THRESHOLD_DISMISSED_STORAGE_KEY) === '1'
        );
    } catch {
        return false;
    }
}

export function markSessionEntered(): void {
    if (typeof window === 'undefined') return;
    try {
        window.sessionStorage.setItem(SESSION_ENTERED_STORAGE_KEY, '1');
        window.sessionStorage.setItem(THRESHOLD_DISMISSED_STORAGE_KEY, '1');
    } catch {
        // Ignore storage restrictions cleanly
    }
}

export function readThresholdDismissed(): boolean {
    if (typeof window === 'undefined') return false;
    try {
        if (window.sessionStorage.getItem(SESSION_ENTERED_STORAGE_KEY) === '1') {
            return true;
        }
        if (window.sessionStorage.getItem(THRESHOLD_DISMISSED_STORAGE_KEY) === '1') {
            return true;
        }
        return false;
    } catch {
        return false;
    }
}

export function writeThresholdDismissed(dismissed: boolean): void {
    if (typeof window === 'undefined') return;
    try {
        if (dismissed) {
            window.sessionStorage.setItem(SESSION_ENTERED_STORAGE_KEY, '1');
            window.sessionStorage.setItem(THRESHOLD_DISMISSED_STORAGE_KEY, '1');
        } else {
            window.sessionStorage.removeItem(SESSION_ENTERED_STORAGE_KEY);
            window.sessionStorage.removeItem(THRESHOLD_DISMISSED_STORAGE_KEY);
        }
    } catch {
        // Ignore storage restrictions cleanly
    }
}

// =========================================================================
// Step-by-Step 12-Door Corridor Walk Logic (Exclusive to «تالار نقشه»)
// =========================================================================
export type RoadmapViewMode = 'walk' | 'list';

export function clampRoadmapStage(stageNumber: number, totalStages = 12): number {
    const safeTotal = Math.max(1, Math.round(totalStages));
    if (!Number.isFinite(stageNumber) || stageNumber <= 1) return 1;
    if (stageNumber >= safeTotal) return safeTotal;
    return Math.round(stageNumber);
}

export function stepRoadmapStage(
    currentStage: number,
    delta: -1 | 1,
    totalStages = 12
): number {
    return clampRoadmapStage(currentStage + delta, totalStages);
}

export function formatRoadmapWalkCounter(stageNumber: number, totalStages = 12): string {
    const clamped = clampRoadmapStage(stageNumber, totalStages);
    return `در ${toPersianDigitsStr(clamped)} از ${toPersianDigitsStr(totalStages)}`;
}

/**
 * RTL keyboard navigation for the 12-Door Corridor:
 * - ArrowLeft advances to the next door (+1)
 * - ArrowRight returns to the previous door (-1)
 */
export function resolveRoadmapWalkKeyDelta(key: string): -1 | 0 | 1 {
    if (key === 'ArrowLeft') return 1;
    if (key === 'ArrowRight') return -1;
    return 0;
}

/**
 * Horizontal-only touch swipe for the 12-Door Corridor (never hijacks vertical scroll):
 * In RTL reading flow, swiping horizontally right (+deltaX) advances (+1)
 * and swiping horizontally left (-deltaX) goes back (-1).
 */
export function resolveRoadmapWalkSwipeDelta(
    deltaX: number,
    deltaY: number,
    thresholdPx = 44
): -1 | 0 | 1 {
    if (Math.abs(deltaX) < thresholdPx) return 0;
    if (Math.abs(deltaX) <= Math.abs(deltaY) * 1.15) return 0;
    return deltaX > 0 ? 1 : -1;
}

export function resolveInitialRoadmapState(search = ''): {
    mode: RoadmapViewMode;
    stageNumber: number;
} {
    if (!search) {
        return { mode: 'walk', stageNumber: 1 };
    }
    try {
        const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
        const viewParam = params.get('view');
        const stageParam = Number(params.get('stage'));
        const mode: RoadmapViewMode = viewParam === 'list' ? 'list' : 'walk';
        const stageNumber =
            Number.isFinite(stageParam) && stageParam >= 1
                ? clampRoadmapStage(stageParam, 12)
                : 1;
        return { mode, stageNumber };
    } catch {
        return { mode: 'walk', stageNumber: 1 };
    }
}

/**
 * RTL empty-surface click/tap directional resolver for the 6-scene cinematic teaser:
 * - On Scene 1, clicking/tapping any empty space opens the door (+1).
 * - On Scenes 2–5, right 32% (relX > 0.68, matching «قبلی» on the right in RTL) steps back (-1),
 *   and left/center 68% (relX <= 0.68, matching «بعدی» on the left) steps forward (+1).
 * - On Scene 6, right 32% empty space steps back to Scene 5 (-1), while left/center returns 0.
 */
export function resolveTeaserSurfaceTapDelta(
    relativeX: number,
    currentScene: 1 | 2 | 3 | 4 | 5 | 6
): -1 | 0 | 1 {
    const clampedX = Math.max(0, Math.min(1, Number.isFinite(relativeX) ? relativeX : 0.5));
    if (currentScene === 1) {
        return 1;
    }
    if (clampedX > 0.68) {
        return -1;
    }
    if (currentScene < TEASER_TOTAL_SCENES) {
        return 1;
    }
    return 0;
}

export type TeaserKeyboardAction =
    | { type: 'step'; delta: -1 | 1 }
    | { type: 'jump'; scene: 1 | 2 | 3 | 4 | 5 | 6 }
    | { type: 'skip' }
    | null;

/**
 * Keyboard resolver for the 6-scene cinematic teaser (RTL-aware):
 * - Forward (+1): ArrowLeft, ArrowDown, PageDown, Space (only when not focused on an interactive control)
 * - Back (-1): ArrowRight, ArrowUp, PageUp
 * - Direct jump: Home (1), End (6), digits 1–6
 * - Skip: Escape
 */
export function resolveTeaserKeyboardAction(
    key: string,
    isInteractiveTarget: boolean
): TeaserKeyboardAction {
    if (key === 'Escape') return { type: 'skip' };
    if (key === 'ArrowLeft' || key === 'ArrowDown' || key === 'PageDown') {
        return { type: 'step', delta: 1 };
    }
    if (key === ' ' && !isInteractiveTarget) {
        return { type: 'step', delta: 1 };
    }
    if (key === 'ArrowRight' || key === 'ArrowUp' || key === 'PageUp') {
        return { type: 'step', delta: -1 };
    }
    if (key === 'Home') return { type: 'jump', scene: 1 };
    if (key === 'End') return { type: 'jump', scene: 6 };
    if (key >= '1' && key <= '6') {
        return { type: 'jump', scene: Number(key) as 1 | 2 | 3 | 4 | 5 | 6 };
    }
    return null;
}
