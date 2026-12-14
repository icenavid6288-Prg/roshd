import '../css/app.css';
import './lib/route';

import { createInertiaApp, router } from '@inertiajs/react';
import { createRoot, type Root } from 'react-dom/client';
import { vibrate } from '@/lib/haptics';
import { mockSite, mockMenus, mockStats } from './lib/siteShellDefaults';
import {
    isPublicCatalogPath,
    PUBLIC_CATALOG_POLARITY_KEY,
    resolvePublicCatalogPolarity,
} from './lib/siteThemeEngine';
import { readActiveDemoRole } from './lib/panelExperienceLogic';

// بازخورد لمسی خفیف روی دکمه‌ها/لینک‌ها برای دستگاه‌های لمسی (موبایل).
if (typeof window !== 'undefined' && 'ontouchstart' in window) {
    document.addEventListener(
        'touchstart',
        (event) => {
            const target = event.target as HTMLElement | null;
            if (target?.closest('button, a')) vibrate(8);
        },
        { passive: true },
    );
}

const rawViteAppName = import.meta.env.VITE_APP_NAME;
const appName =
    !rawViteAppName || String(rawViteAppName).includes('${')
        ? 'مرکز رشد و کارآفرینی دکتر بیدی'
        : String(rawViteAppName);

// Apply initial theme before Inertia mounts: panels and public catalog default to the
// Contemporary Iranian Mansion light ivory canvas unless public catalog polarity is explicitly dark.
if (typeof window !== 'undefined') {
    const isPublicRoute = isPublicCatalogPath(window.location.pathname);
    const shouldUseDark = isPublicRoute
        ? resolvePublicCatalogPolarity(window.localStorage.getItem(PUBLIC_CATALOG_POLARITY_KEY)) === 'dark'
        : false;
    document.documentElement.classList.toggle('dark', shouldUseDark);
    document.documentElement.style.colorScheme = shouldUseDark ? 'dark' : 'light';

    // Prevent @inertiajs/core XhrHttpClient from leaking unhandled HttpNetworkError rejections
    // on transient proxy/dev-server restarts, and attach X-Demo-Role header when available.
    router.on('before', (event) => {
        const activeRole = readActiveDemoRole();
        if (activeRole) {
            event.detail.visit.headers = {
                ...(event.detail.visit.headers || {}),
                'X-Demo-Role': activeRole,
            };
        }
    });

    document.addEventListener('inertia:before', (event: Event) => {
        const customEvent = event as CustomEvent<{ visit?: { headers?: Record<string, string> } }>;
        const visit = customEvent.detail?.visit;
        const activeRole = readActiveDemoRole();
        if (visit && activeRole) {
            visit.headers = {
                ...(visit.headers || {}),
                'X-Demo-Role': activeRole,
            };
        }
    });

    document.addEventListener('inertia:networkError', (event: Event) => {
        event.preventDefault();
    });

    if ('serviceWorker' in navigator && import.meta.env.PROD) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js')
                .then((registration) => registration.update())
                .catch(() => undefined);
        });
    }
}

// Fallback & resolution for Inertia initial page
async function getInitialPage() {
    let pageData: any = null;
    const path = typeof window !== 'undefined'
        ? (window.location.pathname.replace(/\/$/, '') || '/')
        : '/';

    if (typeof document !== 'undefined') {
        const appEl = document.getElementById('app');
        if (appEl && appEl.dataset.page) {
            try {
                pageData = JSON.parse(appEl.dataset.page);
            } catch {
                pageData = null;
            }
        }
    }

    let component = pageData?.component || 'NotFound';
    if (path === '/' || path === '' || path === '/web' || path === '/home') {
        component = 'Home';
    } else if (!pageData) {
        if (path === '/discover') component = 'Discover/Index';
        else if (path === '/curriculum-roadmap') component = 'Curriculum/Roadmap';
        else if (path === '/courses') component = 'Courses/Index';
        else if (path.startsWith('/courses/')) component = 'Courses/Show';
        else if (path === '/shop' || path.startsWith('/shop/')) component = 'Home';
        else if (path === '/events' || path.startsWith('/events/')) component = 'Home';
        else if (path === '/blog' || path.startsWith('/blog/')) component = 'Home';
        else if (path === '/coaching') component = 'Coaching/Index';
        else if (/^\/coaches\/[^/]+$/.test(path)) component = 'Coaches/Show';
        else if (/^\/instructors\/[^/]+$/.test(path)) component = 'Instructors/Show';
        else if (path === '/about') component = 'About/Index';
        else if (path === '/team') component = 'Team/Index';
        else if (path === '/contact') component = 'Contact/Index';
        else if (path === '/services') component = 'Services/Index';
        else if (path.startsWith('/services/')) component = 'Services/Show';
        else if (path === '/blog') component = 'Blog/Index';
        else if (path.startsWith('/blog/')) component = 'Blog/Show';
        else if (path === '/login') component = 'Auth/Login';
        else if (path === '/register') component = 'Auth/Register';
        else if (path === '/cart' || path.startsWith('/cart/products/')) component = 'Cart/Index';
        else if (path === '/cart/checkout' || path === '/checkout' || path.startsWith('/checkout/')) component = 'Checkout/Show';
        else if (path === '/mobile-app' || path === '/mobile-app-preview' || path === '/dashboard/mobile-app' || path === '/download-app') component = 'MobileApp/Preview';
        else if (path === '/dashboard/onboarding' || path === '/onboarding') component = 'Onboarding/Index';
        else if (/^\/dashboard\/courses\/[^/]+\/learn(\/[^/]+)?$/.test(path)) component = 'Learning/Player';
        else if (path === '/dashboard/reminders') component = 'Dashboard/Reminders';
        else if (path === '/dashboard/sessions') component = 'Dashboard/Sessions';
        else if (path === '/dashboard/certificates') component = 'Dashboard/Certificates';
        else if (path === '/dashboard/assignments') component = 'Dashboard/Assignments';
        else if (path === '/dashboard/goals') component = 'Dashboard/Goals';
        else if (path === '/dashboard/calendar') component = 'Dashboard/Calendar';
        else if (path === '/dashboard/courses') component = 'Dashboard/Courses';
        else if (path === '/dashboard/discover-courses') component = 'Dashboard/DiscoverCourses';
        else if (path.startsWith('/dashboard')) component = 'Dashboard';
        else if (path === '/privacy') component = 'Legal/Privacy';
        else if (path === '/terms') component = 'Legal/Terms';
        else if (path === '/panel/coach') component = 'Coach/Dashboard';
        else if (path === '/panel/instructor') component = 'Instructor/Dashboard';
        else if (path === '/panel/parent') component = 'Parent/Dashboard';
        else if (/^\/panel\/parent\/children\/[^/]+$/.test(path)) component = 'Parent/ChildReport';
        else if (path === '/profile') component = 'Profile/Edit';
        else if (path === '/admin' || path === '/admin/dashboard') component = 'Admin/Dashboard';
        else if (path === '/admin/login') component = 'Auth/AdminLogin';
        else if (path === '/admin/coaching' || path === '/admin/content/coaching') component = 'Admin/Coaching/Index';
        else if (path === '/admin/talents' || path === '/admin/talent-discovery') component = 'Admin/Talents/Index';
        else if (path === '/crm') component = 'Crm/Index';
        else if (path === '/admin/crm') component = 'Admin/Crm/Dashboard';
        else if (path === '/admin/courses/create' || /^\/admin\/courses\/[^/]+\/edit$/.test(path)) component = 'Admin/Courses/Form';
        else if (path === '/admin/courses') component = 'Admin/Courses/Index';
        else if (path === '/admin/executive-specs') component = 'Admin/ExecutiveSpecs/Index';
        else if (path === '/admin/reports/print') component = 'Admin/Reports/Print';
        else if (path === '/admin/reports') component = 'Admin/Reports/Index';
        else if (path === '/admin/audit-logs') component = 'Admin/AuditLogs/Index';
        else if (path === '/admin/quizzes/create' || /^\/admin\/quizzes\/[^/]+\/edit$/.test(path)) component = 'Admin/Quizzes/Form';
        else if (path === '/admin/quizzes') component = 'Admin/Quizzes/Index';
        else if (path === '/admin/assignments/create' || /^\/admin\/assignments\/[^/]+\/edit$/.test(path)) component = 'Admin/Assignments/Form';
        else if (path === '/admin/assignments') component = 'Admin/Assignments/Index';
        else if (path === '/admin/certificates') component = 'Admin/Certificates/Index';
        else if (path === '/admin/leads') component = 'Admin/Leads/Index';
        else if (path === '/admin/media') component = 'Admin/Media/Index';
        else if (path === '/admin/persline/create' || /^\/admin\/persline\/[^/]+\/edit$/.test(path)) component = 'Admin/Persline/Form';
        else if (path === '/admin/persline') component = 'Admin/Persline/Index';
        else if (path === '/admin/surveys/create' || /^\/admin\/surveys\/[^/]+\/edit$/.test(path)) component = 'Admin/Surveys/Form';
        else if (path === '/admin/surveys') component = 'Admin/Surveys/Index';
        else if (path === '/admin/instagram/automations') component = 'Admin/Instagram/Automations';
        else if (path === '/admin/instagram/templates') component = 'Admin/Instagram/Templates';
        else if (path === '/admin/instagram/media') component = 'Admin/Instagram/Media';
        else if (path === '/admin/instagram/analytics') component = 'Admin/Instagram/Analytics';
        else if (path === '/admin/instagram/webhooks') component = 'Admin/Instagram/Webhooks';
        else if (path.startsWith('/admin/instagram')) component = 'Admin/Instagram/Index';
        else if (path === '/admin/eitaa/bots') component = 'Admin/Eitaa/Bots';
        else if (path === '/admin/eitaa/targets') component = 'Admin/Eitaa/Targets';
        else if (path === '/admin/eitaa/campaigns') component = 'Admin/Eitaa/Campaigns';
        else if (path === '/admin/eitaa/send') component = 'Admin/Eitaa/Send';
        else if (path === '/admin/eitaa/templates') component = 'Admin/Eitaa/Templates';
        else if (path === '/admin/eitaa/keywords') component = 'Admin/Eitaa/Keywords';
        else if (path === '/admin/eitaa/conversations') component = 'Admin/Eitaa/Conversations';
        else if (path === '/admin/eitaa/reports') component = 'Admin/Eitaa/Reports';
        else if (path === '/admin/eitaa/logs') component = 'Admin/Eitaa/Logs';
        else if (path === '/admin/eitaa/notifications') component = 'Admin/Eitaa/Notifications';
        else if (path === '/admin/eitaa/settings') component = 'Admin/Eitaa/Settings';
        else if (path === '/admin/eitaa/ai') component = 'Admin/Eitaa/Ai';
        else if (path.startsWith('/admin/eitaa')) component = 'Admin/Eitaa/Dashboard';
        else if (path === '/admin/marketing/bulk-sms/reports') component = 'Admin/Marketing/BulkSmsReports';
        else if (path === '/admin/marketing/bulk-sms') component = 'Admin/Marketing/BulkSms';
        else if (path === '/admin/marketing/create' || /^\/admin\/marketing\/[^/]+\/edit$/.test(path)) component = 'Admin/Marketing/Form';
        else if (path === '/admin/marketing') component = 'Admin/Marketing/Index';
        else if (path === '/admin/site-pages') component = 'Admin/SitePages/Index';
        else if (path === '/admin/access') component = 'Admin/Access/Index';
        else if (path === '/admin/support-chat') component = 'Admin/SupportChat';
        else if (path.startsWith('/admin/users/') && !path.endsWith('/users')) component = 'Admin/Users/Show';
        else if (path === '/admin/users') component = 'Admin/Users/Index';
        else if (path === '/admin/settings/payments') component = 'Admin/Settings/Payments';
        else if (path === '/admin/settings/sms') component = 'Admin/Settings/Sms';
        else if (path === '/admin/settings/instagram') component = 'Admin/Settings/Instagram';
        else if (path === '/admin/settings/chat') component = 'Admin/Settings/Chat';
        else if (path === '/admin/settings/automations') component = 'Admin/Settings/Automations';
        else if (path.startsWith('/admin/settings')) component = 'Admin/Settings/Index';
        else if (path.startsWith('/admin/content/tickets/') && path !== '/admin/content/tickets') component = 'Admin/TicketShow';
        else if (/\/admin\/content\/[^/]+\/create$/.test(path) || /\/admin\/content\/[^/]+\/[^/]+\/edit$/.test(path)) component = 'Admin/Content/Form';
        else if (path.startsWith('/admin/content/')) component = 'Admin/Content/Index';
        else if (path.startsWith('/admin')) component = 'Admin/Dashboard';
        else component = 'NotFound';
    }

    // Server routes inject complete #app[data-page]; only load 92KB mockData if running purely static without server payload.
    const needsFallbackProps = !pageData || !pageData.props || !pageData.props.site;
    const fallbackProps = needsFallbackProps
        ? (await import('./lib/mockData')).getMockPageData(component, path)
        : {};

    const pageStats = pageData?.props?.stats;
    const safeStats =
        pageStats && !Array.isArray(pageStats) && typeof pageStats === 'object'
            ? {
                  ...(Array.isArray(fallbackProps.stats) ? {} : fallbackProps.stats || {}),
                  ...pageStats,
              }
            : Array.isArray(pageStats) && pageStats.length > 0
              ? pageStats
              : (fallbackProps.stats ?? mockStats);

    const safeProps = {
        ...fallbackProps,
        ...(pageData?.props || {}),
        site: { ...mockSite, ...(pageData?.props?.site || {}) },
        menus: { ...mockMenus, ...(pageData?.props?.menus || {}) },
        stats: safeStats,
    };

    const result = {
        component,
        props: safeProps,
        url: typeof window !== 'undefined' ? `${window.location.pathname}${window.location.search}` : '/',
        version: '1.0',
    };

    if (typeof document !== 'undefined') {
        const appEl = document.getElementById('app');
        if (appEl) {
            appEl.dataset.page = JSON.stringify(result);
        }
    }

    return result;
}

declare global {
    interface Window {
        __ROSHD_APP_MOUNTED__?: boolean;
        __ROSHD_REACT_ROOTS__?: WeakMap<HTMLElement, Root>;
    }
}

function getOrCreateRoot(container: HTMLElement): Root {
    if (typeof window === 'undefined') {
        return createRoot(container);
    }
    if (!window.__ROSHD_REACT_ROOTS__) {
        window.__ROSHD_REACT_ROOTS__ = new WeakMap<HTMLElement, Root>();
    }
    const existing = window.__ROSHD_REACT_ROOTS__.get(container);
    if (existing) {
        return existing;
    }
    const root = createRoot(container);
    window.__ROSHD_REACT_ROOTS__.set(container, root);
    return root;
}

const CHUNK_LOAD_TIMEOUT_MS = 2800;
const BOOT_SPLASH_MAX_WAIT_MS = 3500;

function isBenignViteOrSocketRejection(reason: unknown): boolean {
    const msg =
        typeof reason === 'string'
            ? reason
            : reason && typeof reason === 'object' && 'message' in reason
              ? String((reason as { message?: unknown }).message ?? '')
              : String(reason ?? '');
    return /websocket\s+closed|vite|hmr|outdated\s+optimize\s+dep|network\s*error/i.test(msg);
}

if (typeof window !== 'undefined') {
    window.addEventListener('unhandledrejection', (event) => {
        if (isBenignViteOrSocketRejection(event.reason)) {
            event.preventDefault();
        }
    });
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
    let timerId: ReturnType<typeof setTimeout> | undefined;
    const timeoutPromise = new Promise<never>((_, reject) => {
        timerId = setTimeout(() => reject(new Error(`Timeout after ${ms}ms (${label})`)), ms);
    });
    return Promise.race([promise, timeoutPromise]).finally(() => {
        if (timerId !== undefined) clearTimeout(timerId);
    });
}

function safeSessionRemove(key: string): void {
    try {
        if (typeof window !== 'undefined') window.sessionStorage.removeItem(key);
    } catch {
        // Ignore restricted iframe storage errors
    }
}

// Route-level code splitting for ALL pages (including Home) so routes like /mobile-app-preview
// never fetch or parse Home/CinematicTeaser or unrelated admin/panel pages upfront.
const pages = import.meta.glob('./Pages/**/*.tsx');

async function loadPageWithRetry(loader: () => Promise<any>, name: string): Promise<any> {
    try {
        return await withTimeout(loader(), CHUNK_LOAD_TIMEOUT_MS, name);
    } catch {
        await new Promise((resolve) => setTimeout(resolve, 250));
        try {
            return await withTimeout(loader(), CHUNK_LOAD_TIMEOUT_MS, `${name}:retry`);
        } catch (retryErr) {
            console.warn(`Failed to load page chunk "${name}", falling back safely to Home`, retryErr);
            const fallbackHome = pages['./Pages/Home.tsx'];
            if (fallbackHome && name !== 'Home') {
                return await withTimeout(fallbackHome(), CHUNK_LOAD_TIMEOUT_MS, 'Home:fallback');
            }
            throw retryErr;
        }
    }
}

let isAppMounted = false;
let fallbackMountAttempted = false;

function markAppMounted(): void {
    isAppMounted = true;
    if (typeof window !== 'undefined') {
        window.__ROSHD_APP_MOUNTED__ = true;
    }
    safeSessionRemove('roshd-chunk-reload-attempted');
    safeSessionRemove('roshd-boot-auto-retry');
}

function renderEmergencyStaticExit(targetEl: HTMLElement): void {
    markAppMounted();
    targetEl.innerHTML = `
        <div dir="rtl" style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#072118;color:#FAF8F2;font-family:'Vazirmatn',system-ui,sans-serif;text-align:center;padding:24px;">
            <div style="max-width:420px;width:100%;border-radius:24px;border:1px solid rgba(200,154,84,0.38);background:#0B2F22;padding:28px 22px;">
                <div style="color:#C89A54;font-size:12px;font-weight:800;margin-bottom:8px;">عمارت رشد · طراحی آینده نوجوان</div>
                <h1 style="margin:0 0 10px;font-size:18px;font-weight:900;color:#FAF8F2;">استعداد یافتنی نیست؛ ساختنی است.</h1>
                <p style="margin:0 0 18px;font-size:13px;line-height:1.8;color:rgba(250,248,242,0.8);">بارگذاری اولیه با تأخیر موقت روبه‌رو شد. می‌توانید مستقیم وارد عمارت شوید یا صفحه را تازه کنید.</p>
                <div style="display:flex;flex-direction:column;gap:10px;">
                    <a href="/?view=lobby" style="display:block;padding:12px 16px;border-radius:14px;background:#C89A54;color:#072118;font-size:13px;font-weight:900;text-decoration:none;">ورود مستقیم به لابی عمارت</a>
                    <a href="/mobile-app-preview" style="display:block;padding:11px 16px;border-radius:14px;border:1px solid rgba(200,154,84,0.45);background:#072118;color:#FAF8F2;font-size:12px;font-weight:700;text-decoration:none;">پیش‌نمایش اپلیکیشن موبایل</a>
                    <button type="button" onclick="window.location.reload()" style="cursor:pointer;padding:10px 16px;border-radius:14px;border:1px solid rgba(250,248,242,0.2);background:transparent;color:#C89A54;font-size:12px;font-weight:700;font-family:inherit;">تلاش مجدد</button>
                </div>
            </div>
        </div>
    `;
}

async function mountFailSafeHome(reason: unknown): Promise<void> {
    if (isAppMounted || fallbackMountAttempted || typeof document === 'undefined') {
        return;
    }
    fallbackMountAttempted = true;
    console.warn('Splash boot watchdog/catch triggered — exiting splash into Home:', reason);

    const targetEl = document.getElementById('app');
    if (!targetEl) return;

    const homeLoader = pages['./Pages/Home.tsx'];
    if (!homeLoader) {
        renderEmergencyStaticExit(targetEl);
        return;
    }

    try {
        const [{ getMockPageData }, homeMod] = await Promise.all([
            import('./lib/mockData'),
            withTimeout(homeLoader(), CHUNK_LOAD_TIMEOUT_MS, 'Home:failsafe'),
        ]);
        if (isAppMounted || (typeof window !== 'undefined' && window.__ROSHD_APP_MOUNTED__)) {
            return;
        }
        const homeFallbackProps = getMockPageData('Home', '/');
        const safeHomePage = {
            component: 'Home',
            props: {
                ...homeFallbackProps,
                site: { ...mockSite },
                menus: { ...mockMenus },
                stats: homeFallbackProps.stats ?? mockStats,
            },
            url: typeof window !== 'undefined' ? `${window.location.pathname}${window.location.search}` : '/',
            version: '1.0',
        };
        targetEl.dataset.page = JSON.stringify(safeHomePage);

        await createInertiaApp({
            id: 'app',
            page: safeHomePage as any,
            resolve: () => homeMod as any,
            setup({ el, App, props }) {
                if (isAppMounted) return;
                const mountEl = el || targetEl;
                markAppMounted();
                const root = getOrCreateRoot(mountEl);
                root.render(<App {...props} />);
            },
        });
    } catch {
        if (!isAppMounted) {
            renderEmergencyStaticExit(targetEl);
        }
    }
}

const bootWatchdogId =
    typeof window !== 'undefined'
        ? window.setTimeout(() => {
              if (!isAppMounted) {
                  void mountFailSafeHome(new Error(`Boot exceeded ${BOOT_SPLASH_MAX_WAIT_MS}ms`));
              }
          }, BOOT_SPLASH_MAX_WAIT_MS)
        : undefined;

async function bootApp(): Promise<void> {
    const initialPage = import.meta.env.MODE === 'laravel' ? undefined : await getInitialPage();
    await createInertiaApp({
        id: 'app',
        page: initialPage as any,
        nonce: typeof document !== 'undefined'
            ? document.querySelector<HTMLMetaElement>('meta[name="csp-nonce"]')?.content
            : undefined,
        title: (title) => {
            const cleaned = String(title || '')
                .replace(/\s*—\s*\$\{APP_NAME\}/g, '')
                .replace(/\$\{APP_NAME\}/g, appName)
                .trim();
            return cleaned ? (cleaned.includes(appName) ? cleaned : `${cleaned} — ${appName}`) : appName;
        },
        resolve: async (name): Promise<any> => {
            const pageLoader = pages[`./Pages/${name}.tsx`];
            if (!pageLoader) {
                console.warn(`Page not found: ${name}, falling back to Home`);
                const fallback = pages['./Pages/Home.tsx'];
                return fallback ? await loadPageWithRetry(fallback, 'Home') : null;
            }
            return await loadPageWithRetry(pageLoader, name);
        },
        setup({ el, App, props }) {
            if (isAppMounted) return;
            const targetEl = el || document.getElementById('app');
            if (!targetEl) {
                console.error('Target element #app not found');
                return;
            }
            if (bootWatchdogId !== undefined) {
                window.clearTimeout(bootWatchdogId);
            }
            markAppMounted();
            const root = getOrCreateRoot(targetEl);
            root.render(<App {...props} />);
        },
    });
}

void bootApp()
    .catch((err) => {
        void mountFailSafeHome(err);
    })
    .finally(() => {
        if (isAppMounted && bootWatchdogId !== undefined) {
            window.clearTimeout(bootWatchdogId);
        }
    });


