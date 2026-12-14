import { useState, useMemo, type ReactNode } from 'react';
import { usePage, Link, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    HeartHandshake,
    Calendar,
    Clock,
    UserCheck,
    Users,
    Search,
    Filter,
    Plus,
    CheckCircle2,
    Clock3,
    AlertCircle,
    XCircle,
    Video,
    MapPin,
    FileText,
    Phone,
    ExternalLink,
    ChevronDown,
    Award,
    Edit3,
    Trash2,
    Share2,
    CalendarCheck,
    MessageSquare,
    DollarSign,
    Check
} from 'lucide-react';
import type { PageProps } from '@/types';
import { toFa, formatPrice } from '@/lib/format';

export interface CoachingSessionItem {
    id: number;
    client_name: string;
    client_phone: string;
    client_type: 'نوجوان' | 'والدین' | 'دانشجو' | 'کارآفرین';
    coach_name: string;
    coach_role: string;
    coach_avatar?: string;
    date: string;
    time: string;
    format: 'online' | 'in_person';
    room_url?: string;
    location?: string;
    package_name: string;
    session_number: number;
    total_sessions: number;
    status: 'confirmed' | 'pending' | 'completed' | 'cancelled';
    mentor_notes?: string;
    goal_summary: string;
    created_at: string;
}

export interface CoachingPackageItem {
    id: number;
    title: string;
    sessions_count: number;
    duration_weeks: number;
    price: number;
    discount_price?: number;
    target_audience: string;
    features: string[];
    is_active: boolean;
    active_clients: number;
}

export interface CoachItem {
    id: number;
    name: string;
    title: string;
    specialties: string[];
    completed_sessions: number;
    satisfaction_rate: number;
    avatar?: string;
    available_days: string;
}

export interface CoachingIntakeRequest {
    id: number;
    full_name: string;
    phone: string;
    age_grade: string;
    main_challenge: string;
    preferred_time: string;
    status: 'new' | 'contacted' | 'scheduled';
    created_at: string;
}

const statusMeta: Record<string, { label: string; badgeCls: string; icon: typeof CheckCircle2 }> = {
    confirmed: { label: 'تایید شده', badgeCls: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20', icon: CheckCircle2 },
    pending: { label: 'در انتظار تایید', badgeCls: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20', icon: Clock3 },
    completed: { label: 'برگزار شده', badgeCls: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20', icon: CheckCircle2 },
    cancelled: { label: 'لغو شده', badgeCls: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20', icon: XCircle },
};

export default function AdminCoachingIndex() {
    const pageProps = usePage<PageProps & {
        sessions?: CoachingSessionItem[];
        packages?: CoachingPackageItem[];
        coaches?: CoachItem[];
        intakes?: CoachingIntakeRequest[];
        stats?: {
            total_sessions: number;
            pending_requests: number;
            active_coaches: number;
            satisfaction_rate: number;
        };
    }>().props;

    const [sessions, setSessions] = useState<CoachingSessionItem[]>(() => pageProps.sessions || []);

    const [packages] = useState<CoachingPackageItem[]>(() => pageProps.packages || []);

    const [coaches] = useState<CoachItem[]>(() => pageProps.coaches || []);

    const [intakes, setIntakes] = useState<CoachingIntakeRequest[]>(() => pageProps.intakes || []);

    // Active tab
    const [activeTab, setActiveTab] = useState<'sessions' | 'packages' | 'coaches' | 'intakes'>('sessions');

    // Filters for sessions
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [coachFilter, setCoachFilter] = useState('all');

    // Modals
    const [selectedSessionForNotes, setSelectedSessionForNotes] = useState<CoachingSessionItem | null>(null);
    const [noteDraft, setNoteDraft] = useState('');
    const [isNewSessionModalOpen, setIsNewSessionModalOpen] = useState(false);

    // New session form state
    const [newSessionForm, setNewSessionForm] = useState({
        client_name: '',
        client_phone: '',
        client_type: 'نوجوان' as CoachingSessionItem['client_type'],
        coach_name: 'دکتر علیرضا بیدی',
        date: 'به‌زودی اعلام می‌شود',
        time: 'به‌زودی اعلام می‌شود',
        format: 'online' as CoachingSessionItem['format'],
        package_name: 'مسیر ۱۲ مرحله‌ای طراحی آینده نوجوان',
        goal_summary: '',
        mentor_notes: ''
    });

    // Filtered sessions
    const filteredSessions = useMemo(() => {
        return sessions.filter((s) => {
            const matchesSearch =
                s.client_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                s.client_phone.includes(searchQuery) ||
                s.goal_summary.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
            const matchesCoach = coachFilter === 'all' || s.coach_name === coachFilter;
            return matchesSearch && matchesStatus && matchesCoach;
        });
    }, [sessions, searchQuery, statusFilter, coachFilter]);

    // Handlers
    const handleSaveNote = () => {
        if (!selectedSessionForNotes) return;
        setSessions((prev) =>
            prev.map((s) => (s.id === selectedSessionForNotes.id ? { ...s, mentor_notes: noteDraft } : s))
        );
        setSelectedSessionForNotes(null);
    };

    const handleUpdateStatus = (sessionId: number, newStatus: CoachingSessionItem['status']) => {
        setSessions((prev) =>
            prev.map((s) => (s.id === sessionId ? { ...s, status: newStatus } : s))
        );
    };

    const handleCreateSession = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newSessionForm.client_name || !newSessionForm.client_phone) return;

        const newSession: CoachingSessionItem = {
            id: Date.now(),
            client_name: newSessionForm.client_name,
            client_phone: newSessionForm.client_phone,
            client_type: newSessionForm.client_type,
            coach_name: newSessionForm.coach_name,
            coach_role: newSessionForm.coach_name.includes('بیدی') ? 'کوچ ارشد و منتور استراتژیک' : 'کوچ تخصصی مرکز رشد',
            date: newSessionForm.date,
            time: newSessionForm.time,
            format: newSessionForm.format,
            room_url: newSessionForm.format === 'online' ? 'https://skyroom.online/ch/drbidi/coaching-room-1' : undefined,
            location: newSessionForm.format === 'in_person' ? 'مرکز رشد دکتر بیدی، سالن مشاوره VIP' : undefined,
            package_name: newSessionForm.package_name,
            session_number: 1,
            total_sessions: 6,
            status: 'confirmed',
            goal_summary: newSessionForm.goal_summary || 'جلسه کوچینگ و تعیین مسیر رشد فردی',
            mentor_notes: newSessionForm.mentor_notes,
            created_at: 'هم‌اکنون'
        };

        setSessions((prev) => [newSession, ...prev]);
        setIsNewSessionModalOpen(false);
        setNewSessionForm({
            client_name: '',
            client_phone: '',
            client_type: 'نوجوان',
            coach_name: 'دکتر علیرضا بیدی',
            date: 'به‌زودی اعلام می‌شود',
            time: 'به‌زودی اعلام می‌شود',
            format: 'online',
            package_name: 'مسیر ۱۲ مرحله‌ای طراحی آینده نوجوان',
            goal_summary: '',
            mentor_notes: ''
        });
    };

    const stats = {
        total_sessions: sessions.length,
        pending_requests: sessions.filter((s) => s.status === 'pending').length + intakes.filter((i) => i.status === 'new').length,
        active_coaches: coaches.length,
        satisfaction_rate: sessions.length > 0 ? 100 : 0
    };

    return (
        <div className="flex flex-col gap-6" dir="rtl">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-2.5 text-xs font-bold text-amber-900 dark:border-amber-700/40 dark:bg-amber-900/20 dark:text-amber-200">
                <span>داده‌های این بخش جهت نمایش پیش‌نمایش است و به‌صورت داده آزمایشی ارائه می‌شوند.</span>
                <span className="rounded-lg bg-amber-200/80 px-2.5 py-0.5 text-[11px] font-black text-amber-950 dark:bg-amber-800/60 dark:text-amber-100">
                    داده آزمایشی
                </span>
            </div>
            {/* Top Hero Banner */}
            <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-900 via-brand-900 to-navy p-6 text-white shadow-lift md:p-8">
                <div className="pointer-events-none absolute -left-12 -top-20 size-72 rounded-full bg-brand-400/20 blur-3xl" />
                <div className="pointer-events-none absolute -right-12 bottom-0 size-60 rounded-full bg-emerald-500/10 blur-2xl" />

                <div className="relative flex flex-wrap items-end justify-between gap-5">
                    <div>
                        <div className="flex items-center gap-2 text-xs font-black text-brand-200">
                            <HeartHandshake className="size-4" />
                            <span>سامانه جامع مدیریت کوچینگ و منتورینگ تخصصی</span>
                        </div>
                        <h1 className="mt-2 text-2xl font-black md:text-3xl text-white">
                            استودیو کوچینگ دکتر علیرضا بیدی
                        </h1>
                        <p className="mt-2 max-w-2xl text-xs md:text-sm leading-6 text-white/70">
                            مدیریت یکپارچه جلسات ۱ به ۱، تقویم اساتید، پکیج‌های هدایت تحصیلی و شغلی نوجوانان، و پرونده یادداشت‌های محرمانه منتورینگ.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <button
                            type="button"
                            onClick={() => setIsNewSessionModalOpen(true)}
                            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs md:text-sm font-black text-brand-900 shadow-soft hover:bg-brand-50 transition-all active:scale-95"
                        >
                            <Plus className="size-4" />
                            <span>ثبت جلسه کوچینگ جدید</span>
                        </button>
                        <Link
                            href="/coaching"
                            target="_blank"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs font-bold text-white backdrop-blur-md hover:bg-white/20 transition-all"
                        >
                            <ExternalLink className="size-3.5" />
                            <span>صفحه عمومی کوچینگ</span>
                        </Link>
                    </div>
                </div>

                {/* KPI Metrics Strip */}
                <div className="relative mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 border-t border-white/10 pt-5">
                    <div className="rounded-xl bg-white/10 p-3.5 backdrop-blur-md">
                        <div className="text-[11px] font-bold text-white/60">کل جلسات برگزار شده</div>
                        <div className="mt-1 text-xl md:text-2xl font-black text-white">{toFa(stats.total_sessions)}</div>
                        <div className="mt-0.5 text-[10px] font-bold text-emerald-300">نوبت‌های ۱ به ۱ ثبت‌شده</div>
                    </div>

                    <div className="rounded-xl bg-white/10 p-3.5 backdrop-blur-md">
                        <div className="text-[11px] font-bold text-white/60">جلسات در انتظار تایید / بررسی</div>
                        <div className="mt-1 text-xl md:text-2xl font-black text-amber-300">{toFa(stats.pending_requests)}</div>
                        <div className="mt-0.5 text-[10px] font-bold text-amber-200">نیازمند اقدام مربی</div>
                    </div>

                    <div className="rounded-xl bg-white/10 p-3.5 backdrop-blur-md">
                        <div className="text-[11px] font-bold text-white/60">کوچ‌ها و منتورهای فعال</div>
                        <div className="mt-1 text-xl md:text-2xl font-black text-white">{toFa(stats.active_coaches)}</div>
                        <div className="mt-0.5 text-[10px] font-bold text-white/70">به سرپرستی دکتر بیدی</div>
                    </div>

                    <div className="rounded-xl bg-white/10 p-3.5 backdrop-blur-md">
                        <div className="text-[11px] font-bold text-white/60">شاخص رضایت مراجعین</div>
                        <div className="mt-1 text-xl md:text-2xl font-black text-emerald-300">{toFa(stats.satisfaction_rate)}٪</div>
                        <div className="mt-0.5 text-[10px] font-bold text-emerald-200">بر اساس نظرسنجی جلسات</div>
                    </div>
                </div>
            </section>

            {/* Navigation Tabs */}
            <div className="flex border-b border-navy/10 dark:border-white/10 gap-2 overflow-x-auto pb-1">
                <button
                    type="button"
                    onClick={() => setActiveTab('sessions')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-xs md:text-sm font-black rounded-t-xl transition-all ${
                        activeTab === 'sessions'
                            ? 'border-b-2 border-brand-600 bg-white dark:bg-navy/60 text-brand-700 dark:text-brand-300 shadow-xs'
                            : 'text-navy/60 dark:text-white/60 hover:text-navy dark:hover:text-white'
                    }`}
                >
                    <Calendar className="size-4" />
                    <span>جلسات و تقویم نوبت‌ها ({toFa(sessions.length)})</span>
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab('packages')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-xs md:text-sm font-black rounded-t-xl transition-all ${
                        activeTab === 'packages'
                            ? 'border-b-2 border-brand-600 bg-white dark:bg-navy/60 text-brand-700 dark:text-brand-300 shadow-xs'
                            : 'text-navy/60 dark:text-white/60 hover:text-navy dark:hover:text-white'
                    }`}
                >
                    <Award className="size-4" />
                    <span>بسته‌ها و پکیج‌های کوچینگ ({toFa(packages.length)})</span>
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab('coaches')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-xs md:text-sm font-black rounded-t-xl transition-all ${
                        activeTab === 'coaches'
                            ? 'border-b-2 border-brand-600 bg-white dark:bg-navy/60 text-brand-700 dark:text-brand-300 shadow-xs'
                            : 'text-navy/60 dark:text-white/60 hover:text-navy dark:hover:text-white'
                    }`}
                >
                    <Users className="size-4" />
                    <span>اساتید و مربیان مرکز ({toFa(coaches.length)})</span>
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab('intakes')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-xs md:text-sm font-black rounded-t-xl transition-all ${
                        activeTab === 'intakes'
                            ? 'border-b-2 border-brand-600 bg-white dark:bg-navy/60 text-brand-700 dark:text-brand-300 shadow-xs'
                            : 'text-navy/60 dark:text-white/60 hover:text-navy dark:hover:text-white'
                    }`}
                >
                    <MessageSquare className="size-4" />
                    <span>درخواست‌های مشاوره اولیه ({toFa(intakes.length)})</span>
                    {intakes.filter((i) => i.status === 'new').length > 0 && (
                        <span className="size-2 rounded-full bg-rose-500" />
                    )}
                </button>
            </div>

            {/* TAB 1: SESSIONS */}
            {activeTab === 'sessions' && (
                <div className="flex flex-col gap-4">
                    {/* Filter & Search Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-navy/5 bg-white p-3.5 shadow-soft dark:border-white/5 dark:bg-navy/40">
                        <div className="flex flex-1 min-w-[260px] items-center gap-2 rounded-xl border border-navy/10 bg-soft-gray/50 px-3 py-2 dark:border-white/10 dark:bg-navy/60">
                            <Search className="size-4 text-navy/40 dark:text-white/40" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="جستجوی مراجع، شماره تلفن یا موضوع کوچینگ..."
                                className="w-full bg-transparent text-xs font-bold outline-none placeholder:text-navy/30 dark:placeholder:text-white/30 text-navy dark:text-white"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="rounded-xl border border-navy/10 bg-white px-3 py-2 text-xs font-bold text-navy shadow-xs outline-none dark:border-white/10 dark:bg-navy dark:text-white"
                            >
                                <option value="all">همه وضعیت‌ها</option>
                                <option value="confirmed">تایید شده</option>
                                <option value="pending">در انتظار تایید</option>
                                <option value="completed">برگزار شده</option>
                                <option value="cancelled">لغو شده</option>
                            </select>

                            <select
                                value={coachFilter}
                                onChange={(e) => setCoachFilter(e.target.value)}
                                className="rounded-xl border border-navy/10 bg-white px-3 py-2 text-xs font-bold text-navy shadow-xs outline-none dark:border-white/10 dark:bg-navy dark:text-white"
                            >
                                <option value="all">همه مربیان</option>
                                <option value="دکتر علیرضا بیدی">دکتر علیرضا بیدی</option>
                                <option value="دکتر محمدرضا صادقی">دکتر محمدرضا صادقی</option>
                                <option value="استاد سارا کریمی">استاد سارا کریمی</option>
                            </select>
                        </div>
                    </div>

                    {/* Sessions Table */}
                    <div className="overflow-hidden rounded-2xl border border-navy/5 bg-white shadow-soft dark:border-white/5 dark:bg-navy/40">
                        <div className="overflow-x-auto">
                            <table className="w-full text-right text-xs">
                                <thead>
                                    <tr className="border-b border-navy/5 bg-soft-gray/60 font-black text-navy/50 dark:border-white/5 dark:bg-navy/70 dark:text-white/50">
                                        <th className="px-4 py-3.5">مراجع</th>
                                        <th className="px-4 py-3.5">مربی / کوچ</th>
                                        <th className="px-4 py-3.5">زمان و نحوه جلسه</th>
                                        <th className="px-4 py-3.5">پکیج و جلسه</th>
                                        <th className="px-4 py-3.5">وضعیت</th>
                                        <th className="px-4 py-3.5">یادداشت منتور</th>
                                        <th className="px-4 py-3.5 text-center">عملیات</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-navy/5 dark:divide-white/5">
                                    {filteredSessions.map((session) => {
                                        const currentStatus = statusMeta[session.status] || statusMeta.pending;
                                        const StatusIcon = currentStatus.icon;

                                        return (
                                            <tr key={session.id} className="hover:bg-soft-gray/40 dark:hover:bg-white/5 transition-colors">
                                                {/* Client */}
                                                <td className="px-4 py-3.5">
                                                    <div className="font-black text-navy dark:text-white">{session.client_name}</div>
                                                    <div className="flex items-center gap-1.5 text-[10px] text-navy/50 dark:text-white/50 mt-0.5">
                                                        <span>{session.client_phone}</span>
                                                        <span>•</span>
                                                        <span className="rounded bg-navy/5 px-1 dark:bg-white/10 font-bold">{session.client_type}</span>
                                                    </div>
                                                </td>

                                                {/* Coach */}
                                                <td className="px-4 py-3.5">
                                                    <div className="font-bold text-navy dark:text-white">{session.coach_name}</div>
                                                    <div className="text-[10px] text-navy/50 dark:text-white/50 truncate max-w-[140px]">{session.coach_role}</div>
                                                </td>

                                                {/* Date & Format */}
                                                <td className="px-4 py-3.5">
                                                    <div className="flex items-center gap-1.5 font-black text-navy dark:text-white">
                                                        <Calendar className="size-3 text-brand-600" />
                                                        <span>{session.date}</span>
                                                        <span className="text-navy/40 dark:text-white/40">ساعت</span>
                                                        <span>{session.time}</span>
                                                    </div>
                                                    <div className="mt-1 flex items-center gap-1 text-[10px] text-navy/60 dark:text-white/60">
                                                        {session.format === 'online' ? (
                                                            <span className="inline-flex items-center gap-1 rounded bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400 px-1.5 py-0.5 font-bold">
                                                                <Video className="size-3" /> آنلاین (اسکای‌روم)
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 px-1.5 py-0.5 font-bold">
                                                                <MapPin className="size-3" /> حضوری مرکز رشد
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Package */}
                                                <td className="px-4 py-3.5">
                                                    <div className="max-w-[160px] truncate font-bold text-navy dark:text-white" title={session.package_name}>
                                                        {session.package_name}
                                                    </div>
                                                    <div className="text-[10px] font-bold text-brand-600 dark:text-brand-400 mt-0.5">
                                                        جلسه {toFa(session.session_number)} از {toFa(session.total_sessions)}
                                                    </div>
                                                </td>

                                                {/* Status */}
                                                <td className="px-4 py-3.5">
                                                    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-black ${currentStatus.badgeCls}`}>
                                                        <StatusIcon className="size-3" />
                                                        <span>{currentStatus.label}</span>
                                                    </span>
                                                </td>

                                                {/* Notes */}
                                                <td className="px-4 py-3.5 max-w-[180px]">
                                                    {session.mentor_notes ? (
                                                        <div className="line-clamp-2 text-[11px] text-navy/70 dark:text-white/70" title={session.mentor_notes}>
                                                            {session.mentor_notes}
                                                        </div>
                                                    ) : (
                                                        <span className="text-[10px] text-navy/30 dark:text-white/30 italic">بدون یادداشت</span>
                                                    )}
                                                </td>

                                                {/* Actions */}
                                                <td className="px-4 py-3.5">
                                                    <div className="flex items-center justify-center gap-1.5">
                                                        {/* Status Selector dropdown */}
                                                        <select
                                                            value={session.status}
                                                            onChange={(e) => handleUpdateStatus(session.id, e.target.value as any)}
                                                            className="rounded-lg border border-navy/10 bg-soft-gray/50 px-2 py-1 text-[10px] font-bold text-navy dark:border-white/10 dark:bg-navy dark:text-white"
                                                            title="تغییر وضعیت"
                                                        >
                                                            <option value="confirmed">تایید شده</option>
                                                            <option value="pending">در انتظار</option>
                                                            <option value="completed">برگزار شده</option>
                                                            <option value="cancelled">لغو شده</option>
                                                        </select>

                                                        {/* Note Button */}
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setSelectedSessionForNotes(session);
                                                                setNoteDraft(session.mentor_notes || '');
                                                            }}
                                                            className="rounded-lg p-1.5 text-navy/60 hover:bg-soft-gray hover:text-brand-700 dark:text-white/60 dark:hover:bg-white/10"
                                                            title="ثبت / مشاهده یادداشت محرمانه مربی"
                                                        >
                                                            <FileText className="size-3.5" />
                                                        </button>

                                                        {/* Room Link */}
                                                        {session.room_url && (
                                                            <a
                                                                href={session.room_url}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="rounded-lg p-1.5 text-navy/60 hover:bg-soft-gray hover:text-brand-700 dark:text-white/60 dark:hover:bg-white/10"
                                                                title="ورود به اتاق جلسه"
                                                            >
                                                                <ExternalLink className="size-3.5" />
                                                            </a>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}

                                    {filteredSessions.length === 0 && (
                                        <tr>
                                            <td colSpan={7} className="p-8 text-center text-xs text-navy/40 dark:text-white/40">
                                                جلسه‌ای با فیلترهای انتخابی یافت نشد.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 2: PACKAGES */}
            {activeTab === 'packages' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {packages.map((pkg) => (
                        <div
                            key={pkg.id}
                            className="relative flex flex-col justify-between rounded-2xl border border-navy/10 bg-white p-5 shadow-soft dark:border-white/10 dark:bg-navy/40"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="rounded-full bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400 px-2.5 py-1 text-[10px] font-black">
                                        {pkg.target_audience}
                                    </span>
                                    <span className="text-[10px] font-bold text-navy/40 dark:text-white/40">
                                        {toFa(pkg.active_clients)} مراجع فعال
                                    </span>
                                </div>

                                <h3 className="mt-3 text-sm font-black text-navy dark:text-white">{pkg.title}</h3>

                                <div className="mt-4 flex items-baseline gap-1.5 border-b border-navy/5 dark:border-white/5 pb-3">
                                    <span className="text-sm font-black text-brand-600 dark:text-brand-400">
                                        {pkg.price > 0 ? formatPrice(pkg.discount_price || pkg.price) : 'به‌زودی اعلام می‌شود'}
                                    </span>
                                </div>

                                <div className="mt-3 flex items-center justify-between text-xs text-navy/60 dark:text-white/60">
                                    <span>تعداد جلسات: <strong>{toFa(pkg.sessions_count)} جلسه</strong></span>
                                    <span>مدت دوره: <strong>{toFa(pkg.duration_weeks)} هفته</strong></span>
                                </div>

                                <ul className="mt-4 space-y-2 text-[11px] text-navy/70 dark:text-white/70">
                                    {pkg.features.map((feat, i) => (
                                        <li key={i} className="flex items-start gap-1.5">
                                            <Check className="size-3.5 text-brand-600 mt-0.5 shrink-0" />
                                            <span>{feat}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="mt-6 pt-3 border-t border-navy/5 dark:border-white/5 flex items-center justify-between">
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                                    <span className="size-2 rounded-full bg-emerald-500" />
                                    پکیج فعال در سایت
                                </span>
                                <Link
                                    href="/coaching"
                                    className="rounded-lg border border-navy/10 px-3 py-1.5 text-xs font-bold text-navy hover:bg-soft-gray dark:border-white/10 dark:text-white dark:hover:bg-white/10"
                                >
                                    مشاهده در صفحه کوچینگ
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* TAB 3: COACHES */}
            {activeTab === 'coaches' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {coaches.map((coach) => (
                        <div
                            key={coach.id}
                            className="rounded-2xl border border-navy/10 bg-white p-5 shadow-soft dark:border-white/10 dark:bg-navy/40 flex flex-col justify-between"
                        >
                            <div>
                                <div className="flex items-center gap-3">
                                    <div className="size-12 rounded-full bg-gradient-to-br from-brand-600 to-deep-green flex items-center justify-center text-white font-black text-sm shadow-md">
                                        {coach.name.split(' ')[1]?.[0] || 'د'}
                                    </div>
                                    <div>
                                        <h3 className="font-black text-navy dark:text-white text-sm">{coach.name}</h3>
                                        <p className="text-[10px] text-brand-600 dark:text-brand-400 font-bold">{coach.title}</p>
                                    </div>
                                </div>

                                <div className="mt-4 flex flex-wrap gap-1.5">
                                    {coach.specialties.map((spec, i) => (
                                        <span key={i} className="rounded-md bg-soft-gray px-2 py-0.5 text-[10px] font-bold text-navy/70 dark:bg-white/10 dark:text-white/70">
                                            {spec}
                                        </span>
                                    ))}
                                </div>

                                <div className="mt-5 space-y-2 border-t border-navy/5 dark:border-white/5 pt-3 text-xs">
                                    <div className="flex justify-between text-navy/60 dark:text-white/60">
                                        <span>روزهای آزاد در تقویم:</span>
                                        <strong className="text-navy dark:text-white">{coach.available_days || 'به‌زودی اعلام می‌شود'}</strong>
                                    </div>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    setNewSessionForm((prev) => ({ ...prev, coach_name: coach.name }));
                                    setIsNewSessionModalOpen(true);
                                }}
                                className="mt-5 w-full rounded-xl bg-brand-50 py-2.5 text-xs font-black text-brand-800 hover:bg-brand-100 dark:bg-brand-500/10 dark:text-brand-300 dark:hover:bg-brand-500/20 transition-all text-center"
                            >
                                ثبت جلسه با این مربی
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* TAB 4: INTAKES */}
            {activeTab === 'intakes' && (
                <div className="flex flex-col gap-4">
                    <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-4 text-xs text-amber-800 dark:text-amber-300 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <AlertCircle className="size-4 shrink-0" />
                            <span>این مراجعین درخواست اولیه مشاوره یا استعدادیابی ثبت کرده‌اند و منتظر تماس واحد تریاژ هستند.</span>
                        </div>
                        <span className="font-black">{toFa(intakes.length)} پرونده باز</span>
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-navy/5 bg-white shadow-soft dark:border-white/5 dark:bg-navy/40">
                        <div className="overflow-x-auto">
                            <table className="w-full text-right text-xs">
                                <thead>
                                    <tr className="border-b border-navy/5 bg-soft-gray/60 font-black text-navy/50 dark:border-white/5 dark:bg-navy/70 dark:text-white/50">
                                        <th className="px-4 py-3.5">متقاضی</th>
                                        <th className="px-4 py-3.5">پایه / سن</th>
                                        <th className="px-4 py-3.5">چالش اصلی و نیاز مطرح‌شده</th>
                                        <th className="px-4 py-3.5">زمان پیشنهادی</th>
                                        <th className="px-4 py-3.5">وضعیت پیگیری</th>
                                        <th className="px-4 py-3.5 text-center">اقدام</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-navy/5 dark:divide-white/5">
                                    {intakes.map((intake) => (
                                        <tr key={intake.id} className="hover:bg-soft-gray/40 dark:hover:bg-white/5">
                                            <td className="px-4 py-3.5">
                                                <div className="font-black text-navy dark:text-white">{intake.full_name}</div>
                                                <div className="text-[10px] text-navy/50 dark:text-white/50">{intake.phone}</div>
                                            </td>
                                            <td className="px-4 py-3.5 text-navy dark:text-white font-bold">{intake.age_grade}</td>
                                            <td className="px-4 py-3.5 max-w-[240px] text-navy/70 dark:text-white/70">{intake.main_challenge}</td>
                                            <td className="px-4 py-3.5 text-navy/60 dark:text-white/60">{intake.preferred_time}</td>
                                            <td className="px-4 py-3.5">
                                                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                                    intake.status === 'new'
                                                        ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400'
                                                        : 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400'
                                                }`}>
                                                    {intake.status === 'new' ? 'جدید (بدون تماس)' : 'تماس برقرار شد'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5 text-center">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setNewSessionForm({
                                                            client_name: intake.full_name,
                                                            client_phone: intake.phone,
                                                            client_type: 'نوجوان',
                                                            coach_name: 'دکتر علیرضا بیدی',
                                                            date: 'به‌زودی اعلام می‌شود',
                                                            time: 'به‌زودی اعلام می‌شود',
                                                            format: 'online',
                                                            package_name: 'مسیر ۱۲ مرحله‌ای طراحی آینده نوجوان',
                                                            goal_summary: intake.main_challenge,
                                                            mentor_notes: 'تبدیل‌شده از درخواست اولیه تریاژ'
                                                        });
                                                        setIsNewSessionModalOpen(true);
                                                    }}
                                                    className="rounded-lg bg-deep-green px-3 py-1.5 text-xs font-black text-white hover:bg-brand-700 shadow-xs"
                                                >
                                                    تنظیم جلسه کوچینگ
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL 1: MENTOR NOTES */}
            {selectedSessionForNotes && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/60 backdrop-blur-xs">
                    <div className="w-full max-w-lg rounded-2xl border border-navy/10 bg-white p-6 shadow-lift dark:border-white/10 dark:bg-navy">
                        <div className="flex items-center justify-between border-b border-navy/10 pb-3 dark:border-white/10">
                            <div className="flex items-center gap-2 text-sm font-black text-navy dark:text-white">
                                <FileText className="size-4 text-brand-600" />
                                <span>یادداشت محرمانه مربی برای: {selectedSessionForNotes.client_name}</span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedSessionForNotes(null)}
                                className="text-navy/40 hover:text-navy dark:text-white/40 dark:hover:text-white"
                            >
                                <XCircle className="size-5" />
                            </button>
                        </div>

                        <div className="mt-4 space-y-3">
                            <div className="text-xs text-navy/60 dark:text-white/60">
                                این یادداشت فقط در پنل اساتید و منتورها قابل مشاهده است و برای ارزیابی روند پیشرفت مراجع و تکالیف هفتگی ثبت می‌گردد.
                            </div>
                            <textarea
                                value={noteDraft}
                                onChange={(e) => setNoteDraft(e.target.value)}
                                rows={5}
                                placeholder="خلاصه مباحث مطرح‌شده در جلسه، نقاط قوت شناسایی‌شده و تمرین‌های تعیین‌شده برای جلسه بعد..."
                                className="w-full rounded-xl border border-navy/15 p-3 text-xs font-bold leading-6 text-navy outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-white/15 dark:bg-navy/70 dark:text-white"
                            />
                        </div>

                        <div className="mt-5 flex justify-end gap-2 border-t border-navy/10 pt-3 dark:border-white/10">
                            <button
                                type="button"
                                onClick={() => setSelectedSessionForNotes(null)}
                                className="rounded-xl px-4 py-2 text-xs font-bold text-navy/60 hover:bg-soft-gray dark:text-white/60 dark:hover:bg-white/10"
                            >
                                انصراف
                            </button>
                            <button
                                type="button"
                                onClick={handleSaveNote}
                                className="rounded-xl bg-deep-green px-5 py-2 text-xs font-black text-white hover:bg-brand-700 shadow-soft"
                            >
                                ذخیره یادداشت جلسه
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL 2: NEW COACHING SESSION */}
            {isNewSessionModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/60 backdrop-blur-xs">
                    <div className="w-full max-w-xl rounded-2xl border border-navy/10 bg-white p-6 shadow-lift dark:border-white/10 dark:bg-navy">
                        <div className="flex items-center justify-between border-b border-navy/10 pb-3 dark:border-white/10">
                            <div className="flex items-center gap-2 text-sm font-black text-navy dark:text-white">
                                <Plus className="size-4 text-brand-600" />
                                <span>ثبت و زمان‌بندی جلسه کوچینگ جدید</span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsNewSessionModalOpen(false)}
                                className="text-navy/40 hover:text-navy dark:text-white/40 dark:hover:text-white"
                            >
                                <XCircle className="size-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateSession} className="mt-4 space-y-3.5 text-xs">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block mb-1 font-bold text-navy dark:text-white">نام مراجع / دانش‌پذیر</label>
                                    <input
                                        type="text"
                                        required
                                        value={newSessionForm.client_name}
                                        onChange={(e) => setNewSessionForm({ ...newSessionForm, client_name: e.target.value })}
                                        placeholder="مثال: آروین سهرابی"
                                        className="w-full rounded-xl border border-navy/15 px-3 py-2 text-xs font-bold text-navy outline-none focus:border-brand-500 dark:border-white/15 dark:bg-navy/70 dark:text-white"
                                    />
                                </div>

                                <div>
                                    <label className="block mb-1 font-bold text-navy dark:text-white">شماره تماس مراجع یا والدین</label>
                                    <input
                                        type="tel"
                                        required
                                        value={newSessionForm.client_phone}
                                        onChange={(e) => setNewSessionForm({ ...newSessionForm, client_phone: e.target.value })}
                                        placeholder="0912..."
                                        className="w-full rounded-xl border border-navy/15 px-3 py-2 text-xs font-bold text-navy outline-none focus:border-brand-500 dark:border-white/15 dark:bg-navy/70 dark:text-white"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block mb-1 font-bold text-navy dark:text-white">مربی / کوچ جلسه</label>
                                    <select
                                        value={newSessionForm.coach_name}
                                        onChange={(e) => setNewSessionForm({ ...newSessionForm, coach_name: e.target.value })}
                                        className="w-full rounded-xl border border-navy/15 px-3 py-2 text-xs font-bold text-navy outline-none focus:border-brand-500 dark:border-white/15 dark:bg-navy/70 dark:text-white"
                                    >
                                        <option value="دکتر علیرضا بیدی">دکتر علیرضا بیدی</option>
                                        <option value="دکتر محمدرضا صادقی">دکتر محمدرضا صادقی</option>
                                        <option value="استاد سارا کریمی">استاد سارا کریمی</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block mb-1 font-bold text-navy dark:text-white">پکیج یا عنوان خدمت</label>
                                    <select
                                        value={newSessionForm.package_name}
                                        onChange={(e) => setNewSessionForm({ ...newSessionForm, package_name: e.target.value })}
                                        className="w-full rounded-xl border border-navy/15 px-3 py-2 text-xs font-bold text-navy outline-none focus:border-brand-500 dark:border-white/15 dark:bg-navy/70 dark:text-white"
                                    >
                                        <option value="مسیر ۱۲ مرحله‌ای طراحی آینده نوجوان">مسیر ۱۲ مرحله‌ای طراحی آینده نوجوان</option>
                                        <option value="پکیج کوچینگ هدایت تحصیلی و انتخاب رشته کنکور">پکیج کوچینگ هدایت تحصیلی و انتخاب رشته کنکور</option>
                                        <option value="پکیج کوچینگ کارآفرینی و مهارت‌های کسب‌وکار">پکیج کوچینگ کارآفرینی و مهارت‌های کسب‌وکار</option>
                                        <option value="جلسه تکمیلی تحلیل استعدادیابی">جلسه تکمیلی تحلیل استعدادیابی</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="block mb-1 font-bold text-navy dark:text-white">تاریخ جلسه</label>
                                    <input
                                        type="text"
                                        value={newSessionForm.date}
                                        onChange={(e) => setNewSessionForm({ ...newSessionForm, date: e.target.value })}
                                        placeholder="به‌زودی اعلام می‌شود"
                                        className="w-full rounded-xl border border-navy/15 px-3 py-2 text-xs font-bold text-navy outline-none focus:border-brand-500 dark:border-white/15 dark:bg-navy/70 dark:text-white"
                                    />
                                </div>

                                <div>
                                    <label className="block mb-1 font-bold text-navy dark:text-white">ساعت جلسه</label>
                                    <input
                                        type="text"
                                        value={newSessionForm.time}
                                        onChange={(e) => setNewSessionForm({ ...newSessionForm, time: e.target.value })}
                                        placeholder="ساعت جلسه"
                                        className="w-full rounded-xl border border-navy/15 px-3 py-2 text-xs font-bold text-navy outline-none focus:border-brand-500 dark:border-white/15 dark:bg-navy/70 dark:text-white"
                                    />
                                </div>

                                <div>
                                    <label className="block mb-1 font-bold text-navy dark:text-white">فرمت برگزاری</label>
                                    <select
                                        value={newSessionForm.format}
                                        onChange={(e) => setNewSessionForm({ ...newSessionForm, format: e.target.value as any })}
                                        className="w-full rounded-xl border border-navy/15 px-3 py-2 text-xs font-bold text-navy outline-none focus:border-brand-500 dark:border-white/15 dark:bg-navy/70 dark:text-white"
                                    >
                                        <option value="online">آنلاین (اسکای‌روم)</option>
                                        <option value="in_person">حضوری در مرکز رشد</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block mb-1 font-bold text-navy dark:text-white">موضوع و هدف جلسه</label>
                                <input
                                    type="text"
                                    value={newSessionForm.goal_summary}
                                    onChange={(e) => setNewSessionForm({ ...newSessionForm, goal_summary: e.target.value })}
                                    placeholder="موضوع و هدف اصلی جلسه"
                                    className="w-full rounded-xl border border-navy/15 px-3 py-2 text-xs font-bold text-navy outline-none focus:border-brand-500 dark:border-white/15 dark:bg-navy/70 dark:text-white"
                                />
                            </div>

                            <div className="mt-5 flex justify-end gap-2 border-t border-navy/10 pt-3 dark:border-white/10">
                                <button
                                    type="button"
                                    onClick={() => setIsNewSessionModalOpen(false)}
                                    className="rounded-xl px-4 py-2 text-xs font-bold text-navy/60 hover:bg-soft-gray dark:text-white/60 dark:hover:bg-white/10"
                                >
                                    انصراف
                                </button>
                                <button
                                    type="submit"
                                    className="rounded-xl bg-deep-green px-5 py-2 text-xs font-black text-white hover:bg-brand-700 shadow-soft"
                                >
                                    تایید و افزودن به تقویم
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

AdminCoachingIndex.layout = (page: ReactNode) => <AdminLayout title="سامانه جامع کوچینگ و جلسات">{page}</AdminLayout>;
