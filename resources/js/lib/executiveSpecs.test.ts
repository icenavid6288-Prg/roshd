import assert from 'node:assert/strict';
import test from 'node:test';
import {
    buildPublicExecutiveProjection,
    createDefaultExecutiveSpecs,
    hydrateExecutiveSpecs,
    sanitizeCourseSlugAlias,
    sanitizeSafeExternalUrl,
    validateAndNormalizeExecutiveSpecs,
} from './executiveSpecs.js';
import { TBD_LABEL } from './mansionPhase2Content.js';

test('Default executive specs keep all fields empty/undecided and all visibility toggles OFF', () => {
    const defaults = createDefaultExecutiveSpecs();
    assert.equal(defaults.tuitionToman, null);
    assert.equal(defaults.showTuition, false);
    assert.equal(defaults.capacityCount, null);
    assert.equal(defaults.showCapacity, false);
    assert.equal(defaults.assessmentMode, 'undecided');
    assert.equal(defaults.showAssessmentPricing, false);
    assert.equal(defaults.officialPhone, '');
    assert.equal(defaults.showOfficialPhone, false);
    assert.equal(defaults.instagramUrl, '');
    assert.equal(defaults.showInstagramUrl, false);

    const projection = buildPublicExecutiveProjection(defaults);
    assert.equal(projection.hasAnyFinalizedCourseSpec, false);
    assert.equal(projection.courseCards.length, 5);
    for (const card of projection.courseCards) {
        assert.equal(card.value, TBD_LABEL);
        assert.equal(card.isFinalized, false);
    }
    assert.equal(projection.assessmentPricing.isFinalized, false);
    assert.equal(projection.assessmentPricing.displayLabel, TBD_LABEL);
    assert.equal(projection.contactChannels.hasAnyActiveChannel, false);
    assert.equal(projection.contactChannels.phone, null);
    assert.equal(projection.contactChannels.instagramUrl, null);
});

test('Hidden visibility toggle still keeps public output strictly TBD/hidden even when draft value exists', () => {
    const res = validateAndNormalizeExecutiveSpecs({
        tuitionToman: '4500000',
        showTuition: false,
        capacityCount: 18,
        showCapacity: false,
        officialPhone: '02188990011',
        showOfficialPhone: false,
        instagramUrl: 'https://instagram.com/roshd_draft',
        showInstagramUrl: false,
        assessmentMode: 'paid',
        assessmentFeeToman: 350000,
        showAssessmentPricing: false,
    });
    assert.equal(res.ok, true);
    if (!res.ok) return;

    const projection = buildPublicExecutiveProjection(res.specs);
    assert.equal(projection.hasAnyFinalizedCourseSpec, false);
    assert.equal(projection.courseCards.find((c) => c.key === 'tuition')?.value, TBD_LABEL);
    assert.equal(projection.courseCards.find((c) => c.key === 'capacity')?.value, TBD_LABEL);
    assert.equal(projection.assessmentPricing.displayLabel, TBD_LABEL);
    assert.equal(projection.contactChannels.phone, null);
    assert.equal(projection.contactChannels.instagramUrl, null);
    assert.equal(projection.contactChannels.hasAnyActiveChannel, false);
});

test('Enabled visibility toggles project Persian-formatted values and accurate non-contradictory FAQ notice', () => {
    const res = validateAndNormalizeExecutiveSpecs({
        tuitionToman: '۴۵۰۰۰۰۰',
        showTuition: true,
        installmentNote: 'پرداخت در ۲ قسط',
        showInstallmentNote: true,
        capacityCount: '۱۸',
        showCapacity: true,
        durationLabel: '۶ ماه',
        showDuration: true,
        startScheduleNote: 'پاییز پیش‌رو',
        showStartSchedule: true,
        deliveryFormat: 'ترکیبی',
        showDeliveryFormat: true,
        locationOrPlatform: 'تهران + آنلاین',
        showLocationOrPlatform: true,
        assessmentMode: 'free',
        showAssessmentPricing: true,
        officialPhone: '021-88990011',
        showOfficialPhone: true,
        instagramUrl: 'https://instagram.com/roshd_center',
        showInstagramUrl: true,
        telegramUrl: 'https://t.me/roshd_center',
        showTelegramUrl: true,
        whatsappUrl: 'https://wa.me/989120000000',
        showWhatsappUrl: true,
    });
    assert.equal(res.ok, true);
    if (!res.ok) return;

    const projection = buildPublicExecutiveProjection(res.specs);
    assert.equal(projection.hasAllCourseSpecsFinalized, true);
    assert.equal(projection.courseCards.find((c) => c.key === 'tuition')?.value, '۴,۵۰۰,۰۰۰ تومان');
    assert.match(projection.courseCards.find((c) => c.key === 'tuition')?.note || '', /پرداخت در ۲ قسط/);
    assert.equal(projection.courseCards.find((c) => c.key === 'capacity')?.value, '۱۸ نفر');
    assert.equal(projection.courseCards.find((c) => c.key === 'format_and_location')?.value, 'ترکیبی · تهران + آنلاین');
    assert.equal(projection.assessmentPricing.isFinalized, true);
    assert.equal(projection.assessmentPricing.displayLabel, 'رایگان');
    assert.equal(projection.contactChannels.phone, '021-88990011');
    assert.equal(projection.contactChannels.phoneHref, 'tel:02188990011');
    assert.equal(projection.contactChannels.instagramUrl, 'https://instagram.com/roshd_center');
    assert.equal(projection.contactChannels.telegramUrl, 'https://t.me/roshd_center');
    assert.equal(projection.contactChannels.whatsappUrl, 'https://wa.me/989120000000');
    assert.doesNotMatch(projection.faqNoticeText, /هنوز نهایی نشده‌اند/);
});

test('Validation rejects negative numbers, non-numeric values, javascript URLs, and invalid phone numbers', () => {
    const res = validateAndNormalizeExecutiveSpecs({
        tuitionToman: '-50000',
        capacityCount: '-3',
        assessmentMode: 'paid',
        assessmentFeeToman: 0,
        officialPhone: '123',
        instagramUrl: 'javascript:alert(1)',
        telegramUrl: 'not-a-valid-url',
        whatsappUrl: 'ftp://example.com',
    });
    assert.equal(res.ok, false);
    if (res.ok) return;
    assert.ok(res.errors.tuitionToman);
    assert.ok(res.errors.capacityCount);
    assert.ok(res.errors.assessmentFeeToman);
    assert.ok(res.errors.officialPhone);
    assert.ok(res.errors.instagramUrl);
    assert.ok(res.errors.telegramUrl);
    assert.ok(res.errors.whatsappUrl);
});

test('sanitizeSafeExternalUrl blocks dangerous schemes and hydrateExecutiveSpecs safely handles missing data', () => {
    assert.equal(sanitizeSafeExternalUrl('javascript:alert(1)'), null);
    assert.equal(sanitizeSafeExternalUrl('data:text/html,<script>'), null);
    assert.equal(sanitizeSafeExternalUrl('https://instagram.com/test'), 'https://instagram.com/test');

    const hydrated = hydrateExecutiveSpecs(undefined);
    assert.deepEqual(hydrated, createDefaultExecutiveSpecs());

    assert.equal(sanitizeCourseSlugAlias('designing-teen-future'), 'designing-teen-future');
    assert.equal(sanitizeCourseSlugAlias('designing-teen-future-vip'), 'designing-teen-future-vip');
});
