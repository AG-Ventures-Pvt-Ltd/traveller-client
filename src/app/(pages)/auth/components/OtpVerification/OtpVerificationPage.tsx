'use client';

import React, { useState, useEffect } from 'react';
import OtpInput from '@/common/ui/OtpInput';
import { signIn } from 'next-auth/react';
import { rememberAuthIntent } from '@/common/components/AnalyticsIdentity';
import { useRouter, useSearchParams } from 'next/navigation';
import Button from '@/common/ui/Buttons/Button';
import { notify } from '@/common/utils/notify';
import usePostData from '@/services/usePostData';
import { API_ENDPOINTS } from '@/common/constants/apiEndpoints';
import { useGetData } from '@/services/useGetData';
import PhoneNumberPromptPage from '../PhoneNumberPrompt/PhoneNumberPromptPage';
import SideBanner from '../SideBanner';
import { claimSpinReward } from '@/common/utils/claimSpinReward';

interface OtpVerificationPageProps {
    email: string;
    mode: string;
}

export default function OtpVerificationPage({
    email,
    mode,
}: OtpVerificationPageProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const redirectUrl = searchParams.get('redirectUrl') || '/';
    
    const [otp, setOtp] = useState('');
    const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
    const [isResending, setIsResending] = useState(false);
    const [isVerifying, setIsVerifying] = useState(false);
    const [showPhonePrompt, setShowPhonePrompt] = useState(false);

    const { refetch: checkPhoneExists } = useGetData<{ exists: boolean }>(
        API_ENDPOINTS.USER.VALIDATE_PHONE,
        { enabled: false, queryKey: [API_ENDPOINTS.USER.VALIDATE_PHONE] }
    );

    const resendOtpMutation = usePostData({
        url: API_ENDPOINTS.USER.SEND_OTP,
    });
    useEffect(() => {
        if (timeLeft <= 0) return;

        const timer = setInterval(() => {
            setTimeLeft((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft]);

    // Verify OTP via next-auth signIn
    const handleVerifyOtp = async () => {
        const otpCode = otp;

        if (!/^\d{6}$/.test(otpCode)) {
            notify.error('Please enter all 6 digits');
            return;
        }

        setIsVerifying(true);
        // Stashed rather than tracked here: the session — and so the login /
        // sign_up event — only exists once signIn succeeds.
        rememberAuthIntent('otp', mode === 'signup');
        try {
            const result = await signIn('credentials', {
                email,
                otp: otpCode,
                provider: 'otp',
                mode,
            });

            if (result?.error) {
                let errorMessage = 'OTP verification failed!';
                try {
                    const parsed = JSON.parse(result.error);
                    errorMessage = parsed.message || errorMessage;
                } catch {
                    errorMessage = result.error;
                }
                notify.error(errorMessage);
                return;
            }

            if (result?.ok) {
                 if (mode === 'signup') {
                     await claimSpinReward();
                     router.push(redirectUrl);
                 } else {
                     // For login, check if user has a phone number
                     try {
                         const { data: phoneData } = await checkPhoneExists();
                         if (!phoneData?.exists) {
                             setShowPhonePrompt(true);
                             return;
                         }
                     } catch {
                         // If check fails, just redirect normally
                     }
                     router.push(redirectUrl);
                 }  
            }
        } catch (error) {
            notify.error((error as Error)?.message || 'OTP verification failed!');
        } finally {
            setIsVerifying(false);
        }
    };

    // Resend OTP
    const handleResendOtp = async () => {
        setIsResending(true);
        try {
            await resendOtpMutation.mutateAsync({
                email,
                mode,
                type: 'user',
            });

            setOtp('');
            setTimeLeft(300);
            notify.success('OTP resent successfully!');
        } catch (error) {
            const axiosError = error as {
                response?: { data?: { message?: string } };
            };
            const errorMessage =
                axiosError?.response?.data?.message ||
                (error as Error)?.message ||
                'Failed to resend OTP!';
            notify.error(errorMessage);
        } finally {
            setIsResending(false);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    if (showPhonePrompt) {
        return (
            <div className="flex bg-[#fff9f4] min-h-screen">
                <div className='md:w-1/2'>
                    <SideBanner />
                </div>
                <div className="w-full md:w-1/2 flex flex-col justify-center items-center px-[10%] sm:px-[14%] md:px-[4%] lg:px-[8%] xl:px-[12%] py-8 bg-[#fff9f4]">
                    <PhoneNumberPromptPage onDone={() => router.push(redirectUrl)} />
                </div>
            </div>
        );
    }

    return (
        <div className="w-full max-w-md mx-8">
            {/* Header */}
            <div className="flex flex-col gap-2 mb-20 w-full text-center">
                <h1 className="text-black text-3xl font-extrabold font-['Rubik']">
                    Enter OTP
                </h1>
                <p className="text-gray-600 text-sm font-medium font-['Rubik']">
                    We sent an otp to <br />
                    <span className="font-semibold text-black">{email}</span>
                </p>
            </div>

            {/* OTP Input Fields */}
            <div className="mb-8">
                <OtpInput value={otp} onChange={setOtp} />
            </div>

            {/* Timer and Resend */}
            <div className="text-center mb-6">
                {timeLeft > 0 ? (
                    <p className="text-gray-600 text-sm">
                        Resend code in{' '}
                        <span className="font-semibold text-black">{formatTime(timeLeft)}</span>
                    </p>
                ) : (
                    <button
                        onClick={handleResendOtp}
                        disabled={isResending}
                        className="text-[#5a4eff] underline font-medium text-sm hover:text-[#4a3edd] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isResending ? 'Resending...' : 'Resend Code'}
                    </button>
                )}
            </div>

            {/* Verify Button — sticky to the viewport bottom on mobile, in-flow on desktop
                (fixed + w-full would span the whole screen and overlap the side banner) */}
            <div className='fixed bottom-0 left-0 w-full px-6 pb-8 md:static md:px-0 md:pb-0 md:mt-4'>
                <Button
                    variant="purple"
                    type="button"
                    fullWidth
                    onClick={handleVerifyOtp}
                    disabled={!/^\d{6}$/.test(otp) || isVerifying}
                    className="mb-4"
                >
                    {isVerifying ? 'Verifying...' : 'Verify OTP'}
                </Button>
            </div>
            {/* Change Email Link */}
            <div className="text-center">
                <p className="text-gray-600 text-sm">
                    Wrong email?{' '}
                    <button
                        onClick={() => window.history.back()}
                        className="text-[#5a4eff] underline font-medium hover:text-[#4a3edd]"
                    >
                        Go back
                    </button>
                </p>
            </div>
        </div>
    );
}
