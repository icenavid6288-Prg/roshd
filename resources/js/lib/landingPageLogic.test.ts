import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
    CINEMA_STORY_ACTS,
    DEFAULT_DISCOVERY_PROFILE,
    LANDING_PAGE_SECTIONS,
    SMART_PATH_GOALS,
    advanceCinemaStoryAct,
    buildPersonalizedRoadmap,
    buildRoadmapRadarData,
    buildWizardDatabasePayload,
    calculateOverallRoadmapProgress,
    createTemporaryWizardDraft,
    filterLandingWebinars,
    filterLandingProducts,
    getCinemaActForWizardStep,
    getTheaterRevealConfig,
    markWizardDraftSyncedToDb,
    normalizeOtpCode,
    resolveProductCategory,
    resolveSmartRecommendation,
    resolveTheaterSequenceForStep,
    validateDiscoveryRegistration,
    validateOtpCodeFormat,
} from './landingPageLogic';
import { mockCourses, mockProducts, mockServicesList } from './mockData';

const testWebinars = [
    { id: 1, title: 'نشست آزمون استعدادیابی نوجوان', status: 'upcoming' as const },
    { id: 2, title: 'کارگاه نظم و مدیریت شخصی', status: 'live' as const },
    { id: 3, title: 'کارگاه سواد مالی و کارآفرینی', status: 'recorded' as const },
    { id: 4, title: 'کارگاه فن بیان و ارتباطات', status: 'upcoming' as const },
];

describe('landingPageLogic — Discovery Wizard & Personalized Roadmap Engine', () => {
    it('prioritizes hero, webinars, and products as instant-load sections before lazy-loaded sections', () => {
        const instantSections = LANDING_PAGE_SECTIONS.filter((s) => s.priority === 'instant');
        const lazySections = LANDING_PAGE_SECTIONS.filter((s) => s.priority === 'lazy');

        assert.deepEqual(
            instantSections.map((s) => s.id),
            ['home-hero', 'home-webinars', 'home-products']
        );
        assert.deepEqual(
            lazySections.map((s) => s.id),
            ['home-courses', 'home-services', 'home-consultation']
        );
    });

    it('resolves distinct, tailored webinar, product, and course recommendations for each of the 4 smart goals', () => {
        assert.equal(SMART_PATH_GOALS.length, 4);

        const talentRec = resolveSmartRecommendation(
            'talent',
            testWebinars,
            mockProducts,
            mockCourses,
            mockServicesList
        );
        const planningRec = resolveSmartRecommendation(
            'planning',
            testWebinars,
            mockProducts,
            mockCourses,
            mockServicesList
        );

        assert.ok(talentRec.webinar);
        assert.ok(talentRec.product);
        assert.ok(talentRec.course);
        assert.notEqual(talentRec.webinar?.id, planningRec.webinar?.id);
        assert.notEqual(talentRec.product?.id, planningRec.product?.id);
    });

    it('builds a personalized 3-step roadmap ordered by the user learningStyle and tailored to role & ageGroup', () => {
        const parentProductRoadmap = buildPersonalizedRoadmap(
            {
                role: 'parent',
                ageGroup: '13_14',
                goalId: 'talent',
                learningStyle: 'product',
                completed: true,
            },
            testWebinars,
            mockProducts,
            mockCourses,
            mockServicesList
        );

        assert.ok(parentProductRoadmap.headline.includes('فرزند شما'));
        assert.ok(parentProductRoadmap.headline.includes('۱۳ تا ۱۴ سال'));
        assert.equal(parentProductRoadmap.profileBadges.length, 4);
        assert.equal(parentProductRoadmap.steps.length, 3);
        assert.equal(parentProductRoadmap.steps[0].type, 'product');
        assert.equal(parentProductRoadmap.steps[0].isPrimaryFocus, true);
        assert.equal(parentProductRoadmap.steps[1].type, 'webinar');
        assert.equal(parentProductRoadmap.steps[2].type, 'course');

        const teenCourseRoadmap = buildPersonalizedRoadmap(
            {
                role: 'teen',
                ageGroup: '18_20',
                goalId: 'entrepreneurship',
                learningStyle: 'course',
                completed: true,
            },
            testWebinars,
            mockProducts,
            mockCourses,
            mockServicesList
        );

        assert.ok(teenCourseRoadmap.headline.includes('نقشه راه اختصاصی تو'));
        assert.ok(teenCourseRoadmap.headline.includes('۱۸ تا ۲۰ سال'));
        assert.equal(teenCourseRoadmap.steps[0].type, 'course');
        assert.equal(teenCourseRoadmap.steps[1].type, 'webinar');
        assert.equal(teenCourseRoadmap.steps[2].type, 'product');
    });

    it('sorts live webinars first and filters by webinar status accurately', () => {
        const all = filterLandingWebinars(testWebinars, 'all');
        assert.equal(all.length, testWebinars.length);
        assert.equal(all[0].status, 'live');
    });

    it('categorizes and filters landing page products (books, podcasts, physical cards) accurately', () => {
        const books = filterLandingProducts(mockProducts, 'book');
        assert.ok(books.length >= 1);
        assert.ok(books.every((p) => resolveProductCategory(p) === 'book'));
    });

    it('validates discovery wizard phone registration and personalizes roadmap greeting with user name', () => {
        const invalidName = validateDiscoveryRegistration(' ', '09123456789');
        assert.equal(invalidName.valid, false);

        const invalidPhone = validateDiscoveryRegistration('سارا رضایی', '0812345');
        assert.equal(invalidPhone.valid, false);

        const validPersianDigits = validateDiscoveryRegistration('سارا رضایی', '۰۹۱۲۳۴۵۶۷۸۹');
        assert.equal(validPersianDigits.valid, true);
        assert.equal(validPersianDigits.normalizedPhone, '09123456789');

        const registeredRoadmap = buildPersonalizedRoadmap(
            {
                role: 'parent',
                ageGroup: '15_16',
                goalId: 'entrepreneurship',
                learningStyle: 'product',
                completed: true,
                fullName: 'سارا رضایی',
                phone: '09123456789',
                isRegistered: true,
            },
            testWebinars,
            mockProducts,
            mockCourses,
            mockServicesList
        );
        assert.ok(registeredRoadmap.coachAdvice.includes('سارا رضایی عزیز'));
    });

    it('preserves wizard answers temporarily and transitions to syncedToDb after final registration', () => {
        const step1 = createTemporaryWizardDraft(
            { role: 'parent', lastStep: 2 },
            DEFAULT_DISCOVERY_PROFILE,
            '2026-11-11T08:00:00.000Z'
        );
        assert.equal(step1.role, 'parent');
        assert.equal(step1.syncedToDb, false);
        assert.equal(step1.lastStep, 2);

        const step4 = createTemporaryWizardDraft(
            { ageGroup: '12_14', goalId: 'planning', learningStyle: 'product', lastStep: 5 },
            step1,
            '2026-11-11T08:01:00.000Z'
        );
        assert.equal(step4.ageGroup, '12_14');
        assert.equal(step4.goalId, 'planning');
        assert.equal(step4.learningStyle, 'product');
        assert.equal(step4.syncedToDb, false);

        const dbPayload = buildWizardDatabasePayload(step4, 'سارا رضایی', '۰۹۱۲۳۴۵۶۷۸۹');
        assert.equal(dbPayload.source, 'discovery_wizard');
        assert.equal(dbPayload.fullName, 'سارا رضایی');
        assert.equal(dbPayload.phone, '09123456789');
        assert.equal(dbPayload.role, 'parent');
        assert.equal(dbPayload.ageGroup, '12_14');
        assert.equal(dbPayload.goalId, 'planning');
        assert.equal(dbPayload.learningStyle, 'product');

        const synced = markWizardDraftSyncedToDb(
            step4,
            'سارا رضایی',
            '۰۹۱۲۳۴۵۶۷۸۹',
            '2026-11-11T08:02:00.000Z'
        );
        assert.equal(synced.isRegistered, true);
        assert.equal(synced.syncedToDb, true);
        assert.equal(synced.syncedAt, '2026-11-11T08:02:00.000Z');
        assert.equal(synced.phone, '09123456789');

        // Modifying an answer later marks it as unsynced again until saved
        const edited = createTemporaryWizardDraft({ goalId: 'entrepreneurship' }, synced);
        assert.equal(edited.syncedToDb, false);
    });

    it('normalizes and validates 6-digit OTP verification codes accurately', () => {
        assert.equal(normalizeOtpCode('۱۲۳۴۵۶'), '123456');
        assert.equal(validateOtpCodeFormat('۱۲۳۴۵').valid, false);
        assert.equal(validateOtpCodeFormat('۱۲۳۴۵۶').valid, true);
        assert.equal(validateOtpCodeFormat('۱۲۳۴۵۶').normalizedCode, '123456');
    });

    it('sequences the 3-act cinema story prologue and transitions to wizard questions after Act 3', () => {
        assert.equal(CINEMA_STORY_ACTS.length, 3);
        assert.deepEqual(advanceCinemaStoryAct(1), {
            nextAct: 2,
            shouldEnterQuestions: false,
        });
        assert.deepEqual(advanceCinemaStoryAct(2), {
            nextAct: 3,
            shouldEnterQuestions: false,
        });
        assert.deepEqual(advanceCinemaStoryAct(3), {
            nextAct: 3,
            shouldEnterQuestions: true,
        });
        assert.equal(getCinemaActForWizardStep(1).id, 1);
        assert.equal(getCinemaActForWizardStep(3).id, 2);
        assert.equal(getCinemaActForWizardStep(5).id, 3);
    });

    it('computes 6-axis Recharts radar data tailored to goalId and increases scores as roadmap steps complete', () => {
        const talentProfile = {
            ...DEFAULT_DISCOVERY_PROFILE,
            goalId: 'talent' as const,
            ageGroup: '15_16' as const,
            learningStyle: 'webinar' as const,
        };

        const radarStep1 = buildRoadmapRadarData(talentProfile, [1]);
        const radarAllSteps = buildRoadmapRadarData(talentProfile, [1, 2, 3]);

        assert.equal(radarStep1.length, 6);
        const talentAxisStep1 = radarStep1.find((m) => m.axisId === 'talent');
        const talentAxisAll = radarAllSteps.find((m) => m.axisId === 'talent');

        assert.ok(talentAxisStep1);
        assert.ok(talentAxisAll);
        assert.equal(talentAxisStep1.isPrimaryAxis, true);
        assert.ok(talentAxisAll.currentScore > talentAxisStep1.currentScore);
        assert.ok(talentAxisAll.currentScore <= talentAxisAll.targetScore);

        const summary1 = calculateOverallRoadmapProgress(radarStep1);
        const summaryAll = calculateOverallRoadmapProgress(radarAllSteps);
        assert.ok(summaryAll.averageCurrent > summary1.averageCurrent);
        assert.equal(summary1.dominantAxis.axisId, 'talent');

        // Switching goalId to entrepreneurship shifts the primary axis and dominant score
        const entrepreneurshipRadar = buildRoadmapRadarData(
            { ...talentProfile, goalId: 'entrepreneurship' },
            [1]
        );
        const entSummary = calculateOverallRoadmapProgress(entrepreneurshipRadar);
        assert.equal(entSummary.dominantAxis.axisId, 'entrepreneurship');
    });

    it('choreographs theater curtain reveal phases before showing the login form', () => {
        const closed = getTheaterRevealConfig('curtains_closed');
        const parting = getTheaterRevealConfig('curtains_parting');
        const revealed = getTheaterRevealConfig('login_revealed');

        assert.equal(closed.curtainOffsetPercent, 0);
        assert.equal(closed.loginStageOpacity, 0);
        assert.ok(parting.curtainOffsetPercent > closed.curtainOffsetPercent);
        assert.equal(revealed.loginStageOpacity, 1);

        assert.deepEqual(resolveTheaterSequenceForStep(1, false), {
            isLoginStageVisible: false,
            targetPhase: 'spotlight_ignited',
        });
        assert.deepEqual(resolveTheaterSequenceForStep(5, false), {
            isLoginStageVisible: true,
            targetPhase: 'login_revealed',
        });
        assert.deepEqual(resolveTheaterSequenceForStep(1, true), {
            isLoginStageVisible: true,
            targetPhase: 'login_revealed',
        });
    });
});


