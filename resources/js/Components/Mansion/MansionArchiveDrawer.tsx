import { Link, router } from '@inertiajs/react';
import { ArrowLeft, Globe, LogOut, X } from 'lucide-react';
import { useEffect } from 'react';
import { clearIntroSessionRoleStorage } from '@/lib/authSecurity';
import { getMansionArchiveGroups } from '@/lib/mansionLogic';
import type { AppStaffOrUserRole } from '@/lib/panelExperienceLogic';

interface MansionArchiveDrawerProps {
    open: boolean;
    role: AppStaffOrUserRole;
    onClose: () => void;
    onNavigate?: (href: string) => void;
}

export default function MansionArchiveDrawer({
    open,
    role,
    onClose,
    onNavigate,
}: MansionArchiveDrawerProps) {
    const groups = getMansionArchiveGroups(role);

    useEffect(() => {
        if (!open) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open, onClose]);

    if (!open) return null;

    const handleLogout = () => {
        clearIntroSessionRoleStorage();
        onClose();
        router.post('/logout');
    };

    return (
        <div
            className="fixed inset-0 z-50 flex justify-end"
            dir="rtl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mansion-archive-title"
            data-testid="mansion-archive-drawer"
        >
            <div
                className="fixed inset-0 bg-[#061C14]/55 backdrop-blur-[2px]"
                onClick={onClose}
                aria-hidden="true"
            />

            <aside className="relative z-10 flex h-full w-full max-w-md flex-col overflow-hidden border-r border-[#0B2F22]/15 bg-[#FAF8F2] text-[#13221A] shadow-2xl">
                {/* Deep Emerald Portal Header */}
                <div className="flex items-center justify-between border-b border-[#C89A54]/35 bg-[#0B2F22] px-6 py-5 text-[#FAF8F2]">
                    <div>
                        <span className="text-[11px] font-bold text-[#E2BC7D]">
                            دسترسی کامل امکانات
                        </span>
                        <h2 id="mansion-archive-title" className="mt-0.5 text-lg font-black text-[#FAF8F2]">
                            بایگانی عمارت
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="بستن بایگانی عمارت"
                        className="inline-flex size-10 cursor-pointer items-center justify-center rounded-xl border border-[#C89A54]/45 bg-[#15543A] text-[#FAF8F2] hover:border-[#C9652B]"
                    >
                        <X className="size-4" aria-hidden />
                    </button>
                </div>

                <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-6 py-5">
                    {groups.map((group) => (
                        <section key={group.id} className="space-y-2.5">
                            <h3 className="text-xs font-black text-[#15543A]">{group.title}</h3>
                            <ul className="space-y-2">
                                {group.items.map((item) => (
                                    <li key={item.id}>
                                        <Link
                                            href={item.href}
                                            data-testid={`archive-link-${item.id}`}
                                            onClick={(e) => {
                                                if (onNavigate) {
                                                    e.preventDefault();
                                                    onClose();
                                                    onNavigate(item.href);
                                                } else {
                                                    onClose();
                                                }
                                            }}
                                            className="flex items-center justify-between gap-3 rounded-xl border border-[#0B2F22]/11 bg-white px-4 py-3 transition-colors hover:border-[#C9652B] hover:bg-[#FAF8F2]"
                                        >
                                            <div className="min-w-0">
                                                <span className="block truncate text-xs font-black text-[#13221A]">
                                                    {item.label}
                                                </span>
                                                <span className="mt-0.5 block truncate text-[11px] text-[#445C4F]">
                                                    {item.description}
                                                </span>
                                            </div>
                                            <ArrowLeft className="size-4 shrink-0 text-[#C9652B]" aria-hidden />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#0B2F22]/12 bg-[#F3F0E6] px-5 py-4">
                    <div className="flex items-center gap-3">
                        <Link
                            href="/?view=lobby"
                            onClick={onClose}
                            className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-bold text-[#0B2F22] hover:text-[#C9652B]"
                        >
                            <Globe className="size-4 text-[#15543A]" aria-hidden />
                            <span>عمارت عمومی</span>
                        </Link>
                        <Link
                            href="/login"
                            onClick={onClose}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#C89A54]/60 bg-white px-3 py-1.5 text-xs font-black text-[#0B2F22] hover:border-[#C9652B]"
                        >
                            <span>تغییر نقش</span>
                        </Link>
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                    >
                        <LogOut className="size-3.5" aria-hidden />
                        <span>خروج</span>
                    </button>
                </div>
            </aside>
        </div>
    );
}
