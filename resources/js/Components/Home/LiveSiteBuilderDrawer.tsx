import React, { useState } from 'react';
import {
    Check,
    Compass,
    Eye,
    EyeOff,
    FolderTree,
    HelpCircle,
    Layers,
    Palette,
    Plus,
    RotateCcw,
    SlidersHorizontal,
    Trash2,
    X,
} from 'lucide-react';
import { DesignSystemSwatchIcon } from '@/Components/ui/StudioIcons';
import SiteThemeColorCustomizer from '@/Components/Admin/SiteThemeColorCustomizer';
import {
    addDynamicCategory,
    addDynamicCustomBox,
    addDynamicQuestion,
    addDynamicTalentAxis,
    applySiteBuilderPreset,
    removeDynamicCategory,
    removeDynamicCustomBox,
    removeDynamicQuestion,
    removeDynamicTalentAxis,
    toggleDynamicStage,
    type DynamicSiteBuilderConfig,
} from '@/lib/dynamicSiteBuilder';
import { toFa } from '@/lib/format';

export type SiteBuilderTabId = 'stages_boxes' | 'questions' | 'talents' | 'categories' | 'theme_colors';

interface LiveSiteBuilderDrawerProps {
    isOpen: boolean;
    initialTab?: SiteBuilderTabId;
    config: DynamicSiteBuilderConfig;
    allEvents?: any[];
    allProducts?: any[];
    allCourses?: any[];
    onUpdateConfig: (next: DynamicSiteBuilderConfig) => void;
    onClose: () => void;
}

export default function LiveSiteBuilderDrawer({
    isOpen,
    initialTab = 'stages_boxes',
    config,
    allEvents = [],
    allProducts = [],
    allCourses = [],
    onUpdateConfig,
    onClose,
}: LiveSiteBuilderDrawerProps) {
    const [activeTab, setActiveTab] = useState<SiteBuilderTabId>(initialTab);

    // New Question Form State
    const [newQuestionTitle, setNewQuestionTitle] = useState('');
    const [newQuestionKicker, setNewQuestionKicker] = useState('سوال سفارشی جدید');
    const [newQuestionOptionsText, setNewQuestionOptionsText] = useState(
        'گزینه اول، گزینه دوم، گزینه سوم'
    );

    // New Option Form State per Question
    const [newOptionTitleByQ, setNewOptionTitleByQ] = useState<Record<string, string>>({});
    const [newOptionSubByQ, setNewOptionSubByQ] = useState<Record<string, string>>({});

    // New Talent Axis Form State
    const [newTalentSubject, setNewTalentSubject] = useState('');
    const [newTalentShort, setNewTalentShort] = useState('');
    const [newTalentBase, setNewTalentBase] = useState(68);
    const [newTalentTarget, setNewTalentTarget] = useState(92);
    const [newTalentTip, setNewTalentTip] = useState(
        'تحلیل و راهکار اختصاصی برای تقویت این بعد از استعداد نوجوان'
    );

    // New Category Form State
    const [newCategoryLabel, setNewCategoryLabel] = useState('');
    const [newCategoryHeading, setNewCategoryHeading] = useState('');

    // New Custom Box Form State
    const [newBoxCategoryId, setNewBoxCategoryId] = useState(
        config.categories[0]?.id || 'webinars'
    );
    const [newBoxTitle, setNewBoxTitle] = useState('');
    const [newBoxSubtitle, setNewBoxSubtitle] = useState('');
    const [newBoxBadge, setNewBoxBadge] = useState('جدید');
    const [newBoxMeta, setNewBoxMeta] = useState('ثبت‌نام فعال');

    // New Proof Metric Form State
    const [newMetricValue, setNewMetricValue] = useState('');
    const [newMetricLabel, setNewMetricLabel] = useState('');

    React.useEffect(() => {
        if (isOpen && initialTab) {
            setActiveTab(initialTab);
        }
    }, [isOpen, initialTab]);

    if (!isOpen) return null;

    const handleToggleHiddenItem = (itemKey: string) => {
        const list = config.hiddenItemKeys || [];
        const exists = list.includes(itemKey);
        const nextList = exists ? list.filter((k) => k !== itemKey) : [...list, itemKey];
        onUpdateConfig({
            ...config,
            activePreset: 'custom',
            hiddenItemKeys: nextList,
        });
    };

    const tabs: { id: SiteBuilderTabId; label: string; countLabel: string; icon: any }[] = [
        {
            id: 'stages_boxes',
            label: '۱. گام‌ها و باکس‌ها',
            countLabel: `${toFa(config.stages.filter((s) => s.enabled).length)} گام`,
            icon: Layers,
        },
        {
            id: 'questions',
            label: '۲. سوال‌ها و گزینه‌ها',
            countLabel: `${toFa(config.questions.filter((q) => q.enabled).length)} سوال`,
            icon: HelpCircle,
        },
        {
            id: 'talents',
            label: '۳. استعدادها (رادار)',
            countLabel: `${toFa(config.talents.filter((t) => t.enabled).length)} محور`,
            icon: Compass,
        },
        {
            id: 'categories',
            label: '۴. دسته‌ها و کارت‌ها',
            countLabel: `${toFa(config.categories.filter((c) => c.enabled).length)} دسته`,
            icon: FolderTree,
        },
        {
            id: 'theme_colors',
            label: '۵. تم و کد رنگ',
            countLabel: config.theme?.primaryHex || '#84B596',
            icon: Palette,
        },
    ];

    return (
        <div
            id="live-site-builder-drawer"
            dir="rtl"
            className="fixed inset-0 z-[120] flex justify-start bg-black/65 backdrop-blur-sm animate-fade-in"
            role="dialog"
            aria-modal="true"
            aria-label="پنل مدیریت داینامیک همه بخش‌های سایت"
        >
            {/* Backdrop click to close */}
            <div className="fixed inset-0" onClick={onClose} />

            {/* Slide-Over Panel */}
            <div className="relative z-10 flex h-full w-full max-w-3xl flex-col bg-[var(--site-bg)] text-[var(--site-text)] border-l border-[var(--site-border-strong)] shadow-2xl">
                {/* Drawer Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--site-border)] bg-[var(--site-surface)] px-6 py-4">
                    <div>
                        <div className="flex items-center gap-2 text-xs font-black text-[var(--site-accent-ink)]">
                            <SlidersHorizontal className="size-4 text-[var(--site-primary-ink)]" />
                            <span>مدیریت و شخصی‌سازی ۱۰۰٪ داینامیک سایت (زنده)</span>
                        </div>
                        <h2 className="mt-1 text-lg font-black text-[var(--site-text)]">
                            تغییر، افزودن یا حذف دسته‌بندی‌ها، سوال‌ها، باکس‌ها و استعدادها
                        </h2>
                    </div>

                    <button
                        id="close-site-builder-btn"
                        type="button"
                        onClick={onClose}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] px-3.5 py-2 text-xs font-black text-[var(--site-text)] hover:border-[var(--site-border-strong)] cursor-pointer"
                    >
                        <span>بستن و مشاهده سایت</span>
                        <X className="size-4" />
                    </button>
                </div>

                {/* Instant Launch Presets Strip */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--site-border)] bg-[var(--site-bg)] px-6 py-3">
                    <div className="text-xs font-bold text-[var(--site-text-muted)]">
                        <span className="text-[var(--site-accent-ink)] font-black">حالت‌های آماده چیدمان: </span>
                        <span>اگر در ابتدای کار هستید و همه محتواها آماده نیست، حالت شروع سبک را بزنید:</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            id="preset-minimal-start-btn"
                            type="button"
                            onClick={() =>
                                onUpdateConfig(applySiteBuilderPreset(config, 'minimal_start'))
                            }
                            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-black transition cursor-pointer ${
                                config.activePreset === 'minimal_start'
                                    ? 'bg-[var(--site-accent)] text-[#18201D] shadow-sm'
                                    : 'border border-[var(--site-border)] bg-[var(--site-card)] text-[var(--site-accent-ink)] hover:border-[var(--site-accent)]'
                            }`}
                        >
                            <DesignSystemSwatchIcon className="size-3.5" />
                            <span>حالت شروع سبک (اولِ کار · مینیمال)</span>
                        </button>

                        <button
                            id="preset-full-studio-btn"
                            type="button"
                            onClick={() =>
                                onUpdateConfig(applySiteBuilderPreset(config, 'full'))
                            }
                            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-black transition cursor-pointer ${
                                config.activePreset === 'full'
                                    ? 'bg-[var(--site-primary)] text-[var(--site-primary-contrast)] shadow-sm'
                                    : 'border border-[var(--site-border)] bg-[var(--site-card)] text-[var(--site-text)] hover:border-[var(--site-border-strong)]'
                            }`}
                        >
                            <RotateCcw className="size-3.5" />
                            <span>بازگردانی حالت کامل استودیو</span>
                        </button>
                    </div>
                </div>

                {/* 5 Builder Navigation Tabs */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 border-b border-[var(--site-border)] bg-[var(--site-surface)] px-6 py-3">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const active = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                id={`builder-tab-${tab.id}`}
                                type="button"
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center justify-between gap-1.5 rounded-xl px-2.5 py-2.5 text-right text-[11px] font-black transition cursor-pointer ${
                                    active
                                        ? 'bg-[var(--site-primary)] text-[var(--site-primary-contrast)] shadow-sm'
                                        : 'border border-[var(--site-border)] bg-[var(--site-card)] text-[var(--site-text-muted)] hover:text-[var(--site-text)]'
                                }`}
                            >
                                <span className="flex items-center gap-1.5 min-w-0">
                                    <Icon className="size-3.5 shrink-0" />
                                    <span className="leading-tight">{tab.label}</span>
                                </span>
                                <span
                                    className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-mono ${
                                        active
                                            ? 'bg-black/15 text-[var(--site-primary-contrast)]'
                                            : 'bg-[var(--site-surface)] text-[var(--site-accent-ink)]'
                                    }`}
                                >
                                    {tab.countLabel}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Scrollable Body Content */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* ═════════════════════════════════════════════════════════
                        TAB 1: STAGES & BOXES (گام‌ها و باکس‌های صفحه)
                       ═════════════════════════════════════════════════════════ */}
                    {activeTab === 'stages_boxes' && (
                        <div className="space-y-6">
                            {/* 1A. Toggle & Rename the 4 Guided Stages */}
                            <div className="rounded-2xl border border-white/12 bg-white/[0.03] p-5 space-y-4">
                                <div>
                                    <h3 className="text-sm font-black text-[var(--site-primary-ink)]">
                                        ۱. مدیریت گام‌های ۴ گانه بالای صفحه (فعال‌سازی / برداشتن / تغییر نام)
                                    </h3>
                                    <p className="mt-1 text-xs text-slate-300">
                                        هر گامی را که فعلاً نیاز ندارید خاموش کنید تا از نوار بالای صفحه برداشته شود.
                                    </p>
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2">
                                    {config.stages.map((stage) => (
                                        <div
                                            key={stage.id}
                                            className={`rounded-xl border p-3.5 transition ${
                                                stage.enabled
                                                    ? 'border-[var(--site-primary)] bg-[var(--site-card)]'
                                                    : 'border-white/10 bg-black/40 opacity-60'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between gap-2 mb-2">
                                                <span className="text-xs font-black text-[var(--site-accent-ink)]">
                                                    گام {stage.numberFa}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onUpdateConfig(
                                                            toggleDynamicStage(config, stage.id)
                                                        )
                                                    }
                                                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-black cursor-pointer ${
                                                        stage.enabled
                                                            ? 'bg-[var(--site-primary)] text-[var(--site-primary-contrast)]'
                                                            : 'bg-white/10 text-slate-300'
                                                    }`}
                                                >
                                                    {stage.enabled ? (
                                                        <>
                                                            <Eye className="size-3" />
                                                            <span>فعال در سایت</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <EyeOff className="size-3" />
                                                            <span>مخفی‌شده</span>
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                            <input
                                                type="text"
                                                value={stage.shortTitle}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    onUpdateConfig({
                                                        ...config,
                                                        activePreset: 'custom',
                                                        stages: config.stages.map((s) =>
                                                            s.id === stage.id
                                                                ? { ...s, shortTitle: val }
                                                                : s
                                                        ),
                                                    });
                                                }}
                                                className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-1.5 text-xs font-bold text-white"
                                                aria-label={`عنوان گام ${stage.numberFa}`}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* 1B. Toggle Page Boxes On/Off */}
                            <div className="rounded-2xl border border-white/12 bg-white/[0.03] p-5 space-y-4">
                                <div>
                                    <h3 className="text-sm font-black text-[var(--site-primary-ink)]">
                                        ۲. نمایش یا برداشتن باکس‌های صفحه (Boxes Toggle)
                                    </h3>
                                    <p className="mt-1 text-xs text-slate-300">
                                        هر باکسی که هنوز محتوایش آماده نیست را با یک کلیک بردارید یا دوباره فعال کنید:
                                    </p>
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2">
                                    {[
                                        {
                                            id: 'toggle-box-cinema',
                                            label: 'باکس قاب سینمایی ۳ پرده‌ای (گام ۱)',
                                            checked: config.heroBox.showCinemaBox,
                                            onChange: (v: boolean) =>
                                                onUpdateConfig({
                                                    ...config,
                                                    activePreset: 'custom',
                                                    heroBox: { ...config.heroBox, showCinemaBox: v },
                                                }),
                                        },
                                        {
                                            id: 'toggle-box-proof',
                                            label: 'باکس آمار اعتماد',
                                            checked: config.heroBox.showProofMetrics,
                                            onChange: (v: boolean) =>
                                                onUpdateConfig({
                                                    ...config,
                                                    activePreset: 'custom',
                                                    heroBox: {
                                                        ...config.heroBox,
                                                        showProofMetrics: v,
                                                    },
                                                }),
                                        },
                                        {
                                            id: 'toggle-box-secondary-cta',
                                            label: 'دکمه اکران تمام‌صفحه تیزر سینمایی',
                                            checked: config.heroBox.showSecondaryCta,
                                            onChange: (v: boolean) =>
                                                onUpdateConfig({
                                                    ...config,
                                                    activePreset: 'custom',
                                                    heroBox: {
                                                        ...config.heroBox,
                                                        showSecondaryCta: v,
                                                    },
                                                }),
                                        },
                                        {
                                            id: 'toggle-box-roadmap-cards',
                                            label: 'باکس کارت‌های پیشنهادی نقشه راه (گام ۳)',
                                            checked: config.roadmapBoxes.showThreeStepCards,
                                            onChange: (v: boolean) =>
                                                onUpdateConfig({
                                                    ...config,
                                                    activePreset: 'custom',
                                                    roadmapBoxes: {
                                                        ...config.roadmapBoxes,
                                                        showThreeStepCards: v,
                                                    },
                                                }),
                                        },
                                        {
                                            id: 'toggle-box-radar',
                                            label: 'باکس نمودار راداری استعدادها (گام ۳)',
                                            checked: config.roadmapBoxes.showRadarChartBox,
                                            onChange: (v: boolean) =>
                                                onUpdateConfig({
                                                    ...config,
                                                    activePreset: 'custom',
                                                    roadmapBoxes: {
                                                        ...config.roadmapBoxes,
                                                        showRadarChartBox: v,
                                                    },
                                                }),
                                        },
                                        {
                                            id: 'toggle-box-otp',
                                            label: 'باکس ثبت شماره موبایل OTP (گام ۳)',
                                            checked: config.roadmapBoxes.showOtpRegistrationBox,
                                            onChange: (v: boolean) =>
                                                onUpdateConfig({
                                                    ...config,
                                                    activePreset: 'custom',
                                                    roadmapBoxes: {
                                                        ...config.roadmapBoxes,
                                                        showOtpRegistrationBox: v,
                                                    },
                                                }),
                                        },
                                    ].map((boxToggle) => (
                                        <button
                                            key={boxToggle.id}
                                            id={boxToggle.id}
                                            type="button"
                                            onClick={() => boxToggle.onChange(!boxToggle.checked)}
                                            className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-right text-xs font-bold transition cursor-pointer ${
                                                boxToggle.checked
                                                    ? 'border-[var(--site-primary)] bg-[var(--site-card)] text-white'
                                                    : 'border-white/10 bg-black/40 text-slate-400'
                                            }`}
                                        >
                                            <span>{boxToggle.label}</span>
                                            <span
                                                className={`rounded-lg px-2.5 py-1 text-[10px] font-black ${
                                                    boxToggle.checked
                                                        ? 'bg-[var(--site-primary)] text-[var(--site-primary-contrast)]'
                                                        : 'bg-white/10 text-slate-400'
                                                }`}
                                            >
                                                {boxToggle.checked ? 'فعال' : 'برداشته شد'}
                                            </span>
                                        </button>
                                    ))}
                                </div>

                                {/* Filter which Roadmap Step Types are ready */}
                                {config.roadmapBoxes.showThreeStepCards && (
                                    <div className="pt-3 border-t border-white/10">
                                        <div className="text-xs font-bold text-[var(--site-accent-ink)] mb-2">
                                            کدام نوع پیشنهادها در نقشه راه (گام ۳) آماده نمایش هستند؟
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {(
                                                [
                                                    { key: 'webinar', label: 'پیشنهاد وبینار زنده' },
                                                    { key: 'product', label: 'پیشنهاد کتاب و پادکست' },
                                                    { key: 'course', label: 'پیشنهاد دوره تخصصی' },
                                                ] as const
                                            ).map((item) => {
                                                const active =
                                                    config.roadmapBoxes.enabledStepTypes[item.key];
                                                return (
                                                    <button
                                                        key={item.key}
                                                        type="button"
                                                        onClick={() =>
                                                            onUpdateConfig({
                                                                ...config,
                                                                activePreset: 'custom',
                                                                roadmapBoxes: {
                                                                    ...config.roadmapBoxes,
                                                                    enabledStepTypes: {
                                                                        ...config.roadmapBoxes
                                                                            .enabledStepTypes,
                                                                        [item.key]: !active,
                                                                    },
                                                                },
                                                            })
                                                        }
                                                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-black cursor-pointer ${
                                                            active
                                                                ? 'bg-[var(--site-primary)] text-[var(--site-primary-contrast)]'
                                                                : 'bg-white/10 text-slate-400'
                                                        }`}
                                                    >
                                                        <Check className="size-3.5" />
                                                        <span>{item.label}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* 1C. Edit Hero Texts & Proof Metrics */}
                            <div className="rounded-2xl border border-white/12 bg-white/[0.03] p-5 space-y-4">
                                <h3 className="text-sm font-black text-[var(--site-primary-ink)]">
                                    ۳. ویرایش متن‌ها و شاخص‌های باکس معرفی (گام ۱)
                                </h3>

                                <div className="space-y-3">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-300 mb-1">
                                            سرتیتر طلایی (Kicker)
                                        </label>
                                        <input
                                            type="text"
                                            value={config.heroBox.kicker}
                                            onChange={(e) =>
                                                onUpdateConfig({
                                                    ...config,
                                                    activePreset: 'custom',
                                                    heroBox: {
                                                        ...config.heroBox,
                                                        kicker: e.target.value,
                                                    },
                                                })
                                            }
                                            className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-xs font-bold text-white"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-300 mb-1">
                                            تیتر اصلی صفحه (Headline)
                                        </label>
                                        <input
                                            id="builder-hero-headline-input"
                                            type="text"
                                            value={config.heroBox.headline}
                                            onChange={(e) =>
                                                onUpdateConfig({
                                                    ...config,
                                                    activePreset: 'custom',
                                                    heroBox: {
                                                        ...config.heroBox,
                                                        headline: e.target.value,
                                                    },
                                                })
                                            }
                                            className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-sm font-black text-white"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-300 mb-1">
                                            توضیحات راهنما (Lead)
                                        </label>
                                        <textarea
                                            rows={2}
                                            value={config.heroBox.lead}
                                            onChange={(e) =>
                                                onUpdateConfig({
                                                    ...config,
                                                    activePreset: 'custom',
                                                    heroBox: {
                                                        ...config.heroBox,
                                                        lead: e.target.value,
                                                    },
                                                })
                                            }
                                            className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-xs leading-relaxed text-white"
                                        />
                                    </div>
                                </div>

                                {/* Proof Metrics List */}
                                {config.heroBox.showProofMetrics && (
                                    <div className="pt-3 border-t border-white/10 space-y-2.5">
                                        <div className="text-xs font-bold text-[var(--site-accent-ink)]">
                                            آمار و شاخص‌های زیر تیتر (قابل تغییر یا حذف):
                                        </div>
                                        {config.heroBox.proofMetrics.map((m) => (
                                            <div
                                                key={m.id}
                                                className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 p-2"
                                            >
                                                <input
                                                    type="text"
                                                    value={m.value}
                                                    onChange={(e) =>
                                                        onUpdateConfig({
                                                            ...config,
                                                            activePreset: 'custom',
                                                            heroBox: {
                                                                ...config.heroBox,
                                                                proofMetrics:
                                                                    config.heroBox.proofMetrics.map(
                                                                        (item) =>
                                                                            item.id === m.id
                                                                                ? {
                                                                                      ...item,
                                                                                      value: e.target
                                                                                          .value,
                                                                                  }
                                                                                : item
                                                                    ),
                                                            },
                                                        })
                                                    }
                                                    className="w-28 rounded-lg border border-white/15 bg-black/50 px-2.5 py-1 text-xs font-black text-[var(--site-primary-ink)]"
                                                    placeholder="مقدار"
                                                />
                                                <input
                                                    type="text"
                                                    value={m.label}
                                                    onChange={(e) =>
                                                        onUpdateConfig({
                                                            ...config,
                                                            activePreset: 'custom',
                                                            heroBox: {
                                                                ...config.heroBox,
                                                                proofMetrics:
                                                                    config.heroBox.proofMetrics.map(
                                                                        (item) =>
                                                                            item.id === m.id
                                                                                ? {
                                                                                      ...item,
                                                                                      label: e.target
                                                                                          .value,
                                                                                  }
                                                                                : item
                                                                    ),
                                                            },
                                                        })
                                                    }
                                                    className="flex-1 rounded-lg border border-white/15 bg-black/50 px-2.5 py-1 text-xs text-white"
                                                    placeholder="عنوان شاخص"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onUpdateConfig({
                                                            ...config,
                                                            activePreset: 'custom',
                                                            heroBox: {
                                                                ...config.heroBox,
                                                                proofMetrics:
                                                                    config.heroBox.proofMetrics.filter(
                                                                        (item) => item.id !== m.id
                                                                    ),
                                                            },
                                                        })
                                                    }
                                                    className="rounded-lg bg-rose-500/20 p-1.5 text-rose-300 hover:bg-rose-500/30 cursor-pointer"
                                                    aria-label={`حذف شاخص ${m.label}`}
                                                >
                                                    <Trash2 className="size-3.5" />
                                                </button>
                                            </div>
                                        ))}

                                        <div className="flex items-center gap-2 pt-1">
                                            <input
                                                type="text"
                                                value={newMetricValue}
                                                onChange={(e) => setNewMetricValue(e.target.value)}
                                                placeholder="مثلاً: +۵۰ شهر"
                                                className="w-28 rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs text-white"
                                            />
                                            <input
                                                type="text"
                                                value={newMetricLabel}
                                                onChange={(e) => setNewMetricLabel(e.target.value)}
                                                placeholder="عنوان شاخص جدید..."
                                                className="flex-1 rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs text-white"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (!newMetricValue.trim() && !newMetricLabel.trim())
                                                        return;
                                                    onUpdateConfig({
                                                        ...config,
                                                        activePreset: 'custom',
                                                        heroBox: {
                                                            ...config.heroBox,
                                                            proofMetrics: [
                                                                ...config.heroBox.proofMetrics,
                                                                {
                                                                    id: `m-${Date.now()}`,
                                                                    value:
                                                                        newMetricValue.trim() || '۱۰۰٪',
                                                                    label:
                                                                        newMetricLabel.trim() ||
                                                                        'شاخص جدید',
                                                                    enabled: true,
                                                                },
                                                            ],
                                                        },
                                                    });
                                                    setNewMetricValue('');
                                                    setNewMetricLabel('');
                                                }}
                                                className="inline-flex items-center gap-1 rounded-lg bg-[var(--site-primary)] px-3 py-1.5 text-xs font-black text-[var(--site-primary-contrast)] cursor-pointer"
                                            >
                                                <Plus className="size-3.5" />
                                                <span>افزودن</span>
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* ═════════════════════════════════════════════════════════
                        TAB 2: DYNAMIC QUESTIONS & OPTIONS (سوال‌ها و گزینه‌ها)
                       ═════════════════════════════════════════════════════════ */}
                    {activeTab === 'questions' && (
                        <div className="space-y-6">
                            {/* Add New Question Box */}
                            <div className="rounded-2xl border border-[var(--site-primary)] bg-[var(--site-surface)] p-5 space-y-3">
                                <h3 className="text-sm font-black text-[var(--site-primary-ink)] flex items-center gap-2">
                                    <Plus className="size-4" />
                                    <span>افزودن سوال جدید به گام ۲ (استعدادیابی)</span>
                                </h3>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <input
                                        id="new-question-title-input"
                                        type="text"
                                        value={newQuestionTitle}
                                        onChange={(e) => setNewQuestionTitle(e.target.value)}
                                        placeholder="متن سوال جدید (مثلاً: چقدر زمان در هفته دارید؟)"
                                        className="rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-xs font-bold text-white sm:col-span-2"
                                    />
                                    <input
                                        type="text"
                                        value={newQuestionKicker}
                                        onChange={(e) => setNewQuestionKicker(e.target.value)}
                                        placeholder="سرتیتر سوال (مثلاً: سوال زمان‌بندی)"
                                        className="rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-xs text-white"
                                    />
                                    <input
                                        type="text"
                                        value={newQuestionOptionsText}
                                        onChange={(e) => setNewQuestionOptionsText(e.target.value)}
                                        placeholder="گزینه‌ها با ویرگول (گزینه ۱، گزینه ۲)"
                                        className="rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-xs text-white"
                                    />
                                </div>
                                <button
                                    id="add-question-submit-btn"
                                    type="button"
                                    onClick={() => {
                                        if (!newQuestionTitle.trim()) return;
                                        const opts = newQuestionOptionsText
                                            .split(/[,،]/)
                                            .map((s) => s.trim())
                                            .filter(Boolean);
                                        onUpdateConfig(
                                            addDynamicQuestion(
                                                config,
                                                newQuestionTitle,
                                                newQuestionKicker,
                                                opts
                                            )
                                        );
                                        setNewQuestionTitle('');
                                    }}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--site-primary)] px-4 py-2 text-xs font-black text-[var(--site-primary-contrast)] cursor-pointer"
                                >
                                    <Plus className="size-4" />
                                    <span>ثبت و افزودن سوال به ویزارد</span>
                                </button>
                            </div>

                            {/* Existing Questions List */}
                            <div className="space-y-4">
                                {config.questions.map((q, qIdx) => (
                                    <div
                                        key={q.id}
                                        className={`rounded-2xl border p-5 space-y-4 transition ${
                                            q.enabled
                                                ? 'border-white/15 bg-white/[0.03]'
                                                : 'border-white/5 bg-black/40 opacity-60'
                                        }`}
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                                            <div className="flex items-center gap-2">
                                                <span className="rounded-lg bg-[#E9C46A]/20 px-2.5 py-1 text-xs font-black text-[var(--site-accent-ink)]">
                                                    سوال {toFa(qIdx + 1)}
                                                </span>
                                                <span className="text-xs text-slate-400">
                                                    ({q.kicker})
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onUpdateConfig({
                                                            ...config,
                                                            activePreset: 'custom',
                                                            questions: config.questions.map((item) =>
                                                                item.id === q.id
                                                                    ? {
                                                                          ...item,
                                                                          enabled: !item.enabled,
                                                                      }
                                                                    : item
                                                            ),
                                                        })
                                                    }
                                                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-black cursor-pointer ${
                                                        q.enabled
                                                            ? 'bg-[var(--site-primary)] text-[var(--site-primary-contrast)]'
                                                            : 'bg-white/10 text-slate-300'
                                                    }`}
                                                >
                                                    {q.enabled ? 'فعال' : 'غیرفعال'}
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onUpdateConfig(
                                                            removeDynamicQuestion(config, q.id)
                                                        )
                                                    }
                                                    className="inline-flex items-center gap-1 rounded-lg bg-rose-500/20 px-2.5 py-1 text-xs font-bold text-rose-200 hover:bg-rose-500/30 cursor-pointer"
                                                >
                                                    <Trash2 className="size-3.5" />
                                                    <span>حذف سوال</span>
                                                </button>
                                            </div>
                                        </div>

                                        {/* Question Title Input */}
                                        <div>
                                            <label className="block text-[11px] font-bold text-slate-300 mb-1">
                                                متن سوال:
                                            </label>
                                            <input
                                                type="text"
                                                value={q.title}
                                                onChange={(e) =>
                                                    onUpdateConfig({
                                                        ...config,
                                                        activePreset: 'custom',
                                                        questions: config.questions.map((item) =>
                                                            item.id === q.id
                                                                ? { ...item, title: e.target.value }
                                                                : item
                                                        ),
                                                    })
                                                }
                                                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-xs font-black text-white"
                                            />
                                        </div>

                                        {/* Options inside Question */}
                                        <div className="space-y-2">
                                            <div className="text-[11px] font-bold text-[var(--site-accent-ink)]">
                                                گزینه‌های این سوال (قابل ویرایش، غیرفعال‌سازی یا حذف):
                                            </div>
                                            {q.options.map((opt) => (
                                                <div
                                                    key={opt.id}
                                                    className="flex flex-wrap sm:flex-nowrap items-center gap-2 rounded-xl border border-white/10 bg-black/30 p-2.5"
                                                >
                                                    <input
                                                        type="text"
                                                        value={opt.title}
                                                        onChange={(e) =>
                                                            onUpdateConfig({
                                                                ...config,
                                                                activePreset: 'custom',
                                                                questions: config.questions.map(
                                                                    (item) =>
                                                                        item.id === q.id
                                                                            ? {
                                                                                  ...item,
                                                                                  options:
                                                                                      item.options.map(
                                                                                          (o) =>
                                                                                              o.id ===
                                                                                              opt.id
                                                                                                  ? {
                                                                                                        ...o,
                                                                                                        title: e
                                                                                                            .target
                                                                                                            .value,
                                                                                                    }
                                                                                                  : o
                                                                                      ),
                                                                              }
                                                                            : item
                                                                ),
                                                            })
                                                        }
                                                        className="w-full sm:w-44 rounded-lg border border-white/15 bg-black/50 px-2.5 py-1 text-xs font-bold text-white"
                                                    />
                                                    <input
                                                        type="text"
                                                        value={opt.subtitle}
                                                        onChange={(e) =>
                                                            onUpdateConfig({
                                                                ...config,
                                                                activePreset: 'custom',
                                                                questions: config.questions.map(
                                                                    (item) =>
                                                                        item.id === q.id
                                                                            ? {
                                                                                  ...item,
                                                                                  options:
                                                                                      item.options.map(
                                                                                          (o) =>
                                                                                              o.id ===
                                                                                              opt.id
                                                                                                  ? {
                                                                                                        ...o,
                                                                                                        subtitle:
                                                                                                            e
                                                                                                                .target
                                                                                                                .value,
                                                                                                    }
                                                                                                  : o
                                                                                      ),
                                                                              }
                                                                            : item
                                                                ),
                                                            })
                                                        }
                                                        className="flex-1 rounded-lg border border-white/15 bg-black/50 px-2.5 py-1 text-[11px] text-slate-300"
                                                        placeholder="توضیح زیر گزینه..."
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            onUpdateConfig({
                                                                ...config,
                                                                activePreset: 'custom',
                                                                questions: config.questions.map(
                                                                    (item) =>
                                                                        item.id === q.id
                                                                            ? {
                                                                                  ...item,
                                                                                  options:
                                                                                      item.options.filter(
                                                                                          (o) =>
                                                                                              o.id !==
                                                                                              opt.id
                                                                                      ),
                                                                              }
                                                                            : item
                                                                ),
                                                            })
                                                        }
                                                        className="rounded-lg bg-rose-500/20 p-1.5 text-rose-300 hover:bg-rose-500/30 cursor-pointer"
                                                        aria-label={`حذف گزینه ${opt.title}`}
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                    </button>
                                                </div>
                                            ))}

                                            {/* Add new option row */}
                                            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-1">
                                                <input
                                                    type="text"
                                                    value={newOptionTitleByQ[q.id] || ''}
                                                    onChange={(e) =>
                                                        setNewOptionTitleByQ((prev) => ({
                                                            ...prev,
                                                            [q.id]: e.target.value,
                                                        }))
                                                    }
                                                    placeholder="عنوان گزینه جدید..."
                                                    className="w-full sm:w-44 rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs text-white"
                                                />
                                                <input
                                                    type="text"
                                                    value={newOptionSubByQ[q.id] || ''}
                                                    onChange={(e) =>
                                                        setNewOptionSubByQ((prev) => ({
                                                            ...prev,
                                                            [q.id]: e.target.value,
                                                        }))
                                                    }
                                                    placeholder="توضیح کوتاه گزینه..."
                                                    className="flex-1 rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs text-white"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const t = (
                                                            newOptionTitleByQ[q.id] || ''
                                                        ).trim();
                                                        if (!t) return;
                                                        const sub = (
                                                            newOptionSubByQ[q.id] || ''
                                                        ).trim();
                                                        onUpdateConfig({
                                                            ...config,
                                                            activePreset: 'custom',
                                                            questions: config.questions.map((item) =>
                                                                item.id === q.id
                                                                    ? {
                                                                          ...item,
                                                                          options: [
                                                                              ...item.options,
                                                                              {
                                                                                  id: `opt-${Date.now()}`,
                                                                                  title: t,
                                                                                  subtitle: sub,
                                                                                  shortBadge: t,
                                                                                  enabled: true,
                                                                              },
                                                                          ],
                                                                      }
                                                                    : item
                                                            ),
                                                        });
                                                        setNewOptionTitleByQ((prev) => ({
                                                            ...prev,
                                                            [q.id]: '',
                                                        }));
                                                        setNewOptionSubByQ((prev) => ({
                                                            ...prev,
                                                            [q.id]: '',
                                                        }));
                                                    }}
                                                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--site-card)] border border-[var(--site-primary)] px-3 py-1.5 text-xs font-black text-[var(--site-primary-ink)] cursor-pointer"
                                                >
                                                    <Plus className="size-3.5" />
                                                    <span>گزینه جدید</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* ═════════════════════════════════════════════════════════
                        TAB 3: DYNAMIC TALENTS & RADAR AXES (استعدادها و محورهای رادار)
                       ═════════════════════════════════════════════════════════ */}
                    {activeTab === 'talents' && (
                        <div className="space-y-6">
                            {/* Add New Talent Axis Box */}
                            <div className="rounded-2xl border border-[var(--site-primary)] bg-[var(--site-surface)] p-5 space-y-3">
                                <h3 className="text-sm font-black text-[var(--site-primary-ink)] flex items-center gap-2">
                                    <Plus className="size-4" />
                                    <span>افزودن محور استعداد جدید به نمودار راداری</span>
                                </h3>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <input
                                        id="new-talent-subject-input"
                                        type="text"
                                        value={newTalentSubject}
                                        onChange={(e) => setNewTalentSubject(e.target.value)}
                                        placeholder="عنوان کامل استعداد (مثلاً: تفکر خلاق و حل مسئله)"
                                        className="rounded-xl border border-[var(--site-border)] bg-[var(--site-bg)] px-3.5 py-2 text-xs font-bold text-[var(--site-text)]"
                                    />
                                    <input
                                        id="new-talent-short-input"
                                        type="text"
                                        value={newTalentShort}
                                        onChange={(e) => setNewTalentShort(e.target.value)}
                                        placeholder="برچسب کوتاه روی رادار (مثلاً: حل مسئله)"
                                        className="rounded-xl border border-[var(--site-border)] bg-[var(--site-bg)] px-3.5 py-2 text-xs text-[var(--site-text)]"
                                    />
                                    <div className="flex items-center gap-2">
                                        <label className="text-xs text-[var(--site-text-muted)] shrink-0">
                                            امتیاز پایه:
                                        </label>
                                        <input
                                            type="number"
                                            min={20}
                                            max={95}
                                            value={newTalentBase}
                                            onChange={(e) =>
                                                setNewTalentBase(Number(e.target.value) || 65)
                                            }
                                            className="w-20 rounded-xl border border-[var(--site-border)] bg-[var(--site-bg)] px-2.5 py-1.5 text-xs font-bold text-[var(--site-primary-ink)]"
                                        />
                                        <label className="text-xs text-[var(--site-text-muted)] shrink-0">
                                            هدف مرحله‌ای:
                                        </label>
                                        <input
                                            type="number"
                                            min={40}
                                            max={100}
                                            value={newTalentTarget}
                                            onChange={(e) =>
                                                setNewTalentTarget(Number(e.target.value) || 90)
                                            }
                                            className="w-20 rounded-xl border border-[var(--site-border)] bg-[var(--site-bg)] px-2.5 py-1.5 text-xs font-bold text-[var(--site-accent-ink)]"
                                        />
                                    </div>
                                    <input
                                        type="text"
                                        value={newTalentTip}
                                        onChange={(e) => setNewTalentTip(e.target.value)}
                                        placeholder="تحلیل و توصیه کوچ برای این استعداد..."
                                        className="rounded-xl border border-[var(--site-border)] bg-[var(--site-bg)] px-3.5 py-2 text-xs text-[var(--site-text)]"
                                    />
                                </div>
                                <button
                                    id="add-talent-submit-btn"
                                    type="button"
                                    onClick={() => {
                                        if (!newTalentSubject.trim()) return;
                                        onUpdateConfig(
                                            addDynamicTalentAxis(
                                                config,
                                                newTalentSubject,
                                                newTalentShort || newTalentSubject,
                                                newTalentBase,
                                                newTalentTarget,
                                                newTalentTip
                                            )
                                        );
                                        setNewTalentSubject('');
                                        setNewTalentShort('');
                                    }}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--site-primary)] px-4 py-2 text-xs font-black text-[var(--site-primary-contrast)] cursor-pointer"
                                >
                                    <Plus className="size-4" />
                                    <span>افزودن به نمودار راداری</span>
                                </button>
                            </div>

                            {/* Existing Talents List */}
                            <div className="space-y-3">
                                {config.talents.map((talent) => (
                                    <div
                                        key={talent.id}
                                        className={`rounded-2xl border p-4 space-y-3 transition ${
                                            talent.enabled
                                                ? 'border-[var(--site-border)] bg-[var(--site-surface)]'
                                                : 'border-[var(--site-border)] bg-[var(--site-card)] opacity-60'
                                        }`}
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                                                <input
                                                    type="text"
                                                    value={talent.subject}
                                                    onChange={(e) =>
                                                        onUpdateConfig({
                                                            ...config,
                                                            activePreset: 'custom',
                                                            talents: config.talents.map((t) =>
                                                                t.id === talent.id
                                                                    ? {
                                                                          ...t,
                                                                          subject: e.target.value,
                                                                      }
                                                                    : t
                                                            ),
                                                        })
                                                    }
                                                    className="flex-1 rounded-xl border border-[var(--site-border)] bg-[var(--site-bg)] px-3 py-1.5 text-xs font-black text-[var(--site-text)]"
                                                    aria-label="عنوان کامل استعداد"
                                                />
                                                <input
                                                    type="text"
                                                    value={talent.shortLabel}
                                                    onChange={(e) =>
                                                        onUpdateConfig({
                                                            ...config,
                                                            activePreset: 'custom',
                                                            talents: config.talents.map((t) =>
                                                                t.id === talent.id
                                                                    ? {
                                                                          ...t,
                                                                          shortLabel: e.target.value,
                                                                      }
                                                                    : t
                                                            ),
                                                        })
                                                    }
                                                    className="w-32 rounded-xl border border-[var(--site-border)] bg-[var(--site-bg)] px-2.5 py-1.5 text-xs font-bold text-[var(--site-accent-ink)]"
                                                    aria-label="برچسب کوتاه رادار"
                                                />
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onUpdateConfig({
                                                            ...config,
                                                            activePreset: 'custom',
                                                            talents: config.talents.map((t) =>
                                                                t.id === talent.id
                                                                    ? { ...t, enabled: !t.enabled }
                                                                    : t
                                                            ),
                                                        })
                                                    }
                                                    className={`rounded-lg px-2.5 py-1 text-xs font-black cursor-pointer ${
                                                        talent.enabled
                                                            ? 'bg-[var(--site-primary)] text-[var(--site-primary-contrast)]'
                                                            : 'border border-[var(--site-border)] bg-[var(--site-card)] text-[var(--site-text-muted)]'
                                                    }`}
                                                >
                                                    {talent.enabled ? 'فعال در رادار' : 'مخفی'}
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onUpdateConfig(
                                                            removeDynamicTalentAxis(
                                                                config,
                                                                talent.id
                                                            )
                                                        )
                                                    }
                                                    className="rounded-lg border border-rose-500/30 bg-rose-500/15 p-1.5 text-rose-500 hover:bg-rose-500/25 cursor-pointer"
                                                    aria-label={`حذف استعداد ${talent.subject}`}
                                                >
                                                    <Trash2 className="size-3.5" />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-3 text-xs">
                                            <div className="flex items-center gap-1.5">
                                                <span className="text-[var(--site-text-muted)]">درصد فعلی:</span>
                                                <input
                                                    type="number"
                                                    min={20}
                                                    max={98}
                                                    value={talent.baseScore}
                                                    onChange={(e) =>
                                                        onUpdateConfig({
                                                            ...config,
                                                            activePreset: 'custom',
                                                            talents: config.talents.map((t) =>
                                                                t.id === talent.id
                                                                    ? {
                                                                          ...t,
                                                                          baseScore:
                                                                              Number(
                                                                                  e.target.value
                                                                              ) || 60,
                                                                      }
                                                                    : t
                                                            ),
                                                        })
                                                    }
                                                    className="w-16 rounded-lg border border-[var(--site-border)] bg-[var(--site-bg)] px-2 py-1 text-xs font-black text-[var(--site-primary-ink)]"
                                                />
                                            </div>

                                            <div className="flex items-center gap-1.5">
                                                <span className="text-[var(--site-text-muted)]">هدف مرحله‌ای:</span>
                                                <input
                                                    type="number"
                                                    min={40}
                                                    max={100}
                                                    value={talent.targetScore}
                                                    onChange={(e) =>
                                                        onUpdateConfig({
                                                            ...config,
                                                            activePreset: 'custom',
                                                            talents: config.talents.map((t) =>
                                                                t.id === talent.id
                                                                    ? {
                                                                          ...t,
                                                                          targetScore:
                                                                              Number(
                                                                                  e.target.value
                                                                              ) || 90,
                                                                      }
                                                                    : t
                                                            ),
                                                        })
                                                    }
                                                    className="w-16 rounded-lg border border-[var(--site-border)] bg-[var(--site-bg)] px-2 py-1 text-xs font-black text-[var(--site-accent-ink)]"
                                                />
                                            </div>

                                            <input
                                                type="text"
                                                value={talent.coachTip}
                                                onChange={(e) =>
                                                    onUpdateConfig({
                                                        ...config,
                                                        activePreset: 'custom',
                                                        talents: config.talents.map((t) =>
                                                            t.id === talent.id
                                                                ? { ...t, coachTip: e.target.value }
                                                                : t
                                                        ),
                                                    })
                                                }
                                                className="flex-1 min-w-[200px] rounded-lg border border-[var(--site-border)] bg-[var(--site-bg)] px-2.5 py-1 text-xs text-[var(--site-text)]"
                                                placeholder="توضیح تحلیلی..."
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* ═════════════════════════════════════════════════════════
                        TAB 4: DYNAMIC CATEGORIES & CONTENT BOXES (دسته‌بندی‌ها و کارت‌ها)
                       ═════════════════════════════════════════════════════════ */}
                    {activeTab === 'categories' && (
                        <div className="space-y-6">
                            {/* 4A. Add New Category */}
                            <div className="rounded-2xl border border-[var(--site-primary)] bg-[var(--site-surface)] p-5 space-y-3">
                                <h3 className="text-sm font-black text-[var(--site-primary-ink)] flex items-center gap-2">
                                    <Plus className="size-4" />
                                    <span>افزودن دسته‌بندی جدید به گام ۴</span>
                                </h3>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <input
                                        id="new-category-label-input"
                                        type="text"
                                        value={newCategoryLabel}
                                        onChange={(e) => setNewCategoryLabel(e.target.value)}
                                        placeholder="نام تب دسته‌بندی (مثلاً: بوت‌کمپ‌های تابستانی)"
                                        className="rounded-xl border border-[var(--site-border)] bg-[var(--site-bg)] px-3.5 py-2 text-xs font-bold text-[var(--site-text)]"
                                    />
                                    <input
                                        type="text"
                                        value={newCategoryHeading}
                                        onChange={(e) => setNewCategoryHeading(e.target.value)}
                                        placeholder="عنوان بخش (اختیاری)"
                                        className="rounded-xl border border-[var(--site-border)] bg-[var(--site-bg)] px-3.5 py-2 text-xs text-[var(--site-text)]"
                                    />
                                </div>
                                <button
                                    id="add-category-submit-btn"
                                    type="button"
                                    onClick={() => {
                                        if (!newCategoryLabel.trim()) return;
                                        onUpdateConfig(
                                            addDynamicCategory(
                                                config,
                                                newCategoryLabel,
                                                newCategoryHeading
                                            )
                                        );
                                        setNewCategoryLabel('');
                                        setNewCategoryHeading('');
                                    }}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--site-primary)] px-4 py-2 text-xs font-black text-[var(--site-primary-contrast)] cursor-pointer"
                                >
                                    <Plus className="size-4" />
                                    <span>افزودن دسته‌بندی</span>
                                </button>
                            </div>

                            {/* 4B. Manage Categories List */}
                            <div className="space-y-3">
                                <div className="text-xs font-black text-[var(--site-accent-ink)]">
                                    دسته‌بندی‌های فعلی (هر دسته‌ای که آماده نیست را غیرفعال یا حذف کنید):
                                </div>
                                {config.categories.map((cat) => (
                                    <div
                                        key={cat.id}
                                        className={`rounded-2xl border p-4 space-y-3 transition ${
                                            cat.enabled
                                                ? 'border-[var(--site-border)] bg-[var(--site-surface)]'
                                                : 'border-[var(--site-border)] bg-[var(--site-card)] opacity-60'
                                        }`}
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <input
                                                type="text"
                                                value={cat.label}
                                                onChange={(e) =>
                                                    onUpdateConfig({
                                                        ...config,
                                                        activePreset: 'custom',
                                                        categories: config.categories.map((c) =>
                                                            c.id === cat.id
                                                                ? { ...c, label: e.target.value }
                                                                : c
                                                        ),
                                                    })
                                                }
                                                className="w-56 rounded-xl border border-[var(--site-border)] bg-[var(--site-bg)] px-3 py-1.5 text-xs font-black text-[var(--site-text)]"
                                            />

                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onUpdateConfig({
                                                            ...config,
                                                            activePreset: 'custom',
                                                            categories: config.categories.map((c) =>
                                                                c.id === cat.id
                                                                    ? { ...c, enabled: !c.enabled }
                                                                    : c
                                                            ),
                                                        })
                                                    }
                                                    className={`rounded-lg px-2.5 py-1 text-xs font-black cursor-pointer ${
                                                        cat.enabled
                                                            ? 'bg-[var(--site-primary)] text-[var(--site-primary-contrast)]'
                                                            : 'border border-[var(--site-border)] bg-[var(--site-card)] text-[var(--site-text-muted)]'
                                                    }`}
                                                >
                                                    {cat.enabled ? 'فعال' : 'برداشته شد'}
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onUpdateConfig(
                                                            removeDynamicCategory(config, cat.id)
                                                        )
                                                    }
                                                    className="rounded-lg border border-rose-500/30 bg-rose-500/15 p-1.5 text-rose-500 hover:bg-rose-500/25 cursor-pointer"
                                                    aria-label={`حذف دسته‌بندی ${cat.label}`}
                                                >
                                                    <Trash2 className="size-3.5" />
                                                </button>
                                            </div>
                                        </div>

                                        {/* Sub-filters if any */}
                                        {cat.subFilters && cat.subFilters.length > 0 && (
                                            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--site-border)]">
                                                <span className="text-[11px] text-[var(--site-text-muted)]">
                                                    زیرشاخه‌ها:
                                                </span>
                                                {cat.subFilters.map((sf) => (
                                                    <button
                                                        key={sf.id}
                                                        type="button"
                                                        onClick={() =>
                                                            onUpdateConfig({
                                                                ...config,
                                                                activePreset: 'custom',
                                                                categories: config.categories.map(
                                                                    (c) =>
                                                                        c.id === cat.id
                                                                            ? {
                                                                                  ...c,
                                                                                  subFilters:
                                                                                      c.subFilters.map(
                                                                                          (s) =>
                                                                                              s.id ===
                                                                                              sf.id
                                                                                                  ? {
                                                                                                        ...s,
                                                                                                        enabled:
                                                                                                            !s.enabled,
                                                                                                    }
                                                                                                  : s
                                                                                      ),
                                                                              }
                                                                            : c
                                                                ),
                                                            })
                                                        }
                                                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                                                            sf.enabled
                                                                ? 'border border-[var(--site-accent)] bg-[var(--site-card)] text-[var(--site-accent-ink)]'
                                                                : 'border border-[var(--site-border)] bg-[var(--site-bg)] text-[var(--site-text-muted)] line-through opacity-60'
                                                        }`}
                                                    >
                                                        {sf.label}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {/* 4C. Add Custom Box / Card to Any Category */}
                            <div className="rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] p-5 space-y-3">
                                <h3 className="text-sm font-black text-[var(--site-primary-ink)]">
                                    افزودن باکس / کارت محتوایی جدید به هر دسته‌بندی
                                </h3>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <select
                                        value={newBoxCategoryId}
                                        onChange={(e) => setNewBoxCategoryId(e.target.value)}
                                        className="rounded-xl border border-[var(--site-border)] bg-[var(--site-bg)] px-3 py-2 text-xs font-bold text-[var(--site-text)]"
                                    >
                                        {config.categories.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                دسته: {c.label}
                                            </option>
                                        ))}
                                    </select>
                                    <input
                                        type="text"
                                        value={newBoxTitle}
                                        onChange={(e) => setNewBoxTitle(e.target.value)}
                                        placeholder="عنوان باکس / کارت جدید..."
                                        className="rounded-xl border border-[var(--site-border)] bg-[var(--site-bg)] px-3.5 py-2 text-xs font-bold text-[var(--site-text)]"
                                    />
                                    <input
                                        type="text"
                                        value={newBoxSubtitle}
                                        onChange={(e) => setNewBoxSubtitle(e.target.value)}
                                        placeholder="توضیح کوتاه کارت..."
                                        className="rounded-xl border border-[var(--site-border)] bg-[var(--site-bg)] px-3.5 py-2 text-xs text-[var(--site-text)]"
                                    />
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={newBoxBadge}
                                            onChange={(e) => setNewBoxBadge(e.target.value)}
                                            placeholder="برچسب (مثلاً: ویژه)"
                                            className="w-1/2 rounded-xl border border-[var(--site-border)] bg-[var(--site-bg)] px-3 py-2 text-xs text-[var(--site-text)]"
                                        />
                                        <input
                                            type="text"
                                            value={newBoxMeta}
                                            onChange={(e) => setNewBoxMeta(e.target.value)}
                                            placeholder="زمان / قیمت"
                                            className="w-1/2 rounded-xl border border-[var(--site-border)] bg-[var(--site-bg)] px-3 py-2 text-xs text-[var(--site-text)]"
                                        />
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (!newBoxTitle.trim()) return;
                                        onUpdateConfig(
                                            addDynamicCustomBox(config, {
                                                categoryId:
                                                    newBoxCategoryId ||
                                                    config.categories[0]?.id ||
                                                    'webinars',
                                                title: newBoxTitle,
                                                subtitle:
                                                    newBoxSubtitle ||
                                                    'باکس سفارشی ایجادشده در پنل داینامیک استودیو',
                                                badge: newBoxBadge || 'جدید',
                                                metaText: newBoxMeta || 'ثبت‌نام فعال',
                                                actionText: 'مشاهده و هماهنگی',
                                                imageUrl:
                                                    '/src/assets/images/cinema_scene_talent_1794416101826.jpg',
                                            })
                                        );
                                        setNewBoxTitle('');
                                        setNewBoxSubtitle('');
                                    }}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--site-primary)] px-4 py-2 text-xs font-black text-[var(--site-primary-contrast)] cursor-pointer"
                                >
                                    <Plus className="size-4" />
                                    <span>افزودن باکس به این دسته‌بندی</span>
                                </button>

                                {/* Custom Boxes List */}
                                {config.customBoxes && config.customBoxes.length > 0 && (
                                    <div className="pt-3 border-t border-[var(--site-border)] space-y-2">
                                        <div className="text-xs font-bold text-[var(--site-accent-ink)]">
                                            باکس‌های سفارشی اضافه‌شده:
                                        </div>
                                        {config.customBoxes.map((box) => (
                                            <div
                                                key={box.id}
                                                className="flex items-center justify-between gap-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-bg)] p-2.5 text-xs"
                                            >
                                                <div>
                                                    <span className="font-black text-[var(--site-text)]">
                                                        {box.title}
                                                    </span>
                                                    <span className="mx-2 text-[var(--site-text-muted)]">·</span>
                                                    <span className="text-[var(--site-accent-ink)]">
                                                        {box.badge}
                                                    </span>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onUpdateConfig(
                                                            removeDynamicCustomBox(config, box.id)
                                                        )
                                                    }
                                                    className="rounded-lg border border-rose-500/30 bg-rose-500/15 p-1.5 text-rose-500 hover:bg-rose-500/25 cursor-pointer"
                                                >
                                                    <Trash2 className="size-3.5" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* 4D. Hide/Show Existing Demo Cards (Webinars, Products, Courses) */}
                            <div className="rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] p-5 space-y-3">
                                <h3 className="text-sm font-black text-[var(--site-primary-ink)]">
                                    برداشتن یا نمایش تک‌تک کارت‌های پیش‌فرض (وبینارها، کتاب‌ها و دوره‌ها)
                                </h3>
                                <p className="text-xs text-[var(--site-text-muted)]">
                                    هر کارتی که هنوز آماده ارائه نیست را خاموش کنید تا از صفحه برداشته شود:
                                </p>

                                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                                    {[
                                        ...allEvents.slice(0, 4).map((e: any) => ({
                                            key: `event-${e.id}`,
                                            typeLabel: 'وبینار',
                                            title: e.title,
                                        })),
                                        ...allProducts.slice(0, 4).map((p: any) => ({
                                            key: `product-${p.id}`,
                                            typeLabel: 'محصول',
                                            title: p.title,
                                        })),
                                        ...allCourses.slice(0, 4).map((c: any) => ({
                                            key: `course-${c.id}`,
                                            typeLabel: 'دوره',
                                            title: c.title,
                                        })),
                                    ].map((card) => {
                                        const isHidden = (config.hiddenItemKeys || []).includes(
                                            card.key
                                        );
                                        return (
                                            <div
                                                key={card.key}
                                                className="flex items-center justify-between gap-3 rounded-xl border border-[var(--site-border)] bg-[var(--site-bg)] px-3 py-2 text-xs"
                                            >
                                                <div className="truncate">
                                                    <span className="ml-2 rounded border border-[var(--site-border)] bg-[var(--site-card)] px-2 py-0.5 text-[10px] font-bold text-[var(--site-accent-ink)]">
                                                        {card.typeLabel}
                                                    </span>
                                                    <span
                                                        className={
                                                            isHidden
                                                                ? 'text-[var(--site-text-muted)] line-through opacity-60'
                                                                : 'font-bold text-[var(--site-text)]'
                                                        }
                                                    >
                                                        {card.title}
                                                    </span>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleHiddenItem(card.key)}
                                                    className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-black cursor-pointer ${
                                                        isHidden
                                                            ? 'border border-rose-500/30 bg-rose-500/15 text-rose-500'
                                                            : 'bg-[var(--site-primary)] text-[var(--site-primary-contrast)]'
                                                    }`}
                                                >
                                                    {isHidden ? 'برداشته شده' : 'در حال نمایش'}
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ═════════════════════════════════════════════════════════
                        TAB 5: THEME & HEX COLOR CODES (تم و کد رنگ سراسری سایت)
                       ═════════════════════════════════════════════════════════ */}
                    {activeTab === 'theme_colors' && (
                        <div className="space-y-4">
                            <SiteThemeColorCustomizer compact />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
