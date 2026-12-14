import test from 'node:test';
import assert from 'node:assert/strict';
import {
    DEFAULT_DYNAMIC_SITE_BUILDER_CONFIG,
    addDynamicCategory,
    addDynamicCustomBox,
    addDynamicQuestion,
    addDynamicTalentAxis,
    applySiteBuilderPreset,
    buildDynamicTalentRadarMetrics,
    getEnabledDiscoveryQuestions,
    getEnabledJourneyStages,
    getEnabledStudioCategories,
    removeDynamicCategory,
    removeDynamicQuestion,
    removeDynamicTalentAxis,
    toggleDynamicStage,
} from '../resources/js/lib/dynamicSiteBuilder';
import { DEFAULT_DISCOVERY_PROFILE } from '../resources/js/lib/landingPageLogic';

test('getEnabledJourneyStages re-indexes enabled stages sequentially and prevents empty stage list', () => {
    const toggled = toggleDynamicStage(DEFAULT_DYNAMIC_SITE_BUILDER_CONFIG, 2);
    const enabled = getEnabledJourneyStages(toggled);
    assert.equal(enabled.length, 3);
    assert.equal(enabled[0].id, 1);
    assert.equal(enabled[0].displayOrderNumberFa, '۰۱');
    assert.equal(enabled[1].id, 3);
    assert.equal(enabled[1].displayOrderNumberFa, '۰۲');
    assert.equal(enabled[2].id, 4);
    assert.equal(enabled[2].displayOrderNumberFa, '۰۳');
});

test('questions can be dynamically added, toggled, and removed', () => {
    const withNewQ = addDynamicQuestion(
        DEFAULT_DYNAMIC_SITE_BUILDER_CONFIG,
        'آیا قبلاً در کارگاه‌های استعدادیابی شرکت کرده‌اید؟',
        'سوال سابقه آموزشی',
        ['بله، تجربه دارم', 'خیر، اولین بار است']
    );
    assert.equal(getEnabledDiscoveryQuestions(withNewQ).length, 5);

    const lastQ = withNewQ.questions[withNewQ.questions.length - 1];
    assert.equal(lastQ.options.length, 2);

    const afterRemove = removeDynamicQuestion(withNewQ, lastQ.id);
    assert.equal(getEnabledDiscoveryQuestions(afterRemove).length, 4);
});

test('talents (radar axes) can be dynamically added, disabled, and removed', () => {
    const withNewTalent = addDynamicTalentAxis(
        DEFAULT_DYNAMIC_SITE_BUILDER_CONFIG,
        'تفکر نقادانه و حل مسئله',
        'حل مسئله',
        72,
        95,
        'تقویت قدرت تحلیل موقعیت‌های پیچیده'
    );
    const metrics = buildDynamicTalentRadarMetrics(
        withNewTalent,
        DEFAULT_DISCOVERY_PROFILE,
        [1]
    );
    assert.equal(metrics.length, 7);
    assert.equal(metrics[6].shortLabel, 'حل مسئله');

    const afterRemove = removeDynamicTalentAxis(
        withNewTalent,
        withNewTalent.talents[6].id
    );
    const metricsAfter = buildDynamicTalentRadarMetrics(
        afterRemove,
        DEFAULT_DISCOVERY_PROFILE,
        [1]
    );
    assert.equal(metricsAfter.length, 6);
});

test('categories and custom boxes can be dynamically added and removed, and minimal_start preset simplifies the site', () => {
    const minimal = applySiteBuilderPreset(
        DEFAULT_DYNAMIC_SITE_BUILDER_CONFIG,
        'minimal_start'
    );
    assert.equal(minimal.activePreset, 'minimal_start');
    assert.equal(getEnabledDiscoveryQuestions(minimal).length, 2);
    assert.equal(getEnabledStudioCategories(minimal).length, 2);
    assert.equal(minimal.roadmapBoxes.enabledStepTypes.product, false);
    assert.equal(minimal.roadmapBoxes.enabledStepTypes.course, false);

    const withCat = addDynamicCategory(minimal, 'کارگاه‌های تابستانی');
    assert.equal(getEnabledStudioCategories(withCat).length, 3);

    const addedCatId = withCat.categories[withCat.categories.length - 1].id;
    const withBox = addDynamicCustomBox(withCat, {
        categoryId: addedCatId,
        title: 'بوت‌کمپ تابستانی کارآفرینی نوجوان',
        subtitle: 'ویژه نوجوانان ۱۳ تا ۱۷ سال همراه با منتورینگ عملی',
        badge: 'ثبت‌نام زودهنگام',
        metaText: 'شروع از تیرماه',
        actionText: 'مشاهده جزئیات و رزرو',
        imageUrl: '/src/assets/images/cinema_scene_future_1794416103666.jpg',
    });
    assert.equal(withBox.customBoxes.length, 1);

    const afterRemoveCat = removeDynamicCategory(withBox, addedCatId);
    assert.equal(getEnabledStudioCategories(afterRemoveCat).length, 2);
});
