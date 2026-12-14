import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDynamicAppStore } from '@/lib/dynamicAppStore';
import {
    applySiteThemeToDocument,
    DEFAULT_SITE_THEME_CONFIG,
    PUBLIC_CATALOG_POLARITY_KEY,
    resolvePublicCatalogPolarity,
} from '@/lib/siteThemeEngine';

const PUBLIC_POLARITY_SYNC_EVENT = 'roshd:public-polarity-sync';

export default function ThemeToggle({ compact = false }: { compact?: boolean }) {
    const { appState } = useDynamicAppStore();
    const themeConfig = appState.siteBuilder?.theme || DEFAULT_SITE_THEME_CONFIG;

    const [catalogPolarity, setCatalogPolarity] = useState<'light' | 'dark'>(() => {
        if (typeof window === 'undefined') return 'light';
        return resolvePublicCatalogPolarity(
            window.localStorage.getItem(PUBLIC_CATALOG_POLARITY_KEY),
        );
    });

    const isLight = catalogPolarity === 'light';

    useEffect(() => {
        applySiteThemeToDocument(themeConfig);
    }, [themeConfig, catalogPolarity]);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const onSync = (e: Event) => {
            const custom = e as CustomEvent<'light' | 'dark'>;
            if (custom.detail === 'light' || custom.detail === 'dark') {
                setCatalogPolarity(custom.detail);
            } else {
                setCatalogPolarity(
                    resolvePublicCatalogPolarity(
                        window.localStorage.getItem(PUBLIC_CATALOG_POLARITY_KEY),
                    ),
                );
            }
        };
        window.addEventListener(PUBLIC_POLARITY_SYNC_EVENT, onSync);
        return () => window.removeEventListener(PUBLIC_POLARITY_SYNC_EVENT, onSync);
    }, []);

    const toggle = () => {
        if (typeof window === 'undefined') return;
        const nextPolarity: 'light' | 'dark' = catalogPolarity === 'light' ? 'dark' : 'light';
        window.localStorage.setItem(PUBLIC_CATALOG_POLARITY_KEY, nextPolarity);
        setCatalogPolarity(nextPolarity);
        applySiteThemeToDocument(themeConfig);
        window.dispatchEvent(
            new CustomEvent<'light' | 'dark'>(PUBLIC_POLARITY_SYNC_EVENT, {
                detail: nextPolarity,
            }),
        );
    };

    return (
        <button
            type="button"
            data-testid="theme-toggle-btn"
            onClick={toggle}
            className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                compact ? 'min-w-[44px] px-2.5 text-xs font-bold' : 'px-3.5 text-xs font-bold'
            }`}
            style={{
                backgroundColor: 'var(--catalog-paper-elevated, var(--site-surface))',
                borderColor: 'var(--roshd-bronze, var(--site-border))',
                color: 'var(--site-text)',
            }}
            aria-label={isLight ? 'فعال‌کردن تم تیره کاتالوگ' : 'فعال‌کردن تم روشن کاتالوگ'}
            title={isLight ? 'تم تیره کاتالوگ' : 'تم روشن کاتالوگ'}
        >
            <span
                className="flex items-center justify-center"
                aria-hidden
                style={{ color: 'var(--catalog-copper-ink, var(--site-accent-ink))' }}
            >
                {isLight ? <Moon className="size-4" strokeWidth={1.7} /> : <Sun className="size-4" strokeWidth={1.7} />}
            </span>
            {!compact && <span>{isLight ? 'حالت شب' : 'حالت روز'}</span>}
        </button>
    );
}

