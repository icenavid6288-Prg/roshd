import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Award,
    Bell,
    CheckCircle2,
    Compass,
    Crown,
    LifeBuoy,
    LockKeyhole,
    Plus,
    Receipt,
    Send,
    ShieldCheck,
    SlidersHorizontal,
    Smartphone,
    UserRound,
    Wallet,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';
import DeleteUserForm from './Partials/DeleteUserForm';
import UserDashboardLayout from '@/Layouts/UserDashboardLayout';
import ThemeToggle from '@/Components/ThemeToggle';
import DemoRoleSwitcher from '@/Components/DemoRoleSwitcher';
import { formatNumber, formatPrice } from '@/lib/format';
import { calculateLevelProgress, topUpWallet, type SmartNotificationSettings } from '@/lib/profileLogic';
import type { PageProps } from '@/types';
import { useDynamicAppStore } from '@/lib/dynamicAppStore';

export default function Edit({ mustVerifyEmail, status }: PageProps<{ mustVerifyEmail: boolean; status?: string }>) {
    const { demoSession } = usePage<PageProps>().props;
    const { appState, updateAppState } = useDynamicAppStore();
    const {
        userProfile: profileState,
        walletOrders,
        notifSettings,
        talentDimensions,
        earnedBadges,
    } = appState;
    const [toastBanner, setToastBanner] = useState<string | null>(null);

    const levelProgress = calculateLevelProgress(profileState.xp, profileState.nextLevelXp);

    const showFeedback = (msg: string) => {
        setToastBanner(msg);
        setTimeout(() => setToastBanner(null), 3500);
    };

    const handleWalletTopUp = (amount: number) => {
        const result = topUpWallet(profileState.walletBalance, amount, walletOrders);
        updateAppState((prev) => ({
            ...prev,
            userProfile: { ...prev.userProfile, walletBalance: result.balance },
            walletOrders: result.orders,
        }));
        showFeedback(
            `شارژ آزمایشی پیش‌نمایش (${formatPrice(amount)}) ثبت شد — پرداخت واقعی نیازمند اتصال سرویس درگاه است.`
        );
    };

    const toggleNotif = (key: keyof SmartNotificationSettings) => {
        updateAppState((prev) => ({
            ...prev,
            notifSettings: {
                ...prev.notifSettings,
                [key]: !prev.notifSettings[key],
            },
        }));
        showFeedback('ترجیحات یادآوری در پیش‌نمایش ذخیره شد.');
    };

    const sendParentReportNow = () => {
        const nowLabel = 'پیش‌نمایش ثبت‌شده · نیازمند اتصال سرویس پیامک';
        updateAppState((prev) => ({
            ...prev,
            userProfile: { ...prev.userProfile, lastParentReportSentAt: nowLabel },
        }));
        showFeedback('پیش‌نمایش گزارش برای والدین آماده شد (در محیط آزمایشی پیامک واقعی ارسال نمی‌شود).');
    };

    return (
        <UserDashboardLayout>
            <Head title="پروفایل، پشتیبانی و تنظیمات" />
            <div className="mx-auto flex max-w-5xl flex-col gap-6">
                {toastBanner && (
                    <div className="flex items-center gap-2.5 rounded-2xl border border-[var(--site-primary)] bg-[var(--site-surface)] px-5 py-3.5 text-xs font-black text-[var(--site-text)]">
                        <CheckCircle2 className="size-4 shrink-0 text-[var(--site-primary-ink)]" />
                        <span>{toastBanner}</span>
                    </div>
                )}

                {/* ── 1. Profile Identity Header + Quick Support & Today Links ── */}
                <section className="rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] p-6 text-[var(--site-text)] md:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-5">
                        <div className="flex items-center gap-4">
                            <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-[#C89A54]/60 bg-[#0B2F22] text-xl font-black text-[#FFF5D9]">
                                {profileState.name.slice(0, 1)}
                            </span>
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="text-xl font-black text-[var(--site-text)]">
                                        {profileState.name}
                                    </h2>
                                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#0B2F22] px-2.5 py-0.5 text-xs font-bold text-[#E2BC7D]">
                                        <Crown className="size-3.5" aria-hidden />
                                        {profileState.studentCode}
                                    </span>
                                </div>
                                <p className="mt-1 text-xs font-bold text-[var(--site-primary-ink)]">
                                    {profileState.gradeAndField} · {profileState.city}
                                </p>
                                <p className="mt-1 text-xs text-[var(--site-text-muted)]">{profileState.bio}</p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <Link
                                href="/dashboard/support"
                                data-testid="profile-support-link"
                                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#0B2F22] px-4 py-2 text-xs font-black text-[#FFF5D9] hover:bg-[#15543A]"
                            >
                                <LifeBuoy className="size-4 text-[#E2BC7D]" aria-hidden />
                                پشتیبانی و ارسال تیکت
                            </Link>
                            <button
                                type="button"
                                onClick={sendParentReportNow}
                                className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] px-4 py-2 text-xs font-bold text-[var(--site-text)] hover:border-[#C89A54]"
                            >
                                <Send className="size-3.5 text-[var(--site-primary-ink)]" aria-hidden />
                                گزارش به والدین
                            </button>
                            <Link
                                href="/dashboard"
                                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] px-4 py-2 text-xs font-bold text-[var(--site-text)] hover:border-[#C89A54]"
                            >
                                <ArrowLeft className="size-4" aria-hidden /> امروز
                            </Link>
                        </div>
                    </div>

                    <div className="mt-6 rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] p-4">
                        <div className="flex items-center justify-between text-xs font-bold">
                            <span className="text-[var(--site-text)]">
                                سطح {formatNumber(profileState.levelNumber)}: {profileState.levelTitle}
                            </span>
                            <span className="tabular-nums text-[var(--site-text-muted)]">
                                {formatNumber(levelProgress)}٪ تکمیل‌شده
                            </span>
                        </div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--site-border)]">
                            <div
                                className="h-full rounded-full bg-[#0B2F22]"
                                style={{ width: `${levelProgress}%` }}
                            />
                        </div>
                    </div>
                </section>

                {/* ── 2. Appearance & Preview Settings (#settings) ── */}
                <section
                    id="settings"
                    data-testid="profile-settings-section"
                    className="scroll-mt-24 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] p-6 md:p-7"
                >
                    <div className="mb-4 flex items-center gap-2.5">
                        <span className="flex size-9 items-center justify-center rounded-xl border border-[#C89A54]/50 bg-[#0B2F22] text-[#E2BC7D]">
                            <SlidersHorizontal className="size-4" aria-hidden />
                        </span>
                        <div>
                            <h2 className="text-base font-black text-[var(--site-text)]">
                                تنظیمات ظاهر و پیش‌نمایش
                            </h2>
                            <p className="text-xs text-[var(--site-text-muted)]">
                                تغییر حالت روز/شب پنل و تنظیمات نمایشی محیط پیش‌نمایش
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] p-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <span className="text-xs font-bold text-[var(--site-text)]">نمای روشن / تیره:</span>
                            <ThemeToggle />
                        </div>

                        {demoSession?.isDemoMode && (
                            <div className="flex flex-wrap items-center gap-2" data-testid="settings-demo-switcher-wrap">
                                <DemoRoleSwitcher />
                            </div>
                        )}
                    </div>
                </section>

                {/* ── 3. Teen Talent Assessment & Earned Achievements ── */}
                <section className="grid gap-6 lg:grid-cols-2">
                    <div className="rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] p-6">
                        <div className="mb-5 flex items-center gap-3">
                            <span className="flex size-9 items-center justify-center rounded-xl border border-[#C89A54]/50 bg-[#0B2F22] text-[#E2BC7D]">
                                <Compass className="size-4" aria-hidden />
                            </span>
                            <div>
                                <h2 className="text-base font-black text-[var(--site-text)]">
                                    پرونده استعدادیابی و بازخورد کوچ
                                </h2>
                                <p className="text-xs text-[var(--site-text-muted)]">
                                    شاخص‌های کلیدی در کارگاه‌های حضوری و آنلاین
                                </p>
                            </div>
                        </div>
                        <div className="space-y-3.5">
                            {talentDimensions.map((dim) => (
                                <div
                                    key={dim.id}
                                    className="rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] p-4"
                                >
                                    <div className="flex items-center justify-between text-xs font-black text-[var(--site-text)]">
                                        <span>{dim.title}</span>
                                        <span className="tabular-nums text-[var(--site-primary-ink)]">
                                            {formatNumber(dim.score)}٪
                                        </span>
                                    </div>
                                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--site-border)]">
                                        <div
                                            className="h-full rounded-full bg-[#0B2F22]"
                                            style={{ width: `${dim.score}%` }}
                                        />
                                    </div>
                                    <p className="mt-2 text-xs text-[var(--site-text-muted)]">{dim.summary}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] p-6">
                        <div>
                            <div className="mb-5 flex items-center gap-3">
                                <span className="flex size-9 items-center justify-center rounded-xl border border-[#C89A54]/50 bg-[#0B2F22] text-[#E2BC7D]">
                                    <Award className="size-4" aria-hidden />
                                </span>
                                <div>
                                    <h2 className="text-base font-black text-[var(--site-text)]">
                                        نشان‌ها و دستاوردهای ثبت‌شده
                                    </h2>
                                    <p className="text-xs text-[var(--site-text-muted)]">
                                        خروجی‌های تأییدشده در دوره
                                    </p>
                                </div>
                            </div>
                            <div className="grid gap-3">
                                {earnedBadges.map((badge) => (
                                    <div
                                        key={badge.id}
                                        className="flex items-center justify-between rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] p-3.5"
                                    >
                                        <div>
                                            <div className="text-xs font-black text-[var(--site-text)]">
                                                {badge.title}
                                            </div>
                                            <div className="mt-0.5 text-[11px] text-[var(--site-text-muted)]">
                                                {badge.subtitle}
                                            </div>
                                        </div>
                                        <span className="text-xs font-bold text-[var(--site-primary-ink)]">
                                            {badge.earnedDate}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="mt-5 border-t border-[var(--site-border)] pt-4">
                            <div className="mb-3 flex items-center gap-2 text-xs font-black text-[var(--site-text)]">
                                <Bell className="size-4 text-[var(--site-primary-ink)]" aria-hidden />
                                ترجیحات یادآوری والدین ({profileState.parentPhone})
                            </div>
                            <div className="space-y-2 text-xs">
                                {[
                                    {
                                        key: 'classSmsTwoHoursBefore' as const,
                                        label: 'یادآوری ۲ ساعت قبل از شروع هر کلاس',
                                    },
                                    {
                                        key: 'parentAttendanceSms' as const,
                                        label: 'اطلاع‌رسانی وضعیت حضور و غیاب به والدین',
                                    },
                                    {
                                        key: 'dailyGoalAndHomeworkPush' as const,
                                        label: 'یادآوری تمرین هفتگی و مرحله فعلی',
                                    },
                                ].map((item) => (
                                    <label
                                        key={item.key}
                                        className="flex min-h-[42px] cursor-pointer items-center justify-between rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] px-3.5 py-2 font-bold text-[var(--site-text)]"
                                    >
                                        <span>{item.label}</span>
                                        <input
                                            type="checkbox"
                                            checked={notifSettings[item.key]}
                                            onChange={() => toggleNotif(item.key)}
                                            className="size-4 rounded text-[#0B2F22]"
                                        />
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* ── 4. Wallet & Orders Preview ── */}
                <section className="rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] p-6">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--site-border)] pb-4">
                        <div className="flex items-center gap-3">
                            <span className="flex size-9 items-center justify-center rounded-xl border border-[#C89A54]/50 bg-[#0B2F22] text-[#E2BC7D]">
                                <Wallet className="size-4" aria-hidden />
                            </span>
                            <div>
                                <h2 className="text-base font-black text-[var(--site-text)]">
                                    کیف پول و سوابق مالی
                                </h2>
                                <p className="text-xs text-[var(--site-text-muted)]">
                                    موجودی پیش‌نمایش:{' '}
                                    <strong className="tabular-nums text-[var(--site-primary-ink)]">
                                        {formatPrice(profileState.walletBalance)}
                                    </strong>{' '}
                                    · اعتبار هدیه:{' '}
                                    <strong className="tabular-nums">{formatPrice(profileState.giftCredit)}</strong>
                                </p>
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            {[200000, 500000].map((amt) => (
                                <button
                                    key={amt}
                                    type="button"
                                    onClick={() => handleWalletTopUp(amt)}
                                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#0B2F22] px-3.5 py-2 text-xs font-black text-[#FFF5D9] hover:bg-[#15543A]"
                                >
                                    <Plus className="size-3.5" aria-hidden />
                                    افزایش آزمایشی {formatPrice(amt)}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="mt-4 grid gap-3 md:grid-cols-3">
                        {walletOrders.map((ord) => (
                            <div
                                key={ord.id}
                                className="flex flex-col justify-between rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] p-4"
                            >
                                <div>
                                    <div className="flex items-center justify-between text-[11px] font-bold text-[var(--site-text-muted)]">
                                        <span>{ord.category}</span>
                                        <span className="font-mono">{ord.invoiceCode}</span>
                                    </div>
                                    <h3 className="mt-2 text-xs font-black text-[var(--site-text)]">
                                        {ord.title}
                                    </h3>
                                </div>
                                <div className="mt-3 flex items-center justify-between border-t border-[var(--site-border)] pt-2.5 text-xs font-bold">
                                    <span className="text-[var(--site-text-muted)]">{ord.date}</span>
                                    <span className="font-black tabular-nums text-[var(--site-primary-ink)]">
                                        {formatPrice(ord.amount)}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ── 5. Account Form & Security ── */}
                <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                    <div className="rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] p-6">
                        <div className="mb-5 flex items-start gap-3">
                            <span className="flex size-9 items-center justify-center rounded-xl border border-[#C89A54]/50 bg-[#0B2F22] text-[#E2BC7D]">
                                <UserRound className="size-4" aria-hidden />
                            </span>
                            <div>
                                <h2 className="text-base font-black text-[var(--site-text)]">
                                    ویرایش اطلاعات حساب
                                </h2>
                                <p className="mt-0.5 text-xs text-[var(--site-text-muted)]">
                                    نام و شماره موبایل حساب خود را به‌روز نگه دارید.
                                </p>
                            </div>
                        </div>
                        <UpdateProfileInformationForm mustVerifyEmail={mustVerifyEmail} status={status} />
                    </div>

                    <aside className="rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] p-6">
                        <div className="mb-5 flex items-start gap-3">
                            <span className="flex size-9 items-center justify-center rounded-xl border border-[#C89A54]/50 bg-[#0B2F22] text-[#E2BC7D]">
                                <ShieldCheck className="size-4" aria-hidden />
                            </span>
                            <div>
                                <h2 className="text-base font-black text-[var(--site-text)]">وضعیت حساب</h2>
                                <p className="mt-0.5 text-xs text-[var(--site-text-muted)]">
                                    اطلاعات امنیتی و آخرین گزارش والدین
                                </p>
                            </div>
                        </div>
                        <div className="flex flex-col gap-3 text-xs text-[var(--site-text)]">
                            <div className="flex items-center gap-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] px-3.5 py-2.5">
                                <Smartphone className="size-4 text-[var(--site-primary-ink)]" aria-hidden />
                                <span>ورود با شماره موبایل</span>
                                <CheckCircle2 className="mr-auto size-4 text-[var(--site-primary-ink)]" aria-hidden />
                            </div>
                            <div className="flex items-center gap-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] px-3.5 py-2.5">
                                <LockKeyhole className="size-4 text-[var(--site-primary-ink)]" aria-hidden />
                                <span>کد یک‌بارمصرف فعال</span>
                                <CheckCircle2 className="mr-auto size-4 text-[var(--site-primary-ink)]" aria-hidden />
                            </div>
                            <div className="flex items-center gap-2 rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] px-3.5 py-2.5">
                                <Receipt className="size-4 text-[var(--site-primary-ink)]" aria-hidden />
                                <span>آخرین گزارش والدین: {profileState.lastParentReportSentAt}</span>
                            </div>
                        </div>
                    </aside>
                </section>

                <section className="rounded-2xl border border-rose-500/30 bg-[var(--site-surface)] p-6">
                    <DeleteUserForm />
                </section>
            </div>
        </UserDashboardLayout>
    );
}

Edit.layout = (page: ReactNode) => page;
