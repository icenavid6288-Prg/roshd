import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangle,
    CalendarCheck2,
    FileCheck2,
    Home,
    Lock,
    ShieldCheck,
    Users,
} from 'lucide-react';
import type { ReactNode } from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import { PROGRAM_AGE_RANGE } from '@/lib/curriculum';
import { ASSESSMENT_SESSION_CTA, MAIN_COURSE_TITLE } from '@/lib/mansionRooms';

interface Props {
    centerName?: string;
}

const DRAFT_SECTIONS = [
    {
        icon: Lock,
        title: '۱. پیش‌نویس اولیهٔ حفاظت از اطلاعات تماس و درخواست جلسه',
        body: 'متن پیش‌نویس (غیرنهایی): اطلاعات ثبت‌شده در فرم «درخواست جلسهٔ ارزیابی و طراحی مسیر» صرفاً برای بررسی اولیه و هماهنگی گفت‌وگو با خانواده یا نوجوان استفاده می‌شود و بدون اطلاع و رضایت در اختیار اشخاص ثالث قرار نمی‌گیرد.',
    },
    {
        icon: Users,
        title: `۲. پیش‌نویس اولیهٔ رضایت آگاهانهٔ والدین (${PROGRAM_AGE_RANGE})`,
        body: `متن پیش‌نویس (غیرنهایی): مشارکت نوجوانان زیر ۱۸ سال در دورهٔ «${MAIN_COURSE_TITLE}» و جلسات همراهی آن با اطلاع و همراهی والد یا قیم قانونی انجام می‌شود. جزئیات نهایی سازوکار رضایت‌نامه و گزارش پیشرفت پس از تأیید حقوقی مرکز منتشر خواهد شد.`,
    },
    {
        icon: ShieldCheck,
        title: '۳. پیش‌نویس اولیهٔ حفظ حریم گفت‌وگوی کوچینگ و داده‌های مرورگر',
        body: 'متن پیش‌نویس (غیرنهایی): شمارهٔ تماس در نشانی صفحه (URL) ذخیره نمی‌شود. ذخیرهٔ موقت مواردی مانند انتخاب نقش بازدیدکننده یا مرور کیف نمونه‌کار آینده صرفاً به‌صورت محلی در مرورگر کاربر انجام می‌گیرد.',
    },
];

export default function PrivacyConsent({
    centerName = 'مرکز رشد دکتر بیدی',
}: Props) {
    return (
        <div
            className="min-h-screen pt-20 pb-14 transition-colors lg:pt-28 lg:pb-16"
            style={{ backgroundColor: '#FAF8F2', color: '#0B2F22' }}
            dir="rtl"
            data-testid="privacy-consent-page"
        >
            <Head title={`پیش‌نویس اولیهٔ حریم خصوصی و رضایت‌نامهٔ والدین · ${centerName}`} />

            <div className="container-site max-w-3xl space-y-6">
                {/* Explicit Preliminary Draft Banner */}
                <div
                    role="note"
                    data-testid="privacy-draft-banner"
                    className="flex items-start gap-3 rounded-2xl border-2 p-5"
                    style={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#C9652B',
                        color: '#0B2F22',
                    }}
                >
                    <AlertTriangle className="mt-0.5 size-5 shrink-0 text-[#C9652B]" aria-hidden />
                    <div className="space-y-1 text-xs leading-6 sm:text-sm">
                        <div className="font-black" style={{ color: '#0B2F22' }}>
                            وضعیت سند: پیش‌نویس اولیه (نسخهٔ غیرنهایی — سیاست رسمی نهایی محسوب نمی‌شود)
                        </div>
                        <p style={{ color: '#274639' }}>
                            متن این صفحه صرفاً یک پیش‌نویس ساختاری برای شفافیت اولیه است و به‌هیچ‌وجه جایگزین سیاست نهایی حریم خصوصی یا قرارداد حقوقی نیست. نسخهٔ نهایی پس از بررسی و تأیید حقوقی صاحب مجموعه منتشر خواهد شد.
                        </p>
                    </div>
                </div>

                {/* Header Card */}
                <header
                    className="rounded-3xl border p-6 md:p-8"
                    style={{
                        backgroundColor: '#0B2F22',
                        borderColor: '#C89A54',
                        color: '#FAF8F2',
                    }}
                >
                    <div className="inline-flex items-center gap-2 text-xs font-black" style={{ color: '#F5CE85' }}>
                        <FileCheck2 className="size-4 shrink-0" aria-hidden />
                        <span>پیش‌نویس اولیه · {centerName}</span>
                    </div>
                    <h1 className="mt-3 text-xl font-black md:text-2xl" style={{ color: '#FAF8F2' }}>
                        پیش‌نویس اولیهٔ حریم خصوصی و رضایت‌نامهٔ والدین
                    </h1>
                    <p className="mt-2 text-xs leading-7 sm:text-sm" style={{ color: '#DCE6DF' }}>
                        این پیش‌نویس اصول کلی احترام به حریم خصوصی خانواده و نوجوان را نشان می‌دهد و پیش از راه‌اندازی رسمی ثبت‌نام و پذیرش، توسط صاحب مجموعه و مشاور حقوقی نهایی و جایگزین خواهد شد.
                    </p>
                </header>

                {/* Draft Sections */}
                <div className="space-y-4">
                    {DRAFT_SECTIONS.map((section) => {
                        const Icon = section.icon;
                        return (
                            <section
                                key={section.title}
                                className="rounded-2xl border p-5 md:p-6"
                                style={{
                                    backgroundColor: '#FFFFFF',
                                    borderColor: 'rgba(11, 47, 34, 0.16)',
                                }}
                            >
                                <div className="flex items-start gap-3">
                                    <span
                                        className="flex size-10 shrink-0 items-center justify-center rounded-xl"
                                        style={{ backgroundColor: '#0B2F22', color: '#F5CE85' }}
                                        aria-hidden
                                    >
                                        <Icon className="size-4.5" />
                                    </span>
                                    <div>
                                        <h2 className="text-sm font-black sm:text-base" style={{ color: '#0B2F22' }}>
                                            {section.title}
                                        </h2>
                                        <p className="mt-2 text-xs leading-7 sm:text-sm" style={{ color: '#274639' }}>
                                            {section.body}
                                        </p>
                                    </div>
                                </div>
                            </section>
                        );
                    })}
                </div>

                {/* High-Contrast Navigation Footer */}
                <div
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-5"
                    style={{
                        backgroundColor: '#FFFFFF',
                        borderColor: 'rgba(11, 47, 34, 0.18)',
                    }}
                >
                    <Link
                        href={ASSESSMENT_SESSION_CTA.href}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition hover:opacity-92"
                        style={{ backgroundColor: '#C9652B', color: '#FAF8F2' }}
                    >
                        <CalendarCheck2 className="size-4 shrink-0" aria-hidden />
                        <span>بازگشت به فرم درخواست {ASSESSMENT_SESSION_CTA.label}</span>
                    </Link>
                    <Link
                        href="/?view=lobby"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border-2 px-4 py-2 text-xs font-black transition hover:bg-[#0B2F22] hover:text-[#FAF8F2]"
                        style={{
                            backgroundColor: '#FAF8F2',
                            borderColor: '#0B2F22',
                            color: '#0B2F22',
                        }}
                    >
                        <Home className="size-4 shrink-0" aria-hidden />
                        <span>بازگشت به نقشهٔ عمارت</span>
                    </Link>
                </div>
            </div>
        </div>
    );
}

PrivacyConsent.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
