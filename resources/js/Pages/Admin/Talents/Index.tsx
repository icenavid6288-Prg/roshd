import { useState, useMemo, type ReactNode } from 'react';
import { usePage, Link, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    Target,
    Compass,
    Search,
    Filter,
    Plus,
    CheckCircle2,
    Clock3,
    AlertCircle,
    Brain,
    Lightbulb,
    FileText,
    TrendingUp,
    Users,
    Download,
    Eye,
    Printer,
    XCircle,
    Calendar,
    ChevronDown,
    Award,
    Edit3,
    BarChart3,
    Layers,
    Share2,
    BookOpen
} from 'lucide-react';
import { TalentCompassIcon } from '@/Components/ui/StudioIcons';
import type { PageProps } from '@/types';
import { toFa } from '@/lib/format';

export interface TalentAssessmentRecord {
    id: number;
    student_name: string;
    parent_name: string;
    phone: string;
    grade_age: string;
    submission_date: string;
    scores: {
        analytical: number;
        verbal: number;
        creative: number;
        leadership: number;
        entrepreneurship: number;
        resilience: number;
    };
    dominant_axis: string;
    dominant_clifton: string[];
    coach_review_status: 'reviewed' | 'pending_interview' | 'sent_to_parent';
    coach_feedback?: string;
    recommended_path: string;
}

export interface RadarDimensionConfig {
    id: string;
    subject: string;
    shortLabel: string;
    baseScore: number;
    targetScore: number;
    color: string;
    coachTip: string;
    is_active: boolean;
}

export interface AssessmentTestConfig {
    id: string;
    title: string;
    questions_count: number;
    avg_minutes: number;
    persline_link: string;
    completions_count: number;
    status: 'active' | 'draft';
}

const statusBadgeMeta: Record<string, { label: string; cls: string; icon: typeof CheckCircle2 }> = {
    reviewed: { label: 'تحلیل شده و نهایی', cls: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 border-emerald-500/20', icon: CheckCircle2 },
    pending_interview: { label: 'نیازمند جلسه تکمیلی', cls: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 border-amber-500/20', icon: Clock3 },
    sent_to_parent: { label: 'ارسال شده به والدین', cls: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400 border-blue-500/20', icon: CheckCircle2 },
};

export default function AdminTalentsIndex() {
    const pageProps = usePage<PageProps & {
        assessments?: TalentAssessmentRecord[];
        dimensions?: RadarDimensionConfig[];
        tests?: AssessmentTestConfig[];
    }>().props;

    // Reactive State
    const [assessments, setAssessments] = useState<TalentAssessmentRecord[]>(() => pageProps.assessments || []);

    const [dimensions, setDimensions] = useState<RadarDimensionConfig[]>(() => pageProps.dimensions || [
        {
            id: 'analytical',
            subject: 'هوش تحلیلی و حل مسئله',
            shortLabel: 'تفکر تحلیلی',
            baseScore: 68,
            targetScore: 92,
            color: '#059669',
            coachTip: 'ارزیابی مهارت استنتاج منطقی، تفکر الگوریتمی و حل مسائل چندمجهولی ریاضی و مهندسی.',
            is_active: true
        },
        {
            id: 'verbal',
            subject: 'هوش کلامی و نفوذ اجتماعی',
            shortLabel: 'ارتباطات مؤثر',
            baseScore: 65,
            targetScore: 90,
            color: '#0284c7',
            coachTip: 'سنجش دایره واژگان، متقاعدسازی، مناظره، فن بیان و نگارش اقناعی.',
            is_active: true
        },
        {
            id: 'creative',
            subject: 'خلاقیت و تفکر واگرا',
            shortLabel: 'خلاقیت و ایده',
            baseScore: 60,
            targetScore: 88,
            color: '#8b5cf6',
            coachTip: 'توانایی خلق پیوندهای نامتعارف بین مفاهیم، هنر، طراحی و نوآوری ساختارشکن.',
            is_active: true
        },
        {
            id: 'leadership',
            subject: 'رهبری و هدایت تیم',
            shortLabel: 'رهبری فردی',
            baseScore: 58,
            targetScore: 85,
            color: '#f59e0b',
            coachTip: 'مدیریت بحران، مسئولیت‌پذیری در گروه، انگیزش هم‌سالان و تصمیم‌گیری شجاعانه.',
            is_active: true
        },
        {
            id: 'entrepreneurship',
            subject: 'کارآفرینی و سواد مالی',
            shortLabel: 'کسب‌وکار و مالی',
            baseScore: 55,
            targetScore: 86,
            color: '#10b981',
            coachTip: 'درک مفهوم ارزش، شناسایی فرصت‌های درآمدزایی، تفکر پلتفرمی و ریسک معقول.',
            is_active: true
        },
        {
            id: 'resilience',
            subject: 'خودمدیریتی و تاب‌آوری',
            shortLabel: 'انضباط و تاب‌آوری',
            baseScore: 62,
            targetScore: 89,
            color: '#ec4899',
            coachTip: 'مدیریت احساسات، تاب‌آوری در برابر شکست، انگیزه درونی و تمرکز بدون حواس‌پرتی.',
            is_active: true
        }
    ]);

    const [tests] = useState<AssessmentTestConfig[]>(() => pageProps.tests || []);

    // Active tab
    const [activeTab, setActiveTab] = useState<'submissions' | 'dimensions' | 'tests' | 'analytics'>('submissions');

    // Search and filter
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    // Modal state for viewing full radar & report
    const [selectedRecordForReport, setSelectedRecordForReport] = useState<TalentAssessmentRecord | null>(null);
    const [isNewEntryModalOpen, setIsNewEntryModalOpen] = useState(false);

    // New entry state
    const [newEntryForm, setNewEntryForm] = useState({
        student_name: '',
        parent_name: '',
        phone: '',
        grade_age: 'پایه نهم (۱۵ سال)',
        dominant_axis: 'هوش تحلیلی و حل مسئله پیچیده',
        recommended_path: '',
        coach_feedback: ''
    });

    const filteredAssessments = useMemo(() => {
        return assessments.filter((a) => {
            const matchesSearch =
                a.student_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                a.phone.includes(searchQuery) ||
                a.dominant_axis.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesStatus = statusFilter === 'all' || a.coach_review_status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [assessments, searchQuery, statusFilter]);

    const handleCreateEntry = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newEntryForm.student_name || !newEntryForm.phone) return;

        const record: TalentAssessmentRecord = {
            id: Date.now(),
            student_name: newEntryForm.student_name,
            parent_name: newEntryForm.parent_name || 'ولی دانش‌پذیر',
            phone: newEntryForm.phone,
            grade_age: newEntryForm.grade_age,
            submission_date: 'ثبت‌شده',
            scores: {
                analytical: 85,
                verbal: 80,
                creative: 88,
                leadership: 75,
                entrepreneurship: 82,
                resilience: 79
            },
            dominant_axis: newEntryForm.dominant_axis,
            dominant_clifton: ['تفکر استراتژیک', 'ایده‌پرداز', 'تمرکز'],
            coach_review_status: 'reviewed',
            coach_feedback: newEntryForm.coach_feedback || 'پرونده توسط منتور مرکز بررسی و نقشه اولیه تایید شد.',
            recommended_path: newEntryForm.recommended_path || 'مسیر ۱۲ مرحله‌ای طراحی آینده نوجوان'
        };

        setAssessments((prev) => [record, ...prev]);
        setIsNewEntryModalOpen(false);
        setNewEntryForm({
            student_name: '',
            parent_name: '',
            phone: '',
            grade_age: 'پایه نهم (۱۵ سال)',
            dominant_axis: 'هوش تحلیلی و حل مسئله پیچیده',
            recommended_path: '',
            coach_feedback: ''
        });
    };

    return (
        <div className="flex flex-col gap-6" dir="rtl">
            {/* Hero Banner */}
            <section className="relative overflow-hidden rounded-[2rem] border border-[var(--site-border)] bg-[var(--site-surface)] p-6 text-[var(--site-text)] shadow-[var(--site-shadow-card)] md:p-8">

                <div className="relative flex flex-wrap items-end justify-between gap-5">
                    <div>
                        <div className="flex items-center gap-2 text-xs font-black text-[var(--site-accent-ink)]">
                            <Target className="size-4" />
                            <span>سامانه استعدادیابی تخصصی و تحلیل کارنامه‌های رادار ۶ محوره</span>
                        </div>
                        <h1 className="mt-2 text-2xl font-black md:text-3xl text-[var(--site-text)]">
                            مرکز مدیریت استعدادیابی و هدایت مسیر آینده
                        </h1>
                        <p className="mt-2 max-w-2xl text-xs md:text-sm leading-6 text-[var(--site-text-muted)]">
                            سنجش هوش‌های چندگانه گاردنر و تم‌های استعدادیابی کلیفتون، صدور کارنامه راداری، و تطبیق استعداد با رشته‌های تحصیلی و بازار کار ۱۴۱۰.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <button
                            type="button"
                            onClick={() => setIsNewEntryModalOpen(true)}
                            className="inline-flex items-center gap-2 rounded-xl bg-[var(--site-primary)] px-4 py-2.5 text-xs md:text-sm font-black text-[var(--site-primary-contrast)] shadow-sm hover:opacity-90 transition-all active:scale-95 cursor-pointer"
                        >
                            <Plus className="size-4" />
                            <span>ثبت پرونده استعدادیابی جدید</span>
                        </button>
                    </div>
                </div>

                {/* KPI Metrics */}
                <div className="relative mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 border-t border-[var(--site-border)] pt-5">
                    <div className="rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] p-3.5">
                        <div className="text-[11px] font-bold text-[var(--site-text-muted)]">پرونده‌های استعدادیابی</div>
                        <div className="mt-1 text-xl md:text-2xl font-black text-[var(--site-text)]">{toFa(assessments.length)}</div>
                        <div className="mt-0.5 text-[10px] font-bold text-[var(--site-primary-ink)]">ثبت‌شده در سامانه</div>
                    </div>

                    <div className="rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] p-3.5">
                        <div className="text-[11px] font-bold text-[var(--site-text-muted)]">ابعاد فعال رادار</div>
                        <div className="mt-1 text-xl md:text-2xl font-black text-[var(--site-accent-ink)]">{toFa(dimensions.length)}</div>
                        <div className="mt-0.5 text-[10px] font-bold text-[var(--site-text-muted)]">محور ارزیابی</div>
                    </div>

                    <div className="rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] p-3.5">
                        <div className="text-[11px] font-bold text-[var(--site-text-muted)]">نیازمند جلسه تحلیل منتور</div>
                        <div className="mt-1 text-xl md:text-2xl font-black text-[var(--site-text)]">
                            {toFa(assessments.filter((a) => a.coach_review_status === 'pending_interview').length)}
                        </div>
                        <div className="mt-0.5 text-[10px] font-bold text-[var(--site-text-muted)]">در صف هماهنگی</div>
                    </div>

                    <div className="rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] p-3.5">
                        <div className="text-[11px] font-bold text-[var(--site-text-muted)]">آزمون‌های فعال</div>
                        <div className="mt-1 text-xl md:text-2xl font-black text-[var(--site-primary-ink)]">{toFa(tests.length)}</div>
                        <div className="mt-0.5 text-[10px] font-bold text-[var(--site-text-muted)]">پرسلاین متصل</div>
                    </div>
                </div>
            </section>

            {/* Navigation Tabs */}
            <div className="flex border-b border-navy/10 dark:border-white/10 gap-2 overflow-x-auto pb-1">
                <button
                    type="button"
                    onClick={() => setActiveTab('submissions')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-xs md:text-sm font-black rounded-t-xl transition-all ${
                        activeTab === 'submissions'
                            ? 'border-b-2 border-brand-600 bg-white dark:bg-navy/60 text-brand-700 dark:text-brand-300 shadow-xs'
                            : 'text-navy/60 dark:text-white/60 hover:text-navy dark:hover:text-white'
                    }`}
                >
                    <Users className="size-4" />
                    <span>کارنامه‌ها و پرونده‌های مراجعین ({toFa(assessments.length)})</span>
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab('dimensions')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-xs md:text-sm font-black rounded-t-xl transition-all ${
                        activeTab === 'dimensions'
                            ? 'border-b-2 border-brand-600 bg-white dark:bg-navy/60 text-brand-700 dark:text-brand-300 shadow-xs'
                            : 'text-navy/60 dark:text-white/60 hover:text-navy dark:hover:text-white'
                    }`}
                >
                    <Compass className="size-4" />
                    <span>پیکربندی ابعاد رادار ۶گانه ({toFa(dimensions.length)})</span>
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab('tests')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-xs md:text-sm font-black rounded-t-xl transition-all ${
                        activeTab === 'tests'
                            ? 'border-b-2 border-brand-600 bg-white dark:bg-navy/60 text-brand-700 dark:text-brand-300 shadow-xs'
                            : 'text-navy/60 dark:text-white/60 hover:text-navy dark:hover:text-white'
                    }`}
                >
                    <BookOpen className="size-4" />
                    <span>پرسش‌نامه‌ها و آزمون‌های فعال ({toFa(tests.length)})</span>
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab('analytics')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-xs md:text-sm font-black rounded-t-xl transition-all ${
                        activeTab === 'analytics'
                            ? 'border-b-2 border-brand-600 bg-white dark:bg-navy/60 text-brand-700 dark:text-brand-300 shadow-xs'
                            : 'text-navy/60 dark:text-white/60 hover:text-navy dark:hover:text-white'
                    }`}
                >
                    <BarChart3 className="size-4" />
                    <span>تحلیل توزیع استعدادها</span>
                </button>
            </div>

            {/* TAB 1: SUBMISSIONS TABLE */}
            {activeTab === 'submissions' && (
                <div className="flex flex-col gap-4">
                    {/* Filters */}
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-navy/5 bg-white p-3.5 shadow-soft dark:border-white/5 dark:bg-navy/40">
                        <div className="flex flex-1 min-w-[260px] items-center gap-2 rounded-xl border border-navy/10 bg-soft-gray/50 px-3 py-2 dark:border-white/10 dark:bg-navy/60">
                            <Search className="size-4 text-navy/40 dark:text-white/40" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="جستجوی نام دانش‌آموز، تلفن یا بعد استعدادیابی..."
                                className="w-full bg-transparent text-xs font-bold outline-none placeholder:text-navy/30 dark:placeholder:text-white/30 text-navy dark:text-white"
                            />
                        </div>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="rounded-xl border border-navy/10 bg-white px-3 py-2 text-xs font-bold text-navy shadow-xs outline-none dark:border-white/10 dark:bg-navy dark:text-white"
                        >
                            <option value="all">همه وضعیت‌های ارزیابی</option>
                            <option value="reviewed">تحلیل شده و نهایی</option>
                            <option value="pending_interview">نیازمند جلسه تکمیلی</option>
                            <option value="sent_to_parent">ارسال شده به والدین</option>
                        </select>
                    </div>

                    {/* Table */}
                    <div className="overflow-hidden rounded-2xl border border-navy/5 bg-white shadow-soft dark:border-white/5 dark:bg-navy/40">
                        <div className="overflow-x-auto">
                            <table className="w-full text-right text-xs">
                                <thead>
                                    <tr className="border-b border-navy/5 bg-soft-gray/60 font-black text-navy/50 dark:border-white/5 dark:bg-navy/70 dark:text-white/50">
                                        <th className="px-4 py-3.5">دانش‌آموز / مراجع</th>
                                        <th className="px-4 py-3.5">استعداد برتر کشف‌شده</th>
                                        <th className="px-4 py-3.5">میانگین امتیاز رادار</th>
                                        <th className="px-4 py-3.5">وضعیت بررسی منتور</th>
                                        <th className="px-4 py-3.5">مسیر پیشنهادی</th>
                                        <th className="px-4 py-3.5 text-center">مشاهده کارنامه</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-navy/5 dark:divide-white/5">
                                    {filteredAssessments.map((item) => {
                                        const statusMeta = statusBadgeMeta[item.coach_review_status] || statusBadgeMeta.reviewed;
                                        const StatusIcon = statusMeta.icon;
                                        const avgScore = Math.round(
                                            Object.values(item.scores).reduce((a, b) => a + b, 0) / 6
                                        );

                                        return (
                                            <tr key={item.id} className="hover:bg-soft-gray/40 dark:hover:bg-white/5 transition-colors">
                                                {/* Student */}
                                                <td className="px-4 py-3.5">
                                                    <div className="font-black text-navy dark:text-white">{item.student_name}</div>
                                                    <div className="text-[10px] text-navy/50 dark:text-white/50 mt-0.5">
                                                        <span>{item.grade_age}</span>
                                                        <span> • </span>
                                                        <span>{item.phone}</span>
                                                    </div>
                                                </td>

                                                {/* Dominant Axis */}
                                                <td className="px-4 py-3.5">
                                                    <div className="inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-2 py-1 text-xs font-bold text-brand-800 dark:bg-brand-500/10 dark:text-brand-300">
                                                        <TalentCompassIcon className="size-3.5 text-[var(--site-primary-ink)]" />
                                                        <span>{item.dominant_axis}</span>
                                                    </div>
                                                    <div className="mt-1 text-[10px] text-navy/50 dark:text-white/50 truncate max-w-[200px]">
                                                        {item.dominant_clifton.join('، ')}
                                                    </div>
                                                </td>

                                                {/* Radar Score */}
                                                <td className="px-4 py-3.5">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-black text-sm text-navy dark:text-white">{toFa(avgScore)}٪</span>
                                                        <div className="h-1.5 w-16 rounded-full bg-soft-gray dark:bg-white/10 overflow-hidden">
                                                            <div className="h-full bg-deep-green rounded-full" style={{ width: `${avgScore}%` }} />
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Status */}
                                                <td className="px-4 py-3.5">
                                                    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-black ${statusMeta.cls}`}>
                                                        <StatusIcon className="size-3" />
                                                        <span>{statusMeta.label}</span>
                                                    </span>
                                                </td>

                                                {/* Recommended Path */}
                                                <td className="px-4 py-3.5 max-w-[200px]">
                                                    <div className="truncate text-[11px] font-bold text-navy dark:text-white" title={item.recommended_path}>
                                                        {item.recommended_path}
                                                    </div>
                                                </td>

                                                {/* Actions */}
                                                <td className="px-4 py-3.5 text-center">
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedRecordForReport(item)}
                                                        className="inline-flex items-center gap-1 rounded-lg bg-deep-green px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-700 shadow-xs active:scale-95 transition-all"
                                                    >
                                                        <Eye className="size-3.5" />
                                                        <span>کارنامه راداری</span>
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}

                                    {filteredAssessments.length === 0 && (
                                        <tr>
                                            <td colSpan={6} className="p-8 text-center text-xs text-navy/40 dark:text-white/40">
                                                پرونده‌ای با فیلترهای انتخابی یافت نشد.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 2: DIMENSIONS */}
            {activeTab === 'dimensions' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {dimensions.map((dim) => (
                        <div
                            key={dim.id}
                            className="flex flex-col justify-between rounded-2xl border border-navy/10 bg-white p-5 shadow-soft dark:border-white/10 dark:bg-navy/40"
                        >
                            <div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="size-3 rounded-full" style={{ backgroundColor: dim.color }} />
                                        <h3 className="font-black text-sm text-navy dark:text-white">{dim.subject}</h3>
                                    </div>
                                    <span className="rounded-md bg-soft-gray px-2 py-0.5 text-[10px] font-bold text-navy/60 dark:bg-white/10 dark:text-white/60">
                                        {dim.shortLabel}
                                    </span>
                                </div>

                                <p className="mt-3 text-xs leading-6 text-navy/70 dark:text-white/70">{dim.coachTip}</p>

                                <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-soft-gray/50 p-3 text-xs dark:bg-white/5">
                                    <div>
                                        <div className="text-[10px] text-navy/50 dark:text-white/50">امتیاز پایه پیش‌فرض:</div>
                                        <div className="mt-0.5 font-black text-navy dark:text-white">{toFa(dim.baseScore)} / ۱۰۰</div>
                                    </div>
                                    <div>
                                        <div className="text-[10px] text-navy/50 dark:text-white/50">هدف رشد مرحله‌ای:</div>
                                        <div className="mt-0.5 font-black text-emerald-600 dark:text-emerald-400">{toFa(dim.targetScore)} / ۱۰۰</div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-5 pt-3 border-t border-navy/5 dark:border-white/5 flex items-center justify-between">
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                                    <span className="size-2 rounded-full bg-emerald-500" />
                                    فعال در نمودار رادار سایت
                                </span>
                                <Link
                                    href="/admin/dashboard"
                                    className="rounded-lg p-1.5 text-navy/60 hover:bg-soft-gray hover:text-navy dark:text-white/60 dark:hover:bg-white/10"
                                    title="ویرایش در تنظیمات"
                                >
                                    <Edit3 className="size-4" />
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* TAB 3: TESTS */}
            {activeTab === 'tests' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {tests.map((test) => (
                        <div
                            key={test.id}
                            className="flex flex-col justify-between rounded-2xl border border-navy/10 bg-white p-5 shadow-soft dark:border-white/10 dark:bg-navy/40"
                        >
                            <div>
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 px-2.5 py-0.5 text-[10px] font-black">
                                    <CheckCircle2 className="size-3" />
                                    آزمون استاندارد فعال
                                </span>

                                <h3 className="mt-3 font-black text-sm text-navy dark:text-white leading-6">{test.title}</h3>

                                <div className="mt-4 space-y-2 text-xs text-navy/60 dark:text-white/60 border-t border-navy/5 dark:border-white/5 pt-3">
                                    <div className="flex justify-between">
                                        <span>تعداد سؤالات:</span>
                                        <strong className="text-navy dark:text-white">{toFa(test.questions_count)} سؤال</strong>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>میانگین زمان پاسخ:</span>
                                        <strong className="text-navy dark:text-white">{toFa(test.avg_minutes)} دقیقه</strong>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-5 flex gap-2">
                                <Link
                                    href="/admin/persline"
                                    className="flex-1 rounded-xl bg-brand-50 py-2 text-center text-xs font-bold text-brand-800 hover:bg-brand-100 dark:bg-brand-500/10 dark:text-brand-300"
                                >
                                    ویرایش سؤالات در پرسلاین
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* TAB 4: ANALYTICS */}
            {activeTab === 'analytics' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="rounded-2xl border border-navy/10 bg-white p-5 shadow-soft dark:border-white/10 dark:bg-navy/40">
                        <h3 className="font-black text-sm text-navy dark:text-white mb-4">محورهای اصلی کارنامه استعدادیابی</h3>
                        <p className="text-xs leading-6 text-navy/70 dark:text-white/70">
                            آمارهای تجمیعی پس از تکمیل آزمون‌های واقعی در پنل ثبت و نمایش داده می‌شوند.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-navy/10 bg-white p-5 shadow-soft dark:border-white/10 dark:bg-navy/40 flex flex-col justify-between">
                        <div>
                            <h3 className="font-black text-sm text-navy dark:text-white mb-2">رویکرد ارزیابی مرکز رشد دکتر بیدی</h3>
                            <p className="text-xs leading-6 text-navy/70 dark:text-white/70">
                                خروجی ارزیابی اولیه با گفت‌وگوی کوچ و تمرین‌های مراحل ۱۲گانه تکمیل می‌شود و مبنای تصمیم‌گیری نهایی خانواده با همراهی کوچ است.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL: RADAR & DETAILED REPORT */}
            {selectedRecordForReport && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/60 backdrop-blur-xs">
                    <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-navy/10 bg-white p-6 shadow-lift dark:border-white/10 dark:bg-navy">
                        <div className="flex items-center justify-between border-b border-navy/10 pb-4 dark:border-white/10">
                            <div>
                                <span className="text-[10px] font-black text-brand-600 dark:text-brand-400">شناسه پرونده #{selectedRecordForReport.id}</span>
                                <h2 className="text-base font-black text-navy dark:text-white">
                                    کارنامه تحلیلی استعدادیابی: {selectedRecordForReport.student_name}
                                </h2>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className="inline-flex items-center gap-1 rounded-xl border border-navy/10 px-3 py-1.5 text-xs font-bold text-navy hover:bg-soft-gray dark:border-white/10 dark:text-white dark:hover:bg-white/10"
                                >
                                    <Printer className="size-3.5" />
                                    <span>چاپ کارنامه</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSelectedRecordForReport(null)}
                                    className="text-navy/40 hover:text-navy dark:text-white/40 dark:hover:text-white"
                                >
                                    <XCircle className="size-5" />
                                </button>
                            </div>
                        </div>

                        {/* Student Info Card */}
                        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 rounded-2xl bg-soft-gray/50 p-4 text-xs dark:bg-white/5">
                            <div>
                                <div className="text-[10px] text-navy/40 dark:text-white/40">نام و نام خانوادگی:</div>
                                <div className="font-black text-navy dark:text-white mt-0.5">{selectedRecordForReport.student_name}</div>
                            </div>
                            <div>
                                <div className="text-[10px] text-navy/40 dark:text-white/40">ولی / قیم قانونی:</div>
                                <div className="font-bold text-navy dark:text-white mt-0.5">{selectedRecordForReport.parent_name}</div>
                            </div>
                            <div>
                                <div className="text-[10px] text-navy/40 dark:text-white/40">مقطع و سن:</div>
                                <div className="font-bold text-navy dark:text-white mt-0.5">{selectedRecordForReport.grade_age}</div>
                            </div>
                            <div>
                                <div className="text-[10px] text-navy/40 dark:text-white/40">شماره تماس:</div>
                                <div className="font-bold text-navy dark:text-white mt-0.5">{selectedRecordForReport.phone}</div>
                            </div>
                            <div>
                                <div className="text-[10px] text-navy/40 dark:text-white/40">تاریخ آزمون:</div>
                                <div className="font-bold text-navy dark:text-white mt-0.5">{selectedRecordForReport.submission_date}</div>
                            </div>
                            <div>
                                <div className="text-[10px] text-navy/40 dark:text-white/40">وضعیت بررسی:</div>
                                <div className="font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">تحلیل منتور تایید شد</div>
                            </div>
                        </div>

                        {/* 6 Radar Axes Breakdown */}
                        <div className="mt-5">
                            <h3 className="text-xs font-black text-navy dark:text-white mb-3">نمرات تفکیکی رادار استعدادیابی ۶ محوره</h3>
                            <div className="space-y-2.5">
                                {[
                                    { label: 'هوش تحلیلی و حل مسئله', val: selectedRecordForReport.scores.analytical, color: 'bg-emerald-500' },
                                    { label: 'هوش کلامی و نفوذ اجتماعی', val: selectedRecordForReport.scores.verbal, color: 'bg-sky-500' },
                                    { label: 'خلاقیت و تفکر واگرا', val: selectedRecordForReport.scores.creative, color: 'bg-purple-500' },
                                    { label: 'رهبری و هدایتگری فردی', val: selectedRecordForReport.scores.leadership, color: 'bg-amber-500' },
                                    { label: 'کارآفرینی و سواد مالی', val: selectedRecordForReport.scores.entrepreneurship, color: 'bg-teal-500' },
                                    { label: 'خودمدیریتی و تاب‌آوری', val: selectedRecordForReport.scores.resilience, color: 'bg-pink-500' },
                                ].map((axis, i) => (
                                    <div key={i} className="flex items-center justify-between gap-4 text-xs">
                                        <span className="w-48 font-bold text-navy dark:text-white truncate">{axis.label}</span>
                                        <div className="flex-1 h-2 rounded-full bg-soft-gray dark:bg-white/10 overflow-hidden">
                                            <div className={`h-full ${axis.color} rounded-full`} style={{ width: `${axis.val}%` }} />
                                        </div>
                                        <span className="w-12 text-left font-black text-navy dark:text-white">{toFa(axis.val)}٪</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Top Strengths & Feedback */}
                        <div className="mt-6 space-y-3">
                            <div className="rounded-2xl bg-brand-50 p-4 dark:bg-brand-500/10">
                                <div className="flex items-center gap-1.5 text-xs font-black text-brand-800 dark:text-brand-300">
                                    <TalentCompassIcon className="size-4 text-brand-600" />
                                    <span>۳ تم برتر استعدادیابی کلیفتون (Top Clifton Strengths):</span>
                                </div>
                                <div className="mt-2 flex flex-wrap gap-2">
                                    {selectedRecordForReport.dominant_clifton.map((c, i) => (
                                        <span key={i} className="rounded-lg bg-white px-2.5 py-1 text-xs font-black text-navy shadow-xs dark:bg-navy dark:text-white">
                                            {c}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="rounded-2xl border border-navy/10 p-4 dark:border-white/10">
                                <div className="text-xs font-black text-navy dark:text-white">تحلیل اختصاصی و توصیه منتور ارشد:</div>
                                <p className="mt-2 text-xs leading-6 text-navy/70 dark:text-white/70">
                                    {selectedRecordForReport.coach_feedback}
                                </p>
                                <div className="mt-3 flex items-center gap-2 text-xs font-bold text-brand-700 dark:text-brand-300">
                                    <span>مسیر پیشنهادی:</span>
                                    <span className="underline">{selectedRecordForReport.recommended_path}</span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-between items-center border-t border-navy/10 pt-4 dark:border-white/10">
                            <Link
                                href="/admin/coaching"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-deep-green px-4 py-2 text-xs font-black text-white hover:bg-brand-700"
                            >
                                <span>تنظیم نوبت جلسه کوچینگ برای این پرونده</span>
                            </Link>

                            <button
                                type="button"
                                onClick={() => setSelectedRecordForReport(null)}
                                className="rounded-xl px-4 py-2 text-xs font-bold text-navy/60 hover:bg-soft-gray dark:text-white/60 dark:hover:bg-white/10"
                            >
                                بستن پنجره
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL: NEW ENTRY */}
            {isNewEntryModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/60 backdrop-blur-xs">
                    <div className="w-full max-w-lg rounded-2xl border border-navy/10 bg-white p-6 shadow-lift dark:border-white/10 dark:bg-navy">
                        <div className="flex items-center justify-between border-b border-navy/10 pb-3 dark:border-white/10">
                            <div className="flex items-center gap-2 text-sm font-black text-navy dark:text-white">
                                <Plus className="size-4 text-brand-600" />
                                <span>ثبت پرونده استعدادیابی جدید دستی</span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsNewEntryModalOpen(false)}
                                className="text-navy/40 hover:text-navy dark:text-white/40 dark:hover:text-white"
                            >
                                <XCircle className="size-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateEntry} className="mt-4 space-y-3.5 text-xs">
                            <div>
                                <label className="block mb-1 font-bold text-navy dark:text-white">نام دانش‌آموز / مراجع</label>
                                <input
                                    type="text"
                                    required
                                    value={newEntryForm.student_name}
                                    onChange={(e) => setNewEntryForm({ ...newEntryForm, student_name: e.target.value })}
                                    placeholder="مثال: بردیا افشار"
                                    className="w-full rounded-xl border border-navy/15 px-3 py-2 text-xs font-bold text-navy outline-none focus:border-brand-500 dark:border-white/15 dark:bg-navy/70 dark:text-white"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block mb-1 font-bold text-navy dark:text-white">شماره تماس ولی</label>
                                    <input
                                        type="tel"
                                        required
                                        value={newEntryForm.phone}
                                        onChange={(e) => setNewEntryForm({ ...newEntryForm, phone: e.target.value })}
                                        placeholder="0912..."
                                        className="w-full rounded-xl border border-navy/15 px-3 py-2 text-xs font-bold text-navy outline-none focus:border-brand-500 dark:border-white/15 dark:bg-navy/70 dark:text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block mb-1 font-bold text-navy dark:text-white">پایه / سن</label>
                                    <input
                                        type="text"
                                        value={newEntryForm.grade_age}
                                        onChange={(e) => setNewEntryForm({ ...newEntryForm, grade_age: e.target.value })}
                                        placeholder="پایه نهم (۱۵ سال)"
                                        className="w-full rounded-xl border border-navy/15 px-3 py-2 text-xs font-bold text-navy outline-none focus:border-brand-500 dark:border-white/15 dark:bg-navy/70 dark:text-white"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block mb-1 font-bold text-navy dark:text-white">استعداد برتر کشف‌شده</label>
                                <select
                                    value={newEntryForm.dominant_axis}
                                    onChange={(e) => setNewEntryForm({ ...newEntryForm, dominant_axis: e.target.value })}
                                    className="w-full rounded-xl border border-navy/15 px-3 py-2 text-xs font-bold text-navy outline-none focus:border-brand-500 dark:border-white/15 dark:bg-navy/70 dark:text-white"
                                >
                                    <option value="هوش تحلیلی و حل مسئله پیچیده">هوش تحلیلی و حل مسئله پیچیده</option>
                                    <option value="هوش کلامی و رهبری اجتماعی">هوش کلامی و رهبری اجتماعی</option>
                                    <option value="خلاقیت واگرا و نوآوری طراحی">خلاقیت واگرا و نوآوری طراحی</option>
                                    <option value="کارآفرینی و سواد مالی نوجوان">کارآفرینی و سواد مالی نوجوان</option>
                                </select>
                            </div>

                            <div>
                                <label className="block mb-1 font-bold text-navy dark:text-white">توصیه و مسیر پیشنهادی</label>
                                <input
                                    type="text"
                                    value={newEntryForm.recommended_path}
                                    onChange={(e) => setNewEntryForm({ ...newEntryForm, recommended_path: e.target.value })}
                                    placeholder="مثال: رشته تجربی + پکیج کوچینگ ۳ ماهه طراحی آینده نوجوان"
                                    className="w-full rounded-xl border border-navy/15 px-3 py-2 text-xs font-bold text-navy outline-none focus:border-brand-500 dark:border-white/15 dark:bg-navy/70 dark:text-white"
                                />
                            </div>

                            <div className="mt-5 flex justify-end gap-2 border-t border-navy/10 pt-3 dark:border-white/10">
                                <button
                                    type="button"
                                    onClick={() => setIsNewEntryModalOpen(false)}
                                    className="rounded-xl px-4 py-2 text-xs font-bold text-navy/60 hover:bg-soft-gray dark:text-white/60 dark:hover:bg-white/10"
                                >
                                    انصراف
                                </button>
                                <button
                                    type="submit"
                                    className="rounded-xl bg-deep-green px-5 py-2 text-xs font-black text-white hover:bg-brand-700 shadow-soft"
                                >
                                    ذخیره پرونده استعدادیابی
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

AdminTalentsIndex.layout = (page: ReactNode) => <AdminLayout title="مرکز استعدادیابی و پرونده‌ها">{page}</AdminLayout>;
