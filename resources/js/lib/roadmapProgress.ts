import { useCallback, useEffect, useMemo, useState } from 'react';
import { CANONICAL_DEMO_DOOR_STATE, CURRICULUM_STAGES } from './curriculum';
import { FUTURE_PORTFOLIO_STORAGE_KEY } from './mansionRooms';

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
export const ROADMAP_PROGRESS_EVENT = 'roshd:roadmap-progress-updated';
export const PORTFOLIO_LEGACY_EVENT = 'roshd:portfolio-updated';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

function toFaDigits(value: number | string): string {
    return String(value).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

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
 * Single canonical default progress state shared across Web Home, Web Roadmap,
 * Web Discover, Web Mobile Preview, Server API, and Expo Mobile screens:
 * - Doors 1–3: completed
 * - Door 4 («ارتباط با دیگران»): current
 * - Doors 5–12: locked
 * - Initial Future Portfolio bookmarks: [1, 2, 3] (3/12, matching completed doors)
 */
export const DEFAULT_ROADMAP_PROGRESS_STATE: UnifiedRoadmapProgressState = {
    completedStageNumbers: [...CANONICAL_DEMO_DOOR_STATE.completedStageNumbers],
    currentStageNumber: CANONICAL_DEMO_DOOR_STATE.currentStageNumber,
    bookmarkedStageNumbers: [...CANONICAL_DEMO_DOOR_STATE.completedStageNumbers],
    totalStages: 12,
};

export function createDefaultRoadmapProgressState(): UnifiedRoadmapProgressState {
    return {
        completedStageNumbers: [...DEFAULT_ROADMAP_PROGRESS_STATE.completedStageNumbers],
        currentStageNumber: DEFAULT_ROADMAP_PROGRESS_STATE.currentStageNumber,
        bookmarkedStageNumbers: [...DEFAULT_ROADMAP_PROGRESS_STATE.bookmarkedStageNumbers],
        totalStages: 12,
    };
}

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

    const doors: UnifiedDoorProgress[] = CURRICULUM_STAGES.map((stage) => ({
        stageNumber: stage.stageNumber,
        phaseNumber: stage.phaseNumber,
        phaseTitle: stage.phaseTitle,
        doorLabel: `در ${toFaDigits(stage.stageNumber)}`,
        title: stage.title,
        deliverable: stage.deliverable,
        assignmentTitle: stage.assignment.title,
        status: getDoorProgressStatus(stage.stageNumber, state),
        bookmarked: bookmarkedStageNumbers.includes(stage.stageNumber),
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

// =========================================================================
// Reactive Browser Store (shared live across Web Home, Roadmap, Discover & Mobile Preview)
// =========================================================================

let memoryBookmarkedStages: number[] | null = null;
const storeListeners = new Set<() => void>();

function notifyListeners(): void {
    for (const listener of storeListeners) {
        listener();
    }
}

export function readStoredBookmarkedStages(fallback?: number[]): number[] {
    if (memoryBookmarkedStages !== null) {
        return [...memoryBookmarkedStages];
    }
    if (typeof window !== 'undefined') {
        try {
            const raw = window.localStorage.getItem(ROADMAP_PROGRESS_STORAGE_KEY);
            if (raw !== null) {
                const parsed = JSON.parse(raw);
                const list = Array.isArray(parsed)
                    ? sanitizeDoorStageNumbers(parsed)
                    : sanitizeDoorStageNumbers(parsed?.bookmarkedStageNumbers);
                memoryBookmarkedStages = list;
                return [...list];
            }
        } catch {
            // Fall through to fallback/defaults
        }
    }
    if (Array.isArray(fallback)) {
        return sanitizeDoorStageNumbers(fallback);
    }
    return [...DEFAULT_ROADMAP_PROGRESS_STATE.bookmarkedStageNumbers];
}

export function writeStoredBookmarkedStages(
    stageIds: number[],
    options: { syncServer?: boolean; broadcast?: boolean } = {}
): number[] {
    const clean = sanitizeDoorStageNumbers(stageIds);
    const { syncServer = false, broadcast = true } = options;
    memoryBookmarkedStages = clean;

    if (typeof window !== 'undefined') {
        try {
            window.localStorage.setItem(
                ROADMAP_PROGRESS_STORAGE_KEY,
                JSON.stringify({
                    completedStageNumbers: DEFAULT_ROADMAP_PROGRESS_STATE.completedStageNumbers,
                    currentStageNumber: DEFAULT_ROADMAP_PROGRESS_STATE.currentStageNumber,
                    bookmarkedStageNumbers: clean,
                })
            );
            window.localStorage.setItem(FUTURE_PORTFOLIO_STORAGE_KEY, JSON.stringify(clean));
        } catch {
            // Ignore restricted storage cleanly
        }
        if (broadcast) {
            try {
                window.dispatchEvent(new CustomEvent(ROADMAP_PROGRESS_EVENT, { detail: clean }));
                window.dispatchEvent(new CustomEvent(PORTFOLIO_LEGACY_EVENT, { detail: clean }));
            } catch {
                // Ignore custom event errors
            }
        }
        if (syncServer) {
            fetch('/api/v1/mansion/portfolio', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify({ stageIds: clean }),
            }).catch(() => {});
        }
    }

    notifyListeners();
    return clean;
}

export function resetRoadmapProgressMemoryCache(): void {
    memoryBookmarkedStages = null;
}

/**
 * React hook giving every Web & Mobile Preview screen the exact same reactive
 * roadmap progress state (doors 1–3 completed, door 4 current, doors 5–12 locked)
 * and live bidirectionally-synced Future Portfolio bookmarks.
 */
export function useSharedRoadmapProgress(serverBookmarkedStageIds?: number[]): {
    progress: DerivedRoadmapProgress;
    bookmarkedIds: number[];
    toggleBookmark: (stageNumber: number) => number[];
    setBookmarkedIds: (stageIds: number[]) => number[];
} {
    const serverKey = Array.isArray(serverBookmarkedStageIds)
        ? sanitizeDoorStageNumbers(serverBookmarkedStageIds).join(',')
        : null;

    const [bookmarkedIds, setLocalBookmarkedIds] = useState<number[]>(() =>
        readStoredBookmarkedStages(serverBookmarkedStageIds)
    );

    // Hydrate from server props ONLY if the user hasn't written local progress yet,
    // or synchronize with server state after commit (never inside render).
    useEffect(() => {
        if (serverKey === null) return;
        const hasLocal =
            typeof window !== 'undefined' &&
            window.localStorage.getItem(ROADMAP_PROGRESS_STORAGE_KEY) !== null;
        if (!hasLocal && memoryBookmarkedStages === null) {
            const parsedServer = serverKey
                ? serverKey.split(',').map((s) => Number(s))
                : [];
            const clean = sanitizeDoorStageNumbers(parsedServer);
            memoryBookmarkedStages = clean;
            setLocalBookmarkedIds(clean);
            if (typeof window !== 'undefined') {
                try {
                    window.localStorage.setItem(
                        ROADMAP_PROGRESS_STORAGE_KEY,
                        JSON.stringify({
                            completedStageNumbers: DEFAULT_ROADMAP_PROGRESS_STATE.completedStageNumbers,
                            currentStageNumber: DEFAULT_ROADMAP_PROGRESS_STATE.currentStageNumber,
                            bookmarkedStageNumbers: clean,
                        })
                    );
                    window.localStorage.setItem(FUTURE_PORTFOLIO_STORAGE_KEY, JSON.stringify(clean));
                } catch {
                    // Ignore storage restrictions
                }
            }
        }
    }, [serverKey]);

    // Subscribe to in-memory store updates, custom window events, and cross-tab storage changes
    useEffect(() => {
        const sync = () => {
            setLocalBookmarkedIds(readStoredBookmarkedStages(serverBookmarkedStageIds));
        };
        storeListeners.add(sync);

        const onStorage = (ev: StorageEvent) => {
            if (
                ev.key === ROADMAP_PROGRESS_STORAGE_KEY ||
                ev.key === FUTURE_PORTFOLIO_STORAGE_KEY
            ) {
                memoryBookmarkedStages = null;
                sync();
            }
        };

        if (typeof window !== 'undefined') {
            window.addEventListener(ROADMAP_PROGRESS_EVENT, sync);
            window.addEventListener('storage', onStorage);
        }

        return () => {
            storeListeners.delete(sync);
            if (typeof window !== 'undefined') {
                window.removeEventListener(ROADMAP_PROGRESS_EVENT, sync);
                window.removeEventListener('storage', onStorage);
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [serverKey]);

    const setBookmarkedIds = useCallback((nextIds: number[]) => {
        const saved = writeStoredBookmarkedStages(nextIds, { syncServer: true, broadcast: true });
        setLocalBookmarkedIds(saved);
        return saved;
    }, []);

    const toggleBookmark = useCallback((stageNumber: number) => {
        const current = readStoredBookmarkedStages();
        const next = toggleBookmarkedDoor(current, stageNumber);
        const saved = writeStoredBookmarkedStages(next, { syncServer: true, broadcast: true });
        setLocalBookmarkedIds(saved);
        return saved;
    }, []);

    const progress = useMemo(
        () =>
            deriveRoadmapProgress({
                completedStageNumbers: DEFAULT_ROADMAP_PROGRESS_STATE.completedStageNumbers,
                currentStageNumber: DEFAULT_ROADMAP_PROGRESS_STATE.currentStageNumber,
                bookmarkedStageNumbers: bookmarkedIds,
            }),
        [bookmarkedIds]
    );

    return {
        progress,
        bookmarkedIds,
        toggleBookmark,
        setBookmarkedIds,
    };
}
