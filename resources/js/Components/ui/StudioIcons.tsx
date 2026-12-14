import React from 'react';

export interface StudioIconProps extends React.SVGProps<SVGSVGElement> {
    className?: string;
}

const baseProps = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
};

/**
 * Architectural octagonal cypress emblem (minimal geometric brand mark without neon glow).
 */
export function RoshdMonogramMark({ className = 'size-5', ...props }: StudioIconProps) {
    return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true" {...props}>
            <path
                d="M16 3.5L26.5 9.5V22.5L16 28.5L5.5 22.5V9.5L16 3.5Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
            />
            <path
                d="M16 9.5V22.5M11.5 14L16 9.5L20.5 14"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

/**
 * Astrolabe-inspired 4-point directional compass icon for talent discovery.
 */
export function TalentCompassIcon({ className = 'size-5', ...props }: StudioIconProps) {
    return (
        <svg {...baseProps} className={className} {...props}>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 5.5L14 10L18.5 12L14 14L12 18.5L10 14L5.5 12L10 10Z" />
        </svg>
    );
}

/**
 * Architectural horizon curve for 90-day personal roadmap.
 */
export function RoadmapPathIcon({ className = 'size-5', ...props }: StudioIconProps) {
    return (
        <svg {...baseProps} className={className} {...props}>
            <circle cx="5.5" cy="17.5" r="2" />
            <circle cx="18.5" cy="6.5" r="2" />
            <path d="M7.5 17.5H11C13.2 17.5 14 15.5 14 12C14 8.5 14.8 6.5 16.5 6.5" />
            <path d="M5.5 11.5V6.5M5.5 6.5H10" />
        </svg>
    );
}

/**
 * Persian arch doorway for 1-on-1 coaching & human mentorship.
 */
export function MentorshipArchIcon({ className = 'size-5', ...props }: StudioIconProps) {
    return (
        <svg {...baseProps} className={className} {...props}>
            <path d="M5 20V11.5C5 7.5 8.5 4.5 12 3.5C15.5 4.5 19 7.5 19 11.5V20" />
            <path d="M3.5 20H20.5" />
            <circle cx="12" cy="10.5" r="2" />
            <path d="M9 20V16.5C9 15.1 10.3 14 12 14C13.7 14 15 15.1 15 16.5V20" />
        </svg>
    );
}

/**
 * Architectural studio frame (replaces generic film clapperboards).
 */
export function StudioFrameIcon({ className = 'size-5', ...props }: StudioIconProps) {
    return (
        <svg {...baseProps} className={className} {...props}>
            <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
            <path d="M8.5 18.5H15.5" />
            <path d="M10.5 9.5L15 12L10.5 14.5V9.5Z" />
        </svg>
    );
}

/**
 * Open architectural folio book icon.
 */
export function AcademyBookIcon({ className = 'size-5', ...props }: StudioIconProps) {
    return (
        <svg {...baseProps} className={className} {...props}>
            <path d="M12 6.5C9.8 5 6.8 4.8 4 5.5V18.5C6.8 17.8 9.8 18 12 19.5C14.2 18 17.2 17.8 20 18.5V5.5C17.2 4.8 14.2 5 12 6.5Z" />
            <path d="M12 6.5V19.5" />
        </svg>
    );
}

/**
 * Minimal concentric acoustic waves for live webinars & audio sessions.
 */
export function BroadcastWaveIcon({ className = 'size-5', ...props }: StudioIconProps) {
    return (
        <svg {...baseProps} className={className} {...props}>
            <circle cx="12" cy="12" r="2" />
            <path d="M16.2 7.8A6 6 0 0 1 16.2 16.2" />
            <path d="M7.8 16.2A6 6 0 0 1 7.8 7.8" />
            <path d="M19 5A10 10 0 0 1 19 19" />
            <path d="M5 19A10 10 0 0 1 5 5" />
        </svg>
    );
}

/**
 * Clean upward structural steps for age progression & entrepreneurship.
 */
export function EntrepreneurGrowthIcon({ className = 'size-5', ...props }: StudioIconProps) {
    return (
        <svg {...baseProps} className={className} {...props}>
            <path d="M4 19.5H20" />
            <path d="M6.5 19.5V14.5H10.5V19.5" />
            <path d="M10.5 19.5V10.5H14.5V19.5" />
            <path d="M14.5 19.5V6.5H18.5V19.5" />
        </svg>
    );
}

/**
 * Minimal acoustic voice crest for communication & self-confidence.
 */
export function VoiceConfidenceIcon({ className = 'size-5', ...props }: StudioIconProps) {
    return (
        <svg {...baseProps} className={className} {...props}>
            <path d="M12 4.5V19.5" />
            <path d="M8 8V16" />
            <path d="M16 8V16" />
            <path d="M4.5 10.5V13.5" />
            <path d="M19.5 10.5V13.5" />
        </svg>
    );
}

/**
 * Minimal architectural focus target for goal setting.
 */
export function GoalFocusIcon({ className = 'size-5', ...props }: StudioIconProps) {
    return (
        <svg {...baseProps} className={className} {...props}>
            <circle cx="12" cy="12" r="8.5" />
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2V5M12 19V22M2 12H5M19 12H22" />
        </svg>
    );
}

/**
 * Minimal studio palette / swatch geometry.
 */
export function DesignSystemSwatchIcon({ className = 'size-5', ...props }: StudioIconProps) {
    return (
        <svg {...baseProps} className={className} {...props}>
            <rect x="4" y="4" width="7" height="7" rx="1.5" />
            <rect x="13" y="4" width="7" height="7" rx="1.5" />
            <rect x="4" y="13" width="7" height="7" rx="1.5" />
            <circle cx="16.5" cy="16.5" r="3.5" />
        </svg>
    );
}
