import { Link } from '@inertiajs/react';
import { Compass, DoorOpen, Home, Sparkles, MapPin } from 'lucide-react';

export default function NotFound() {
    return (
        <div
            dir="rtl"
            className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#072118] px-4 py-12 text-[#FAF8F2] selection:bg-[#C89A54] selection:text-[#072118]"
        >
            {/* Subtle atmospheric backdrop & golden threshold glow */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center opacity-40"
            >
                <div className="h-[520px] w-[520px] rounded-full bg-gradient-to-tr from-[#0F3C2C] via-[#C89A54]/15 to-transparent blur-3xl" />
            </div>

            {/* Subtle architectural grid pattern */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(#C89A54_1px,transparent_1px)] [background-size:28px_28px] opacity-[0.06]"
            />

            <main className="relative z-10 w-full max-w-xl text-center">
                {/* Golden Arched Door Cartouche */}
                <div className="relative mx-auto mb-8 flex size-28 items-center justify-center">
                    {/* Arch outline decorative ring */}
                    <div className="absolute inset-0 rounded-t-[50px] rounded-b-2xl border border-[#C89A54]/40 bg-[#0B2F22]/90 shadow-[0_0_35px_rgba(200,154,84,0.18)]" />
                    <div className="absolute -inset-1 rounded-t-[54px] rounded-b-3xl border border-[#C89A54]/15" />
                    
                    {/* Inner door emblem */}
                    <div className="relative flex flex-col items-center justify-center text-[#C89A54]">
                        <DoorOpen className="size-11 stroke-[1.6]" />
                        <span className="mt-1 font-mono text-xs tracking-widest text-[#C89A54]/80">۴۰۴</span>
                    </div>
                </div>

                {/* Persian Headline & Message */}
                <div className="inline-flex items-center gap-2 rounded-full border border-[#C89A54]/30 bg-[#0B2F22]/60 px-4 py-1.5 text-xs font-medium text-[#C89A54]">
                    <Compass className="size-3.5" />
                    <span>مسیر ناشناخته در راهروهای عمارت</span>
                </div>

                <h1 className="mt-4 text-3xl font-black tracking-tight text-[#FAF8F2] sm:text-4xl">
                    این در در عمارت رشد وجود ندارد
                </h1>

                <p className="mx-auto mt-4 max-w-md text-sm leading-8 text-[#FAF8F2]/75 sm:text-base">
                    صفحه‌ای که به دنبال آن هستید جابه‌جا شده یا هنوز در عمارت ساخته نشده است. مسیرهای اصلی و لابی عمارت در اختیار شماست.
                </p>

                {/* Primary Action Buttons */}
                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                    <Link
                        href="/?view=lobby"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#C89A54] px-6 py-3.5 text-sm font-bold text-[#072118] shadow-lg shadow-[#C89A54]/20 transition-all duration-200 hover:bg-[#D8AA64] hover:shadow-xl sm:w-auto"
                    >
                        <Home className="size-4" />
                        <span>بازگشت به لابی عمارت</span>
                    </Link>

                    <Link
                        href="/contact"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-[#C89A54]/40 bg-[#0B2F22]/80 px-6 py-3.5 text-sm font-semibold text-[#FAF8F2] transition-all duration-200 hover:border-[#C89A54] hover:bg-[#0E3A2A] sm:w-auto"
                    >
                        <Sparkles className="size-4 text-[#C89A54]" />
                        <span>درخواست جلسهٔ ارزیابی</span>
                    </Link>
                </div>

                {/* Secondary navigation shortcuts */}
                <div className="mt-10 border-t border-[#C89A54]/15 pt-6">
                    <p className="text-xs text-[#FAF8F2]/50">بخش‌های پیشنهادی عمارت رشد:</p>
                    <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-[#C89A54]/90">
                        <Link
                            href="/curriculum-roadmap"
                            className="inline-flex items-center gap-1.5 transition-colors hover:text-[#FAF8F2]"
                        >
                            <MapPin className="size-3.5" />
                            <span>راهروی ۱۲ در (نقشهٔ مهارت‌ها)</span>
                        </Link>
                        <span className="text-[#C89A54]/30">•</span>
                        <Link
                            href="/discover"
                            className="inline-flex items-center gap-1.5 transition-colors hover:text-[#FAF8F2]"
                        >
                            <Sparkles className="size-3.5" />
                            <span>نقطهٔ شروع من (سنجش آغازین)</span>
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
}
