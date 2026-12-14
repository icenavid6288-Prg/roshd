import React, { Suspense, useEffect, useRef, useState } from 'react';

interface LazySectionProps {
    id: string;
    children: React.ReactNode;
    minHeight?: string;
    rootMargin?: string;
    className?: string;
}

export function SectionSkeleton({ minHeight = '24rem' }: { minHeight?: string }) {
    return (
        <div
            className="container mx-auto px-4 lg:px-8 py-12"
            style={{ minHeight }}
            aria-busy="true"
            aria-label="در حال بارگذاری بخش..."
        >
            <div className="h-4 w-36 rounded-lg bg-slate-200/70 dark:bg-slate-800/70 animate-pulse mb-3" />
            <div className="h-8 w-64 rounded-xl bg-slate-200/80 dark:bg-slate-800/80 animate-pulse mb-8" />
            <div className="grid md:grid-cols-3 gap-6">
                {[0, 1, 2].map((idx) => (
                    <div
                        key={idx}
                        className="h-64 rounded-3xl bg-slate-200/50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 animate-pulse"
                    />
                ))}
            </div>
        </div>
    );
}

export default function LazySection({
    id,
    children,
    minHeight = '24rem',
    rootMargin = '320px 0px',
    className = '',
}: LazySectionProps) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [shouldRender, setShouldRender] = useState<boolean>(() => {
        if (typeof window === 'undefined') return false;
        if (window.location.hash === `#${id}`) return true;
        return !('IntersectionObserver' in window);
    });

    useEffect(() => {
        if (shouldRender) return;

        const handleHashCheck = () => {
            if (window.location.hash === `#${id}`) {
                setShouldRender(true);
            }
        };

        window.addEventListener('hashchange', handleHashCheck);

        const el = containerRef.current;
        if (!el || !('IntersectionObserver' in window)) {
            setShouldRender(true);
            return () => window.removeEventListener('hashchange', handleHashCheck);
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    setShouldRender(true);
                    observer.disconnect();
                }
            },
            { rootMargin }
        );

        observer.observe(el);

        return () => {
            observer.disconnect();
            window.removeEventListener('hashchange', handleHashCheck);
        };
    }, [id, rootMargin, shouldRender]);

    return (
        <section id={id} ref={containerRef} className={className}>
            {shouldRender ? (
                <Suspense fallback={<SectionSkeleton minHeight={minHeight} />}>
                    {children}
                </Suspense>
            ) : (
                <SectionSkeleton minHeight={minHeight} />
            )}
        </section>
    );
}
