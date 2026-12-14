import { useEffect, useState, type ImgHTMLAttributes } from 'react';
import { RoshdMonogramMark } from '@/Components/ui/StudioIcons';
import { buildPointedArchPath, TEASER_PALETTE } from '@/Components/Mansion/Teaser/teaserTokens';

export interface MansionBrandPlaceholderProps {
    title: string;
    subtitle?: string | null;
    className?: string;
    compact?: boolean;
    testId?: string;
}

/**
 * Architectural emerald pointed-arch brand placeholder for any room, hero, or card
 * image slot that does not have an approved photograph yet (or whose image fails to load).
 * Uses Roshd's own Mansion palette (deep emerald, brass, copper, ivory) and octagonal mark.
 */
export function MansionBrandPlaceholder({
    title,
    subtitle,
    className = '',
    compact = false,
    testId = 'mansion-brand-placeholder',
}: MansionBrandPlaceholderProps) {
    const outerArchPath = buildPointedArchPath({
        cx: 200,
        baseY: 224,
        halfWidth: 132,
        shoulderY: 102,
        apexY: 20,
    });
    const innerArchPath = buildPointedArchPath({
        cx: 200,
        baseY: 218,
        halfWidth: 114,
        shoulderY: 108,
        apexY: 34,
    });

    return (
        <div
            data-testid={testId}
            role="img"
            aria-label={title}
            className={`relative flex size-full flex-col items-center justify-center overflow-hidden select-none text-center ${
                compact ? 'px-4 py-4' : 'px-6 py-6'
            } ${className}`}
            style={{
                background: `radial-gradient(circle at 50% 24%, #154B37 0%, ${TEASER_PALETTE.emeraldBase} 54%, ${TEASER_PALETTE.emeraldDeep} 100%)`,
                color: TEASER_PALETTE.creamSurface,
            }}
        >
            {/* Pointed-Arch Architectural Framing SVG */}
            <svg
                viewBox="0 0 400 240"
                preserveAspectRatio="xMidYMid slice"
                className="pointer-events-none absolute inset-0 size-full"
                fill="none"
                aria-hidden="true"
            >
                {/* Subtle architectural wall bays */}
                <rect
                    x="12"
                    y="12"
                    width="376"
                    height="216"
                    rx="14"
                    stroke={TEASER_PALETTE.goldMid}
                    strokeOpacity="0.28"
                    strokeWidth="1"
                />
                <line
                    x1="28"
                    y1="216"
                    x2="372"
                    y2="216"
                    stroke={TEASER_PALETTE.goldMid}
                    strokeOpacity="0.34"
                    strokeWidth="1"
                />

                {/* Outer Pointed Arch */}
                <path
                    d={outerArchPath}
                    fill="rgba(6, 28, 20, 0.42)"
                    stroke={TEASER_PALETTE.goldMid}
                    strokeOpacity="0.62"
                    strokeWidth="1.6"
                />

                {/* Inner Pointed Arch */}
                <path
                    d={innerArchPath}
                    fill="none"
                    stroke={TEASER_PALETTE.goldLight}
                    strokeOpacity="0.28"
                    strokeWidth="1"
                    strokeDasharray="4 5"
                />

                {/* Copper Keystone Diamond at Arch Apex */}
                <path
                    d="M 200 14 L 206 20 L 200 26 L 194 20 Z"
                    fill={TEASER_PALETTE.copperGlow}
                />
            </svg>

            {/* Centered Roshd Mansion Emblem + Room/Card Title */}
            <div className="relative z-10 flex max-w-[88%] flex-col items-center">
                <span
                    className={`flex items-center justify-center rounded-2xl border shadow-sm ${
                        compact ? 'size-10' : 'size-12 sm:size-14'
                    }`}
                    style={{
                        backgroundColor: 'rgba(6, 28, 20, 0.84)',
                        borderColor: TEASER_PALETTE.goldMid,
                        color: TEASER_PALETTE.goldHighlight,
                    }}
                    aria-hidden="true"
                >
                    <RoshdMonogramMark className={compact ? 'size-5' : 'size-6 sm:size-7'} />
                </span>

                <span
                    className={`mt-2.5 font-black tracking-wide ${
                        compact ? 'text-[10px]' : 'text-[11px]'
                    }`}
                    style={{ color: TEASER_PALETTE.goldHighlight }}
                >
                    عمارت رشد · مرکز دکتر بیدی
                </span>

                <span
                    className={`mt-1 line-clamp-2 font-black leading-6 ${
                        compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
                    }`}
                    style={{ color: TEASER_PALETTE.creamSurface }}
                >
                    {title}
                </span>

                {subtitle && !compact && (
                    <span
                        className="mt-1 line-clamp-1 text-[11px] font-bold"
                        style={{ color: TEASER_PALETTE.textSecondary }}
                    >
                        {subtitle}
                    </span>
                )}
            </div>
        </div>
    );
}

export interface MansionImageOrPlaceholderProps {
    src?: string | null;
    alt: string;
    title: string;
    subtitle?: string | null;
    className?: string;
    imgClassName?: string;
    compact?: boolean;
    loading?: ImgHTMLAttributes<HTMLImageElement>['loading'];
    decoding?: ImgHTMLAttributes<HTMLImageElement>['decoding'];
    referrerPolicy?: ImgHTMLAttributes<HTMLImageElement>['referrerPolicy'];
    testId?: string;
}

/**
 * Renders the photograph when available and valid; otherwise seamlessly renders
 * Roshd's emerald pointed-arch brand placeholder — never a blank or broken image box.
 */
export function MansionImageOrPlaceholder({
    src,
    alt,
    title,
    subtitle,
    className = '',
    imgClassName = 'size-full object-cover',
    compact = false,
    loading = 'lazy',
    decoding = 'async',
    referrerPolicy = 'no-referrer',
    testId,
}: MansionImageOrPlaceholderProps) {
    const cleanSrc = typeof src === 'string' ? src.trim() : '';
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        setFailed(false);
    }, [cleanSrc]);

    if (!cleanSrc || failed) {
        return (
            <MansionBrandPlaceholder
                title={title}
                subtitle={subtitle}
                className={className}
                compact={compact}
                testId={testId}
            />
        );
    }

    return (
        <img
            src={cleanSrc}
            alt={alt}
            loading={loading}
            decoding={decoding}
            referrerPolicy={referrerPolicy}
            className={imgClassName}
            onError={() => setFailed(true)}
        />
    );
}

export default MansionBrandPlaceholder;
