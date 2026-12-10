'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import MobileModal from '@/common/ui/MobileModal';
import Button from '@/common/components/atoms/Button';
import OtpInput from '@/common/ui/OtpInput';
import { baseAPI } from '@/services/baseApi';
import { API_ENDPOINTS } from '@/common/constants/apiEndpoints';

const RESEND_AFTER_SEC = 60;
const MAX_RESENDS = 2;
const CODE_VALID_MS = 10 * 60 * 1000; // server OTP expiry

// ponytail: client-side only; the server's own limit is a 30s cooldown per number.
// Module-level so closing/reopening the modal can't fire extra sends while a code is valid.
const sends = new Map<string, { sentAt: number; resends: number }>();

export const errorMessage = (error: unknown, fallback: string) =>
    (error as { response?: { data?: { message?: string } } })?.response?.data?.message
    || (error as Error)?.message
    || fallback;

export const isPhoneUnverified = (error: unknown) =>
    (error as { response?: { status?: number } })?.response?.status === 428;

// Default send/verify for booking + profile flows. Verify returns a short-lived
// phoneToken (used to retry a free booking); with bookingId it also marks that booking.
export const sendPhoneOtp = (phone: string) =>
    baseAPI.post(API_ENDPOINTS.USER.PHONE_OTP_SEND, { phone });

export const verifyPhoneOtp = async (phone: string, otp: string, bookingId?: string) => {
    const res = await baseAPI.post(API_ENDPOINTS.USER.PHONE_OTP_VERIFY, { phone, otp, bookingId });
    return res.data?.data?.phoneToken as string;
};

interface PhoneOtpModalProps {
    open: boolean;
    phone: string;
    onClose: () => void;
    /** Throw to show the error. Defaults to the phone-verification endpoints. */
    sendOtp?: () => Promise<unknown>;
    verifyOtp: (otp: string) => Promise<unknown>;
    onVerified: () => void;
}

const secondsLeft = (phone: string) => {
    const s = sends.get(phone);
    return s ? Math.max(0, RESEND_AFTER_SEC - Math.floor((Date.now() - s.sentAt) / 1000)) : 0;
};

export default function PhoneOtpModal({ open, phone, onClose, sendOtp, verifyOtp, onVerified }: PhoneOtpModalProps) {
    const [otp, setOtp] = useState('');
    const [error, setError] = useState('');
    const [sending, setSending] = useState(false);
    const [verifying, setVerifying] = useState(false);
    const [resendIn, setResendIn] = useState(0);
    const [resendsLeft, setResendsLeft] = useState(MAX_RESENDS);

    const send = async (isResend: boolean) => {
        setSending(true);
        setError('');
        try {
            await (sendOtp ? sendOtp() : sendPhoneOtp(phone));
            const prev = sends.get(phone);
            const resends = isResend ? (prev?.resends ?? 0) + 1 : 0;
            sends.set(phone, { sentAt: Date.now(), resends });
            setResendsLeft(MAX_RESENDS - resends);
            setResendIn(RESEND_AFTER_SEC);
        } catch (e) {
            setError(errorMessage(e, 'Could not send the code. Please try again.'));
        } finally {
            setSending(false);
        }
    };

    // On open: send a code, unless one sent to this number is still valid.
    useEffect(() => {
        if (!open) return;
        setOtp('');
        setError('');
        const prev = sends.get(phone);
        if (prev && Date.now() - prev.sentAt < CODE_VALID_MS) {
            setResendsLeft(MAX_RESENDS - prev.resends);
            setResendIn(secondsLeft(phone));
        } else {
            send(false);
        }
    }, [open, phone]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        if (resendIn <= 0) return;
        const t = setTimeout(() => setResendIn(secondsLeft(phone)), 1000);
        return () => clearTimeout(t);
    }, [resendIn, phone]);

    const verify = async (code = otp) => {
        if (!/^\d{6}$/.test(code) || verifying) return;
        setVerifying(true);
        setError('');
        try {
            await verifyOtp(code);
            sends.delete(phone);
            onVerified();
        } catch (e) {
            setError(errorMessage(e, 'Verification failed. Please try again.'));
        } finally {
            setVerifying(false);
        }
    };

    return (
        <MobileModal isOpen={open} onClose={onClose} title="Verify your phone">
            <div className="text-center">
                <Image
                    src="/icons/whatsapp_logo.png"
                    alt="WhatsApp"
                    width={56}
                    height={56}
                    className="mx-auto mb-4"
                />
                <p className="text-sm text-neutral-600 mb-5">
                    {sending ? 'Sending a code on WhatsApp to ' : 'Enter the 6-digit code we sent on WhatsApp to '}
                    <span className="font-semibold text-neutral-900">+91 {phone}</span>
                </p>

                <OtpInput value={otp} onChange={(v) => { setOtp(v); setError(''); }} onComplete={verify} autoFocus />

                {error && <p className="text-sm text-red-600 mt-3">{error}</p>}

                <Button
                    onClick={() => verify()}
                    fullWidth
                    disabled={!/^\d{6}$/.test(otp) || verifying}
                    className="!bg-[#EEA0FF] hover:!opacity-90 !text-black !rounded-xl font-semibold !mt-5 !py-4 !text-base"
                >
                    {verifying ? 'Verifying...' : 'Verify & Continue'}
                </Button>

                <div className="text-sm text-neutral-500 mt-3 py-1">
                    {resendIn > 0 ? (
                        <>Resend code in <span className="font-semibold text-neutral-900">{Math.floor(resendIn / 60)}:{String(resendIn % 60).padStart(2, '0')}</span></>
                    ) : resendsLeft > 0 ? (
                        <button type="button" onClick={() => send(true)} disabled={sending} className="text-[#5a4eff] underline font-medium disabled:opacity-50">
                            {sending ? 'Sending...' : 'Resend code'}
                        </button>
                    ) : (
                        <>Didn&apos;t get the code? Please try again in a few minutes.</>
                    )}
                </div>
            </div>
        </MobileModal>
    );
}
