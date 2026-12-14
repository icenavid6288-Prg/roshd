import { Link, usePage } from '@inertiajs/react';
import { ChevronDown, HelpCircle, Info } from 'lucide-react';
import { useState } from 'react';
import { formatNumber } from '@/lib/format';
import { buildPublicExecutiveProjection } from '@/lib/executiveSpecs';
import {
    DOCUMENTED_FAQ_ITEMS,
    MAIN_COURSE_HREF,
} from '@/lib/mansionPhase2Content';
import type { PageProps } from '@/types';

interface MansionFaqSectionProps {
    id?: string;
    heading?: string;
    subtitle?: string;
    testId?: string;
}

export function MansionFaqSection({
    id = 'faq',
    heading = 'پرسش‌های پرتکرار و پاسخ‌های شفاف',
    subtitle = 'پاسخ‌های مستند دربارهٔ بازهٔ سنی، رویکرد استعدادسازی، مرز تعهدات و جایگاه خانواده در دورهٔ «طراحی آینده نوجوان».',
    testId = 'mansion-faq-section',
}: MansionFaqSectionProps) {
    const { public_executive_specs } = usePage<PageProps>().props;
    const projection = public_executive_specs || buildPublicExecutiveProjection(null);
    const [openId, setOpenId] = useState<string | null>(DOCUMENTED_FAQ_ITEMS[0]?.id ?? null);

    return (
        <section
            id={id}
            aria-label={heading}
            data-testid={testId}
            className="scroll-mt-28 rounded-3xl border p-6 md:p-8"
            style={{
                backgroundColor: '#FFFFFF',
                borderColor: 'rgba(11, 47, 34, 0.18)',
            }}
        >
            <div className="max-w-3xl space-y-2">
                <div className="flex items-center gap-2 text-xs font-black" style={{ color: '#C9652B' }}>
                    <HelpCircle className="size-4 shrink-0" aria-hidden />
                    <span>شفافیت پیش از تصمیم</span>
                </div>
                <h2 className="text-xl font-black leading-snug md:text-2xl" style={{ color: '#0B2F22' }}>
                    {heading}
                </h2>
                <p className="text-xs leading-7 sm:text-sm" style={{ color: '#2E4E40' }}>
                    {subtitle}
                </p>
            </div>

            <div className="mt-6 divide-y border-t border-b" style={{ borderColor: 'rgba(11, 47, 34, 0.14)' }}>
                {DOCUMENTED_FAQ_ITEMS.map((item, idx) => {
                    const isOpen = openId === item.id;
                    const panelId = `faq-panel-${item.id}`;
                    const btnId = `faq-btn-${item.id}`;
                    return (
                        <div key={item.id} className="py-1" data-testid={`faq-item-${item.id}`}>
                            <h3>
                                <button
                                    id={btnId}
                                    type="button"
                                    aria-expanded={isOpen}
                                    aria-controls={panelId}
                                    onClick={() => setOpenId(isOpen ? null : item.id)}
                                    className="flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-3 py-3 text-right transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9652B]"
                                >
                                    <span className="flex items-start gap-2.5 text-sm font-black leading-6 sm:text-base" style={{ color: '#0B2F22' }}>
                                        <span
                                            className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-lg text-xs font-black"
                                            style={{
                                                backgroundColor: isOpen ? '#0B2F22' : '#FAF8F2',
                                                color: isOpen ? '#FAF8F2' : '#C9652B',
                                                border: '1px solid rgba(11, 47, 34, 0.18)',
                                            }}
                                            aria-hidden
                                        >
                                            {formatNumber(idx + 1)}
                                        </span>
                                        <span>{item.question}</span>
                                    </span>
                                    <ChevronDown
                                        className={`size-5 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                                        style={{ color: '#C9652B' }}
                                        aria-hidden
                                    />
                                </button>
                            </h3>
                            {isOpen && (
                                <div
                                    id={panelId}
                                    role="region"
                                    aria-labelledby={btnId}
                                    className="pb-4 pr-8.5 pl-2 text-xs leading-7 sm:text-sm sm:leading-8"
                                    style={{ color: '#274639' }}
                                >
                                    {item.answer}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <div
                className="mt-5 flex items-start gap-2.5 rounded-2xl border p-4 text-xs leading-6"
                style={{
                    backgroundColor: '#FAF8F2',
                    borderColor: 'rgba(11, 47, 34, 0.16)',
                    color: '#274639',
                }}
            >
                <Info className="mt-0.5 size-4 shrink-0 text-[#C9652B]" aria-hidden />
                <p data-testid="faq-execution-notice">
                    {projection.faqNoticeText}{' '}
                    <Link
                        href={`${MAIN_COURSE_HREF}#execution-status`}
                        className="font-black underline"
                        style={{ color: '#0B2F22' }}
                    >
                        مشاهده بخش وضعیت اجرایی صفحهٔ دوره
                    </Link>
                    .
                </p>
            </div>
        </section>
    );
}

export default MansionFaqSection;
