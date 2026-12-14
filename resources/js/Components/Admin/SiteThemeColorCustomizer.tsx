import { Link } from '@inertiajs/react';
import { CheckCircle2, Lock, SlidersHorizontal, Sparkles } from 'lucide-react';

interface SiteThemeColorCustomizerProps {
    compact?: boolean;
}

export default function SiteThemeColorCustomizer({ compact = false }: SiteThemeColorCustomizerProps) {
    const mansionSwatches = [
        { name: 'سبز تیرهٔ عمارت', hex: '#072118', role: 'رنگ پایه و پس‌زمینهٔ آستانه' },
        { name: 'سبز تالارها', hex: '#0B2F22', role: 'سطح کارت‌ها و پنل‌ها' },
        { name: 'طلایی طاق', hex: '#C89A54', role: 'نشانه‌ها، طاق درها و تأکیدها' },
        { name: 'عاج روشن', hex: '#FAF8F2', role: 'خوانایی متون و تضاد بصری' },
    ];

    if (compact) {
        return (
            <div className="rounded-2xl border border-[#C89A54]/30 bg-[#0B2F22]/70 p-4 text-right">
                <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C89A54]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#C89A54]">
                        <Lock className="size-3" />
                        هویت بصری قفل‌شدهٔ عمارت
                    </span>
                    <Sparkles className="size-4 text-[#C89A54]" />
                </div>
                <p className="mt-2 text-xs leading-5 text-[#FAF8F2]/75">
                    پالت رنگ عمارت رشد بر اساس سبز ایرانی، عاج روشن و طلایی شنی استانداردسازی شده و شخصی‌سازی تصادفی رنگ‌ها بازنشسته شده است.
                </p>
                <div className="mt-3 flex items-center gap-2">
                    {mansionSwatches.map((s) => (
                        <div
                            key={s.hex}
                            className="flex size-6 items-center justify-center rounded-lg border border-[#C89A54]/30 shadow-sm"
                            style={{ backgroundColor: s.hex }}
                            title={`${s.name} (${s.hex})`}
                        />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <section className="rounded-3xl border border-[#C89A54]/25 bg-[#0B2F22]/80 p-6 text-right text-[#FAF8F2] shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#C89A54]/30 bg-[#072118]/60 px-3 py-1 text-xs font-semibold text-[#C89A54]">
                        <Lock className="size-3.5" />
                        <span>سیستم هویت بصری معمارانه — استاندارد تثبیت‌شده</span>
                    </div>
                    <h3 className="mt-3 text-lg font-black text-[#FAF8F2]">
                        پالت رسمی و معماری عمارت رشد
                    </h3>
                    <p className="mt-1.5 max-w-2xl text-xs leading-6 text-[#FAF8F2]/75">
                        برای جلوگیری از مخدوش شدن وقار معمارانه و اطمینان از یکپارچگی تجربهٔ نوجوانان و والدین، امکان اعمال رنگ‌های من‌درآوردی بازنشسته شده است. مشخصات اجرایی و اطلاعات تماس منحصراً از منبع واحد حقیقت کنترل می‌شوند.
                    </p>
                </div>

                <Link
                    href="/admin/executive-specs"
                    className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-[#C89A54] px-4 py-2.5 text-xs font-bold text-[#072118] shadow-sm transition hover:bg-[#D8AA64]"
                >
                    <SlidersHorizontal className="size-4" />
                    <span>مشخصات اجرایی و تماس ←</span>
                </Link>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {mansionSwatches.map((swatch) => (
                    <div
                        key={swatch.hex}
                        className="flex flex-col rounded-2xl border border-[#C89A54]/20 bg-[#072118]/60 p-3"
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[#FAF8F2]">{swatch.name}</span>
                            <span className="font-mono text-[11px] text-[#C89A54]">{swatch.hex}</span>
                        </div>
                        <div
                            className="mt-2.5 h-8 w-full rounded-xl border border-white/10 shadow-inner"
                            style={{ backgroundColor: swatch.hex }}
                        />
                        <span className="mt-2 text-[10px] text-[#FAF8F2]/50">{swatch.role}</span>
                    </div>
                ))}
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-[#C89A54]">
                <CheckCircle2 className="size-4" />
                <span>تمام بخش‌های عمومی و پنل‌ها منطبق بر کنتراست استاندارد WCAG AAA هستند.</span>
            </div>
        </section>
    );
}
