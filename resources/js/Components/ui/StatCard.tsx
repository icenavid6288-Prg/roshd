import type { ComponentType, SVGProps } from 'react';
import { useEffect, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { useReveal } from '@/hooks/useReveal';
import { formatNumber } from '@/lib/format';

interface StatCardProps {
    icon: LucideIcon | ComponentType<SVGProps<SVGSVGElement> & { className?: string; strokeWidth?: number | string }>;
    value: number;
    suffix?: string;
    label: string;
    dark?: boolean;
}

export function StatCard({ icon: Icon, value, suffix = '', label, dark = false }: StatCardProps) {
    const ref = useReveal<HTMLDivElement>();
    const [display, setDisplay] = useState(0);
    const started = useRef(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting && !started.current) {
                        started.current = true;
                        const duration = 900;
                        const start = performance.now();
                        const tick = (now: number) => {
                            const p = Math.min((now - start) / duration, 1);
                            const eased = 1 - Math.pow(1 - p, 3);
                            setDisplay(Math.round(value * eased));
                            if (p < 1) requestAnimationFrame(tick);
                        };
                        requestAnimationFrame(tick);
                    }
                });
            },
            { threshold: 0.3 }
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, [ref, value]);

    return (
        <div
            ref={ref}
            className="reveal stat-card flex flex-col items-start gap-2 rounded-2xl border p-5 text-right transition-colors"
            style={{
                backgroundColor: dark ? 'var(--site-surface)' : 'var(--site-surface)',
                borderColor: 'var(--site-border)',
                color: 'var(--site-text)',
            }}
        >
            <div
                className="flex size-9 items-center justify-center rounded-xl border"
                style={{
                    backgroundColor: 'var(--site-card)',
                    borderColor: 'var(--site-border)',
                    color: 'var(--site-primary-ink)',
                }}
            >
                <Icon className="size-4" strokeWidth={1.6} aria-hidden />
            </div>
            <div className="text-3xl font-black tabular-nums md:text-4xl" style={{ color: 'var(--site-text)' }}>
                {formatNumber(display)}
                {suffix && (
                    <span className="mr-1 text-base font-bold" style={{ color: 'var(--site-accent-ink)' }}>
                        {suffix}
                    </span>
                )}
            </div>
            <div className="text-xs font-semibold sm:text-sm" style={{ color: 'var(--site-text-muted)' }}>
                {label}
            </div>
        </div>
    );
}
