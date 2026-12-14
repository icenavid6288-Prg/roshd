import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    BookOpenCheck,
    Bookmark,
    Briefcase,
    CalendarCheck2,
    Compass,
    DoorOpen,
    HelpCircle,
    Landmark,
    MapPin,
    RotateCcw,
    User,
    Users,
} from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';
import { type SeoData } from '@/Components/SeoHead';
import { getPublicRoomIcon } from '@/Components/Mansion/PublicRoomFrame';
import { useVisitorRole, VisitorLensSwitch } from '@/Components/Mansion/RoomAtmospheres';

const CinematicTeaser = lazy(() => import('@/Components/Mansion/CinematicTeaser'));
import { formatNumber } from '@/lib/format';
import {
    ASSESSMENT_SESSION_CTA,
    MAIN_COURSE_TITLE,
    MANSION_BRAND_TITLE,
    MANSION_THRESHOLD_HEADLINE,
    PUBLIC_MANSION_ROOMS,
    formatPortfolioBookmarkCounter,
    getDefaultActiveRoomForRole,
    getOrderedMansionRoomsForRole,
    hasSessionEntered,
    markSessionEntered,
    readThresholdDismissed,
    shouldShowThresholdOnEntry,
    writeThresholdDismissed,
    type MansionVisitorRole,
    type PublicMansionRoom,
} from '@/lib/mansionRooms';
import { MAIN_COURSE_HREF } from '@/lib/mansionPhase2Content';
import { useSharedRoadmapProgress } from '@/lib/roadmapProgress';
import type { PageProps } from '@/types';

interface Props {
    seo?: SeoData;
}

export default function Home({ seo }: Props) {
    const prefersReducedMotion =
        typeof window !== 'undefined' &&
        Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
    const { url, props } = usePage<PageProps & { portfolioStageIds?: number[] }>();

    const [visitorRole, setVisitorRole] = useVisitorRole();
    const [showThreshold, setShowThreshold] = useState<boolean>(() => {
        if (typeof window === 'undefined') return true;
        return shouldShowThresholdOnEntry({
            search: window.location.search,
            sessionEntered: hasSessionEntered(),
            thresholdDismissed: readThresholdDismissed(),
        });
    });
    const [teaserRunKey, setTeaserRunKey] = useState(0);
    const [activeRoomId, setActiveRoomId] = useState<PublicMansionRoom['id']>(() =>
        getDefaultActiveRoomForRole(visitorRole)
    );
    const { progress, bookmarkedIds: portfolioIds } = useSharedRoadmapProgress(
        Array.isArray(props.portfolioStageIds) ? props.portfolioStageIds : undefined
    );

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const params = new URLSearchParams(window.location.search);
        if (params.get('threshold') === '1' || params.get('teaser') === '1') {
            setTeaserRunKey((k) => k + 1);
            setShowThreshold(true);
        } else if (params.get('view') === 'lobby') {
            markSessionEntered();
            writeThresholdDismissed(true);
            setShowThreshold(false);
        }
    }, [url]);

    useEffect(() => {
        if (!showThreshold) {
            markSessionEntered();
        }
    }, [showThreshold]);

    const enterMansionLobby = (role?: MansionVisitorRole) => {
        if (role) {
            setVisitorRole(role);
            setActiveRoomId(getDefaultActiveRoomForRole(role));
        }
        markSessionEntered();
        writeThresholdDismissed(true);
        setShowThreshold(false);
    };

    const replayTeaserFromLobby = () => {
        setTeaserRunKey((k) => k + 1);
        setShowThreshold(true);
    };

    const handleRoleSwitchInLobby = (role: MansionVisitorRole) => {
        setVisitorRole(role);
        setActiveRoomId(getDefaultActiveRoomForRole(role));
    };

    const orderedRooms = useMemo(
        () => getOrderedMansionRoomsForRole(visitorRole),
        [visitorRole]
    );

    const activeRoom = useMemo(
        () => PUBLIC_MANSION_ROOMS.find((r) => r.id === activeRoomId) ?? orderedRooms[0],
        [activeRoomId, orderedRooms]
    );

    const activeRoomNote =
        visitorRole === 'parent'
            ? activeRoom.parentNote
            : visitorRole === 'teen'
              ? activeRoom.teenNote
              : activeRoom.purpose;

    return (
        <PublicLayout seo={seo} hideHeader={showThreshold} hideFooter={showThreshold}>
            {showThreshold ? (
                <Suspense fallback={null}>
                    <CinematicTeaser
                        key={teaserRunKey}
                        prefersReducedMotion={prefersReducedMotion}
                        onSelectRole={(role) => enterMansionLobby(role)}
                        onEnterDirect={() => enterMansionLobby()}
                        onSkip={() => enterMansionLobby()}
                        onReachFinale={() => {
                            markSessionEntered();
                            writeThresholdDismissed(true);
                        }}
                    />
                </Suspense>
            ) : (
                /* ═══════════════════════════════════════════════════════════════════════
                   لابی عمارت رشد · Living Architectural Floorplan (5 Exact Rooms)
                   ═══════════════════════════════════════════════════════════════════════ */
                <section
                    data-testid="mansion-lobby-screen"
                    aria-label="لابی و نقشهٔ زندهٔ عمارت رشد"
                    className="min-h-screen pt-20 pb-10 lg:pt-28 lg:pb-14"
                    style={{
                        backgroundColor: '#FAF8F2',
                        color: '#0B2F22',
                    }}
                >
                    <div className="container-site space-y-6">
                        {/* Compact Lobby Header + Role Lens Switcher + Portfolio Bag Counter */}
                        <div
                            className="flex flex-col gap-5 rounded-3xl border p-6 shadow-[0_18px_40px_-24px_rgba(6,28,20,0.46)] md:flex-row md:items-end md:justify-between md:p-7"
                            style={{
                                backgroundColor: '#0B2F22',
                                borderColor: '#C89A54',
                                color: '#FAF8F2',
                            }}
                        >
                            <div className="max-w-2xl space-y-2.5">
                                <div className="flex flex-wrap items-center gap-2 text-xs font-bold" style={{ color: '#E2BC7D' }}>
                                    <MapPin className="size-3.5 text-[#C9652B]" aria-hidden />
                                    <span>لابی عمارت رشد</span>
                                    <span style={{ color: 'rgba(250, 248, 242, 0.4)' }} aria-hidden>
                                        ·
                                    </span>
                                    <span>دورهٔ اصلی: {MAIN_COURSE_TITLE}</span>
                                </div>
                                <h1 className="text-2xl font-black leading-tight tracking-tight sm:text-3xl lg:text-[2rem]" style={{ color: '#FAF8F2' }}>
                                    {MANSION_THRESHOLD_HEADLINE}
                                </h1>
                                <p className="text-xs leading-7 sm:text-sm sm:leading-7" style={{ color: '#DCE6DF' }}>
                                    {visitorRole === 'parent'
                                        ? 'به‌عنوان والد، ابتدا مسئلهٔ دوره، ۹ خروجی واقعی، نقش خانواده، پرسش‌های پرتکرار و قدم بعدی برای شما در دسترس گذاشته شده است؛ نقشهٔ کل عمارت هم همیشه باز است.'
                                        : visitorRole === 'teen'
                                          ? 'به‌عنوان نوجوان، مستقیم با راهروی ۱۲ در، دیوار خروجی‌هایی که می‌سازی و راهنمای «نقطهٔ شروع تو کجاست؟» شروع کن و هر اتاقی را دوست داشتی ببین.'
                                          : 'نقشهٔ زندهٔ عمارت پیش روی شماست؛ نقش خودتان (والد یا نوجوان) را انتخاب کنید یا مستقیم وارد یکی از ۵ اتاق عمارت شوید.'}
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <VisitorLensSwitch
                                    role={visitorRole}
                                    onChange={handleRoleSwitchInLobby}
                                    tone="dark"
                                    testIdPrefix="lobby-lens"
                                />

                                <button
                                    type="button"
                                    data-testid="reopen-threshold-btn"
                                    onClick={replayTeaserFromLobby}
                                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition hover:bg-white/10"
                                    style={{
                                        borderColor: 'rgba(200, 154, 84, 0.5)',
                                        color: '#F5CE85',
                                    }}
                                >
                                    <RotateCcw className="size-3.5" aria-hidden />
                                    <span>تماشای دوبارهٔ تیزر</span>
                                </button>
                            </div>
                        </div>

                        {/* Real Role-First Guided Strip (Distinct First-Screen Priority for Parent vs Teen) */}
                        <section
                            data-testid={
                                visitorRole === 'parent'
                                    ? 'lobby-role-priority-parent'
                                    : visitorRole === 'teen'
                                      ? 'lobby-role-priority-teen'
                                      : 'lobby-role-priority-default'
                            }
                            aria-label="پیشنهاد ترتیب بازدید بر اساس نقش"
                            className="rounded-3xl border p-5 shadow-[0_14px_34px_-22px_rgba(11,47,34,0.18)] sm:p-6"
                            style={{
                                backgroundColor: '#FFFFFF',
                                borderColor: 'rgba(11, 47, 34, 0.14)',
                            }}
                        >
                            {visitorRole === 'parent' ? (
                                <div className="space-y-4">
                                    <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3.5" style={{ borderColor: 'rgba(11, 47, 34, 0.08)' }}>
                                        <div className="flex items-center gap-2 text-xs font-black sm:text-[13px]" style={{ color: '#C9652B' }}>
                                            <Users className="size-4 shrink-0" aria-hidden />
                                            <span>ترتیب پیشنهادی برای والدین (قابل تغییر در هر لحظه)</span>
                                        </div>
                                        <span className="text-[11px] font-bold" style={{ color: '#355446' }}>
                                            همهٔ ۵ اتاق همچنان آزادانه در دسترس‌اند
                                        </span>
                                    </div>
                                    <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                                        <Link
                                            href={MAIN_COURSE_HREF}
                                            className="group flex items-start gap-3 rounded-2xl border p-4 shadow-[0_4px_14px_-10px_rgba(11,47,34,0.12)] transition-all hover:-translate-y-0.5 hover:border-[#C9652B] hover:shadow-[0_12px_24px_-16px_rgba(201,101,43,0.32)]"
                                            style={{ backgroundColor: '#FAF8F2', borderColor: 'rgba(11, 47, 34, 0.12)' }}
                                        >
                                            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#C9652B]/12 text-[#C9652B]" aria-hidden>
                                                <BookOpenCheck className="size-4" />
                                            </span>
                                            <div className="min-w-0">
                                                <div className="text-[13px] font-black leading-6" style={{ color: '#0B2F22' }}>۱. مسئله و ساختار دوره</div>
                                                <p className="mt-1 text-xs leading-5" style={{ color: '#355446' }}>
                                                    «طراحی آینده نوجوان» و مرز شفاف وعده‌ها
                                                </p>
                                            </div>
                                        </Link>
                                        <Link
                                            href="/courses"
                                            className="group flex items-start gap-3 rounded-2xl border p-4 shadow-[0_4px_14px_-10px_rgba(11,47,34,0.12)] transition-all hover:-translate-y-0.5 hover:border-[#C9652B] hover:shadow-[0_12px_24px_-16px_rgba(201,101,43,0.32)]"
                                            style={{ backgroundColor: '#FAF8F2', borderColor: 'rgba(11, 47, 34, 0.12)' }}
                                        >
                                            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#C9652B]/12 text-[#C9652B]" aria-hidden>
                                                <Briefcase className="size-4" />
                                            </span>
                                            <div className="min-w-0">
                                                <div className="text-[13px] font-black leading-6" style={{ color: '#0B2F22' }}>۲. خروجی‌های کارگاه</div>
                                                <p className="mt-1 text-xs leading-5" style={{ color: '#355446' }}>
                                                    ۹ دست‌ساختهٔ واقعی که نوجوان تولید می‌کند
                                                </p>
                                            </div>
                                        </Link>
                                        <Link
                                            href="/coaching"
                                            className="group flex items-start gap-3 rounded-2xl border p-4 shadow-[0_4px_14px_-10px_rgba(11,47,34,0.12)] transition-all hover:-translate-y-0.5 hover:border-[#C9652B] hover:shadow-[0_12px_24px_-16px_rgba(201,101,43,0.32)]"
                                            style={{ backgroundColor: '#FAF8F2', borderColor: 'rgba(11, 47, 34, 0.12)' }}
                                        >
                                            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#C9652B]/12 text-[#C9652B]" aria-hidden>
                                                <Landmark className="size-4" />
                                            </span>
                                            <div className="min-w-0">
                                                <div className="text-[13px] font-black leading-6" style={{ color: '#0B2F22' }}>۳. نقش خانواده و کوچ</div>
                                                <p className="mt-1 text-xs leading-5" style={{ color: '#355446' }}>
                                                    تفاوت حمایت آگاهانه با کنترل‌گری در خانه
                                                </p>
                                            </div>
                                        </Link>
                                        <Link
                                            href={`${MAIN_COURSE_HREF}#faq`}
                                            className="group flex items-start gap-3 rounded-2xl border p-4 shadow-[0_4px_14px_-10px_rgba(11,47,34,0.12)] transition-all hover:-translate-y-0.5 hover:border-[#C9652B] hover:shadow-[0_12px_24px_-16px_rgba(201,101,43,0.32)]"
                                            style={{ backgroundColor: '#FAF8F2', borderColor: 'rgba(11, 47, 34, 0.12)' }}
                                        >
                                            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#C9652B]/12 text-[#C9652B]" aria-hidden>
                                                <HelpCircle className="size-4" />
                                            </span>
                                            <div className="min-w-0">
                                                <div className="text-[13px] font-black leading-6" style={{ color: '#0B2F22' }}>۴. پرسش‌های پرتکرار و قدم بعدی</div>
                                                <p className="mt-1 text-xs leading-5" style={{ color: '#355446' }}>
                                                    پاسخ‌های مستند پیش از درخواست جلسهٔ ارزیابی
                                                </p>
                                            </div>
                                        </Link>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3.5" style={{ borderColor: 'rgba(11, 47, 34, 0.08)' }}>
                                        <div className="flex items-center gap-2 text-xs font-black sm:text-[13px]" style={{ color: '#C9652B' }}>
                                            <User className="size-4 shrink-0" aria-hidden />
                                            <span>
                                                {visitorRole === 'teen'
                                                    ? 'ترتیب پیشنهادی برای نوجوانان (قابل تغییر در هر لحظه)'
                                                    : 'سه نقطهٔ شروع سریع در عمارت رشد'}
                                            </span>
                                        </div>
                                        <span className="text-[11px] font-bold" style={{ color: '#355446' }}>
                                            همهٔ ۵ اتاق آزادانه در دسترس‌اند
                                        </span>
                                    </div>
                                    <div className="grid gap-3.5 sm:grid-cols-3">
                                        <Link
                                            href="/curriculum-roadmap"
                                            className="group flex items-start gap-3 rounded-2xl border p-4 shadow-[0_4px_14px_-10px_rgba(11,47,34,0.12)] transition-all hover:-translate-y-0.5 hover:border-[#C9652B] hover:shadow-[0_12px_24px_-16px_rgba(201,101,43,0.32)]"
                                            style={{ backgroundColor: '#FAF8F2', borderColor: 'rgba(11, 47, 34, 0.12)' }}
                                        >
                                            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#C9652B]/12 text-[#C9652B]" aria-hidden>
                                                <DoorOpen className="size-4" />
                                            </span>
                                            <div className="min-w-0">
                                                <div className="text-[13px] font-black leading-6" style={{ color: '#0B2F22' }}>۱. راهروی ۱۲ در را باز کن</div>
                                                <p className="mt-1 text-xs leading-5" style={{ color: '#355446' }}>
                                                    پرسش و تمرین عملی هر در را ببین
                                                </p>
                                            </div>
                                        </Link>
                                        <Link
                                            href="/courses"
                                            className="group flex items-start gap-3 rounded-2xl border p-4 shadow-[0_4px_14px_-10px_rgba(11,47,34,0.12)] transition-all hover:-translate-y-0.5 hover:border-[#C9652B] hover:shadow-[0_12px_24px_-16px_rgba(201,101,43,0.32)]"
                                            style={{ backgroundColor: '#FAF8F2', borderColor: 'rgba(11, 47, 34, 0.12)' }}
                                        >
                                            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#C9652B]/12 text-[#C9652B]" aria-hidden>
                                                <Briefcase className="size-4" />
                                            </span>
                                            <div className="min-w-0">
                                                <div className="text-[13px] font-black leading-6" style={{ color: '#0B2F22' }}>۲. خروجی‌هایی که می‌سازی</div>
                                                <p className="mt-1 text-xs leading-5" style={{ color: '#355446' }}>
                                                    دیوار ۹ دست‌ساخته در کارگاه ساختن
                                                </p>
                                            </div>
                                        </Link>
                                        <Link
                                            href="/discover"
                                            className="group flex items-start gap-3 rounded-2xl border p-4 shadow-[0_4px_14px_-10px_rgba(11,47,34,0.12)] transition-all hover:-translate-y-0.5 hover:border-[#C9652B] hover:shadow-[0_12px_24px_-16px_rgba(201,101,43,0.32)]"
                                            style={{ backgroundColor: '#FAF8F2', borderColor: 'rgba(11, 47, 34, 0.12)' }}
                                        >
                                            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#C9652B]/12 text-[#C9652B]" aria-hidden>
                                                <Compass className="size-4" />
                                            </span>
                                            <div className="min-w-0">
                                                <div className="text-[13px] font-black leading-6" style={{ color: '#0B2F22' }}>۳. نقطهٔ شروع تو کجاست؟</div>
                                                <p className="mt-1 text-xs leading-5" style={{ color: '#355446' }}>
                                                    پیشنهاد اولیه با دلیل و یک قدم کوتاه
                                                </p>
                                            </div>
                                        </Link>
                                    </div>
                                </div>
                            )}
                        </section>

                        {/* Living Mansion Architectural Floorplan (Desktop Interactive SVG + Live Room Inspector) */}
                        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
                            {/* Desktop Architectural Blueprint SVG */}
                            <div
                                className="hidden overflow-hidden rounded-3xl border p-5 lg:col-span-8 lg:block"
                                style={{
                                    backgroundColor: '#0B2F22',
                                    borderColor: '#C89A54',
                                    color: '#FAF8F2',
                                }}
                            >
                                <div className="mb-3 flex items-center justify-between gap-2 text-xs font-bold">
                                    <span style={{ color: '#F5CE85' }}>نقشهٔ زندهٔ عمارت رشد · ۵ اتاق اصلی</span>
                                    <span style={{ color: '#DCE6DF' }}>برای ورود، روی هر اتاق کلیک کنید</span>
                                </div>

                                <svg
                                    viewBox="0 0 960 540"
                                    className="h-auto w-full select-none"
                                    role="img"
                                    aria-label="نقشهٔ معماری ۵ اتاق عمارت رشد"
                                    data-testid="mansion-living-blueprint"
                                >
                                    {/* Outer Architectural Frame */}
                                    <rect
                                        x="10"
                                        y="10"
                                        width="940"
                                        height="520"
                                        rx="22"
                                        fill="#08241A"
                                        stroke="#C89A54"
                                        strokeWidth="1.5"
                                        strokeOpacity="0.65"
                                    />

                                    {/* Subtle Architectural Grid Hairlines */}
                                    <line x1="480" y1="20" x2="480" y2="520" stroke="#C89A54" strokeOpacity="0.12" strokeDasharray="5 6" />
                                    <line x1="20" y1="265" x2="940" y2="265" stroke="#C89A54" strokeOpacity="0.12" strokeDasharray="5 6" />

                                    {/* Corridors Connecting Central Lobby Courtyard (480, 265) to Each Room */}
                                    {PUBLIC_MANSION_ROOMS.map((room) => {
                                        const cx = room.blueprintPos.x + room.blueprintPos.w / 2;
                                        const cy = room.blueprintPos.y + room.blueprintPos.h / 2;
                                        const isSelected = room.id === activeRoom.id;
                                        return (
                                            <line
                                                key={`corridor-${room.id}`}
                                                x1="480"
                                                y1="265"
                                                x2={cx}
                                                y2={cy}
                                                stroke={isSelected ? '#C9652B' : '#C89A54'}
                                                strokeWidth={isSelected ? 3.2 : 1.5}
                                                strokeOpacity={isSelected ? 0.95 : 0.42}
                                                strokeDasharray={isSelected ? undefined : '6 5'}
                                            />
                                        );
                                    })}

                                    {/* Central Courtyard Node ("شما اینجا هستید: لابی") */}
                                    <g>
                                        <circle
                                            cx="480"
                                            cy="265"
                                            r="64"
                                            fill="#0B2F22"
                                            stroke="#C89A54"
                                            strokeWidth="2"
                                        />
                                        <circle
                                            cx="480"
                                            cy="265"
                                            r="52"
                                            fill="none"
                                            stroke="#C9652B"
                                            strokeWidth="1.2"
                                            strokeDasharray="4 4"
                                        />
                                        <text
                                            x="480"
                                            y="258"
                                            textAnchor="middle"
                                            fill="#F5CE85"
                                            fontSize="12"
                                            fontWeight="800"
                                        >
                                            موقعیت شما
                                        </text>
                                        <text
                                            x="480"
                                            y="280"
                                            textAnchor="middle"
                                            fill="#FAF8F2"
                                            fontSize="15"
                                            fontWeight="900"
                                        >
                                            لابی عمارت
                                        </text>
                                    </g>

                                    {/* 5 Interactive Architectural Rooms */}
                                    {PUBLIC_MANSION_ROOMS.map((room, index) => {
                                        const { x, y, w, h } = room.blueprintPos;
                                        const isSelected = room.id === activeRoom.id;
                                        return (
                                            <g
                                                key={room.id}
                                                onMouseEnter={() => setActiveRoomId(room.id)}
                                                onFocus={() => setActiveRoomId(room.id)}
                                            >
                                                <Link href={room.href} data-testid={`blueprint-room-${room.id}`}>
                                                    <rect
                                                        x={x}
                                                        y={y}
                                                        width={w}
                                                        height={h}
                                                        rx="16"
                                                        fill={isSelected ? '#144B37' : '#0E3A2A'}
                                                        stroke={isSelected ? '#C9652B' : '#C89A54'}
                                                        strokeWidth={isSelected ? 2.6 : 1.4}
                                                        className="cursor-pointer transition-colors"
                                                    />
                                                    <text
                                                        x={x + w - 18}
                                                        y={y + 30}
                                                        textAnchor="start"
                                                        fill="#F5CE85"
                                                        fontSize="11.5"
                                                        fontWeight="800"
                                                    >
                                                        {`۰${formatNumber(index + 1)} · ${room.audience}`}
                                                    </text>
                                                    <text
                                                        x={x + w - 18}
                                                        y={y + 62}
                                                        textAnchor="start"
                                                        fill="#FAF8F2"
                                                        fontSize="19"
                                                        fontWeight="900"
                                                    >
                                                        {room.title}
                                                    </text>
                                                    <text
                                                        x={x + w - 18}
                                                        y={y + 88}
                                                        textAnchor="start"
                                                        fill="#DCE6DF"
                                                        fontSize="12"
                                                        fontWeight="600"
                                                    >
                                                        {room.id === 'map_hall'
                                                            ? 'راهروی ۱۲ در + کیف نمونه‌کار آینده'
                                                            : room.id === 'workshop'
                                                              ? 'دورهٔ اصلی طراحی آینده نوجوان'
                                                              : room.id === 'veranda'
                                                                ? 'همراهی آگاهانهٔ خانواده و کوچ'
                                                                : room.id === 'future_room'
                                                                  ? 'نقطهٔ شروع تو کجاست؟'
                                                                  : 'فلسفه و معماری مرکز رشد'}
                                                    </text>
                                                    <rect
                                                        x={x + 16}
                                                        y={y + h - 38}
                                                        width="92"
                                                        height="26"
                                                        rx="8"
                                                        fill={isSelected ? '#C9652B' : 'rgba(250, 248, 242, 0.12)'}
                                                    />
                                                    <text
                                                        x={x + 62}
                                                        y={y + h - 21}
                                                        textAnchor="middle"
                                                        fill="#FAF8F2"
                                                        fontSize="11.5"
                                                        fontWeight="900"
                                                    >
                                                        ورود به اتاق
                                                    </text>
                                                </Link>
                                            </g>
                                        );
                                    })}
                                </svg>
                            </div>

                            {/* Live Room Inspector & Quick Actions Column */}
                            <div className="space-y-5 lg:col-span-4">
                                {/* Selected Room Inspector Card (Desktop & Tablet) */}
                                <div
                                    data-testid="lobby-room-inspector"
                                    className="hidden rounded-3xl border p-6 shadow-[0_14px_34px_-22px_rgba(11,47,34,0.18)] lg:block"
                                    style={{
                                        backgroundColor: '#FFFFFF',
                                        borderColor: 'rgba(11, 47, 34, 0.14)',
                                    }}
                                >
                                    {(() => {
                                        const ActiveIcon = getPublicRoomIcon(activeRoom.id);
                                        return (
                                            <>
                                                <div
                                                    className="flex items-center justify-between gap-2 border-b pb-3 text-xs font-bold"
                                                    style={{ color: '#C9652B', borderColor: 'rgba(11, 47, 34, 0.08)' }}
                                                >
                                                    <span>{activeRoom.wingLabel}</span>
                                                    <span>ویژه: {activeRoom.audience}</span>
                                                </div>
                                                <div className="mt-4 flex items-center gap-3.5">
                                                    <span
                                                        className="flex size-12 shrink-0 items-center justify-center rounded-2xl border shadow-xs"
                                                        style={{
                                                            backgroundColor: '#0B2F22',
                                                            borderColor: 'rgba(200, 154, 84, 0.65)',
                                                            color: '#FAF8F2',
                                                        }}
                                                        aria-hidden
                                                    >
                                                        <ActiveIcon className="size-5 text-[#F5CE85]" />
                                                    </span>
                                                    <h2 className="text-xl font-black tracking-tight" style={{ color: '#0B2F22' }}>
                                                        {activeRoom.title}
                                                    </h2>
                                                </div>
                                                <p className="mt-3.5 text-xs leading-7 sm:text-sm" style={{ color: '#274639' }}>
                                                    {activeRoomNote}
                                                </p>
                                                <Link
                                                    href={activeRoom.href}
                                                    className="mt-5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-black shadow-xs transition hover:opacity-92 sm:text-sm"
                                                    style={{ backgroundColor: '#0B2F22', color: '#FAF8F2' }}
                                                >
                                                    <span>ورود به {activeRoom.title}</span>
                                                    <ArrowLeft className="size-4 text-[#C9652B]" aria-hidden />
                                                </Link>
                                            </>
                                        );
                                    })()}
                                </div>

                                {/* Mobile / Compact Full List of the 5 Mansion Rooms (Role-Ordered) */}
                                <div className="space-y-3.5 lg:hidden" data-testid="lobby-mobile-rooms-grid">
                                    <div className="flex items-center justify-between px-1 text-xs font-black" style={{ color: '#0B2F22' }}>
                                        <span>
                                            {visitorRole === 'parent'
                                                ? '۵ اتاق عمارت (چیدمان پیشنهادی والدین):'
                                                : visitorRole === 'teen'
                                                  ? '۵ اتاق عمارت (چیدمان پیشنهادی نوجوانان):'
                                                  : '۵ اتاق عمارت رشد را انتخاب کنید:'}
                                        </span>
                                    </div>
                                    {orderedRooms.map((room, index) => {
                                        const RoomIcon = getPublicRoomIcon(room.id);
                                        const tailoredDesc =
                                            visitorRole === 'parent'
                                                ? room.parentNote
                                                : visitorRole === 'teen'
                                                  ? room.teenNote
                                                  : room.purpose;
                                        return (
                                            <Link
                                                key={room.id}
                                                href={room.href}
                                                data-testid={`mobile-room-card-${room.id}`}
                                                className="flex items-start gap-3.5 rounded-3xl border p-4 shadow-[0_12px_28px_-22px_rgba(11,47,34,0.2)] transition hover:border-[#C9652B] active:scale-[0.99] sm:p-5"
                                                style={{
                                                    backgroundColor: '#FFFFFF',
                                                    borderColor: 'rgba(11, 47, 34, 0.14)',
                                                }}
                                            >
                                                <span
                                                    className="flex size-11 shrink-0 items-center justify-center rounded-2xl border"
                                                    style={{
                                                        backgroundColor: '#0B2F22',
                                                        borderColor: 'rgba(200, 154, 84, 0.6)',
                                                        color: '#F5CE85',
                                                    }}
                                                    aria-hidden
                                                >
                                                    <RoomIcon className="size-5" />
                                                </span>
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold" style={{ color: '#C9652B' }}>
                                                        <span>اتاق {formatNumber(index + 1)}</span>
                                                        <span aria-hidden>·</span>
                                                        <span>{room.audience}</span>
                                                    </div>
                                                    <h2 className="mt-0.5 text-base font-black tracking-tight" style={{ color: '#0B2F22' }}>
                                                        {room.title}
                                                    </h2>
                                                    <p className="mt-1.5 text-xs leading-6" style={{ color: '#2E4E40' }}>
                                                        {tailoredDesc}
                                                    </p>
                                                </div>
                                                <ArrowLeft className="mt-1.5 size-4 shrink-0 text-[#C9652B]" aria-hidden />
                                            </Link>
                                        );
                                    })}
                                </div>

                                {/* Honest Future Portfolio Bookmark Summary Card */}
                                <div
                                    data-testid="lobby-portfolio-card"
                                    className="rounded-3xl border p-5 shadow-[0_14px_34px_-22px_rgba(11,47,34,0.18)] sm:p-6"
                                    style={{
                                        backgroundColor: '#FFFFFF',
                                        borderColor: 'rgba(200, 154, 84, 0.65)',
                                    }}
                                >
                                    <div className="flex items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'rgba(11, 47, 34, 0.08)' }}>
                                        <div className="flex items-center gap-2 text-[15px] font-black" style={{ color: '#0B2F22' }}>
                                            <span className="flex size-8 items-center justify-center rounded-xl bg-[#C9652B]/12 text-[#C9652B]" aria-hidden>
                                                <Bookmark className="size-4" />
                                            </span>
                                            <span>کیف نمونه‌کار آینده</span>
                                        </div>
                                        <span
                                            data-testid="lobby-portfolio-bookmark-count"
                                            className="text-xs font-black tabular-nums"
                                            style={{ color: '#C9652B' }}
                                        >
                                            {formatNumber(progress.bookmarkedCount)} نشان‌شده از ۱۲
                                        </span>
                                    </div>
                                    <div
                                        data-testid="lobby-roadmap-progress-summary"
                                        className="mt-3.5 flex flex-wrap items-center justify-between gap-1.5 rounded-2xl border px-3.5 py-2.5 text-[11px] font-black"
                                        style={{
                                            backgroundColor: '#FAF8F2',
                                            borderColor: 'rgba(11, 47, 34, 0.12)',
                                            color: '#0B2F22',
                                        }}
                                    >
                                        <span>
                                            درهای ۱ تا {formatNumber(progress.completedCount)} تأییدشده · {progress.currentDoor.doorLabel} ({progress.currentDoor.title}) فعلی
                                        </span>
                                        <span className="tabular-nums" style={{ color: '#C9652B' }}>
                                            {progress.progressSummaryLabel}
                                        </span>
                                    </div>
                                    <p className="mt-3 text-xs leading-6" style={{ color: '#2E4E40' }}>
                                        {formatPortfolioBookmarkCounter(portfolioIds.length)}. با نشان‌کردن خروجی مورد انتظار هر در، فهرست مرور خودت را در وب و موبایل هماهنگ نگه می‌داری.
                                    </p>
                                    <div className="mt-4 flex flex-wrap gap-2.5">
                                        <Link
                                            href="/curriculum-roadmap"
                                            className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-black transition hover:opacity-92"
                                            style={{ backgroundColor: '#0B2F22', color: '#FAF8F2' }}
                                        >
                                            <span>مرور راهروی ۱۲ در</span>
                                            <ArrowLeft className="size-3.5 text-[#F5CE85]" aria-hidden />
                                        </Link>
                                        <Link
                                            href="/discover"
                                            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-black transition hover:border-[#C9652B]"
                                            style={{
                                                borderColor: 'rgba(11, 47, 34, 0.22)',
                                                color: '#0B2F22',
                                            }}
                                        >
                                            <Compass className="size-3.5 text-[#C9652B]" aria-hidden />
                                            <span>نقطهٔ شروع تو کجاست؟</span>
                                        </Link>
                                    </div>
                                </div>

                                {/* Persistent Assessment CTA Card in Lobby */}
                                <div
                                    className="rounded-3xl border p-5 shadow-[0_16px_36px_-22px_rgba(6,28,20,0.45)] sm:p-6"
                                    style={{
                                        backgroundColor: '#0B2F22',
                                        borderColor: '#C89A54',
                                        color: '#FAF8F2',
                                    }}
                                >
                                    <h3 className="text-base font-black tracking-tight" style={{ color: '#FAF8F2' }}>
                                        آمادهٔ گفت‌وگوی اختصاصی هستید؟
                                    </h3>
                                    <p className="mt-2 text-xs leading-6" style={{ color: '#DCE6DF' }}>
                                        برای شناخت دقیق‌تر شرایط نوجوان و چیدن نقشهٔ شروع در دورهٔ «{MAIN_COURSE_TITLE}»، درخواست جلسه ثبت کنید.
                                    </p>
                                    <Link
                                        href={ASSESSMENT_SESSION_CTA.href}
                                        data-testid="lobby-assessment-cta"
                                        className="mt-4 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-black shadow-xs transition hover:opacity-92"
                                        style={{
                                            backgroundColor: '#C9652B',
                                            color: '#FAF8F2',
                                        }}
                                    >
                                        <CalendarCheck2 className="size-4 shrink-0" aria-hidden />
                                        <span>{ASSESSMENT_SESSION_CTA.label}</span>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            )}
        </PublicLayout>
    );
}
