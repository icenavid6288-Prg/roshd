import { Link, router, usePage } from '@inertiajs/react';
import {
    CheckCircle2,
    Crown,
    ExternalLink,
    Pencil,
    Save,
    SlidersHorizontal,
    Trash2,
    UserPlus,
    Users,
} from 'lucide-react';
import { GoalFocusIcon } from '@/Components/ui/StudioIcons';
import type { ReactNode } from 'react';
import { useState } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import type { CurriculumPhase, CurriculumStage } from '@/lib/curriculum';
import { toFa } from '@/lib/format';
import { sanitizeDemoPersonaLabel } from '@/lib/mansionDemoAuth';
import { MAIN_COURSE_TITLE } from '@/lib/mansionRooms';
import { useDynamicAppStore } from '@/lib/dynamicAppStore';
import { buildPublicExecutiveProjection } from '@/lib/executiveSpecs';
import { TBD_LABEL } from '@/lib/mansionPhase2Content';
import type { PageProps } from '@/types';

interface MvpStudentItem {
    id: number;
    name: string;
    phone: string;
    grade: string;
}

interface ParentLinkItem {
    id: number;
    parentId: number;
    studentId: number;
    relation: string;
    linkedAt: string;
}

export default function CoursesIndex() {
    const {
        mvpStages = [],
        mvpStudents = [],
        parentChildLinks = [],
        parentProfile,
        phases = [],
        public_executive_specs,
    } = usePage<
        PageProps & {
            mvpStages?: CurriculumStage[];
            mvpStudents?: MvpStudentItem[];
            parentChildLinks?: ParentLinkItem[];
            parentProfile?: { name: string };
            phases?: CurriculumPhase[];
        }
    >().props;

    const projection = public_executive_specs || buildPublicExecutiveProjection(null);
    const tuitionSummary = projection.courseCards.find((c) => c.key === 'tuition')?.value || TBD_LABEL;
    const finalizedCount = projection.finalizedCourseLabels.length;

    const { appState, updateAppState } = useDynamicAppStore();
    const { courses, vipConfig, courseItems, vipSessions, vipStudents } = appState;

    const [toast, setToast] = useState<string | null>(null);

    const [selectedStageNum, setSelectedStageNum] = useState<number>(
        mvpStages[0]?.stageNumber ?? 1
    );
    const activeStage =
        mvpStages.find((s) => s.stageNumber === selectedStageNum) ?? mvpStages[0];
    const [stageEdits, setStageEdits] = useState<
        Record<number, { title: string; goal: string; deliverable: string }>
    >({});
    const currentStageDraft = activeStage
        ? stageEdits[activeStage.stageNumber] ?? {
              title: activeStage.title,
              goal: activeStage.goal,
              deliverable: activeStage.deliverable,
          }
        : null;

    const [linkStudentId, setLinkStudentId] = useState<number>(mvpStudents[0]?.id ?? 1);
    const [linkRelation, setLinkRelation] = useState<string>('والد');

    const vipCourse =
        courses.find(
            (c) => c.is_vip || c.id === 100 || c.slug === 'designing-teen-future-vip'
        ) || courses[0];

    const saveStageQuickEdit = () => {
        if (!activeStage || !currentStageDraft) return;
        router.post(
            `/admin/curriculum/stages/${activeStage.stageNumber}`,
            currentStageDraft,
            { preserveScroll: true }
        );
    };

    const addParentLink = (e: React.FormEvent) => {
        e.preventDefault();
        router.post(
            '/admin/parent-links',
            { student_id: linkStudentId, relation: linkRelation },
            { preserveScroll: true }
        );
    };

    return (
        <div className="flex flex-col gap-6" dir="rtl">
            {toast && (
                <div className="flex items-center gap-2 rounded-2xl bg-emerald-900 px-4 py-3 text-xs font-bold text-white shadow-lg">
                    <CheckCircle2 className="size-4 text-emerald-300 shrink-0" />
                    <span>{toast}</span>
                </div>
            )}

            {/* Flagship VIP Course Command Card */}
            {vipCourse && (
                <section className="relative overflow-hidden rounded-[1.75rem] border border-[var(--site-border)] bg-[var(--site-surface)] p-6 text-[var(--site-text)] shadow-[var(--site-shadow-card)]">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="space-y-2.5 max-w-2xl">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--site-border)] bg-[var(--site-card)] px-3 py-1 text-[11px] font-black text-[var(--site-accent-ink)]">
                                    <Crown className="size-3.5" />
                                    <span>برنامه جامع رشد نوجوانان (۱۳ تا ۲۰ سال)</span>
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full border border-[var(--site-border)] bg-[var(--site-card)] px-2.5 py-1 text-[11px] font-bold text-[var(--site-primary-ink)]">
                                    <GoalFocusIcon className="size-3.5" />
                                    <span>{toFa(phases.length || 6)} فاز · {toFa(mvpStages.length || 12)} مرحله</span>
                                </span>
                                <span className="rounded-lg bg-amber-100 px-2 py-0.5 text-[10px] font-black text-amber-800">
                                    حالت نمایشی (دورهٔ واحد فعال)
                                </span>
                            </div>

                            <h2 className="text-xl font-black md:text-2xl">
                                دورهٔ «{MAIN_COURSE_TITLE}»
                            </h2>
                            <p className="text-xs leading-6 text-[var(--site-text-muted)]">
                                {vipConfig.subtitle || vipCourse.summary}
                            </p>

                            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-bold text-[var(--site-primary-ink)]">
                                <span>
                                    وضعیت مشخصات اجرایی:{' '}
                                    <strong className="text-[var(--site-text)]">
                                        {finalizedCount > 0
                                            ? `${toFa(finalizedCount)} مورد از ۵ مورد منتشرشده (شهریه: ${tuitionSummary})`
                                            : `${TBD_LABEL} (در انتظار تنظیم در منبع واحد حقیقت)`}
                                    </strong>
                                </span>
                                <span>•</span>
                                <span>
                                    مسیر یکپارچه سایت:{' '}
                                    <code dir="ltr" className="rounded bg-[var(--site-card)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--site-text)]">
                                        /courses/designing-teen-future
                                    </code>
                                </span>
                                <span>•</span>
                                <span>
                                    نوجوانان نمونه:{' '}
                                    <strong className="text-[var(--site-text)]">
                                        {toFa(mvpStudents.length || vipStudents.length)} پروندهٔ نمایشی
                                    </strong>
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                            <Link
                                href="/admin/executive-specs"
                                className="inline-flex items-center gap-2 rounded-xl border border-[#C89A54] bg-[#0B2F22] px-4 py-3 text-xs font-black text-[#F5CE85] shadow-sm transition hover:bg-[#15543A]"
                            >
                                <SlidersHorizontal className="size-4" />
                                <span>مشخصات اجرایی و تماس</span>
                            </Link>
                            <Link
                                href={`/admin/courses/${vipCourse.id}/edit`}
                                className="inline-flex items-center gap-2 rounded-xl bg-[var(--site-primary)] px-4 py-3 text-xs font-black text-[var(--site-primary-contrast)] shadow-md transition hover:opacity-90"
                            >
                                <Pencil className="size-4" />
                                <span>ویرایش محتوای دوره</span>
                            </Link>
                            <Link
                                href="/courses/designing-teen-future"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] px-3.5 py-3 text-xs font-bold text-[var(--site-text)] transition hover:border-[var(--site-primary)]"
                            >
                                <span>مشاهده در سایت</span>
                                <ExternalLink className="size-3.5" />
                            </Link>
                        </div>
                    </div>
                </section>
            )}

            {/* 12-Stage Curriculum Quick Editor + Parent-Child Links Manager */}
            {mvpStages.length > 0 && activeStage && currentStageDraft && (
                <section className="grid gap-6 lg:grid-cols-2">
                    <div className="rounded-2xl bg-white p-5 shadow-soft ring-1 ring-navy/5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-sm font-black text-navy">
                                ویرایش سریع نقشه ۱۲ مرحله‌ای (ذخیره در فایل سرور)
                            </h3>
                            <select
                                value={selectedStageNum}
                                onChange={(e) => setSelectedStageNum(Number(e.target.value))}
                                className="rounded-xl border border-navy/10 bg-soft-gray/50 px-3 py-1.5 text-xs font-black text-navy"
                            >
                                {mvpStages.map((s, idx) => (
                                    <option key={`stage-${s.stageNumber}-${idx}`} value={s.stageNumber}>
                                        مرحله {s.stageNumber}: {s.title}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-1 block text-xs font-bold text-navy/65">عنوان مرحله</label>
                            <input
                                value={currentStageDraft.title}
                                onChange={(e) =>
                                    setStageEdits((prev) => ({
                                        ...prev,
                                        [activeStage.stageNumber]: {
                                            ...currentStageDraft,
                                            title: e.target.value,
                                        },
                                    }))
                                }
                                className="w-full rounded-xl border border-navy/10 px-3 py-2 text-xs font-bold"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-bold text-navy/65">هدف مرحله</label>
                            <input
                                value={currentStageDraft.goal}
                                onChange={(e) =>
                                    setStageEdits((prev) => ({
                                        ...prev,
                                        [activeStage.stageNumber]: {
                                            ...currentStageDraft,
                                            goal: e.target.value,
                                        },
                                    }))
                                }
                                className="w-full rounded-xl border border-navy/10 px-3 py-2 text-xs"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-bold text-navy/65">خروجی قابل تحویل</label>
                            <input
                                value={currentStageDraft.deliverable}
                                onChange={(e) =>
                                    setStageEdits((prev) => ({
                                        ...prev,
                                        [activeStage.stageNumber]: {
                                            ...currentStageDraft,
                                            deliverable: e.target.value,
                                        },
                                    }))
                                }
                                className="w-full rounded-xl border border-navy/10 px-3 py-2 text-xs"
                            />
                        </div>
                        <button
                            type="button"
                            onClick={saveStageQuickEdit}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-black text-white hover:bg-brand-700 cursor-pointer"
                        >
                            <Save className="size-3.5" /> ذخیره تغییرات مرحله
                        </button>
                    </div>

                    <div className="rounded-2xl bg-white p-5 shadow-soft ring-1 ring-navy/5 space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-black text-navy">
                                مدیریت پیوند والد و دانش‌آموز ({sanitizeDemoPersonaLabel(parentProfile?.name) || 'والد نمونه'})
                            </h3>
                            <span className="rounded-lg bg-amber-100 px-2 py-0.5 text-[10px] font-black text-amber-800">
                                داده آزمایشی
                            </span>
                        </div>
                        <form onSubmit={addParentLink} className="grid gap-2 sm:grid-cols-[1fr_8rem_auto]">
                            <select
                                value={linkStudentId}
                                onChange={(e) => setLinkStudentId(Number(e.target.value))}
                                className="rounded-xl border border-navy/10 px-3 py-2 text-xs font-bold"
                            >
                                {mvpStudents.map((st, idx) => (
                                    <option key={`st-${st.id}-${idx}`} value={st.id}>
                                        {sanitizeDemoPersonaLabel(st.name)} ({st.grade})
                                    </option>
                                ))}
                            </select>
                            <input
                                value={linkRelation}
                                onChange={(e) => setLinkRelation(e.target.value)}
                                placeholder="نسبت (والد)"
                                className="rounded-xl border border-navy/10 px-3 py-2 text-xs"
                            />
                            <button
                                type="submit"
                                className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-black text-white hover:bg-emerald-700 cursor-pointer"
                            >
                                <UserPlus className="size-3.5" /> اتصال
                            </button>
                        </form>

                        <div className="space-y-2 pt-1">
                            {parentChildLinks.map((link, idx) => {
                                const st = mvpStudents.find((s) => s.id === link.studentId);
                                return (
                                    <div
                                        key={`link-${link.id}-${link.studentId}-${idx}`}
                                        className="flex items-center justify-between rounded-xl border border-navy/8 bg-soft-gray/40 px-3 py-2 text-xs"
                                    >
                                        <div>
                                            <strong className="font-black text-navy">
                                                {sanitizeDemoPersonaLabel(st?.name) || `دانش‌آموز #${link.studentId}`}
                                            </strong>
                                            <span className="mr-2 text-navy/55">
                                                ({link.relation}) · ثبت: {link.linkedAt}
                                            </span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                router.delete(`/admin/parent-links/${link.id}`, {
                                                    preserveScroll: true,
                                                })
                                            }
                                            className="rounded-lg bg-red-50 p-1.5 text-red-600 hover:bg-red-100 cursor-pointer"
                                            title="حذف اتصال"
                                        >
                                            <Trash2 className="size-3.5" />
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* Canonical Single-Course Mansion View (Replaces Legacy Multi-Course Catalog) */}
            <div className="flex flex-col gap-5 rounded-3xl border border-[#C89A54]/30 bg-[#0B2F22]/90 p-6 text-[#FAF8F2] shadow-sm">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full border border-[#C89A54]/35 bg-[#072118]/70 px-3 py-1 text-xs font-semibold text-[#C89A54]">
                            <Crown className="size-3.5" />
                            <span>برنامهٔ مرجع و انحصاری عمارت رشد</span>
                        </div>
                        <h2 className="mt-3 text-xl font-black text-[#FAF8F2]">
                            طراحی آینده نوجوان (designing-teen-future)
                        </h2>
                        <p className="mt-1.5 max-w-2xl text-xs leading-6 text-[#FAF8F2]/75">
                            تنها برنامهٔ فعال عمارت رشد؛ مقادیر اجرایی مستقیماً از منبع واحد حقیقت بارگذاری می‌شوند و در صورت خالی بودن مقادیر تصمیم مالک، عبارت «به‌زودی اعلام می‌شود» نمایش داده می‌شود.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                            href="/admin/executive-specs"
                            className="inline-flex items-center gap-2 rounded-xl bg-[#C89A54] px-4 py-2.5 text-xs font-bold text-[#072118] transition hover:bg-[#D8AA64]"
                        >
                            <SlidersHorizontal className="size-4" />
                            <span>ویرایش مشخصات اجرایی ←</span>
                        </Link>
                        <Link
                            href="/courses/designing-teen-future"
                            className="inline-flex items-center gap-2 rounded-xl border border-[#C89A54]/40 bg-[#072118]/60 px-4 py-2.5 text-xs font-bold text-[#FAF8F2] transition hover:bg-[#072118]"
                        >
                            <ExternalLink className="size-4 text-[#C89A54]" />
                            <span>مشاهده صفحه عمومی دوره</span>
                        </Link>
                    </div>
                </div>

                {/* Dynamic Executive Cards */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {projection.courseCards.map((card) => (
                        <div
                            key={card.key}
                            className="flex flex-col justify-between rounded-2xl border border-[#C89A54]/20 bg-[#072118]/60 p-4"
                        >
                            <span className="text-xs font-medium text-[#FAF8F2]/60">{card.label}</span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className={`text-base font-black ${card.isFinalized ? 'text-[#FAF8F2]' : 'text-[#C89A54]'}`}>
                                    {card.value}
                                </span>
                                {card.isFinalized ? (
                                    <span className="text-[10px] font-bold text-emerald-400">تأییدشده</span>
                                ) : (
                                    <span className="text-[10px] text-[#C89A54]/80">تصمیم مالک</span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Retired Legacy Courses Note */}
                <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-[#072118]/40 p-4 text-xs text-[#FAF8F2]/70">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#C89A54]" />
                    <p className="leading-6">
                        <strong className="text-[#FAF8F2]">وضعیت دوره‌های کاتالوگی قدیمی:</strong> دوره‌های متفرقه (آموزش هوش مصنوعی، کارآفرینی عمومی و کمپ تابستانه) جهت جلوگیری از درج ارقام، اساتید یا ظرفیت‌های تأییدنشده بازنشسته شده‌اند. همهٔ دسترسی‌های عمومی و لینک‌ها منحصراً به برنامهٔ ۱۲ دری هدایت می‌شوند.
                    </p>
                </div>
            </div>
        </div>
    );
}

CoursesIndex.layout = (page: ReactNode) => (
    <AdminLayout title="مدیریت دوره‌ها، مراحل ۱۲گانه و پیوند والدین">{page}</AdminLayout>
);
