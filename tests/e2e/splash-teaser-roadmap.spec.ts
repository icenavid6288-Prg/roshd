import { expect, test } from '@playwright/test';

test.describe('Splash → Teaser → Curriculum Roadmap smoke flow', () => {
    test('walks through opening splash/teaser into lobby, enforces session-first rule, and verifies zigzag roadmap state (3/12 · 25%, Door 4 current)', async ({
        page,
    }) => {
        const pageErrors: string[] = [];
        const consoleErrors: string[] = [];

        page.on('pageerror', (err) => {
            pageErrors.push(err.message);
        });
        page.on('console', (msg) => {
            if (msg.type() === 'error') {
                consoleErrors.push(msg.text());
            }
        });

        await page.setViewportSize({ width: 1440, height: 900 });

        // 1. Opening splash / threshold (Scene 1) on fresh session entry
        await page.goto('/', { waitUntil: 'domcontentloaded' });

        const threshold = page.getByTestId('mansion-threshold-screen');
        await expect(threshold).toBeVisible();
        await expect(threshold).toHaveAttribute('data-teaser-scene', '1');
        await expect(page.getByTestId('teaser-scene-headline')).toBeVisible();
        await expect(page.getByTestId('skip-narrative-btn')).toBeVisible();

        // 2. Teaser interactive controls: pause autoplay, advance to Scene 2, jump to Scene 6 finale
        const playPauseBtn = page.getByTestId('teaser-play-pause-btn');
        if (await playPauseBtn.isVisible()) {
            await playPauseBtn.click();
            await expect(threshold).toHaveAttribute('data-autoplay', 'paused');
        }

        await page.getByTestId('teaser-next-btn').click();
        await expect(threshold).toHaveAttribute('data-teaser-scene', '2');

        await page.getByTestId('teaser-progress-scene-6').click();
        await expect(threshold).toHaveAttribute('data-teaser-scene', '6');
        await expect(page.getByTestId('teaser-finale-actions')).toBeVisible();

        // 3. Enter Mansion Lobby from teaser finale
        await page.getByTestId('threshold-role-teen').click();
        await expect(page.getByTestId('mansion-lobby-screen')).toBeVisible();
        await expect(threshold).toHaveCount(0);

        // 4. Navigate to the 12-door curriculum roadmap
        const roadmapLink = page.locator('a[href="/curriculum-roadmap"]').first();
        await expect(roadmapLink).toBeVisible();
        await roadmapLink.click();
        await page.waitForURL(/\/curriculum-roadmap/);

        // 5. Verify zigzag S-curve path geometry and 12 alternating pointed-arch doors
        const zigzagCanvas = page.getByTestId('roadmap-zigzag-canvas');
        await expect(zigzagCanvas).toBeVisible();
        await expect(page.getByTestId('roadmap-serpentine-svg')).toBeVisible();

        const dashedPathD = await page
            .getByTestId('roadmap-scurve-dashed-path')
            .getAttribute('d');
        expect(dashedPathD).toBeTruthy();
        expect(dashedPathD!.match(/\bM /g)?.length).toBe(1);
        expect(dashedPathD!.match(/\bC /g)?.length).toBe(11);

        const activePathD = await page
            .getByTestId('roadmap-scurve-active-path')
            .getAttribute('d');
        expect(activePathD).toBeTruthy();
        expect(activePathD!.match(/\bC /g)?.length).toBe(3);

        const doorGeometry = await page.evaluate(() => {
            const buttons = Array.from(
                document.querySelectorAll<HTMLButtonElement>('[data-testid^="roadmap-walk-jump-"]'),
            );
            return buttons.map((btn) => {
                const rect = btn.getBoundingClientRect();
                return {
                    doorNumber: Number(
                        btn.getAttribute('data-testid')?.replace('roadmap-walk-jump-', ''),
                    ),
                    side: btn.getAttribute('data-door-side'),
                    status: btn.getAttribute('data-door-status'),
                    bookmarked: btn.getAttribute('data-door-bookmarked'),
                    centerX: rect.left + rect.width / 2,
                    centerY: rect.top + rect.height / 2,
                };
            });
        });

        expect(doorGeometry).toHaveLength(12);
        expect(doorGeometry.map((d) => d.doorNumber)).toEqual([
            1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
        ]);
        expect(doorGeometry.map((d) => d.side)).toEqual([
            'right',
            'left',
            'right',
            'left',
            'right',
            'left',
            'right',
            'left',
            'right',
            'left',
            'right',
            'left',
        ]);
        expect(doorGeometry.map((d) => d.status)).toEqual([
            'completed',
            'completed',
            'completed',
            'current',
            'locked',
            'locked',
            'locked',
            'locked',
            'locked',
            'locked',
            'locked',
            'locked',
        ]);
        expect(doorGeometry.filter((d) => d.bookmarked === 'true').map((d) => d.doorNumber)).toEqual([
            1, 2, 3,
        ]);

        for (let i = 1; i < doorGeometry.length; i++) {
            expect(doorGeometry[i].centerY).toBeGreaterThan(doorGeometry[i - 1].centerY);
            if (doorGeometry[i].side === 'right') {
                expect(doorGeometry[i].centerX).toBeGreaterThan(doorGeometry[i - 1].centerX);
            } else {
                expect(doorGeometry[i].centerX).toBeLessThan(doorGeometry[i - 1].centerX);
            }
        }

        // 6. Verify canonical 3/12 · 25% progress and Door 4 («ارتباط با دیگران») detail card
        await expect(page.getByTestId('corridor-path-navigator')).toContainText('۳/۱۲ · ۲۵٪');
        const detailCard = page.getByTestId('roadmap-walk-card');
        await expect(detailCard).toContainText('در ۴ از ۱۲ · در فعلی');
        await expect(detailCard).toContainText('ارتباط با دیگران');
        await expect(detailCard).toContainText('۳/۱۲ · ۲۵٪');

        // 7. Interactive door switch sanity check (Door 9 -> back to Door 4)
        await page.getByTestId('roadmap-walk-jump-9').click();
        await expect(detailCard).toContainText('کشف مسئله واقعی');
        await page.getByTestId('roadmap-walk-jump-4').click();
        await expect(detailCard).toContainText('ارتباط با دیگران');

        // 8. Session-first guarantee: returning to '/' in the same session stays in Lobby (no splash replay)
        await page.goto('/', { waitUntil: 'domcontentloaded' });
        await expect(page.getByTestId('mansion-lobby-screen')).toBeVisible();
        await expect(page.getByTestId('mansion-threshold-screen')).toHaveCount(0);

        expect(pageErrors).toEqual([]);
        expect(consoleErrors).toEqual([]);
    });

    test('supports quick teaser skip and renders zigzag roadmap cleanly on mobile (390×844)', async ({
        page,
    }) => {
        const pageErrors: string[] = [];
        page.on('pageerror', (err) => pageErrors.push(err.message));

        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto('/', { waitUntil: 'domcontentloaded' });

        await expect(page.getByTestId('mansion-threshold-screen')).toBeVisible();
        await page.getByTestId('skip-narrative-btn').click();
        await expect(page.getByTestId('mansion-lobby-screen')).toBeVisible();

        await page.goto('/curriculum-roadmap', { waitUntil: 'domcontentloaded' });
        await expect(page.getByTestId('roadmap-zigzag-canvas')).toBeVisible();
        await expect(page.getByTestId('roadmap-walk-card')).toContainText('ارتباط با دیگران');
        await expect(page.getByTestId('corridor-path-navigator')).toContainText('۳/۱۲ · ۲۵٪');

        const hasHorizontalOverflow = await page.evaluate(
            () => document.documentElement.scrollWidth > window.innerWidth,
        );
        expect(hasHorizontalOverflow).toBe(false);
        expect(pageErrors).toEqual([]);
    });
});
