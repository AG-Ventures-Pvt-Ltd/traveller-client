'use client';

import React, { useState } from 'react';
import { PhoneIcon } from '@phosphor-icons/react';
import Button from '@/common/ui/Buttons/Button';
import CustomInput from '@/common/ui/CustomInput';
import { notify } from '@/common/utils/notify';
import PhoneOtpModal, { verifyPhoneOtp } from '@/common/components/composites/PhoneOtpModal';

interface PhoneNumberPromptPageProps {
    onDone: () => void; // called after saving or skipping
}

export default function PhoneNumberPromptPage({ onDone }: PhoneNumberPromptPageProps) {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [error, setError] = useState('');

    const [otpOpen, setOtpOpen] = useState(false);

    // Saved by the verify call itself (logged-in user), so only a verified number is stored.
    const handleSubmit = () => {
        const mobile = phoneNumber.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
        if (!/^[6-9]\d{9}$/.test(mobile)) {
            setError('Please enter a valid 10-digit mobile number');
            return;
        }
        setPhoneNumber(mobile);
        setOtpOpen(true);
    };

    return (
        <div className="w-full max-w-sm flex flex-col gap-6">
            <div className="flex flex-col gap-2 text-center">
                <h1 className="text-black text-3xl font-extrabold font-['Rubik']">
                    Add Phone Number
                </h1>
            </div>

            <div className="flex flex-col gap-1.5">
                <CustomInput
                    type="tel"
                    placeholder="Phone Number"
                    value={phoneNumber}
                    onChange={(e) => {
                        setPhoneNumber(e.target.value);
                        setError('');
                    }}
                    icon={PhoneIcon}
                />
                {error && (
                    <p className="text-xs text-red-500 pl-1">{error}</p>
                )}
            </div>

            <div className="flex flex-col gap-3">
                <Button
                    variant="purple"
                    type="button"
                    fullWidth
                    onClick={handleSubmit}
                >
                    Verify on WhatsApp
                </Button>
            </div>
            <PhoneOtpModal
                open={otpOpen}
                phone={phoneNumber}
                onClose={() => setOtpOpen(false)}
                verifyOtp={(otp) => verifyPhoneOtp(phoneNumber, otp)}
                onVerified={() => {
                    setOtpOpen(false);
                    notify.success('Phone number verified!');
                    onDone();
                }}
            />
        </div>
    );
}
