import { useState } from 'react';
import {
    Users,
    ShieldCheck,
} from 'lucide-react';
import {
    GoalFocusIcon,
    TalentCompassIcon,
} from '@/Components/ui/StudioIcons';
import { formatNumber } from '@/lib/format';
import { vibrate } from '@/lib/haptics';

interface IntelligenceMetric {
    label: string;
    score: number;
    highlight?: boolean;
}

const INTELLIGENCES: IntelligenceMetric[] = [
    { label: 'هوش فضایی و تجسمی', score: 94, highlight: true },
    { label: 'هوش درون‌فردی (خودآگاهی)', score: 88 },
    { label: 'هوش کلامی و زبانی', score: 82 },
    { label: 'هوش منطقی و محاسباتی', score: 76 },
];

export default function TalentCompassHeroVisual() {
    const [activeTab, setActiveTab] = useState<'radar' | 'roadmap'>('radar');

    return (
        <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            {/* Main Interactive Editorial Card */}
            <div className="relative overflow-hidden rounded-[2rem] border border-[var(--site-border)] bg-[var(--site-surface)] p-6 shadow-[var(--site-shadow-card)] md:p-8">
                {/* Top Header of Card */}
                <div className="flex items-center justify-between border-b border-[var(--site-border)] pb-5">
                    <div className="flex items-center gap-3">
                        <span className="flex size-11 items-center justify-center rounded-2xl bg-[var(--site-primary)] font-black text-[var(--site-primary-contrast)]">
                            <TalentCompassIcon className="size-6" />
                        </span>
                        <div>
                            <div className="flex items-center gap-1.5 text-xs font-black text-[var(--site-accent-ink)]">
                                <GoalFocusIcon className="size-3.5" />
                                <span>سامانه ارزیابی استعداد</span>
                            </div>
                            <span className="text-xs font-bold text-[var(--site-text-muted)]">
                                مدل تلفیقی گاردنر + هالند + MBTI
                            </span>
                        </div>
                    </div>

                    <div className="flex rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] p-1 text-[0.68rem] font-bold">
                        <button
                            type="button"
                            onClick={() => {
                                vibrate();
                                setActiveTab('radar');
                            }}
                            className={`rounded-lg px-2.5 py-1 transition-all cursor-pointer ${
                                activeTab === 'radar'
                                    ? 'bg-[var(--site-primary)] text-[var(--site-primary-contrast)] font-black'
                                    : 'text-[var(--site-text-muted)] hover:text-[var(--site-text)]'
                            }`}
                        >
                            کارنامه استعداد
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                vibrate();
                                setActiveTab('roadmap');
                            }}
                            className={`rounded-lg px-2.5 py-1 transition-all cursor-pointer ${
                                activeTab === 'roadmap'
                                    ? 'bg-[var(--site-primary)] text-[var(--site-primary-contrast)] font-black'
                                    : 'text-[var(--site-text-muted)] hover:text-[var(--site-text)]'
                            }`}
                        >
                            نقشه رشد
                        </button>
                    </div>
                </div>

                {/* Tab 1: Talent Intelligence Radar */}
                {activeTab === 'radar' && (
                    <div className="mt-6 space-y-4">
                        <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-[var(--site-text-muted)]">تحلیل هوش‌های ۸گانه هاوارد گاردنر:</span>
                            <span className="font-mono text-[var(--site-primary-ink)]">نمره کل: ۹۲ / ۱۰۰</span>
                        </div>

                        <div className="space-y-3">
                            {INTELLIGENCES.map((item) => (
                                <div key={item.label} className="space-y-1.5">
                                    <div className="flex items-center justify-between text-[0.72rem] font-bold">
                                        <span className={item.highlight ? 'text-[var(--site-accent-ink)] font-black' : 'text-[var(--site-text)]'}>
                                            {item.label}
                                        </span>
                                        <span className="font-mono text-[var(--site-text-muted)]">{formatNumber(item.score)}٪</span>
                                    </div>
                                    <div className="h-2 w-full overflow-hidden rounded-full border border-[var(--site-border)] bg-[var(--site-card)]">
                                        <div
                                            className={`h-full rounded-full transition-all duration-700 ${
                                                item.highlight
                                                    ? 'bg-[var(--site-accent)]'
                                                    : 'bg-[var(--site-primary)]'
                                            }`}
                                            style={{ width: `${item.score}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Top Match Tag */}
                        <div className="mt-4 flex items-center justify-between rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] p-3.5 text-xs">
                            <div className="flex items-center gap-2 text-[var(--site-accent-ink)]">
                                <GoalFocusIcon className="size-4" />
                                <span>پیشنهاد اولویت انتخاب رشته:</span>
                            </div>
                            <span className="font-black text-[var(--site-text)]">ریاضی و معماری / طراحی نوآورانه</span>
                        </div>
                    </div>
                )}

                {/* Tab 2: Roadmap Milestones */}
                {activeTab === 'roadmap' && (
                    <div className="mt-6 space-y-3">
                        {[
                            { step: '۱', title: 'آزمون علمی MBTI و گاردنر', status: 'تکمیل شده', done: true },
                            { step: '۲', title: 'جلسه ارزیابی تخصصی با دکتر بیدی', status: 'تکمیل شده', done: true },
                            { step: '۳', title: 'تدوین کارنامه جامع ۳۰ صفحه‌ای', status: 'آماده تحویل', done: true },
                            { step: '۴', title: 'کوچینگ ماهانه پیشرفت تحصیلی', status: 'در حال اجرا', done: false },
                        ].map((m) => (
                            <div
                                key={m.step}
                                className="flex items-center justify-between rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] p-3 text-xs"
                            >
                                <div className="flex items-center gap-2.5">
                                    <span className={`flex size-6 items-center justify-center rounded-lg text-[0.7rem] font-black ${
                                        m.done
                                            ? 'bg-[var(--site-primary)] text-[var(--site-primary-contrast)]'
                                            : 'border border-[var(--site-border)] bg-[var(--site-surface)] text-[var(--site-text)]'
                                    }`}>
                                        {m.step}
                                    </span>
                                    <span className="font-bold text-[var(--site-text)]">{m.title}</span>
                                </div>
                                <span className={`text-[0.68rem] font-black ${m.done ? 'text-[var(--site-primary-ink)]' : 'text-[var(--site-accent-ink)]'}`}>
                                    {m.status}
                                </span>
                            </div>
                        ))}
                    </div>
                )}

                {/* Bottom Trust Chips */}
                <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[var(--site-border)] pt-5">
                    <div className="flex items-center gap-2.5 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] p-3">
                        <Users className="size-4 text-[var(--site-primary-ink)]" />
                        <div>
                            <div className="text-xs font-black text-[var(--site-text)]">+۱٬۰۲۵ نفر</div>
                            <div className="text-[0.62rem] text-[var(--site-text-muted)]">دانش‌آموز هدایت‌شده</div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2.5 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] p-3">
                        <ShieldCheck className="size-4 text-[var(--site-accent-ink)]" />
                        <div>
                            <div className="text-xs font-black text-[var(--site-text)]">۹۷٪ رضایت</div>
                            <div className="text-[0.62rem] text-[var(--site-text-muted)]">تضمین بازگشت وجه</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
