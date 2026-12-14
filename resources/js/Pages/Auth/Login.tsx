import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Compass,
    Eye,
    GraduationCap,
    Home,
    Landmark,
    ShieldCheck,
    SlidersHorizontal,
    Sparkles,
    Users,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { RoshdMonogramMark } from '@/Components/ui/StudioIcons';
import { clearIntroSessionRoleStorage } from '@/lib/authSecurity';
import {
    DEMO_MODE_BANNER_LABEL,
    DEMO_MODE_LABEL,
    MANSION_DEMO_ROLES,
    getMansionDemoRoleMeta,
    isClosedLegacyPublicPath,
    type MansionDemoRoleId,
} from '@/lib/mansionDemoAuth';
import {
    ASSESSMENT_SESSION_CTA,
    MAIN_COURSE_TITLE,
    MANSION_BRAND_TITLE,
} from '@/lib/mansionRooms';
import { performSafeDemoRoleSwitch } from '@/lib/panelExperienceLogic';
import type { PageProps } from '@/types';

export interface MansionLoginProps {
    requiredRole?: MansionDemoRoleId | null;
    nextPath?: string | null;
    isAdminLogin?: boolean;
}

const ROLE_ICONS: Record<MansionDemoRoleId, typeof GraduationCap> = {
    student: GraduationCap,
    parent: Landmark,
    coach: Users,
    admin: SlidersHorizontal,
};

function resolveRoleTargetPath(
    role: MansionDemoRoleId,
    defaultPath: string,
    requiredRole?: MansionDemoRoleId | null,
    nextPath?: string | null
): string {
    if (
        nextPath &&
        nextPath.startsWith('/') &&
        !nextPath.startsWith('//') &&
        !isClosedLegacyPublicPath(nextPath) &&
        (!requiredRole || requiredRole === role)
    ) {
        return nextPath;
    }
    return defaultPath;
}

export default function Login(directProps: MansionLoginProps) {
    const page = usePage<PageProps & MansionLoginProps>();
    const requiredRole = directProps.requiredRole ?? page.props.requiredRole ?? null;
    const nextPath = directProps.nextPath ?? page.props.nextPath ?? null;
    const isAdminLogin = directProps.isAdminLogin ?? page.props.isAdminLogin ?? false;
    const isDemoMode = page.props.demoSession?.isDemoMode === true;

    const [enteringRole, setEnteringRole] = useState<MansionDemoRoleId | null>(null);
    const requiredMeta = requiredRole ? getMansionDemoRoleMeta(requiredRole) : null;

    const handleEnterRole = async (role: MansionDemoRoleId, defaultPath: string) => {
        if (!isDemoMode || enteringRole) return;
        setEnteringRole(role);
        clearIntroSessionRoleStorage();

        const targetPath = resolveRoleTargetPath(role, defaultPath, requiredRole, nextPath);

        await performSafeDemoRoleSwitch({
            role,
            redirectTo: targetPath,
            onNavigate: (resolvedPath) => {
                if (typeof window !== 'undefined') {
                    window.location.assign(resolvedPath);
                }
            },
            onFinish: () => {
                // Keep loading state while full navigation commits; fallback unlock if blocked
                window.setTimeout(() => setEnteringRole(null), 1500);
            },
        });
    };

    return (
        <div
            dir="rtl"
            data-testid="mansion-demo-login-page"
            className="font-vazirmatn relative flex min-h-dvh w-full flex-col overflow-x-clip text-[#FAF8F2]"
            style={{
                background:
                    'radial-gradient(circle at 18% 12%, rgba(212, 168, 87, 0.14) 0%, transparent 46%), radial-gradient(circle at 82% 86%, rgba(201, 101, 43, 0.14) 0%, transparent 50%), linear-gradient(165deg, #061C14 0%, #0B2F22 52%, #113C2B 100%)',
            }}
        >
            <Head title={`ورود به پنل‌ها (${DEMO_MODE_LABEL}) · ${MANSION_BRAND_TITLE}`} />

            {/* Subtle Architectural Arched Frame Header */}
            <header className="relative z-20 border-b border-[#C89A54]/35 bg-[#061C14]/88 backdrop-blur-md">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-8">
                    <Link
                        href="/?view=lobby"
                        className="group inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A857]"
                    >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#C89A54] bg-[#FAF8F2] text-[#0B2F22]">
                            <RoshdMonogramMark className="size-5" />
                        </span>
                        <div className="min-w-0">
                            <span className="block truncate text-sm font-black text-[#FAF8F2] sm:text-base">
                                {MANSION_BRAND_TITLE}
                            </span>
                            <span className="block truncate text-[11px] font-bold text-[#E2BC7D]">
                                {MAIN_COURSE_TITLE}
                            </span>
                        </div>
                    </Link>

                    <div className="flex items-center gap-2">
                        <span
                            data-testid="login-demo-mode-badge"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4A857]/70 bg-[#C9652B]/22 px-3 py-1.5 text-xs font-black text-[#FFF1D2]"
                        >
                            <Eye className="size-3.5 text-[#F5CE85]" aria-hidden />
                            <span>{isDemoMode ? DEMO_MODE_BANNER_LABEL : 'ورود نمایشی غیرفعال'}</span>
                        </span>
                        <Link
                            href="/?view=lobby"
                            data-testid="login-back-to-lobby"
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#C89A54]/50 bg-[#0B2F22] px-3.5 py-1.5 text-xs font-extrabold text-[#FAF8F2] transition hover:border-[#D4A857] hover:bg-[#15543A]"
                        >
                            <Home className="size-3.5 text-[#E2BC7D]" aria-hidden />
                            <span className="hidden sm:inline">لابی عمارت</span>
                            <span className="sm:hidden">لابی</span>
                        </Link>
                    </div>
                </div>
            </header>

            <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-8 sm:px-8 sm:py-12">
                {/* Editorial Threshold Intro */}
                <section className="mx-auto max-w-3xl text-center">
                    <div className="inline-flex items-center gap-2 rounded-xl border border-[#D4A857]/55 bg-[#061C14]/75 px-3.5 py-1.5 text-xs font-black text-[#F5CE85]">
                        <Sparkles className="size-3.5 text-[#C9652B]" aria-hidden />
                        <span>
                            {isDemoMode
                                ? `ورود هم‌هویت با عمارت رشد · ${DEMO_MODE_BANNER_LABEL}`
                                : 'ورود به پنل‌های عمارت رشد · غیرفعال در این محیط'}
                        </span>
                    </div>

                    <h1 className="mt-4 text-2xl font-black leading-tight text-[#FAF8F2] sm:text-4xl">
                        {!isDemoMode
                            ? 'ورود عمومی به پنل‌های نمایشی غیرفعال است'
                            : isAdminLogin
                              ? 'انتخاب نقش برای ورود به تالار راهبری'
                              : 'از کدام در وارد پنل عمارت می‌شوید؟'}
                    </h1>

                    <p className="mx-auto mt-3 max-w-2xl text-xs leading-7 text-[#DCE6DF] sm:text-sm">
                        {isDemoMode ? (
                            <>
                                این نسخه در <strong className="font-black text-[#F5CE85]">{DEMO_MODE_BANNER_LABEL}</strong>{' '}
                                اجرا می‌شود تا نمای چهار نقش اصلی سامانه (نوجوان، والد، کوچ / مدرس و مدیریت) بدون
                                حساب کاربری واقعی و بدون اطلاعات شخصی جعلی قابل بررسی باشد.
                            </>
                        ) : (
                            'حالت نمایشی در پیکربندی سرور خاموش شده است؛ بنابراین تغییر نقش عمومی و دسترسی به پنل‌های نمونه مسدود شده‌اند تا پس از راه‌اندازی احراز هویت واقعی فعال شوند.'
                        )}
                    </p>
                </section>

                {/* Contextual Redirect Banner (Only when demo mode is ON) */}
                {isDemoMode && requiredMeta && (
                    <div
                        role="status"
                        data-testid="login-required-role-banner"
                        className="mx-auto mt-6 flex w-full max-w-4xl flex-col items-start justify-between gap-3 rounded-2xl border border-[#D4A857] bg-[#061C14]/90 px-5 py-4 text-right shadow-lg sm:flex-row sm:items-center"
                    >
                        <div className="flex items-start gap-3">
                            <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-[#C9652B] bg-[#C9652B]/20 text-[#F5CE85]">
                                <ShieldCheck className="size-4" aria-hidden />
                            </span>
                            <div>
                                <p className="text-xs font-black text-[#F5CE85] sm:text-sm">
                                    بخش درخواستی ویژهٔ نقش «{requiredMeta.title}» است
                                </p>
                                <p className="mt-1 text-xs leading-6 text-[#DCE6DF]">
                                    به‌جای خطای دسترسی، می‌توانید همین‌جا نقش «{requiredMeta.title}» را در{' '}
                                    {DEMO_MODE_BANNER_LABEL} انتخاب کنید تا مستقیماً به «{requiredMeta.roomTitle}» هدایت
                                    شوید.
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            disabled={enteringRole !== null}
                            onClick={() => handleEnterRole(requiredMeta.role, requiredMeta.defaultPath)}
                            data-testid="login-quick-enter-required-role"
                            className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 rounded-xl bg-[#C9652B] px-4 py-2 text-xs font-black text-[#FAF8F2] transition hover:bg-[#B35521] disabled:opacity-60"
                        >
                            <span>ورود مستقیم به نقش {requiredMeta.title}</span>
                            <ArrowLeft className="size-3.5" aria-hidden />
                        </button>
                    </div>
                )}

                {isDemoMode ? (
                    /* 4 Clean Mansion Role Cards (Warm Cream Surfaces on Deep Emerald Backdrop) */
                    <section
                        aria-label="انتخاب نقش نمایشی"
                        className="mt-7 grid gap-4 sm:grid-cols-2 lg:gap-5"
                    >
                        {MANSION_DEMO_ROLES.map((item) => {
                            const Icon = ROLE_ICONS[item.role];
                            const isRecommended = requiredRole === item.role;
                            const isBusy = enteringRole === item.role;

                            return (
                                <article
                                    key={item.role}
                                    data-testid={`demo-role-card-${item.role}`}
                                    className={`flex flex-col justify-between rounded-3xl border-2 bg-[#FAF8F2] p-5 text-[#0B261C] shadow-xl transition sm:p-6 ${
                                        isRecommended
                                            ? 'border-[#C9652B] ring-2 ring-[#D4A857]/75'
                                            : 'border-[#C89A54]/75 hover:border-[#C9652B]'
                                    }`}
                                >
                                    <div>
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-[#C89A54] bg-[#0B2F22] text-[#F5CE85]">
                                                    <Icon className="size-5" aria-hidden />
                                                </span>
                                                <div>
                                                    <h2 className="text-lg font-black text-[#0B261C]">
                                                        {item.title}
                                                    </h2>
                                                    <span className="text-xs font-extrabold text-[#15543A]">
                                                        {item.roomTitle}
                                                    </span>
                                                </div>
                                            </div>

                                            <span
                                                className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-black ${
                                                    isRecommended
                                                        ? 'border-[#C9652B] bg-[#C9652B] text-[#FAF8F2]'
                                                        : 'border-[#C89A54]/60 bg-[#F3EBD8] text-[#0B261C]'
                                                }`}
                                            >
                                                {isRecommended ? 'مسیر درخواستی' : DEMO_MODE_BANNER_LABEL}
                                            </span>
                                        </div>

                                        <p className="mt-3.5 text-xs font-bold leading-6 text-[#274235] sm:text-[13px]">
                                            {item.summary}
                                        </p>

                                        <ul className="mt-3.5 space-y-1.5 border-t border-[#0B2F22]/12 pt-3 text-xs font-bold text-[#163829]">
                                            {item.highlights.map((line) => (
                                                <li key={line} className="flex items-start gap-2">
                                                    <span
                                                        aria-hidden
                                                        className="mt-2 size-1.5 shrink-0 rounded-full bg-[#C9652B]"
                                                    />
                                                    <span className="leading-6">{line}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    <div className="mt-5 pt-2">
                                        <button
                                            type="button"
                                            disabled={enteringRole !== null}
                                            data-testid={`demo-role-enter-${item.role}`}
                                            onClick={() => handleEnterRole(item.role, item.defaultPath)}
                                            className={`inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-black transition disabled:cursor-wait disabled:opacity-65 ${
                                                isRecommended
                                                    ? 'bg-[#C9652B] text-[#FAF8F2] hover:bg-[#B35521]'
                                                    : 'bg-[#0B2F22] text-[#FAF8F2] hover:bg-[#15543A]'
                                            }`}
                                        >
                                            <span>
                                                {isBusy
                                                    ? `در حال ورود به ${item.roomTitle}...`
                                                    : `ورود با نقش ${item.title} (${DEMO_MODE_LABEL})`}
                                            </span>
                                            <ArrowLeft className="size-4" aria-hidden />
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </section>
                ) : (
                    <section
                        data-testid="demo-mode-disabled-panel"
                        className="mx-auto mt-7 w-full max-w-2xl rounded-3xl border-2 border-[#C89A54]/70 bg-[#FAF8F2] p-6 text-right text-[#0B261C] shadow-xl sm:p-8"
                    >
                        <div className="flex items-start gap-3">
                            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-[#C89A54] bg-[#0B2F22] text-[#F5CE85]">
                                <ShieldCheck className="size-5" aria-hidden />
                            </span>
                            <div>
                                <h2 className="text-base font-black text-[#0B261C]">
                                    تغییر نقش عمومی و دسترسی نمایشی پنل‌ها خاموش است
                                </h2>
                                <p className="mt-2 text-xs font-bold leading-6 text-[#274235]">
                                    در این پیکربندی، حالت نمایشی غیرفعال شده است. تا زمان اتصال سامانهٔ احراز هویت واقعی، ورود به پنل‌های نوجوان، والد، کوچ و مدیریت از طریق تغییر نقش عمومی مسدود است.
                                </p>
                            </div>
                        </div>
                    </section>
                )}

                {/* Honest Boundary Note + Public Mansion Return Links */}
                <section className="mx-auto mt-7 flex w-full max-w-4xl flex-col items-center justify-between gap-4 rounded-2xl border border-[#C89A54]/35 bg-[#061C14]/70 px-5 py-4 text-xs text-[#DCE6DF] sm:flex-row">
                    <div className="flex items-start gap-2.5 text-right">
                        <Compass className="mt-0.5 size-4 shrink-0 text-[#E2BC7D]" aria-hidden />
                        <p className="leading-6">
                            داده‌های نمایش‌داده‌شده در هر ۴ پنل صرفاً{' '}
                            <strong className="font-black text-[#F5CE85]">نمونهٔ نمایشی</strong> برای بررسی
                            تجربهٔ کاربری هستند و ورود واقعی با احراز هویت پس از اتصال سرویس نهایی فعال می‌شود.
                        </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                        <Link
                            href="/?view=lobby"
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#C89A54]/55 bg-[#0B2F22] px-3.5 py-2 text-xs font-black text-[#FAF8F2] transition hover:border-[#D4A857]"
                        >
                            <span>بازگشت به عمارت رشد</span>
                        </Link>
                        <Link
                            href={ASSESSMENT_SESSION_CTA.href}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#C9652B] px-3.5 py-2 text-xs font-black text-[#FAF8F2] transition hover:bg-[#B35521]"
                        >
                            <span>{ASSESSMENT_SESSION_CTA.shortLabel}</span>
                        </Link>
                    </div>
                </section>
            </main>
        </div>
    );
}

Login.layout = (page: ReactNode) => page;
