export type ProgramPhaseNumber = 1 | 2 | 3 | 4 | 5 | 6;

export type AttendanceStatus =
    | 'present_in_person'
    | 'present_online'
    | 'late'
    | 'absent';

export type StageProgressStatus = 'not_started' | 'in_progress' | 'completed';

export type SessionMode = 'in_person' | 'webinar' | 'seminar';

export interface CurriculumPhase {
    number: ProgramPhaseNumber;
    title: string;
    description: string;
}

export interface StageSession {
    id: number;
    stageNumber: number;
    title: string;
    mode: SessionMode;
    dateLabel: string;
    isoDate: string;
    timeLabel: string;
    durationMinutes: number;
    locationOrPlatform: string;
    joinUrl: string;
    isDemoUrl: true;
    recordingUrl?: string | null;
    isDemoRecord?: boolean;
    instructorName: string;
    isDemoData: true;
}

export interface StageActivity {
    id: number;
    stageNumber: number;
    title: string;
    description: string;
    estimatedMinutes: number;
    isDemoData: true;
}

export interface AttachmentMetadata {
    title: string;
    fileName: string;
    fileSizeKb: number;
    mimeType: string;
    isDemoAttachment: true;
}

export interface StageAssignment {
    id: number;
    stageNumber: number;
    title: string;
    description: string;
    dueDateLabel: string;
    dueIsoDate: string;
    maxScore: number;
    attachmentMeta: AttachmentMetadata;
    isDemoData: true;
}

export interface StageQuizQuestion {
    id: number;
    question: string;
    options: string[];
    correctIndex: number;
    score: number;
}

export interface StageQuiz {
    id: number;
    stageNumber: number;
    title: string;
    description: string;
    passingScore: number;
    timeLimitMinutes: number;
    questions: StageQuizQuestion[];
    isDemoData: true;
}

export interface CurriculumStage {
    id: number;
    stageNumber: number;
    phaseNumber: ProgramPhaseNumber;
    phaseTitle: string;
    title: string;
    goal: string;
    deliverable: string;
    sessions: StageSession[];
    activities: StageActivity[];
    assignment: StageAssignment;
    quiz: StageQuiz;
    isDemoData: true;
}

export interface StageWithProgress extends CurriculumStage {
    completedUnits: number;
    totalUnits: number;
    progressPercent: number;
    status: StageProgressStatus;
    sessionCompleted: boolean;
    activityCompleted: boolean;
    assignmentSubmitted: boolean;
    assignmentScore: number | null;
    assignmentFeedback: string | null;
    quizPassed: boolean;
    quizScore: number | null;
}

export interface StudentProgressSnapshot {
    completedSessionIds: number[];
    completedActivityIds: number[];
    submittedAssignmentIds: number[];
    passedQuizIds: number[];
    assignmentScores?: Record<number, { score: number | null; feedback: string | null; status: string }>;
    quizScores?: Record<number, { score: number; passed: boolean }>;
}

export interface AttendanceRecord {
    id: number;
    studentId: number;
    eventId?: number | null;
    stageNumber?: number | null;
    sessionTitle: string;
    dateLabel: string;
    status: AttendanceStatus;
    note?: string | null;
    markedBy?: string | null;
    updatedAt?: string | null;
    isDemoData?: boolean;
}

export interface AttendanceSummary {
    total: number;
    present_in_person: number;
    present_online: number;
    late: number;
    absent: number;
    attendanceRate: number;
}

export type UnifiedScheduleType =
    | 'in_person_class'
    | 'webinar'
    | 'seminar'
    | 'assignment_deadline'
    | 'coaching';

export interface UnifiedScheduleItem {
    id: string;
    type: UnifiedScheduleType;
    typeLabel: string;
    title: string;
    subtitle: string;
    dateLabel: string;
    isoDate: string;
    timeLabel: string;
    locationOrPlatform: string;
    actionUrl?: string | null;
    isDemoUrl: boolean;
    recordingUrl?: string | null;
    statusLabel: string;
    stageNumber?: number;
    isDemoData: boolean;
}

export const PROGRAM_AGE_RANGE = '۱۳ تا ۲۰ سال';

export const ATTENDANCE_STATUS_META: Record<
    AttendanceStatus,
    { label: string; labelFa: string; shortLabel: string; tone: 'emerald' | 'sky' | 'amber' | 'rose'; badgeClass: string }
> = {
    present_in_person: {
        label: 'حاضر حضوری',
        labelFa: 'حاضر حضوری',
        shortLabel: 'حضوری',
        tone: 'emerald',
        badgeClass: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
    },
    present_online: {
        label: 'حاضر آنلاین',
        labelFa: 'حاضر آنلاین',
        shortLabel: 'آنلاین',
        tone: 'sky',
        badgeClass: 'bg-sky-100 text-sky-800 border border-sky-200',
    },
    late: {
        label: 'تأخیر',
        labelFa: 'تأخیر',
        shortLabel: 'تأخیر',
        tone: 'amber',
        badgeClass: 'bg-amber-100 text-amber-900 border border-amber-200',
    },
    absent: {
        label: 'غایب',
        labelFa: 'غایب',
        shortLabel: 'غایب',
        tone: 'rose',
        badgeClass: 'bg-rose-100 text-rose-800 border border-rose-200',
    },
};

export const CURRICULUM_PHASES: CurriculumPhase[] = [
    {
        number: 1,
        title: 'خودشناسی و کشف استعداد',
        description: 'شناخت ارزش‌ها، تیپ شخصیتی، علایق و هوش‌های چندگانه نوجوانان ۱۳ تا ۲۰ سال',
    },
    {
        number: 2,
        title: 'عزت‌نفس، ذهنیت رشد، نظم و مدیریت شخصی',
        description: 'تقویت باور «من می‌توانم»، مدیریت زمان، عادت‌سازی و برنامه‌ریزی شخصی',
    },
    {
        number: 3,
        title: 'ارتباطات، فن بیان، ارائه و مهارت‌های انسانی',
        description: 'گوش دادن فعال، سخنرانی مؤثر، حل مسئله و همکاری تیمی',
    },
    {
        number: 4,
        title: 'سواد دیجیتال، رسانه، امنیت و هوش مصنوعی',
        description: 'استفاده مسئولانه، ایمن و خلاقانه از ابزارهای دیجیتال و هوش مصنوعی',
    },
    {
        number: 5,
        title: 'برند شخصی، تولید محتوا و ساخت نمونه‌کار',
        description: 'کشف مسیر تحصیلی و شغلی و ساخت پورتفولیوی واقعی مهارت‌ها',
    },
    {
        number: 6,
        title: 'کشف مسئله، محصول، بازاریابی، فروش اخلاقی و پروژه کارآفرینانه',
        description: 'تبدیل دغدغه واقعی به راه‌حل آزمایشی، اجرای پروژه کارآفرینی و ترسیم پرونده آینده',
    },
];

const STAGE_SPECS: Array<{
    stageNumber: number;
    phaseNumber: ProgramPhaseNumber;
    title: string;
    goal: string;
    deliverable: string;
    mode: SessionMode;
    dateLabel: string;
    isoDate: string;
    timeLabel: string;
    location: string;
    instructor: string;
    activityTitle: string;
    assignmentTitle: string;
    quizQuestion: string;
    quizOptions: string[];
}> = [
    {
        stageNumber: 1,
        phaseNumber: 1,
        title: 'من کی هستم؟',
        goal: 'شناخت ارزش‌های فردی، ویژگی‌های شخصیتی و استعدادهای پایه نوجوان',
        deliverable: 'پروفایل خودشناسی کامل',
        mode: 'in_person',
        dateLabel: 'به‌زودی اعلام می‌شود',
        isoDate: '',
        timeLabel: 'زمان‌بندی دوره به‌زودی اعلام می‌شود',
        location: 'سالن کارگاه مرکز رشد · کلاس حضوری',
        instructor: 'مدرس / کوچ دوره (تعیین‌نشده)',
        activityTitle: 'تمرین جدول ارزش‌ها و نقاط قوت روزمره',
        assignmentTitle: 'نگارش پروفایل خودشناسی و ۵ استعداد کلیدی',
        quizQuestion: 'هدف اصلی مرحله «من کی هستم؟» در دوره یک‌ساله چیست؟',
        quizOptions: [
            'کشف ارزش‌ها، علایق و استعدادهای پایه برای انتخاب آگاهانه مسیر',
            'حفظ کردن مطالب کتاب درسی بدون شناخت علایق شخصی',
            'انتخاب شغل صرفاً بر اساس نظر دیگران',
        ],
    },
    {
        stageNumber: 2,
        phaseNumber: 2,
        title: 'من می‌توانم',
        goal: 'پرورش ذهنیت رشد، عبور از ترس اشتباه و تقویت عزت‌نفس عملی',
        deliverable: 'دفترچه شواهد موفقیت و ذهنیت رشد',
        mode: 'webinar',
        dateLabel: 'به‌زودی اعلام می‌شود',
        isoDate: '',
        timeLabel: 'زمان‌بندی دوره به‌زودی اعلام می‌شود',
        location: 'اتاق وبینار آنلاین مرکز رشد',
        instructor: 'مدرس / کوچ دوره (تعیین‌نشده)',
        activityTitle: 'چالش تبدیل گفتگوی درونی منفی به جمله رشد',
        assignmentTitle: 'تدوین دفترچه شواهد موفقیت و ذهنیت رشد',
        quizQuestion: 'در ذهنیت رشد، مواجهه با یک شکست یا خطای کوچک نشانه چیست؟',
        quizOptions: [
            'فرصت تمرین، دریافت بازخورد و ارتقای مهارت',
            'پایان توانمندی و توقف یادگیری',
            'نیاز به پنهان کردن اشتباه از مربی',
        ],
    },
    {
        stageNumber: 3,
        phaseNumber: 2,
        title: 'من خودم را مدیریت می‌کنم',
        goal: 'نظم شخصی، کنترل حواس‌پرتی و اجرای برنامه هفتگی متعادل و عادت ۲۱ روزه',
        deliverable: 'تقویم هفتگی متعادل و برنامه عادت ۲۱ روزه',
        mode: 'in_person',
        dateLabel: 'به‌زودی اعلام می‌شود',
        isoDate: '',
        timeLabel: 'زمان‌بندی دوره به‌زودی اعلام می‌شود',
        location: 'سالن کارگاه مرکز رشد · کلاس حضوری',
        instructor: 'مدرس / کوچ دوره (تعیین‌نشده)',
        activityTitle: 'ماتریس اولویت‌بندی کارهای مهم و فوری',
        assignmentTitle: 'طراحی برنامه هفتگی مطالعه، مهارت و استراحت',
        quizQuestion: 'بهترین معیار برای برنامه‌ریزی هفتگی نوجوان کدام است؟',
        quizOptions: [
            'تقسیم‌بندی واقع‌بینانه زمان میان درس، مهارت، خانواده و استراحت',
            'نوشتن فهرست ۳۰ کار روزانه بدون زمان‌بندی',
            'حذف کامل زمان استراحت و تفریح',
        ],
    },
    {
        stageNumber: 4,
        phaseNumber: 3,
        title: 'ارتباط با دیگران',
        goal: 'گوش دادن فعال، احترام متقابل، مرزبندی سالم و گفتگو با هم‌سالان و والدین',
        deliverable: 'ساختار ارائه ۳ دقیقه‌ای و فن بیان شفاف',
        mode: 'webinar',
        dateLabel: 'به‌زودی اعلام می‌شود',
        isoDate: '',
        timeLabel: 'زمان‌بندی دوره به‌زودی اعلام می‌شود',
        location: 'اتاق وبینار آنلاین مرکز رشد',
        instructor: 'مدرس / کوچ دوره (تعیین‌نشده)',
        activityTitle: 'تمرین گوش دادن فعال بدون قضاوت به مدت ۵ دقیقه',
        assignmentTitle: 'گزارش یک گفتگوی همدلانه و ساختار فن بیان شفاف',
        quizQuestion: 'نخستین گام در ارتباط مؤثر و همدلانه چیست؟',
        quizOptions: [
            'گوش دادن فعال و درک پیام طرف مقابل پیش از پاسخ‌دهی',
            'قطع کردن صحبت دیگران برای اثبات نظر خود',
            'پاسخ دادن صرفاً با پیامک کوتاه',
        ],
    },
    {
        stageNumber: 5,
        phaseNumber: 3,
        title: 'صدای من و ارائه',
        goal: 'ساختاردهی پیام، مدیریت استرس صحنه و ارائه ۳ دقیقه‌ای متقاعدکننده',
        deliverable: 'ارائه ۳ دقیقه‌ای ضبط‌شده یا حضوری با بازخورد مدرس',
        mode: 'in_person',
        dateLabel: 'به‌زودی اعلام می‌شود',
        isoDate: '',
        timeLabel: 'زمان‌بندی دوره به‌زودی اعلام می‌شود',
        location: 'سالن ارائه مرکز رشد · کارگاه حضوری فن بیان',
        instructor: 'مدرس / کوچ دوره (تعیین‌نشده)',
        activityTitle: 'تمرین شروع طوفانی ارائه در ۳۰ ثانیه نخست',
        assignmentTitle: 'متن ساختاریافته و اسلایدهای ارائه ۳ دقیقه‌ای',
        quizQuestion: 'ساختار استاندارد یک ارائه کوتاه و اثرگذار شامل چه بخش‌هایی است؟',
        quizOptions: [
            'شروع جذاب، پیام مرکزی با مثال روشن و جمع‌بندی دعوت‌به‌اقدام',
            'خواندن مستقیم متن طولانی از روی برگه',
            'شروع با عذرخواهی و پایان ناگهانی',
        ],
    },
    {
        stageNumber: 6,
        phaseNumber: 3,
        title: 'حل مسئله و کار تیمی',
        goal: 'تفکر تحلیلی، تقسیم نقش در تیم و حل تعارض‌های گروهی به‌صورت سازنده',
        deliverable: 'بوم تحلیل مسئله و تقسیم وظایف پروژه تیمی',
        mode: 'seminar',
        dateLabel: 'به‌زودی اعلام می‌شود',
        isoDate: '',
        timeLabel: 'زمان‌بندی دوره به‌زودی اعلام می‌شود',
        location: 'سمینار کارگاهی مرکز رشد (حضوری + پخش آنلاین)',
        instructor: 'مدرس / کوچ دوره (تعیین‌نشده)',
        activityTitle: 'شبیه‌سازی حل بحران در تیم ۴ نفره',
        assignmentTitle: 'مستندسازی تقسیم نقش‌ها و راه‌حل پیشنهادی تیم',
        quizQuestion: 'در یک تیم کارآمد، هنگام بروز اختلاف‌نظر چه رویکردی درست است؟',
        quizOptions: [
            'تمرکز بر داده، هدف مشترک تیم و انتخاب راه‌حل قابل آزمایش',
            'تحمیل نظر نفر اول بدون شنیدن ایده‌های دیگر',
            'کناره‌گیری از کار گروهی',
        ],
    },
    {
        stageNumber: 7,
        phaseNumber: 4,
        title: 'دنیای دیجیتال و هوش مصنوعی',
        goal: 'سواد رسانه، امنیت دیجیتال، تشخیص اخبار جعلی و کار مسئولانه با ابزارهای AI',
        deliverable: 'چک‌لیست امنیت دیجیتال شخصی و پرامپت‌نامه پژوهشی',
        mode: 'webinar',
        dateLabel: 'به‌زودی اعلام می‌شود',
        isoDate: '',
        timeLabel: 'زمان‌بندی دوره به‌زودی اعلام می‌شود',
        location: 'اتاق وبینار آنلاین مرکز رشد',
        instructor: 'مدرس / کوچ دوره (تعیین‌نشده)',
        activityTitle: 'ممیزی حریم خصوصی و راستی‌آزمایی ۳ محتوای آنلاین',
        assignmentTitle: 'طراحی راهنمای استفاده هوشمندانه و امن از AI در یادگیری',
        quizQuestion: 'مهم‌ترین اصل هنگام استفاده از هوش مصنوعی در پروژه‌های درسی چیست؟',
        quizOptions: [
            'حفظ حریم خصوصی، راستی‌آزمایی اطلاعات و استفاده به‌عنوان ابزار کمک‌فکری',
            'کپی کردن بدون بررسی خروجی مدل و ارسال نام و رمز عبور',
            'باور کردن تمام ادعاهای خروجی بدون منبع',
        ],
    },
    {
        stageNumber: 8,
        phaseNumber: 5,
        title: 'کشف مسیر تحصیلی و شغلی',
        goal: 'پیوند دادن استعدادها با مشاغل آینده و ساخت نمونه‌کار و هویت حرفه‌ای اولیه',
        deliverable: 'پورتفولیوی اولیه و نقشه مقایسه ۳ مسیر تحصیلی/شغلی',
        mode: 'in_person',
        dateLabel: 'به‌زودی اعلام می‌شود',
        isoDate: '',
        timeLabel: 'زمان‌بندی دوره به‌زودی اعلام می‌شود',
        location: 'سالن کارگاه مرکز رشد · کلاس حضوری',
        instructor: 'مدرس / کوچ دوره (تعیین‌نشده)',
        activityTitle: 'مصاحبه کوتاه یا پژوهش درباره یک شغل واقعی آینده',
        assignmentTitle: 'پرونده مقایسه ۳ مسیر تحصیلی/شغلی و نمونه‌کار اول',
        quizQuestion: 'هدف ساخت نمونه‌کار در بازه سنی ۱۳ تا ۲۰ سال چیست؟',
        quizOptions: [
            'نمایش توانمندی‌های واقعی و تجربه عملی پیش از ورود به بازار کار',
            'جایگزین کردن کامل تحصیلات رسمی',
            'جمع‌آوری مدارک بدون مهارت عملی',
        ],
    },
    {
        stageNumber: 9,
        phaseNumber: 6,
        title: 'کشف مسئله واقعی',
        goal: 'مشاهده محیط اطراف، مصاحبه با مخاطب واقعی و صورت‌بندی دقیق یک مسئله ارزشمند',
        deliverable: 'پرونده تعریف مسئله و خلاصه ۵ مصاحبه کشف نیاز',
        mode: 'webinar',
        dateLabel: 'به‌زودی اعلام می‌شود',
        isoDate: '',
        timeLabel: 'زمان‌بندی دوره به‌زودی اعلام می‌شود',
        location: 'اتاق وبینار آنلاین مرکز رشد',
        instructor: 'مدرس / کوچ دوره (تعیین‌نشده)',
        activityTitle: 'ثبت ۱۰ مشکل روزمره در مدرسه، محله یا خانواده',
        assignmentTitle: 'انتخاب یک مسئله واقعی و گزارش گفت‌وگو با ۵ کاربر',
        quizQuestion: 'پیش از ساخت محصول یا راه‌حل کارآفرینانه چه کاری باید انجام داد؟',
        quizOptions: [
            'گفتگو با افراد درگیر و اطمینان از واقعی و مهم بودن مسئله',
            'تولید انبوه محصول بدون پرسش از مخاطب',
            'کپی کردن اولین تبلیغ شبکه‌های اجتماعی',
        ],
    },
    {
        stageNumber: 10,
        phaseNumber: 6,
        title: 'خلق ارزش و محصول آزمایشی',
        goal: 'طراحی کمینه محصول پذیرفتنی (MVP) و دریافت بازخورد صادقانه از مخاطبان',
        deliverable: 'نسخه آزمایشی محصول/خدمت و جدول بازخورد کاربران',
        mode: 'in_person',
        dateLabel: 'به‌زودی اعلام می‌شود',
        isoDate: '',
        timeLabel: 'زمان‌بندی دوره به‌زودی اعلام می‌شود',
        location: 'کارگاه نمونه‌سازی مرکز رشد · کلاس حضوری',
        instructor: 'مدرس / کوچ دوره (تعیین‌نشده)',
        activityTitle: 'ساخت نمونه اولیه کاغذی یا دیجیتال در ۴۵ دقیقه',
        assignmentTitle: 'مستندسازی محصول آزمایشی و ۳ اصلاح بر اساس بازخورد',
        quizQuestion: 'ویژگی اصلی یک محصول آزمایشی (MVP) مناسب برای نوجوان چیست؟',
        quizOptions: [
            'ساده، کم‌هزینه و قابل تست سریع برای سنجش ارزش واقعی نزد مخاطب',
            'نیازمند سرمایه‌گذاری میلیاردی پیش از اولین تست',
            'بدون امکان اصلاح بر اساس نظر کاربر',
        ],
    },
    {
        stageNumber: 11,
        phaseNumber: 6,
        title: 'پروژه کارآفرینی نوجوان',
        goal: 'معرفی صادقانه، بازاریابی اخلاقی، برآورد هزینه و درآمد و اجرای مینی‌پروژه واقعی',
        deliverable: 'گزارش اجرای پروژه کارآفرینی، پیام معرفی و تراز ساده',
        mode: 'in_person',
        dateLabel: 'به‌زودی اعلام می‌شود',
        isoDate: '',
        timeLabel: 'زمان‌بندی دوره به‌زودی اعلام می‌شود',
        location: 'سالن اصلی مرکز رشد · کلاس حضوری پروژه',
        instructor: 'مدرس / کوچ دوره (تعیین‌نشده)',
        activityTitle: 'طراحی پیام فروش اخلاقی و شفاف بدون اغراق',
        assignmentTitle: 'گزارش نهایی اجرای پروژه کارآفرینی نوجوان',
        quizQuestion: 'فروش اخلاقی در کارآفرینی نوجوان بر چه پایه‌ای استوار است؟',
        quizOptions: [
            'شفافیت درباره ارزش واقعی، احترام به مشتری و پایبندی به تعهد',
            'وعده‌های غیرواقعی برای جذب سریع خریدار',
            'نادیده گرفتن بازخورد پس از تحویل',
        ],
    },
    {
        stageNumber: 12,
        phaseNumber: 6,
        title: 'پرونده آینده و برنامه قدم بعدی',
        goal: 'جمع‌بندی دستاوردهای ۱۲ مرحله، ارائه در روز دمو و تدوین برنامه اقدام گام بعدی',
        deliverable: 'پرونده جامع آینده (Portfolio) و برنامه اقدام گام بعدی',
        mode: 'seminar',
        dateLabel: 'به‌زودی اعلام می‌شود',
        isoDate: '',
        timeLabel: 'زمان‌بندی دوره به‌زودی اعلام می‌شود',
        location: 'سمینار اختتامیه و روز ارائه مرکز رشد (حضوری + آنلاین)',
        instructor: 'مدرس / کوچ دوره (تعیین‌نشده)',
        activityTitle: 'مرور دستاوردهای یک‌ساله و انتخاب ۳ عادت ماندگار',
        assignmentTitle: 'ارسال پرونده جامع آینده (Portfolio) و برنامه اقدام گام بعدی',
        quizQuestion: 'کاربرد اصلی «پرونده آینده و برنامه قدم بعدی» چیست؟',
        quizOptions: [
            'ثبت مستند رشد یک‌ساله و مشخص کردن اقدام‌های مشخص برای فصل بعدی زندگی',
            'بایگانی فایل بدون مراجعه مجدد',
            'توقف یادگیری پس از پایان کلاس‌ها',
        ],
    },
];

export const CURRICULUM_STAGES: CurriculumStage[] = STAGE_SPECS.map((spec) => {
    const phase = CURRICULUM_PHASES.find((p) => p.number === spec.phaseNumber)!;
    const sessionId = 1000 + spec.stageNumber;
    return {
        id: spec.stageNumber,
        stageNumber: spec.stageNumber,
        phaseNumber: spec.phaseNumber,
        phaseTitle: phase.title,
        title: spec.title,
        goal: spec.goal,
        deliverable: spec.deliverable,
        sessions: [
            {
                id: sessionId,
                stageNumber: spec.stageNumber,
                title: `جلسه مرحله ${spec.stageNumber}: ${spec.title}`,
                mode: spec.mode,
                dateLabel: spec.dateLabel,
                isoDate: spec.isoDate,
                timeLabel: spec.timeLabel,
                durationMinutes: 90,
                locationOrPlatform: spec.location,
                joinUrl: `#demo-room-stage-${spec.stageNumber}`,
                isDemoUrl: true,
                recordingUrl: `#demo-archive-stage-${spec.stageNumber}`,
                isDemoRecord: true,
                instructorName: spec.instructor,
                isDemoData: true,
            },
        ],
        activities: [
            {
                id: 2000 + spec.stageNumber,
                stageNumber: spec.stageNumber,
                title: spec.activityTitle,
                description: `فعالیت عملی مرتبط با «${spec.title}» برای تثبیت یادگیری در بازه ${PROGRAM_AGE_RANGE}.`,
                estimatedMinutes: 25,
                isDemoData: true,
            },
        ],
        assignment: {
            id: 3000 + spec.stageNumber,
            stageNumber: spec.stageNumber,
            title: spec.assignmentTitle,
            description: `لطفاً خروجی خود برای «${spec.deliverable}» را به‌صورت متن یا فایل راهنما ارسال کنید.`,
            dueDateLabel: spec.dateLabel,
            dueIsoDate: spec.isoDate,
            maxScore: 100,
            attachmentMeta: {
                title: `کاربرگ راهنمای مرحله ${spec.stageNumber}`,
                fileName: `stage-${spec.stageNumber}-worksheet-demo.pdf`,
                fileSizeKb: 240 + spec.stageNumber * 12,
                mimeType: 'application/pdf',
                isDemoAttachment: true,
            },
            isDemoData: true,
        },
        quiz: {
            id: 4000 + spec.stageNumber,
            stageNumber: spec.stageNumber,
            title: `آزمون کوتاه مرحله ${spec.stageNumber}: ${spec.title}`,
            description: `سنجش درک کاربردی مفاهیم مرحله ${spec.stageNumber} (داده آزمایشی).`,
            passingScore: 70,
            timeLimitMinutes: 10,
            questions: [
                {
                    id: spec.stageNumber * 10 + 1,
                    question: spec.quizQuestion,
                    options: spec.quizOptions,
                    correctIndex: 0,
                    score: 50,
                },
                {
                    id: spec.stageNumber * 10 + 2,
                    question: `خروجی قابل تحویل مرحله «${spec.title}» کدام مورد است؟`,
                    options: [
                        spec.deliverable,
                        'ارسال بدون خروجی مشخص',
                        'صرفاً حضور غیرفعال در گروه',
                    ],
                    correctIndex: 0,
                    score: 50,
                },
            ],
            isDemoData: true,
        },
        isDemoData: true,
    };
});

/**
 * Single canonical demo progress state across teen dashboard, mobile preview,
 * parent/coach/admin demo panels, and Expo mobile app:
 * Doors 1–3 completed, Door 4 («ارتباط با دیگران») active, 3/12 · 25%.
 */
export const CANONICAL_DEMO_DOOR_STATE = {
    completedStageNumbers: [1, 2, 3] as readonly number[],
    completedStagesCount: 3,
    currentStageNumber: 4,
    totalStages: 12,
    overallPercent: 25,
    progressFractionLabel: '۳/۱۲',
    progressPercentLabel: '۲۵٪',
    progressSummaryLabel: '۳/۱۲ · ۲۵٪',
    currentDoor: CURRICULUM_STAGES[3],
} as const;

export function createCanonicalDemoStudentSnapshot(): StudentProgressSnapshot {
    const completedStages = CURRICULUM_STAGES.filter((st) =>
        CANONICAL_DEMO_DOOR_STATE.completedStageNumbers.includes(st.stageNumber)
    );
    return {
        completedSessionIds: completedStages.flatMap((st) => st.sessions.map((s) => s.id)),
        completedActivityIds: completedStages.flatMap((st) => st.activities.map((a) => a.id)),
        submittedAssignmentIds: completedStages.map((st) => st.assignment.id),
        passedQuizIds: completedStages.map((st) => st.quiz.id),
    };
}

export function computeStageProgress(
    stage: CurriculumStage,
    snapshot: StudentProgressSnapshot
): StageWithProgress {
    const sessionCompleted = stage.sessions.some((s) =>
        snapshot.completedSessionIds.includes(s.id)
    );
    const activityCompleted = stage.activities.some((a) =>
        snapshot.completedActivityIds.includes(a.id)
    );
    const assignmentSubmitted = snapshot.submittedAssignmentIds.includes(stage.assignment.id);
    const quizPassed = snapshot.passedQuizIds.includes(stage.quiz.id);

    const units = [sessionCompleted, activityCompleted, assignmentSubmitted, quizPassed];
    const completedUnits = units.filter(Boolean).length;
    const totalUnits = units.length;
    const progressPercent = Math.round((completedUnits / totalUnits) * 100);

    let status: StageProgressStatus = 'not_started';
    if (completedUnits === totalUnits) {
        status = 'completed';
    } else if (completedUnits > 0) {
        status = 'in_progress';
    }

    const assignInfo = snapshot.assignmentScores?.[stage.assignment.id];
    const quizInfo = snapshot.quizScores?.[stage.quiz.id];

    return {
        ...stage,
        completedUnits,
        totalUnits,
        progressPercent,
        status,
        sessionCompleted,
        activityCompleted,
        assignmentSubmitted,
        assignmentScore: assignInfo?.score ?? null,
        assignmentFeedback: assignInfo?.feedback ?? null,
        quizPassed,
        quizScore: quizInfo?.score ?? null,
    };
}

export function computeProgramProgress(
    stages: CurriculumStage[],
    snapshot: StudentProgressSnapshot
): {
    stages: StageWithProgress[];
    overallPercent: number;
    completedStagesCount: number;
    currentStageNumber: number;
} {
    const enriched = stages.map((stage) => computeStageProgress(stage, snapshot));
    const totalUnits = enriched.reduce((sum, s) => sum + s.totalUnits, 0);
    const completedUnits = enriched.reduce((sum, s) => sum + s.completedUnits, 0);
    const overallPercent = totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;
    const completedStagesCount = enriched.filter((s) => s.status === 'completed').length;
    const firstOpen =
        enriched.find((s) => s.status !== 'completed') ?? enriched[enriched.length - 1];

    return {
        stages: enriched,
        overallPercent,
        completedStagesCount,
        currentStageNumber: firstOpen ? firstOpen.stageNumber : 1,
    };
}

export function computeAttendanceSummary(records: AttendanceRecord[]): AttendanceSummary {
    const counts = {
        present_in_person: 0,
        present_online: 0,
        late: 0,
        absent: 0,
    };

    for (const r of records) {
        if (r.status in counts) {
            counts[r.status] += 1;
        }
    }

    const total = records.length;
    const attendedWeight =
        counts.present_in_person + counts.present_online + counts.late * 0.75;
    const attendanceRate = total > 0 ? Math.round((attendedWeight / total) * 100) : 0;

    return {
        total,
        ...counts,
        attendanceRate,
    };
}

export function buildUnifiedSchedule(params: {
    stages: CurriculumStage[];
    events?: Array<{
        id: number;
        slug?: string;
        title: string;
        type: string;
        event_date?: string;
        isoDate?: string;
        location?: string | null;
        live_url?: string | null;
        video_url?: string | null;
        status?: string;
    }>;
    coachingSessions?: Array<{
        id: number;
        title?: string | null;
        scheduledAt?: string | null;
        isoDate?: string | null;
        coachName?: string | null;
        mode?: string;
        meetingLink?: string | null;
        status: string;
    }>;
}): UnifiedScheduleItem[] {
    const items: UnifiedScheduleItem[] = [];

    for (const stage of params.stages) {
        for (const s of stage.sessions) {
            const type: UnifiedScheduleType =
                s.mode === 'in_person'
                    ? 'in_person_class'
                    : s.mode === 'seminar'
                      ? 'seminar'
                      : 'webinar';
            const typeLabel =
                s.mode === 'in_person'
                    ? 'کلاس حضوری'
                    : s.mode === 'seminar'
                      ? 'سمینار'
                      : 'وبینار آنلاین';
            items.push({
                id: `stage-session-${s.id}`,
                type,
                typeLabel,
                title: s.title,
                subtitle: `مرحله ${stage.stageNumber} · ${stage.phaseTitle} · ${s.instructorName}`,
                dateLabel: s.dateLabel,
                isoDate: s.isoDate,
                timeLabel: s.timeLabel,
                locationOrPlatform: s.locationOrPlatform,
                actionUrl: s.joinUrl,
                isDemoUrl: true,
                recordingUrl: s.recordingUrl ?? null,
                statusLabel: 'زمان‌بندی شده',
                stageNumber: stage.stageNumber,
                isDemoData: true,
            });
        }

        items.push({
            id: `assignment-deadline-${stage.assignment.id}`,
            type: 'assignment_deadline',
            typeLabel: 'ددلاین تکلیف',
            title: `مهلت تحویل: ${stage.assignment.title}`,
            subtitle: `مرحله ${stage.stageNumber} (${stage.title}) · حداکثر ${stage.assignment.maxScore} نمره`,
            dateLabel: stage.assignment.dueDateLabel,
            isoDate: stage.assignment.dueIsoDate,
            timeLabel: '۲۳:۵۹',
            locationOrPlatform: 'تحویل در پنل یادگیری دوره',
            actionUrl: `/dashboard/courses/designing-teen-future-vip/learn`,
            isDemoUrl: false,
            recordingUrl: null,
            statusLabel: 'تحویل تکلیف',
            stageNumber: stage.stageNumber,
            isDemoData: true,
        });
    }

    for (const ev of params.events ?? []) {
        const type: UnifiedScheduleType =
            ev.type === 'seminar'
                ? 'seminar'
                : ev.type === 'in_person'
                  ? 'in_person_class'
                  : 'webinar';
        items.push({
            id: `event-${ev.id}`,
            type,
            typeLabel:
                ev.type === 'seminar'
                    ? 'سمینار'
                    : ev.type === 'in_person'
                      ? 'کلاس حضوری'
                      : 'وبینار آنلاین',
            title: ev.title,
            subtitle: 'رویداد ثبت‌شده در مرکز رشد',
            dateLabel: ev.event_date || 'زمان‌بندی آزمایشی',
            isoDate: ev.isoDate || '2026-05-01T17:00:00Z',
            timeLabel: '۱۷:۰۰',
            locationOrPlatform: ev.location || 'اتاق آنلاین آزمایشی',
            actionUrl: ev.live_url || (ev.slug ? `/events/${ev.slug}` : null),
            isDemoUrl: Boolean(ev.live_url),
            recordingUrl: ev.video_url ?? null,
            statusLabel: ev.status === 'live' ? 'در حال برگزاری' : ev.status === 'recorded' ? 'آرشیو ضبط‌شده' : 'پیش‌رو',
            isDemoData: true,
        });
    }

    for (const cs of params.coachingSessions ?? []) {
        if (cs.status === 'cancelled') continue;
        items.push({
            id: `coaching-${cs.id}`,
            type: 'coaching',
            typeLabel: 'جلسه کوچینگ',
            title: cs.title || `جلسه کوچینگ فردی با ${cs.coachName || 'کوچ اختصاصی'}`,
            subtitle: cs.coachName ? `کوچ: ${cs.coachName}` : 'کوچینگ فردی',
            dateLabel: cs.scheduledAt || 'زمان هماهنگ‌شده',
            isoDate: cs.isoDate || '2026-04-26T16:00:00Z',
            timeLabel: '۱۶:۰۰',
            locationOrPlatform: cs.mode === 'in_person' ? 'اتاق کوچینگ مرکز رشد' : 'اتاق آنلاین کوچینگ (آدرس آزمایشی)',
            actionUrl: cs.meetingLink || null,
            isDemoUrl: Boolean(cs.meetingLink),
            recordingUrl: null,
            statusLabel: cs.status === 'completed' ? 'برگزارشده' : cs.status === 'confirmed' ? 'تأیید شده' : 'در انتظار',
            isDemoData: true,
        });
    }

    return items.sort((a, b) => a.isoDate.localeCompare(b.isoDate));
}

/**
 * STRICT PRIVACY BOUNDARY FOR PARENT ROLE:
 * Projects child progress, attendance, assignments, quizzes, and non-confidential public session summaries.
 * MUST NEVER include confidentialReport, confidentialCoachNote, or private coach annotations.
 */
export function projectChildReportForParent<
    TSession extends {
        id: number;
        coachName?: string;
        scheduledAt?: string;
        durationMinutes?: number;
        status: string;
        publicSummary?: string | null;
        confidentialReport?: string | null;
        confidential_report?: string | null;
        report?: string | null;
    },
>(input: {
    student: {
        id: number;
        name: string;
        avatar?: string | null;
        grade?: string | null;
        school?: string | null;
        age?: number | null;
    };
    stages: StageWithProgress[];
    overallPercent: number;
    attendanceRecords: AttendanceRecord[];
    assignments: Array<{
        id: number;
        title: string;
        course: string;
        status: string;
        score: number | null;
        max_score: number;
        feedback: string | null;
        submitted_at: string | null;
    }>;
    quizzes: Array<{
        id: number;
        title: string;
        course: string;
        score: number;
        passed: boolean;
        submitted_at: string;
    }>;
    coachingSessions: TSession[];
    goals: Array<{
        id: number;
        title: string;
        status: string;
        due_date: string | null;
        total_tasks: number;
        completed_tasks: number;
    }>;
}) {
    const attendanceSummary = computeAttendanceSummary(input.attendanceRecords);
    const safeSessions = input.coachingSessions.map((s) => ({
        id: s.id,
        coach: s.coachName || 'کوچ اختصاصی',
        scheduled_at: s.scheduledAt || null,
        duration_minutes: s.durationMinutes ?? 60,
        status: s.status,
        public_summary: s.publicSummary ?? null,
    }));

    const stageActivity = input.stages
        .filter((st) => st.status !== 'not_started')
        .slice(-4)
        .map((st) => ({
            type: 'lesson',
            title: `مرحله ${st.stageNumber}: ${st.title}`,
            context: st.phaseTitle,
            status: st.status === 'completed' ? 'completed' : 'in_progress',
            at: st.sessions[0]?.dateLabel ?? 'داده آزمایشی',
        }));

    const assignmentActivity = input.assignments.slice(0, 3).map((a) => ({
        type: 'assignment',
        title: a.title,
        context: a.course,
        status: a.status === 'graded' ? 'completed' : 'submitted',
        at: a.submitted_at ?? 'داده آزمایشی',
    }));

    const quizActivity = input.quizzes.slice(0, 3).map((q) => ({
        type: 'quiz',
        title: q.title,
        context: q.course,
        status: q.passed ? 'passed' : 'completed',
        at: q.submitted_at ?? 'داده آزمایشی',
    }));

    return {
        id: input.student.id,
        name: input.student.name,
        avatar: input.student.avatar ?? null,
        grade: input.student.grade ?? null,
        school: input.student.school ?? null,
        age: input.student.age ?? null,
        age_range: PROGRAM_AGE_RANGE,
        talents: [],
        activity: [...assignmentActivity, ...quizActivity, ...stageActivity],
        in_person_courses: [
            {
                title: `برنامه یک‌ساله رشد و کارآفرینی نوجوان (${PROGRAM_AGE_RANGE}) — کارگاه حضوری و آنلاین`,
                location: 'سالن کارگاه مرکز رشد (داده آزمایشی)',
                schedule: 'سه‌شنبه‌ها ۱۷:۰۰ تا ۱۸:۳۰ حضوری · پنج‌شنبه‌ها وبینار آنلاین',
                progress_percent: input.overallPercent,
            },
        ],
        courses: [
            {
                id: 100,
                title: `برنامه یک‌ساله رشد و کارآفرینی نوجوان (${PROGRAM_AGE_RANGE})`,
                slug: 'designing-teen-future-vip',
                thumbnail: '/images/vip-teen-future.svg',
                duration_minutes: 1080,
                progress_percent: input.overallPercent,
                status: input.overallPercent === 100 ? 'completed' : 'active',
                certificate: null,
            },
        ],
        attendance_summary: attendanceSummary,
        attendance_records: input.attendanceRecords,
        stages: input.stages.map((st) => ({
            stageNumber: st.stageNumber,
            phaseNumber: st.phaseNumber,
            phaseTitle: st.phaseTitle,
            title: st.title,
            goal: st.goal,
            deliverable: st.deliverable,
            progressPercent: st.progressPercent,
            status: st.status,
            assignmentScore: st.assignmentScore,
            quizScore: st.quizScore,
            quizPassed: st.quizPassed,
        })),
        stats: {
            courses: 1,
            completed_courses: input.overallPercent === 100 ? 1 : 0,
            average_progress: input.overallPercent,
            pending_assignments: input.assignments.filter((a) => a.status !== 'graded').length,
            certificates: 0,
            upcoming_sessions: safeSessions.filter(
                (s) => s.status === 'confirmed' || s.status === 'pending'
            ).length,
            active_goals: input.goals.filter((g) => g.status !== 'achieved').length,
            attendance_rate: attendanceSummary.attendanceRate,
        },
        assignments: input.assignments,
        quizzes: input.quizzes,
        sessions: safeSessions,
        goals: input.goals,
        certificates: [],
    };
}
