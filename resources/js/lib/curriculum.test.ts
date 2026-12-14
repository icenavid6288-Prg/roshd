import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
    ATTENDANCE_STATUS_META,
    CANONICAL_DEMO_DOOR_STATE,
    CURRICULUM_PHASES,
    CURRICULUM_STAGES,
    PROGRAM_AGE_RANGE,
    buildUnifiedSchedule,
    computeAttendanceSummary,
    computeProgramProgress,
    computeStageProgress,
    createCanonicalDemoStudentSnapshot,
    projectChildReportForParent,
} from './curriculum';

describe('curriculum — 6 Phases, 12 Stages, Ages 13-20, Attendance & Parent Isolation', () => {
    it('defines exactly 6 phases and 12 stages with exact Persian titles and age 13-20 target', () => {
        assert.equal(PROGRAM_AGE_RANGE, '۱۳ تا ۲۰ سال');
        assert.equal(CURRICULUM_PHASES.length, 6);
        assert.equal(CURRICULUM_STAGES.length, 12);

        const expectedTitles = [
            'من کی هستم؟',
            'من می‌توانم',
            'من خودم را مدیریت می‌کنم',
            'ارتباط با دیگران',
            'صدای من و ارائه',
            'حل مسئله و کار تیمی',
            'دنیای دیجیتال و هوش مصنوعی',
            'کشف مسیر تحصیلی و شغلی',
            'کشف مسئله واقعی',
            'خلق ارزش و محصول آزمایشی',
            'پروژه کارآفرینی نوجوان',
            'پرونده آینده و برنامه قدم بعدی',
        ];
        assert.deepEqual(
            CURRICULUM_STAGES.map((s) => s.title),
            expectedTitles
        );

        for (const stage of CURRICULUM_STAGES) {
            assert.ok(stage.goal.length > 5);
            assert.ok(stage.deliverable.length > 5);
            assert.ok(stage.sessions.length >= 1);
            assert.ok(stage.activities.length >= 1);
            assert.ok(stage.assignment.title.length > 3);
            assert.ok(stage.quiz.questions.length >= 1);
            assert.equal(stage.sessions[0].isDemoUrl, true);
        }
    });

    it('calculates stage and overall progress strictly from completed sessions, activities, assignments, and quizzes', () => {
        const s1 = CURRICULUM_STAGES[0];
        const empty = computeStageProgress(s1, {
            completedSessionIds: [],
            completedActivityIds: [],
            submittedAssignmentIds: [],
            passedQuizIds: [],
        });
        assert.equal(empty.progressPercent, 0);
        assert.equal(empty.status, 'not_started');

        const half = computeStageProgress(s1, {
            completedSessionIds: [s1.sessions[0].id],
            completedActivityIds: [s1.activities[0].id],
            submittedAssignmentIds: [],
            passedQuizIds: [],
        });
        assert.equal(half.progressPercent, 50);
        assert.equal(half.status, 'in_progress');

        const full = computeStageProgress(s1, {
            completedSessionIds: [s1.sessions[0].id],
            completedActivityIds: [s1.activities[0].id],
            submittedAssignmentIds: [s1.assignment.id],
            passedQuizIds: [s1.quiz.id],
        });
        assert.equal(full.progressPercent, 100);
        assert.equal(full.status, 'completed');

        const program = computeProgramProgress(CURRICULUM_STAGES, {
            completedSessionIds: [s1.sessions[0].id],
            completedActivityIds: [s1.activities[0].id],
            submittedAssignmentIds: [s1.assignment.id],
            passedQuizIds: [s1.quiz.id],
        });
        assert.equal(program.completedStagesCount, 1);
        assert.equal(program.currentStageNumber, 2);
        assert.equal(program.overallPercent, Math.round((4 / 48) * 100));
    });

    it('aggregates all 4 attendance statuses accurately', () => {
        assert.equal(ATTENDANCE_STATUS_META.present_in_person.label, 'حاضر حضوری');
        assert.equal(ATTENDANCE_STATUS_META.present_online.label, 'حاضر آنلاین');
        assert.equal(ATTENDANCE_STATUS_META.late.label, 'تأخیر');
        assert.equal(ATTENDANCE_STATUS_META.absent.label, 'غایب');

        const summary = computeAttendanceSummary([
            { id: 1, studentId: 1, sessionTitle: 'جلسه ۱', dateLabel: '۱۴۰۵/۰۲/۰۲', status: 'present_in_person' },
            { id: 2, studentId: 1, sessionTitle: 'جلسه ۲', dateLabel: '۱۴۰۵/۰۲/۰۴', status: 'present_online' },
            { id: 3, studentId: 1, sessionTitle: 'جلسه ۳', dateLabel: '۱۴۰۵/۰۲/۰۹', status: 'late' },
            { id: 4, studentId: 1, sessionTitle: 'جلسه ۴', dateLabel: '۱۴۰۵/۰۲/۱۱', status: 'absent' },
        ]);
        assert.equal(summary.total, 4);
        assert.equal(summary.present_in_person, 1);
        assert.equal(summary.present_online, 1);
        assert.equal(summary.late, 1);
        assert.equal(summary.absent, 1);
        assert.equal(summary.attendanceRate, 69);
    });

    it('builds unified student schedule combining classes, webinars, seminars, assignments, and coaching', () => {
        const schedule = buildUnifiedSchedule({
            stages: CURRICULUM_STAGES,
            coachingSessions: [
                {
                    id: 99,
                    title: 'جلسه کوچینگ آزمایشی',
                    scheduledAt: '۱۴۰۵/۰۲/۰۵',
                    isoDate: '2026-04-25T15:00:00Z',
                    coachName: 'دکتر بیدی',
                    mode: 'online',
                    meetingLink: '#demo-coaching-99',
                    status: 'confirmed',
                },
            ],
        });
        assert.ok(schedule.some((i) => i.type === 'in_person_class'));
        assert.ok(schedule.some((i) => i.type === 'webinar'));
        assert.ok(schedule.some((i) => i.type === 'seminar'));
        assert.ok(schedule.some((i) => i.type === 'assignment_deadline'));
        assert.ok(schedule.some((i) => i.type === 'coaching'));
    });

    it('strictly omits confidential coach notes when projecting child report for Parent role', () => {
        const secretString = 'CONFIDENTIAL_SECRET_COACH_NOTE_XYZ';
        const progress = computeProgramProgress(CURRICULUM_STAGES, {
            completedSessionIds: [],
            completedActivityIds: [],
            submittedAssignmentIds: [],
            passedQuizIds: [],
        });
        const report = projectChildReportForParent({
            student: { id: 1, name: 'نوید محمدی', grade: 'پایه یازدهم', age: 16 },
            stages: progress.stages,
            overallPercent: progress.overallPercent,
            attendanceRecords: [],
            assignments: [],
            quizzes: [],
            coachingSessions: [
                {
                    id: 1,
                    coachName: 'دکتر بیدی',
                    scheduledAt: '۱۴۰۵/۰۲/۰۵',
                    durationMinutes: 60,
                    status: 'completed',
                    publicSummary: 'گزارش عمومی قابل مشاهده برای والدین',
                    confidentialReport: secretString,
                    confidential_report: secretString,
                    report: secretString,
                },
            ],
            goals: [],
        });

        const serialized = JSON.stringify(report);
        assert.equal(serialized.includes(secretString), false);
        assert.equal(serialized.includes('confidential'), false);
        assert.equal(report.sessions[0].public_summary, 'گزارش عمومی قابل مشاهده برای والدین');
        assert.ok(Array.isArray(report.activity));
        assert.ok(Array.isArray(report.in_person_courses));
        assert.equal(report.in_person_courses.length, 1);
        assert.ok(Array.isArray(report.courses));
        assert.equal(report.courses.length, 1);
    });

    it('keeps canonical demo door state unified at Door 4 (Doors 1-3 completed, 3/12 = 25%)', () => {
        assert.equal(CANONICAL_DEMO_DOOR_STATE.completedStagesCount, 3);
        assert.equal(CANONICAL_DEMO_DOOR_STATE.currentStageNumber, 4);
        assert.equal(CANONICAL_DEMO_DOOR_STATE.overallPercent, 25);
        assert.equal(CANONICAL_DEMO_DOOR_STATE.currentDoor.title, 'ارتباط با دیگران');
        assert.equal(CANONICAL_DEMO_DOOR_STATE.progressSummaryLabel, '۳/۱۲ · ۲۵٪');

        const snap = createCanonicalDemoStudentSnapshot();
        const prog = computeProgramProgress(CURRICULUM_STAGES, snap);
        assert.equal(prog.completedStagesCount, 3);
        assert.equal(prog.currentStageNumber, 4);
        assert.equal(prog.overallPercent, 25);
        assert.equal(prog.stages[0].status, 'completed');
        assert.equal(prog.stages[1].status, 'completed');
        assert.equal(prog.stages[2].status, 'completed');
        assert.equal(prog.stages[3].stageNumber, prog.currentStageNumber);
        assert.equal(prog.stages[3].status, 'not_started');
    });
});
