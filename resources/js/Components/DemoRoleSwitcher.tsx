import { router, usePage } from '@inertiajs/react';
import { DoorOpen, ShieldCheck, Users } from 'lucide-react';
import { useState } from 'react';
import { clearIntroSessionRoleStorage } from '@/lib/authSecurity';
import {
    DEMO_MODE_BANNER_LABEL,
    MANSION_DEMO_ROLES,
    normalizeToMansionDemoRole,
    type MansionDemoRoleId,
} from '@/lib/mansionDemoAuth';
import { performSafeDemoRoleSwitch } from '@/lib/panelExperienceLogic';
import type { PageProps } from '@/types';

export default function DemoRoleSwitcher({ compact = false }: { compact?: boolean }) {
    const { demoSession } = usePage<PageProps>().props;
    const [switching, setSwitching] = useState(false);
    const [targetRoleLabel, setTargetRoleLabel] = useState<string>('');

    if (!demoSession?.isDemoMode) {
        return null;
    }

    const activeRole = normalizeToMansionDemoRole(demoSession.activeRole);

    const handleChange = (nextRole: MansionDemoRoleId) => {
        if (nextRole === activeRole || switching) return;
        const target = MANSION_DEMO_ROLES.find((r) => r.role === nextRole);
        setTargetRoleLabel(target ? `${target.title} (${target.roomTitle})` : '');
        setSwitching(true);
        clearIntroSessionRoleStorage();
        void performSafeDemoRoleSwitch({
            role: nextRole,
            redirectTo: target?.defaultPath,
            onNavigate: (targetPath) => {
                if (typeof window !== 'undefined') {
                    router.visit(targetPath, {
                        preserveScroll: false,
                        onError: () => {
                            window.location.assign(targetPath);
                        },
                    });
                }
            },
            onFinish: () => {
                window.setTimeout(() => setSwitching(false), 900);
            },
        });
    };

    return (
        <>
            <div
                data-testid="demo-role-switcher"
                className="inline-flex max-w-full items-center gap-1.5 rounded-xl border border-[#C9652B] bg-[#FFF8EB] px-2.5 py-1.5 text-[11px] font-black text-[#0B261C]"
                dir="rtl"
                title={`تغییر نقش در ${DEMO_MODE_BANNER_LABEL} عمارت رشد`}
            >
                <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-black text-[#0B2F22]">
                    {compact ? (
                        <Users className="size-3.5 text-[#C9652B]" aria-hidden />
                    ) : (
                        <ShieldCheck className="size-3.5 text-[#C9652B]" aria-hidden />
                    )}
                    <span className={compact ? 'hidden sm:inline' : ''}>{DEMO_MODE_BANNER_LABEL}</span>
                </span>
                <select
                    aria-label={`تغییر نقش در ${DEMO_MODE_BANNER_LABEL}`}
                    disabled={switching}
                    value={activeRole}
                    onChange={(e) => handleChange(e.target.value as MansionDemoRoleId)}
                    className="max-w-[128px] cursor-pointer truncate rounded-lg border border-[#0B2F22]/30 bg-white px-2 py-0.5 text-[11px] font-black text-[#0B261C] outline-none focus:border-[#C9652B] sm:max-w-none"
                >
                    {MANSION_DEMO_ROLES.map((item) => (
                        <option key={item.role} value={item.role}>
                            {item.title} · {item.roomTitle}
                        </option>
                    ))}
                </select>
            </div>

            {/* Seamless in-identity dark transition cartouche */}
            {switching && (
                <div
                    aria-live="polite"
                    className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#072118]/92 p-4 text-[#FAF8F2]"
                >
                    <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-[#C89A54]/35 bg-[#0B2F22] px-8 py-6 text-center shadow-lg">
                        <div className="relative flex size-14 items-center justify-center rounded-2xl border border-[#C89A54]/50 bg-[#072118] text-[#C89A54]">
                            <DoorOpen className="size-7 stroke-[1.8]" />
                        </div>
                        <div className="text-sm font-black text-[#FAF8F2]">
                            در حال ورود به {targetRoleLabel || 'تالار نقش جدید'}...
                        </div>
                        <div className="text-xs font-medium text-[#C89A54]/80">
                            عمارت رشد · {DEMO_MODE_BANNER_LABEL}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
