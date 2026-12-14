import assert from 'node:assert/strict';
import test from 'node:test';
import { CURRICULUM_STAGES } from './curriculum.js';
import {
    ASSESSMENT_SESSION_CTA,
    CORRIDOR_DOORS_META,
    MAIN_COURSE_TITLE,
    MANSION_THRESHOLD_HEADLINE,
    PUBLIC_MANSION_ROOMS,
    clampRoadmapStage,
    formatPortfolioBookmarkCounter,
    formatRoadmapWalkCounter,
    getCorridorDoorMeta,
    getDefaultActiveRoomForRole,
    getNextPublicRoom,
    getOrderedMansionRoomsForRole,
    getPublicRoomById,
    resolveCurrentPublicRoom,
    resolveInitialRoadmapState,
    resolveRoadmapWalkKeyDelta,
    resolveRoadmapWalkSwipeDelta,
    sanitizePortfolioStageIds,
    shouldShowThresholdOnEntry,
    stepRoadmapStage,
    toggleFuturePortfolioStage,
} from './mansionRooms.js';
import {
    COURSE_UNDECIDED_SPECS,
    DOCUMENTED_FAQ_ITEMS,
    GROWTH_SEQUENCE_STEPS,
    PARENT_PROBLEM_STATEMENT,
    PROMISE_BOUNDARY_STATEMENT,
    TBD_LABEL,
    WORKSHOP_TANGIBLE_OUTPUTS,
} from './mansionPhase2Content.js';

test('PUBLIC_MANSION_ROOMS defines the exact 5 Mansion of Growth rooms with valid cyclic navigation', () => {
    assert.equal(PUBLIC_MANSION_ROOMS.length, 5);
    assert.equal(MAIN_COURSE_TITLE, 'طراحی آینده نوجوان');
    assert.equal(MANSION_THRESHOLD_HEADLINE, 'استعداد یافتنی نیست؛ ساختنی است.');
    assert.equal(ASSESSMENT_SESSION_CTA.label, 'جلسهٔ ارزیابی و طراحی مسیر');

    const titles = PUBLIC_MANSION_ROOMS.map((r) => r.title);
    assert.deepEqual(titles, [
        'تالار نقشه',
        'کارگاه ساختن',
        'ایوان خانواده و کوچ',
        'اتاق آینده',
        'دربارهٔ مرکز',
    ]);

    // Every room points to a real next room and forms a clean 5-room loop
    let cursor = PUBLIC_MANSION_ROOMS[0];
    const visited = new Set<string>();
    for (let i = 0; i < PUBLIC_MANSION_ROOMS.length; i++) {
        visited.add(cursor.id);
        const next = getPublicRoomById(cursor.nextRoomId);
        assert.ok(next, `Expected next room for ${cursor.id}`);
        cursor = next;
    }
    assert.equal(visited.size, 5);
    assert.equal(cursor.id, PUBLIC_MANSION_ROOMS[0].id);
});

test('resolveCurrentPublicRoom accurately identifies Lobby and all 5 rooms plus assessment session', () => {
    assert.equal(resolveCurrentPublicRoom('/').id, 'lobby');
    assert.equal(resolveCurrentPublicRoom('/').isLobby, true);
    assert.equal(resolveCurrentPublicRoom('/curriculum-roadmap').title, 'تالار نقشه');
    assert.equal(resolveCurrentPublicRoom('/courses').title, 'کارگاه ساختن');
    assert.equal(resolveCurrentPublicRoom('/courses/designing-teen-future-vip').title, 'کارگاه ساختن');
    assert.equal(resolveCurrentPublicRoom('/coaching').title, 'ایوان خانواده و کوچ');
    assert.equal(resolveCurrentPublicRoom('/discover').title, 'اتاق آینده');
    assert.equal(resolveCurrentPublicRoom('/about').title, 'دربارهٔ مرکز');
    assert.equal(resolveCurrentPublicRoom('/contact').title, 'جلسهٔ ارزیابی و طراحی مسیر');
});

test('getNextPublicRoom advances through all 5 rooms cleanly', () => {
    assert.equal(getNextPublicRoom('/curriculum-roadmap').href, '/courses');
    assert.equal(getNextPublicRoom('/courses').href, '/coaching');
    assert.equal(getNextPublicRoom('/coaching').href, '/discover');
    assert.equal(getNextPublicRoom('/discover').href, '/about');
    assert.equal(getNextPublicRoom('/about').href, '/curriculum-roadmap');
});

test('CORRIDOR_DOORS_META covers all 12 doors with exact approved deliverables, question, activity, and parent/coach roles', () => {
    assert.equal(CORRIDOR_DOORS_META.length, 12);
    assert.equal(CURRICULUM_STAGES.length, 12);

    for (let i = 1; i <= 12; i++) {
        const door = getCorridorDoorMeta(i);
        const stage = CURRICULUM_STAGES.find((s) => s.stageNumber === i);
        assert.ok(stage, `Missing curriculum stage ${i}`);
        assert.equal(door.stageNumber, i);
        assert.equal(door.deliverable, stage.deliverable);
        assert.ok(door.question.trim().length > 10);
        assert.ok(door.activity.trim().length > 10);
        assert.ok(door.parentRole.trim().length > 10);
        assert.ok(door.coachRole.trim().length > 10);
    }
});

test('Future Portfolio Bag helpers sanitize and toggle stages 1..12 deterministically', () => {
    assert.deepEqual(sanitizePortfolioStageIds([3, 1, 3, 99, 0, -2, 12]), [1, 3, 12]);
    const added = toggleFuturePortfolioStage([1, 4], 2);
    assert.deepEqual(added, [1, 2, 4]);
    const removed = toggleFuturePortfolioStage(added, 4);
    assert.deepEqual(removed, [1, 2]);
});

test('12-Door Corridor Walk helpers clamp stages 1..12, format Persian counter, and handle RTL keyboard/swipe', () => {
    assert.equal(clampRoadmapStage(0), 1);
    assert.equal(clampRoadmapStage(15), 12);
    assert.equal(stepRoadmapStage(1, -1), 1);
    assert.equal(stepRoadmapStage(1, 1), 2);
    assert.equal(stepRoadmapStage(12, 1), 12);
    assert.equal(formatRoadmapWalkCounter(4, 12), 'در ۴ از ۱۲');

    // RTL keyboard mapping
    assert.equal(resolveRoadmapWalkKeyDelta('ArrowLeft'), 1);
    assert.equal(resolveRoadmapWalkKeyDelta('ArrowRight'), -1);
    assert.equal(resolveRoadmapWalkKeyDelta('ArrowDown'), 0);

    // Horizontal swipe only (ignores vertical scroll)
    assert.equal(resolveRoadmapWalkSwipeDelta(72, 10), 1);
    assert.equal(resolveRoadmapWalkSwipeDelta(-72, 8), -1);
    assert.equal(resolveRoadmapWalkSwipeDelta(20, 90), 0);
    assert.equal(resolveRoadmapWalkSwipeDelta(30, 5), 0);
});

test('resolveInitialRoadmapState defaults to Walk stage 1 and respects ?view=list & ?stage=N', () => {
    assert.deepEqual(resolveInitialRoadmapState(''), { mode: 'walk', stageNumber: 1 });
    assert.deepEqual(resolveInitialRoadmapState('?view=list'), { mode: 'list', stageNumber: 1 });
    assert.deepEqual(resolveInitialRoadmapState('?stage=7'), { mode: 'walk', stageNumber: 7 });
    assert.deepEqual(resolveInitialRoadmapState('?view=walk&stage=99'), { mode: 'walk', stageNumber: 12 });
});

test('Phase 2 Workshop defines the exact 9 tangible outputs linked to valid doors 1..12', () => {
    assert.equal(WORKSHOP_TANGIBLE_OUTPUTS.length, 9);
    assert.deepEqual(
        WORKSHOP_TANGIBLE_OUTPUTS.map((o) => o.title),
        [
            'پروفایل اولیه',
            'سیستم مدیریت خود',
            'اولین سخنرانی واقعی',
            'پروژهٔ تیمی حل مسئله',
            'نمونه‌کار هوش مصنوعی',
            'نقشهٔ کشف مسیر شغلی',
            'پروژهٔ کشف مسئله',
            'محصول یا خدمت کوچک آزمایشی',
            'Future Portfolio',
        ]
    );
    for (const item of WORKSHOP_TANGIBLE_OUTPUTS) {
        assert.ok(item.doorNumbers.length >= 1);
        for (const d of item.doorNumbers) {
            assert.ok(d >= 1 && d <= 12);
        }
        assert.ok(item.stageHref.startsWith('/curriculum-roadmap?stage='));
    }
});

test('Phase 2 defines exact 8-step growth sequence, 7 documented FAQs, and honest TBD specs', () => {
    assert.deepEqual(
        GROWTH_SEQUENCE_STEPS.map((s) => s.title),
        [
            'شناخت',
            'استعدادسازی',
            'کوچینگ',
            'توانمندسازی',
            'مهارت‌آموزی',
            'تجربه',
            'ارزش‌آفرینی',
            'طراحی آینده',
        ]
    );
    assert.equal(DOCUMENTED_FAQ_ITEMS.length, 7);
    assert.equal(PARENT_PROBLEM_STATEMENT, 'مسئلهٔ بیشتر نوجوان‌ها کمبود استعداد نیست؛ کمبود مسیر است.');
    assert.equal(PROMISE_BOUNDARY_STATEMENT, 'نتیجه یا درآمد قطعی و سریع تضمین نمی‌شود.');
    assert.equal(COURSE_UNDECIDED_SPECS.length, 5);
    for (const spec of COURSE_UNDECIDED_SPECS) {
        assert.equal(spec.value, TBD_LABEL);
    }
});

test('Parent and Teen roles receive genuinely distinct room priorities and honest portfolio bookmark counter', () => {
    const parentRooms = getOrderedMansionRoomsForRole('parent').map((r) => r.id);
    const teenRooms = getOrderedMansionRoomsForRole('teen').map((r) => r.id);
    assert.deepEqual(parentRooms, ['workshop', 'veranda', 'map_hall', 'about_center', 'future_room']);
    assert.deepEqual(teenRooms, ['map_hall', 'workshop', 'future_room', 'veranda', 'about_center']);
    assert.equal(getDefaultActiveRoomForRole('parent'), 'workshop');
    assert.equal(getDefaultActiveRoomForRole('teen'), 'map_hall');
    assert.equal(formatPortfolioBookmarkCounter(3, 12), '۳ نشان‌شده از ۱۲ خروجی مورد انتظار');
});

test('Cinematic teaser defines 6 exact scenes with per-scene reading-load pacing and deterministic clamping', async () => {
    const mod = await import('./mansionRooms.js');
    assert.equal(mod.CINEMATIC_TEASER_SCENES.length, 6);
    const durations = mod.CINEMATIC_TEASER_SCENES.map((s) => s.durationMs);
    assert.ok(new Set(durations).size >= 4, 'Per-scene durations should vary by reading load');
    assert.equal(mod.getTeaserSceneDurationMs(1), 4600);
    assert.equal(mod.getTeaserSceneDurationMs(4), 6200);
    assert.equal(mod.getTeaserSceneDurationMs(6), 6400);
    assert.equal(mod.CINEMATIC_TEASER_SCENES[0].headline, 'آینده از کجا شروع می‌شود؟');
    assert.equal(mod.CINEMATIC_TEASER_SCENES[0].subtitle, 'برای نوجوان ۱۳ تا ۲۰ سال');
    assert.equal(mod.CINEMATIC_TEASER_SCENES[0].hookLine, 'نه با یک آزمون؛ با ساختنِ مسیرت');
    assert.equal(mod.CINEMATIC_TEASER_SCENES[1].headline, 'استعداد یافتنی نیست؛ ساختنی است.');
    assert.equal(mod.CINEMATIC_TEASER_SCENES[2].headline, '۱۲ در. یک مسیر مرحله‌به‌مرحله.');
    assert.equal(mod.CINEMATIC_TEASER_SCENES[2].subtitle, 'طراحی آینده نوجوان');
    assert.equal(mod.CINEMATIC_TEASER_SCENES[3].headline, 'اینجا فقط یاد نمی‌گیرد؛ می‌سازد.');
    assert.equal(
        mod.CINEMATIC_TEASER_SCENES[3].hookLine?.replace(/\u00A0/g, ' '),
        'خروجی هر مرحله، داخل پروندهٔ آینده جمع می‌شود.'
    );
    assert.equal(mod.CINEMATIC_TEASER_SCENES[4].headline, 'خانواده همراه است. کوچ راه را روشن می‌کند.');
    assert.equal(mod.CINEMATIC_TEASER_SCENES[5].headline, 'قدم بعدی، از شناخت نقطهٔ شروع آغاز می‌شود.');
    assert.equal(mod.CINEMATIC_TEASER_SCENES[5].subtitle, 'جلسهٔ ارزیابی و طراحی مسیر');
    assert.deepEqual(
        mod.CINEMATIC_TEASER_SCENES[5].detailLines?.map((l) => l.replace(/\u00A0/g, ' ')),
        [
            'در جلسهٔ ارزیابی و طراحی مسیر، وضعیت فعلی، مسئلهٔ اصلی و تناسب این مسیر با نوجوان بررسی می‌شود.',
            'خروجی جلسه: نقطهٔ شروع و قدم بعدی روشن.',
        ]
    );
    assert.equal(mod.CINEMATIC_TEASER_SCENES[5].closingBrand, 'عمارت رشد · طراحی آینده نوجوان');
    assert.equal(mod.clampTeaserScene(0), 1);
    assert.equal(mod.clampTeaserScene(99), 6);
    assert.equal(mod.stepTeaserScene(1, -1), 1);
    assert.equal(mod.stepTeaserScene(2, 1), 3);
    assert.equal(mod.stepTeaserScene(6, 1), 6);
});

test('Cinematic teaser RTL surface tap zones and keyboard navigation rules behave deterministically', async () => {
    const mod = await import('./mansionRooms.js');
    // Scene 1: tapping anywhere on empty space advances +1
    assert.equal(mod.resolveTeaserSurfaceTapDelta(0.15, 1), 1);
    assert.equal(mod.resolveTeaserSurfaceTapDelta(0.85, 1), 1);
    // Scenes 2-5: right edge (>0.68) goes back (-1), left/center (<=0.68) advances (+1)
    assert.equal(mod.resolveTeaserSurfaceTapDelta(0.2, 3), 1);
    assert.equal(mod.resolveTeaserSurfaceTapDelta(0.5, 3), 1);
    assert.equal(mod.resolveTeaserSurfaceTapDelta(0.85, 3), -1);
    // Scene 6: right edge goes back to Scene 5 (-1); left/center does not dismiss finale cards (0)
    assert.equal(mod.resolveTeaserSurfaceTapDelta(0.85, 6), -1);
    assert.equal(mod.resolveTeaserSurfaceTapDelta(0.25, 6), 0);

    // Keyboard: RTL arrows, Space guard on interactive controls, digits, Home/End, Escape
    assert.deepEqual(mod.resolveTeaserKeyboardAction('ArrowLeft', false), { type: 'step', delta: 1 });
    assert.deepEqual(mod.resolveTeaserKeyboardAction('ArrowRight', false), { type: 'step', delta: -1 });
    assert.deepEqual(mod.resolveTeaserKeyboardAction('ArrowDown', false), { type: 'step', delta: 1 });
    assert.deepEqual(mod.resolveTeaserKeyboardAction('ArrowUp', false), { type: 'step', delta: -1 });
    assert.deepEqual(mod.resolveTeaserKeyboardAction(' ', false), { type: 'step', delta: 1 });
    assert.equal(mod.resolveTeaserKeyboardAction(' ', true), null);
    assert.deepEqual(mod.resolveTeaserKeyboardAction('5', false), { type: 'jump', scene: 5 });
    assert.deepEqual(mod.resolveTeaserKeyboardAction('Home', false), { type: 'jump', scene: 1 });
    assert.deepEqual(mod.resolveTeaserKeyboardAction('End', false), { type: 'jump', scene: 6 });
    assert.deepEqual(mod.resolveTeaserKeyboardAction('Escape', false), { type: 'skip' });
});

test('Long continuous and spaced-out wheel scroll gestures advance strictly one scene until genuine stillness', async () => {
    const mod = await import('./mansionRooms.js');
    const state = mod.createWheelGestureState();

    // Verify deltaMode & axis normalization
    assert.equal(mod.normalizeWheelDeltaPx(50, 0, 0), 50);
    assert.equal(mod.normalizeWheelDeltaPx(3, 0, 1), 96);
    assert.equal(mod.normalizeWheelDeltaPx(1, 0, 2), 400);
    assert.equal(mod.normalizeWheelDeltaPx(5, -60, 0), -60);

    // 1. Rapid burst (25 events @ 40ms = 1.0s) -> strictly 1 step
    let steps = 0;
    let t = 1000;
    for (let i = 0; i < 25; i++) {
        steps += mod.consumeWheelGestureEvent(state, 80, t);
        t += 40;
    }
    assert.equal(steps, 1);

    // 2. Continue with spaced-out wheel events every 450ms -> 1400ms for 15+ seconds -> STILL strictly 1 total!
    for (let i = 0; i < 12; i++) {
        t += 450;
        steps += mod.consumeWheelGestureEvent(state, 90, t);
    }
    for (let i = 0; i < 6; i++) {
        t += 1400;
        steps += mod.consumeWheelGestureEvent(state, 80, t);
    }
    assert.equal(steps, 1, 'Spaced-out continuous scroll ticks must never re-trigger mid-gesture');

    // 3. Tiny decaying momentum tail every 1400ms -> STILL locked!
    for (let i = 0; i < 4; i++) {
        t += 1400;
        steps += mod.consumeWheelGestureEvent(state, 3, t);
    }
    assert.equal(steps, 1);

    // 4. Pause of 1550ms (< 1600ms threshold) stays locked (0), then 1650ms genuine stillness accepts (+1)
    t += 1550;
    assert.equal(mod.consumeWheelGestureEvent(state, 85, t), 0);
    t += 1650;
    const secondGesture = mod.consumeWheelGestureEvent(state, 85, t);
    assert.equal(secondGesture, 1);

    // 5. Immediate follow-up tick 1200ms later -> blocked
    t += 1200;
    assert.equal(mod.consumeWheelGestureEvent(state, 85, t), 0);

    // 6. Genuine stillness (1650ms >= 1600ms) + reverse scroll -> accepts -1
    t += 1650;
    assert.equal(mod.consumeWheelGestureEvent(state, -90, t), -1);
});

test('Demo subset closes legacy shop/events/blog/cart/checkout routes and defines 4 honest Mansion demo roles', async () => {
    const demoAuth = await import('./mansionDemoAuth.js');

    // Closed legacy public & dashboard routes
    for (const closed of ['/shop', '/shop/book-1', '/events', '/events/live', '/blog', '/blog/post', '/cart', '/checkout']) {
        assert.equal(demoAuth.isClosedLegacyPublicPath(closed), true, `Expected ${closed} to be closed`);
    }
    for (const closedDash of ['/dashboard/orders', '/dashboard/wishlist', '/dashboard/discover-courses', '/dashboard/library', '/dashboard/referrals']) {
        assert.equal(demoAuth.isClosedLegacyDashboardPath(closedDash), true, `Expected ${closedDash} to be closed`);
    }
    // Public Mansion routes remain open
    for (const open of ['/', '/curriculum-roadmap', '/courses', '/courses/designing-teen-future-vip', '/coaching', '/discover', '/about', '/contact', '/login']) {
        assert.equal(demoAuth.isClosedLegacyPublicPath(open), false, `Expected ${open} to remain open`);
    }

    // Exact 4 roles with clear demo labels and zero fake personal names
    assert.deepEqual(
        demoAuth.MANSION_DEMO_ROLES.map((r) => r.role),
        ['student', 'parent', 'coach', 'admin']
    );
    for (const r of demoAuth.MANSION_DEMO_ROLES) {
        assert.ok(r.displayName.includes('نمایشی'));
        assert.ok(r.shortBadge.includes('حالت نمایشی'));
    }

    // Persona name sanitizer strips seed fake names
    assert.equal(demoAuth.sanitizeDemoPersonaLabel('نوید محمدی'), 'نوجوان نمونهٔ ۱ (نمایشی)');
    assert.equal(demoAuth.sanitizeDemoPersonaLabel('استاد سارا رضایی'), 'مدرس نمونه (نمایشی)');
    assert.equal(demoAuth.sanitizeDemoPersonaLabel('دکتر علیرضا بیدی'), 'کوچ همراه (نمایشی)');

    // Required role resolver prevents raw 403 dead-ends
    assert.equal(demoAuth.resolveRequiredDemoRoleForPath('/admin'), 'admin');
    assert.equal(demoAuth.resolveRequiredDemoRoleForPath('/panel/coach'), 'coach');
    assert.equal(demoAuth.resolveRequiredDemoRoleForPath('/panel/instructor'), 'coach');
    assert.equal(demoAuth.resolveRequiredDemoRoleForPath('/panel/parent'), 'parent');
    assert.equal(demoAuth.resolveRequiredDemoRoleForPath('/dashboard'), null);

    // Cookie parser
    assert.equal(demoAuth.parseDemoRoleCookie('foo=1; roshd_demo_role=admin; bar=2'), 'admin');
    assert.equal(demoAuth.parseDemoRoleCookie('roshd_demo_role=hacker'), null);
});

test('Shared Mansion Contract defines single approved course with TBD specs and role permissions', async () => {
    const contract = await import('./sharedMansionContract.js');
    assert.equal(contract.MANSION_SINGLE_COURSE_SPEC.title, 'طراحی آینده نوجوان');
    assert.equal(contract.MANSION_SINGLE_COURSE_SPEC.priceToman, null);
    assert.equal(contract.MANSION_SINGLE_COURSE_SPEC.totalPhases, 6);
    assert.equal(contract.MANSION_SINGLE_COURSE_SPEC.totalStages, 12);
    assert.equal(contract.SHARED_ROLE_REGISTRY.find((r) => r.id === 'parent')?.canViewConfidentialCoachNotes, false);
    assert.equal(contract.SHARED_ROLE_REGISTRY.find((r) => r.id === 'student')?.canViewConfidentialCoachNotes, false);
    assert.equal(contract.SHARED_ROLE_REGISTRY.find((r) => r.id === 'coach')?.canViewConfidentialCoachNotes, true);
    assert.equal(contract.SHARED_ROLE_REGISTRY.find((r) => r.id === 'admin')?.canManageAssessmentLeads, true);
});

test('shouldShowThresholdOnEntry shows teaser only on first session entry unless explicit ?threshold=1 or ?teaser=1', () => {
    assert.equal(
        shouldShowThresholdOnEntry({ search: '', sessionEntered: false, thresholdDismissed: false }),
        true
    );
    assert.equal(
        shouldShowThresholdOnEntry({ search: '', sessionEntered: true, thresholdDismissed: false }),
        false
    );
    assert.equal(
        shouldShowThresholdOnEntry({ search: '', sessionEntered: false, thresholdDismissed: true }),
        false
    );
    assert.equal(
        shouldShowThresholdOnEntry({ search: '?view=lobby', sessionEntered: false, thresholdDismissed: false }),
        false
    );
    assert.equal(
        shouldShowThresholdOnEntry({ search: '?threshold=1', sessionEntered: true, thresholdDismissed: true }),
        true
    );
    assert.equal(
        shouldShowThresholdOnEntry({ search: '?teaser=1', sessionEntered: true, thresholdDismissed: true }),
        true
    );
});




