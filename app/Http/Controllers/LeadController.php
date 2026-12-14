<?php

namespace App\Http\Controllers;

use App\Models\Lead;
use App\Models\User;
use App\Services\Crm\LeadService;
use App\Services\Marketing\MarketingCampaignDispatcher;
use Illuminate\Http\Request;

class LeadController extends Controller
{
    private function normalizePhone(?string $raw): string
    {
        $persian = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
        $arabic  = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
        $latin   = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
        $normalized = str_replace($persian, $latin, (string) ($raw ?? ''));
        $normalized = str_replace($arabic, $latin, $normalized);
        return preg_replace('/[\s-]+/', '', trim($normalized)) ?? '';
    }

    private function isDryRunActive(): bool
    {
        $demoMode = filter_var(env('ROSHD_DEMO_MODE', true), FILTER_VALIDATE_BOOLEAN);
        $privacyDraft = filter_var(env('ROSHD_PRIVACY_DRAFT', true), FILTER_VALIDATE_BOOLEAN);
        return $demoMode || $privacyDraft;
    }

    public function store(Request $request, MarketingCampaignDispatcher $marketing, LeadService $leads)
    {
        $request->merge([
            'phone' => $this->normalizePhone($request->input('phone')),
        ]);

        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:255'],
            'phone' => ['required', 'string', 'regex:/^09\d{9}$/'],
            'child_age' => ['nullable', 'string', 'max:50'],
            'teen_age_range' => ['nullable', 'string', 'max:50'],
            'grade' => ['nullable', 'string', 'max:50'],
            'need' => ['nullable', 'string', 'max:255'],
            'topic' => ['nullable', 'string', 'max:255'],
            'message' => ['nullable', 'string', 'max:1000'],
            'consent' => ['required', 'accepted'],
            'utm_source' => ['nullable', 'string', 'max:80'],
            'utm_medium' => ['nullable', 'string', 'max:80'],
            'utm_campaign' => ['nullable', 'string', 'max:80'],
            'source' => ['nullable', 'string', 'max:80'],
            'ref' => ['nullable', 'string', 'max:80'],
        ], [
            'name.required' => 'لطفاً نام خود را وارد کنید.',
            'name.min' => 'نام باید حداقل ۲ حرف داشته باشد.',
            'phone.required' => 'لطفاً شماره تماس خود را وارد کنید.',
            'phone.regex' => 'لطفاً شماره موبایل معتبر ۱۱ رقمی (با شروع ۰۹) وارد کنید.',
            'consent.required' => 'تایید رضایت‌نامه و آگاهی از وضعیت پیش‌نویس حریم خصوصی پیش از ارسال الزامی است.',
            'consent.accepted' => 'تایید رضایت‌نامه و آگاهی از وضعیت پیش‌نویس حریم خصوصی پیش از ارسال الزامی است.',
        ]);

        // Server-enforced dry-run while demo mode or draft privacy notice is active:
        // Validate input, persist ZERO personal data, dispatch ZERO external triggers, and log ZERO personal fields.
        if ($this->isDryRunActive()) {
            $dryRunMessage = 'ارسال آزمایشی شما دریافت و اعتبارسنجی شد، اما به دلیل فعال بودن حالت نمایشی و «پیش‌نویس اولیه»، هیچ اطلاعاتی ذخیره نشده و درخواستی ثبت نگردیده است.';
            if ($request->expectsJson()) {
                return response()->json([
                    'success' => true,
                    'ok' => true,
                    'dryRun' => true,
                    'persisted' => false,
                    'message' => $dryRunMessage,
                ], 200);
            }
            return back()
                ->with('success', $dryRunMessage)
                ->with('dry_run', true)
                ->with('persisted', false);
        }

        // موافقت با حریم خصوصی فقط اعتبارسنجی می‌شود و در لید ذخیره نمی‌شود.
        $attributionKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'source', 'ref'];
        $requestAttribution = array_filter(
            array_intersect_key($validated, array_flip($attributionKeys)),
            fn ($v) => is_string($v) && trim($v) !== ''
        );

        $leadData = array_diff_key($validated, array_flip(array_merge(['consent'], $attributionKeys)));
        $sessionAttribution = (array) $request->session()->get('instagram_attribution', []);
        $attribution = array_merge($sessionAttribution, $requestAttribution);

        $source = ($attribution['utm_source'] ?? $attribution['source'] ?? null) === 'instagram'
            ? 'instagram'
            : ($attribution['source'] ?? 'website');

        $lead = Lead::create([
            ...$leadData,
            'source' => $source,
            'status' => 'new',
            'attribution' => $attribution !== [] ? $attribution : null,
        ]);

        $leads->record($lead, 'note', ($source === 'instagram' ? 'لید جدید از اینستاگرام و فرم وب‌سایت' : 'لید جدید از فرم وب‌سایت').' ('.now()->format('Y/m/d H:i').')', $request->user());

        $existingUser = User::where('phone', $lead->phone)->where('is_active', true)->first();
        if ($existingUser) {
            $leads->linkToUser($lead, $existingUser, 'اتصال خودکار به حساب کاربری موجود');
        }

        $marketing->dispatchForTrigger('lead_created', [
            'name' => $lead->name,
            'phone' => $lead->phone,
            'email' => $lead->email,
        ]);

        return back()->with('success', 'درخواست شما دریافت شد.');
    }
}
