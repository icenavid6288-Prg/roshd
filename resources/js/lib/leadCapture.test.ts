import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
    ASSESSMENT_TOPICS_BY_ROLE,
    CONTACT_DRY_RUN_AFTER_MESSAGE,
    CONTACT_DRY_RUN_BEFORE_NOTICE,
    LEAD_STATUS_OPTIONS,
    MAIN_CONCERN_OPTIONS,
    TEEN_AGE_RANGES,
    extractLeadAttribution,
    mapAgeRangeToDiscoveryGroup,
    mapConcernToSmartGoalId,
    maskIranPhone,
    normalizeLeadStatus,
    validateAssessmentLeadInput,
    validateLandingLeadInput,
} from './leadCapture';

describe('leadCapture — Parent CRM Lead Validation & Masking', () => {
    it('exposes exact teen age ranges, main concerns, and CRM statuses', () => {
        assert.deepEqual([...TEEN_AGE_RANGES], ['۱۳–۱۴', '۱۵–۱۷', '۱۸–۲۰']);
        assert.deepEqual(
            [...MAIN_CONCERN_OPTIONS],
            ['استعداد', 'اعتمادبه‌نفس', 'مهارت و ارتباط', 'مسیر تحصیلی/شغلی', 'تولید محتوا', 'کارآفرینی']
        );
        assert.deepEqual(
            LEAD_STATUS_OPTIONS.map((s) => s.value),
            ['new', 'contact_needed', 'consultation_booked', 'registered', 'archived']
        );
    });

    it('rejects empty parent name, invalid mobile phone, or invalid age range', () => {
        const res = validateLandingLeadInput({
            parentName: 'ا',
            phone: '0812345',
            teenAgeRange: '12_14',
            mainConcern: 'نامعتبر',
        });

        assert.equal(res.valid, false);
        assert.ok(res.errors.parentName);
        assert.ok(res.errors.phone);
        assert.ok(res.errors.teenAgeRange);
        assert.ok(res.errors.mainConcern);
    });

    it('normalizes Persian/Arabic digits and accepts valid parent lead submission without concern', () => {
        const res = validateLandingLeadInput({
            parentName: '  زهرا کریمی  ',
            phone: '۰۹۱۲-۳۴۵-۶۷۸۹',
            teenAgeRange: '۱۵–۱۷',
            mainConcern: '',
        });

        assert.equal(res.valid, true);
        assert.deepEqual(res.errors, {});
        assert.equal(res.normalized.parentName, 'زهرا کریمی');
        assert.equal(res.normalized.phone, '09123456789');
        assert.equal(res.normalized.teenAgeRange, '۱۵–۱۷');
        assert.equal(res.normalized.mainConcern, '');
    });

    it('masks Iranian mobile numbers cleanly in Persian or Latin digits', () => {
        assert.equal(maskIranPhone('09123456789'), '0912***6789');
        assert.equal(maskIranPhone('۰۹۳۵۱۲۳۴۵۶۷'), '0935***4567');
        assert.equal(maskIranPhone(''), '—');
    });

    it('normalizes legacy lead statuses into the 5 canonical CRM statuses', () => {
        assert.equal(normalizeLeadStatus('new'), 'new');
        assert.equal(normalizeLeadStatus('contacted'), 'contact_needed');
        assert.equal(normalizeLeadStatus('consultation'), 'consultation_booked');
        assert.equal(normalizeLeadStatus('customer'), 'registered');
        assert.equal(normalizeLeadStatus('archived'), 'archived');
    });

    it('maps age range and concern accurately to discovery defaults', () => {
        assert.equal(mapAgeRangeToDiscoveryGroup('۱۳–۱۴'), '13_14');
        assert.equal(mapAgeRangeToDiscoveryGroup('۱۸–۲۰'), '18_20');
        assert.equal(mapConcernToSmartGoalId('اعتمادبه‌نفس'), 'communication');
        assert.equal(mapConcernToSmartGoalId('کارآفرینی'), 'entrepreneurship');
        assert.equal(mapConcernToSmartGoalId('استعداد'), 'talent');
    });

    it('validates assessment request form fields including role-specific topic and consent', () => {
        assert.ok(ASSESSMENT_TOPICS_BY_ROLE.parent.length >= 3);
        assert.ok(ASSESSMENT_TOPICS_BY_ROLE.teen.length >= 3);

        const invalid = validateAssessmentLeadInput({
            name: 'ا',
            phone: '1234',
            requesterRole: 'other',
            teenAgeRange: 'invalid',
            topic: '',
            message: '',
            consent: false,
        });
        assert.equal(invalid.valid, false);
        assert.ok(invalid.errors.name);
        assert.ok(invalid.errors.phone);
        assert.ok(invalid.errors.requesterRole);
        assert.ok(invalid.errors.teenAgeRange);
        assert.ok(invalid.errors.topic);
        assert.ok(invalid.errors.consent);

        const valid = validateAssessmentLeadInput({
            name: '  والد متقاضی  ',
            phone: '۰۹۱۲-۱۱۱-۲۲۳۳',
            requesterRole: 'teen',
            teenAgeRange: '۱۵–۱۷',
            topic: ASSESSMENT_TOPICS_BY_ROLE.teen[0],
            message: 'نیازمند راهنمایی برای شروع مسیر',
            consent: true,
        });
        assert.equal(valid.valid, true);
        assert.deepEqual(valid.errors, {});
        assert.equal(valid.normalized.phone, '09121112233');
        assert.equal(valid.normalized.requesterRole, 'teen');

        const minimalValid = validateAssessmentLeadInput({
            name: 'متقاضی نمونه',
            phone: '09120000000',
            requesterRole: 'parent',
            teenAgeRange: '',
            topic: ASSESSMENT_TOPICS_BY_ROLE.parent[0],
            message: '',
            consent: true,
        });
        assert.equal(minimalValid.valid, true);
        assert.equal(minimalValid.normalized.teenAgeRange, '');
    });

    it('extracts and sanitizes UTM/source/ref attribution and enforces requireConsent', () => {
        const fromQuery = extractLeadAttribution('?utm_source=instagram&utm_medium=bio&utm_campaign=roshd<1>&ref=story_4');
        assert.deepEqual(fromQuery, {
            utm_source: 'instagram',
            utm_medium: 'bio',
            utm_campaign: 'roshd1',
            ref: 'story_4',
        });

        const noConsent = validateLandingLeadInput(
            {
                parentName: 'نام نمایشی',
                phone: '٠٩١٢٣٤٥٦٧٨٩',
                teenAgeRange: '۱۵–۱۷',
                consent: false,
            },
            { requireConsent: true }
        );
        assert.equal(noConsent.valid, false);
        assert.ok(noConsent.errors.consent);
        assert.equal(noConsent.normalized.phone, '09123456789');

        const withConsent = validateLandingLeadInput(
            {
                parentName: 'نام نمایشی',
                phone: '۰۹۱۲۳۴۵۶۷۸۹',
                teenAgeRange: '۱۵–۱۷',
                consent: true,
                source: 'instagram',
            },
            { requireConsent: true }
        );
        assert.equal(withConsent.valid, true);
        assert.equal(withConsent.normalized.attribution.source, 'instagram');
        assert.ok(CONTACT_DRY_RUN_BEFORE_NOTICE.includes('ذخیره نمی‌شود'));
        assert.ok(CONTACT_DRY_RUN_AFTER_MESSAGE.includes('ذخیره نشده'));
    });
});
