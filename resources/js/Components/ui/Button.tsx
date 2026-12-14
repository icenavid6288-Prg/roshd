import { Loader2 } from 'lucide-react';
import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'gold' | 'outline' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: Variant;
    size?: Size;
    loading?: boolean;
    children: ReactNode;
}

const variantClasses: Record<Variant, string> = {
    primary: 'hover:opacity-92 focus-visible:outline-2 focus-visible:outline-offset-2',
    secondary: 'border hover:opacity-92',
    ghost: 'hover:bg-black/5 dark:hover:bg-white/5',
    gold: 'hover:opacity-92',
    outline: 'border hover:bg-black/[0.03] dark:hover:bg-white/[0.04]',
    danger: 'bg-rose-700 text-white hover:bg-rose-800',
};

const variantStyles: Record<Variant, CSSProperties> = {
    primary: {
        backgroundColor: 'var(--site-primary)',
        color: 'var(--site-primary-contrast)',
        outlineColor: 'var(--site-primary)',
    },
    secondary: {
        backgroundColor: 'var(--site-card)',
        color: 'var(--site-text)',
        borderColor: 'var(--site-border)',
    },
    ghost: {
        backgroundColor: 'transparent',
        color: 'var(--site-primary-ink)',
    },
    gold: {
        backgroundColor: 'var(--site-accent)',
        color: 'var(--site-accent-contrast)',
    },
    outline: {
        backgroundColor: 'var(--site-surface)',
        color: 'var(--site-text)',
        borderColor: 'var(--site-border-strong, var(--site-border))',
    },
    danger: {},
};

const sizes: Record<Size, string> = {
    sm: 'px-3.5 py-2 text-xs rounded-xl gap-1.5',
    md: 'px-5 py-2.5 text-sm rounded-xl gap-2',
    lg: 'px-7 py-3.5 text-base rounded-2xl gap-2',
};

export function Button({
    variant = 'primary',
    size = 'md',
    loading = false,
    className = '',
    style,
    children,
    disabled,
    ...props
}: ButtonProps) {
    return (
        <button
            className={`inline-flex items-center justify-center font-bold whitespace-nowrap shrink-0 transition-all duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-55 cursor-pointer ${variantClasses[variant]} ${sizes[size]} ${className}`}
            style={{ ...variantStyles[variant], ...style }}
            disabled={disabled || loading}
            {...props}
        >
            {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {children}
        </button>
    );
}
