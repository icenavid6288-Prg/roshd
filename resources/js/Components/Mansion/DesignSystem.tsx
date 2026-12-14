import { Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeft,
    CheckCircle2,
    Clock,
    ExternalLink,
    FileCheck2,
    MessageSquareText,
    Paperclip,
    Sparkles,
    type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';

export type MansionStatusTone = 'emerald' | 'copper' | 'amber' | 'neutral';

export interface MansionStatusConfig {
    label: string;
    tone: MansionStatusTone;
    icon: LucideIcon;
}

const STATUS_STYLES: Record<MansionStatusTone, string> = {
    emerald: 'border-[#15543A]/45 bg-[#EBF5F0] text-[#0B261C]',
    copper: 'border-[#C9652B]/55 bg-[#FDF0E8] text-[#7A2E0E]',
    amber: 'border-[#C89A54]/60 bg-[#FDF5E8] text-[#6B3D08]',
    neutral: 'border-[#0B2F22]/32 bg-[#F3F0E6] text-[#0B261C]',
};

const STATUS_ON_DARK_STYLES: Record<MansionStatusTone, string> = {
    emerald: 'border-[#F5CE85]/55 bg-[#15543A] text-[#FAF8F2]',
    copper: 'border-[#FAF8F2]/80 bg-[#C9652B] text-[#FAF8F2]',
    amber: 'border-[#F5CE85]/70 bg-[#0B2F22] text-[#FAF8F2]',
    neutral: 'border-[#FAF8F2]/45 bg-[#061C14] text-[#FAF8F2]',
};

const DEFAULT_TONE_ICON: Record<MansionStatusTone, LucideIcon> = {
    emerald: CheckCircle2,
    copper: AlertTriangle,
    amber: Clock,
    neutral: Sparkles,
};

/**
 * Dual-coded status indicator (Icon + Label) used consistently across
 * Parent growth lamp, CRM steps, Assignments, Attendance, and Admin queues.
 */
export function MansionStatusIndicator({
    label,
    tone = 'neutral',
    icon,
    onDark = false,
    className = '',
    testId,
}: {
    label: string;
    tone?: MansionStatusTone;
    icon?: LucideIcon;
    onDark?: boolean;
    className?: string;
    testId?: string;
}) {
    const Icon = icon || DEFAULT_TONE_ICON[tone];
    const palette = onDark ? STATUS_ON_DARK_STYLES[tone] : STATUS_STYLES[tone];

    return (
        <span
            data-testid={testId}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold ${palette} ${className}`}
        >
            <Icon className="size-3.5 shrink-0" aria-hidden />
            <span>{label}</span>
        </span>
    );
}

/**
 * Deep Emerald Portal / Threshold Hero Header:
 * Reserved strictly for entrances, focus stage headers, and primary CTA moments.
 * Features a subtle Iranian pointed-arch watermark, copper hairline (#C9652B),
 * and high-contrast ivory ink (#FAF8F2).
 */
export function MansionThresholdHeader({
    eyebrow,
    title,
    subtitle,
    statusNode,
    metaRow,
    actions,
    children,
    testId,
    className = '',
}: {
    eyebrow?: string;
    title: string;
    subtitle?: string;
    statusNode?: ReactNode;
    metaRow?: ReactNode;
    actions?: ReactNode;
    children?: ReactNode;
    testId?: string;
    className?: string;
}) {
    return (
        <section
            data-testid={testId}
            className={`mansion-arch-chamber relative overflow-hidden rounded-3xl p-5 sm:p-8 ${className}`}
        >
            {/* Subtle Contemporary Iranian Pointed-Arch Geometry */}
            <svg
                aria-hidden="true"
                viewBox="0 0 220 260"
                className="pointer-events-none absolute top-0 left-6 h-full w-44 opacity-[0.09] sm:left-10"
            >
                <path
                    d="M 16 254 L 16 112 C 16 62 62 32 110 14 C 158 32 204 62 204 112 L 204 254"
                    fill="none"
                    stroke="#FAF8F2"
                    strokeWidth="1.5"
                />
                <path
                    d="M 40 254 L 40 120 C 40 80 72 54 110 40 C 148 54 180 80 180 120 L 180 254"
                    fill="none"
                    stroke="#C9652B"
                    strokeWidth="1.2"
                />
            </svg>

            {/* Copper Luminous Top Thread */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-l from-transparent via-[#C9652B] to-transparent opacity-90"
            />

            <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div className="min-w-0 max-w-2xl">
                    {(eyebrow || statusNode) && (
                        <div className="flex flex-wrap items-center gap-2.5">
                            {eyebrow && (
                                <span className="text-xs font-extrabold tracking-tight text-[#F5CE85]">
                                    {eyebrow}
                                </span>
                            )}
                            {statusNode}
                        </div>
                    )}
                    <h1 className="mt-2 text-2xl font-black leading-snug text-[#FAF8F2] sm:text-3xl">
                        {title}
                    </h1>
                    {subtitle && (
                        <p className="mt-2 text-sm font-medium leading-7 text-[#E6F2EC]">
                            {subtitle}
                        </p>
                    )}
                    {metaRow && (
                        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-extrabold text-[#E6F2EC]">
                            {metaRow}
                        </div>
                    )}
                </div>

                {actions && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>}
            </div>

            {children && <div className="relative z-10 mt-5">{children}</div>}
        </section>
    );
}

/**
 * Everyday Ivory Surface Card (#FFFFFF with clearly visible emerald border):
 * Keeps everyday panel workspaces crisp, bright, and high-contrast.
 */
export function MansionSurfaceCard({
    children,
    className = '',
    testId,
    active = false,
}: {
    children: ReactNode;
    className?: string;
    testId?: string;
    active?: boolean;
}) {
    return (
        <div
            data-testid={testId}
            className={`mansion-parchment-surface rounded-2xl p-5 transition-colors ${
                active ? 'border-2 border-[#C9652B] ring-1 ring-[#C9652B]/25' : ''
            } ${className}`}
        >
            {children}
        </div>
    );
}

/**
 * Shared Coach Message Bar used consistently in Student Workshop,
 * Parent Veranda, ChildReport, and Assignments.
 */
export function MansionCoachMessageBar({
    author,
    message,
    actionLabel,
    actionHref,
    onActionClick,
    testId = 'coach-message-bar',
    className = '',
}: {
    author: string;
    message: string;
    actionLabel?: string;
    actionHref?: string;
    onActionClick?: () => void;
    testId?: string;
    className?: string;
}) {
    return (
        <section
            data-testid={testId}
            className={`mansion-parchment-surface flex flex-col gap-3 rounded-2xl border-r-[3px] border-r-[#C9652B] px-5 py-4 sm:flex-row sm:items-center sm:justify-between ${className}`}
        >
            <div className="flex min-w-0 items-start gap-3">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-[#C9652B]/45 bg-[#FDF0E8] text-[#8F3D10]">
                    <MessageSquareText className="size-4" aria-hidden />
                </span>
                <div className="min-w-0">
                    <span className="block text-xs font-black text-[#0F4730]">
                        پیام {author}
                    </span>
                    <p className="mt-0.5 text-xs font-bold leading-6 text-[#0B261C] sm:text-sm">
                        {message}
                    </p>
                </div>
            </div>

            {actionLabel && (
                onActionClick ? (
                    <button
                        type="button"
                        onClick={onActionClick}
                        className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 self-end rounded-xl border border-[#0B2F22]/30 bg-[#F3F0E6] px-3.5 py-1.5 text-xs font-black text-[#0B261C] transition-colors hover:border-[#C9652B] hover:bg-[#FDF0E8] sm:self-center"
                    >
                        <span>{actionLabel}</span>
                        <ArrowLeft className="size-3.5 text-[#C9652B]" aria-hidden />
                    </button>
                ) : actionHref ? (
                    <Link
                        href={actionHref}
                        className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 self-end rounded-xl border border-[#0B2F22]/30 bg-[#F3F0E6] px-3.5 py-1.5 text-xs font-black text-[#0B261C] transition-colors hover:border-[#C9652B] hover:bg-[#FDF0E8] sm:self-center"
                    >
                        <span>{actionLabel}</span>
                        <ArrowLeft className="size-3.5 text-[#C9652B]" aria-hidden />
                    </Link>
                ) : null
            )}
        </section>
    );
}

/**
 * Shared Assignment Item Row across Student Workshop drawer, Assignments page,
 * Parent ChildReport, and Coach queue.
 */
export function MansionAssignmentRow({
    title,
    subtitle,
    statusLabel,
    statusTone = 'neutral',
    dueText,
    scoreText,
    feedbackText,
    nextStepText,
    attachmentName,
    attachmentUrl,
    externalUrl,
    actionLabel,
    actionHref,
    onActionClick,
}: {
    title: string;
    subtitle?: string;
    statusLabel: string;
    statusTone?: MansionStatusTone;
    dueText?: string;
    scoreText?: string;
    feedbackText?: string | null;
    nextStepText?: string | null;
    attachmentName?: string | null;
    attachmentUrl?: string | null;
    externalUrl?: string | null;
    actionLabel?: string;
    actionHref?: string;
    onActionClick?: () => void;
}) {
    return (
        <div className="catalog-card-assignment p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                    <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-[#0B2F22]/28 bg-[#F3F0E6] text-[#0B261C]">
                        <FileCheck2 className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-0">
                        <h3 className="text-sm font-black text-[#0B261C]">{title}</h3>
                        {subtitle && (
                            <p className="mt-0.5 text-xs font-bold text-[#163829]">{subtitle}</p>
                        )}
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                            <MansionStatusIndicator label={statusLabel} tone={statusTone} />
                            {dueText && (
                                <span className="text-xs font-extrabold text-[#163829]">
                                    موعد: {dueText}
                                </span>
                            )}
                            {scoreText && (
                                <span className="rounded-lg border border-[#15543A]/35 bg-[#EBF5F0] px-2.5 py-0.5 text-xs font-black text-[#0B261C]">
                                    نتیجه: {scoreText}
                                </span>
                            )}
                            {attachmentUrl && (
                                <a
                                    href={attachmentUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 rounded-lg border border-[#0B2F22]/25 bg-white px-2.5 py-1 text-xs font-black text-[#0B2F22] hover:border-[#C9652B]"
                                >
                                    <Paperclip className="size-3.5 text-[#C9652B]" aria-hidden />
                                    <span>{attachmentName || 'مشاهده فایل پیوست'}</span>
                                </a>
                            )}
                            {!attachmentUrl && attachmentName && (
                                <span className="inline-flex items-center gap-1 rounded-lg border border-[#0B2F22]/20 bg-[#FAF8F2] px-2.5 py-1 text-xs font-bold text-[#355446]">
                                    <Paperclip className="size-3.5" aria-hidden />
                                    <span>{attachmentName} (نمونه)</span>
                                </span>
                            )}
                            {externalUrl && (
                                <a
                                    href={externalUrl}
                                    target="_blank"
                                    rel="noreferrer noopener"
                                    className="inline-flex items-center gap-1 rounded-lg border border-[#15543A]/35 bg-[#EBF5F0] px-2.5 py-1 text-xs font-black text-[#0B261C] hover:border-[#C9652B]"
                                >
                                    <ExternalLink className="size-3.5" aria-hidden />
                                    <span>باز کردن لینک خروجی</span>
                                </a>
                            )}
                        </div>
                    </div>
                </div>

                {actionLabel && (
                    onActionClick ? (
                        <button
                            type="button"
                            onClick={onActionClick}
                            className="roshd-btn-secondary inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-black"
                        >
                            <span>{actionLabel}</span>
                            <ArrowLeft className="size-3.5 text-[#C9652B]" aria-hidden />
                        </button>
                    ) : actionHref ? (
                        <Link
                            href={actionHref}
                            className="roshd-btn-secondary inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-black"
                        >
                            <span>{actionLabel}</span>
                            <ArrowLeft className="size-3.5 text-[#C9652B]" aria-hidden />
                        </Link>
                    ) : null
                )}
            </div>

            {feedbackText && (
                <div className="mt-3 rounded-xl border border-[#0B2F22]/25 bg-[#FAF8F2] px-3.5 py-2.5 text-xs font-bold leading-6 text-[#0B261C]">
                    <span className="font-black text-[#0F4730]">بازخورد کوچ: </span>
                    {feedbackText}
                </div>
            )}
            {nextStepText && (
                <div className="mt-2 rounded-xl border border-[#C9652B]/30 bg-[#FDF5E8] px-3.5 py-2 text-xs font-bold leading-6 text-[#0B261C]">
                    <span className="font-black text-[#9E4718]">قدم بعدی: </span>
                    {nextStepText}
                </div>
            )}
        </div>
    );
}

/**
 * Unified Contemporary Mansion Data Table:
 * Replaces all generic office gray tables across Parent ChildReport,
 * Admin Leads, Admin Reports, CRM logs, and Dashboard Orders.
 */
export function MansionDataTable({
    headers,
    children,
    emptyState,
    isEmpty = false,
    caption,
    testId,
}: {
    headers: string[];
    children: ReactNode;
    emptyState?: ReactNode;
    isEmpty?: boolean;
    caption?: string;
    testId?: string;
}) {
    if (isEmpty && emptyState) {
        return <div data-testid={testId}>{emptyState}</div>;
    }

    return (
        <div
            data-testid={testId}
            className="mansion-parchment-surface overflow-x-auto rounded-2xl"
        >
            <table className="ds-table w-full min-w-[540px] border-collapse text-right text-sm">
                {caption && <caption className="sr-only">{caption}</caption>}
                <thead>
                    <tr className="border-b border-[#0B2F22]/30 bg-[#F3F0E6]">
                        {headers.map((header) => (
                            <th
                                key={header}
                                scope="col"
                                className="px-4 py-3 text-xs font-black text-[#0B261C]"
                            >
                                {header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-[#0B2F22]/20 bg-white text-[#0B261C]">
                    {children}
                </tbody>
            </table>
        </div>
    );
}
