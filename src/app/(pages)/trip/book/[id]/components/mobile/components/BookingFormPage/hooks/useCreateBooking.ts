import { useBookingFormStore, selectEffectiveCoupon } from './useBookingFormStore';
import usePostData from '@/services/usePostData';
import { API_ENDPOINTS } from '@/common/constants/apiEndpoints';
import { validators } from '@/common/utils/formValidators';
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from 'react';
import { notify } from '@/common/utils/notify';
import { errorMessage, isPhoneUnverified, verifyPhoneOtp } from '@/common/components/composites/PhoneOtpModal';


export function useCreateBooking(tripId: string) {
    const {
        guests,
        selectedBatchId,
        selectedMeetingPointIdx,
        selectedAddOnIdx,
        selectedExtraAddOnIdx,
        selectedTransportAddOnIdx,
        selectedActivityAddOnIdx,
        selectedTravelIdx,
        foodPreference,
        referralInput,
        fullName,
        email,
        phone,
        setErrors,
        setTouched,
        pricingTiers,
        addOns,
        meetingPoints,
    } = useBookingFormStore();
    const appliedCoupon = useBookingFormStore(selectEffectiveCoupon);

    const router = useRouter();
    const searchParams = useSearchParams();

    const params = new URLSearchParams(searchParams.toString());

    // WhatsApp OTP step: a paid booking is saved first (lead captured), then verified
    // before review; a free one confirms on creation, so it is verified first and retried.
    const [otpOpen, setOtpOpen] = useState(false);
    const pending = useRef<{ bookingId?: string; payload?: Record<string, unknown> }>({});
    const phoneToken = useRef<string>('');

    const goToReview = (bookingId: string) => {
        params.set("bookingId", bookingId);
        params.set("step", "review");
        router.push(`?${params.toString()}`);
    };

    const createBookingMutation = usePostData<{ data: { bookingId: string; isFree?: boolean; orderId?: string; needsPhoneVerification?: boolean } }>({
        url: API_ENDPOINTS.BOOKINGS.START,
        enableNotifications: false,
        onSuccess: (data) => {
            // Free (₹0) bookings are already confirmed server-side — straight to confirmation.
            if (data?.data?.isFree && data.data.orderId) {
                router.push(`/trip/book/success?orderId=${encodeURIComponent(data.data.orderId)}`);
                return;
            }
            const newBookingId: string = data?.data?.bookingId;

            localStorage.setItem(`booking_${tripId}`, newBookingId);

            if (data?.data?.needsPhoneVerification) {
                pending.current = { bookingId: newBookingId };
                setOtpOpen(true);
                return;
            }
            goToReview(newBookingId);
        },
        onError: (error, variables) => {
            if (isPhoneUnverified(error)) {
                pending.current = { payload: variables };
                setOtpOpen(true);
                return;
            }
            notify.error(errorMessage(error, 'Something went wrong!'));
        },
    });

    const phoneOtp = {
        open: otpOpen,
        phone,
        onClose: () => setOtpOpen(false),
        verifyOtp: async (otp: string) => {
            phoneToken.current = await verifyPhoneOtp(phone, otp, pending.current.bookingId);
        },
        onVerified: () => {
            setOtpOpen(false);
            const { bookingId, payload } = pending.current;
            if (payload) createBookingMutation.mutate({ ...payload, phoneToken: phoneToken.current });
            else if (bookingId) goToReview(bookingId);
        },
    };

    const handleContinue = async () => {
        const newErrors: Record<string, string> = {
            fullName: validators.fullName(fullName) || '',
            email: validators.email(email) || '',
            phone: validators.phone(phone) || '',
        };
        setErrors(newErrors);
        setTouched({ fullName: true, email: true, phone: true });
        if (Object.values(newErrors).some(Boolean)) return;

        const addOnIds = [
            selectedAddOnIdx !== null && addOns[selectedAddOnIdx] ? addOns[selectedAddOnIdx]._id : null,
            selectedExtraAddOnIdx !== null && addOns[selectedExtraAddOnIdx] ? addOns[selectedExtraAddOnIdx]._id : null,
            selectedTransportAddOnIdx !== null && addOns[selectedTransportAddOnIdx] ? addOns[selectedTransportAddOnIdx]._id : null,
            selectedActivityAddOnIdx !== null && addOns[selectedActivityAddOnIdx] ? addOns[selectedActivityAddOnIdx]._id : null,
        ].filter((id): id is string => !!id);

        createBookingMutation.mutate({
            email,
            fullName,
            phoneNumber: phone,
            batchId: params.get('batchId'),
            numberOfPeople: guests,
            couponCode: appliedCoupon?.code || undefined,
            referralCode: referralInput || undefined,
            travelOptionId: selectedTravelIdx !== null && pricingTiers[selectedTravelIdx] ? pricingTiers[selectedTravelIdx]._id : undefined,
            addOnIds,
            meetingPointId: meetingPoints[selectedMeetingPointIdx]?.locationId,
            mealPreference: foodPreference,
        });

    };

    return { handleContinue, isLoading: createBookingMutation.isPending, phoneOtp };
}