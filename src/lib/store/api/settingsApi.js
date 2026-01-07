import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const baseQuery = fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL + '/api/v1/cafe-admin',
    credentials: 'include',
    prepareHeaders: (headers, { getState }) => {
        const token = getState().auth.token
        if (token) {
            headers.set('authorization', `Bearer ${token}`)
        }
        return headers
    },
})

export const settingsApi = createApi({
    reducerPath: 'settingsApi',
    baseQuery,
    tagTypes: ['Cafe', 'Settings'],
    endpoints: (builder) => ({
        // Get cafe details
        getCafeDetails: builder.query({
            query: () => '/me',
            providesTags: ['Cafe'],
        }),

        // Profile update OTP flow
        sendProfileUpdateOtp: builder.mutation({
            query: () => ({
                url: '/send-profile-update-otp',
                method: 'POST',
            }),
            invalidatesTags: ['Cafe'],
        }),

        verifyProfileUpdateOtp: builder.mutation({
            query: (otp) => ({
                url: '/verify-profile-update-otp',
                method: 'POST',
                body: { otp },
            }),
            invalidatesTags: ['Cafe'],
        }),

        updateProfile: builder.mutation({
            query: (data) => ({
                url: '/update-profile',
                method: 'POST',
                body: data,
            }),
            invalidatesTags: ['Cafe'],
        }),

        // Phone update flow
        checkPhoneAvailability: builder.mutation({
            query: (data) => ({
                url: '/check-phone-availability',
                method: 'POST',
                body: data,
            }),
        }),

        sendPhoneUpdateOtp: builder.mutation({
            query: (data) => ({
                url: '/send-phone-update-otp',
                method: 'POST',
                body: data,
            }),
        }),

        verifyPhoneUpdateOtp: builder.mutation({
            query: (data) => ({
                url: '/verify-phone-update-otp',
                method: 'POST',
                body: data,
            }),
            invalidatesTags: ['Cafe'],
        }),

        // Print settings
        updatePrintSettings: builder.mutation({
            query: (printSettings) => ({
                url: '/update-print-settings',
                method: 'POST',
                body: { printSettings },
            }),
            invalidatesTags: ['Cafe'],
        }),

        // Payment settings
        updatePaymentSettings: builder.mutation({
            query: (paymentSettings) => ({
                url: '/update-payment-settings',
                method: 'POST',
                body: { paymentSettings },
            }),
            invalidatesTags: ['Cafe'],
        }),
    }),
})

export const {
    useGetCafeDetailsQuery,
    useSendProfileUpdateOtpMutation,
    useVerifyProfileUpdateOtpMutation,
    useUpdateProfileMutation,
    useCheckPhoneAvailabilityMutation,
    useSendPhoneUpdateOtpMutation,
    useVerifyPhoneUpdateOtpMutation,
    useUpdatePrintSettingsMutation,
    useUpdatePaymentSettingsMutation,
} = settingsApi
