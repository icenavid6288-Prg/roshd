export const mockSite = {
    name: 'مرکز رشد و کارآفرینی دکتر بیدی',
    tagline: 'آکادمی آموزش، کوچینگ، محصولات رشد فردی و استعدادیابی',
    slogan: 'همراه شما در مسیر استعدادیابی، توسعه فردی، مهارت‌آموزی و کوچینگ حرفه‌ای.',
    description: 'همراه شما در مسیر استعدادیابی، توسعه فردی، مهارت‌آموزی و کوچینگ حرفه‌ای.',
    logo: '/images/brand-logo.png',
    phone: '',
    email: '',
    address: '',
    instagram: '',
    eitaa: '',
    hero: {
        title: 'مسیر استعدادیابی، کوچینگ و طراحی آینده نوجوان',
        subtitle: 'همراه خانواده‌ها برای کشف استعدادهای ذاتی و مهارت‌آموزی نسل آینده',
        cta_primary: 'دریافت مشاوره رایگان',
        cta_secondary: 'مشاهده دوره‌ها',
    },
    social: {
        instagram: '',
        eitaa: '',
    },
    contact: {
        phone: '',
        email: '',
        eitaa: '',
        address: '',
        working_hours: '',
    },
    enamad: {
        enabled: false,
        title: 'نماد اعتماد الکترونیکی',
        image_url: '',
        link_url: '',
    },
};

export const mockAdminSettings: Record<string, Array<{ key: string; value: string | null; is_secret?: boolean; configured?: boolean }>> = {
    brand: [
        { key: 'site_name', value: 'مرکز رشد و کارآفرینی دکتر بیدی' },
        { key: 'site_slogan', value: 'همراه شما در مسیر استعدادیابی، توسعه فردی، مهارت‌آموزی و کوچینگ حرفه‌ای' },
        { key: 'brand_color_primary', value: '#059669' },
        { key: 'brand_color_secondary', value: '#10b981' },
    ],
    contact: [
        { key: 'phone', value: '02188990011' },
        { key: 'mobile_support', value: '09123456789' },
        { key: 'email', value: 'info@markazbidi.ir' },
        { key: 'eitaa', value: '@markazbidi' },
        { key: 'website', value: 'https://drbidi.ir' },
        { key: 'working_hours', value: 'شنبه تا چهارشنبه ۹ الی ۱۹ — پنج‌شنبه ۹ الی ۱۴' },
        { key: 'address', value: 'تهران، خیابان ولیعصر، نرسیده به میدان ونک، مرکز نوآوری و رشد دکتر بیدی، طبقه ۳' },
        { key: 'postal_code', value: '1968814567' },
    ],
    social: [
        { key: 'instagram_url', value: 'https://instagram.com/markazbidi' },
        { key: 'eitaa_url', value: 'https://eitaa.com/markazbidi' },
        { key: 'telegram_url', value: 'https://t.me/markazbidi' },
        { key: 'aparat_url', value: 'https://aparat.com/markazbidi' },
        { key: 'bale_url', value: 'https://ble.ir/markazbidi' },
        { key: 'linkedin_url', value: 'https://linkedin.com/company/markazbidi' },
    ],
    trust: [
        { key: 'enamad_enabled', value: '1' },
        { key: 'enamad_title', value: 'نماد اعتماد الکترونیکی وزارت صمت' },
        { key: 'enamad_image_url', value: '/images/trust-enamad.png' },
        { key: 'enamad_link_url', value: 'https://trustseal.enamad.ir/?id=102938' },
        { key: 'enamad_code', value: 'ENAMAD-102938-BIDI' },
        { key: 'samandehi_url', value: 'https://logo.samandehi.ir/verify.aspx?id=54321' },
    ],
    seo: [
        { key: 'meta_title', value: 'مرکز رشد و کارآفرینی دکتر بیدی | آموزش، کوچینگ و استعدادیابی' },
        { key: 'meta_description', value: 'مرکز رشد و استعدادیابی نوجوانان و جوانان زیر نظر دکتر علیرضا بیدی؛ ارائه‌دهنده آزمون‌های جامع استعدادیابی، دوره‌های VIP طراحی آینده و جلسات کوچینگ فردی.' },
        { key: 'keywords', value: 'استعدادیابی نوجوان, کوچینگ فردی, رشد فردی, دکتر بیدی, طراحی آینده, مهارت های زندگی' },
        { key: 'og_image', value: '/images/brand-og.jpg' },
        { key: 'google_analytics_id', value: 'G-BIDI2026GROW' },
        { key: 'search_engine_indexing', value: '1' },
    ],
    operational: [
        { key: 'maintenance_mode', value: '0' },
        { key: 'maintenance_message', value: 'سایت مرکز رشد در حال به‌روزرسانی سیستم‌های هوشمند است. تا دقایقی دیگر بازمی‌گردیم.' },
        { key: 'user_registration_enabled', value: '1' },
        { key: 'coaching_booking_active', value: '1' },
        { key: 'footer_copyright', value: 'تمامی حقوق مادی و معنوی برای مرکز رشد و کارآفرینی دکتر علیرضا بیدی محفوظ است.' },
        { key: 'support_banner_text', value: 'ثبت‌نام دوره پرچمدار طراحی آینده نوجوانان با ظرفیت محدود آغاز شد!' },
    ],
    general: [
        { key: 'homepage_hero_title', value: 'مسیر استعدادیابی، کوچینگ و طراحی آینده نوجوان' },
        { key: 'homepage_hero_subtitle', value: 'همراه خانواده‌ها برای کشف هویت مستقل و رشد فردی و تحصیلی نسل نوآور آینده' },
        { key: 'homepage_cta_primary', value: 'شروع استعدادیابی آنلاین' },
        { key: 'homepage_cta_secondary', value: 'مشاهده دوره‌ها و خدمات' },
        { key: 'stat_students', value: '0' },
        { key: 'stat_courses', value: '0' },
        { key: 'stat_team', value: '0' },
        { key: 'stat_experience', value: '0' },
        { key: 'currency', value: 'تومان' },
    ],
    popup: [
        { key: 'popup_enabled', value: '1' },
        { key: 'popup_title', value: 'استعداد واقعی فرزندتان چیست؟' },
        { key: 'popup_message', value: 'در ارزیابی رایگان هوش‌های چندگانه شرکت کنید و نقشه راه رشد اختصاصی را با همراهی مشاور دریافت کنید.' },
        { key: 'popup_cta_label', value: 'شروع ارزیابی رایگان' },
        { key: 'popup_cta_url', value: '/onboarding' },
        { key: 'popup_delay_seconds', value: '4' },
        { key: 'popup_frequency', value: 'session' },
    ],
    winback: [
        { key: 'winback_enabled', value: '1' },
        { key: 'winback_days', value: '3' },
        { key: 'winback_min_pages', value: '3' },
        { key: 'winback_cooldown_days', value: '14' },
        { key: 'winback_sms_message', value: '{name} عزیز، چند روز پیش از خدمات مرکز رشد دیدن کردید. اگر سؤالی درباره انتخاب دوره مناسب فرزندتان دارید، آماده پاسخگویی و ارائه مشاوره رایگان هستیم: {site_name}' },
        { key: 'winback_notification_message', value: '{name} عزیز، مشاوره رایگان انتخاب مسیر آینده در پنل کاربری شما فعال شد.' },
    ],
    lead_reminder: [
        { key: 'lead_reminder_enabled', value: '1' },
        { key: 'lead_reminder_first_enabled', value: '1' },
        { key: 'lead_reminder_first_days', value: '7' },
        { key: 'lead_reminder_first_cooldown_days', value: '7' },
        { key: 'lead_reminder_first_sms_message', value: '{name} عزیز، پیرو درخواست مشاوره قبلی شما در مرکز رشد، آیا مایلید وقت جلسه استعدادیابی را همین هفته هماهنگ کنیم؟ {site_name}' },
        { key: 'lead_reminder_second_enabled', value: '1' },
        { key: 'lead_reminder_second_days', value: '14' },
        { key: 'lead_reminder_second_cooldown_days', value: '7' },
        { key: 'lead_reminder_second_sms_message', value: '{name} عزیز، فرصت بهره‌مندی از بورسیه تخفیف ۳۰٪ دوره طراحی آینده تا پایان این هفته ادامه دارد. رزرو مستقیم: {site_name}' },
    ],
    sms: [
        { key: 'sms_driver', value: 'log' },
        { key: 'sms_backup_driver', value: 'log' },
        { key: 'sms_enabled', value: '0' },
        { key: 'sms_otp_message', value: 'کد تایید شما در مرکز رشد دکتر بیدی: {code}' },
        { key: 'sms_test_recipient', value: '' },
        { key: 'sms_kavenegar_api_key', value: '', is_secret: true, configured: false },
        { key: 'sms_kavenegar_sender', value: '' },
        { key: 'sms_ir_api_key', value: '', is_secret: true, configured: false },
        { key: 'sms_ir_line_number', value: '' },
        { key: 'sms_melipayamak_username', value: '', is_secret: true, configured: false },
        { key: 'sms_melipayamak_password', value: '', is_secret: true, configured: false },
        { key: 'sms_melipayamak_sender', value: '' },
        { key: 'sms_melipayamak_pattern', value: '' },
    ],
    payment: [
        { key: 'payment_enabled', value: '0' },
        { key: 'payment_gateway', value: 'local' },
        { key: 'payment_description', value: 'ثبت‌نام دوره و خدمات مرکز رشد دکتر بیدی' },
        { key: 'payment_zarinpal_merchant_id', value: '', is_secret: true, configured: false },
        { key: 'payment_zarinpal_sandbox', value: '1' },
        { key: 'payment_idpay_api_key', value: '', is_secret: true, configured: false },
        { key: 'payment_zibal_merchant', value: '', is_secret: true, configured: false },
    ],
    chat: [
        { key: 'chat_enabled', value: '1' },
        { key: 'chat_title', value: 'پشتیبانی داخلی پیش‌نمایش' },
        { key: 'chat_greeting', value: 'سلام! در محیط پیش‌نمایش، پیام شما به‌صورت آزمایشی ثبت می‌شود.' },
        { key: 'chat_ai_enabled', value: '0' },
        { key: 'chat_ai_model', value: '' },
        { key: 'chat_ai_system_prompt', value: '' },
    ],
    eitaa: [
        { key: 'eitaa_bot_token', value: '', is_secret: true, configured: false },
        { key: 'eitaa_channel_id', value: '' },
        { key: 'eitaa_post_template', value: '📊 نظرسنجی و ارزیابی جدید مرکز رشد:\n\n{title}\n\n🔗 شرکت در ارزیابی: {link}' },
        { key: 'eitaa_summary_image', value: '1' },
    ],
    instagram: [
        { key: 'instagram_enabled', value: '0' },
        { key: 'instagram_login_mode', value: 'instagram_login' },
        { key: 'instagram_app_id', value: '' },
        { key: 'instagram_business_account_id', value: '' },
        { key: 'instagram_api_version', value: 'v25.0' },
        { key: 'instagram_webhook_url', value: 'https://drbidi.ir/api/instagram/webhook' },
        { key: 'instagram_webhook_fields', value: 'messages,comments,mentions' },
        { key: 'instagram_auto_reply_enabled', value: '0' },
        { key: 'instagram_dm_auto_reply_enabled', value: '0' },
        { key: 'instagram_comment_auto_reply_enabled', value: '0' },
        { key: 'instagram_private_reply_enabled', value: '0' },
        { key: 'instagram_dm_auto_reply', value: 'سلام {name} عزیز، پیام شما دریافت شد.' },
        { key: 'instagram_comment_auto_reply', value: 'ممنون از همراهی شما با مرکز رشد دکتر بیدی.' },
    ],
};

export const mockMenus = {
    header: [
        { id: 1, title: 'صفحه اصلی', url: '/' },
        { id: 2, title: 'دوره‌ها', url: '/courses' },
        { id: 3, title: 'وبینارها', url: '/events' },
        { id: 4, title: 'کوچینگ', url: '/coaching' },
        { id: 5, title: 'فروشگاه محصولات', url: '/shop' },
        { id: 6, title: 'تماس با ما', url: '/contact' },
    ],
    footer: [
        { id: 1, title: 'دوره‌های آموزشی', url: '/courses' },
        { id: 2, title: 'وبینارها و کارگاه‌های زنده', url: '/events' },
        { id: 3, title: 'رزرو وقت کوچینگ', url: '/coaching' },
        { id: 4, title: 'فروشگاه کتاب و محصولات رشد', url: '/shop' },
        { id: 5, title: 'اپلیکیشن جامع رشد', url: '/mobile-app' },
    ],
};

export const mockStats: Array<{ label: string; value: number; suffix: string }> = [];

export const mockVipFlagshipDefaults = {
    title: 'طراحی آینده نوجوان (دوره جامع پریمیوم VIP)',
    subtitle: 'برنامه ۱۲ مرحله‌ای در ۶ فاز: خودشناسی، مهارت‌های انسانی، سواد دیجیتال و خلق ارزش واقعی',
    description:
        'برنامه پرچمدار و اختصاصی مرکز رشد ویژه نوجوانان ۱۳ تا ۲۰ سال که مسیر ۱۲ مرحله‌ای رشد را در ۶ فاز منظم از خودشناسی تا نمونه‌کار و ارزش‌آفرینی واقعی دنبال می‌کند.',
    price: 0,
    discount_price: 0,
    capacity: 0,
    enrolled_count: 0,
    in_person_location: 'مرکز رشد و کارآفرینی دکتر بیدی',
    online_platform: 'اتاق اختصاصی آنلاین رشد',
    schedule_summary: 'به‌زودی اعلام می‌شود',
    auto_sms_reminder: true,
    reminder_lead_minutes: 90,
    features: [
        { id: 1, title: 'کارگاه‌های حضوری پروژه‌محور مطابق ۱۲ مرحله رشد', active: true },
        { id: 2, title: 'کلاس‌ها و جلسات آنلاین تکمیلی و رفع اشکال', active: true },
        { id: 3, title: 'آزمون جامع استعدادیابی و پروفایل خودشناسی کامل', active: true },
        { id: 4, title: 'جلسات کوچینگ و راهنمایی مسیر با دکتر بیدی', active: true },
        { id: 5, title: 'کارت عضویت VIP با اولویت رزرو و پشتیبانی', active: true },
        { id: 6, title: 'گزارش پیشرفت ویژه خانواده‌ها و والدین', active: true },
    ],
    sessions: [
        {
            id: 101,
            number: 1,
            title: 'فاز ۱ — مرحله ۱: من کی هستم؟ (پروفایل خودشناسی کامل)',
            mode: 'in_person' as 'in_person' | 'online',
            date: 'به‌زودی اعلام می‌شود',
            time: 'به‌زودی اعلام می‌شود',
            locationOrLink: 'مرکز رشد دکتر بیدی',
            status: 'upcoming' as 'completed' | 'upcoming',
            reminderSent: false,
        },
        {
            id: 102,
            number: 2,
            title: 'فاز ۲ — مرحله ۲: من می‌توانم (دفترچه شواهد موفقیت و ذهنیت رشد)',
            mode: 'online' as 'in_person' | 'online',
            date: 'به‌زودی اعلام می‌شود',
            time: 'به‌زودی اعلام می‌شود',
            locationOrLink: 'لینک کلاس آنلاین پس از زمان‌بندی فعال می‌شود',
            status: 'upcoming' as 'completed' | 'upcoming',
            reminderSent: false,
        },
    ],
    students: [],
};

export const mockCourses = [
    {
        id: 100,
        title: 'طراحی آینده نوجوان (دوره جامع پریمیوم VIP)',
        slug: 'designing-teen-future-vip',
        summary: 'دوره پرچمدار استعدادیابی، مهارت‌های زندگی و طراحی مسیر آینده نوجوانان (برگزاری ترکیبی حضوری و مجازی با مهر VIP).',
        description:
            'این دوره اصلی‌ترین برنامه تحولی مرکز رشد برای نوجوانان است که شامل سرفصل‌های تخصصی با اساتید مجرب، کارگاه‌های حضوری، کلاس‌های آنلاین، چت مستقیم با مدرس و گروه اختصاصی دوره می‌باشد.',
        price: 0,
        discount_price: null,
        is_free: false,
        is_vip: true,
        delivery_mode: 'حضوری + مجازی (ترکیبی)',
        level: 'پریمیوم VIP',
        duration: 'برنامه ۱۲ مرحله‌ای',
        lessons_count: 12,
        students_count: 0,
        rating: 0,
        category: 'نوجوانان و والدین',
        thumbnail: '/src/assets/images/cinema_scene_future_1794416103666.jpg',
        poster: '/src/assets/images/cinema_scene_future_1794416103666.jpg',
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
                instructorRole: 'بنیان‌گذار مرکز رشد و کارآفرینی',
                lessons: [
                    { id: 101, title: 'پروفایل خودشناسی کامل (کارگاه)', duration: '—', is_free: false },
                ],
            },
            {
                id: 2,
                title: 'فاز ۲ — مراحل ۲ و ۳: من می‌توانم و من خودم را مدیریت می‌کنم',
                instructorName: 'دکتر علیرضا بیدی',
                instructorRole: 'بنیان‌گذار مرکز رشد و کارآفرینی',
                lessons: [
                    { id: 103, title: 'دفترچه شواهد موفقیت و ذهنیت رشد', duration: '—', is_free: false },
                    { id: 104, title: 'تقویم هفتگی متعادل و برنامه عادت ۲۱ روزه', duration: '—', is_free: false },
                ],
            },
            {
                id: 3,
                title: 'فاز ۳ و ۴ — ارتباطات، تاب‌آوری، سواد دیجیتال و هوش مصنوعی',
                instructorName: 'دکتر علیرضا بیدی',
                instructorRole: 'بنیان‌گذار مرکز رشد و کارآفرینی',
                lessons: [
                    { id: 105, title: 'ساختار ارائه ۳ دقیقه‌ای، نقشه مسیر هیجانی و پرامپت‌نویسی هوشمند', duration: '—', is_free: false },
                ],
            },
            {
                id: 4,
                title: 'فاز ۵ و ۶ — کشف مسیر، نمونه‌کار و خلق ارزش واقعی',
                instructorName: 'دکتر علیرضا بیدی',
                instructorRole: 'بنیان‌گذار مرکز رشد و کارآفرینی',
                lessons: [
                    { id: 106, title: 'نمونه اولیه و اولین درآمد آزمایشی یا ارزش‌آفرینی واقعی', duration: '—', is_free: false },
                ],
            },
        ],
    },
    {
        id: 1,
        title: 'دوره جامع استعدادیابی و طراحی مسیر شغلی',
        slug: 'clifton-strengths-career-mastery',
        summary: 'کشف استعدادهای ذاتی و تبدیل آن‌ها به مسیر رشد پایدار برای نوجوانان ۱۳ تا ۲۰ سال.',
        description: 'در این دوره، نقشه استعدادهای ذاتی و مسیر یادگیری مرحله‌به‌مرحله نوجوان طراحی می‌شود.',
        price: 0,
        discount_price: null,
        is_free: false,
        is_vip: false,
        delivery_mode: 'آنلاین',
        level: 'مقدماتی تا پیشرفته',
        duration: 'به‌زودی اعلام می‌شود',
        lessons_count: 12,
        students_count: 0,
        rating: 0,
        category: 'استعدادیابی بزرگسالان',
        thumbnail: '/src/assets/images/cinema_scene_talent_1794416101826.jpg',
        poster: '/src/assets/images/cinema_scene_talent_1794416101826.jpg',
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
        slug: 'professional-life-coaching-level-1',
        summary: 'آموزش مهارت‌های شنیدن فعال، فن بیان و ساختار ارائه ۳ دقیقه‌ای در کارگاه‌های تعاملی.',
        description: 'برنامه عملی برای تقویت مهارت‌های ارتباطی، سخنرانی و همکاری تیمی نوجوانان.',
        price: 0,
        discount_price: null,
        is_free: false,
        is_vip: false,
        delivery_mode: 'آنلاین + کارگاه',
        level: 'متوسط',
        duration: 'به‌زودی اعلام می‌شود',
        lessons_count: 12,
        students_count: 0,
        rating: 0,
        category: 'مهارت‌های انسانی',
        thumbnail: '/src/assets/images/cinema_scene_mentorship_1794416103202.jpg',
        poster: '/src/assets/images/cinema_scene_mentorship_1794416103202.jpg',
        posterTag: 'دوره ارتباطات',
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
        slug: 'financial-intelligence-and-entrepreneurship',
        summary: 'چگونه از مهارت‌ها و استعدادهای فردی خود پروژه واقعی و تجربه ارزش‌آفرینی بسازیم؟',
        description: 'آموزش گام‌به‌گام کشف مسئله واقعی، طراحی محصول آزمایشی و مدیریت مالی شخصی.',
        price: 0,
        discount_price: null,
        is_free: false,
        is_vip: false,
        delivery_mode: 'آنلاین',
        level: 'متوسط',
        duration: 'به‌زودی اعلام می‌شود',
        lessons_count: 12,
        students_count: 0,
        rating: 0,
        category: 'کارآفرینی',
        thumbnail: '/src/assets/images/cinema_scene_future_1794416103666.jpg',
        poster: '/src/assets/images/cinema_scene_future_1794416103666.jpg',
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

export const mockProducts = [
    {
        id: 1,
        title: 'کتاب قطب‌نمای استعداد و کارآفرینی نوجوان',
        slug: 'talent-compass-book',
        type: 'کتاب درون‌برنامه‌ای (بدون دانلود بیرونی)',
        deliveryType: 'in_app_book' as 'in_app_book' | 'in_app_podcast' | 'physical',
        inAppOnly: true,
        author: 'دکتر علیرضا بیدی',
        price: 0,
        discount_price: null,
        image: '/src/assets/images/studio_book_journal_1794427664605.jpg',
        posterTag: 'کتاب‌خوان درون‌برنامه‌ای',
        posterGradient: 'linear-gradient(145deg, #151F1B 0%, #1F4D3D 100%)',
        durationOrVolume: 'نسخه مطالعه درون‌برنامه‌ای',
        rating: 0,
        summary: 'راهنمای شناسایی نقاط قوت فردی و تبدیل آن به مسیر رشد معنادار (قابل مطالعه داخل اپلیکیشن).',
        description:
            'این کتاب به صورت نسخه دیجیتال درون‌برنامه‌ای ارائه می‌شود تا نوجوانان فصل‌های کتاب و تمرین‌های خودشناسی را با تنظیم فونت و حالت شب در اپلیکیشن مطالعه کنند.',
        highlights: [
            'مطالعه مستقیم در کتاب‌خوان درون‌برنامه‌ای',
            'همراه با نمونه رایگان فصل اول برای پیش‌نمایش',
            'قابلیت تنظیم سایز متن، حالت مطالعه شب و کاغذی (Sepia)',
            'تمرین‌های خودشناسی منطبق با مدل ۱۲ مرحله‌ای رشد',
        ],
        chaptersOrEpisodes: [
            {
                id: 101,
                number: 1,
                title: 'فصل اول: از خودشناسی تا طراحی مسیر رشد ۱۲ مرحله‌ای',
                durationOrPages: 'نمونه رایگان',
                isFreeSample: true,
                contentOrTranscript:
                    'هر نوجوانی با الگوی منحصربه‌فردی از علایق طبیعی و توانمندی‌های فردی همراه است. شناخت نقاط قوت ذاتی کمک می‌کند انرژی یادگیری در مسیر درست متمرکز شود.\n\nدر این فصل با نشانه‌های استعداد، غرقگی و روش ثبت مشاهدات روزانه در پروفایل خودشناسی آشنا می‌شویم.',
                keyTakeaway: 'شناخت دقیق توانمندی‌ها، نقطه شروع طراحی آینده نوجوان است.',
            },
            {
                id: 102,
                number: 2,
                title: 'فصل دوم: نقشه قلمروهای استعداد و ذهنیت رشد',
                durationOrPages: 'نسخه کامل درون‌برنامه‌ای',
                isFreeSample: false,
                contentOrTranscript:
                    'بررسی الگوهای تفکر استراتژیک، ارتباط‌سازی و اجرا در تمرین‌های روزانه و تبدیل هر تجربه کوچک به گام‌های قابل مشاهده در مسیر ۱۲ مرحله‌ای رشد.',
                keyTakeaway: 'نقطه قوت واقعی در تلاقی استعداد طبیعی و تمرین منظم شکل می‌گیرد.',
            },
        ],
    },
    {
        id: 2,
        title: 'پادکست اختصاصی رادیو رشد: طراحی آینده و ذهنیت برنده',
        slug: 'roshd-future-mindset-podcast',
        type: 'پادکست صوتی درون‌برنامه‌ای',
        deliveryType: 'in_app_podcast' as 'in_app_book' | 'in_app_podcast' | 'physical',
        inAppOnly: true,
        author: 'دکتر علیرضا بیدی',
        price: 0,
        discount_price: null,
        image: '/src/assets/images/studio_podcast_audio_1794427665752.jpg',
        posterTag: 'پلیر صوتی درون‌برنامه‌ای',
        posterGradient: 'linear-gradient(145deg, #173F35 0%, #0E2922 100%)',
        durationOrVolume: 'مجموعه صوتی درون‌برنامه‌ای',
        rating: 0,
        summary: 'مجموعه صوتی مهارت‌های تمرکز، غلبه بر اهمال‌کاری و کارآفرینی نوجوان (پخش درون اپلیکیشن).',
        description:
            'این مجموعه صوتی به صورت استریم درون‌برنامه‌ای در پلیر اختصاصی اپلیکیشن با قابلیت تنظیم سرعت پخش باز می‌شود.',
        highlights: [
            'پخش اختصاصی در پلیر صوتی درون‌برنامه‌ای',
            'اپیزود اول به صورت نمونه صوتی رایگان قابل شنیدن است',
            'تنظیم سرعت پخش و خلاصه نکات کلیدی هر اپیزود',
        ],
        chaptersOrEpisodes: [
            {
                id: 201,
                number: 1,
                title: 'اپیزود ۱: غلبه بر اهمال‌کاری و شروع حرکت در نوجوانی',
                durationOrPages: 'نمونه صوتی رایگان',
                isFreeSample: true,
                contentOrTranscript:
                    'بررسی مکانیسم تعلل و راه‌های ساده برای شروع گام‌های کوچک روزانه در برنامه رشد.',
                keyTakeaway: 'انگیزه بعد از شروع حرکت ساخته می‌شود، نه قبل از آن!',
            },
            {
                id: 202,
                number: 2,
                title: 'اپیزود ۲: تمرکز عمیق و مدیریت حواس‌پرتی در عصر دیجیتال',
                durationOrPages: 'ویژه اعضای برنامه',
                isFreeSample: false,
                contentOrTranscript:
                    'راهکارهای عملی مدیریت زمان و طراحی بلوک‌های تمرکز برای نوجوانان ۱۳ تا ۲۰ سال.',
                keyTakeaway: 'تمرکز بدون گوشی، کیفیت یادگیری را چند برابر می‌کند.',
            },
        ],
    },
    {
        id: 3,
        title: 'دفتر برنامه‌ریزی و عادت ۲۱ روزه رشد',
        slug: '90-day-growth-planner',
        type: 'ابزار برنامه‌ریزی + راهنمای اپ',
        deliveryType: 'in_app_book' as 'in_app_book' | 'in_app_podcast' | 'physical',
        inAppOnly: true,
        author: 'مرکز رشد دکتر بیدی',
        price: 0,
        discount_price: null,
        image: '/src/assets/images/studio_book_journal_1794427664605.jpg',
        posterTag: 'ژورنال + کتاب‌خوان اپ',
        posterGradient: 'linear-gradient(145deg, #1E4638 0%, #122E24 100%)',
        durationOrVolume: 'قالب تقویم هفتگی و عادت ۲۱ روزه',
        rating: 0,
        summary: 'سیستم گام‌به‌گام پایش عادت‌های ۲۱ روزه، مرور هفتگی و تقویم متعادل منطبق با مرحله ۳.',
        description:
            'راهنمای تکمیل تقویم هفتگی متعادل و برنامه عادت ۲۱ روزه به‌صورت درون‌برنامه‌ای در کتاب‌خوان اپلیکیشن باز می‌شود.',
        highlights: [
            'دسترسی آنی به راهنمای تکمیل ژورنال در کتاب‌خوان درون‌برنامه‌ای',
            'منطبق با مرحله ۳ از مدل ۱۲ مرحله‌ای رشد (من خودم را مدیریت می‌کنم)',
            'جدول پیگیری عادت‌های ۲۱ روزه و بازنگری هفتگی',
        ],
        chaptersOrEpisodes: [
            {
                id: 301,
                number: 1,
                title: 'بخش اول: طراحی تقویم هفتگی متعادل و اولویت‌بندی',
                durationOrPages: 'پیش‌نمایش رایگان',
                isFreeSample: true,
                contentOrTranscript:
                    'در برنامه ۱۲ مرحله‌ای رشد، نوجوان یاد می‌گیرد بین مطالعه، مهارت‌آموزی و استراحت تعادل برقرار کند و عادت ۲۱ روزه خود را پیگیری نماید.',
                keyTakeaway: 'نظم شخصی با گام‌های کوچک و مستمر ساخته می‌شود.',
            },
        ],
    },
    {
        id: 4,
        title: 'بسته کارت‌های کوچینگ و خودشناسی',
        slug: 'coaching-discovery-cards',
        type: 'محصول آموزشی + پیش‌نمایش در اپ',
        deliveryType: 'physical' as 'in_app_book' | 'in_app_podcast' | 'physical',
        inAppOnly: false,
        author: 'مرکز رشد دکتر بیدی',
        price: 0,
        discount_price: null,
        image: '/src/assets/images/studio_coaching_cards_1794427667971.jpg',
        posterTag: 'کارت‌های خودشناسی',
        posterGradient: 'linear-gradient(145deg, #2D4A3E 0%, #172B23 100%)',
        durationOrVolume: 'بسته کارت‌های تمرینی + راهنما',
        rating: 0,
        summary: 'کارت‌های تعاملی به همراه دفترچه راهنما برای اجرای تمرین‌های خودشناسی فردی و خانوادگی.',
        description:
            'این بسته شامل پرسش‌های عمیق کوچینگ در محورهای ارزش‌ها، استعدادها، چشم‌انداز آینده و تصمیم‌گیری است.',
        highlights: [
            'پیش‌نمایش نمونه کارت‌های تمرینی در همین صفحه محصول',
            'مناسب تمرین دونفره نوجوان و والدین یا جلسات کوچینگ',
        ],
        chaptersOrEpisodes: [
            {
                id: 401,
                number: 1,
                title: 'نمونه کارت‌های دسته «کشف استعداد و اشتیاق»',
                durationOrPages: 'نمونه رایگان',
                isFreeSample: true,
                contentOrTranscript:
                    'کارت شماره ۱: اگر قرار باشد یک مهارت را به دوستانت آموزش دهی که در آن از همه روان‌تر هستی، آن چه مهارتی است؟\nکارت شماره ۲: آخرین باری که آن‌قدر غرق یک کار شدی که متوجه گذر زمان نشدی، مشغول چه کاری بودی؟',
                keyTakeaway: 'پرسش درست، نیمی از مسیر خودشناسی است.',
            },
        ],
    },
];

export const mockBlogPosts = [
    {
        id: 1,
        title: 'تفاوت استعداد ذاتی با مهارت اکتسابی؛ چرا تلاش بدون شناخت استعداد کافی نیست؟',
        slug: 'innate-talent-vs-acquired-skill',
        category: 'استعدادیابی',
        read_time: '۶ دقیقه مطالعه',
        published_at: '۱۴۰۴/۰۱/۲۰',
        image: '/src/assets/images/cinema_scene_talent_1794416101826.jpg',
        excerpt: 'بسیاری از افراد سال‌ها در مسیری تلاش می‌کنند که با ساختار شناختی و استعدادهای طبیعی آن‌ها همخوانی ندارد...',
    },
    {
        id: 2,
        title: '۷ پرسش قدرتمند کوچینگ که در مواقع سردرگمی مسیر شما را روشن می‌کند',
        slug: '7-powerful-coaching-questions',
        category: 'کوچینگ',
        read_time: '۵ دقیقه مطالعه',
        published_at: '۱۴۰۴/۰۱/۱۵',
        image: '/src/assets/images/cinema_scene_mentorship_1794416103202.jpg',
        excerpt: 'در جلسات کوچینگ به جای دادن راه‌حل آماده، با پرسش‌های عمیق به مراجع کمک می‌کنیم پاسخ درونی خود را بیابد...',
    },
];

export const mockEvents: Array<Record<string, any>> = [];

export const mockServicesList = [
    {
        id: 1,
        title: 'استعدادیابی علمی و شناخت نقاط قوت',
        slug: 'talent-assessment',
        summary: 'ارزیابی چندبعدی توانمندی‌ها و علایق برای ساخت پروفایل خودشناسی کامل.',
        description: 'کشف نقاط قوت نوجوان و هم‌راستاسازی آن با مسیر ۱۲ مرحله‌ای رشد.',
        icon: 'Compass',
        price: 0,
        features: ['آزمون استاندارد خودشناسی', 'پروفایل تحلیلی مکتوب', 'جلسه تفسیر نتایج'],
        cta_text: 'مشاهده جزئیات',
    },
    {
        id: 2,
        title: 'مشاوره هدایت تحصیلی و طراحی مسیر',
        slug: 'academic-counseling',
        summary: 'بررسی کارنامه، علایق و انتخاب مسیر تحصیلی و مهارتی متناسب با نوجوان.',
        description: 'جلسه تخصصی برای بررسی مسیر تحصیلی و برنامه‌ریزی گام‌به‌گام.',
        icon: 'Target',
        price: 0,
        features: ['بررسی تطبیقی مسیرهای تحصیلی', 'جلسه مشترک نوجوان و والدین', 'همراهی مطابق مراحل رشد'],
        cta_text: 'مشاهده جزئیات',
    },
    {
        id: 3,
        title: 'کوچینگ فردی ۱ به ۱ و پیگیری رشد',
        slug: 'personal-coaching',
        summary: 'همراهی منظم برای نظم شخصی، عادت‌سازی ۲۱ روزه و اجرای پروژه‌های مسیر ۱۲ مرحله‌ای.',
        description: 'برگزاری جلسات حضوری یا آنلاین با گزارش شفاف پیشرفت برای خانواده‌ها.',
        icon: 'HeartHandshake',
        price: 0,
        features: ['جلسات ۱ به ۱ منظم', 'پایش مراحل ۱ تا ۱۲ رشد', 'گزارش پیشرفت به والدین'],
        cta_text: 'مشاهده جزئیات',
    },
];

export const mockCoachesList = [
    {
        id: 1,
        user_id: 1,
        name: 'دکتر علیرضا بیدی',
        specialty: 'بنیان‌گذار مرکز رشد و کارآفرینی · طراحی آینده نوجوان',
        bio: 'بنیان‌گذار مرکز رشد و کارآفرینی دکتر بیدی؛ طراح برنامه ۱۲ مرحله‌ای طراحی آینده برای نوجوانان ۱۳ تا ۲۰ سال.',
        credentials: 'بنیان‌گذار مرکز رشد و کارآفرینی',
        experience_years: null,
        hourly_rate: 0,
        rating: null,
        is_featured: true,
        slots: [],
    },
];

export const mockTestimonialsList: Array<Record<string, any>> = [];

export function getMockPageData(component: string, cleanPath = '/'): Record<string, any> {
    const base = {
        site: mockSite,
        menus: mockMenus,
        liveWebinar: null,
        auth: {
            user: {
                id: 1,
                name: 'کاربر پیش‌نمایش',
                email: 'demo@roshd.ir',
                phone: '09123456789',
                role: 'admin',
                roles: ['super-admin', 'admin'],
                permissions: ['manage all'],
                unread_notifications: 0,
            },
        },
        flash: {},
    };

    const podcastProduct = mockProducts.find((p) => p.deliveryType === 'in_app_podcast') || mockProducts[1];
    const bookProducts = mockProducts.filter((p) => p.deliveryType !== 'in_app_podcast');

    if (component === 'Courses/Index') {
        return {
            ...base,
            courses: {
                data: mockCourses,
                current_page: 1,
                last_page: 1,
                per_page: 12,
                total: mockCourses.length,
                links: [],
            },
            categories: [
                { id: 1, name: 'نوجوانان و والدین', slug: 'teens-parents' },
                { id: 2, name: 'استعدادیابی بزرگسالان', slug: 'talent-adults' },
                { id: 3, name: 'کوچینگ حرفه‌ای', slug: 'coaching' },
                { id: 4, name: 'کارآفرینی', slug: 'entrepreneurship' },
            ],
            filters: { q: '', level: '', category: '', sort: 'latest', in_person: false },
        };
    }

    if (component === 'Courses/Show') {
        const slug = cleanPath.replace('/courses/', '');
        const rawCourse = mockCourses.find((c) => c.slug === slug) || mockCourses[0];
        const normalizedModules = (rawCourse.modules && rawCourse.modules.length > 0
            ? rawCourse.modules
            : mockCourses[0].modules
        ).map((m: any) => ({
            id: m.id,
            title: m.title,
            lessons: (m.lessons || []).map((l: any) => ({
                id: l.id,
                title: l.title,
                duration_minutes: 90,
                is_free: Boolean(l.is_free),
            })),
        }));
        return {
            ...base,
            course: {
                ...rawCourse,
                certificate_enabled: true,
                is_in_person: Boolean(rawCourse.is_vip),
                location: mockVipFlagshipDefaults.in_person_location,
                instructor: {
                    id: rawCourse.instructor?.id ?? 1,
                    specialty: rawCourse.instructor?.title ?? 'بنیان‌گذار مرکز رشد و کارآفرینی',
                    bio: 'بنیان‌گذار مرکز رشد و کارآفرینی دکتر بیدی؛ برنامه ۱۲ مرحله‌ای طراحی آینده نوجوان.',
                    experience_years: null,
                    user: {
                        name: rawCourse.instructor?.name ?? 'دکتر علیرضا بیدی',
                        avatar: rawCourse.instructor?.avatar ?? '/images/brand-logo.png',
                    },
                },
                modules: normalizedModules,
                faqs: [
                    {
                        id: 1,
                        question: 'آیا جلسات آنلاین دوره بازپخش دارند؟',
                        answer: 'بله، پس از اعلام زمان‌بندی جلسات، لینک کلاس و بازپخش آن در پنل کاربری فعال می‌شود.',
                    },
                    {
                        id: 2,
                        question: 'ساختار آموزشی دوره بر چه مبنایی است؟',
                        answer: 'تمام مسیر دوره بر اساس برنامه ۱۲ مرحله‌ای در ۶ فاز (از خودشناسی تا خلق ارزش واقعی) طراحی شده است.',
                    },
                ],
            },
            related: mockCourses.filter((c) => c.id !== rawCourse.id),
            relatedCourses: mockCourses.filter((c) => c.id !== rawCourse.id),
            reviews: [],
            review_summary: { count: 0, average: 0 },
            can_review: false,
            enrollment: {
                is_enrolled: false,
                status: 'none',
                progress_percent: 0,
            },
        };
    }

    if (component === 'Shop/Index') {
        const mappedProducts = mockProducts.map((p) => ({
            ...p,
            type: p.deliveryType === 'in_app_podcast' ? 'podcast' : p.deliveryType === 'in_app_book' ? 'book' : 'digital',
            pages: null,
            episodes:
                p.deliveryType === 'in_app_podcast'
                    ? p.chaptersOrEpisodes.map((ep) => ({
                          id: ep.id,
                          title: ep.title,
                          duration_seconds: 0,
                          is_free: ep.isFreeSample,
                      }))
                    : [],
        }));
        return {
            ...base,
            products: {
                data: mappedProducts,
                current_page: 1,
                last_page: 1,
                per_page: 12,
                total: mappedProducts.length,
                links: [],
            },
            categories: [
                { id: 1, name: 'کتاب‌خوان درون‌برنامه‌ای', slug: 'books' },
                { id: 2, name: 'پادکست‌های رادیو رشد', slug: 'podcasts' },
                { id: 3, name: 'ابزارهای برنامه‌ریزی و کوچینگ', slug: 'tools' },
            ],
            featured: mappedProducts.slice(0, 3),
            filters: { q: '', type: '', category: '', sort: 'latest' },
        };
    }

    if (component === 'Shop/Show') {
        const slug = cleanPath.replace('/shop/', '');
        const rawProduct = mockProducts.find((p) => p.slug === slug) || mockProducts[0];
        const isPod = rawProduct.deliveryType === 'in_app_podcast';
        const mappedProduct = {
            ...rawProduct,
            type: isPod ? 'podcast' : 'book',
            has_preview_file: true,
            has_download_edition: !rawProduct.inAppOnly,
            can_view_preview: true,
            can_download: !rawProduct.inAppOnly,
            pages: null,
            publisher: 'مرکز رشد و کارآفرینی دکتر بیدی',
            episodes: isPod
                ? rawProduct.chaptersOrEpisodes.map((ep) => ({
                      id: ep.id,
                      title: ep.title,
                      description: ep.contentOrTranscript,
                      duration_seconds: 0,
                      is_free: ep.isFreeSample,
                  }))
                : [],
            reviews: [],
            review_summary: { count: 0, average: 0 },
            can_review: false,
        };
        return {
            ...base,
            product: mappedProduct,
            related: mockProducts.filter((p) => p.id !== rawProduct.id),
            relatedProducts: mockProducts.filter((p) => p.id !== rawProduct.id),
            wishlisted: false,
        };
    }

    if (component === 'Cart/Index') {
        return {
            ...base,
            items: [],
            totals: { subtotal: 0, discount: 0, total: 0, count: 0 },
            coupon: null,
        };
    }

    if (component === 'Checkout/Show') {
        return {
            ...base,
            order: {
                order_number: 'PREVIEW-001',
                status: 'pending',
                subtotal: 0,
                discount: 0,
                total: 0,
                billing: null,
                items: [],
            },
            coupon: null,
            payment: { enabled: false, gateway: 'local' },
        };
    }

    if (component === 'Events/Index') {
        return {
            ...base,
            events: {
                data: [],
                links: [],
                total: 0,
            },
            filters: { type: '', q: '' },
        };
    }

    if (component === 'Events/Show') {
        return {
            ...base,
            event: null,
            has_access: false,
        };
    }

    if (component === 'Coaching/Index') {
        return {
            ...base,
            coaches: mockCoachesList,
            availability: [],
            services: mockServicesList,
            testimonials: [],
        };
    }

    if (component === 'Coaches/Show') {
        const idNum = Number(cleanPath.replace('/coaches/', '')) || 1;
        const found = mockCoachesList.find((c) => c.id === idNum) || mockCoachesList[0];
        return {
            ...base,
            coach: {
                id: found.id,
                name: found.name,
                avatar: null,
                specialty: found.specialty,
                bio: found.bio,
                experience_years: null,
                hourly_rate: 0,
                rating: null,
                is_featured: found.is_featured,
                is_available: true,
            },
            stats: { sessions: 0, students: 0, completed: 0 },
            availability: [],
        };
    }

    if (component === 'Instructors/Show') {
        const idNum = Number(cleanPath.replace('/instructors/', '')) || 1;
        const found = mockCoachesList.find((c) => c.id === idNum) || mockCoachesList[0];
        return {
            ...base,
            instructor: {
                id: found.id,
                name: found.name,
                avatar: null,
                specialty: found.specialty,
                bio: found.bio,
                experience_years: null,
                is_featured: found.is_featured,
            },
            stats: { courses: 1, lessons: 12, students: 0, quizzes: 12 },
            courses: mockCourses.slice(0, 2),
            quizzes: [
                {
                    id: 4001,
                    title: 'آزمون مرحله ۱: من کی هستم؟',
                    description: 'سنجش خودشناسی و کشف استعدادهای پایه',
                    passing_score: 70,
                    time_limit_minutes: 10,
                    questions_count: 2,
                    course: { title: mockCourses[0].title, slug: mockCourses[0].slug },
                    lesson: { title: 'مرحله ۱: من کی هستم؟' },
                },
            ],
        };
    }

    if (component === 'About/Index' || component === 'Team/Index') {
        return {
            ...base,
            stats: [],
            pageContent: {
                fields: {
                    hero_eyebrow: { value: 'مرکز رشد و کارآفرینی دکتر بیدی' },
                    hero_title: { value: 'طراحی آینده نوجوان در مسیر ۱۲ مرحله‌ای' },
                    hero_subtitle: {
                        value: 'همراهی علمی و عملی نوجوانان ۱۳ تا ۲۰ سال در ۶ فاز ساختاریافته؛ از خودشناسی و نظم شخصی تا نمونه‌کار و خلق ارزش واقعی.',
                    },
                },
            },
            founder: {
                name: 'دکتر علیرضا بیدی',
                role: 'بنیان‌گذار مرکز رشد و کارآفرینی',
                specialty: 'طراحی آینده نوجوان (مدل ۱۲ مرحله‌ای در ۶ فاز)',
                bio: 'بنیان‌گذار مرکز رشد و کارآفرینی دکتر بیدی؛ هدایت نوجوانان ۱۳ تا ۲۰ سال در مسیر ۱۲ مرحله‌ای از خودشناسی تا خلق ارزش واقعی.',
                experience_years: null,
                rating: null,
                avatar: null,
            },
            instructors: mockCoachesList.map((c) => ({ ...c, profile_id: c.id })),
            coaches: mockCoachesList.map((c) => ({ ...c, profile_id: c.id })),
            team: [],
            services: mockServicesList,
            testimonials: [],
            course_count: mockCourses.length,
        };
    }

    if (component === 'Services/Index' || component === 'Services/Show' || component === 'Contact/Index') {
        const slug = cleanPath.replace('/services/', '');
        const service = mockServicesList.find((s) => s.slug === slug) || mockServicesList[0];
        return {
            ...base,
            services: mockServicesList,
            service,
            testimonials: [],
            others: mockServicesList.filter((s) => s.id !== service.id),
        };
    }

    if (component === 'Blog/Index' || component === 'Blog/Show') {
        const mappedPosts = mockBlogPosts.map((p) => ({
            ...p,
            cover_image: p.image,
            reading_time: 6,
            author: { name: 'دکتر علیرضا بیدی' },
            category: { name: p.category, slug: 'talent' },
        }));
        return {
            ...base,
            posts: {
                data: mappedPosts,
                current_page: 1,
                last_page: 1,
                per_page: 12,
                total: mappedPosts.length,
                links: [],
            },
            featured: mappedPosts[0],
            post: mappedPosts[0],
            categories: [
                { id: 1, name: 'استعدادیابی', slug: 'talent' },
                { id: 2, name: 'کوچینگ نوجوان', slug: 'coaching' },
            ],
            filters: { q: '', category: '', sort: 'latest' },
        };
    }

    if (component === 'Dashboard' || component.startsWith('Dashboard/')) {
        return {
            ...base,
            onboarding_incomplete: false,
            profile: { name: 'کاربر پیش‌نمایش', avatar: '/images/roshd-logo.png', role: 'دانش‌پذیر برنامه ۱۲ مرحله‌ای رشد' },
            stats: {
                courses_count: 1,
                average_progress: 0,
                active_goals: 3,
                upcoming_sessions: 0,
                pending: 0,
                graded: 0,
                average_score: 0,
            },
            courses: mockCourses.map((c) => ({
                id: c.id,
                title: c.title,
                slug: c.slug,
                thumbnail: c.thumbnail,
                duration_minutes: 0,
                progress_percent: 0,
                status: 'active',
                is_in_person: Boolean(c.is_vip),
                location: c.is_vip ? mockVipFlagshipDefaults.in_person_location : null,
            })),
            sessions: [],
            goals: [
                { id: 1, title: 'پروفایل خودشناسی کامل (فاز ۱ — مرحله ۱)', description: 'خودشناسی و کشف استعداد', status: 'in_progress', due_date: null, total_tasks: 4, completed_tasks: 1 },
                { id: 2, title: 'دفترچه شواهد موفقیت و ذهنیت رشد (مرحله ۲)', description: 'فاز ۲: عزت‌نفس و ذهنیت رشد', status: 'in_progress', due_date: null, total_tasks: 4, completed_tasks: 0 },
                { id: 3, title: 'تقویم هفتگی متعادل و برنامه عادت ۲۱ روزه (مرحله ۳)', description: 'فاز ۲: مدیریت شخصی', status: 'in_progress', due_date: null, total_tasks: 3, completed_tasks: 0 },
            ],
            certificates: [],
            assignments: [],
            assignment_stats: { pending: 0, graded: 0, average_score: 0 },
            orders: [],
            podcasts: [
                {
                    id: podcastProduct.id,
                    title: podcastProduct.title,
                    slug: podcastProduct.slug,
                    description: podcastProduct.summary,
                    image: podcastProduct.image,
                    episodes: podcastProduct.chaptersOrEpisodes.map((ep) => ({
                        id: ep.id,
                        title: ep.title,
                        description: ep.contentOrTranscript,
                        duration_seconds: 0,
                        is_free: true,
                        audio_url: '',
                    })),
                },
            ],
            downloads: bookProducts.map((b) => ({
                id: b.id,
                title: b.title,
                slug: b.slug,
                type: 'book' as const,
                description: b.summary,
                image: b.image,
                has_preview: true,
                preview_url: `/mobile-app?screen=inAppReader&product=${b.slug}`,
                has_file: false,
                download_url: null,
            })),
            items: [
                { id: 1, type: 'course' as const, title: mockCourses[0].title, url: `/courses/${mockCourses[0].slug}`, image: mockCourses[0].thumbnail },
                { id: 2, type: 'product' as const, title: mockProducts[0].title, url: `/shop/${mockProducts[0].slug}`, image: mockProducts[0].image },
            ],
            code: 'ROSHD-PREVIEW',
            invite_url: '/curriculum-roadmap',
            count: 0,
            reward_percent: 0,
            referrals: [],
            notifications: { data: [], links: [] },
            recommendations: mockCourses.slice(1).map((c) => ({ ...c, type: 'course' as const })),
        };
    }

    if (component === 'Admin/Dashboard' || component.startsWith('Admin/')) {
        if (component === 'Admin/Courses/Index') {
            return {
                ...base,
                courses: {
                    data: mockCourses.map((c) => ({
                        id: c.id,
                        title: c.title,
                        slug: c.slug,
                        level: c.is_vip ? 'advanced' : 'intermediate',
                        price: c.price,
                        discount_price: c.discount_price,
                        is_published: true,
                        is_featured: true,
                        is_in_person: Boolean(c.is_vip),
                        is_vip: Boolean(c.is_vip),
                        students_count: c.students_count,
                        instructor: { user: { name: c.instructor?.name ?? 'دکتر علیرضا بیدی' } },
                        category: { name: c.category },
                    })),
                    links: [],
                    total: mockCourses.length,
                },
                filters: { search: '', status: '' },
            };
        }

        if (component === 'Admin/Courses/Form') {
            const match = cleanPath.match(/\/admin\/courses\/([^/]+)\/edit/);
            const courseId = match ? Number(match[1]) : null;
            const found = courseId ? mockCourses.find((c) => c.id === courseId) || mockCourses[0] : null;
            return {
                ...base,
                course: found
                    ? {
                          id: found.id,
                          title: found.title,
                          subtitle: found.summary,
                          slug: found.slug,
                          description: found.description,
                          level: found.is_vip ? 'advanced' : 'intermediate',
                          price: found.price,
                          discount_price: found.discount_price,
                          duration_minutes: 2400,
                          thumbnail: found.thumbnail,
                          trailer_url: '',
                          instructor_id: 1,
                          category_id: 1,
                          certificate_enabled: true,
                          is_published: true,
                          is_featured: true,
                          is_in_person: Boolean(found.is_vip),
                          location: mockVipFlagshipDefaults.in_person_location,
                          schedule: [
                              { day: 'سه‌شنبه', time: '۱۷:۰۰ تا ۱۹:۰۰', label: 'کارگاه حضوری VIP' },
                              { day: 'پنج‌شنبه', time: '۱۸:۳۰ تا ۲۰:۰۰', label: 'کلاس آنلاین VIP' },
                          ],
                          max_students: mockVipFlagshipDefaults.capacity,
                          in_person_description: mockVipFlagshipDefaults.description,
                          seo: {
                              title: found.title,
                              description: found.summary,
                              keywords: 'طراحی آینده نوجوان، استعدادیابی، دوره VIP',
                          },
                      }
                    : null,
                categories: [
                    { id: 1, name: 'نوجوانان و والدین' },
                    { id: 2, name: 'استعدادیابی بزرگسالان' },
                    { id: 3, name: 'کوچینگ حرفه‌ای' },
                    { id: 4, name: 'کارآفرینی' },
                ],
                instructors: [
                    { id: 1, name: 'دکتر علیرضا بیدی', user: { name: 'دکتر علیرضا بیدی و ۴ مدرس تخصصی' } },
                    { id: 2, name: 'دکتر محمدرضا صادقی', user: { name: 'دکتر محمدرضا صادقی' } },
                    { id: 3, name: 'استاد سارا کریمی', user: { name: 'استاد سارا کریمی' } },
                    { id: 4, name: 'مهندس نیما رحیمی', user: { name: 'مهندس نیما رحیمی' } },
                ],
            };
        }

        if (component === 'Admin/Coaching/Index') {
            return {
                ...base,
                sessions: [],
            };
        }

        if (component === 'Admin/Talents/Index') {
            return {
                ...base,
                assessments: [],
            };
        }

        if (component === 'Admin/Crm/Dashboard') {
            return {
                ...base,
                stats: {
                    total: 0,
                    new_this_week: 0,
                    customers: 0,
                    registered: 0,
                    linked: 0,
                    conversion_rate: 0,
                    registration_rate: 0,
                    to_customer_rate: 0,
                },
                funnel: [
                    { key: 'new', count: 0, percent_of_total: 0, conversion_from_previous: null },
                    { key: 'contacted', count: 0, percent_of_total: 0, conversion_from_previous: 0 },
                    { key: 'interested', count: 0, percent_of_total: 0, conversion_from_previous: 0 },
                    { key: 'consultation', count: 0, percent_of_total: 0, conversion_from_previous: 0 },
                    { key: 'registered', count: 0, percent_of_total: 0, conversion_from_previous: 0 },
                    { key: 'customer', count: 0, percent_of_total: 0, conversion_from_previous: 0 },
                ],
                campaigns: [],
                attention: {
                    stale: [],
                    follow_up: [],
                    consultation: [],
                },
                trend: [
                    { label: 'شنبه', new: 0, customers: 0 },
                    { label: 'یکشنبه', new: 0, customers: 0 },
                    { label: 'دوشنبه', new: 0, customers: 0 },
                    { label: 'سه‌شنبه', new: 0, customers: 0 },
                    { label: 'چهارشنبه', new: 0, customers: 0 },
                    { label: 'پنج‌شنبه', new: 0, customers: 0 },
                ],
                trend_totals: { new: 0, customers: 0 },
                activities: [],
            };
        }

        if (component === 'Admin/Users/Index') {
            const demoUsers = [
                {
                    id: 1,
                    name: 'دکتر علیرضا بیدی',
                    email: 'drbidi@roshd.ir',
                    phone: '09120000001',
                    is_active: true,
                    created_at: '—',
                    roles: ['super-admin', 'coach'],
                    enrollments_count: 0,
                    orders_count: 0,
                },
                {
                    id: 2,
                    name: 'مدرس پیش‌نمایش',
                    email: 'instructor@roshd.ir',
                    phone: '09122223344',
                    is_active: true,
                    created_at: '—',
                    roles: ['instructor'],
                    enrollments_count: 0,
                    orders_count: 0,
                },
                {
                    id: 3,
                    name: 'دانش‌آموز پیش‌نمایش',
                    email: 'student@roshd.ir',
                    phone: '09123456789',
                    is_active: true,
                    created_at: '—',
                    roles: ['student'],
                    enrollments_count: 1,
                    orders_count: 0,
                },
                {
                    id: 4,
                    name: 'والد پیش‌نمایش',
                    email: 'parent@roshd.ir',
                    phone: '09358889900',
                    is_active: true,
                    created_at: '—',
                    roles: ['parent'],
                    enrollments_count: 0,
                    orders_count: 0,
                },
            ];
            return {
                ...base,
                users: {
                    data: demoUsers,
                    links: [],
                    total: demoUsers.length,
                },
                roleOptions: [
                    { value: 'super-admin', label: 'مدیر ارشد' },
                    { value: 'admin', label: 'مدیر اجرایی' },
                    { value: 'instructor', label: 'مدرس' },
                    { value: 'coach', label: 'کوچ' },
                    { value: 'student', label: 'دانش‌آموز' },
                    { value: 'parent', label: 'والد' },
                ],
                summary: {
                    total: demoUsers.length,
                    active: demoUsers.filter((u) => u.is_active).length,
                    staff: demoUsers.filter((u) => u.roles.some((r) => ['super-admin', 'admin', 'instructor', 'coach'].includes(r))).length,
                },
                roles: ['super-admin', 'admin', 'instructor', 'coach', 'student', 'parent'],
                filters: { search: '', role: '', status: '' },
            };
        }

        if (component === 'Admin/Reports/Index') {
            return {
                ...base,
                summary: {
                    orders: 0,
                    paid_orders: 0,
                    refunded_orders: 0,
                    pending_refunds: 0,
                    revenue: 0,
                    refunded_amount: 0,
                    enrollments: 0,
                    sessions: 0,
                    users: 0,
                },
                exports: [
                    { key: 'orders', title: 'خروجی سفارش‌ها و تراکنش‌ها', href: '/admin/reports/orders.csv' },
                    { key: 'payments', title: 'خروجی پرداخت‌ها و درگاه', href: '/admin/reports/payments.csv' },
                    { key: 'enrollments', title: 'خروجی ثبت‌نام‌های دوره‌ها', href: '/admin/reports/enrollments.csv' },
                    { key: 'sessions', title: 'خروجی جلسات کوچینگ', href: '/admin/reports/sessions.csv' },
                    { key: 'users', title: 'خروجی کاربران و مراجعین', href: '/admin/reports/users.csv' },
                ],
                pending_refunds: [],
            };
        }

        if (component === 'Admin/Persline/Index') {
            return {
                ...base,
                forms: { data: [], links: [], total: 0 },
                types: {
                    ads: { label: 'تبلیغات و کمپین', short_label: 'تبلیغات', description: 'مناسب لندینگ‌پیج‌ها و لینک بیو' },
                    eitaa: { label: 'کانال ایتا', short_label: 'ایتا', description: 'لینک سریع برای اعضای کانال ایتا' },
                    warm_lead: { label: 'لید گرم و آزمون', short_label: 'لید گرم', description: 'فرم‌های استعدادیابی چندمرحله‌ای' },
                },
            };
        }

        if (component === 'Admin/Surveys/Index') {
            return {
                ...base,
                surveys: { data: [], links: [], total: 0 },
            };
        }

        if (component === 'Admin/Quizzes/Index') {
            return {
                ...base,
                quizzes: { data: [], links: [], total: 0 },
                filters: { search: '' },
            };
        }

        if (component === 'Admin/Assignments/Index') {
            return {
                ...base,
                assignments: { data: [], links: [], total: 0 },
                filters: { search: '' },
            };
        }

        if (component === 'Admin/Certificates/Index') {
            return {
                ...base,
                certificates: { data: [], links: [], total: 0 },
                filters: { search: '' },
            };
        }

        if (component === 'Admin/Leads/Index') {
            return {
                ...base,
                leads: { data: [], links: [], total: 0 },
                stats: {
                    total: 0,
                    new: 0,
                    contact_needed: 0,
                    consultation_booked: 0,
                    registered: 0,
                    archived: 0,
                    landing_discovery: 0,
                },
                conversionFunnel: [
                    { key: 'leads', label: 'کل سرنخ‌های ذخیره‌شده', hint: 'داده‌های ثبت‌شده در سیستم', count: 0, percent_of_first: 0, conversion_from_previous: null },
                    { key: 'landing', label: 'لیدهای فرم لندینگ والدین', hint: 'منبع: landing_discovery', count: 0, percent_of_first: 0, conversion_from_previous: 0 },
                    { key: 'consultation', label: 'مشاوره رزروشده', hint: 'درخواست گفت‌وگوی اولیه', count: 0, percent_of_first: 0, conversion_from_previous: 0 },
                    { key: 'purchases', label: 'ثبت‌نام‌شده', hint: 'تبدیل‌شده به دانش‌پذیر', count: 0, percent_of_first: 0, conversion_from_previous: 0 },
                ],
                funnelRange: 30,
                canUpdate: true,
                canDelete: true,
                filters: { search: '', status: '', sort: 'recent' },
            };
        }

        if (component === 'Admin/Content/Index') {
            const resource = cleanPath.split('/')[3] || 'services';
            return {
                ...base,
                resource,
                resourceTitle: resource === 'coaching' ? 'جلسات مشاوره و کوچینگ' : resource === 'services' ? 'خدمات مرکز رشد' : resource === 'students' ? 'پرونده دانش‌آموزان' : resource === 'products' ? 'محصولات' : resource === 'podcasts' ? 'پادکست‌ها' : resource === 'orders' ? 'سفارش‌ها' : resource === 'coupons' ? 'کدهای تخفیف' : resource === 'blog' ? 'مقالات وبلاگ' : resource === 'events' ? 'رویدادها' : resource === 'testimonials' ? 'نظرات' : 'محتوای سیستم',
                singularTitle: resource === 'coaching' ? 'جلسه کوچینگ' : resource === 'services' ? 'خدمت' : 'محتوا',
                fields: [
                    { name: 'title', label: 'عنوان', type: 'text' },
                    { name: 'status', label: 'وضعیت', type: 'select', options: { published: 'منتشرشده', draft: 'پیش‌نویس' } },
                    { name: 'created_at', label: 'تاریخ ایجاد', type: 'text' },
                ],
                items: { data: [], links: [], total: 0 },
                filters: { search: '' },
                filterFields: [],
                canCreate: true,
                canUpdate: true,
                canDelete: true,
            };
        }

        if (component.startsWith('Admin/Settings')) {
            return {
                ...base,
                settings: mockAdminSettings,
                health: {
                    configured: false,
                    enabled: false,
                    webhook_url: 'https://drbidi.ir/api/instagram/webhook',
                    graph_version: 'v25.0',
                    account: null,
                },
            };
        }

        if (component === 'Admin/Eitaa/Dashboard') {
            return {
                ...base,
                bot: { id: 1, name: 'ربات اطلاع‌رسانی مرکز رشد', username: 'markazbidi_bot', status: 'not_configured', test_mode: true },
                stats: { bots: 0, targets: 0, messages_out: 0, sent: 0, failed: 0, campaigns_active: 0, templates: 0, keywords: 0 },
                daily: [
                    { day: 'شنبه', sent: 0, failed: 0, inbound: 0 },
                    { day: 'یکشنبه', sent: 0, failed: 0, inbound: 0 },
                    { day: 'دوشنبه', sent: 0, failed: 0, inbound: 0 },
                ],
                campaigns: [],
                range: 7,
            };
        }

        if (component === 'Admin/Eitaa/Bots') {
            return {
                ...base,
                bots: [],
                legacy: { token_configured: false, channel_id: '@markazbidi' },
            };
        }

        if (component === 'Admin/Eitaa/Send') {
            return {
                ...base,
                bots: [],
                targets: [],
                templates: [],
            };
        }

        if (component === 'Admin/Eitaa/Campaigns') {
            return {
                ...base,
                campaigns: [],
                bots: [],
                templates: [],
                targets: [],
            };
        }

        if (component === 'Admin/Eitaa/Targets') {
            return {
                ...base,
                targets: { data: [], links: [], total: 0 },
                bots: [],
                filters: { search: '' },
            };
        }

        if (component === 'Admin/Eitaa/Templates') {
            return {
                ...base,
                templates: [],
            };
        }

        if (component === 'Admin/Eitaa/Keywords') {
            return {
                ...base,
                keywords: [],
                bots: [],
            };
        }

        if (component === 'Admin/Eitaa/Conversations') {
            return {
                ...base,
                conversations: { data: [], links: [], total: 0 },
                inboundSupported: false,
            };
        }

        if (component === 'Admin/Eitaa/Reports') {
            return {
                ...base,
                range: 7,
                summary: { sent: 0, failed: 0, failure_rate: 0, campaigns: 0, completed_campaigns: 0, by_category: { network: 0, rate_limit: 0, unknown: 0 } },
                daily: [
                    { day: 'شنبه', sent: 0, failed: 0, inbound: 0 },
                    { day: 'یکشنبه', sent: 0, failed: 0, inbound: 0 },
                    { day: 'دوشنبه', sent: 0, failed: 0, inbound: 0 },
                ],
                campaignStats: [],
            };
        }

        if (component === 'Admin/Eitaa/Logs') {
            return {
                ...base,
                logs: { data: [], links: [], total: 0 },
                filters: { level: '', event: '' },
            };
        }

        if (component === 'Admin/Eitaa/Notifications') {
            return {
                ...base,
                notifications: [],
            };
        }

        if (component === 'Admin/Eitaa/Settings') {
            return {
                ...base,
                webhookUrl: 'https://drbidi.ir/api/eitaa/webhook',
                inboundSupported: false,
                queueConnection: 'database',
            };
        }

        if (component === 'Admin/Eitaa/Ai') {
            return {
                ...base,
                ai: {
                    enabled: false,
                    provider: 'openai',
                    base_url: 'https://api.openai.com/v1',
                    model: '',
                    temperature: 0.7,
                    max_tokens: 500,
                    system_prompt: '',
                    has_key: false,
                },
            };
        }

        if (component === 'Admin/Instagram/Index') {
            return {
                ...base,
                conversations: { data: [], links: [], total: 0 },
                filters: { channel: '', status: '', search: '' },
                stats: { total: 0, open: 0, unread: 0, messages: 0, configured: false },
            };
        }

        if (component === 'Admin/Instagram/Show') {
            return {
                ...base,
                conversation: {
                    id: 1,
                    channel: 'dm',
                    participant_id: 'preview',
                    participant_username: 'preview',
                    status: 'open',
                    lead: null,
                    assignee: null,
                    messages: [],
                },
                admins: [{ id: 1, name: 'دکتر علیرضا بیدی' }],
            };
        }

        if (component === 'Admin/Instagram/Automations') {
            return {
                ...base,
                automations: [],
                runs: [],
            };
        }

        if (component === 'Admin/Instagram/Templates') {
            return {
                ...base,
                templates: [],
            };
        }

        if (component === 'Admin/Instagram/Analytics') {
            return {
                ...base,
                summary: { conversations: 0, messages: 0, inbound: 0, leads: 0, automation_runs: 0 },
                byChannel: { dm: 0, comment: 0 },
                byDay: [],
            };
        }

        if (component === 'Admin/Instagram/Media') {
            return {
                ...base,
                media: { data: [], links: [], total: 0 },
                configured: false,
            };
        }

        if (component === 'Admin/Instagram/Webhooks') {
            return {
                ...base,
                events: { data: [], links: [], total: 0 },
            };
        }

        if (component === 'Admin/Marketing/Index') {
            return {
                ...base,
                campaigns: { data: [], links: [], total: 0 },
                stats: { total: 0, active: 0, running: 0, sent: 0, runs: 0 },
                audienceCounts: { all_users: 0, leads: 0, students: 0, parents: 0, customers: 0, inactive_users: 0 },
                options: {
                    channels: { sms: 'پیامک', email: 'ایمیل', in_app: 'داخل پنل' },
                    triggers: { manual: 'اجرای دستی', lead_created: 'ثبت لید جدید', course_purchased: 'خرید دوره', inactive_user: 'کاربر غیرفعال' },
                    audiences: { all_users: 'همه کاربران', leads: 'لیدها', students: 'دانش‌آموزان', parents: 'والدین', customers: 'مشتریان', inactive_users: 'کاربران غیرفعال' },
                    statuses: { draft: 'پیش‌نویس', active: 'فعال', paused: 'متوقف', running: 'در حال اجرا' },
                },
            };
        }

        if (component === 'Admin/Marketing/Form') {
            return {
                ...base,
                campaign: null,
                options: {
                    channels: { sms: 'پیامک', email: 'ایمیل', in_app: 'داخل پنل' },
                    triggers: { manual: 'اجرای دستی', lead_created: 'ثبت لید جدید', course_purchased: 'خرید دوره', inactive_user: 'کاربر غیرفعال' },
                    audiences: { all_users: 'همه کاربران', leads: 'لیدها', students: 'دانش‌آموزان', parents: 'والدین', customers: 'مشتریان', inactive_users: 'کاربران غیرفعال' },
                    statuses: { draft: 'پیش‌نویس', active: 'فعال', paused: 'متوقف', running: 'در حال اجرا' },
                },
                audienceCounts: { all_users: 0, leads: 0, students: 0, parents: 0, customers: 0, inactive_users: 0 },
            };
        }

        if (component === 'Admin/Marketing/BulkSms') {
            return {
                ...base,
                smsEnabled: false,
                stats: { totalSent: 0 },
            };
        }

        if (component === 'Admin/Marketing/BulkSmsReports') {
            return {
                ...base,
                runs: { data: [], links: [], total: 0 },
                selectedRun: null,
                stats: { runs: 0, sent: 0, failed: 0, recipients: 0 },
                filters: { status: '' },
            };
        }

        if (component === 'Admin/SitePages/Index') {
            return {
                ...base,
                pages: [
                    { key: 'home', label: 'صفحه اصلی', path: '/', icon: 'House', field_count: 9 },
                    { key: 'courses', label: 'دوره‌ها و کارگاه‌ها', path: '/courses', icon: 'BookOpen', field_count: 6 },
                    { key: 'coaching', label: 'کوچینگ و استعدادیابی', path: '/coaching', icon: 'GraduationCap', field_count: 7 },
                    { key: 'shop', label: 'فروشگاه محصولات', path: '/shop', icon: 'ShoppingBag', field_count: 5 },
                    { key: 'about', label: 'درباره مرکز رشد', path: '/about', icon: 'HeartHandshake', field_count: 6 },
                    { key: 'contact', label: 'تماس با ما', path: '/contact', icon: 'Phone', field_count: 5 },
                    { key: 'blog', label: 'وبلاگ و مقالات', path: '/blog', icon: 'Newspaper', field_count: 4 },
                ],
            };
        }

        if (component === 'Admin/SitePages/Edit') {
            return {
                ...base,
                page: {
                    key: 'home',
                    label: 'صفحه اصلی',
                    path: '/',
                    fields: {
                        title: { label: 'عنوان صفحه اصلی', type: 'text', value: 'مرکز رشد و کارآفرینی دکتر بیدی' },
                        subtitle: { label: 'زیرعنوان اصلی', type: 'textarea', value: 'مسیر استعدادیابی، کوچینگ و طراحی آینده نوجوان' },
                        cta_primary: { label: 'عنوان دکمه اقدام اولیه', type: 'text', value: 'شروع استعدادیابی آنلاین' },
                        cta_secondary: { label: 'عنوان دکمه دوم', type: 'text', value: 'مشاهده دوره‌ها و خدمات' },
                    },
                },
            };
        }

        if (component === 'Admin/Access/Index') {
            return {
                ...base,
                roles: [
                    { id: 1, name: 'super-admin', label: 'مدیر ارشد', description: 'دسترسی کامل مدیریتی به تمام تنظیمات و بخش‌ها', users_count: 1, permissions: ['view users', 'update settings', 'view crm', 'manage access', 'view coaching', 'view talents'] },
                    { id: 2, name: 'admin', label: 'مدیر اجرایی', description: 'مدیریت محتوا، دوره‌ها و پیگیری لیدها', users_count: 0, permissions: ['view users', 'view crm', 'view courses', 'view coaching'] },
                    { id: 3, name: 'coach', label: 'کوچ و مشاور استعدادیابی', description: 'مدیریت جلسات مشاوره و پرونده‌های استعدادیابی', users_count: 0, permissions: ['view coaching', 'view talents', 'view crm'] },
                    { id: 4, name: 'instructor', label: 'مدرس', description: 'مشاهده دوره‌ها، تکالیف و آزمون‌ها', users_count: 0, permissions: ['view courses', 'view assignments', 'view quizzes'] },
                ],
                permissionGroups: {
                    users: [{ id: 1, name: 'view users', label: 'مشاهده کاربران' }, { id: 2, name: 'create users', label: 'ایجاد کاربر' }],
                    settings: [{ id: 3, name: 'update settings', label: 'ویرایش تنظیمات' }],
                    crm: [{ id: 4, name: 'view crm', label: 'مشاهده CRM' }],
                    coaching: [{ id: 5, name: 'view coaching', label: 'مشاهده کوچینگ' }],
                    talents: [{ id: 6, name: 'view talents', label: 'مشاهده استعدادیابی' }],
                },
                userOptions: [{ id: 1, name: 'دکتر علیرضا بیدی', email: 'bidi@roshd.ir' }],
                canUpdate: true,
            };
        }

        if (component === 'Admin/SupportChat') {
            return {
                ...base,
                conversations: [],
            };
        }

        if (component === 'Admin/TicketShow') {
            return {
                ...base,
                ticket: { id: 1, subject: 'پشتیبانی پیش‌نمایش', status: 'open', priority: 'normal', user: 'کاربر پیش‌نمایش', created_at: '—' },
                messages: [],
            };
        }

        if (component === 'Admin/Media/Index') {
            return {
                ...base,
                items: {
                    data: [
                        { id: 1, name: 'بنر دوره جامع طراحی آینده', file_name: 'banner-vip.jpg', url_path: '/images/hero-teen.png', type: 'image', size: 245000, collection: 'banners', version: 1, versions: [] },
                        { id: 2, name: 'لوگوی رسمی مرکز رشد', file_name: 'brand-logo.png', url_path: '/images/brand-logo.png', type: 'image', size: 68000, collection: 'branding', version: 2, versions: [] },
                    ],
                    links: [],
                    total: 2,
                },
                filters: { search: '', type: '' },
                canCreate: true,
                canUpdate: true,
                canDelete: true,
            };
        }

        if (component === 'Admin/AuditLogs/Index') {
            return {
                ...base,
                logs: { data: [], total: 0, links: [] },
                filters: { search: '' },
            };
        }

        if (component === 'Admin/Quizzes/Form') {
            return {
                ...base,
                quiz: null,
                lessons: [
                    { id: 1, label: 'مرحله ۱: من کی هستم؟ (فاز ۱)' },
                    { id: 2, label: 'مرحله ۲: من می‌توانم (فاز ۲)' },
                ],
                questionTypes: { single: 'یک گزینه‌ای', multiple: 'چند گزینه‌ای', true_false: 'درست / نادرست' },
            };
        }

        if (component === 'Admin/Assignments/Form') {
            return {
                ...base,
                assignment: null,
                lessons: [
                    { id: 1, label: 'مرحله ۱: من کی هستم؟ (فاز ۱)' },
                    { id: 2, label: 'مرحله ۲: من می‌توانم (فاز ۲)' },
                ],
            };
        }

        if (component === 'Admin/Assignments/Submissions') {
            return {
                ...base,
                assignment: {
                    id: 1,
                    title: 'تکلیف مرحله ۱: پروفایل خودشناسی',
                    description: 'تمرین مرحله ۱ از برنامه ۱۲ مرحله‌ای رشد.',
                    lesson: { id: 1, title: 'مرحله ۱' },
                    course: { id: 1, title: mockCourses[0].title },
                    max_score: 100,
                    due_days: 7,
                    submissions_count: 0,
                    graded_count: 0,
                    pending_count: 0,
                },
                submissions: { data: [], links: [], total: 0 },
                filters: { status: '', search: '' },
            };
        }

        if (component === 'Admin/Persline/Form') {
            return {
                ...base,
                form: null,
                types: {
                    ads: { label: 'تبلیغات و کمپین', short_label: 'تبلیغات', description: 'لندینگ پیج و بیو اینستاگرام' },
                    eitaa: { label: 'کانال ایتا', short_label: 'ایتا', description: 'اعضای کانال ایتا' },
                    warm_lead: { label: 'لید گرم و استعدادیابی', short_label: 'لید گرم', description: 'فرم‌های استعدادیابی' },
                },
                questionTypes: { single: 'یک گزینه‌ای', multiple: 'چند گزینه‌ای', text: 'پاسخ کوتاه', textarea: 'پاسخ تشریحی' },
                templates: {},
                selectedTemplate: null,
            };
        }

        if (component === 'Admin/Surveys/Form') {
            return {
                ...base,
                survey: null,
                questionTypes: { single: 'یک گزینه‌ای', multiple: 'چند گزینه‌ای', text: 'پاسخ کوتاه', textarea: 'پاسخ تشریحی', number: 'عدد', rating: 'امتیاز ۱ تا ۵', yes_no: 'بله / خیر' },
            };
        }

        if (component === 'Admin/Surveys/Responses') {
            return {
                ...base,
                kind: 'survey',
                survey: { title: 'نظرسنجی مسیر رشد', share_token: 'talent-survey-1', status: 'published', questions_count: 0, responses_count: 0, completed_responses_count: 0 },
                questions: [],
                responses: { data: [], links: [], total: 0, from: 0, to: 0 },
                summary: { total: 0, completed: 0, registered: 0, in_progress: 0, questions: [] },
                filters: { status: '', q: '' },
            };
        }

        return {
            ...base,
            stats: {
                users: 0,
                students: 0,
                instructors: 0,
                coaches: 0,
                courses: mockCourses.length,
                products: mockProducts.length,
                leads: 0,
                sessions: 0,
                revenue: 0,
                orders: 0,
                activeUsers: 0,
                newLeads: 0,
            },
            revenueSeries: [],
            registrationsSeries: [],
            leadFunnel: [
                { status: 'new', count: 0 },
                { status: 'contacted', count: 0 },
                { status: 'consultation', count: 0 },
                { status: 'registered', count: 0 },
                { status: 'customer', count: 0 },
            ],
        };
    }

    return {
        ...base,
        stats: mockStats,
        featuredCourses: mockCourses,
        courses: mockCourses,
        services: mockServicesList,
        testimonials: mockTestimonialsList,
        events: mockEvents,
        books: bookProducts.map((b) => ({
            id: b.id,
            title: b.title,
            slug: b.slug,
            type: 'book',
            image: b.image,
            price: b.price,
            discount_price: b.discount_price,
            author: b.author,
            pages: 184,
        })),
        podcast: {
            id: podcastProduct.id,
            title: podcastProduct.title,
            slug: podcastProduct.slug,
            type: 'podcast',
            image: podcastProduct.image,
            price: podcastProduct.price,
            discount_price: podcastProduct.discount_price,
            author: podcastProduct.author,
            episodes: podcastProduct.chaptersOrEpisodes.map((ep) => ({
                id: ep.id,
                title: ep.title,
                duration_seconds: 1480,
                is_free: ep.isFreeSample,
            })),
        },
        featuredProducts: mockProducts,
        products: mockProducts,
        posts: mockBlogPosts,
        latestPosts: mockBlogPosts,
    };
}
