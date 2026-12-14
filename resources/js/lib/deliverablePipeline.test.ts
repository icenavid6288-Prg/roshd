import assert from 'node:assert/strict';
import test from 'node:test';
import {
    ALLOWED_DELIVERABLE_EXTENSIONS,
    DELIVERABLE_STATUS_META,
    DEMO_DELIVERABLE_STORAGE_NOTICE,
    MAX_DELIVERABLE_FILE_BYTES,
    hasValidDeliverableMagicBytes,
    normalizeDeliverableStatus,
    normalizeSafeExternalUrl,
    projectDeliverablesForParent,
    summarizeDeliverablesForAdmin,
    validateDeliverableUploadInput,
} from './deliverablePipeline';

test('DEMO_DELIVERABLE_STORAGE_NOTICE exposes zero internal filesystem paths', () => {
    assert.equal(DEMO_DELIVERABLE_STORAGE_NOTICE.includes('storage/'), false);
    assert.equal(DEMO_DELIVERABLE_STORAGE_NOTICE.includes('mvp-db.json'), false);
    assert.equal(DEMO_DELIVERABLE_STORAGE_NOTICE.includes('demo-uploads'), false);
    assert.ok(DEMO_DELIVERABLE_STORAGE_NOTICE.includes('حالت نمایشی'));
});

test('normalizeDeliverableStatus maps raw statuses into unified 3-state model', () => {
    assert.equal(normalizeDeliverableStatus('submitted'), 'submitted');
    assert.equal(normalizeDeliverableStatus('in_review'), 'in_review');
    assert.equal(normalizeDeliverableStatus('reviewing'), 'in_review');
    assert.equal(normalizeDeliverableStatus('graded'), 'graded');
    assert.equal(normalizeDeliverableStatus('reviewed'), 'graded');
    assert.equal(normalizeDeliverableStatus(undefined), 'submitted');
    assert.equal(DELIVERABLE_STATUS_META.submitted.label, 'ارسال‌شده');
    assert.equal(DELIVERABLE_STATUS_META.in_review.label, 'در حال بررسی');
    assert.equal(DELIVERABLE_STATUS_META.graded.label, 'بازخورد داده‌شده');
});

test('normalizeSafeExternalUrl accepts http/https and rejects unsafe protocols', () => {
    assert.equal(normalizeSafeExternalUrl('https://roshd.ir/demo'), 'https://roshd.ir/demo');
    assert.equal(normalizeSafeExternalUrl('http://example.com/file'), 'http://example.com/file');
    assert.equal(normalizeSafeExternalUrl('javascript:alert(1)'), null);
    assert.equal(normalizeSafeExternalUrl('data:text/html,hi'), null);
    assert.equal(normalizeSafeExternalUrl('not-a-url'), null);
});

test('validateDeliverableUploadInput restricts uploads strictly to images and PDF and rejects zip/doc/docx/exe/oversized', () => {
    assert.deepEqual([...ALLOWED_DELIVERABLE_EXTENSIONS], ['.pdf', '.png', '.jpg', '.jpeg', '.webp']);

    const emptyRes = validateDeliverableUploadInput({
        title: 'آ',
        stageNumber: 15,
        content: '',
    });
    assert.equal(emptyRes.ok, false);
    assert.ok(emptyRes.errors.title);
    assert.ok(emptyRes.errors.stageNumber);
    assert.ok(emptyRes.errors.content);

    for (const disallowed of [
        { fileName: 'malware.exe', mimeType: 'application/x-msdownload' },
        { fileName: 'archive.zip', mimeType: 'application/zip' },
        { fileName: 'essay.docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
        { fileName: 'legacy.doc', mimeType: 'application/msword' },
        { fileName: 'script.sh', mimeType: 'text/x-shellscript' },
        { fileName: 'spoofed.pdf', mimeType: 'application/octet-stream' },
    ]) {
        const res = validateDeliverableUploadInput({
            title: 'پروژه آزمایشی من',
            stageNumber: 4,
            content: 'توضیح آزمایشی پروژه',
            file: {
                fileName: disallowed.fileName,
                fileSizeBytes: 1024,
                mimeType: disallowed.mimeType,
            },
        });
        assert.equal(res.ok, false, `Expected ${disallowed.fileName} (${disallowed.mimeType}) to be rejected`);
        assert.ok(res.errors.attachment?.includes('PNG'));
    }

    const oversizedRes = validateDeliverableUploadInput({
        title: 'فایل خیلی بزرگ',
        stageNumber: 2,
        file: {
            fileName: 'large.pdf',
            fileSizeBytes: MAX_DELIVERABLE_FILE_BYTES + 100,
            mimeType: 'application/pdf',
        },
    });
    assert.equal(oversizedRes.ok, false);
    assert.ok(oversizedRes.errors.attachment);

    const unsafeUrlRes = validateDeliverableUploadInput({
        title: 'لینک غیرمجاز',
        stageNumber: 3,
        externalUrl: 'javascript:alert(1)',
    });
    assert.equal(unsafeUrlRes.ok, false);
    assert.ok(unsafeUrlRes.errors.externalUrl);
});

test('hasValidDeliverableMagicBytes validates PDF, PNG, JPEG, WEBP headers and rejects spoofed bytes', () => {
    assert.equal(hasValidDeliverableMagicBytes('.pdf', new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31])), true);
    assert.equal(hasValidDeliverableMagicBytes('.png', new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), true);
    assert.equal(hasValidDeliverableMagicBytes('.jpg', new Uint8Array([0xff, 0xd8, 0xff, 0xe0])), true);
    assert.equal(hasValidDeliverableMagicBytes('.webp', new Uint8Array([0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50])), true);
    // ZIP PK header disguised as .pdf must fail
    assert.equal(hasValidDeliverableMagicBytes('.pdf', new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00])), false);
    // Plain text disguised as .png must fail
    assert.equal(hasValidDeliverableMagicBytes('.png', new Uint8Array([0x48, 0x65, 0x6c, 0x6c, 0x6f, 0x20, 0x77, 0x6f])), false);
});

test('validateDeliverableUploadInput accepts valid PNG/PDF upload and valid external link', () => {
    const fileValid = validateDeliverableUploadInput({
        title: 'خروجی طراحی پوستر درِ چهارم',
        stageNumber: 4,
        content: '',
        file: {
            fileName: 'poster-v1.png',
            fileSizeBytes: 2450,
            mimeType: 'image/png',
        },
    });
    assert.equal(fileValid.ok, true);
    assert.equal(fileValid.normalized?.stageNumber, 4);
    assert.equal(fileValid.normalized?.safeExtension, '.png');
    assert.ok(fileValid.normalized?.content.includes('poster-v1.png'));

    const pdfValid = validateDeliverableUploadInput({
        title: 'خروجی پی‌دی‌اف نمونه',
        stageNumber: 2,
        file: {
            fileName: 'fake-sample.pdf',
            fileSizeBytes: 1200,
            mimeType: 'application/pdf',
        },
    });
    assert.equal(pdfValid.ok, true);
    assert.equal(pdfValid.normalized?.safeExtension, '.pdf');

    const linkValid = validateDeliverableUploadInput({
        title: 'نمونه‌کار طراحی محصول',
        stageNumber: 6,
        externalUrl: 'https://roshd.ir/portfolio/sample',
    });
    assert.equal(linkValid.ok, true);
    assert.equal(linkValid.normalized?.externalUrl, 'https://roshd.ir/portfolio/sample');
});

test('summarizeDeliverablesForAdmin counts 3-state pipeline accurately', () => {
    const summary = summarizeDeliverablesForAdmin([
        { status: 'submitted' },
        { status: 'submitted' },
        { status: 'in_review' },
        { status: 'graded' },
        { status: 'reviewed' },
    ]);
    assert.deepEqual(summary, {
        total: 5,
        submittedCount: 2,
        inReviewCount: 1,
        gradedCount: 2,
    });
});

test('projectDeliverablesForParent omits numeric ranks/scores and preserves qualitative coach guidance', () => {
    const projected = projectDeliverablesForParent([
        {
            id: 42,
            stageNumber: 5,
            title: 'گزارش تجربهٔ اول',
            content: 'مصاحبه با دو نفر انجام شد.',
            submittedAt: '۱۴۰۴/۰۱/۲۰',
            status: 'graded',
            feedback: 'جمع‌بندی شفاف و دقیق بود.',
            nextStep: 'برای در ششم سه سؤال کوتاه بنویس.',
            attachmentMeta: {
                fileName: 'report.pdf',
                storedFileName: '42-report.pdf',
            },
            externalUrl: 'https://example.com/work',
            isDemoData: true,
        },
    ]);

    assert.equal(projected.length, 1);
    const item = projected[0];
    assert.equal(item.statusKey, 'graded');
    assert.equal(item.statusLabel, 'بازخورد داده‌شده');
    assert.equal(item.feedback, 'جمع‌بندی شفاف و دقیق بود.');
    assert.equal(item.nextStep, 'برای در ششم سه سؤال کوتاه بنویس.');
    assert.equal(item.attachmentUrl, '/api/submissions/42/attachment');
    assert.equal('grade' in item, false);
    assert.equal('rank' in item, false);
});
