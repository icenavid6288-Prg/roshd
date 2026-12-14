import React, { useEffect, useRef } from 'react';
import { normalizeOtpDigits } from '@/lib/parentStoryPlayerLogic';

interface OtpSixDigitInputProps {
    value: string;
    onChange: (nextCode: string) => void;
    disabled?: boolean;
    hasError?: boolean;
    describedBy?: string;
    autoFocus?: boolean;
}

export default function OtpSixDigitInput({
    value,
    onChange,
    disabled = false,
    hasError = false,
    describedBy,
    autoFocus = true,
}: OtpSixDigitInputProps) {
    const slotRefs = useRef<Array<HTMLInputElement | null>>([]);
    const normalized = normalizeOtpDigits(value, 6);
    const digits = Array.from({ length: 6 }, (_, idx) => normalized[idx] ?? '');

    useEffect(() => {
        if (!autoFocus || disabled) return;
        const timer = window.setTimeout(() => {
            slotRefs.current[0]?.focus();
            slotRefs.current[0]?.select();
        }, 40);
        return () => window.clearTimeout(timer);
    }, [autoFocus, disabled]);

    const focusSlot = (idx: number) => {
        const bounded = Math.max(0, Math.min(5, idx));
        slotRefs.current[bounded]?.focus();
        slotRefs.current[bounded]?.select();
    };

    const handleSlotChange = (idx: number, rawVal: string) => {
        const cleanDigits = normalizeOtpDigits(rawVal, 6);

        // Multi-character input (e.g., OS SMS autofill or mobile paste via input event)
        if (cleanDigits.length > 1) {
            if (cleanDigits.length >= 6) {
                onChange(cleanDigits.slice(0, 6));
                focusSlot(5);
                return;
            }
            const nextSlots = [...digits];
            for (let i = 0; i < cleanDigits.length && idx + i < 6; i++) {
                nextSlots[idx + i] = cleanDigits[i];
            }
            onChange(nextSlots.join('').slice(0, 6));
            focusSlot(Math.min(5, idx + cleanDigits.length));
            return;
        }

        const nextSlots = [...digits];
        nextSlots[idx] = cleanDigits;
        onChange(nextSlots.join(''));

        if (cleanDigits && idx < 5) {
            focusSlot(idx + 1);
        }
    };

    const handleKeyDown = (idx: number, event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Backspace') {
            if (digits[idx]) {
                const nextSlots = [...digits];
                nextSlots[idx] = '';
                onChange(nextSlots.join(''));
                event.preventDefault();
                return;
            }
            if (idx > 0) {
                const nextSlots = [...digits];
                nextSlots[idx - 1] = '';
                onChange(nextSlots.join(''));
                focusSlot(idx - 1);
                event.preventDefault();
            }
        } else if (event.key === 'ArrowLeft' && idx > 0) {
            event.preventDefault();
            focusSlot(idx - 1);
        } else if (event.key === 'ArrowRight' && idx < 5) {
            event.preventDefault();
            focusSlot(idx + 1);
        }
    };

    const handlePaste = (idx: number, event: React.ClipboardEvent<HTMLInputElement>) => {
        const pastedText = event.clipboardData.getData('text');
        const clean = normalizeOtpDigits(pastedText, 6);
        if (!clean) return;

        event.preventDefault();
        if (clean.length >= 6 || idx === 0) {
            onChange(clean.slice(0, 6));
            focusSlot(Math.min(5, clean.length - 1));
            return;
        }

        const nextSlots = [...digits];
        for (let i = 0; i < clean.length && idx + i < 6; i++) {
            nextSlots[idx + i] = clean[i];
        }
        onChange(nextSlots.join('').slice(0, 6));
        focusSlot(Math.min(5, idx + clean.length));
    };

    return (
        <div
            role="group"
            dir="ltr"
            aria-label="ورودی کد تأیید ۶ رقمی"
            data-testid="gateway-otp-slots"
            className="mx-auto grid max-w-[340px] grid-cols-6 gap-2 sm:gap-2.5"
        >
            {digits.map((digit, idx) => (
                <input
                    key={idx}
                    ref={(el) => {
                        slotRefs.current[idx] = el;
                    }}
                    id={idx === 0 ? 'gateway-otp-input' : `gateway-otp-slot-${idx}`}
                    data-testid={idx === 0 ? 'gateway-otp-slot-0' : `gateway-otp-slot-${idx}`}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9۰-۹]*"
                    autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                    aria-label={`رقم ${idx + 1} از ۶`}
                    aria-invalid={hasError}
                    aria-describedby={describedBy}
                    disabled={disabled}
                    value={digit}
                    onChange={(e) => handleSlotChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    onPaste={(e) => handlePaste(idx, e)}
                    onFocus={(e) => e.currentTarget.select()}
                    placeholder="•"
                    className="min-h-[52px] w-full rounded-xl border bg-[#04130D]/70 text-center text-lg font-black tabular-nums text-[#FFF5D9] placeholder:text-[#DCE6DF]/25 transition focus:outline-none focus:ring-2 focus:ring-[#E2BC7D] disabled:opacity-50 motion-reduce:transition-none sm:min-h-[56px] sm:text-xl"
                    style={{
                        borderColor: hasError
                            ? 'rgba(252, 165, 165, 0.85)'
                            : digit
                              ? 'rgba(226, 188, 125, 0.72)'
                              : 'rgba(200, 154, 84, 0.42)',
                    }}
                />
            ))}
        </div>
    );
}
