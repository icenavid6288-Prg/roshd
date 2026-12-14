import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../api/client';
import {
    DEFAULT_ROADMAP_PROGRESS_STATE,
    ROADMAP_PROGRESS_STORAGE_KEY,
    deriveRoadmapProgress,
    sanitizeDoorStageNumbers,
    toggleBookmarkedDoor,
    type DerivedRoadmapProgress,
} from '../lib/roadmapProgress';

interface PortfolioApiResponse {
    stageIds?: number[];
    bookmarkedStageNumbers?: number[];
    completedStageNumbers?: number[];
    currentStageNumber?: number;
}

interface RoadmapProgressContextValue {
    progress: DerivedRoadmapProgress;
    bookmarkedIds: number[];
    toggleBookmark: (stageNumber: number) => void;
    refresh: () => Promise<void>;
}

const RoadmapProgressContext = createContext<RoadmapProgressContextValue | null>(null);

export function RoadmapProgressProvider({ children }: { children: React.ReactNode }) {
    const [completedStageNumbers, setCompletedStageNumbers] = useState<number[]>(
        () => [...DEFAULT_ROADMAP_PROGRESS_STATE.completedStageNumbers]
    );
    const [currentStageNumber, setCurrentStageNumber] = useState<number>(
        DEFAULT_ROADMAP_PROGRESS_STATE.currentStageNumber
    );
    const [bookmarkedIds, setBookmarkedIds] = useState<number[]>(
        () => [...DEFAULT_ROADMAP_PROGRESS_STATE.bookmarkedStageNumbers]
    );

    const persistLocal = useCallback(async (nextBookmarked: number[]) => {
        try {
            await AsyncStorage.setItem(
                ROADMAP_PROGRESS_STORAGE_KEY,
                JSON.stringify({
                    completedStageNumbers,
                    currentStageNumber,
                    bookmarkedStageNumbers: nextBookmarked,
                })
            );
        } catch {
            // Ignore local storage errors
        }
    }, [completedStageNumbers, currentStageNumber]);

    const refresh = useCallback(async () => {
        try {
            const payload = await api<PortfolioApiResponse>('/api/v1/mansion/portfolio');
            const remoteBookmarks = sanitizeDoorStageNumbers(
                payload?.bookmarkedStageNumbers ?? payload?.stageIds
            );
            if (Array.isArray(payload?.completedStageNumbers) && payload.completedStageNumbers.length > 0) {
                setCompletedStageNumbers(sanitizeDoorStageNumbers(payload.completedStageNumbers));
            }
            if (Number.isInteger(payload?.currentStageNumber)) {
                setCurrentStageNumber(Number(payload.currentStageNumber));
            }
            if (Array.isArray(payload?.bookmarkedStageNumbers) || Array.isArray(payload?.stageIds)) {
                setBookmarkedIds(remoteBookmarks);
                await persistLocal(remoteBookmarks);
            }
        } catch {
            // Keep cached/default state cleanly when offline
        }
    }, [persistLocal]);

    useEffect(() => {
        let active = true;
        (async () => {
            try {
                const raw = await AsyncStorage.getItem(ROADMAP_PROGRESS_STORAGE_KEY);
                if (active && raw) {
                    const parsed = JSON.parse(raw);
                    const stored = sanitizeDoorStageNumbers(parsed?.bookmarkedStageNumbers ?? parsed);
                    setBookmarkedIds(stored);
                }
            } catch {
                // Ignore local cache parse failures
            }
            if (active) {
                await refresh();
            }
        })();
        return () => {
            active = false;
        };
    }, [refresh]);

    const toggleBookmark = useCallback(
        (stageNumber: number) => {
            setBookmarkedIds((prev) => {
                const next = toggleBookmarkedDoor(prev, stageNumber);
                void persistLocal(next);
                void api<PortfolioApiResponse>('/api/v1/mansion/portfolio', {
                    method: 'POST',
                    body: { stageIds: next },
                }).catch(() => {});
                return next;
            });
        },
        [persistLocal]
    );

    const progress = useMemo(
        () =>
            deriveRoadmapProgress({
                completedStageNumbers,
                currentStageNumber,
                bookmarkedStageNumbers: bookmarkedIds,
            }),
        [completedStageNumbers, currentStageNumber, bookmarkedIds]
    );

    const value = useMemo(
        () => ({
            progress,
            bookmarkedIds,
            toggleBookmark,
            refresh,
        }),
        [progress, bookmarkedIds, toggleBookmark, refresh]
    );

    return (
        <RoadmapProgressContext.Provider value={value}>
            {children}
        </RoadmapProgressContext.Provider>
    );
}

export function useRoadmapProgress(): RoadmapProgressContextValue {
    const ctx = useContext(RoadmapProgressContext);
    if (!ctx) {
        return {
            progress: deriveRoadmapProgress(),
            bookmarkedIds: [...DEFAULT_ROADMAP_PROGRESS_STATE.bookmarkedStageNumbers],
            toggleBookmark: () => {},
            refresh: async () => {},
        };
    }
    return ctx;
}
