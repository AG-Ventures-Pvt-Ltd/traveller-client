'use client';

import { useEffect, useRef, useState } from 'react';
import { WhatsappLogoIcon } from '@phosphor-icons/react';
import Modal from '@/common/ui/Modal';
import Button from '@/common/ui/Buttons/Button';
import { baseAPI } from '@/services/baseApi';
import { API_ENDPOINTS } from '@/common/constants/apiEndpoints';

const RESEND_AFTER_SEC = 30;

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

export default function PhoneOtpModal({ open, phone, onClose, sendOtp, verifyOtp, onVerified }: PhoneOtpModalProps) {
    const [otp, setOtp] = useState('');
    const [error, setError] = useState('');
    const [sending, setSending] = useState(false);
    const [verifying, setVerifying] = useState(false);
    const [resendIn, setResendIn] = useState(0);
    const sentForOpen = useRef(false);

    const send = async () => {
        setSending(true);
        setError('');
        try {
            await (sendOtp ? sendOtp() : sendPhoneOtp(phone));
            setResendIn(RESEND_AFTER_SEC);
        } catch (e) {
            setError(errorMessage(e, 'Could not send the code. Please try again.'));
        } finally {
            setSending(false);
        }
    };

    // One send per opening; reset when closed.
    useEffect(() => {
        if (open && !sentForOpen.current) {
            sentForOpen.current = true;
            setOtp('');
            send();
        }
        if (!open) sentForOpen.current = false;
    }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        if (resendIn <= 0) return;
        const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
        return () => clearTimeout(t);
    }, [resendIn]);

    const verify = async () => {
        if (otp.length !== 6) return;
        setVerifying(true);
        setError('');
        try {
            await verifyOtp(otp);
            onVerified();
        } catch (e) {
            setError(errorMessage(e, 'Verification failed. Please try again.'));
        } finally {
            setVerifying(false);
        }
    };

    return (
        <Modal open={open} onClose={onClose} showButtons={false}>
            <div className="flex flex-col gap-4 font-['Rubik']">
                <div className="flex flex-col items-center gap-2 text-center">
                    <WhatsappLogoIcon size={40} weight="fill" className="text-[#25D366]" />
                    <h2 className="text-xl font-semibold">Verify your phone</h2>
                    <p className="text-sm text-gray-600">
                        {sending ? 'Sending a code on WhatsApp to' : 'Enter the 6-digit code we sent on WhatsApp to'}
                        <br />
                        <span className="font-semibold text-black">+91 {phone}</span>
                    </p>
                </div>

                <input
                    value={otp}
                    onChange={(e) => { setOtp(e.target.value.replace(/\D/g, '').slice(0, 6)); setError(''); }}
                    onKeyDown={(e) => e.key === 'Enter' && verify()}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="------"
                    aria-label="Verification code"
                    autoFocus
                    className="w-full text-center text-2xl tracking-[0.5em] font-bold border-2 border-gray-300 rounded-lg py-3 focus:border-[#5a4eff] focus:outline-none"
                />

                {error && <p className="text-sm text-red-600 text-center">{error}</p>}

                <Button variant="yellow" fullWidth onClick={verify} disabled={otp.length !== 6 || verifying}>
                    {verifying ? 'Verifying...' : 'Verify & Continue'}
                </Button>

                <div className="text-center text-sm text-gray-600">
                    {resendIn > 0 ? (
                        <>Resend code in <span className="font-semibold text-black">0:{String(resendIn).padStart(2, '0')}</span></>
                    ) : (
                        <button type="button" onClick={send} disabled={sending} className="text-[#5a4eff] underline font-medium disabled:opacity-50">
                            {sending ? 'Sending...' : 'Resend code'}
                        </button>
                    )}
                </div>
            </div>
        </Modal>
    );
}
