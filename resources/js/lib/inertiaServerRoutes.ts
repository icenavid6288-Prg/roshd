import { getMockPageData } from './mockData.js';

export function resolveInertiaRoute(cleanPath: string): { component: string; props: Record<string, any> } {
    let component = 'NotFound';

    if (cleanPath === '/' || cleanPath === '' || cleanPath === '/web' || cleanPath === '/home') {
        component = 'Home';
    } else if (cleanPath === '/discover') {
        component = 'Discover/Index';
    } else if (cleanPath === '/about') {
        component = 'About/Index';
    } else if (cleanPath === '/contact') {
        component = 'Contact/Index';
    } else if (cleanPath === '/curriculum-roadmap') {
        component = 'Curriculum/Roadmap';
    } else if (cleanPath === '/courses') {
        component = 'Courses/Index';
    } else if (cleanPath.startsWith('/courses/')) {
        component = 'Courses/Show';
    } else if (cleanPath === '/services') {
        component = 'Services/Index';
    } else if (cleanPath.startsWith('/services/')) {
        component = 'Services/Show';
    } else if (
        cleanPath === '/shop' ||
        cleanPath.startsWith('/shop/') ||
        cleanPath === '/cart' ||
        cleanPath.startsWith('/cart/') ||
        cleanPath === '/checkout' ||
        cleanPath.startsWith('/checkout/') ||
        cleanPath === '/blog' ||
        cleanPath.startsWith('/blog/') ||
        cleanPath === '/events' ||
        cleanPath.startsWith('/events/')
    ) {
        component = 'Home';
    } else if (cleanPath === '/team') {
        component = 'Team/Index';
    } else if (cleanPath === '/coaching') {
        component = 'Coaching/Index';
    } else if (/^\/coaches\/[^/]+$/.test(cleanPath)) {
        component = 'Coaches/Show';
    } else if (/^\/instructors\/[^/]+$/.test(cleanPath)) {
        component = 'Instructors/Show';
    } else if (cleanPath === '/login' || cleanPath === '/register') {
        component = 'Auth/Login';
    } else if (cleanPath === '/forgot-password') {
        component = 'Auth/ForgotPassword';
    } else if (cleanPath === '/reset-password') {
        component = 'Auth/ResetPassword';
    } else if (cleanPath === '/dashboard' || cleanPath === '/dashboard/today') {
        component = 'Dashboard';
    } else if (cleanPath === '/dashboard/onboarding' || cleanPath === '/onboarding') {
        component = 'Onboarding/Index';
    } else if (/^\/dashboard\/courses\/[^/]+\/learn(\/[^/]+)?$/.test(cleanPath)) {
        component = 'Learning/Player';
    } else if (cleanPath === '/dashboard/courses') {
        component = 'Dashboard/Courses';
    } else if (cleanPath === '/dashboard/discover-courses') {
        component = 'Dashboard/DiscoverCourses';
    } else if (cleanPath === '/dashboard/orders') {
        component = 'Dashboard/Orders';
    } else if (cleanPath === '/dashboard/certificates') {
        component = 'Dashboard/Certificates';
    } else if (cleanPath === '/dashboard/goals') {
        component = 'Dashboard/Goals';
    } else if (cleanPath === '/dashboard/sessions') {
        component = 'Dashboard/Sessions';
    } else if (cleanPath === '/dashboard/calendar') {
        component = 'Dashboard/Calendar';
    } else if (cleanPath === '/dashboard/assignments') {
        component = 'Dashboard/Assignments';
    } else if (cleanPath === '/dashboard/library') {
        component = 'Dashboard/Library';
    } else if (cleanPath === '/dashboard/notifications') {
        component = 'Dashboard/Notifications';
    } else if (cleanPath === '/dashboard/wishlist') {
        component = 'Dashboard/Wishlist';
    } else if (cleanPath === '/dashboard/referrals') {
        component = 'Dashboard/Referrals';
    } else if (cleanPath === '/dashboard/reminders') {
        component = 'Dashboard/Reminders';
    } else if (cleanPath === '/privacy' || cleanPath === '/terms') {
        component = 'Legal/PrivacyConsent';
    } else if (cleanPath === '/mobile-app' || cleanPath === '/mobile-app-preview' || cleanPath === '/dashboard/mobile-app' || cleanPath === '/download-app') {
        component = 'MobileApp/Preview';
    } else if (cleanPath === '/support' || cleanPath === '/dashboard/support') {
        component = 'Support/Index';
    } else if (cleanPath.startsWith('/support/')) {
        component = 'Support/Show';
    } else if (cleanPath === '/panel/coach') {
        component = 'Coach/Dashboard';
    } else if (cleanPath === '/panel/instructor') {
        component = 'Instructor/Dashboard';
    } else if (cleanPath === '/panel/parent') {
        component = 'Parent/Dashboard';
    } else if (/^\/panel\/parent\/children\/[^/]+$/.test(cleanPath)) {
        component = 'Parent/ChildReport';
    } else if (cleanPath === '/profile') {
        component = 'Profile/Edit';
    } else if (cleanPath === '/admin' || cleanPath === '/admin/dashboard') {
        component = 'Admin/Dashboard';
    } else if (cleanPath === '/admin/login') {
        component = 'Auth/AdminLogin';
    } else if (cleanPath === '/admin/coaching' || cleanPath === '/admin/content/coaching') {
        component = 'Admin/Coaching/Index';
    } else if (cleanPath === '/admin/talents' || cleanPath === '/admin/talent-discovery') {
        component = 'Admin/Talents/Index';
    } else if (cleanPath === '/crm') {
        component = 'Crm/Index';
    } else if (cleanPath === '/admin/crm') {
        component = 'Admin/Crm/Dashboard';
    } else if (cleanPath === '/admin/courses/create' || /^\/admin\/courses\/[^/]+\/edit$/.test(cleanPath)) {
        component = 'Admin/Courses/Form';
    } else if (cleanPath === '/admin/courses') {
        component = 'Admin/Courses/Index';
    } else if (cleanPath === '/admin/executive-specs') {
        component = 'Admin/ExecutiveSpecs/Index';
    } else if (cleanPath === '/admin/reports/print') {
        component = 'Admin/Reports/Print';
    } else if (cleanPath === '/admin/reports') {
        component = 'Admin/Reports/Index';
    } else if (cleanPath === '/admin/audit-logs') {
        component = 'Admin/AuditLogs/Index';
    } else if (cleanPath === '/admin/quizzes/create' || /^\/admin\/quizzes\/[^/]+\/edit$/.test(cleanPath)) {
        component = 'Admin/Quizzes/Form';
    } else if (cleanPath === '/admin/quizzes') {
        component = 'Admin/Quizzes/Index';
    } else if (/^\/admin\/assignments\/[^/]+\/submissions$/.test(cleanPath)) {
        component = 'Admin/Assignments/Submissions';
    } else if (cleanPath === '/admin/assignments/create' || /^\/admin\/assignments\/[^/]+\/edit$/.test(cleanPath)) {
        component = 'Admin/Assignments/Form';
    } else if (cleanPath === '/admin/assignments') {
        component = 'Admin/Assignments/Index';
    } else if (cleanPath === '/admin/certificates') {
        component = 'Admin/Certificates/Index';
    } else if (cleanPath === '/admin/leads') {
        component = 'Admin/Leads/Index';
    } else if (cleanPath === '/admin/media') {
        component = 'Admin/Media/Index';
    } else if (cleanPath === '/admin/persline/create' || /^\/admin\/persline\/[^/]+\/edit$/.test(cleanPath)) {
        component = 'Admin/Persline/Form';
    } else if (/^\/admin\/persline\/[^/]+\/responses$/.test(cleanPath)) {
        component = 'Admin/Surveys/Responses';
    } else if (cleanPath === '/admin/persline') {
        component = 'Admin/Persline/Index';
    } else if (cleanPath === '/admin/surveys/create' || /^\/admin\/surveys\/[^/]+\/edit$/.test(cleanPath)) {
        component = 'Admin/Surveys/Form';
    } else if (/^\/admin\/surveys\/[^/]+\/responses$/.test(cleanPath)) {
        component = 'Admin/Surveys/Responses';
    } else if (cleanPath === '/admin/surveys') {
        component = 'Admin/Surveys/Index';
    } else if (cleanPath === '/admin/instagram/automations') {
        component = 'Admin/Instagram/Automations';
    } else if (cleanPath === '/admin/instagram/templates') {
        component = 'Admin/Instagram/Templates';
    } else if (cleanPath === '/admin/instagram/media') {
        component = 'Admin/Instagram/Media';
    } else if (cleanPath === '/admin/instagram/analytics') {
        component = 'Admin/Instagram/Analytics';
    } else if (cleanPath === '/admin/instagram/webhooks') {
        component = 'Admin/Instagram/Webhooks';
    } else if (/^\/admin\/instagram\/\d+$/.test(cleanPath)) {
        component = 'Admin/Instagram/Show';
    } else if (cleanPath.startsWith('/admin/instagram')) {
        component = 'Admin/Instagram/Index';
    } else if (cleanPath === '/admin/eitaa/bots') {
        component = 'Admin/Eitaa/Bots';
    } else if (cleanPath === '/admin/eitaa/targets') {
        component = 'Admin/Eitaa/Targets';
    } else if (cleanPath === '/admin/eitaa/campaigns') {
        component = 'Admin/Eitaa/Campaigns';
    } else if (/^\/admin\/eitaa\/campaigns\/\d+$/.test(cleanPath)) {
        component = 'Admin/Eitaa/CampaignShow';
    } else if (cleanPath === '/admin/eitaa/send') {
        component = 'Admin/Eitaa/Send';
    } else if (cleanPath === '/admin/eitaa/templates') {
        component = 'Admin/Eitaa/Templates';
    } else if (cleanPath === '/admin/eitaa/keywords') {
        component = 'Admin/Eitaa/Keywords';
    } else if (cleanPath === '/admin/eitaa/conversations') {
        component = 'Admin/Eitaa/Conversations';
    } else if (cleanPath === '/admin/eitaa/reports') {
        component = 'Admin/Eitaa/Reports';
    } else if (cleanPath === '/admin/eitaa/logs') {
        component = 'Admin/Eitaa/Logs';
    } else if (cleanPath === '/admin/eitaa/notifications') {
        component = 'Admin/Eitaa/Notifications';
    } else if (cleanPath === '/admin/eitaa/settings') {
        component = 'Admin/Eitaa/Settings';
    } else if (cleanPath === '/admin/eitaa/ai') {
        component = 'Admin/Eitaa/Ai';
    } else if (cleanPath.startsWith('/admin/eitaa')) {
        component = 'Admin/Eitaa/Dashboard';
    } else if (cleanPath === '/admin/marketing/bulk-sms/reports') {
        component = 'Admin/Marketing/BulkSmsReports';
    } else if (cleanPath === '/admin/marketing/bulk-sms') {
        component = 'Admin/Marketing/BulkSms';
    } else if (cleanPath === '/admin/marketing/create' || /^\/admin\/marketing\/[^/]+\/edit$/.test(cleanPath)) {
        component = 'Admin/Marketing/Form';
    } else if (cleanPath === '/admin/marketing') {
        component = 'Admin/Marketing/Index';
    } else if (/^\/admin\/site-pages\/[^/]+\/edit$/.test(cleanPath)) {
        component = 'Admin/SitePages/Edit';
    } else if (cleanPath === '/admin/site-pages') {
        component = 'Admin/SitePages/Index';
    } else if (cleanPath === '/admin/access') {
        component = 'Admin/Access/Index';
    } else if (cleanPath === '/admin/support-chat') {
        component = 'Admin/SupportChat';
    } else if (cleanPath.startsWith('/admin/users/') && !cleanPath.endsWith('/users')) {
        component = 'Admin/Users/Show';
    } else if (cleanPath === '/admin/users') {
        component = 'Admin/Users/Index';
    } else if (cleanPath === '/admin/settings/payments') {
        component = 'Admin/Settings/Payments';
    } else if (cleanPath === '/admin/settings/sms') {
        component = 'Admin/Settings/Sms';
    } else if (cleanPath === '/admin/settings/instagram') {
        component = 'Admin/Settings/Instagram';
    } else if (cleanPath === '/admin/settings/chat') {
        component = 'Admin/Settings/Chat';
    } else if (cleanPath === '/admin/settings/automations') {
        component = 'Admin/Settings/Automations';
    } else if (cleanPath.startsWith('/admin/settings')) {
        component = 'Admin/Settings/Index';
    } else if (cleanPath.startsWith('/admin/content/tickets/') && cleanPath !== '/admin/content/tickets') {
        component = 'Admin/TicketShow';
    } else if (/\/admin\/content\/[^/]+\/create$/.test(cleanPath) || /\/admin\/content\/[^/]+\/[^/]+\/edit$/.test(cleanPath)) {
        component = 'Admin/Content/Form';
    } else if (cleanPath.startsWith('/admin/content/')) {
        component = 'Admin/Content/Index';
    } else if (cleanPath.startsWith('/admin')) {
        component = 'Admin/Dashboard';
    }

    const props = getMockPageData(component, cleanPath);
    return { component, props };
}
