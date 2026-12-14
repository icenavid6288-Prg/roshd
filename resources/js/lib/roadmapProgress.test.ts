import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
    DEFAULT_ROADMAP_PROGRESS_STATE as WEB_DEFAULT_STATE,
    deriveRoadmapProgress as deriveWebProgress,
    readStoredBookmarkedStages,
    resetRoadmapProgressMemoryCache,
    toggleBookmarkedDoor as toggleWebBookmark,
    writeStoredBookmarkedStages,
} from './roadmapProgress';
import {
    DEFAULT_ROADMAP_PROGRESS_STATE as MOBILE_DEFAULT_STATE,
    deriveRoadmapProgress as deriveMobileProgress,
    toggleBookmarkedDoor as toggleMobileBookmark,
} from '../../../mobile/src/lib/roadmapProgress';
import {
    createSeedMvpDb,
    loadMvpDb,
    resetMvpDbCache,
    savePortfolioStagesInDb,
} from '../../../server/mvpDb';

describe('Unified Roadmap Progress State (Single Source of Truth)', () => {
    it('defaults to Doors 1-3 completed, Door 4 (ارتباط با دیگران) current, Doors 5-12 locked, 3/12 (25%)', () => {
        const progress = deriveWebProgress();

        assert.deepEqual(progress.state.completedStageNumbers, [1, 2, 3]);
        assert.equal(progress.state.currentStageNumber, 4);
        assert.deepEqual(progress.state.bookmarkedStageNumbers, [1, 2, 3]);
        assert.equal(progress.completedCount, 3);
        assert.equal(progress.totalStages, 12);
        assert.equal(progress.progressPercent, 25);
        assert.equal(progress.progressFractionLabel, '۳/۱۲');
        assert.equal(progress.progressSummaryLabel, '۳/۱۲ · ۲۵٪');
        assert.equal(progress.bookmarkedCount, 3);
        assert.equal(progress.bookmarkedFractionLabel, '۳/۱۲');

        assert.equal(progress.currentDoor.stageNumber, 4);
        assert.equal(progress.currentDoor.title, 'ارتباط با دیگران');
        assert.equal(progress.currentDoor.status, 'current');

        for (const door of progress.doors) {
            if (door.stageNumber <= 3) {
                assert.equal(door.status, 'completed', `Door ${door.stageNumber} should be completed`);
                assert.equal(door.bookmarked, true, `Door ${door.stageNumber} should be bookmarked by default`);
            } else if (door.stageNumber === 4) {
                assert.equal(door.status, 'current', 'Door 4 should be current');
                assert.equal(door.bookmarked, false);
            } else {
                assert.equal(door.status, 'locked', `Door ${door.stageNumber} should be locked`);
                assert.equal(door.bookmarked, false);
            }
        }
    });

    it('updates shared bookmarks bidirectionally without altering canonical door completion', () => {
        resetRoadmapProgressMemoryCache();
        assert.deepEqual(readStoredBookmarkedStages(), [1, 2, 3]);

        // Simulate bookmarking Door 4 on Web
        const afterWebBookmark = toggleWebBookmark(readStoredBookmarkedStages(), 4);
        writeStoredBookmarkedStages(afterWebBookmark, { syncServer: false, broadcast: false });
        assert.deepEqual(readStoredBookmarkedStages(), [1, 2, 3, 4]);

        const webView = deriveWebProgress({ bookmarkedStageNumbers: readStoredBookmarkedStages() });
        const mobileView = deriveMobileProgress({ bookmarkedStageNumbers: readStoredBookmarkedStages() });
        assert.equal(webView.bookmarkedCount, 4);
        assert.equal(mobileView.bookmarkedCount, 4);
        assert.equal(webView.bookmarkedFractionLabel, '۴/۱۲');
        assert.equal(mobileView.bookmarkedFractionLabel, '۴/۱۲');
        assert.equal(webView.doors[3].bookmarked, true);
        assert.equal(mobileView.doors[3].bookmarked, true);

        // Simulate unbookmarking Door 2 on Mobile
        const afterMobileUnbookmark = toggleMobileBookmark(readStoredBookmarkedStages(), 2);
        writeStoredBookmarkedStages(afterMobileUnbookmark, { syncServer: false, broadcast: false });
        assert.deepEqual(readStoredBookmarkedStages(), [1, 3, 4]);
        assert.equal(deriveWebProgress({ bookmarkedStageNumbers: readStoredBookmarkedStages() }).bookmarkedFractionLabel, '۳/۱۲');

        // Clean up in-memory cache
        resetRoadmapProgressMemoryCache();
    });

    it('keeps 1:1 parity between Web roadmapProgress and Expo mobile roadmapProgress', () => {
        assert.deepEqual(MOBILE_DEFAULT_STATE, WEB_DEFAULT_STATE);

        const web = deriveWebProgress();
        const mobile = deriveMobileProgress();

        assert.equal(mobile.completedCount, web.completedCount);
        assert.equal(mobile.progressPercent, web.progressPercent);
        assert.equal(mobile.progressFractionLabel, web.progressFractionLabel);
        assert.equal(mobile.progressSummaryLabel, web.progressSummaryLabel);
        assert.equal(mobile.bookmarkedCount, web.bookmarkedCount);
        assert.equal(mobile.bookmarkedFractionLabel, web.bookmarkedFractionLabel);
        assert.equal(mobile.doors.length, web.doors.length);

        for (let i = 0; i < web.doors.length; i++) {
            const w = web.doors[i];
            const m = mobile.doors[i];
            assert.equal(m.stageNumber, w.stageNumber);
            assert.equal(m.phaseNumber, w.phaseNumber);
            assert.equal(m.phaseTitle, w.phaseTitle);
            assert.equal(m.doorLabel, w.doorLabel);
            assert.equal(m.title, w.title);
            assert.equal(m.deliverable, w.deliverable);
            assert.equal(m.assignmentTitle, w.assignmentTitle);
            assert.equal(m.status, w.status);
            assert.equal(m.bookmarked, w.bookmarked);
        }
    });

    it('seeds server mvpDb with [1, 2, 3] and non-destructively migrates legacy untouched [1, 5]', () => {
        const fresh = createSeedMvpDb();
        assert.deepEqual(fresh.portfolioStageIds, [1, 2, 3]);

        const prevDbPath = process.env.MVP_DB_PATH;
        const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'roshd-progress-'));
        const dbPath = path.join(tmpDir, 'mvp-db.json');
        try {
            process.env.MVP_DB_PATH = dbPath;
            resetMvpDbCache();

            const legacySeed = {
                ...fresh,
                portfolioStageIds: [1, 5],
                portfolioUpdatedAt: null,
            };
            fs.writeFileSync(dbPath, JSON.stringify(legacySeed, null, 2), 'utf8');

            const loaded = loadMvpDb();
            assert.deepEqual(loaded.portfolioStageIds, [1, 2, 3]);
            assert.equal(loaded.leads.length, fresh.leads.length);

            // Explicit user bookmark save persists cleanly
            const saved = savePortfolioStagesInDb(loaded, [1, 2, 3, 4]);
            assert.deepEqual(saved.stageIds, [1, 2, 3, 4]);
            assert.ok(saved.updatedAt);

            resetMvpDbCache();
            const reloaded = loadMvpDb();
            assert.deepEqual(reloaded.portfolioStageIds, [1, 2, 3, 4]);
        } finally {
            if (prevDbPath === undefined) {
                delete process.env.MVP_DB_PATH;
            } else {
                process.env.MVP_DB_PATH = prevDbPath;
            }
            resetMvpDbCache();
            fs.rmSync(tmpDir, { recursive: true, force: true });
        }
    });
});
