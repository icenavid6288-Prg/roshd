import assert from 'node:assert/strict';
import test from 'node:test';
import {
    aggregateCalmReminders,
    buildAdminOperationalQueues,
    buildCoachOperationalQueue,
    buildMinimalGrowthMap,
    buildParentFocusSnapshot,
    buildRoleScopedCalendarItems,
    buildStudentFocusSnapshot,
    buildUnifiedCrmProfiles,
    canAccessInternalCrm,
    createHttpCrmContactsService,
    CRM_JOURNEY_STEPS,
    filterUnifiedCrmProfiles,
    formatHumanProgressSummary,
    formatHumanRelativeDate,
    formatStageTangibleOutcome,
    getContextualHelperItems,
    getQuickHelperMenuItems,
    PANEL_CLASSES_GROUP_ITEMS,
    PANEL_MAIN_NAV_LABELS,
    PANEL_MORE_ACCORDION_ITEMS,
    performSafeDemoRoleSwitch,
    resolveEffectivePanelRole,
    resolveInitialHomeStage,
    separateEnrolledAndDiscoverCourses,
    shouldShowHeaderNotification,
    toggleReminderCompletion,
    UNIFIED_CALENDAR_TYPE_LABELS,
    UNIFIED_CRM_PROFILE_SCHEMA,
} from './panelExperienceLogic.js';

test('resolveInitialHomeStage opens directly to Mansion Lobby by default and honors ?enter=panel and ?intro=1', () => {
    assert.equal(resolveInitialHomeStage(''), 'normal');
    assert.equal(resolveInitialHomeStage('?intro=1'), 'sequence');
    assert.equal(resolveInitialHomeStage('?stage=sequence'), 'sequence');
    assert.equal(resolveInitialHomeStage('?enter=panel'), 'gateway');
    assert.equal(resolveInitialHomeStage('?stage=gateway'), 'gateway');
    assert.equal(resolveInitialHomeStage('?view=overview'), 'normal');
});

test('canAccessInternalCrm enforces RBAC for coach and admin only', () => {
    assert.equal(canAccessInternalCrm({ activeDemoRole: 'student' }), false);
    assert.equal(canAccessInternalCrm({ activeDemoRole: 'parent' }), false);
    assert.equal(canAccessInternalCrm({ activeDemoRole: 'instructor' }), false);
    assert.equal(canAccessInternalCrm({ activeDemoRole: 'coach' }), true);
    assert.equal(canAccessInternalCrm({ activeDemoRole: 'admin' }), true);
    assert.equal(canAccessInternalCrm({ userRoles: ['parent'] }), false);
    assert.equal(canAccessInternalCrm({ userRoles: ['super-admin'] }), true);
});

test('resolveEffectivePanelRole honors explicit activeDemoRole over leftover sessionRole when switching roles', () => {
    assert.equal(
        resolveEffectivePanelRole({ activeDemoRole: 'student', sessionRole: 'parent' }),
        'student'
    );
    assert.equal(
        resolveEffectivePanelRole({ activeDemoRole: null, sessionRole: 'parent' }),
        'parent'
    );
    assert.equal(
        resolveEffectivePanelRole({ activeDemoRole: 'coach', sessionRole: 'parent' }),
        'coach'
    );
});

test('buildMinimalGrowthMap returns calm 3-step roadmap with zero XP or gamification', () => {
    const map = buildMinimalGrowthMap('student', [], 2);
    assert.ok(map.currentStepLabel.includes('مرحله ۲'));
    assert.ok(map.nextStepLabel.includes('مرحله ۲'));
    assert.ok(map.unlocksNextLabel.includes('مرحله ۴'));
    assert.equal((map as any).xp, undefined);
});

test('buildParentFocusSnapshot surfaces exact 5 parent blocks and never exposes confidentialReport', () => {
    const snapshot = buildParentFocusSnapshot({
        childName: 'نوید محمدی',
        childGrade: 'پایه یازدهم',
        childId: 1,
        overallProgressPercent: 25,
        attendanceRate: 100,
        currentStageTitle: 'من کی هستم؟',
        assignments: [
            {
                id: 2,
                title: 'تمرین عبور از چالش',
                status: 'pending',
                url: '/dashboard/courses/designing-teen-future-vip/learn/2',
            },
        ],
        sessions: [
            {
                id: 201,
                title: 'جلسه کوچینگ مرحله ۱ تا ۳',
                scheduled_at: 'پنج‌شنبه ۱۶:۰۰',
                status: 'confirmed',
                coach: 'دکتر بیدی',
                public_summary: 'روند پیشرفت منظم است.',
                // Simulate accidental confidential property
                ...({ confidential_report: 'یادداشت محرمانه نباید دیده شود' } as any),
            },
        ],
    });

    assert.ok(snapshot.childGrowthStatus.childName.includes('نوید محمدی'));
    assert.ok(snapshot.nextAction.title.includes('تمرین عبور از چالش'));
    assert.ok(snapshot.nextSessionOrWebinar.title.includes('جلسه کوچینگ'));
    assert.equal(snapshot.attentionAssignment.hasAttentionItem, true);
    assert.equal(snapshot.coachMessage.message, 'روند پیشرفت منظم است.');
    assert.equal(JSON.stringify(snapshot).includes('یادداشت محرمانه'), false);
});

test('buildStudentFocusSnapshot produces 1 clear primary action and 4 student items', () => {
    const snapshot = buildStudentFocusSnapshot({
        currentStageNumber: 2,
        assignments: [
            {
                id: 1,
                title: 'تکلیف اول',
                status: 'graded',
                feedback: 'عالی و مستند',
            },
            {
                id: 2,
                title: 'تکلیف دوم',
                status: 'pending',
                url: '/dashboard/courses/designing-teen-future-vip/learn/2',
            },
        ],
    });

    assert.equal(snapshot.primaryAction.ctaLabel, 'ادامه مأموریت این هفته');
    assert.equal(snapshot.continueAssignment.title, 'تکلیف دوم');
    assert.equal(snapshot.coachBar.message, 'عالی و مستند');
    assert.equal(snapshot.coachBar.linkLabel, 'دیدن بازخورد کامل');
    assert.ok(snapshot.compactGrowthRow.currentLabel.includes('مرحله ۲'));
    assert.ok(snapshot.nextRoadmapStep.currentStepLabel.includes('مرحله ۲'));
});

test('buildParentFocusSnapshot uses parent-friendly language without mission jargon', () => {
    const parentSnapshot = buildParentFocusSnapshot({
        childName: 'نوید محمدی',
        childId: 1,
        overallProgressPercent: 25,
        assignments: [{ id: 1, title: 'تمرین اول', status: 'pending' }],
    });
    assert.equal(parentSnapshot.primaryAction.ctaLabel, 'مشاهده وضعیت کامل');
    assert.equal(parentSnapshot.nextAction.ctaLabel, 'مشاهده وضعیت کامل');
    assert.ok(parentSnapshot.primaryAction.title.includes('رشد این هفته'));
    assert.equal(JSON.stringify(parentSnapshot).includes('مأموریت'), false);
});

test('aggregateCalmReminders collects only the 4 allowed reminder types and toggles completion cleanly', () => {
    const list = aggregateCalmReminders({
        unifiedSchedule: [
            {
                id: 's1',
                type: 'in_person_class',
                typeLabel: 'کلاس حضوری',
                title: 'کارگاه خودشناسی',
                subtitle: 'سه‌شنبه',
                dateLabel: '۱۴۰۵/۰۲/۰۹',
                isoDate: '2026-04-29',
                timeLabel: '۱۷:۰۰',
                locationOrPlatform: 'مرکز رشد',
                isDemoUrl: true,
                statusLabel: 'پیش‌رو',
                isDemoData: true,
            },
            {
                id: 'w1',
                type: 'webinar',
                typeLabel: 'وبینار',
                title: 'وبینار مسیر آینده',
                subtitle: 'آنلاین',
                dateLabel: '۱۴۰۵/۰۲/۱۱',
                isoDate: '2026-05-01',
                timeLabel: '۱۸:۳۰',
                locationOrPlatform: 'اسکای‌روم',
                isDemoUrl: true,
                statusLabel: 'پیش‌رو',
                isDemoData: true,
            },
        ],
        assignments: [
            { id: 1, title: 'پروفایل استعداد', status: 'graded', feedback: 'بازخورد دقیق مدرس' },
        ],
        completedIds: ['sched:s1'],
    });

    assert.equal(list.length, 3);
    assert.equal(list.find((i) => i.id === 'sched:s1')?.isDone, true);
    const toggled = toggleReminderCompletion(['sched:s1'], 'sched:s1');
    assert.deepEqual(toggled, []);
});

test('buildUnifiedCrmProfiles maps existing leads/students without inventing fake data and exposes schema/service', async () => {
    assert.deepEqual(buildUnifiedCrmProfiles({ leads: [], students: [] }), []);
    assert.deepEqual(
        UNIFIED_CRM_PROFILE_SCHEMA.map((f) => f.label),
        ['نقش', 'دغدغه', 'مرحله سفر', 'ثبت‌نام', 'مسئول پیگیری', 'تاریخ پیگیری بعدی', 'آخرین اقدام']
    );
    assert.deepEqual(
        CRM_JOURNEY_STEPS.map((s) => s.label),
        ['ورود', 'ارزیابی', 'ثبت‌نام', 'حضور', 'تکلیف', 'بازخورد', 'دوره بعد']
    );

    const profiles = buildUnifiedCrmProfiles({
        leads: [
            {
                id: 5,
                name: 'مریم رضایی',
                phone: '09120001122',
                main_concern: 'انگیزه',
                funnel: 'ارزیابی اولیه',
                status: 'consultation_booked',
                source: 'landing_discovery',
                next_action: 'تماس اول',
                assigned_owner: 'دکتر بیدی',
                next_follow_up_date: 'شنبه ۱۶:۰۰',
            },
        ],
        students: [],
    });

    assert.equal(profiles.length, 1);
    assert.equal(profiles[0].role, 'والد');
    assert.equal(profiles[0].concern, 'انگیزه');
    assert.equal(profiles[0].journeyStage, 'ارزیابی اولیه');
    assert.equal(profiles[0].latestFollowUp, 'تماس اول');
    assert.equal(profiles[0].assignedOwner, 'دکتر بیدی');
    assert.equal(profiles[0].nextFollowUpDate, 'شنبه ۱۶:۰۰');
    assert.equal(profiles[0].timeline.length, 7);
    assert.equal(profiles[0].timeline[0].status, 'done');

    assert.equal(filterUnifiedCrmProfiles(profiles, { search: 'دکتر بیدی' }).length, 1);
    assert.equal(filterUnifiedCrmProfiles(profiles, { search: 'ناموجود' }).length, 0);

    const svc = createHttpCrmContactsService(async () =>
        new Response(JSON.stringify({ authorized: true, contacts: profiles }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        })
    );
    const fetched = await svc.listContacts({ search: 'مریم' });
    assert.equal(fetched.length, 1);
});

test('getQuickHelperMenuItems always returns the exact 4 fixed items with no AI chat', () => {
    const items = getQuickHelperMenuItems('student');
    assert.equal(items.length, 4);
    assert.deepEqual(
        items.map((i) => i.label),
        ['بازیابی دسترسی', 'ثبت تکلیف', 'رزرو جلسه', 'برنامه این هفته']
    );
});

test('sidebar structure exposes exact 5 main items, grouped classes sub-items including calendar, and More accordion', () => {
    assert.equal(PANEL_MAIN_NAV_LABELS.length, 5);
    assert.deepEqual([...PANEL_MAIN_NAV_LABELS], [
        'امروز',
        'مسیر رشد',
        'کلاس‌ها و تکلیف‌ها',
        'پیام‌ها و یادآوری‌ها',
        'پروفایل و پشتیبانی',
    ]);
    assert.deepEqual(
        PANEL_CLASSES_GROUP_ITEMS.map((i) => i.label),
        ['دوره‌های من', 'تقویم یکپارچه', 'جلسات', 'تکلیف‌ها', 'بازخوردها']
    );
    const moreIds = PANEL_MORE_ACCORDION_ITEMS.map((i) => i.id);
    assert.ok(moreIds.includes('discover_courses'));
    assert.ok(moreIds.includes('certificates'));
    assert.ok(moreIds.includes('library'));
    assert.ok(moreIds.includes('wishlist'));
    assert.ok(moreIds.includes('orders'));
    assert.ok(moreIds.includes('referrals'));
    assert.ok(moreIds.includes('secondary_settings'));
});

test('separateEnrolledAndDiscoverCourses isolates the active 1-year course from unenrolled recommendations', () => {
    const separated = separateEnrolledAndDiscoverCourses(
        [
            { id: 100, title: 'برنامه یک‌ساله رشد', slug: 'designing-teen-future-vip', progress_percent: 25, is_enrolled: true },
            { id: 101, title: 'دوره پیشنهادی اول', slug: 'course-101', progress_percent: 0, is_enrolled: false },
        ],
        [
            { id: 102, title: 'دوره پیشنهادی دوم', slug: 'course-102', progress_percent: 0, is_enrolled: false },
        ]
    );
    assert.equal(separated.activeOneYearCourse?.slug, 'designing-teen-future-vip');
    assert.equal(separated.enrolledCourses.length, 1);
    assert.deepEqual(
        separated.discoverCourses.map((c) => c.slug),
        ['course-101', 'course-102']
    );
});

test('shouldShowHeaderNotification shows notification badge only when unread > 0', () => {
    assert.equal(shouldShowHeaderNotification(0), false);
    assert.equal(shouldShowHeaderNotification(null), false);
    assert.equal(shouldShowHeaderNotification(2), true);
});

test('formatHumanProgressSummary & formatHumanRelativeDate format natural Persian milestones and relative dates', () => {
    const prog = formatHumanProgressSummary({ currentStageNumber: 2 });
    assert.equal(prog.phaseProgressLabel, 'مرحله ۲ از ۱۲ · فاز ۲ از ۶');
    assert.ok(prog.nextGapLabel.includes('تا مرحله بعد'));

    assert.equal(
        formatHumanRelativeDate({
            dateLabel: 'سه‌شنبه ۲ اردیبهشت ۱۴۰۵',
            timeLabel: '۱۶:۰۰',
            kind: 'session',
        }),
        'جلسه بعدی: سه‌شنبه ساعت ۴'
    );
    assert.equal(
        formatHumanRelativeDate({
            isoDate: '2026-11-18T12:00:00Z',
            kind: 'deadline',
            referenceNow: new Date('2026-11-17T08:00:00Z'),
        }),
        'مهلت: تا فردا'
    );
});

test('formatStageTangibleOutcome and getContextualHelperItems produce route-aware output without open chatbot', () => {
    assert.equal(
        formatStageTangibleOutcome({ stageNumber: 1, deliverable: 'نقشه هویت' }),
        'پس از این مرحله: پروفایل خودشناسی کامل می‌شود'
    );

    const assignCtx = getContextualHelperItems('/dashboard/assignments', 'student');
    assert.equal(assignCtx.contextTitle, 'راهنمای ارسال و ثبت تکلیف');
    assert.ok(assignCtx.items.every((i) => i.href.includes('learn') || i.href.includes('assignments')));

    const sessionCtx = getContextualHelperItems('/dashboard/sessions', 'student');
    assert.equal(sessionCtx.contextTitle, 'راهنمای برنامه جلسه و حضور');
    assert.ok(sessionCtx.items.every((i) => i.href.includes('sessions')));
});

test('buildRoleScopedCalendarItems produces 5 calendar event types scoped cleanly per role', () => {
    assert.deepEqual(Object.values(UNIFIED_CALENDAR_TYPE_LABELS), [
        'جلسه حضوری',
        'وبینار',
        'آزمون',
        'تکلیف',
        'گفت‌وگوی مشاور',
    ]);

    const stages = [
        {
            stageNumber: 1,
            title: 'من کی هستم',
            sessions: [{ id: 1, title: 'کارگاه حضوری مرحله ۱', mode: 'in_person' }],
            assignment: { id: 10, title: 'پروفایل خودشناسی', dueDateLabel: 'فردا' },
            quiz: { id: 20, title: 'ارزیابی مرحله ۱' },
        },
    ];
    const events = [
        { id: 1, slug: 'w-1', title: 'وبینار خانوادگی', is_online: true },
    ];
    const coachingSessions = [
        { id: 100, title: 'جلسه کوچینگ نوید', studentId: 1, studentName: 'نوید' },
        { id: 101, title: 'جلسه کوچینگ آرمان', studentId: 10, studentName: 'آرمان' },
    ];
    const leads = [
        { id: 9, name: 'خانواده محمدی', status: 'consultation_booked', consultation_booking: { preferredSlot: 'شنبه ۱۰:۰۰' } },
    ];

    const studentItems = buildRoleScopedCalendarItems({
        role: 'student',
        stages,
        events,
        coachingSessions,
        leads,
        studentId: 1,
    });
    assert.equal(studentItems.some((i) => i.title.includes('آرمان')), false);
    assert.equal(studentItems.some((i) => i.title.includes('خانواده محمدی')), false);
    assert.ok(studentItems.some((i) => i.type === 'in_person'));
    assert.ok(studentItems.some((i) => i.type === 'webinar'));
    assert.ok(studentItems.some((i) => i.type === 'exam'));
    assert.ok(studentItems.some((i) => i.type === 'assignment'));
    assert.ok(studentItems.some((i) => i.type === 'consultation'));

    const coachItems = buildRoleScopedCalendarItems({
        role: 'coach',
        stages,
        events,
        coachingSessions,
        leads,
    });
    assert.ok(coachItems.some((i) => i.title.includes('آرمان')));
    assert.ok(coachItems.some((i) => i.title.includes('خانواده محمدی')));
});

test('buildCoachOperationalQueue & buildAdminOperationalQueues return focused operational queues', () => {
    const coachQ = buildCoachOperationalQueue({
        submissions: [
            { id: 1, studentName: 'نوید', stageNumber: 1, title: 'تمرین ۱', content: 'متن', submittedAt: 'امروز', status: 'pending' },
            { id: 2, studentName: 'آرمان', stageNumber: 1, title: 'تمرین ۲', content: 'متن', submittedAt: 'دیروز', status: 'graded' },
        ],
        sessions: [
            { id: 10, student: 'نوید', title: 'جلسه ۱', scheduled_at: 'سه‌شنبه', status: 'confirmed' },
            { id: 11, student: 'آرمان', title: 'جلسه ۲', scheduled_at: 'هفته قبل', status: 'completed' },
        ],
    });
    assert.equal(coachQ.feedbackQueue.length, 1);
    assert.equal(coachQ.upcomingSessions.length, 1);

    const adminQ = buildAdminOperationalQueues({
        registeredAccounts: [{ name: 'سارا', role: 'parent', createdAt: '2026-11-17' }],
        leads: [
            { id: 1, name: 'خانواده جدید', status: 'new', created_at: 'امروز' },
            { id: 2, name: 'خانواده پیگیری', status: 'contact_needed', next_action: 'تماس' },
        ],
    });
    assert.equal(adminQ.freshRegistrations.length, 1);
    assert.equal(adminQ.todaysFollowUps.length, 1);
    assert.equal(adminQ.noActionItems.length, 1);
});

test('performSafeDemoRoleSwitch handles both successful sync and network errors without throwing', async () => {
    let navigatedTo = '';
    let finished = false;
    const okRes = await performSafeDemoRoleSwitch({
        role: 'parent',
        fetchImpl: async () => new Response(JSON.stringify({ success: true }), { status: 200 }),
        onNavigate: (target) => {
            navigatedTo = target;
        },
        onFinish: () => {
            finished = true;
        },
    });
    assert.equal(okRes.ok, true);
    assert.equal(okRes.targetPath, '/panel/parent');
    assert.equal(navigatedTo, '/panel/parent');
    assert.equal(finished, true);

    let fallbackNavigated = '';
    const errRes = await performSafeDemoRoleSwitch({
        role: 'coach',
        fetchImpl: async () => {
            throw new Error('Network error');
        },
        onNavigate: (target) => {
            fallbackNavigated = target;
        },
    });
    assert.equal(errRes.ok, false);
    assert.equal(errRes.targetPath, '/panel/coach');
    assert.equal(fallbackNavigated, '/panel/coach');
});



