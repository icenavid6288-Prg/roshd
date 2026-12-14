import { useState } from 'react';
import { Download, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { TalentCompassIcon } from '@/Components/ui/StudioIcons';
import { formatNumber } from '@/lib/format';
import { vibrate } from '@/lib/haptics';
import { useDiscoveryWizard } from '@/hooks/useDiscoveryWizard';
import PersonalizedRoadmapRadar from '@/Components/Home/PersonalizedRoadmapRadar';

interface IntelligenceMetric {
    title: string;
    score: number;
    highlight?: boolean;
}

const TALENTS: IntelligenceMetric[] = [
    { title: 'هوش فضایی و تجسمی', score: 94, highlight: true },
    { title: 'هوش درون‌فردی (خودآگاهی)', score: 88, highlight: true },
    { title: 'هوش کلامی و ارتباطی', score: 82 },
    { title: 'هوش منطقی و محاسباتی', score: 76 },
];

export default function TalentRadarSnapshot() {
    const [downloaded, setDownloaded] = useState(false);
    const { profile, updateDraftField } = useDiscoveryWizard();

    return (
        <div className="overflow-hidden rounded-3xl border border-[var(--site-border)] bg-[var(--site-surface)] p-6 shadow-[var(--site-shadow-card)] md:p-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--site-border)] pb-4">
                <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] text-[var(--site-accent-ink)]">
                        <TalentCompassIcon className="size-5" />
                    </span>
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-black text-[var(--site-text)] md:text-base">
                                کارنامه راداری استعدادیابی و پیشرفت نقشه راه شخصی
                            </h3>
                            <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-black text-amber-700 dark:text-amber-300">
                                داده آزمایشی
                            </span>
                        </div>
                        <span className="text-xs text-[var(--site-text-muted)]">
                            تحلیل علمی آزمون هاوارد گاردنر و نقشه مسیر یادگیری
                        </span>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        vibrate();
                        setDownloaded(true);
                        setTimeout(() => setDownloaded(false), 3500);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] px-3 py-1.5 text-xs font-bold text-[var(--site-primary-ink)] hover:border-[var(--site-border-strong)] cursor-pointer"
                >
                    {downloaded ? <CheckCircle2 className="size-3.5 text-[var(--site-primary-ink)]" /> : <Download className="size-3.5" />}
                    {downloaded ? 'خروجی PDF نیازمند اتصال سرویس است' : 'خروجی گزارش PDF (نیازمند اتصال سرویس)'}
                </button>
            </div>

            {/* Interactive Recharts Radar Chart for Personalized Roadmap */}
            <PersonalizedRoadmapRadar
                profile={profile}
                onSelectGoal={(goalId) => updateDraftField('goalId', goalId)}
                variant="dashboard"
            />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {TALENTS.map((t) => (
                    <div
                        key={t.title}
                        className={`rounded-2xl border p-4 transition-colors ${
                            t.highlight
                                ? 'border-[var(--site-accent)] bg-[var(--site-card)]'
                                : 'border-[var(--site-border)] bg-[var(--site-card)]'
                        }`}
                    >
                        <div className="flex items-center justify-between text-xs font-bold">
                            <span className={t.highlight ? 'text-[var(--site-text)] font-black' : 'text-[var(--site-text-muted)]'}>
                                {t.title}
                            </span>
                            <span className="font-mono text-sm font-black text-[var(--site-primary-ink)]">
                                {formatNumber(t.score)}٪
                            </span>
                        </div>
                        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full border border-[var(--site-border)] bg-[var(--site-surface)]">
                            <div
                                className={`h-full rounded-full ${
                                    t.highlight
                                        ? 'bg-[var(--site-accent)]'
                                        : 'bg-[var(--site-primary)]'
                                }`}
                                style={{ width: `${t.score}%` }}
                            />
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] px-4 py-3">
                <div className="flex items-center gap-2 text-xs font-black text-[var(--site-text)]">
                    <ShieldCheck className="size-4 text-[var(--site-primary-ink)] shrink-0" />
                    <span>توصیه هدایت شغلی:</span>
                    <span className="font-bold text-[var(--site-text-muted)]">
                        رشته‌های مهندسی خلاق، طراحی معماری، فناوری اطلاعات و علوم تصمیم‌گیری
                    </span>
                </div>
                <span className="text-[0.68rem] font-bold text-[var(--site-primary-ink)]">
                    تأییدشده توسط دکتر بیدی
                </span>
            </div>
        </div>
    );
}
