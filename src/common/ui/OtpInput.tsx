'use client';

import React, { useRef } from 'react';

interface OtpInputProps {
    /** Digits, with spaces for empty boxes. */
    value: string;
    onChange: (value: string) => void;
    length?: number;
    autoFocus?: boolean;
    onComplete?: (value: string) => void;
}

/** Wondrr's one-box-per-digit code input (auth OTP page, WhatsApp OTP modal). */
export default function OtpInput({ value, onChange, length = 6, autoFocus, onComplete }: OtpInputProps) {
    const refs = useRef<(HTMLInputElement | null)[]>([]);
    // Empty boxes are kept as spaces so digits don't shift; complete = /^\d{length}$/.
    const digits = Array.from({ length }, (_, i) => (value[i] ?? '').trim());

    const set = (next: string[]) => {
        const str = next.map((d) => d || ' ').join('').trimEnd();
        onChange(str);
        if (new RegExp(`^\\d{${length}}$`).test(str)) onComplete?.(str);
    };

    const handleChange = (index: number, raw: string) => {
        if (!/^\d*$/.test(raw)) return;
        // Autofill (one-time-code) drops the whole code into one box.
        if (raw.length >= length) {
            set(raw.slice(0, length).split(''));
            refs.current[length - 1]?.focus();
            return;
        }
        const next = [...digits];
        next[index] = raw.slice(-1); // typing over a filled box keeps the new digit
        set(next);
        if (raw && index < length - 1) refs.current[index + 1]?.focus();
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Backspace' && !digits[index] && index > 0) refs.current[index - 1]?.focus();
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
        const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
        if (!pasted) return;
        set(pasted.split(''));
        refs.current[Math.min(pasted.length, length) - 1]?.focus();
    };

    return (
        <div className="flex justify-center gap-3">
            {digits.map((digit, index) => (
                <input
                    key={index}
                    ref={(el) => { refs.current[index] = el; }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? 'one-time-code' : 'off'}
                    autoFocus={autoFocus && index === 0}
                    aria-label={`Digit ${index + 1}`}
                    value={digit}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={handlePaste}
                    className="w-12 h-12 text-center text-2xl font-bold border-2 border-gray-300 rounded-lg focus:border-[#5a4eff] focus:outline-none transition-colors"
                    placeholder="-"
                />
            ))}
        </div>
    );
}
