import assert from 'node:assert/strict';
import test from 'node:test';
import {
    buildBeforeNowNextPath,
    buildCoachObservatoryModel,
    buildMansionLobbyModel,
    buildParentVerandaModel,
    buildStudentWorkshopModel,
    computeParentGrowthLampStatus,
    consumeMansionLobbyPending,
    getMansionArchiveGroups,
    getMansionRoomTheme,
    getMansionTransitionConfig,
} from './mansionLogic';

test('getMansionRoomTheme keeps Deep Emerald only for lobby and bright ivory for everyday rooms, naming CRM دفتر عملیات عمارت', () => {
    const rooms = [
        'lobby',
        'student_workshop',
        'parent_veranda',
        'coach_observatory',
        'full_map_hall',
        'calendar_hall',
        'crm_hall',
        'admin_hall',
    ] as const;

    for (const id of rooms) {
        const theme = getMansionRoomTheme(id);
        assert.equal(theme.id, id);
        assert.ok(theme.title.length > 0);
        if (id === 'lobby') {
            assert.equal(theme.isThresholdDark, true);
            assert.ok(theme.backdropGradient.includes('#0B2F22'));
        } else {
            assert.equal(theme.isThresholdDark, false);
            assert.ok(theme.backdropGradient.includes('#FAF8F2'));
            assert.equal(theme.backdropGradient.includes('#FFF5D9'), false);
        }
        assert.ok(['#C89A54', '#C9652B'].includes(theme.archStroke));
    }

    assert.equal(getMansionRoomTheme('crm_hall').title, 'دفتر عملیات عمارت');
});

test('getMansionTransitionConfig degrades arch beam transition to reduced_fade under prefers-reduced-motion', () => {
    const normal = getMansionTransitionConfig(false);
    assert.equal(normal.mode, 'arch_beam');
    assert.ok(normal.durationMs >= 400);

    const reduced = getMansionTransitionConfig(true);
    assert.equal(reduced.mode, 'reduced_fade');
    assert.ok(reduced.durationMs <= 160);
});

test('buildBeforeNowNextPath builds strictly before/now/next (3 nodes) linking to /dashboard/goals for full map', () => {
    const path = buildBeforeNowNextPath({
        currentStageNumber: 2,
        role: 'student',
    });

    assert.equal(path.before.slotLabel, 'قبل');
    assert.equal(path.before.stageNumber, 1);
    assert.equal(path.now.slotLabel, 'فعلی');
    assert.equal(path.now.stageNumber, 2);
    assert.equal(path.next.slotLabel, 'بعدی');
    assert.equal(path.next.stageNumber, 3);
    assert.equal(path.fullMapHref, '/dashboard/goals');
});

test('computeParentGrowthLampStatus emits dual-coded status labels آرام / نیازمند توجه / اقدام لازم', () => {
    const calm = computeParentGrowthLampStatus({
        pendingAssignmentsCount: 0,
        attendanceRate: 95,
        hasLinkedChild: true,
    });
    assert.equal(calm.label, 'آرام');
    assert.equal(calm.tone, 'emerald');

    const attention = computeParentGrowthLampStatus({
        pendingAssignmentsCount: 1,
        attendanceRate: 88,
        hasLinkedChild: true,
    });
    assert.equal(attention.label, 'نیازمند توجه');
    assert.equal(attention.tone, 'amber');

    const action = computeParentGrowthLampStatus({
        pendingAssignmentsCount: 3,
        attendanceRate: 70,
        hasLinkedChild: true,
    });
    assert.equal(action.label, 'اقدام لازم');
    assert.equal(action.tone, 'copper');

    const unlinked = computeParentGrowthLampStatus({ hasLinkedChild: false });
    assert.equal(unlinked.label, 'اقدام لازم');
});

test('buildParentVerandaModel avoids teen/gamification words and uses parent CTA مشاهده وضعیت کامل', () => {
    const model = buildParentVerandaModel({
        childName: 'آرتین محمدی',
        childGrade: 'پایه نهم',
        childId: 12,
        hasLinkedChild: true,
        currentStageNumber: 2,
        attendanceRate: 92,
        assignments: [
            {
                id: 1,
                title: 'تمرین شناخت استعداد فردی',
                status: 'pending',
            },
        ],
    });

    assert.equal(model.roomTitle, 'ایوان همراهی');
    assert.equal(model.primaryCtaLabel, 'مشاهده وضعیت کامل');
    assert.equal(model.primaryCtaHref, '/panel/parent/children/12');
    assert.equal(model.lamp.label, 'نیازمند توجه');

    const combinedText = [
        model.roomTitle,
        model.lamp.label,
        model.lamp.summary,
        model.weeklyEventLabel,
        model.coachMessageText,
        model.primaryCtaLabel,
    ].join(' ');
    assert.equal(combinedText.includes('مأموریت'), false);
    assert.equal(combinedText.includes('ماموریت'), false);
    assert.equal(combinedText.toUpperCase().includes('XP'), false);
});

test('buildStudentWorkshopModel includes tangible outcome, 1 primary CTA, coach note, and 3-step path', () => {
    const model = buildStudentWorkshopModel({
        currentStageNumber: 1,
        assignments: [
            {
                id: 5,
                title: 'ثبت نقشه علایق فردی',
                status: 'pending',
            },
        ],
    });

    assert.equal(model.roomTitle, 'کارگاه مسیر');
    assert.ok(model.tangibleOutcome.startsWith('پس از این مرحله:'));
    assert.equal(model.primaryCtaLabel, 'ادامه مأموریت این هفته');
    assert.equal(model.path.now.stageNumber, 1);
    assert.equal(model.path.next.stageNumber, 2);
});

test('buildCoachObservatoryModel produces feedback queue, upcoming session, attention item, and CTA شروع بازخوردها', () => {
    const model = buildCoachObservatoryModel({
        coachName: 'استاد بهرامی',
        pendingFeedbackItems: [
            {
                id: 21,
                studentName: 'کیان',
                stageNumber: 2,
                title: 'تحلیل ارزش‌های شخصی',
                content: 'توضیح تکلیف',
                submittedAt: 'امروز',
                status: 'submitted',
            },
        ],
        sessions: [
            {
                id: 9,
                student: 'کیان',
                title: 'جلسه هفتگی',
                scheduled_at: 'سه‌شنبه ۱۶:۰۰',
                status: 'confirmed',
            },
        ],
    });

    assert.equal(model.roomTitle, 'رصدخانه همراهی');
    assert.equal(model.pendingFeedbackCount, 1);
    assert.equal(model.primaryCtaLabel, 'شروع بازخوردها');
    assert.ok(model.upcomingSessionLabel.includes('کیان'));
    assert.ok(model.attentionItemLabel.includes('تحلیل ارزش‌های شخصی'));
});

test('buildMansionLobbyModel scaffolds calm role-scoped portals', () => {
    const studentLobby = buildMansionLobbyModel({ role: 'student', userName: 'آرتین محمدی' });
    assert.equal(studentLobby.portals[0].id, 'student_workshop');
    assert.equal(studentLobby.portals[0].href, '/dashboard');

    const parentLobby = buildMansionLobbyModel({ role: 'parent', userName: 'مریم رضایی' });
    assert.equal(parentLobby.portals[0].id, 'parent_veranda');
    assert.equal(parentLobby.portals[0].href, '/panel/parent');

    const coachLobby = buildMansionLobbyModel({
        role: 'coach',
        userName: 'دکتر بیدی',
        pendingFeedbackCount: 2,
    });
    assert.equal(coachLobby.portals[0].id, 'coach_observatory');
    assert.ok(coachLobby.portals.some((p) => p.href === '/crm'));

    const adminLobby = buildMansionLobbyModel({ role: 'admin', userName: 'مدیر مرکز' });
    assert.equal(adminLobby.portals[0].id, 'admin_hall');
    assert.ok(adminLobby.portals.some((p) => p.href === '/crm'));
});

test('getMansionArchiveGroups preserves active Mansion routes and hides closed legacy store/events routes', () => {
    const studentHrefs = getMansionArchiveGroups('student')
        .flatMap((g) => g.items)
        .map((i) => i.href);
    for (const requiredHref of [
        '/dashboard/courses',
        '/dashboard/assignments',
        '/dashboard/sessions',
        '/dashboard/certificates',
        '/dashboard/reminders',
        '/profile',
        '/dashboard/support',
        '/privacy',
    ]) {
        assert.ok(studentHrefs.includes(requiredHref), `Missing active archive route: ${requiredHref}`);
    }
    for (const closedHref of [
        '/dashboard/discover-courses',
        '/events',
        '/dashboard/library',
        '/dashboard/wishlist',
        '/dashboard/orders',
        '/dashboard/referrals',
    ]) {
        assert.equal(studentHrefs.includes(closedHref), false, `Closed legacy route should be hidden: ${closedHref}`);
    }

    const coachHrefs = getMansionArchiveGroups('coach')
        .flatMap((g) => g.items)
        .map((i) => i.href);
    assert.ok(coachHrefs.includes('/crm'));
});

test('consumeMansionLobbyPending honors ?lobby=1 cleanly without window', () => {
    assert.equal(consumeMansionLobbyPending('?lobby=1'), true);
    assert.equal(consumeMansionLobbyPending('?foo=bar'), false);
    assert.equal(consumeMansionLobbyPending(''), false);
});
