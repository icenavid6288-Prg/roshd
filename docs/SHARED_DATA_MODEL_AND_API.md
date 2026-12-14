# مدل دادهٔ مشترک و قرارداد API سایت و اپلیکیشن Expo «عمارت رشد»

این سند مدل دادهٔ یکپارچه و قرارداد API بین **وب‌سایت و پنل‌های «عمارت رشد»** و **اپلیکیشن موبایل (Expo)** را مشخص می‌کند. در این فاز فایل‌های `/mobile` تغییر داده نشده‌اند، اما تمام موجودیت‌ها و فیلدهای خروجی سرور با تایپ‌های موجود در `mobile/src/api/types.ts` هم‌تراز شده‌اند.

---

## ۱. ده موجودیت اصلی دامنه (Shared Entities)

تایپ‌های دقیق TypeScript در `resources/js/lib/sharedMansionContract.ts` تعریف شده‌اند:

1. **`User` (`UserEntity`)**: شناسه، نام نمایشی غیرجعلی (در حالت نمایشی با برچسب `حالت نمایشی`)، نقش اصلی، فهرست نقش‌ها، شماره موبایل ماسک‌شده (`maskedPhone`) و وضعیت نسخهٔ نمایشی.
2. **`Role` (`RoleEntity`)**: چهار نقش نمایشی سایت (`student`، `parent`، `coach`، `admin`) به‌همراه نقش تسهیلگر (`instructor`) با ماتریس دسترسی شفاف (`canViewConfidentialCoachNotes`, `canManageAssessmentLeads`, `canEditCurriculum`).
3. **`Course` (`CourseEntity`)**: دورهٔ واحد و مصوب «طراحی آینده نوجوان» (`designing-teen-future-vip`) با ۶ فاز و ۱۲ مرحله برای ردهٔ سنی ۱۳ تا ۲۰ سال. فیلدهای اجرایی تاییدنشده (شهریه، تاریخ شروع، مدت و ظرفیت دقیق، مکان قطعی) به‌صورت صادقانه `null` یا `تعیین‌نشده / نیازمند تصمیم مالک` نگهداری می‌شوند.
4. **`Stage` (`StageEntity`)**: ۱۲ درِ مسیر در ۶ فاز، شامل عنوان، هدف، پرسش محوری، تمرین عملی، خروجی مورد انتظار، راهنمای حمایت والد، نقش کوچ و وضعیت پیشرفت مرحله.
5. **`Mission` (`MissionEntity`)**: مأموریت فعال مرحلهٔ فعلی نوجوان و مسیر پیمایشی در ۱۲ در.
6. **`Output` (`OutputEntity`)**: خروجی/دست‌ساختهٔ مرحله شامل عنوان، خروجی مورد انتظار، خلاصهٔ تحویل نوجوان، پیوست نمونه و وضعیت (`pending` | `reviewed` | `not_submitted`).
7. **`Portfolio` (`PortfolioEntity`)**: «پروندهٔ آینده» شامل `stageIds` (شماره درهای نشان‌شده بین ۱ تا ۱۲)، هم‌گام با ابزار `/discover` و `/curriculum-roadmap` و قابل مشاهده در پنل نوجوان و والد.
8. **`Feedback` (`FeedbackEntity`)**: بازخورد کوچ/مدرس روی خروجی مرحله با فیلد «قدم بعدی» (`nextStep`) و سطح دسترسی (`student_and_parent` | `student_only`).
9. **`Session` (`SessionEntity`)**: جلسه‌های نوجوان و جلسهٔ والدین با تفکیک امنیتی **`publicSummary`** (قابل مشاهده برای نوجوان و والد) و **`confidentialNote`** (صرفاً در دسترس `coach` و `admin`؛ در APIهای والد و نوجوان حذف می‌شود).
10. **`AssessmentLead` (`AssessmentLeadEntity`)**: درخواست «جلسهٔ ارزیابی و طراحی مسیر» ثبت‌شده از `/contact` با فیلدهای `name`، `phone` (ماسک‌شده در پنل‌ها)، `requesterRole` (`parent` | `teen`)، `teenAgeRange` (`۱۳–۱۴` | `۱۵–۱۷` | `۱۸–۲۰`)، `topic`، `message`، `consentAccepted`، `status` و وضعیت پیگیری در `/admin/leads` و `/crm`.

علاوه بر این ۱۰ موجودیت، خروجی ابزار **«نقطهٔ شروع تو کجاست؟»** (`StartingPointResultEntity`) شامل نقش، بازه سنی، اولویت فعلی، ریتم ترجیحی، `primaryDoorNumber`، `nextRelatedDoorNumber` و اقدام عملی پیشنهادی در دیتابیس محلی پیش‌نمایش و `localStorage` هم‌زمان ذخیره و در پنل‌های نوجوان و والد نمایش داده می‌شود.

---

## ۲. مسیرهای API مشترک (Shared Endpoints)

| متد | مسیر | کاربرد سایت و اپ Expo | سطح دسترسی |
|---|---|---|---|
| `GET` | `/api/v1/mansion/contract` | دریافت مشخصات قرارداد ۱۰ موجودیت و نگاشت به تایپ‌های Expo | عمومی |
| `GET` | `/api/v1/mansion/bootstrap` | دریافت وضعیت هم‌زمان پنل، دوره، ۱۲ مرحله، مأموریت‌ها، خروجی‌ها، پروندهٔ آینده، بازخورد، جلسه‌ها و نقطهٔ شروع (فیلترشده بر اساس نقش) | بر اساس نقش فعال |
| `GET` / `PUT` | `/api/v1/mansion/portfolio` | خواندن و ذخیرهٔ شماره درهای نشان‌شدهٔ «پروندهٔ آینده» (۱ تا ۱۲) | عمومی / نوجوان / والد |
| `GET` / `PUT` | `/api/v1/mansion/starting-point` | خواندن و ذخیرهٔ نتیجهٔ ابزار «نقطهٔ شروع تو کجاست؟» (`/discover`) | عمومی / نوجوان / والد |
| `GET` / `POST` | `/api/v1/mansion/assessment-leads` و `POST /leads` | اعتبارسنجی و ثبت درخواست «جلسهٔ ارزیابی و طراحی مسیر» از `/contact` در `mvp-db.json` (فهرست نمایش: فقط کوچ/مدیریت) | `POST` عمومی · `GET` فقط کوچ/مدیریت |
| `GET` | `/api/v1/courses/designing-teen-future-vip` | جزئیات دوره مطابق `CoursePayload` در اپ Expo | عمومی |
| `GET` | `/api/v1/student/learning` | وضعیت یادگیری و پیشرفت ۱۲ مرحله مطابق `LearningData` در اپ Expo | نوجوان / والد |
| `GET` | `/api/v1/coaching/sessions` | جلسه‌ها با حذف خودکار `confidentialNote` برای غیر کوچ/مدیریت | بر اساس نقش |
| `POST` | `/demo/switch-role` | تغییر نقش در `حالت نمایشی` (نوجوان، والد، کوچ/مدرس، مدیریت) | پیش‌نمایش |

---

## ۳. هم‌ترازی با `mobile/src/api/types.ts` (بدون ویرایش پوشه `/mobile`)

- `CoursePayload` ↔ `CourseEntity` + ۶ ماژول (`CURRICULUM_PHASES`) و ۱۲ درس/در (`CURRICULUM_STAGES`)
- `UserPayload` ↔ `UserEntity` + `RoleEntity`
- `LearningData` & `LessonNotePayload` ↔ `StageEntity` + `MissionEntity` + `OutputEntity` + `PortfolioEntity`
- `CoachingSessionPayload` & `GoalPayload` ↔ `SessionEntity` + `FeedbackEntity` (با `publicSummary` امن)

---

## ۴. مرز شفاف نسخهٔ نمایشی و داده‌های تاییدنشده

- تمام داده‌های اولیه و نمونه در این فاز با برچسب **`حالت نمایشی`** و **`نمونهٔ نمایشی`** مشخص شده‌اند.
- هیچ پیامک OTP، درگاه پرداخت، وب‌هوک ایتا/اینستاگرام یا تماس بیرونی بدون اتصال سرویس واقعی ادعا نمی‌شود.
- مسیرهای قدیمی فروشگاه، رویداد، مجله، سبد و پرداخت بسته شده‌اند و تنها دورهٔ واحد فعال سامانه **«طراحی آینده نوجوان»** است.
