import { CheckCircle2, Download, Share, Smartphone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import '../../css/pwa-install.css';

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const DISMISS_KEY = 'markaz-native-download-dismissed-until';

export function usePwaInstall() {
    const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
    const [isInstalled, setIsInstalled] = useState(false);
    const [isIos, setIsIos] = useState(false);
    const [installing, setInstalling] = useState(false);
    const [installFeedback, setInstallFeedback] = useState<string | null>(null);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        const standalone =
            window.matchMedia?.('(display-mode: standalone)')?.matches ||
            Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
        setIsInstalled(standalone);

        const ua = window.navigator.userAgent || '';
        setIsIos(/iPad|iPhone|iPod/.test(ua) && !('MSStream' in window));

        const handleBeforeInstallPrompt = (event: Event) => {
            event.preventDefault();
            setDeferredPrompt(event as BeforeInstallPromptEvent);
        };

        const handleAppInstalled = () => {
            setIsInstalled(true);
            setDeferredPrompt(null);
            setInstallFeedback('وب‌اپلیکیشن با موفقیت نصب شد.');
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        window.addEventListener('appinstalled', handleAppInstalled);
        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
            window.removeEventListener('appinstalled', handleAppInstalled);
        };
    }, []);

    const triggerInstall = async () => {
        if (!deferredPrompt) {
            if (isIos) {
                setInstallFeedback('در سافاری روی دکمه Share بزنید و گزینه «Add to Home Screen» را انتخاب کنید.');
            } else {
                setInstallFeedback('از منوی مرورگر گزینه «Install App» یا «افزودن به صفحه اصلی» را انتخاب کنید.');
            }
            return;
        }

        setInstalling(true);
        try {
            await deferredPrompt.prompt();
            const choice = await deferredPrompt.userChoice;
            if (choice.outcome === 'accepted') {
                setIsInstalled(true);
                setInstallFeedback('وب‌اپلیکیشن با موفقیت روی دستگاه شما نصب شد.');
            } else {
                setInstallFeedback('نصب لغو شد؛ هر زمان بخواهید می‌توانید دوباره نصب کنید.');
            }
            setDeferredPrompt(null);
        } catch {
            setInstallFeedback('برای نصب از منوی مرورگر گزینه «افزودن به صفحه اصلی» را انتخاب کنید.');
        } finally {
            setInstalling(false);
        }
    };

    return {
        canNativePrompt: Boolean(deferredPrompt),
        isInstalled,
        isIos,
        installing,
        installFeedback,
        triggerInstall,
    };
}

export function PwaInstallCard() {
    const { canNativePrompt, isInstalled, isIos, installing, installFeedback, triggerInstall } =
        usePwaInstall();

    return (
        <section
            data-testid="pwa-install-card"
            aria-label="نصب نسخه وب‌اپلیکیشن (PWA)"
            className="rounded-3xl border p-4 sm:p-5"
            style={{
                backgroundColor: '#0B2F22',
                borderColor: '#C89A54',
                color: '#FAF8F2',
            }}
        >
            <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3 min-w-0">
                    <span
                        className="flex size-11 shrink-0 items-center justify-center rounded-2xl border"
                        style={{
                            backgroundColor: 'rgba(201, 101, 43, 0.2)',
                            borderColor: '#C9652B',
                            color: '#FAF8F2',
                        }}
                        aria-hidden
                    >
                        {isInstalled ? (
                            <CheckCircle2 className="size-5 text-[#F5CE85]" />
                        ) : (
                            <Smartphone className="size-5 text-[#F5CE85]" />
                        )}
                    </span>
                    <div className="min-w-0">
                        <h3 className="text-sm font-black" style={{ color: '#FAF8F2' }}>
                            {isInstalled
                                ? 'اپلیکیشن رشد روی دستگاه شما نصب است'
                                : 'نصب وب‌اپلیکیشن مرکز رشد (PWA)'}
                        </h3>
                        <p className="mt-1 text-xs leading-6" style={{ color: '#DCE6DF' }}>
                            {isInstalled
                                ? 'می‌توانید مستقیم از صفحه اصلی گوشی و بدون مرورگر وارد کارگاه و کتابخانه شوید.'
                                : isIos
                                  ? 'در سافاری روی دکمه اشتراک‌گذاری (Share) بزنید و «Add to Home Screen» را انتخاب کنید.'
                                  : 'با نصب نسخه وب‌اپلیکیشن، دسترسی سریع و تمام‌صفحه به دوره‌ها، تالار نقشه و کتابخانه خواهید داشت.'}
                        </p>
                    </div>
                </div>

                {!isInstalled && (
                    <button
                        type="button"
                        data-testid="pwa-install-trigger-btn"
                        disabled={installing}
                        onClick={() => void triggerInstall()}
                        className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-black transition hover:opacity-92 disabled:opacity-60"
                        style={{
                            backgroundColor: '#C9652B',
                            color: '#FAF8F2',
                        }}
                    >
                        {isIos && !canNativePrompt ? (
                            <Share className="size-4" aria-hidden />
                        ) : (
                            <Download className="size-4" aria-hidden />
                        )}
                        <span>
                            {installing
                                ? 'در حال آماده‌سازی...'
                                : canNativePrompt
                                  ? 'نصب روی گوشی'
                                  : 'راهنمای نصب PWA'}
                        </span>
                    </button>
                )}
            </div>

            {installFeedback && (
                <p
                    role="status"
                    data-testid="pwa-install-feedback"
                    className="mt-3 rounded-xl border px-3 py-2 text-[11px] font-bold"
                    style={{
                        backgroundColor: 'rgba(250, 248, 242, 0.08)',
                        borderColor: 'rgba(200, 154, 84, 0.45)',
                        color: '#F5CE85',
                    }}
                >
                    {installFeedback}
                </p>
            )}
        </section>
    );
}

export default function PwaInstallPrompt() {
    const { canNativePrompt, isInstalled, triggerInstall } = usePwaInstall();
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (isInstalled) {
            setVisible(false);
            return;
        }
        let until = 0;
        try {
            until = Number(localStorage.getItem(DISMISS_KEY) || 0);
        } catch {}
        const timer = setTimeout(
            () => setVisible(until < Date.now() && !location.pathname.startsWith('/download-app')),
            2500
        );
        return () => clearTimeout(timer);
    }, [isInstalled]);

    const dismiss = () => {
        try {
            localStorage.setItem(DISMISS_KEY, String(Date.now() + 7 * 86400000));
        } catch {}
        setVisible(false);
    };

    if (!visible || isInstalled) return null;

    return (
        <aside className="pwa-prompt" dir="rtl" aria-label="نصب اپلیکیشن مرکز رشد">
            <div className="pwa-prompt-icon">
                <img
                    src="/pwa-192x192.png"
                    alt="لوگوی اپلیکیشن رشد"
                    className="size-full rounded-[0.8rem] object-cover"
                />
            </div>
            <div className="min-w-0 flex-1">
                <strong className="block text-sm font-black text-navy">
                    نصب وب‌اپلیکیشن مرکز رشد
                </strong>
                <p className="mt-1 text-xs leading-5 text-navy/60">
                    اپلیکیشن رشد را روی گوشی نصب کنید و به دوره‌ها و پنل خود دسترسی مستقیم داشته باشید.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                    {canNativePrompt ? (
                        <button
                            type="button"
                            onClick={() => void triggerInstall()}
                            className="pwa-prompt-primary cursor-pointer"
                        >
                            <Download className="size-4" /> نصب مستقیم
                        </button>
                    ) : (
                        <a href="/mobile-app" className="pwa-prompt-primary">
                            <Download className="size-4" /> باز کردن اپلیکیشن
                        </a>
                    )}
                    <button type="button" onClick={dismiss} className="pwa-prompt-dismiss">
                        بعداً
                    </button>
                </div>
            </div>
            <button
                type="button"
                onClick={dismiss}
                className="pwa-prompt-close"
                aria-label="بستن پیام نصب"
            >
                <X className="size-4" />
            </button>
        </aside>
    );
}
