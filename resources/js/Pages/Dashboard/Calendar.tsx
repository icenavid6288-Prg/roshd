import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, CalendarDays } from 'lucide-react';
import type { ReactNode } from 'react';
import {
    MansionStatusIndicator,
    MansionThresholdHeader,
} from '@/Components/Mansion/DesignSystem';
import MansionShell from '@/Components/Mansion/MansionShell';
import UnifiedCalendarBoard from '@/Components/Panel/UnifiedCalendarBoard';
import { formatNumber } from '@/lib/format';
import {
    resolveEffectivePanelRole,
    type AppStaffOrUserRole,
    type UnifiedCalendarItem,
} from '@/lib/panelExperienceLogic';
import type { PageProps } from '@/types';

interface CalendarPageProps {
    calendar_role?: AppStaffOrUserRole;
    calendar_items?: UnifiedCalendarItem[];
}

export default function DashboardCalendar() {
    const {
        auth,
        demoSession,
        calendar_role,
        calendar_items = [],
    } = usePage<PageProps & CalendarPageProps>().props;

    const effectiveRole =
        calendar_role ||
        resolveEffectivePanelRole({
            activeDemoRole: demoSession?.activeRole,
            primaryRole: (auth?.user as any)?.primaryRole,
            userRoles: auth?.user?.roles,
        });

    const backHref =
        effectiveRole === 'parent'
            ? '/panel/parent'
            : effectiveRole === 'coach'
              ? '/panel/coach'
              : effectiveRole === 'admin'
                ? '/admin'
                : effectiveRole === 'instructor'
                  ? '/panel/instructor'
                  : '/dashboard';

    const backLabel =
        effectiveRole === 'parent'
            ? 'بازگشت به ایوان همراهی'
            : effectiveRole === 'coach'
              ? 'بازگشت به رصدخانه همراهی'
              : effectiveRole === 'admin'
                ? 'بازگشت به تالار راهبری'
                : 'بازگشت به کارگاه مسیر';

    return (
        <MansionShell roomId="calendar_hall" testId="calendar-mansion-shell">
            <Head title="گاه‌شمار عمارت رشد" />

            <div className="mx-auto flex w-full max-w-5xl flex-col gap-5" data-testid="unified-calendar-page">
                <MansionThresholdHeader
                    eyebrow="زمان‌بندی آرام مسیر"
                    title="گاه‌شمار عمارت رشد"
                    subtitle="جلسات حضوری، وبینارها، آزمون‌ها، تکالیف و گفت‌وگوهای مشاور متناسب با نقش شما در یک تالار آرام."
                    statusNode={
                        <MansionStatusIndicator
                            label={
                                calendar_items.length > 0
                                    ? `${formatNumber(calendar_items.length)} برنامه پیش‌رو`
                                    : 'به‌زودی اعلام می‌شود'
                            }
                            tone="emerald"
                            icon={CalendarDays}
                            onDark
                        />
                    }
                    actions={
                        <Link
                            href={backHref}
                            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#C89A54]/45 bg-[#061C14]/80 px-4 py-2 text-xs font-black text-[#E2BC7D] hover:border-[#E2BC7D] hover:text-[#FAF8F2]"
                        >
                            <ArrowRight className="size-4" aria-hidden />
                            <span>{backLabel}</span>
                        </Link>
                    }
                />

                <UnifiedCalendarBoard items={calendar_items} role={effectiveRole} />
            </div>
        </MansionShell>
    );
}

DashboardCalendar.layout = (page: ReactNode) => page;
