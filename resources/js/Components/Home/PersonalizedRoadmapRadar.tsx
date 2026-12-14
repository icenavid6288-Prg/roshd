import React, { useMemo, useState } from 'react';
import {
    ResponsiveContainer,
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    Radar,
    Tooltip,
} from 'recharts';
import {
    buildRoadmapRadarData,
    calculateOverallRoadmapProgress,
    type DiscoveryProfile,
    type RoadmapRadarAxisId,
    type RoadmapRadarMetric,
    type RoadmapStepItem,
    type SmartGoalId,
} from '@/lib/landingPageLogic';
import {
    buildDynamicTalentRadarMetrics,
    type DynamicSiteBuilderConfig,
} from '@/lib/dynamicSiteBuilder';
import { useDynamicAppStore } from '@/lib/dynamicAppStore';
import { DEFAULT_SITE_THEME_CONFIG, isLightHexColor } from '@/lib/siteThemeEngine';
import { toFa } from '@/lib/format';
import { CheckCircle2, SlidersHorizontal } from 'lucide-react';
import { GoalFocusIcon, TalentCompassIcon } from '@/Components/ui/StudioIcons';

interface PersonalizedRoadmapRadarProps {
    profile: DiscoveryProfile;
    steps?: RoadmapStepItem[];
    completedSteps?: number[];
    onToggleStepComplete?: (stepNumber: number) => void;
    onSelectGoal?: (goalId: SmartGoalId) => void;
    onOpenTalentEditor?: () => void;
    siteBuilderConfig?: DynamicSiteBuilderConfig;
    variant?: 'dark-studio' | 'dashboard';
}

interface CustomTooltipProps {
    active?: boolean;
    payload?: any[];
}

function CustomRadarTooltip({ active, payload }: CustomTooltipProps) {
    if (!active || !payload || payload.length === 0) return null;
    const metric: RoadmapRadarMetric | undefined = payload[0]?.payload;
    if (!metric) return null;

    return (
        <div
            dir="rtl"
            className="max-w-xs rounded-2xl border p-3.5 text-right shadow-lg"
            style={{
                backgroundColor: 'var(--site-surface)',
                borderColor: 'var(--site-border-strong, var(--site-border))',
                color: 'var(--site-text)',
            }}
        >
            <div className="mb-1.5 flex items-center justify-between gap-3">
                <span className="text-xs font-black" style={{ color: 'var(--site-text)' }}>
                    {metric.subject}
                </span>
                {metric.isPrimaryAxis && (
                    <span
                        className="rounded-md px-2 py-0.5 text-[10px] font-bold"
                        style={{
                            backgroundColor: 'rgb(var(--site-primary-ink-rgb) / 0.14)',
                            color: 'var(--site-primary-ink)',
                        }}
                    >
                        محور اصلی شما
                    </span>
                )}
            </div>
            <div className="mt-1 space-y-1 border-t pt-2 text-[11px]" style={{ borderColor: 'var(--site-border)' }}>
                <div className="flex items-center justify-between gap-4">
                    <span style={{ color: 'var(--site-text-muted)' }}>وضعیت فعلی:</span>
                    <strong className="font-black" style={{ color: 'var(--site-primary-ink)' }}>
                        {metric.isPrimaryAxis ? 'اولویت تمرکز' : 'در مسیر توسعه'}
                    </strong>
                </div>
                <div className="flex items-center justify-between gap-4">
                    <span style={{ color: 'var(--site-text-muted)' }}>هدف مسیر ۱۲ مرحله‌ای:</span>
                    <strong className="font-black" style={{ color: 'var(--site-accent-ink)' }}>
                        تثبیت مهارت و خروجی ملموس
                    </strong>
                </div>
            </div>
            {metric.coachTip && (
                <p
                    className="mt-2 border-t pt-2 text-[10px] leading-relaxed"
                    style={{ borderColor: 'var(--site-border)', color: 'var(--site-text-muted)' }}
                >
                    {metric.coachTip}
                </p>
            )}
        </div>
    );
}

export default function PersonalizedRoadmapRadar({
    profile,
    steps = [],
    completedSteps: controlledCompletedSteps,
    onToggleStepComplete,
    onSelectGoal,
    onOpenTalentEditor,
    siteBuilderConfig,
}: PersonalizedRoadmapRadarProps) {
    const { appState } = useDynamicAppStore();
    const activeBuilder = siteBuilderConfig ?? appState.siteBuilder;

    const [internalCompletedSteps, setInternalCompletedSteps] = useState<number[]>([1]);
    const [selectedAxisId, setSelectedAxisId] = useState<RoadmapRadarAxisId | string | null>(null);

    const activeCompletedSteps = controlledCompletedSteps ?? internalCompletedSteps;

    const handleToggleStep = (stepNum: number) => {
        if (onToggleStepComplete) {
            onToggleStepComplete(stepNum);
            return;
        }
        setInternalCompletedSteps((prev) =>
            prev.includes(stepNum)
                ? prev.filter((s) => s !== stepNum)
                : [...prev, stepNum].sort()
        );
    };

    const metrics = useMemo(() => {
        if (activeBuilder && Array.isArray(activeBuilder.talents)) {
            const dynamicMetrics = buildDynamicTalentRadarMetrics(
                activeBuilder,
                profile,
                activeCompletedSteps
            );
            if (dynamicMetrics.length > 0) {
                return dynamicMetrics;
            }
        }
        return buildRoadmapRadarData(profile, activeCompletedSteps);
    }, [activeBuilder, profile, activeCompletedSteps]);

    const summary = useMemo(() => calculateOverallRoadmapProgress(metrics), [metrics]);

    const activeAxisMetric = useMemo(() => {
        if (selectedAxisId) {
            const found = metrics.find((m) => String(m.axisId) === String(selectedAxisId));
            if (found) return found;
        }
        return metrics.find((m) => m.isPrimaryAxis) || summary.dominantAxis;
    }, [metrics, selectedAxisId, summary.dominantAxis]);

    const activeTheme = activeBuilder?.theme || DEFAULT_SITE_THEME_CONFIG;
    const isLightBg = isLightHexColor(activeTheme.bgHex);
    const primaryHex = activeTheme.primaryHex || DEFAULT_SITE_THEME_CONFIG.primaryHex;
    const accentHex = activeTheme.accentHex || DEFAULT_SITE_THEME_CONFIG.accentHex;
    const tickLabelColor = isLightBg ? '#18201D' : '#F3F1EC';
    const gridStrokeColor = isLightBg ? 'rgba(24, 32, 29, 0.14)' : 'rgba(243, 241, 236, 0.16)';

    const radarTitle =
        activeBuilder?.roadmapBoxes?.radarTitle ||
        `رادار تعاملی پیشرفت در ${toFa(metrics.length)} محور نقشه راه شخصی‌سازی‌شده`;
    const radarSubtitle =
        activeBuilder?.roadmapBoxes?.radarSubtitle ||
        'گام‌های نقشه راه را تیک بزنید یا روی هر محور کلیک کنید تا تاثیر آن را بر نمودار راداری پیشرفت خود ببینید.';
    const showStepSimulatorBar =
        activeBuilder?.roadmapBoxes?.showStepSimulatorBar ?? true;

    const stepPills = steps.length > 0
        ? steps.map((s, idx) => ({
              stepNumber: idx + 1,
              label: `گام ${toFa(idx + 1)}: ${s.categoryLabel}`,
          }))
        : [
              { stepNumber: 1, label: 'گام ۱: نقطه شروع مسیر' },
              { stepNumber: 2, label: 'گام ۲: مکمل یادگیری' },
              { stepNumber: 3, label: 'گام ۳: تثبیت و پروژه' },
          ];

    return (
        <div
            id="roadmap-radar-chart"
            className="rounded-3xl border p-4 sm:p-6 transition-colors"
            style={{
                backgroundColor: 'var(--site-surface)',
                borderColor: 'var(--site-border)',
                color: 'var(--site-text)',
                boxShadow: 'var(--site-shadow-card)',
            }}
        >
            {/* Top Header Row: Title + Legend + Summary KPI */}
            <div
                className="flex flex-col justify-between gap-4 border-b pb-4 lg:flex-row lg:items-center"
                style={{ borderColor: 'var(--site-border)' }}
            >
                <div>
                    <div
                        className="mb-1 flex items-center gap-2 text-xs font-black"
                        style={{ color: 'var(--site-accent-ink)' }}
                    >
                        <TalentCompassIcon className="size-4 shrink-0" style={{ color: 'var(--site-primary-ink)' }} />
                        <span>{radarTitle}</span>
                        <span className="text-[11px] font-bold" style={{ color: 'var(--site-text-muted)' }}>
                            ({toFa(metrics.length)} محور فعال)
                        </span>
                    </div>
                    <p className="text-[11px] leading-relaxed sm:text-xs" style={{ color: 'var(--site-text-muted)' }}>
                        {radarSubtitle}
                    </p>
                </div>

                {/* Legend & Overall Readiness Score */}
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    {onOpenTalentEditor && (
                        <button
                            type="button"
                            onClick={onOpenTalentEditor}
                            className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-bold transition hover:opacity-85 cursor-pointer"
                            style={{
                                backgroundColor: 'var(--site-card)',
                                borderColor: 'var(--site-border)',
                                color: 'var(--site-text)',
                            }}
                        >
                            <SlidersHorizontal className="size-3.5" style={{ color: 'var(--site-accent-ink)' }} />
                            <span>ویرایش محورهای استعداد</span>
                        </button>
                    )}

                    <div
                        className="flex items-center gap-3 rounded-xl border px-3 py-1.5 text-[11px] font-bold"
                        style={{
                            backgroundColor: 'var(--site-card)',
                            borderColor: 'var(--site-border)',
                        }}
                    >
                        <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--site-primary-ink)' }}>
                            <span
                                className="size-2.5 rounded-xs border"
                                style={{ backgroundColor: primaryHex, borderColor: primaryHex }}
                            />
                            <span>الگوی فعلی (نمایش کیفی)</span>
                        </span>
                        <span aria-hidden="true" style={{ color: 'var(--site-text-muted)' }}>
                            ·
                        </span>
                        <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--site-accent-ink)' }}>
                            <span
                                className="size-2.5 rounded-xs border"
                                style={{ backgroundColor: 'rgb(var(--site-accent-rgb) / 0.25)', borderColor: accentHex }}
                            />
                            <span>هدف مسیر ۱۲ مرحله‌ای</span>
                        </span>
                    </div>
                </div>
            </div>

            {/* Interactive Step Completion Simulator Bar */}
            {showStepSimulatorBar && stepPills.length > 0 && (
                <div
                    className="mt-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border p-3"
                    style={{
                        backgroundColor: 'var(--site-card)',
                        borderColor: 'var(--site-border)',
                    }}
                >
                    <span
                        className="flex items-center gap-1.5 text-[11px] font-bold"
                        style={{ color: 'var(--site-text-muted)' }}
                    >
                        <span>شبیه‌ساز پیشرفت با تکمیل گام‌های نقشه راه:</span>
                    </span>

                    <div className="flex flex-wrap items-center gap-2">
                        {stepPills.map((pill) => {
                            const isChecked = activeCompletedSteps.includes(pill.stepNumber);
                            return (
                                <button
                                    key={pill.stepNumber}
                                    id={`radar-step-toggle-${pill.stepNumber}`}
                                    type="button"
                                    onClick={() => handleToggleStep(pill.stepNumber)}
                                    aria-pressed={isChecked}
                                    className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer"
                                    style={
                                        isChecked
                                            ? {
                                                  backgroundColor: 'var(--site-primary)',
                                                  borderColor: 'var(--site-primary)',
                                                  color: 'var(--site-primary-contrast)',
                                              }
                                            : {
                                                  backgroundColor: 'var(--site-surface)',
                                                  borderColor: 'var(--site-border)',
                                                  color: 'var(--site-text-muted)',
                                              }
                                    }
                                >
                                    <CheckCircle2 className="size-3.5 shrink-0" />
                                    <span>{pill.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Main 2-Column Radar Showcase */}
            <div className="mt-5 grid items-center gap-5 lg:grid-cols-12">
                {/* Recharts RadarChart Canvas (7 Cols) */}
                <div
                    dir="ltr"
                    className="relative flex h-80 w-full items-center justify-center rounded-2xl border p-3 sm:h-88 lg:col-span-7"
                    style={{
                        backgroundColor: 'var(--site-bg)',
                        borderColor: 'var(--site-border)',
                    }}
                >
                    <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="62%" data={metrics}>
                            <PolarGrid stroke={gridStrokeColor} />
                            <PolarAngleAxis
                                dataKey="shortLabel"
                                tick={(props: any) => {
                                    const { payload, x, y, cx, cy } = props;
                                    const dx = x - cx;
                                    const dy = y - cy;
                                    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
                                    const pushOut = 14;
                                    const labelX = x + (dx / dist) * pushOut;
                                    const labelY = y + (dy / dist) * pushOut;
                                    return (
                                        <text
                                            x={labelX}
                                            y={labelY}
                                            textAnchor="middle"
                                            dominantBaseline="central"
                                            fill={tickLabelColor}
                                            fontSize={11}
                                            fontWeight={700}
                                        >
                                            {payload?.value}
                                        </text>
                                    );
                                }}
                            />
                            <PolarRadiusAxis
                                angle={90}
                                domain={[0, 100]}
                                tick={false}
                                axisLine={false}
                            />
                            <Radar
                                name="هدف مسیر ۱۲ مرحله‌ای"
                                dataKey="targetScore"
                                stroke={accentHex}
                                strokeWidth={2}
                                strokeDasharray="4 4"
                                fill={accentHex}
                                fillOpacity={0.14}
                                isAnimationActive={false}
                            />
                            <Radar
                                name="وضعیت فعلی"
                                dataKey="currentScore"
                                stroke={primaryHex}
                                strokeWidth={2.5}
                                fill={primaryHex}
                                fillOpacity={0.34}
                                isAnimationActive={false}
                            />
                            <Tooltip content={<CustomRadarTooltip />} />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>

                {/* Interactive Axis Breakdown & Coach Insight (5 Cols) */}
                <div className="space-y-2.5 lg:col-span-5">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                        {metrics.map((metric) => {
                            const isSelected = activeAxisMetric.axisId === metric.axisId;
                            return (
                                <button
                                    key={metric.axisId}
                                    type="button"
                                    onClick={() => {
                                        setSelectedAxisId(metric.axisId);
                                        if (metric.linkedGoalId && onSelectGoal) {
                                            onSelectGoal(metric.linkedGoalId);
                                        }
                                    }}
                                    className="w-full rounded-xl border p-2.5 text-right transition-colors cursor-pointer"
                                    style={
                                        isSelected
                                            ? {
                                                  backgroundColor: 'rgb(var(--site-primary-ink-rgb) / 0.1)',
                                                  borderColor: 'var(--site-primary-ink)',
                                              }
                                            : {
                                                  backgroundColor: 'var(--site-card)',
                                                  borderColor: 'var(--site-border)',
                                              }
                                    }
                                >
                                    <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                                        <div className="flex items-center gap-1.5 truncate">
                                            <GoalFocusIcon
                                                className="size-3.5 shrink-0"
                                                style={{
                                                    color: metric.isPrimaryAxis
                                                        ? 'var(--site-accent-ink)'
                                                        : 'var(--site-primary-ink)',
                                                }}
                                            />
                                            <span className="truncate font-bold" style={{ color: 'var(--site-text)' }}>
                                                {metric.subject}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1.5 shrink-0 text-[11px]">
                                            <strong className="font-black" style={{ color: metric.isPrimaryAxis ? 'var(--site-accent-ink)' : 'var(--site-primary-ink)' }}>
                                                {metric.isPrimaryAxis ? 'اولویت اصلی' : 'محور فعال'}
                                            </strong>
                                        </div>
                                    </div>

                                    <div
                                        className="relative h-1.5 w-full overflow-hidden rounded-full"
                                        style={{ backgroundColor: 'var(--site-border)' }}
                                    >
                                        <div
                                            className="h-full rounded-full transition-all duration-300"
                                            style={{
                                                width: `${metric.currentScore}%`,
                                                backgroundColor: 'var(--site-primary)',
                                            }}
                                        />
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    {/* Active Axis Coach Recommendation Strip */}
                    <div
                        className="rounded-xl border p-3 text-right"
                        style={{
                            backgroundColor: 'rgb(var(--site-accent-ink-rgb) / 0.08)',
                            borderColor: 'rgb(var(--site-accent-ink-rgb) / 0.25)',
                        }}
                    >
                        <div className="mb-0.5 text-[11px] font-black" style={{ color: 'var(--site-accent-ink)' }}>
                            تحلیل محور «{activeAxisMetric.shortLabel}»:
                        </div>
                        <p className="text-[11px] leading-relaxed" style={{ color: 'var(--site-text-muted)' }}>
                            {activeAxisMetric.coachTip}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
