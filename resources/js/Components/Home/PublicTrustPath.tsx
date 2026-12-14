import { Link } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, Compass, Layers } from 'lucide-react';

export default function PublicTrustPath({
    variant = 'emerald',
}: {
    variant?: 'emerald' | 'surface';
}) {
    const isEmerald = variant === 'emerald';

    const parentSteps = [
        {
            step: '۱',
            title: 'دغدغه روشن می‌شود',
            detail: 'والد بدون آزمون‌های پیچیده، دغدغه اصلی و بازه سنی نوجوان را ثبت می‌کند.',
        },
        {
            step: '۲',
            title: 'ارزیابی و گفت‌وگو',
            detail: 'فرضیه اولیه استعدادها کنار جلسه آشنایی کوتاه بررسی می‌شود.',
        },
        {
            step: '۳',
            title: 'نقشه رشد ۱۲ مرحله‌ای',
            detail: 'نوجوان با پروژه واقعی پیش می‌رود و والد گزارش شفاف پیشرفت را می‌بیند.',
        },
    ];

    return (
        <section
            data-testid="public-trust-path"
            className={`rounded-2xl border p-6 md:p-8 ${
                isEmerald
                    ? 'border-[#C89A54]/35 bg-[#061C14]/80 text-[#FFF5D9]'
                    : 'border-[var(--site-border)] bg-white text-[var(--site-text)] dark:bg-[var(--site-surface)]'
            }`}
        >
            <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
                {/* 1. Method in 1 sentence + Parent Journey */}
                <div className="space-y-6">
                    <div>
                        <div
                            className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                                isEmerald ? 'text-[#E2BC7D]' : 'text-[#C9652B]'
                            }`}
                        >
                            <Compass className="size-4" aria-hidden />
                            <span>روش کار و مسیر اعتماد خانواده</span>
                        </div>
                        <h2
                            className={`mt-2 text-lg font-black leading-snug md:text-xl ${
                                isEmerald ? 'text-[#FFF5D9]' : 'text-[var(--site-text)]'
                            }`}
                        >
                            روش ما: ترکیب تجربهٔ کارگاهی، ساخت خروجی ملموس و همراهی کوچ اختصاصی برای کشف مسیر واقعی نوجوان است.
                        </h2>
                    </div>

                    <div>
                        <h3
                            className={`mb-3 text-xs font-black ${
                                isEmerald ? 'text-[#E2BC7D]' : 'text-[var(--site-primary-ink)]'
                            }`}
                        >
                            مسیر والد از دغدغه تا نقشه رشد
                        </h3>
                        <ol className="grid gap-3 sm:grid-cols-3">
                            {parentSteps.map((s) => (
                                <li
                                    key={s.step}
                                    className={`rounded-xl border p-3.5 ${
                                        isEmerald
                                            ? 'border-[#C89A54]/30 bg-[#0B2F22]/75'
                                            : 'border-[var(--site-border)] bg-[#FAF9F5] dark:bg-[var(--site-card)]'
                                    }`}
                                >
                                    <span
                                        className={`inline-flex size-6 items-center justify-center rounded-lg text-xs font-black ${
                                            isEmerald
                                                ? 'bg-[#C9652B] text-[#FFF5D9]'
                                                : 'bg-[#0B2F22] text-[#FFF5D9]'
                                        }`}
                                    >
                                        {s.step}
                                    </span>
                                    <strong
                                        className={`mt-2 block text-xs font-black ${
                                            isEmerald ? 'text-[#FFF5D9]' : 'text-[var(--site-text)]'
                                        }`}
                                    >
                                        {s.title}
                                    </strong>
                                    <p
                                        className={`mt-1 text-[11px] leading-5 ${
                                            isEmerald ? 'text-[#DCE6DF]/85' : 'text-[var(--site-text-muted)]'
                                        }`}
                                    >
                                        {s.detail}
                                    </p>
                                </li>
                            ))}
                        </ol>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 pt-1">
                        <Link
                            href="/discover"
                            className="roshd-btn-primary inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black"
                        >
                            <span>شروع ارزیابی ۳ دقیقه‌ای</span>
                            <ArrowLeft className="size-3.5" aria-hidden />
                        </Link>
                        <Link
                            href="/privacy"
                            className={`text-xs font-bold underline-offset-4 hover:underline ${
                                isEmerald ? 'text-[#E2BC7D]' : 'text-[var(--site-text-muted)]'
                            }`}
                        >
                            حریم خصوصی و رضایت‌نامه والدین
                        </Link>
                    </div>
                </div>

                {/* 2. Replaceable Real-World Output Sample (Lazy-Loaded) */}
                <figure
                    className={`overflow-hidden rounded-2xl border p-4 ${
                        isEmerald
                            ? 'border-[#C89A54]/35 bg-[#0B2F22]/85'
                            : 'border-[var(--site-border)] bg-[#FAF9F5] dark:bg-[var(--site-card)]'
                    }`}
                >
                    <div className="flex items-center justify-between gap-2 pb-3">
                        <span
                            className={`inline-flex items-center gap-1.5 text-xs font-black ${
                                isEmerald ? 'text-[#FFF5D9]' : 'text-[var(--site-text)]'
                            }`}
                        >
                            <Layers className="size-3.5 text-[#C9652B]" aria-hidden />
                            <span>نمونه خروجی واقعی نوجوان</span>
                        </span>
                        <span
                            className={`text-[10px] font-bold ${
                                isEmerald ? 'text-[#E2BC7D]/85' : 'text-[var(--site-text-muted)]'
                            }`}
                        >
                            خروجی فاز اول مسیر ۱۲ مرحله‌ای
                        </span>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-[#C89A54]/30 bg-[#051811]">
                        <img
                            src="/images/vip-teen-future.svg"
                            alt="نمونه خروجی عملی نقشه استعداد و نمونه اولیه نوجوان"
                            loading="lazy"
                            decoding="async"
                            width={640}
                            height={360}
                            className="h-44 w-full object-cover"
                        />
                    </div>

                    <figcaption
                        className={`mt-3 flex items-start gap-2 text-xs leading-6 ${
                            isEmerald ? 'text-[#DCE6DF]' : 'text-[var(--site-text-muted)]'
                        }`}
                    >
                        <CheckCircle2
                            className="mt-1 size-3.5 shrink-0 text-[#C89A54]"
                            aria-hidden
                        />
                        <span>
                            خروجی نمونه از فصل اول: «پروفایل خودشناسی، دفترچه شواهد تجربه و طرح اولیه مسئله» آماده مرور خانواده و کوچ.
                        </span>
                    </figcaption>
                </figure>
            </div>
        </section>
    );
}
