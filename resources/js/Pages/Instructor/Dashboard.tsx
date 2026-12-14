import { Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    BookOpen,
    CalendarCheck2,
    CheckCircle2,
    ClipboardList,
    FilePlus2,
    GraduationCap,
    Paperclip,
    Save,
    Users,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import ProfessionalLayout from '@/Layouts/ProfessionalLayout';
import {
    ATTENDANCE_STATUS_META,
    type AttendanceRecord,
    type AttendanceStatus,
    type CurriculumStage,
} from '@/lib/curriculum';
import { formatNumber } from '@/lib/format';
import type { PageProps } from '@/types';

interface InstructorCourse {
    id: number;
    title: string;
    slug: string;
    thumbnail?: string | null;
    is_published: boolean;
    students_count: number;
    lessons_count: number;
    enrollments_count: number;
}
interface Learner {
    id: number;
    name?: string;
    phone?: string;
    grade?: string;
    course?: string;
    progress_percent: number;
    attendance_rate?: number;
    status: string;
}
interface SubmissionItem {
    id: number;
    student?: string;
    student_id?: number;
    stage_number?: number;
    title?: string;
    course?: string;
    content?: string | null;
    attachment_meta?: {
        fileName: string;
        fileSizeKb: number;
        mimeType: string;
    } | null;
    attachment_url?: string | null;
    status: string;
    score?: number | null;
    max_score: number;
    feedback?: string | null;
    submitted_at?: string | null;
    is_demo_data?: boolean;
}

export default function InstructorDashboard() {
    const {
        profile,
        stats,
        courses,
        stages = [],
        learners,
        submissions = [],
        attendance_records = [],
    } = usePage<
        PageProps & {
            profile: {
                name: string;
                avatar?: string | null;
                bio?: string | null;
                instructor?: { specialty?: string | null; experience_years?: number | null } | null;
            };
            stats: {
                courses: number;
                published_courses: number;
                learners: number;
                lessons: number;
                pending_submissions?: number;
            };
            courses: InstructorCourse[];
            stages?: CurriculumStage[];
            learners: Learner[];
            submissions?: SubmissionItem[];
            attendance_records?: AttendanceRecord[];
        }
    >().props;

    // 1. Stage / Session / Assignment Editor state
    const [selectedStageNum, setSelectedStageNum] = useState<number>(stages[0]?.stageNumber ?? 1);
    const activeStage = stages.find((s) => s.stageNumber === selectedStageNum) ?? stages[0];
    const [stageEdits, setStageEdits] = useState<
        Record<
            number,
            {
                title: string;
                goal: string;
                deliverable: string;
                session_title: string;
                mode: string;
                date_label: string;
                time_label: string;
                location_or_platform: string;
                join_url: string;
                recording_url: string;
                activity_title: string;
                assign_title: string;
                assign_desc: string;
                assign_max: string;
                assign_due: string;
            }
        >
    >({});

    const currentEdit = activeStage
        ? stageEdits[activeStage.stageNumber] ?? {
              title: activeStage.title,
              goal: activeStage.goal,
              deliverable: activeStage.deliverable,
              session_title: activeStage.sessions[0]?.title ?? '',
              mode: activeStage.sessions[0]?.mode ?? 'in_person',
              date_label: activeStage.sessions[0]?.dateLabel ?? '',
              time_label: activeStage.sessions[0]?.timeLabel ?? '',
              location_or_platform: activeStage.sessions[0]?.locationOrPlatform ?? '',
              join_url: activeStage.sessions[0]?.joinUrl ?? '',
              recording_url: activeStage.sessions[0]?.recordingUrl ?? '',
              activity_title: activeStage.activities[0]?.title ?? '',
              assign_title: activeStage.assignment.title,
              assign_desc: activeStage.assignment.description,
              assign_max: String(activeStage.assignment.maxScore),
              assign_due: activeStage.assignment.dueDateLabel,
          }
        : null;

    const patchStageField = (key: string, value: string) => {
        if (!activeStage || !currentEdit) return;
        setStageEdits((prev) => ({
            ...prev,
            [activeStage.stageNumber]: { ...currentEdit, [key]: value },
        }));
    };

    const saveStageLesson = () => {
        if (!activeStage || !currentEdit) return;
        router.post(
            `/panel/instructor/stages/${activeStage.stageNumber}/lesson`,
            {
                title: currentEdit.title,
                goal: currentEdit.goal,
                deliverable: currentEdit.deliverable,
                session_title: currentEdit.session_title,
                mode: currentEdit.mode,
                date_label: currentEdit.date_label,
                time_label: currentEdit.time_label,
                location_or_platform: currentEdit.location_or_platform,
                join_url: currentEdit.join_url,
                recording_url: currentEdit.recording_url,
                activity_title: currentEdit.activity_title,
            },
            { preserveScroll: true }
        );
    };

    const saveStageAssignment = () => {
        if (!activeStage || !currentEdit) return;
        router.post(
            `/panel/instructor/stages/${activeStage.stageNumber}/assignment`,
            {
                title: currentEdit.assign_title,
                description: currentEdit.assign_desc,
                max_score: Number(currentEdit.assign_max) || 100,
                due_label: currentEdit.assign_due,
            },
            { preserveScroll: true }
        );
    };

    // 2. Submission grading state
    const [scores, setScores] = useState<Record<number, string>>({});
    const [feedbacks, setFeedbacks] = useState<Record<number, string>>({});
    const gradeSubmission = (sub: SubmissionItem) => {
        const rawScore = scores[sub.id] ?? (sub.score !== null && sub.score !== undefined ? String(sub.score) : '95');
        const rawFeedback = feedbacks[sub.id] ?? sub.feedback ?? 'بسیار عالی و دقیق انجام شده است.';
        router.post(
            `/panel/instructor/submissions/${sub.id}/grade`,
            {
                score: Number(rawScore),
                feedback: rawFeedback,
            },
            { preserveScroll: true }
        );
    };

    // 3. Four-status Attendance roll-call state
    const [attStudentId, setAttStudentId] = useState<number>(learners[0]?.id ?? 1);
    const [attStageNum, setAttStageNum] = useState<number>(stages[0]?.stageNumber ?? 1);
    const [attStatus, setAttStatus] = useState<AttendanceStatus>('present_in_person');
    const [attDateLabel, setAttDateLabel] = useState<string>('به‌زودی اعلام می‌شود');
    const [attNote, setAttNote] = useState<string>('');

    const submitAttendance = (e: React.FormEvent) => {
        e.preventDefault();
        const st = stages.find((s) => s.stageNumber === attStageNum);
        router.post(
            '/panel/instructor/attendance',
            {
                student_id: attStudentId,
                stage_number: attStageNum,
                session_title: st?.sessions[0]?.title || `جلسه مرحله ${attStageNum}`,
                date_label: attDateLabel,
                status: attStatus,
                note: attNote,
            },
            {
                preserveScroll: true,
                onSuccess: () => setAttNote(''),
            }
        );
    };

    return (
        <ProfessionalLayout role="instructor">
            <div className="mx-auto flex max-w-7xl flex-col gap-7">
                <section className="relative overflow-hidden rounded-[2rem] bg-deep-gradient p-7 text-white shadow-lift md:p-9">
                    <div className="pointer-events-none absolute -left-20 -top-20 size-72 rounded-full bg-brand-400/20 blur-3xl" />
                    <div className="relative flex flex-wrap items-end justify-between gap-6">
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-bold text-brand-200">
                                    استودیو مدرس · دورهٔ «طراحی آینده نوجوان»
                                </span>
                                <span className="rounded-lg bg-amber-400/20 px-2 py-0.5 text-[10px] font-black text-amber-200">
                                    حالت نمایشی (نمونهٔ نمایشی)
                                </span>
                            </div>
                            <h2 className="mt-3 text-3xl font-black">
                                سلام {profile.name}، مدیریت مراحل ۱۲گانه، خروجی‌ها و حضور و غیاب
                            </h2>
                            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/65">
                                سرفصل‌های ۱۲ مرحله، خروجی‌های ارسالی نوجوانان (۱۳ تا ۲۰ سال) و حضور و غیاب چهاروضعیتی را از اینجا مدیریت کنید.
                            </p>
                        </div>
                        <Link
                            href="/admin/courses"
                            className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-black text-deep-green hover:bg-brand-100"
                        >
                            <FilePlus2 className="size-4" /> مدیریت دورهٔ واحد
                        </Link>
                    </div>
                </section>

                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                    {[
                        { label: 'دوره‌ها', value: stats.courses, icon: BookOpen },
                        { label: 'دوره‌های منتشرشده', value: stats.published_courses, icon: CheckCircle2 },
                        { label: 'یادگیرندگان', value: stats.learners, icon: Users },
                        { label: 'مراحل برنامه', value: stats.lessons, icon: GraduationCap },
                        { label: 'تکلیف در انتظار تصحیح', value: stats.pending_submissions ?? 0, icon: ClipboardList },
                    ].map((item) => (
                        <div
                            key={item.label}
                            className="flex items-center gap-4 rounded-2xl border border-white/80 bg-white/80 p-5 shadow-soft"
                        >
                            <span className="panel-stat-icon">
                                <item.icon className="size-5" />
                            </span>
                            <div>
                                <strong className="block text-2xl font-black text-navy">
                                    {formatNumber(item.value)}
                                </strong>
                                <span className="text-xs font-bold text-navy/45">{item.label}</span>
                            </div>
                        </div>
                    ))}
                </section>

                {/* 1. 12-Stage Curriculum & Assignment Editor */}
                {stages.length > 0 && activeStage && currentEdit && (
                    <section id="stages" className="scroll-mt-24 rounded-3xl border border-white/80 bg-white/85 p-6 shadow-soft">
                        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-navy/5 pb-4">
                            <div>
                                <div className="dashboard-eyebrow">
                                    <span /> ویرایشگر ۱۲ مرحله و تکلیف
                                </div>
                                <h2 className="mt-2 text-xl font-black text-navy">
                                    تعریف و ویرایش جلسه، فعالیت و تکلیف مراحل
                                </h2>
                            </div>
                            <select
                                value={selectedStageNum}
                                onChange={(e) => setSelectedStageNum(Number(e.target.value))}
                                className="rounded-xl border border-navy/15 bg-white px-4 py-2.5 text-xs font-black text-navy"
                            >
                                {stages.map((st) => (
                                    <option key={st.stageNumber} value={st.stageNumber}>
                                        مرحله {st.stageNumber}: {st.title} (فاز {st.phaseNumber})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="mt-5 grid gap-6 lg:grid-cols-2">
                            <div className="space-y-3 rounded-2xl border border-navy/8 bg-soft-gray/35 p-4">
                                <h3 className="text-sm font-black text-navy">مشخصات مرحله و جلسه</h3>
                                <div>
                                    <label className="mb-1 block text-xs font-bold text-navy/65">عنوان مرحله</label>
                                    <input
                                        value={currentEdit.title}
                                        onChange={(e) => patchStageField('title', e.target.value)}
                                        className="w-full rounded-xl border border-navy/10 bg-white px-3 py-2 text-xs font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-bold text-navy/65">هدف کوتاه مرحله</label>
                                    <input
                                        value={currentEdit.goal}
                                        onChange={(e) => patchStageField('goal', e.target.value)}
                                        className="w-full rounded-xl border border-navy/10 bg-white px-3 py-2 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-bold text-navy/65">عنوان جلسه</label>
                                    <input
                                        value={currentEdit.session_title}
                                        onChange={(e) => patchStageField('session_title', e.target.value)}
                                        className="w-full rounded-xl border border-navy/10 bg-white px-3 py-2 text-xs"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label className="mb-1 block text-xs font-bold text-navy/65">نوع برگزاری</label>
                                        <select
                                            value={currentEdit.mode}
                                            onChange={(e) => patchStageField('mode', e.target.value)}
                                            className="w-full rounded-xl border border-navy/10 bg-white px-3 py-2 text-xs"
                                        >
                                            <option value="in_person">کلاس حضوری</option>
                                            <option value="webinar">وبینار آنلاین</option>
                                            <option value="seminar">سمینار</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-bold text-navy/65">مکان / بستر</label>
                                        <input
                                            value={currentEdit.location_or_platform}
                                            onChange={(e) => patchStageField('location_or_platform', e.target.value)}
                                            className="w-full rounded-xl border border-navy/10 bg-white px-3 py-2 text-xs"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-bold text-navy/65">لینک ورود (آدرس آزمایشی)</label>
                                    <input
                                        dir="ltr"
                                        value={currentEdit.join_url}
                                        onChange={(e) => patchStageField('join_url', e.target.value)}
                                        className="w-full rounded-xl border border-navy/10 bg-white px-3 py-2 font-mono text-xs"
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={saveStageLesson}
                                    className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-black text-white hover:bg-brand-700 cursor-pointer"
                                >
                                    <Save className="size-3.5" /> ذخیره تغییرات مرحله و جلسه
                                </button>
                            </div>

                            <div className="space-y-3 rounded-2xl border border-navy/8 bg-soft-gray/35 p-4">
                                <h3 className="text-sm font-black text-navy">مشخصات تکلیف مرحله {activeStage.stageNumber}</h3>
                                <div>
                                    <label className="mb-1 block text-xs font-bold text-navy/65">عنوان تکلیف</label>
                                    <input
                                        value={currentEdit.assign_title}
                                        onChange={(e) => patchStageField('assign_title', e.target.value)}
                                        className="w-full rounded-xl border border-navy/10 bg-white px-3 py-2 text-xs font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-bold text-navy/65">شرح تکلیف</label>
                                    <textarea
                                        rows={3}
                                        value={currentEdit.assign_desc}
                                        onChange={(e) => patchStageField('assign_desc', e.target.value)}
                                        className="w-full rounded-xl border border-navy/10 bg-white px-3 py-2 text-xs"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label className="mb-1 block text-xs font-bold text-navy/65">حداکثر نمره</label>
                                        <input
                                            type="number"
                                            value={currentEdit.assign_max}
                                            onChange={(e) => patchStageField('assign_max', e.target.value)}
                                            className="w-full rounded-xl border border-navy/10 bg-white px-3 py-2 text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-bold text-navy/65">مهلت تحویل</label>
                                        <input
                                            value={currentEdit.assign_due}
                                            onChange={(e) => patchStageField('assign_due', e.target.value)}
                                            className="w-full rounded-xl border border-navy/10 bg-white px-3 py-2 text-xs"
                                        />
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={saveStageAssignment}
                                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-black text-white hover:bg-emerald-700 cursor-pointer"
                                >
                                    <Save className="size-3.5" /> ذخیره تنظیمات تکلیف
                                </button>
                            </div>
                        </div>
                    </section>
                )}

                {/* 2. Submissions & Grading */}
                <section id="submissions" className="scroll-mt-24 rounded-3xl border border-white/80 bg-white/85 p-6 shadow-soft">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <div className="dashboard-eyebrow">
                                <span /> بررسی و نمره‌دهی تکالیف
                            </div>
                            <h2 className="mt-2 text-xl font-black text-navy">تحویل‌های دانش‌آموزان</h2>
                        </div>
                        <ClipboardList className="size-5 text-brand-600" />
                    </div>

                    <div className="space-y-4">
                        {submissions.length > 0 ? (
                            submissions.map((sub) => (
                                <article
                                    key={sub.id}
                                    className="rounded-2xl border border-navy/10 bg-soft-gray/35 p-4"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-black text-sm text-navy">{sub.student}</span>
                                                <span
                                                    className={`rounded-lg px-2 py-0.5 text-[11px] font-black ${
                                                        sub.status === 'graded'
                                                            ? 'bg-emerald-100 text-emerald-700'
                                                            : 'bg-amber-100 text-amber-800'
                                                    }`}
                                                >
                                                    {sub.status === 'graded' ? 'تصحیح شده' : 'در انتظار تصحیح'}
                                                </span>
                                                {sub.stage_number && (
                                                    <span className="rounded-lg bg-brand-50 px-2 py-0.5 text-[11px] font-black text-brand-700">
                                                        مرحله {formatNumber(sub.stage_number)}
                                                    </span>
                                                )}
                                            </div>
                                            <h3 className="mt-1 text-sm font-bold text-navy/85">{sub.title}</h3>
                                            {sub.content && (
                                                <p className="mt-2 text-xs leading-6 text-navy/70">{sub.content}</p>
                                            )}
                                            {sub.attachment_meta && (
                                                <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-brand-700 ring-1 ring-navy/10">
                                                    <Paperclip className="size-3" />
                                                    <span>
                                                        {sub.attachment_meta.fileName} ({sub.attachment_meta.fileSizeKb} KB)
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                        <span className="text-[11px] font-bold text-navy/45">
                                            ثبت: {sub.submitted_at}
                                        </span>
                                    </div>

                                    <div className="mt-4 grid gap-3 border-t border-navy/5 pt-3 md:grid-cols-[8rem_1fr_auto]">
                                        <div>
                                            <label className="mb-1 block text-[11px] font-bold text-navy/60">
                                                نمره (از {sub.max_score})
                                            </label>
                                            <input
                                                type="number"
                                                min={0}
                                                max={sub.max_score}
                                                value={
                                                    scores[sub.id] ??
                                                    (sub.score !== null && sub.score !== undefined ? String(sub.score) : '')
                                                }
                                                placeholder="مثلاً 95"
                                                onChange={(e) =>
                                                    setScores((prev) => ({ ...prev, [sub.id]: e.target.value }))
                                                }
                                                className="w-full rounded-xl border border-navy/15 bg-white px-3 py-2 text-xs font-black"
                                            />
                                        </div>
                                        <div>
                                            <label className="mb-1 block text-[11px] font-bold text-navy/60">
                                                بازخورد مدرس
                                            </label>
                                            <input
                                                type="text"
                                                value={feedbacks[sub.id] ?? sub.feedback ?? ''}
                                                placeholder="بازخورد سازنده برای نوجوان..."
                                                onChange={(e) =>
                                                    setFeedbacks((prev) => ({ ...prev, [sub.id]: e.target.value }))
                                                }
                                                className="w-full rounded-xl border border-navy/15 bg-white px-3 py-2 text-xs"
                                            />
                                        </div>
                                        <div className="flex items-end">
                                            <button
                                                type="button"
                                                onClick={() => gradeSubmission(sub)}
                                                className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-black text-white hover:bg-brand-700 cursor-pointer"
                                            >
                                                ثبت نمره و بازخورد
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            ))
                        ) : (
                            <p className="py-6 text-center text-sm text-navy/45">
                                هنوز تکلیفی ارسال نشده است.
                            </p>
                        )}
                    </div>
                </section>

                {/* 3. Four-Status Attendance Management */}
                <section id="attendance" className="scroll-mt-24 rounded-3xl border border-white/80 bg-white/85 p-6 shadow-soft">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <div className="dashboard-eyebrow">
                                <span /> حضور و غیاب چهاروضعیتی
                            </div>
                            <h2 className="mt-2 text-xl font-black text-navy">
                                ثبت حضور و غیاب (حضوری، آنلاین، تأخیر، غایب)
                            </h2>
                        </div>
                        <CalendarCheck2 className="size-5 text-brand-600" />
                    </div>

                    <form
                        onSubmit={submitAttendance}
                        className="grid gap-3 rounded-2xl border border-navy/10 bg-soft-gray/40 p-4 md:grid-cols-5"
                    >
                        <div>
                            <label className="mb-1 block text-[11px] font-bold text-navy/60">دانش‌آموز</label>
                            <select
                                value={attStudentId}
                                onChange={(e) => setAttStudentId(Number(e.target.value))}
                                className="w-full rounded-xl border border-navy/10 bg-white px-3 py-2 text-xs font-bold"
                            >
                                {learners.map((l) => (
                                    <option key={l.id} value={l.id}>
                                        {l.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 block text-[11px] font-bold text-navy/60">مرحله / جلسه</label>
                            <select
                                value={attStageNum}
                                onChange={(e) => setAttStageNum(Number(e.target.value))}
                                className="w-full rounded-xl border border-navy/10 bg-white px-3 py-2 text-xs font-bold"
                            >
                                {stages.map((st) => (
                                    <option key={st.stageNumber} value={st.stageNumber}>
                                        مرحله {st.stageNumber}: {st.title}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 block text-[11px] font-bold text-navy/60">وضعیت حضور</label>
                            <select
                                value={attStatus}
                                onChange={(e) => setAttStatus(e.target.value as AttendanceStatus)}
                                className="w-full rounded-xl border border-navy/10 bg-white px-3 py-2 text-xs font-bold"
                            >
                                <option value="present_in_person">حاضر حضوری</option>
                                <option value="present_online">حاضر آنلاین</option>
                                <option value="late">تأخیر</option>
                                <option value="absent">غایب</option>
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 block text-[11px] font-bold text-navy/60">تاریخ و یادداشت</label>
                            <div className="flex gap-1.5">
                                <input
                                    value={attDateLabel}
                                    onChange={(e) => setAttDateLabel(e.target.value)}
                                    placeholder="به‌زودی اعلام می‌شود"
                                    className="w-24 rounded-xl border border-navy/10 bg-white px-2.5 py-2 text-xs"
                                />
                                <input
                                    value={attNote}
                                    onChange={(e) => setAttNote(e.target.value)}
                                    placeholder="توضیح (اختیاری)"
                                    className="min-w-0 flex-1 rounded-xl border border-navy/10 bg-white px-2.5 py-2 text-xs"
                                />
                            </div>
                        </div>
                        <div className="flex items-end">
                            <button
                                type="submit"
                                className="w-full rounded-xl bg-brand-600 px-4 py-2 text-xs font-black text-white hover:bg-brand-700 cursor-pointer"
                            >
                                ثبت حضور و غیاب
                            </button>
                        </div>
                    </form>

                    {attendance_records.length > 0 && (
                        <div className="mt-4 overflow-x-auto rounded-2xl border border-navy/8">
                            <table className="w-full min-w-[36rem] text-right text-xs">
                                <thead className="bg-soft-gray/60 font-black text-navy/50">
                                    <tr>
                                        <th className="px-4 py-3">شناسه دانش‌آموز</th>
                                        <th className="px-4 py-3">جلسه</th>
                                        <th className="px-4 py-3">تاریخ</th>
                                        <th className="px-4 py-3">وضعیت</th>
                                        <th className="px-4 py-3">یادداشت</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {attendance_records.map((rec) => {
                                        const stName =
                                            learners.find((l) => l.id === rec.studentId)?.name ||
                                            `دانش‌آموز #${rec.studentId}`;
                                        const meta = ATTENDANCE_STATUS_META[rec.status];
                                        return (
                                            <tr key={rec.id} className="border-t border-navy/5">
                                                <td className="px-4 py-3 font-black text-navy">{stName}</td>
                                                <td className="px-4 py-3 text-navy/75">{rec.sessionTitle}</td>
                                                <td className="px-4 py-3 text-navy/60">{rec.dateLabel}</td>
                                                <td className="px-4 py-3">
                                                    <span className={`inline-flex rounded-lg px-2 py-0.5 text-[11px] font-black ${meta.badgeClass}`}>
                                                        {meta.label}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-navy/60">{rec.note || '—'}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                {/* Learners Table */}
                <section id="learners" className="scroll-mt-24">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <div className="dashboard-eyebrow">
                                <span /> دانش‌پذیران فعال
                            </div>
                            <h2 className="mt-2 text-xl font-black text-navy">وضعیت پیشرفت و حضور یادگیرندگان</h2>
                        </div>
                        <Users className="size-5 text-brand-600" />
                    </div>
                    <div className="overflow-x-auto rounded-2xl border border-white/80 bg-white/80 shadow-soft">
                        <table className="w-full min-w-[34rem] text-right text-sm">
                            <thead className="border-b border-navy/5 text-xs text-navy/40">
                                <tr>
                                    <th className="px-5 py-4">یادگیرنده</th>
                                    <th className="px-5 py-4">دوره</th>
                                    <th className="px-5 py-4">پیشرفت</th>
                                    <th className="px-5 py-4">نرخ حضور</th>
                                    <th className="px-5 py-4">وضعیت</th>
                                </tr>
                            </thead>
                            <tbody>
                                {learners.map((learner) => (
                                    <tr key={learner.id} className="border-b border-navy/5 last:border-0">
                                        <td className="px-5 py-4 font-black text-navy">{learner.name}</td>
                                        <td className="px-5 py-4 text-xs text-navy/55">{learner.course}</td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-24 overflow-hidden rounded-full bg-navy/5">
                                                    <span
                                                        className="block h-full rounded-full bg-brand-500"
                                                        style={{ width: `${learner.progress_percent}%` }}
                                                    />
                                                </div>
                                                <span className="text-xs font-black text-brand-700">
                                                    {formatNumber(learner.progress_percent)}٪
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 text-xs font-black text-navy/70">
                                            {formatNumber(learner.attendance_rate ?? 0)}٪
                                        </td>
                                        <td className="px-5 py-4 text-xs font-bold text-brand-700">
                                            {learner.status === 'completed' ? 'تکمیل شده' : 'فعال'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </ProfessionalLayout>
    );
}

InstructorDashboard.layout = (page: ReactNode) => page;
