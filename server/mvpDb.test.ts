import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
    DEMO_SAMPLE_LEADS,
    bookLeadConsultationInDb,
    buildAdminLeadsProps,
    buildAdminOperationalProps,
    buildMansionBootstrapPayload,
    buildParentDashboardProps,
    buildProtectedCrmProps,
    buildStudentDashboardProps,
    createLandingLeadInDb,
    loadMvpDb,
    markAttendanceInDb,
    resetMvpDbCache,
    saveMvpDb,
    updateLeadStatusInDb,
} from './mvpDb';

function withTempDb(run: () => void) {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mvp-db-test-'));
    const dbFile = path.join(tmpDir, 'mvp-db.json');
    const prev = process.env.MVP_DB_PATH;
    process.env.MVP_DB_PATH = dbFile;
    resetMvpDbCache();
    try {
        run();
    } finally {
        resetMvpDbCache();
        if (prev === undefined) {
            delete process.env.MVP_DB_PATH;
        } else {
            process.env.MVP_DB_PATH = prev;
        }
        fs.rmSync(tmpDir, { recursive: true, force: true });
    }
}

test('MVP DB persists stage, attendance and submissions to JSON file across cache resets', () => {
    withTempDb(() => {
        const db = loadMvpDb();
        assert.equal(db.stages.length, 12);

        db.stages[1].title = 'من می‌توانم (ویرایش تست)';
        markAttendanceInDb(db, {
            studentId: 1,
            stageNumber: 3,
            sessionTitle: 'جلسه مرحله ۳',
            dateLabel: '۱۴۰۵/۰۲/۱۰',
            status: 'late',
            note: 'تست حضور و غیاب چهاروضعیتی',
            markedBy: 'مدرس تست',
        });
        saveMvpDb(db);

        resetMvpDbCache();
        const reloaded = loadMvpDb();
        assert.equal(reloaded.stages[1].title, 'من می‌توانم (ویرایش تست)');

        const studentProps = buildStudentDashboardProps(reloaded, 1);
        assert.equal(studentProps.attendance_summary.present_in_person, 1);
        assert.equal(studentProps.attendance_summary.present_online, 1);
        assert.equal(studentProps.attendance_summary.late, 1);
        assert.equal(studentProps.attendance_summary.absent, 0);
        assert.equal(studentProps.roadmap_stages.length, 12);
    });
});

test('Parent projection strictly omits confidential coach notes while preserving public summary', () => {
    withTempDb(() => {
        const db = loadMvpDb();
        const secretMarker = 'SECRET_COACH_ONLY_991';
        const publicMarker = 'PUBLIC_SUMMARY_882';

        db.coachingSessions[0].confidentialReport = secretMarker;
        db.coachingSessions[0].publicSummary = publicMarker;
        saveMvpDb(db);

        resetMvpDbCache();
        const reloaded = loadMvpDb();
        const parentProps = buildParentDashboardProps(reloaded, 1);
        const serialized = JSON.stringify(parentProps);

        assert.equal(serialized.includes(secretMarker), false);
        assert.equal(serialized.includes('confidentialReport'), false);
        assert.equal(serialized.includes('confidential_report'), false);
        assert.equal(serialized.includes(publicMarker), true);
        assert.equal(parentProps.child?.stages?.length, 12);
    });
});

test('Landing CRM lead capture, consultation booking, status update, and masked admin view persist cleanly without fake metrics', () => {
    withTempDb(() => {
        const db = loadMvpDb();

        // Invalid lead should be rejected
        const invalid = createLandingLeadInDb(db, {
            parentName: 'ا',
            phone: '1234',
            teenAgeRange: '۱۵–۱۷',
        });
        assert.equal(invalid.ok, false);

        // Valid parent lead creation
        const created = createLandingLeadInDb(db, {
            parentName: 'سارا محمدی تست',
            phone: '۰۹۱۲۳۴۵۶۷۸۰',
            teenAgeRange: '۱۵–۱۷',
            mainConcern: 'اعتمادبه‌نفس',
        });
        assert.equal(created.ok, true);
        if (!created.ok) return;
        assert.equal(created.lead.lead_source, 'landing_discovery');
        assert.equal(created.lead.status, 'new');
        assert.equal(created.lead.funnel, 'ارزیابی اولیه');

        // Book consultation
        const booked = bookLeadConsultationInDb(db, created.lead.id, {
            preferredSlot: 'دوشنبه · ساعت ۱۷:۰۰ تا ۱۹:۰۰',
            note: 'تماس ترجیحی عصر',
        });
        assert.equal(booked.ok, true);
        if (!booked.ok) return;
        assert.equal(booked.lead.status, 'consultation_booked');
        assert.equal(booked.lead.consultation_booking.serviceStatus, 'نیازمند اتصال سرویس');

        // Update status manually in admin
        const updated = updateLeadStatusInDb(db, created.lead.id, 'registered');
        assert.equal(updated.ok, true);

        // Reload from JSON file and inspect admin props
        resetMvpDbCache();
        const reloaded = loadMvpDb();
        const adminProps = buildAdminLeadsProps(reloaded);

        assert.equal(adminProps.stats.total, reloaded.leads.length);
        assert.equal(adminProps.stats.landing_discovery, 1);
        assert.equal(adminProps.stats.registered, 1);
        assert.equal(
            adminProps.conversionFunnel.some((stage) => stage.key === 'visits'),
            false
        );

        const row = adminProps.leads.data.find((l) => l.id === created.lead.id);
        assert.ok(row);
        assert.equal(row.masked_phone, '0912***6780');
        assert.equal(row.phone, '0912***6780');
        assert.equal(row.status, 'registered');
        assert.equal(row.lead_source, 'landing_discovery');
        assert.equal(row.funnel, 'ارزیابی اولیه');
    });
});

test('demoSampleOnly isolates persisted leads from Admin/CRM/Coach views and reports canonical Door 4 state', () => {
    withTempDb(() => {
        const db = loadMvpDb();
        db.leads.push({
            id: 7777,
            name: 'PERSISTED_PRIVATE_LEAD_MARKER',
            phone: '09129998877',
            status: 'new',
            source: 'website',
            created_at: 'امروز',
        });

        const adminLeads = buildAdminLeadsProps(db, {}, { demoSampleOnly: true });
        assert.equal(adminLeads.leads.data.length, DEMO_SAMPLE_LEADS.length);
        assert.equal(JSON.stringify(adminLeads).includes('PERSISTED_PRIVATE_LEAD_MARKER'), false);

        const adminOps = buildAdminOperationalProps(db, { demoSampleOnly: true });
        assert.equal(JSON.stringify(adminOps).includes('PERSISTED_PRIVATE_LEAD_MARKER'), false);

        const crmProps = buildProtectedCrmProps(db, true, { demoSampleOnly: true });
        assert.equal(JSON.stringify(crmProps).includes('PERSISTED_PRIVATE_LEAD_MARKER'), false);

        const bootstrap = buildMansionBootstrapPayload(db, 'admin', { demoSampleOnly: true });
        assert.equal(bootstrap.assessmentLeads.length, DEMO_SAMPLE_LEADS.length);
        assert.equal(JSON.stringify(bootstrap.assessmentLeads).includes('PERSISTED_PRIVATE_LEAD_MARKER'), false);

        const studentDash = buildStudentDashboardProps(db, 1);
        assert.equal(studentDash.program_progress.current_stage_number, 4);
        assert.equal(studentDash.program_progress.completed_stages, 3);
        assert.equal(studentDash.program_progress.overall_percent, 25);
        assert.equal(studentDash.assignments.every((a) => !String(a.title).includes('ثبت ۳ تجربه')), true);
    });
});

