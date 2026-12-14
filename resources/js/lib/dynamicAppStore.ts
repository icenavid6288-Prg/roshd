import { useEffect, useState, useCallback } from 'react';
import {
    CourseItemInstructor,
    ChatMessage,
    defaultCourseItemsWithInstructors,
    defaultGroupChatMessages,
    defaultCourseSupportMessages,
} from './mobileAppLogic';
import {
    UserProfileState as UserProfileData,
    WalletOrder as WalletOrderItem,
    TalentDimension,
    EarnedBadge,
    SmartNotificationSettings as NotificationSettings,
    defaultUserProfile,
    defaultWalletOrders,
    defaultTalentDimensions,
    defaultEarnedBadges,
    defaultNotificationSettings,
} from './profileLogic';
import {
    DEFAULT_DYNAMIC_SITE_BUILDER_CONFIG,
    type DynamicSiteBuilderConfig,
} from './dynamicSiteBuilder';
import {
    applySiteThemeToDocument,
    DEFAULT_SITE_THEME_CONFIG,
    sanitizeLegacyThemeConfig,
} from './siteThemeEngine';
import {
    DEFAULT_IN_APP_REMINDER_PREFERENCES,
    type InAppReminderPreferences,
} from './panelExperienceLogic';

export interface DynamicGoalItem {
    id: number;
    title: string;
    category: string;
    dueDate: string;
    totalTasks: number;
    completedTasks: number;
    status: 'in_progress' | 'completed';
}

export interface DynamicReminderItem {
    id: number;
    title: string;
    time: string;
    days: string;
    channel: 'sms' | 'eitaa' | 'in_app';
    enabled: boolean;
}

export interface DynamicReminderLog {
    id: number;
    title: string;
    recipient: string;
    sentAt: string;
    channel: 'sms' | 'eitaa' | 'in_app';
    status: 'delivered';
}

export interface DynamicSupportTicketMessage {
    id: string;
    sender: 'student' | 'support';
    senderName: string;
    text: string;
    time: string;
}

export interface DynamicSupportTicket {
    id: number;
    subject: string;
    department: string;
    priority: 'low' | 'medium' | 'high';
    status: 'open' | 'answered' | 'closed';
    createdAt: string;
    messages: DynamicSupportTicketMessage[];
}

export interface DynamicLessonItem {
    id: number;
    courseSlug: string;
    number: number;
    title: string;
    duration: string;
    videoSummary: string;
    completed: boolean;
    note: string;
    is_free?: boolean;
}

export interface DynamicCourseModuleLesson {
    id: number;
    title: string;
    duration: string;
    is_free: boolean;
}

export interface DynamicCourseModule {
    id: number;
    title: string;
    instructorName?: string;
    instructorRole?: string;
    lessons: DynamicCourseModuleLesson[];
}

export interface DynamicCourseItem {
    id: number;
    title: string;
    subtitle?: string;
    slug: string;
    summary: string;
    description: string;
    price: number;
    discount_price: number | null;
    is_free: boolean;
    is_vip: boolean;
    is_published: boolean;
    is_featured: boolean;
    is_in_person: boolean;
    certificate_enabled: boolean;
    delivery_mode: string;
    level: string;
    duration: string;
    duration_minutes: number;
    lessons_count: number;
    students_count: number;
    max_students?: number;
    rating: number;
    category: string;
    location?: string;
    in_person_description?: string;
    schedule_summary?: string;
    online_platform?: string;
    thumbnail: string;
    poster: string;
    posterTag: string;
    posterGradient: string;
    instructors_count: number;
    instructor: {
        id: number;
        name: string;
        title: string;
        avatar: string;
    };
    modules: DynamicCourseModule[];
}

export interface DynamicVipFeature {
    id: number;
    title: string;
    active: boolean;
}

export interface DynamicVipSession {
    id: number;
    number: number;
    title: string;
    mode: 'in_person' | 'online';
    date: string;
    time: string;
    locationOrLink: string;
    status: 'completed' | 'upcoming';
    reminderSent: boolean;
    isLocked?: boolean;
}

export interface DynamicFeatureToggles {
    isVipEnrolled: boolean;
    allowVipRegistration: boolean;
    groupChatEnabled: boolean;
    coachingBookingEnabled: boolean;
    talentAssessmentEnabled: boolean;
    podcastsEnabled: boolean;
    shopEnabled: boolean;
    supportTicketsEnabled: boolean;
    sessionsLockedForNonVip: boolean;
    certificateEnabled: boolean;
    walletEnabled: boolean;
    parentReportCardEnabled: boolean;
}

export interface DynamicVipStudent {
    id: number;
    name: string;
    grade: string;
    phone: string;
    vipCode: string;
    isVip: boolean;
    attendanceRate: number;
    status: 'present_in_person' | 'present_online' | 'late' | 'absent';
    checkInTime: string;
}

export interface DynamicVipConfig {
    title: string;
    subtitle: string;
    description: string;
    inPersonLocation: string;
    onlinePlatform: string;
    scheduleSummary: string;
    autoSmsReminder: boolean;
    reminderLeadMinutes: number;
    price: number;
    discountPrice: number;
    capacity: number;
    posterUrl: string;
    posterBadge: string;
}

export interface DynamicAppState {
    userProfile: UserProfileData;
    walletOrders: WalletOrderItem[];
    talentDimensions: TalentDimension[];
    earnedBadges: EarnedBadge[];
    notifSettings: NotificationSettings;
    courseItems: CourseItemInstructor[];
    groupChatEnabled: boolean;
    groupMessages: ChatMessage[];
    supportMessages: ChatMessage[];
    ownedProductSlugs: string[];
    enrolledCourseSlugs: string[];
    goals: DynamicGoalItem[];
    reminders: DynamicReminderItem[];
    reminderLogs: DynamicReminderLog[];
    supportTickets: DynamicSupportTicket[];
    lessons: DynamicLessonItem[];
    courses: DynamicCourseItem[];
    vipConfig: DynamicVipConfig;
    vipFeatures: DynamicVipFeature[];
    vipSessions: DynamicVipSession[];
    vipStudents: DynamicVipStudent[];
    featureToggles: DynamicFeatureToggles;
    themeColor?: string;
    siteBuilder: DynamicSiteBuilderConfig;
    completedReminderIds?: string[];
    inAppReminderPrefs?: InAppReminderPreferences;
}

export const defaultDynamicFeatureToggles: DynamicFeatureToggles = {
    isVipEnrolled: false,
    allowVipRegistration: true,
    groupChatEnabled: true,
    coachingBookingEnabled: true,
    talentAssessmentEnabled: true,
    podcastsEnabled: true,
    shopEnabled: true,
    supportTicketsEnabled: true,
    sessionsLockedForNonVip: true,
    certificateEnabled: false,
    walletEnabled: false,
    parentReportCardEnabled: false,
};

export const defaultDynamicVipConfig: DynamicVipConfig = {
    title: 'طراحی آینده نوجوان (دوره جامع پریمیوم VIP)',
    subtitle: 'استعدادیابی، ساخت هویت مستقل، مهارت‌های زندگی و ترسیم نقشه راه آینده (حضوری + مجازی)',
    description:
        'دوره پرچمدار و اختصاصی مرکز رشد ویژه نوجوانان ۱۳ تا ۲۰ سال. این دوره به صورت ترکیبی (کارگاه‌های عملی حضوری + جلسات پشتیبانی و آموزش آنلاین) برگزار می‌شود و هر دانش‌پذیر با مهر اختصاصی VIP تحت منتورینگ مستمر قرار می‌گیرد.',
    inPersonLocation: 'تهران، مرکز رشد دکتر بیدی — سالن کارگاه VIP طبقه ۲',
    onlinePlatform: 'اتاق اختصاصی آنلاین رشد ( اسکای‌روم / گوگل‌میت )',
    scheduleSummary: 'سه‌شنبه‌ها ساعت ۱۷:۰۰ (حضوری) و پنج‌شنبه‌ها ساعت ۱۸:۳۰ (مجازی)',
    autoSmsReminder: true,
    reminderLeadMinutes: 90,
    price: 0,
    discountPrice: 0,
    capacity: 0,
    posterUrl: '/images/vip-teen-future.svg',
    posterBadge: 'برنامه جامع ۱۲ مرحله‌ای VIP',
};

export const defaultDynamicVipFeatures: DynamicVipFeature[] = [
    { id: 1, title: 'کارگاه‌های حضوری پروژه‌محور مطابق ۱۲ مرحله رشد', active: true },
    { id: 2, title: 'کلاس‌ها و جلسات آنلاین تکمیلی و رفع اشکال', active: true },
    { id: 3, title: 'آزمون جامع استعدادیابی و پروفایل خودشناسی', active: true },
    { id: 4, title: 'جلسات کوچینگ و راهنمایی مسیر با دکتر بیدی', active: true },
    { id: 5, title: 'کارت عضویت VIP با اولویت رزرو و پشتیبانی', active: true },
    { id: 6, title: 'گزارش پیگیری حضور و پیشرفت ویژه خانواده‌ها', active: true },
];

export const defaultDynamicVipSessions: DynamicVipSession[] = [
    {
        id: 101,
        number: 1,
        title: 'فاز ۱ — مرحله ۱: من کی هستم؟ (پروفایل خودشناسی کامل)',
        mode: 'in_person',
        date: 'به‌زودی اعلام می‌شود',
        time: 'به‌زودی اعلام می‌شود',
        locationOrLink: 'مرکز رشد دکتر بیدی',
        status: 'upcoming',
        reminderSent: false,
    },
    {
        id: 102,
        number: 2,
        title: 'فاز ۲ — مرحله ۲: من می‌توانم (دفترچه شواهد موفقیت و ذهنیت رشد)',
        mode: 'online',
        date: 'به‌زودی اعلام می‌شود',
        time: 'به‌زودی اعلام می‌شود',
        locationOrLink: 'لینک کلاس آنلاین در پنل اعلام می‌شود',
        status: 'upcoming',
        reminderSent: false,
    },
    {
        id: 103,
        number: 3,
        title: 'فاز ۲ — مرحله ۳: من خودم را مدیریت می‌کنم (تقویم هفتگی و عادت ۲۱ روزه)',
        mode: 'in_person',
        date: 'به‌زودی اعلام می‌شود',
        time: 'به‌زودی اعلام می‌شود',
        locationOrLink: 'مرکز رشد دکتر بیدی',
        status: 'upcoming',
        reminderSent: false,
    },
    {
        id: 104,
        number: 4,
        title: 'فاز ۵ و ۶ — مرحله ۱۲: تجربه واقعی بازار و خلق ارزش',
        mode: 'online',
        date: 'به‌زودی اعلام می‌شود',
        time: 'به‌زودی اعلام می‌شود',
        locationOrLink: 'لینک کلاس آنلاین در پنل اعلام می‌شود',
        status: 'upcoming',
        reminderSent: false,
    },
];

export const defaultDynamicVipStudents: DynamicVipStudent[] = [];

export const defaultDynamicCourses: DynamicCourseItem[] = [
    {
        id: 100,
        title: 'طراحی آینده نوجوان (دوره جامع پریمیوم VIP)',
        subtitle: 'استعدادیابی، ساخت هویت مستقل، مهارت‌های زندگی و ترسیم نقشه راه آینده (حضوری + مجازی)',
        slug: 'designing-teen-future-vip',
        summary: 'دوره پرچمدار استعدادیابی، مهارت‌های زندگی و طراحی مسیر آینده نوجوانان (برگزاری ترکیبی حضوری و مجازی با مهر VIP).',
        description:
            'این دوره اصلی‌ترین برنامه تحولی مرکز رشد برای نوجوانان است که شامل سرفصل‌های تخصصی با اساتید مجرب، کارگاه‌های حضوری، کلاس‌های آنلاین، چت مستقیم با مدرس و گروه اختصاصی دوره می‌باشد.',
        price: 0,
        discount_price: null,
        is_free: false,
        is_vip: true,
        is_published: true,
        is_featured: true,
        is_in_person: true,
        certificate_enabled: true,
        delivery_mode: 'حضوری + مجازی (ترکیبی)',
        level: 'پریمیوم VIP',
        duration: 'برنامه ۱۲ مرحله‌ای',
        duration_minutes: 0,
        lessons_count: 12,
        students_count: 0,
        max_students: 0,
        rating: 0,
        category: 'نوجوانان و والدین',
        location: 'مرکز رشد و کارآفرینی دکتر بیدی',
        in_person_description: 'برگزاری کارگاه‌های حضوری و جلسات آنلاین مطابق برنامه ۱۲ مرحله‌ای در ۶ فاز با گزارش پیشرفت به والدین.',
        schedule_summary: 'به‌زودی اعلام می‌شود',
        online_platform: 'اتاق اختصاصی آنلاین رشد',
        thumbnail: '/images/vip-teen-future.svg',
        poster: '/images/vip-teen-future.svg',
        posterTag: 'برنامه جامع ۱۲ مرحله‌ای',
        posterGradient: 'linear-gradient(145deg, #10382B 0%, #1C5843 55%, #0D2A20 100%)',
        instructors_count: 1,
        instructor: {
            id: 1,
            name: 'دکتر علیرضا بیدی',
            title: 'بنیان‌گذار مرکز رشد و کارآفرینی',
            avatar: '/images/brand-logo.png',
        },
        modules: [
            {
                id: 1,
                title: 'فاز ۱ — مرحله ۱: من کی هستم؟ (خودشناسی و کشف استعداد)',
                instructorName: 'دکتر علیرضا بیدی',
                instructorRole: 'راهبر برنامه طراحی آینده نوجوان',
                lessons: [
                    { id: 101, title: 'تدوین پروفایل خودشناسی کامل', duration: '—', is_free: false },
                ],
            },
            {
                id: 2,
                title: 'فاز ۲ — مراحل ۲ و ۳: من می‌توانم و من خودم را مدیریت می‌کنم',
                instructorName: 'دکتر علیرضا بیدی',
                instructorRole: 'راهبر برنامه طراحی آینده نوجوان',
                lessons: [
                    { id: 103, title: 'دفترچه شواهد موفقیت و ذهنیت رشد', duration: '—', is_free: false },
                    { id: 104, title: 'تقویم هفتگی متعادل و برنامه عادت ۲۱ روزه', duration: '—', is_free: false },
                ],
            },
            {
                id: 3,
                title: 'فاز ۳ و ۴ — ارتباطات، تاب‌آوری، سواد دیجیتال و هوش مصنوعی',
                instructorName: 'دکتر علیرضا بیدی',
                instructorRole: 'راهبر برنامه طراحی آینده نوجوان',
                lessons: [
                    { id: 105, title: 'ساختار ارائه ۳ دقیقه‌ای، نقشه مسیر هیجانی و پرامپت‌نویسی هوشمند', duration: '—', is_free: false },
                ],
            },
            {
                id: 4,
                title: 'فاز ۵ و ۶ — کشف مسیر، نمونه‌کار و خلق ارزش واقعی',
                instructorName: 'دکتر علیرضا بیدی',
                instructorRole: 'راهبر برنامه طراحی آینده نوجوان',
                lessons: [
                    { id: 106, title: 'نمونه اولیه و اولین درآمد آزمایشی یا ارزش‌آفرینی واقعی', duration: '—', is_free: false },
                ],
            },
        ],
    },
    {
        id: 1,
        title: 'دوره جامع استعدادیابی و طراحی مسیر شغلی',
        subtitle: 'کشف استعدادهای ذاتی و تبدیل آن‌ها به مسیر رشد پایدار',
        slug: 'clifton-strengths-career-mastery',
        summary: 'کشف استعدادهای ذاتی و تبدیل آن‌ها به مسیر تحصیلی و مهارتی شفاف در کنار نوجوانان ۱۳ تا ۲۰ سال.',
        description: 'در این دوره، با تمرین‌های عملی خودشناسی، نقشه استعدادهای ذاتی ترسیم شده و مسیر یادگیری مرحله‌به‌مرحله طراحی می‌شود.',
        price: 0,
        discount_price: null,
        is_free: false,
        is_vip: false,
        is_published: true,
        is_featured: true,
        is_in_person: false,
        certificate_enabled: true,
        delivery_mode: 'آنلاین',
        level: 'مقدماتی تا پیشرفته',
        duration: 'به‌زودی اعلام می‌شود',
        duration_minutes: 0,
        lessons_count: 12,
        students_count: 0,
        rating: 0,
        category: 'استعدادیابی بزرگسالان',
        thumbnail: '/images/vip-teen-future.svg',
        poster: '/images/vip-teen-future.svg',
        posterTag: 'دوره استعدادیابی',
        posterGradient: 'linear-gradient(145deg, #134434 0%, #1F684F 60%, #0E3125 100%)',
        instructors_count: 1,
        instructor: {
            id: 1,
            name: 'دکتر علیرضا بیدی',
            title: 'بنیان‌گذار مرکز رشد و کارآفرینی',
            avatar: '/images/brand-logo.png',
        },
        modules: [],
    },
    {
        id: 2,
        title: 'مهارت‌های ارتباطی، فن بیان و ارائه نوجوان',
        subtitle: 'آموزش ارتباط مؤثر، ساختار ارائه ۳ دقیقه‌ای و اعتمادبه‌نفس',
        slug: 'professional-life-coaching-level-1',
        summary: 'آموزش مهارت‌های شنیدن فعال، فن بیان و ساختار ارائه ۳ دقیقه‌ای در کارگاه‌های تعاملی.',
        description: 'برنامه عملی برای تقویت مهارت‌های ارتباطی، سخنرانی و همکاری تیمی نوجوانان.',
        price: 0,
        discount_price: null,
        is_free: false,
        is_vip: false,
        is_published: true,
        is_featured: true,
        is_in_person: false,
        certificate_enabled: true,
        delivery_mode: 'آنلاین + کارگاه',
        level: 'متوسط',
        duration: 'به‌زودی اعلام می‌شود',
        duration_minutes: 0,
        lessons_count: 12,
        students_count: 0,
        rating: 0,
        category: 'مهارت‌های انسانی',
        thumbnail: '/images/roshd-logo.png',
        poster: '/images/roshd-logo.png',
        posterTag: 'دوره ارتباطات و ارائه',
        posterGradient: 'linear-gradient(145deg, #19382E 0%, #275A48 60%, #112820 100%)',
        instructors_count: 1,
        instructor: {
            id: 1,
            name: 'دکتر علیرضا بیدی',
            title: 'بنیان‌گذار مرکز رشد و کارآفرینی',
            avatar: '/images/brand-logo.png',
        },
        modules: [],
    },
    {
        id: 3,
        title: 'کارآفرینی نوجوان، سواد مالی و خلق ارزش واقعی',
        subtitle: 'تبدیل مهارت‌ها و استعدادهای فردی به محصول آزمایشی و پروژه واقعی',
        slug: 'financial-intelligence-and-entrepreneurship',
        summary: 'چگونه از مهارت‌ها و استعدادهای فردی خود پروژه واقعی و تجربه ارزش‌آفرینی بسازیم؟',
        description: 'آموزش گام‌به‌گام کشف مسئله واقعی، طراحی محصول آزمایشی (MVP) و مدیریت مالی شخصی.',
        price: 0,
        discount_price: null,
        is_free: false,
        is_vip: false,
        is_published: true,
        is_featured: false,
        is_in_person: false,
        certificate_enabled: true,
        delivery_mode: 'آنلاین',
        level: 'متوسط',
        duration: 'به‌زودی اعلام می‌شود',
        duration_minutes: 0,
        lessons_count: 12,
        students_count: 0,
        rating: 0,
        category: 'کارآفرینی',
        thumbnail: '/images/brand-logo.png',
        poster: '/images/brand-logo.png',
        posterTag: 'دوره کارآفرینی',
        posterGradient: 'linear-gradient(145deg, #1E3A2F 0%, #2B5444 60%, #13261F 100%)',
        instructors_count: 1,
        instructor: {
            id: 1,
            name: 'دکتر علیرضا بیدی',
            title: 'بنیان‌گذار مرکز رشد و کارآفرینی',
            avatar: '/images/brand-logo.png',
        },
        modules: [],
    },
];

export const defaultDynamicGoals: DynamicGoalItem[] = [
    {
        id: 1,
        title: 'تکمیل پروفایل خودشناسی کامل (فاز ۱ — مرحله ۱)',
        category: 'مسیر ۱۲ مرحله‌ای رشد',
        dueDate: 'بدون مهلت ثابت',
        totalTasks: 4,
        completedTasks: 2,
        status: 'in_progress',
    },
    {
        id: 2,
        title: 'ساخت دفترچه شواهد موفقیت و ذهنیت رشد (مرحله ۲)',
        category: 'فاز ۲: عزت‌نفس و نظم شخصی',
        dueDate: 'بدون مهلت ثابت',
        totalTasks: 4,
        completedTasks: 1,
        status: 'in_progress',
    },
    {
        id: 3,
        title: 'تنظیم تقویم هفتگی متعادل و برنامه عادت ۲۱ روزه (مرحله ۳)',
        category: 'فاز ۲: مدیریت شخصی',
        dueDate: 'بدون مهلت ثابت',
        totalTasks: 3,
        completedTasks: 0,
        status: 'in_progress',
    },
];

export const defaultDynamicReminders: DynamicReminderItem[] = [
    {
        id: 1,
        title: 'برنامه زمان‌بندی کلاس‌های حضوری (به‌زودی اعلام می‌شود)',
        time: '—',
        days: 'زمان‌بندی دوره پس از اطلاع‌رسانی فعال می‌شود',
        channel: 'in_app',
        enabled: true,
    },
    {
        id: 2,
        title: 'مرور برنامه عادت ۲۱ روزه و ژورنال رشد',
        time: '۲۱:۰۰',
        days: 'هر شب',
        channel: 'in_app',
        enabled: true,
    },
];

export const defaultDynamicReminderLogs: DynamicReminderLog[] = [];

export const defaultDynamicSupportTickets: DynamicSupportTicket[] = [
    {
        id: 201,
        subject: 'راهنمای استفاده از کتاب‌خوان و پلیر صوتی درون‌برنامه‌ای',
        department: 'پشتیبانی فنی اپلیکیشن',
        priority: 'low',
        status: 'answered',
        createdAt: 'ثبت‌شده در سیستم',
        messages: [
            {
                id: 'tk-m3',
                sender: 'student',
                senderName: 'دانش‌پذیر',
                text: 'چطور می‌تونم فونت کتاب قطب‌نمای استعداد رو توی اپلیکیشن بزرگ‌تر کنم؟',
                time: 'پاسخ‌داده‌شده',
            },
            {
                id: 'tk-m4',
                sender: 'support',
                senderName: 'پشتیبانی فنی رشد',
                text: 'در بالای صفحه کتاب‌خوان دکمه‌های A- و A+ و همچنین تغییر تم (روشن، کاغذی، شب) قرار دارد که تنظیمات شما را ذخیره می‌کند.',
                time: 'پاسخ‌داده‌شده',
            },
        ],
    },
];

export const defaultDynamicLessons: DynamicLessonItem[] = [
    {
        id: 1,
        courseSlug: 'designing-teen-future-vip',
        number: 1,
        title: 'مرحله ۱: من کی هستم؟ (پروفایل خودشناسی کامل)',
        duration: '—',
        videoSummary: 'شناخت علایق ذاتی، ارزش‌ها و نقاط قوت برای ساخت پروفایل خودشناسی کامل.',
        completed: true,
        note: '',
    },
    {
        id: 2,
        courseSlug: 'designing-teen-future-vip',
        number: 2,
        title: 'مرحله ۲: من می‌توانم (دفترچه شواهد موفقیت و ذهنیت رشد)',
        duration: '—',
        videoSummary: 'تقویت عزت‌نفس، ثبت شواهد موفقیت روزانه و ساخت ذهنیت رشد.',
        completed: false,
        note: '',
    },
    {
        id: 3,
        courseSlug: 'designing-teen-future-vip',
        number: 3,
        title: 'مرحله ۳: من خودم را مدیریت می‌کنم (تقویم هفتگی و عادت ۲۱ روزه)',
        duration: '—',
        videoSummary: 'طراحی تقویم هفتگی متعادل و برنامه عادت ۲۱ روزه متناسب با هدف‌های نوجوان.',
        completed: false,
        note: '',
    },
    {
        id: 4,
        courseSlug: 'designing-teen-future-vip',
        number: 4,
        title: 'مرحله ۴: ارتباط با دیگران (ساختار ارائه ۳ دقیقه‌ای و فن بیان)',
        duration: '—',
        videoSummary: 'یادگیری ساختار ارائه ۳ دقیقه‌ای، گوش دادن فعال و ارتباط مؤثر با همسالان و خانواده.',
        completed: false,
        note: '',
    },
];

export function createInitialDynamicAppState(): DynamicAppState {
    return {
        userProfile: defaultUserProfile,
        walletOrders: defaultWalletOrders,
        talentDimensions: defaultTalentDimensions,
        earnedBadges: defaultEarnedBadges,
        notifSettings: defaultNotificationSettings,
        courseItems: defaultCourseItemsWithInstructors,
        groupChatEnabled: true,
        groupMessages: defaultGroupChatMessages,
        supportMessages: defaultCourseSupportMessages,
        ownedProductSlugs: [
            'talent-compass-book',
            'roshd-future-mindset-podcast',
            '90-day-growth-planner',
            'roshd-90-day-planner',
            'comprehensive-talent-package',
        ],
        enrolledCourseSlugs: ['designing-teen-future-vip', 'clifton-strengths-career-mastery'],
        goals: defaultDynamicGoals,
        reminders: defaultDynamicReminders,
        reminderLogs: defaultDynamicReminderLogs,
        supportTickets: defaultDynamicSupportTickets,
        lessons: defaultDynamicLessons,
        courses: defaultDynamicCourses,
        vipConfig: defaultDynamicVipConfig,
        vipFeatures: defaultDynamicVipFeatures,
        vipSessions: defaultDynamicVipSessions,
        vipStudents: defaultDynamicVipStudents,
        featureToggles: defaultDynamicFeatureToggles,
        siteBuilder: DEFAULT_DYNAMIC_SITE_BUILDER_CONFIG,
        completedReminderIds: [],
        inAppReminderPrefs: { ...DEFAULT_IN_APP_REMINDER_PREFERENCES },
    };
}

// Pure State Mutators (Testable with node:test)
export function toggleFeatureInState(
    state: DynamicAppState,
    featureKey: keyof DynamicFeatureToggles,
    forcedValue?: boolean
): DynamicAppState {
    const nextVal =
        forcedValue !== undefined ? forcedValue : !state.featureToggles[featureKey];
    return {
        ...state,
        featureToggles: {
            ...state.featureToggles,
            [featureKey]: nextVal,
        },
        groupChatEnabled:
            featureKey === 'groupChatEnabled' ? nextVal : state.groupChatEnabled,
    };
}

export function toggleSessionLockInState(
    sessions: DynamicVipSession[],
    sessionId: number
): DynamicVipSession[] {
    return sessions.map((s) =>
        s.id === sessionId ? { ...s, isLocked: !s.isLocked } : s
    );
}

export function toggleVipActivationInState(state: DynamicAppState): DynamicAppState {
    const vipSlug = 'designing-teen-future-vip';
    const isEnrolled = state.enrolledCourseSlugs.includes(vipSlug);
    const nextEnrolledSlugs = isEnrolled
        ? state.enrolledCourseSlugs.filter((s) => s !== vipSlug)
        : [...state.enrolledCourseSlugs, vipSlug];
    const nextEnrolled = !isEnrolled;
    return {
        ...state,
        enrolledCourseSlugs: nextEnrolledSlugs,
        featureToggles: {
            ...state.featureToggles,
            isVipEnrolled: nextEnrolled,
        },
    };
}

export function updateVipConfigInState(
    state: DynamicAppState,
    partialConfig: Partial<DynamicVipConfig>
): DynamicAppState {
    const nextVipConfig: DynamicVipConfig = {
        ...state.vipConfig,
        ...partialConfig,
    };
    const nextCourses = state.courses.map((c) => {
        if (!c.is_vip && c.id !== 100 && c.slug !== 'designing-teen-future-vip') {
            return c;
        }
        return {
            ...c,
            title: nextVipConfig.title,
            subtitle: nextVipConfig.subtitle,
            summary: nextVipConfig.subtitle || c.summary,
            description: nextVipConfig.description,
            price: nextVipConfig.price,
            discount_price: nextVipConfig.discountPrice,
            max_students: nextVipConfig.capacity,
            location: nextVipConfig.inPersonLocation,
            online_platform: nextVipConfig.onlinePlatform,
            schedule_summary: nextVipConfig.scheduleSummary,
            thumbnail: nextVipConfig.posterUrl || c.thumbnail,
            poster: nextVipConfig.posterUrl || c.poster,
            posterTag: nextVipConfig.posterBadge || c.posterTag,
        };
    });
    return {
        ...state,
        vipConfig: nextVipConfig,
        courses: nextCourses,
    };
}

export function saveCourseInState(
    state: DynamicAppState,
    courseInput: Partial<DynamicCourseItem> & { title: string }
): DynamicAppState {
    const cleanTitle = courseInput.title.trim();
    if (!cleanTitle) return state;

    const existing = courseInput.id
        ? state.courses.find((c) => c.id === courseInput.id)
        : undefined;

    const slug =
        (courseInput.slug && courseInput.slug.trim()) ||
        existing?.slug ||
        `course-${Date.now()}`;

    const isVip =
        courseInput.is_vip !== undefined
            ? Boolean(courseInput.is_vip)
            : existing?.is_vip ?? false;

    const price = Number(courseInput.price ?? existing?.price ?? 0);
    const discountPrice =
        courseInput.discount_price === null || courseInput.discount_price === undefined
            ? existing?.discount_price ?? null
            : Number(courseInput.discount_price) || null;

    const durationMins = Number(
        courseInput.duration_minutes ?? existing?.duration_minutes ?? 600
    );
    const durationHours = Math.max(1, Math.round(durationMins / 60));

    const updatedCourse: DynamicCourseItem = {
        id: existing?.id ?? courseInput.id ?? Date.now(),
        title: cleanTitle,
        subtitle: courseInput.subtitle ?? existing?.subtitle ?? '',
        slug,
        summary:
            courseInput.summary ??
            courseInput.subtitle ??
            existing?.summary ??
            cleanTitle,
        description:
            courseInput.description ?? existing?.description ?? cleanTitle,
        price,
        discount_price: discountPrice,
        is_free: price <= 0,
        is_vip: isVip,
        is_published:
            courseInput.is_published !== undefined
                ? Boolean(courseInput.is_published)
                : existing?.is_published ?? true,
        is_featured:
            courseInput.is_featured !== undefined
                ? Boolean(courseInput.is_featured)
                : existing?.is_featured ?? false,
        is_in_person:
            courseInput.is_in_person !== undefined
                ? Boolean(courseInput.is_in_person)
                : existing?.is_in_person ?? isVip,
        certificate_enabled:
            courseInput.certificate_enabled !== undefined
                ? Boolean(courseInput.certificate_enabled)
                : existing?.certificate_enabled ?? true,
        delivery_mode:
            courseInput.delivery_mode ??
            existing?.delivery_mode ??
            (courseInput.is_in_person ? 'حضوری + مجازی (ترکیبی)' : 'آنلاین'),
        level: courseInput.level ?? existing?.level ?? (isVip ? 'پریمیوم VIP' : 'مقدماتی'),
        duration: courseInput.duration ?? existing?.duration ?? `${durationHours} ساعت`,
        duration_minutes: durationMins,
        lessons_count: courseInput.lessons_count ?? existing?.lessons_count ?? 12,
        students_count: courseInput.students_count ?? existing?.students_count ?? 0,
        max_students:
            courseInput.max_students ?? existing?.max_students ?? (isVip ? 30 : 100),
        rating: courseInput.rating ?? existing?.rating ?? 0,
        category: courseInput.category ?? existing?.category ?? 'نوجوانان و والدین',
        location:
            courseInput.location ??
            existing?.location ??
            state.vipConfig.inPersonLocation,
        in_person_description:
            courseInput.in_person_description ??
            existing?.in_person_description ??
            '',
        schedule_summary:
            courseInput.schedule_summary ??
            existing?.schedule_summary ??
            state.vipConfig.scheduleSummary,
        online_platform:
            courseInput.online_platform ??
            existing?.online_platform ??
            state.vipConfig.onlinePlatform,
        thumbnail:
            courseInput.thumbnail ||
            existing?.thumbnail ||
            '/images/vip-teen-future.svg',
        poster:
            courseInput.poster ||
            courseInput.thumbnail ||
            existing?.poster ||
            '/images/vip-teen-future.svg',
        posterTag:
            courseInput.posterTag ||
            existing?.posterTag ||
            (isVip ? 'پوستر رسمی دوره VIP' : 'پوستر دوره آموزشی'),
        posterGradient:
            courseInput.posterGradient ||
            existing?.posterGradient ||
            'linear-gradient(145deg, #10382B 0%, #1C5843 55%, #0D2A20 100%)',
        instructors_count:
            courseInput.instructors_count ?? existing?.instructors_count ?? 1,
        instructor: courseInput.instructor ??
            existing?.instructor ?? {
                id: 1,
                name: 'دکتر علیرضا بیدی',
                title: 'مدرس و راهبر مرکز رشد',
                avatar: '/images/brand-logo.png',
            },
        modules: courseInput.modules ?? existing?.modules ?? [],
    };

    const nextCourses = existing
        ? state.courses.map((c) => (c.id === existing.id ? updatedCourse : c))
        : [updatedCourse, ...state.courses];

    let nextVipConfig = state.vipConfig;
    if (
        updatedCourse.is_vip ||
        updatedCourse.id === 100 ||
        updatedCourse.slug === 'designing-teen-future-vip'
    ) {
        nextVipConfig = {
            ...state.vipConfig,
            title: updatedCourse.title,
            subtitle: updatedCourse.subtitle || state.vipConfig.subtitle,
            description: updatedCourse.description || state.vipConfig.description,
            price: updatedCourse.price,
            discountPrice:
                updatedCourse.discount_price ?? updatedCourse.price,
            capacity: updatedCourse.max_students ?? state.vipConfig.capacity,
            inPersonLocation:
                updatedCourse.location || state.vipConfig.inPersonLocation,
            onlinePlatform:
                updatedCourse.online_platform || state.vipConfig.onlinePlatform,
            scheduleSummary:
                updatedCourse.schedule_summary || state.vipConfig.scheduleSummary,
            posterUrl: updatedCourse.thumbnail || state.vipConfig.posterUrl,
            posterBadge: updatedCourse.posterTag || state.vipConfig.posterBadge,
        };
    }

    return {
        ...state,
        courses: nextCourses,
        vipConfig: nextVipConfig,
    };
}

export function deleteCourseFromState(
    state: DynamicAppState,
    courseId: number
): DynamicAppState {
    return {
        ...state,
        courses: state.courses.filter((c) => c.id !== courseId),
    };
}

export function addGoalToState(
    goals: DynamicGoalItem[],
    title: string,
    category: string,
    dueDate: string,
    totalTasks = 5
): DynamicGoalItem[] {
    const cleanTitle = title.trim();
    if (!cleanTitle) return goals;
    const boundedTotal = Math.max(1, Number(totalTasks) || 5);
    const created: DynamicGoalItem = {
        id: Date.now(),
        title: cleanTitle,
        category: category.trim() || 'مسیر رشد شخصی',
        dueDate: dueDate.trim() || 'بدون مهلت ثابت',
        totalTasks: boundedTotal,
        completedTasks: 0,
        status: 'in_progress',
    };
    return [created, ...goals];
}

export function advanceGoalTaskInState(
    goals: DynamicGoalItem[],
    goalId: number,
    delta = 1
): DynamicGoalItem[] {
    return goals.map((g) => {
        if (g.id !== goalId) return g;
        const nextCompleted = Math.min(g.totalTasks, Math.max(0, g.completedTasks + delta));
        return {
            ...g,
            completedTasks: nextCompleted,
            status: nextCompleted >= g.totalTasks ? 'completed' : 'in_progress',
        };
    });
}

export function addReminderToState(
    reminders: DynamicReminderItem[],
    title: string,
    time: string,
    days: string,
    channel: 'sms' | 'eitaa' | 'in_app' = 'sms'
): DynamicReminderItem[] {
    const cleanTitle = title.trim();
    if (!cleanTitle) return reminders;
    const created: DynamicReminderItem = {
        id: Date.now(),
        title: cleanTitle,
        time: time.trim() || '۱۸:۰۰',
        days: days.trim() || 'هر روز',
        channel,
        enabled: true,
    };
    return [created, ...reminders];
}

export function createSupportTicketInState(
    tickets: DynamicSupportTicket[],
    subject: string,
    department: string,
    priority: 'low' | 'medium' | 'high',
    body: string,
    senderName: string
): DynamicSupportTicket[] {
    const cleanSubject = subject.trim();
    const cleanBody = body.trim();
    if (!cleanSubject || !cleanBody) return tickets;
    const created: DynamicSupportTicket = {
        id: Date.now(),
        subject: cleanSubject,
        department: department.trim() || 'پشتیبانی آموزش',
        priority,
        status: 'open',
        createdAt: 'هم‌اکنون',
        messages: [
            {
                id: `tk-${Date.now()}`,
                sender: 'student',
                senderName,
                text: cleanBody,
                time: 'هم‌اکنون',
            },
        ],
    };
    return [created, ...tickets];
}

export function replyToSupportTicketInState(
    tickets: DynamicSupportTicket[],
    ticketId: number,
    text: string,
    sender: 'student' | 'support',
    senderName: string
): DynamicSupportTicket[] {
    const cleanText = text.trim();
    if (!cleanText) return tickets;
    return tickets.map((tk) => {
        if (tk.id !== ticketId) return tk;
        return {
            ...tk,
            status: sender === 'support' ? 'answered' : 'open',
            messages: [
                ...tk.messages,
                {
                    id: `tk-msg-${Date.now()}`,
                    sender,
                    senderName,
                    text: cleanText,
                    time: 'هم‌اکنون',
                },
            ],
        };
    });
}

export function toggleLessonCompletionInState(
    lessons: DynamicLessonItem[],
    lessonId: number
): DynamicLessonItem[] {
    return lessons.map((ls) =>
        ls.id === lessonId ? { ...ls, completed: !ls.completed } : ls
    );
}

export function updateLessonNoteInState(
    lessons: DynamicLessonItem[],
    lessonId: number,
    note: string
): DynamicLessonItem[] {
    return lessons.map((ls) => (ls.id === lessonId ? { ...ls, note } : ls));
}

export function purchaseWithWalletInState(
    state: DynamicAppState,
    itemTitle: string,
    itemSlug: string,
    price: number,
    itemType: 'product' | 'course'
): {
    success: boolean;
    message: string;
    nextState: DynamicAppState;
} {
    if (itemType === 'product' && state.ownedProductSlugs.includes(itemSlug)) {
        return {
            success: true,
            message: 'این محصول قبلاً در کتابخانه شما فعال شده است.',
            nextState: state,
        };
    }
    if (itemType === 'course' && state.enrolledCourseSlugs.includes(itemSlug)) {
        return {
            success: true,
            message: 'شما قبلاً در این دوره ثبت‌نام کرده‌اید.',
            nextState: state,
        };
    }
    if (state.userProfile.walletBalance < price) {
        return {
            success: false,
            message: 'موجودی کیف پول کافی نیست؛ ابتدا کیف پول خود را شارژ کنید.',
            nextState: state,
        };
    }
    const invCode = `INV-404-${Math.floor(100 + Math.random() * 899)}`;
    const newOrder: WalletOrderItem = {
        id: invCode,
        title: itemTitle,
        category: itemType === 'course' ? 'دوره VIP' : 'فروشگاه',
        invoiceCode: invCode,
        date: 'هم‌اکنون · پرداخت از کیف پول رشد',
        amount: price,
        status: 'paid',
    };
    const nextState: DynamicAppState = {
        ...state,
        userProfile: {
            ...state.userProfile,
            walletBalance: state.userProfile.walletBalance - price,
            xp: state.userProfile.xp + 100,
        },
        walletOrders: [newOrder, ...state.walletOrders],
        ownedProductSlugs:
            itemType === 'product'
                ? [...state.ownedProductSlugs, itemSlug]
                : state.ownedProductSlugs,
        enrolledCourseSlugs:
            itemType === 'course'
                ? [...state.enrolledCourseSlugs, itemSlug]
                : state.enrolledCourseSlugs,
    };
    return {
        success: true,
        message: `«${itemTitle}» با موفقیت از کیف پول خریداری و فعال شد (+۱۰۰ امتیاز رشد).`,
        nextState,
    };
}

// Client + Server Sync Hook
const STORAGE_KEY = 'roshd_unified_app_state_v1';
const SYNC_EVENT = 'roshd-unified-state-sync';

export function loadDynamicAppState(): DynamicAppState {
    const fallback = createInitialDynamicAppState();
    if (typeof window === 'undefined') return fallback;
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        const cleanText = (val: unknown, replacement = 'برنامه ۱۲ مرحله‌ای') => {
            if (typeof val !== 'string') return '';
            return val
                .replace(/بوم هدف[‌\s]?گذاری ۹۰ روزه/g, 'برنامه ۱۲ مرحله‌ای رشد')
                .replace(/هدف[‌\s]?گذاری ۹۰ روزه/g, 'نظم و برنامه‌ریزی')
                .replace(/نقشه راه ۹۰ روزه/g, 'نقشه ۱۲ مرحله‌ای رشد')
                .replace(/قابل جایگزینی با نمونه دوره جدید/g, '')
                .replace(/۹۰ روزه/g, replacement);
        };
        const hasLegacyMonth = (val: unknown) =>
            typeof val === 'string' && /(اردیبهشت|۱۴۰۴|۱۴۰۵|1404|1405)/.test(val);

        const sanitizedGoals = Array.isArray(parsed.goals)
            ? parsed.goals.map((g: any) => ({
                  ...g,
                  title: cleanText(g?.title),
                  dueDate: hasLegacyMonth(g?.dueDate) ? 'بدون مهلت ثابت' : g?.dueDate || 'بدون مهلت ثابت',
              }))
            : fallback.goals;

        const sanitizedSessions =
            Array.isArray(parsed.vipSessions) && parsed.vipSessions.length > 0
                ? parsed.vipSessions.map((s: any) => ({
                      ...s,
                      title: cleanText(s?.title),
                      date: hasLegacyMonth(s?.date) ? 'به‌زودی اعلام می‌شود' : s?.date || 'به‌زودی اعلام می‌شود',
                  }))
                : fallback.vipSessions;

        const rawCourses =
            Array.isArray(parsed.courses) && parsed.courses.length > 0
                ? parsed.courses.map((c: any) => ({
                      ...c,
                      title: cleanText(c?.title),
                      subtitle: cleanText(c?.subtitle),
                      summary: cleanText(c?.summary),
                      price: 0,
                      discount_price: null,
                      students_count: 0,
                      rating: 0,
                  }))
                : fallback.courses;

        const seenCourseIds = new Set<number>();
        const sanitizedCourses = rawCourses.filter((c: any) => {
            const cid = Number(c?.id);
            if (!cid || seenCourseIds.has(cid)) return false;
            seenCourseIds.add(cid);
            return true;
        });

        return {
            ...fallback,
            ...parsed,
            userProfile: { ...fallback.userProfile, ...(parsed.userProfile || {}) },
            notifSettings: { ...fallback.notifSettings, ...(parsed.notifSettings || {}) },
            vipConfig: {
                ...fallback.vipConfig,
                ...(parsed.vipConfig || {}),
                price: 0,
                discountPrice: 0,
                scheduleSummary:
                    hasLegacyMonth(parsed.vipConfig?.scheduleSummary)
                        ? 'به‌زودی اعلام می‌شود'
                        : parsed.vipConfig?.scheduleSummary || fallback.vipConfig.scheduleSummary,
            },
            courses: sanitizedCourses,
            goals: sanitizedGoals,
            vipFeatures:
                Array.isArray(parsed.vipFeatures) && parsed.vipFeatures.length > 0
                    ? parsed.vipFeatures
                    : fallback.vipFeatures,
            vipSessions: sanitizedSessions,
            vipStudents: [],
            featureToggles: { ...fallback.featureToggles, ...(parsed.featureToggles || {}) },
            siteBuilder: parsed.siteBuilder
                ? {
                      ...fallback.siteBuilder,
                      ...parsed.siteBuilder,
                      theme: sanitizeLegacyThemeConfig(parsed.siteBuilder.theme),
                      heroBox: { ...fallback.siteBuilder.heroBox, ...(parsed.siteBuilder.heroBox || {}) },
                      roadmapBoxes: {
                          ...fallback.siteBuilder.roadmapBoxes,
                          ...(parsed.siteBuilder.roadmapBoxes || {}),
                          enabledStepTypes: {
                              ...fallback.siteBuilder.roadmapBoxes.enabledStepTypes,
                              ...(parsed.siteBuilder.roadmapBoxes?.enabledStepTypes || {}),
                          },
                      },
                  }
                : fallback.siteBuilder,
        };
    } catch {
        return fallback;
    }
}

export function saveDynamicAppState(next: DynamicAppState, syncServer = true): void {
    if (typeof window === 'undefined') return;
    try {
        applySiteThemeToDocument(next.siteBuilder?.theme);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        queueMicrotask(() => {
            window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: next }));
        });
        if (syncServer) {
            fetch('/api/app-state', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(next),
            }).catch(() => {});
        }
    } catch {}
}

export function useDynamicAppStore() {
    const [appState, setAppStateInternal] = useState<DynamicAppState>(() =>
        loadDynamicAppState()
    );

    useEffect(() => {
        applySiteThemeToDocument(appState.siteBuilder?.theme);
    }, [appState.siteBuilder?.theme]);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        applySiteThemeToDocument(loadDynamicAppState().siteBuilder?.theme);

        // Fetch latest server state on mount if localStorage wasn't initialized yet
        const hasLocal = Boolean(window.localStorage.getItem(STORAGE_KEY));
        if (!hasLocal) {
            fetch('/api/app-state')
                .then((r) => (r.ok ? r.json() : null))
                .then((data) => {
                    if (data && data.userProfile) {
                        const fallback = createInitialDynamicAppState();
                        const merged: DynamicAppState = {
                            ...fallback,
                            ...data,
                            userProfile: { ...fallback.userProfile, ...(data.userProfile || {}) },
                            notifSettings: { ...fallback.notifSettings, ...(data.notifSettings || {}) },
                            vipConfig: { ...fallback.vipConfig, ...(data.vipConfig || {}) },
                            featureToggles: { ...fallback.featureToggles, ...(data.featureToggles || {}) },
                            siteBuilder: data.siteBuilder
                                ? {
                                      ...fallback.siteBuilder,
                                      ...data.siteBuilder,
                                      theme: sanitizeLegacyThemeConfig(data.siteBuilder.theme),
                                  }
                                : fallback.siteBuilder,
                        };
                        setAppStateInternal(merged);
                        saveDynamicAppState(merged, false);
                    }
                })
                .catch(() => {});
        }

        const handleSync = (e: Event) => {
            const custom = e as CustomEvent<DynamicAppState>;
            if (custom.detail) {
                applySiteThemeToDocument(custom.detail.siteBuilder?.theme);
                setAppStateInternal(custom.detail);
            } else {
                const loaded = loadDynamicAppState();
                applySiteThemeToDocument(loaded.siteBuilder?.theme);
                setAppStateInternal(loaded);
            }
        };

        const handleStorage = (e: StorageEvent) => {
            if (e.key === STORAGE_KEY) {
                const loaded = loadDynamicAppState();
                applySiteThemeToDocument(loaded.siteBuilder?.theme);
                setAppStateInternal(loaded);
            }
        };

        window.addEventListener(SYNC_EVENT, handleSync);
        window.addEventListener('storage', handleStorage);
        return () => {
            window.removeEventListener(SYNC_EVENT, handleSync);
            window.removeEventListener('storage', handleStorage);
        };
    }, []);

    const updateAppState = useCallback(
        (updater: DynamicAppState | ((prev: DynamicAppState) => DynamicAppState)) => {
            setAppStateInternal((prev) => {
                const next = typeof updater === 'function' ? updater(prev) : updater;
                saveDynamicAppState(next, true);
                return next;
            });
        },
        []
    );

    return { appState, updateAppState };
}
