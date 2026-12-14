import { Link } from '@inertiajs/react';
import { SlidersHorizontal } from 'lucide-react';
import { useEffect } from 'react';
import type { ReactNode } from 'react';
import SiteThemeColorCustomizer from '@/Components/Admin/SiteThemeColorCustomizer';
import AdminLayout from '@/Layouts/AdminLayout';
import SettingsForm from './SettingsForm';

// لنگرهای صفحه تک‌صفحه‌ای قدیمی تنظیمات که حالا به صفحات جدا منتقل شده‌اند.
const OLD_SECTION_REDIRECTS: Record<string, string> = {
    sms: '/admin/settings/sms',
    'sms-settings': '/admin/settings/sms',
    otp: '/admin/settings/sms',
    payment: '/admin/settings/payments',
    payments: '/admin/settings/payments',
    'payment-gateway': '/admin/settings/payments',
    gateway: '/admin/settings/payments',
    automation: '/admin/settings/automations',
    automations: '/admin/settings/automations',
    winback: '/admin/settings/automations',
    'lead-reminder': '/admin/settings/automations',
    'lead-reminders': '/admin/settings/automations',
    eitaa: '/admin/settings/automations',
    'follow-up': '/admin/settings/automations',
};

// بخش‌هایی که هنوز در همین صفحه تنظیمات سایت هستند و لنگرشان معتبر است.
const ON_PAGE_SECTIONS = ['theme', 'brand', 'contact', 'social', 'trust', 'seo', 'general', 'popup'];

export default function SettingsIndex() {
    useEffect(() => {
        const raw = window.location.hash.slice(1);
        if (!raw) return;
        const hash = decodeURIComponent(raw).toLowerCase();
        const target = OLD_SECTION_REDIRECTS[hash];
        if (target) {
            // replace تا در تاریخچه مرورگر ورودی اضافه نشود.
            window.location.replace(target);
            return;
        }
        if (!ON_PAGE_SECTIONS.includes(hash)) {
            // لنگر ناشناخته/نامعتبر: آدرس را پاک می‌کنیم تا پرش اشتباهی رخ ندهد.
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
    }, []);

    return (
        <div className="flex flex-col gap-6" dir="rtl">
            <section className="flex flex-col gap-3 rounded-3xl border border-[#C89A54]/70 bg-[#072118] p-5 text-[#FAF8F2] sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-[#E2BC7D]/50 bg-[#0F4730] px-2.5 py-0.5 text-[11px] font-black text-[#F5CE85]">
                            منبع واحد حقیقت (حالت نمایشی)
                        </span>
                        <h2 className="text-sm font-black text-[#FAF8F2]">
                            مشخصات اجرایی دوره، هزینهٔ جلسه ارزیابی و راه‌های تماس رسمی
                        </h2>
                    </div>
                    <p className="text-xs leading-6 text-[#D8E5DD]">
                        برای ویرایش ارقام و کانال‌هایی که در صفحات عمومی سایت و فوتر نمایش داده می‌شوند، از بخش اختصاصی «مشخصات اجرایی و تماس» استفاده کنید. مقادیر پیش‌فرض یا قدیمی این صفحه در سایت عمومی منتشر نمی‌شوند.
                    </p>
                </div>
                <Link
                    href="/admin/executive-specs"
                    className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#C9652B] px-4 py-2.5 text-xs font-black text-[#FAF8F2] transition hover:bg-[#B35521]"
                >
                    <SlidersHorizontal className="size-4" />
                    <span>ورود به مشخصات اجرایی و تماس ←</span>
                </Link>
            </section>
            <SiteThemeColorCustomizer />
            <SettingsForm
                view="site"
                groupKeys={['brand', 'contact', 'social', 'trust', 'seo', 'general', 'operational', 'popup']}
                hero={{
                    kicker: 'تنظیمات عمومی سایت',
                    title: 'ظاهر، محتوا و هویت سایت را مدیریت کنید.',
                    description: 'تم و کد رنگ کل سایت، برند، اطلاعات تماس، سئو، متن‌های صفحه اصلی و پاپ‌آپ معرفی را همین‌جا ویرایش کنید.',
                }}
            />
        </div>
    );
}

SettingsIndex.layout = (page: ReactNode) => <AdminLayout title="تنظیمات سایت">{page}</AdminLayout>;

