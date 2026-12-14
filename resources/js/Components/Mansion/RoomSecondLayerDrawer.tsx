import { X } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';

interface RoomSecondLayerDrawerProps {
    open: boolean;
    title: string;
    subtitle?: string;
    onClose: () => void;
    children: ReactNode;
    testId?: string;
}

export default function RoomSecondLayerDrawer({
    open,
    title,
    subtitle,
    onClose,
    children,
    testId = 'room-second-layer-drawer',
}: RoomSecondLayerDrawerProps) {
    useEffect(() => {
        if (!open) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
            dir="rtl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="room-second-layer-title"
            data-testid={testId}
        >
            <div
                className="fixed inset-0 bg-[#061C14]/55 backdrop-blur-[2px]"
                onClick={onClose}
                aria-hidden="true"
            />

            <div className="relative z-10 flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-[#0B2F22]/15 bg-[#FAF8F2] text-[#13221A] shadow-2xl sm:rounded-3xl">
                <div className="flex items-start justify-between gap-4 border-b border-[#C89A54]/35 bg-[#0B2F22] px-6 py-4 text-[#FAF8F2]">
                    <div className="min-w-0">
                        <span className="block text-[11px] font-bold text-[#E2BC7D]">
                            لایهٔ دوم اتاق
                        </span>
                        <h2
                            id="room-second-layer-title"
                            className="mt-0.5 truncate text-base font-black text-[#FAF8F2] sm:text-lg"
                        >
                            {title}
                        </h2>
                        {subtitle && (
                            <p className="mt-0.5 text-xs text-[#D7E2DA]">{subtitle}</p>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="بستن جزئیات اتاق"
                        data-testid="room-second-layer-close"
                        className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#C89A54]/50 bg-[#15543A] text-[#FAF8F2] hover:border-[#C9652B]"
                    >
                        <X className="size-4" aria-hidden />
                    </button>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">{children}</div>
            </div>
        </div>
    );
}
