import type { CSSProperties, ReactNode } from 'react';

type Tone = 'brand' | 'gold' | 'navy' | 'gray' | 'green' | 'red';

interface BadgeProps {
    tone?: Tone;
    children: ReactNode;
    className?: string;
}

const toneStyles: Record<Tone, CSSProperties> = {
    brand: {
        backgroundColor: 'rgb(var(--site-primary-ink-rgb) / 0.1)',
        color: 'var(--site-primary-ink)',
        borderColor: 'rgb(var(--site-primary-ink-rgb) / 0.22)',
    },
    gold: {
        backgroundColor: 'rgb(var(--site-accent-ink-rgb) / 0.1)',
        color: 'var(--site-accent-ink)',
        borderColor: 'rgb(var(--site-accent-ink-rgb) / 0.24)',
    },
    navy: {
        backgroundColor: 'var(--site-card)',
        color: 'var(--site-text)',
        borderColor: 'var(--site-border)',
    },
    gray: {
        backgroundColor: 'var(--site-card)',
        color: 'var(--site-text-muted)',
        borderColor: 'var(--site-border)',
    },
    green: {
        backgroundColor: 'rgb(var(--site-primary-ink-rgb) / 0.1)',
        color: 'var(--site-primary-ink)',
        borderColor: 'rgb(var(--site-primary-ink-rgb) / 0.22)',
    },
    red: {
        backgroundColor: 'rgba(190, 18, 60, 0.1)',
        color: '#BE123C',
        borderColor: 'rgba(190, 18, 60, 0.24)',
    },
};

export function Badge({ tone = 'brand', children, className = '' }: BadgeProps) {
    return (
        <span
            style={toneStyles[tone]}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold whitespace-nowrap ${className}`}
        >
            {children}
        </span>
    );
}
