export const siteShellDefaults = {
    mockSite: {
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
    },
    mockMenus: {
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
    },
    mockStats: [] as Array<{ label: string; value: number; suffix: string }>,
};

export const { mockSite, mockMenus, mockStats } = siteShellDefaults;
