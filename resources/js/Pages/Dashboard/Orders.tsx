import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Package, ShoppingBag } from 'lucide-react';
import type { ReactNode } from 'react';
import {
    MansionDataTable,
    MansionStatusIndicator,
    MansionThresholdHeader,
} from '@/Components/Mansion/DesignSystem';
import UserDashboardLayout from '@/Layouts/UserDashboardLayout';
import { formatDate, formatNumber, formatPrice } from '@/lib/format';
import type { PageProps } from '@/types';

interface Order {
    id: number;
    order_number: string;
    total: number;
    status: string;
    created_at?: string | null;
    items_count: number;
    first_item?: string | null;
    downloads?: Array<{ title: string; url: string }>;
}

const statusLabels: Record<string, string> = {
    pending: 'در انتظار پرداخت',
    paid: 'پرداخت شده',
    cancelled: 'لغو شده',
    refunded: 'مرجوع شده',
};

export default function DashboardOrders() {
    const { orders = [] } = usePage<PageProps & { orders: Order[] }>().props;

    return (
        <UserDashboardLayout>
            <Head title="سفارش‌ها و صورت‌حساب‌ها" />
            <div className="mx-auto flex max-w-5xl flex-col gap-6" data-testid="orders-page">
                <MansionThresholdHeader
                    eyebrow="مالی و اشتراک دوره‌ها"
                    title="سفارش‌ها و فایل‌های قابل دانلود"
                    subtitle="لیست پرداخت‌ها، دوره‌ها و کتاب‌های خریداری‌شده در عمارت رشد."
                />

                <MansionDataTable
                    headers={['شماره سفارش', 'محصول یا دوره', 'تاریخ', 'مبلغ', 'وضعیت و فاکتور']}
                    isEmpty={orders.length === 0}
                    emptyState={
                        <div className="mansion-parchment-surface rounded-2xl border-dashed px-5 py-14 text-center">
                            <ShoppingBag className="mx-auto size-8 text-[#15543A]" />
                            <p className="mt-3 text-sm font-bold text-[#445C4F]">
                                هنوز سفارشی ثبت نکرده‌اید.
                            </p>
                            <Link
                                href="/shop"
                                className="mt-3 inline-flex items-center gap-1 text-xs font-black text-[#0B2F22] hover:underline"
                            >
                                مشاهده فروشگاه <ArrowLeft className="size-3.5" />
                            </Link>
                        </div>
                    }
                >
                    {orders.map((order) => (
                        <tr key={order.id} className="hover:bg-[#FAF8F2]">
                            <td className="px-4 py-3.5 font-mono text-xs font-black text-[#0B2F22]">
                                {order.order_number}
                            </td>
                            <td className="px-4 py-3.5">
                                <span className="flex items-center gap-2 font-bold text-[#13221A]">
                                    <Package className="size-4 text-[#C9652B]" aria-hidden />
                                    {order.first_item ?? `${formatNumber(order.items_count)} آیتم`}
                                </span>
                                {order.downloads && order.downloads.length > 0 && (
                                    <div className="mt-1.5 flex flex-wrap gap-2">
                                        {order.downloads.map((download) => (
                                            <a
                                                key={download.url}
                                                href={download.url}
                                                className="text-[11px] font-black text-[#15543A] hover:underline"
                                            >
                                                دانلود فایل ←
                                            </a>
                                        ))}
                                    </div>
                                )}
                            </td>
                            <td className="px-4 py-3.5 text-xs text-[#445C4F]">
                                {formatDate(order.created_at)}
                            </td>
                            <td className="px-4 py-3.5 font-black text-[#13221A]">
                                {formatPrice(order.total)}
                            </td>
                            <td className="px-4 py-3.5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <MansionStatusIndicator
                                        label={statusLabels[order.status] ?? order.status}
                                        tone={order.status === 'paid' ? 'emerald' : 'amber'}
                                    />
                                    {order.status === 'paid' && (
                                        <a
                                            href={`/dashboard/orders/${order.order_number}/invoice`}
                                            className="text-xs font-black text-[#0B2F22] hover:text-[#C9652B] hover:underline"
                                        >
                                            فاکتور
                                        </a>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </MansionDataTable>
            </div>
        </UserDashboardLayout>
    );
}

DashboardOrders.layout = (page: ReactNode) => page;
