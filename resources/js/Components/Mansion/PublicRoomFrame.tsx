import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarCheck2,
    Compass,
    Hammer,
    Home,
    Info,
    Landmark,
    Map,
    MapPin,
    type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import {
    ASSESSMENT_SESSION_CTA,
    getNextPublicRoom,
    getPublicRoomById,
    type PublicMansionRoomId,
} from '@/lib/mansionRooms';

const ROOM_ICONS: Record<PublicMansionRoomId, LucideIcon> = {
    lobby: Home,
    map_hall: Map,
    workshop: Hammer,
    veranda: Landmark,
    future_room: Compass,
    about_center: Info,
    assessment_session: CalendarCheck2,
};

export function getPublicRoomIcon(id: PublicMansionRoomId | string): LucideIcon {
    return ROOM_ICONS[id as PublicMansionRoomId] ?? Home;
}

interface PublicRoomThresholdProps {
    roomId: PublicMansionRoomId | string;
    titleOverride?: string;
    subtitleOverride?: string;
    extraAction?: ReactNode;
}

export function PublicRoomThreshold({
    roomId,
    titleOverride,
    subtitleOverride,
    extraAction,
}: PublicRoomThresholdProps) {
    const room = getPublicRoomById(roomId as PublicMansionRoomId);
    if (!room) return null;

    const Icon = getPublicRoomIcon(room.id);

    return (
        <section
            data-testid={`room-threshold-${room.id}`}
            aria-label={`آستانه اتاق ${room.title}`}
            className="border-b pt-24 pb-6 lg:pt-32 lg:pb-7"
            style={{
                backgroundColor: '#0B2F22',
                borderColor: 'rgba(200, 154, 84, 0.5)',
                color: '#FAF8F2',
            }}
        >
            <div className="container-site">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div className="min-w-0 max-w-3xl space-y-2">
                        {/* Unboxed Metadata Line (Zero-Pill Discipline) */}
                        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                            <span className="inline-flex items-center gap-1 font-black" style={{ color: '#F5CE85' }}>
                                <MapPin className="size-3.5 text-[#C9652B]" aria-hidden />
                                <span>{room.wingLabel}</span>
                            </span>
                            <span style={{ color: 'rgba(250, 248, 242, 0.45)' }} aria-hidden>
                                ·
                            </span>
                            <span style={{ color: '#DCE6DF' }}>ویژه: {room.audience}</span>
                        </div>

                        <div className="flex items-center gap-3">
                            <span
                                className="flex size-10 shrink-0 items-center justify-center rounded-xl border"
                                style={{
                                    backgroundColor: 'rgba(250, 248, 242, 0.08)',
                                    borderColor: '#C89A54',
                                    color: '#F5CE85',
                                }}
                                aria-hidden
                            >
                                <Icon className="size-5" />
                            </span>
                            <h1
                                className="text-xl font-black tracking-tight sm:text-2xl lg:text-3xl"
                                style={{ color: '#FAF8F2' }}
                            >
                                {titleOverride || room.title}
                            </h1>
                        </div>

                        <p className="text-xs leading-7 sm:text-sm" style={{ color: '#DCE6DF' }}>
                            {subtitleOverride || room.purpose}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        {extraAction}
                        <Link
                            href="/?view=lobby"
                            data-testid="room-back-to-lobby-btn"
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-black transition hover:bg-white/10"
                            style={{
                                backgroundColor: 'rgba(6, 28, 20, 0.65)',
                                borderColor: 'rgba(200, 154, 84, 0.55)',
                                color: '#FAF8F2',
                            }}
                        >
                            <Home className="size-3.5 text-[#F5CE85]" aria-hidden />
                            <span>نقشهٔ عمارت</span>
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}

interface PublicNextRoomBarProps {
    currentPath: string;
    variant?: 'dark' | 'light';
    roomNote?: string;
}

export function PublicNextRoomBar({
    currentPath,
    variant = 'dark',
    roomNote,
}: PublicNextRoomBarProps) {
    const nextRoom = getNextPublicRoom(currentPath);
    const NextIcon = getPublicRoomIcon(nextRoom.id);
    const isLight = variant === 'light';

    return (
        <section
            data-testid="public-next-room-bar"
            aria-label="ادامهٔ گشت در عمارت رشد"
            className="border-t py-10 md:py-12"
            style={{
                backgroundColor: '#FAF8F2',
                borderColor: 'rgba(11, 47, 34, 0.14)',
            }}
        >
            <div className="container-site">
                <div
                    className="flex flex-col justify-between gap-6 rounded-3xl border p-6 md:flex-row md:items-center md:p-8"
                    style={
                        isLight
                            ? {
                                  backgroundColor: '#FFFFFF',
                                  borderColor: '#C89A54',
                                  color: '#0B2F22',
                              }
                            : {
                                  backgroundColor: '#0B2F22',
                                  borderColor: '#C89A54',
                                  color: '#FAF8F2',
                              }
                    }
                >
                    <div className="flex items-start gap-4 min-w-0">
                        <span
                            className="flex size-12 shrink-0 items-center justify-center rounded-2xl border"
                            style={
                                isLight
                                    ? {
                                          backgroundColor: '#F5F0E3',
                                          borderColor: '#C89A54',
                                          color: '#C9652B',
                                      }
                                    : {
                                          backgroundColor: 'rgba(201, 101, 43, 0.18)',
                                          borderColor: '#C9652B',
                                          color: '#FAF8F2',
                                      }
                            }
                            aria-hidden
                        >
                            <NextIcon className="size-5" />
                        </span>
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                                <span style={{ color: isLight ? '#C9652B' : '#F5CE85' }}>
                                    اتاق بعدی در عمارت
                                </span>
                                <span
                                    style={{
                                        color: isLight
                                            ? 'rgba(11, 47, 34, 0.35)'
                                            : 'rgba(250, 248, 242, 0.45)',
                                    }}
                                    aria-hidden
                                >
                                    ·
                                </span>
                                <span style={{ color: isLight ? '#2E4E40' : '#DCE6DF' }}>
                                    ویژه: {nextRoom.audience}
                                </span>
                            </div>
                            <h2
                                className="mt-1 text-lg font-black sm:text-xl"
                                style={{ color: isLight ? '#0B2F22' : '#FAF8F2' }}
                            >
                                {nextRoom.title}
                            </h2>
                            <p
                                className="mt-1 max-w-2xl text-xs leading-6 sm:text-sm"
                                style={{ color: isLight ? '#274639' : '#DCE6DF' }}
                            >
                                {roomNote || nextRoom.purpose}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                        <Link
                            href={nextRoom.href}
                            data-testid="next-room-primary-link"
                            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl px-4 py-3 text-xs font-black transition hover:opacity-92 sm:text-sm"
                            style={
                                isLight
                                    ? {
                                          backgroundColor: '#0B2F22',
                                          color: '#FAF8F2',
                                      }
                                    : {
                                          backgroundColor: '#FAF8F2',
                                          color: '#0B2F22',
                                      }
                            }
                        >
                            <span>ورود به {nextRoom.title}</span>
                            <ArrowLeft
                                className="size-4 shrink-0"
                                style={{ color: isLight ? '#F5CE85' : '#C9652B' }}
                                aria-hidden
                            />
                        </Link>
                        <Link
                            href={ASSESSMENT_SESSION_CTA.href}
                            data-testid="next-room-assessment-cta"
                            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl px-5 py-3 text-xs font-black transition hover:opacity-92 sm:text-sm"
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
        </section>
    );
}
