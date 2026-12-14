import { useState } from 'react';
import {
    BellRing,
    Calendar,
    CheckCircle2,
    Clock,
    Send,
    Smartphone,
    TrendingUp,
} from 'lucide-react';
import { EntrepreneurGrowthIcon } from '@/Components/ui/StudioIcons';
import { vibrate } from '@/lib/haptics';

export interface ReminderSettingsState {
    smsEnabled: boolean;
    eitaaEnabled: boolean;
    inAppEnabled: boolean;
    incompleteCourseReminders: boolean;
    courseFrequency: 'every_2_days' | 'every_3_days' | 'weekends';
    courseTime: string;
    coachingReminders: boolean;
    coaching24h: boolean;
    coaching1h: boolean;
    coaching15m: boolean;
    notifyParent: boolean;
}

export default function AutomatedRemindersWidget() {
    const [settings, setSettings] = useState<ReminderSettingsState>({
        smsEnabled: true,
        eitaaEnabled: true,
        inAppEnabled: true,
        incompleteCourseReminders: true,
        courseFrequency: 'every_2_days',
        courseTime: '18:00',
        coachingReminders: true,
        coaching24h: true,
        coaching1h: true,
        coaching15m: true,
        notifyParent: true,
    });

    const [isSaving, setIsSaving] = useState(false);
    const [savedToast, setSavedToast] = useState(false);
    const [testSmsSent, setTestSmsSent] = useState(false);
    const [activeTab, setActiveTab] = useState<'triggers' | 'settings'>('triggers');

    const handleToggle = (key: keyof ReminderSettingsState) => {
        vibrate();
        setSettings((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    const handleSave = () => {
        vibrate();
        setIsSaving(true);
        setTimeout(() => {
            setIsSaving(false);
            setSavedToast(true);
            setTimeout(() => setSavedToast(false), 3500);
        }, 500);
    };

    const handleSendTestSms = () => {
        vibrate();
        setTestSmsSent(true);
        setTimeout(() => setTestSmsSent(false), 5000);
    };

    return (
        <div className="overflow-hidden rounded-3xl border border-[var(--site-border)] bg-[var(--site-surface)] p-6 shadow-[var(--site-shadow-card)] md:p-8">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--site-border)] pb-5">
                <div className="flex items-center gap-3">
                    <span className="flex size-11 items-center justify-center rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] font-black text-[var(--site-accent-ink)]">
                        <BellRing className="size-5" />
                    </span>
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-base font-black text-[var(--site-text)] md:text-lg">
                                یادآوری‌های خودکار دوره‌ها و جلسات کوچینگ
                            </h2>
                            <span className="rounded-lg bg-amber-500/15 px-2.5 py-0.5 text-[0.68rem] font-black text-amber-700 dark:text-amber-300">
                                نیازمند اتصال سرویس · پیش‌نمایش
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-[var(--site-text-muted)]">
                            تنظیم زمان‌بندی یادآوری برای دوره‌ها و جلسات. در محیط پیش‌نمایش پیامک یا پیام ایتای واقعی ارسال نمی‌شود.
                        </p>
                    </div>
                </div>

                {/* Tabs Switcher */}
                <div className="flex rounded-xl border border-[var(--site-border)] bg-[var(--site-card)] p-1 text-xs font-bold">
                    <button
                        type="button"
                        onClick={() => {
                            vibrate();
                            setActiveTab('triggers');
                        }}
                        className={`rounded-lg px-3 py-1.5 transition-all cursor-pointer ${
                            activeTab === 'triggers'
                                ? 'bg-[var(--site-primary)] font-black text-[var(--site-primary-contrast)]'
                                : 'text-[var(--site-text-muted)] hover:text-[var(--site-text)]'
                        }`}
                    >
                        صف یادآوری‌های برنامه‌ریزی‌شده
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            vibrate();
                            setActiveTab('settings');
                        }}
                        className={`rounded-lg px-3 py-1.5 transition-all cursor-pointer ${
                            activeTab === 'settings'
                                ? 'bg-[var(--site-primary)] font-black text-[var(--site-primary-contrast)]'
                                : 'text-[var(--site-text-muted)] hover:text-[var(--site-text)]'
                        }`}
                    >
                        تنظیمات زمان و کانال‌ها
                    </button>
                </div>
            </div>

            {/* Success Toast */}
            {savedToast && (
                <div className="mt-4 flex items-center justify-between rounded-2xl border border-[var(--site-primary)] bg-[var(--site-card)] p-4 text-xs font-black text-[var(--site-primary-ink)]">
                    <div className="flex items-center gap-2">
                        <CheckCircle2 className="size-4" />
                        <span>تنظیمات یادآوری خودکار با موفقیت ذخیره شد.</span>
                    </div>
                    <span className="text-[0.68rem] text-[var(--site-text-muted)]">همگام‌سازی با سامانه پیامکی</span>
                </div>
            )}

            {testSmsSent && (
                <div className="mt-4 flex items-center justify-between rounded-2xl border border-amber-500/40 bg-[var(--site-card)] p-4 text-xs font-black text-amber-700 dark:text-amber-300">
                    <div className="flex items-center gap-2">
                        <Send className="size-4" />
                        <span>پیش‌نمایش پیام یادآوری ثبت شد (در حالت آزمایشی پیامک واقعی به مخابرات ارسال نمی‌شود).</span>
                    </div>
                    <span className="text-[0.68rem] text-[var(--site-text-muted)]">نیازمند اتصال سرویس</span>
                </div>
            )}

            {/* TAB 1: Scheduled Queue & Value Banner */}
            {activeTab === 'triggers' && (
                <div className="mt-6 space-y-6">
                    {/* Value Proposition Stat Bar */}
                    <div className="grid gap-4 sm:grid-cols-3">
                        <div className="flex items-center gap-3 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] p-4">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--site-border)] bg-[var(--site-surface)] text-[var(--site-primary-ink)]">
                                <TrendingUp className="size-5" />
                            </span>
                            <div>
                                <span className="text-[0.68rem] font-bold text-[var(--site-primary-ink)]">افزایش نرخ پایان دوره</span>
                                <strong className="mt-0.5 block text-lg font-black text-[var(--site-text)]">+۶۴٪ رشد</strong>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] p-4">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--site-border)] bg-[var(--site-surface)] text-[var(--site-accent-ink)]">
                                <Calendar className="size-5" />
                            </span>
                            <div>
                                <span className="text-[0.68rem] font-bold text-[var(--site-accent-ink)]">حضور به‌موقع در جلسات</span>
                                <strong className="mt-0.5 block text-lg font-black text-[var(--site-text)]">۹۸٪ بدون غیبت</strong>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] p-4">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--site-border)] bg-[var(--site-surface)] text-[var(--site-primary-ink)]">
                                <EntrepreneurGrowthIcon className="size-5" />
                            </span>
                            <div>
                                <span className="text-[0.68rem] font-bold text-[var(--site-primary-ink)]">حفظ استریک یادگیری</span>
                                <strong className="mt-0.5 block text-lg font-black text-[var(--site-text)]">۳ روز متوالی</strong>
                            </div>
                        </div>
                    </div>

                    {/* Active Queue List */}
                    <div>
                        <div className="mb-3 flex items-center justify-between">
                            <span className="text-xs font-black text-[var(--site-text)]">
                                نوبت‌های خودکار در صف ارسال:
                            </span>
                            <button
                                type="button"
                                onClick={handleSendTestSms}
                                className="inline-flex items-center gap-1.5 text-xs font-black text-[var(--site-primary-ink)] hover:underline cursor-pointer"
                            >
                                <Smartphone className="size-3.5" />
                                پیش‌نمایش الگوی پیام (بدون ارسال واقعی)
                            </button>
                        </div>

                        <div className="space-y-3">
                            {/* Trigger 1: Incomplete Course */}
                            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] p-4 transition-colors hover:border-[var(--site-border-strong)]">
                                <div className="flex items-center gap-3">
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--site-border)] bg-[var(--site-surface)] text-[var(--site-primary-ink)]">
                                        <Clock className="size-5" />
                                    </span>
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <strong className="text-xs font-black text-[var(--site-text)]">
                                                یادآوری استمرار دوره ناتمام: «طراحی مسیر آینده»
                                            </strong>
                                            <span className="rounded border border-[var(--site-border)] bg-[var(--site-surface)] px-1.5 py-0.5 text-[0.62rem] font-bold text-[var(--site-primary-ink)]">
                                                ۴۰٪ باقیمانده
                                            </span>
                                        </div>
                                        <p className="mt-1 text-[0.68rem] text-[var(--site-text-muted)]">
                                            متن پیامک: «سلام سجاد عزیز، درس جدید هوش‌های چندگانه منتظر شماست. فقط ۱۵ دقیقه تا پایان فصل اول.»
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <span className="text-xs font-bold text-[var(--site-text-muted)]">
                                        زمان ارسال: <strong className="text-[var(--site-text)]">فردا ساعت ۱۸:۰۰</strong>
                                    </span>
                                    <span className="rounded-xl border border-[var(--site-border)] bg-[var(--site-surface)] px-2.5 py-1 text-[0.65rem] font-black text-[var(--site-primary-ink)]">
                                        پیامک + ایتا
                                    </span>
                                </div>
                            </div>

                            {/* Trigger 2: Coaching Session */}
                            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] p-4 transition-colors hover:border-[var(--site-border-strong)]">
                                <div className="flex items-center gap-3">
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--site-border)] bg-[var(--site-surface)] text-[var(--site-accent-ink)]">
                                        <Calendar className="size-5" />
                                    </span>
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <strong className="text-xs font-black text-[var(--site-text)]">
                                                یادآوری جلسه آنلاین کوچینگ با دکتر علیرضا بیدی
                                            </strong>
                                            <span className="rounded border border-[var(--site-border)] bg-[var(--site-surface)] px-1.5 py-0.5 text-[0.62rem] font-bold text-[var(--site-accent-ink)]">
                                                ۱ ساعت قبل
                                            </span>
                                        </div>
                                        <p className="mt-1 text-[0.68rem] text-[var(--site-text-muted)]">
                                            متن پیامک: «جلسه استعدادیابی شما امروز ساعت ۱۶:۰۰ برگزار می‌شود. لینک ورود مستقیم به اتاق تصویری: https://markazbidi.ir/meet»
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <span className="text-xs font-bold text-[var(--site-text-muted)]">
                                        زمان ارسال: <strong className="text-[var(--site-text)]">پنج‌شنبه ساعت ۱۵:۰۰</strong>
                                    </span>
                                    <span className="rounded-xl border border-[var(--site-border)] bg-[var(--site-surface)] px-2.5 py-1 text-[0.65rem] font-black text-[var(--site-accent-ink)]">
                                        دانش‌آموز + والد
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 2: Detailed Configurations */}
            {activeTab === 'settings' && (
                <div className="mt-6 space-y-6">
                    <div className="grid gap-6 md:grid-cols-2">
                        {/* Section A: Incomplete Course Automation */}
                        <div className="rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] p-5">
                            <div className="flex items-center justify-between border-b border-[var(--site-border)] pb-3">
                                <div className="flex items-center gap-2">
                                    <Clock className="size-4 text-[var(--site-primary-ink)]" />
                                    <strong className="text-xs font-black text-[var(--site-text)]">
                                        یادآوری دوره‌ها و درس‌های ناتمام
                                    </strong>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handleToggle('incompleteCourseReminders')}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full border border-[var(--site-border)] transition-colors ${
                                        settings.incompleteCourseReminders ? 'bg-[var(--site-primary)]' : 'bg-[var(--site-surface)]'
                                    }`}
                                >
                                    <span
                                        className={`inline-block size-4 transform rounded-full transition-transform ${
                                            settings.incompleteCourseReminders
                                                ? 'translate-x-1 bg-[var(--site-primary-contrast)]'
                                                : 'translate-x-6 bg-[var(--site-text-muted)]'
                                        }`}
                                    />
                                </button>
                            </div>

                            <div className="mt-4 space-y-3 text-xs">
                                <div>
                                    <label className="mb-1 block font-bold text-[var(--site-text-muted)]">
                                        فاصله زمانی ارسال در صورت عدم ورود:
                                    </label>
                                    <select
                                        value={settings.courseFrequency}
                                        onChange={(e) => setSettings({ ...settings, courseFrequency: e.target.value as any })}
                                        className="w-full rounded-xl border border-[var(--site-border)] bg-[var(--site-bg)] p-2.5 font-bold text-[var(--site-text)] outline-none"
                                    >
                                        <option value="every_2_days">هر ۲ روز یک‌بار (پیشنهادی جهت حفظ تمرکز)</option>
                                        <option value="every_3_days">هر ۳ روز یک‌بار</option>
                                        <option value="weekends">فقط آخر هفته‌ها (پنج‌شنبه و جمعه)</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-1 block font-bold text-[var(--site-text-muted)]">
                                        ساعت ترجیحی ارسال پیامک:
                                    </label>
                                    <select
                                        value={settings.courseTime}
                                        onChange={(e) => setSettings({ ...settings, courseTime: e.target.value })}
                                        className="w-full rounded-xl border border-[var(--site-border)] bg-[var(--site-bg)] p-2.5 font-bold text-[var(--site-text)] outline-none"
                                    >
                                        <option value="16:00">عصر ساعت ۱۶:۰۰ (بعد از مدرسه)</option>
                                        <option value="18:00">عصر ساعت ۱۸:۰۰ (ساعت مطالعه خانگی)</option>
                                        <option value="20:00">شب ساعت ۲۰:۰۰</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Section B: Coaching Session Automation */}
                        <div className="rounded-2xl border border-[var(--site-border)] bg-[var(--site-card)] p-5">
                            <div className="flex items-center justify-between border-b border-[var(--site-border)] pb-3">
                                <div className="flex items-center gap-2">
                                    <Calendar className="size-4 text-[var(--site-accent-ink)]" />
                                    <strong className="text-xs font-black text-[var(--site-text)]">
                                        یادآوری جلسات کوچینگ و مشاوره
                                    </strong>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handleToggle('coachingReminders')}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full border border-[var(--site-border)] transition-colors ${
                                        settings.coachingReminders ? 'bg-[var(--site-accent)]' : 'bg-[var(--site-surface)]'
                                    }`}
                                >
                                    <span
                                        className={`inline-block size-4 transform rounded-full transition-transform ${
                                            settings.coachingReminders
                                                ? 'translate-x-1 bg-[var(--site-primary-contrast)]'
                                                : 'translate-x-6 bg-[var(--site-text-muted)]'
                                        }`}
                                    />
                                </button>
                            </div>

                            <div className="mt-4 space-y-2.5 text-xs">
                                <label className="flex items-center justify-between rounded-xl border border-[var(--site-border)] bg-[var(--site-bg)] p-2.5 font-bold text-[var(--site-text)]">
                                    <span>ارسال یادآوری ۲۴ ساعت قبل از جلسه</span>
                                    <input
                                        type="checkbox"
                                        checked={settings.coaching24h}
                                        onChange={() => handleToggle('coaching24h')}
                                        className="size-4 rounded accent-[var(--site-accent)]"
                                    />
                                </label>

                                <label className="flex items-center justify-between rounded-xl border border-[var(--site-border)] bg-[var(--site-bg)] p-2.5 font-bold text-[var(--site-text)]">
                                    <span>ارسال لینک ورود ۱ ساعت قبل از جلسه</span>
                                    <input
                                        type="checkbox"
                                        checked={settings.coaching1h}
                                        onChange={() => handleToggle('coaching1h')}
                                        className="size-4 rounded accent-[var(--site-accent)]"
                                    />
                                </label>

                                <label className="flex items-center justify-between rounded-xl border border-[var(--site-border)] bg-[var(--site-bg)] p-2.5 font-bold text-[var(--site-text)]">
                                    <span>ارسال پیامک اضطراری ۱۵ دقیقه قبل</span>
                                    <input
                                        type="checkbox"
                                        checked={settings.coaching15m}
                                        onChange={() => handleToggle('coaching15m')}
                                        className="size-4 rounded accent-[var(--site-accent)]"
                                    />
                                </label>

                                <label className="flex items-center justify-between rounded-xl border border-[var(--site-border)] bg-[var(--site-bg)] p-2.5 font-bold text-[var(--site-text)]">
                                    <span>ارسال نسخه همزمان به شماره سرپرست (والد)</span>
                                    <input
                                        type="checkbox"
                                        checked={settings.notifyParent}
                                        onChange={() => handleToggle('notifyParent')}
                                        className="size-4 rounded accent-[var(--site-accent)]"
                                    />
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Channels & Action Buttons */}
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--site-border)] pt-4">
                        <div className="flex items-center gap-4 text-xs font-bold text-[var(--site-text-muted)]">
                            <span>کانال‌های دریافت:</span>
                            <label className="flex items-center gap-1.5 cursor-pointer text-[var(--site-text)]">
                                <input
                                    type="checkbox"
                                    checked={settings.smsEnabled}
                                    onChange={() => handleToggle('smsEnabled')}
                                    className="size-4 rounded accent-[var(--site-primary)]"
                                />
                                <span>پیامک مخابراتی (فوری)</span>
                            </label>
                            <label className="flex items-center gap-1.5 cursor-pointer text-[var(--site-text)]">
                                <input
                                    type="checkbox"
                                    checked={settings.eitaaEnabled}
                                    onChange={() => handleToggle('eitaaEnabled')}
                                    className="size-4 rounded accent-[var(--site-primary)]"
                                />
                                <span>پیام‌رسان ایتا</span>
                            </label>
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={handleSave}
                                disabled={isSaving}
                                className="inline-flex items-center gap-2 rounded-2xl bg-[var(--site-primary)] px-6 py-2.5 text-xs font-black text-[var(--site-primary-contrast)] transition-opacity hover:opacity-90 active:scale-[0.98]"
                            >
                                <CheckCircle2 className="size-4" />
                                {isSaving ? 'در حال ذخیره...' : 'ذخیره تنظیمات یادآوری'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
