import type { ReactNode } from 'react';

interface SectionHeadingProps {
    eyebrow?: string;
    title: string;
    description?: string;
    align?: 'center' | 'start';
    dark?: boolean;
    action?: ReactNode;
    station?: boolean;
}

export function SectionHeading({
    eyebrow,
    title,
    description,
    align = 'center',
    action,
}: SectionHeadingProps) {
    const alignCls = align === 'center' ? 'text-center items-center' : 'text-start items-start';

    return (
        <div className={`flex flex-col gap-3 ${alignCls} ${action ? 'md:flex-row md:items-end md:justify-between' : ''}`}>
            <div className={`flex flex-col gap-3 ${alignCls} max-w-2xl`}>
                {eyebrow && (
                    <div
                        className="inline-flex items-center gap-2.5 text-xs font-bold tracking-tight"
                        style={{ color: 'var(--site-accent-ink)' }}
                    >
                        <span
                            className="inline-block h-px w-6"
                            style={{ backgroundColor: 'var(--site-accent-ink)' }}
                            aria-hidden="true"
                        />
                        <span>{eyebrow}</span>
                    </div>
                )}
                <h2
                    className="text-3xl font-black leading-tight md:text-4xl"
                    style={{ color: 'var(--site-text)', textWrap: 'balance' }}
                >
                    {title}
                </h2>
                {description && (
                    <p
                        className="text-sm leading-7 md:text-base"
                        style={{ color: 'var(--site-text-muted)' }}
                    >
                        {description}
                    </p>
                )}
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
}
