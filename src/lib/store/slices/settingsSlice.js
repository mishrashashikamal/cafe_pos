import { createSlice } from '@reduxjs/toolkit'

const initialState = {
    // Profile section
    profileEditMode: false,
    profileLoading: false,
    profileError: null,

    // Phone update flow
    phoneEditMode: false,
    phoneLoading: false,
    phoneError: null,
    phoneOtpSent: false,
    phoneOtpVerifying: false,

    // Print settings
    printSettingsLoading: false,
    printSettingsError: null,

    // Payment settings
    paymentSettingsLoading: false,
    paymentSettingsError: null,

    // OTP modal
    otpModalOpen: false,
    otpModalType: null, // 'profile' or 'phone'
    otpLoading: false,
    otpError: null,

    // Cafe data
    cafeData: null,
    cafeLoading: false,
    cafeError: null,
}

const settingsSlice = createSlice({
    name: 'settings',
    initialState,
    reducers: {
        // Profile actions
        setProfileEditMode: (state, action) => {
            state.profileEditMode = action.payload
            state.profileError = null
        },
        setProfileLoading: (state, action) => {
            state.profileLoading = action.payload
            if (action.payload) {
                state.profileError = null
            }
        },
        setProfileError: (state, action) => {
            state.profileError = action.payload
            state.profileLoading = false
        },
        clearProfileError: (state) => {
            state.profileError = null
        },

        // Phone update actions
        setPhoneEditMode: (state, action) => {
            state.phoneEditMode = action.payload
            state.phoneError = null
            if (!action.payload) {
                state.phoneOtpSent = false
            }
        },
        setPhoneLoading: (state, action) => {
            state.phoneLoading = action.payload
            if (action.payload) {
                state.phoneError = null
            }
        },
        setPhoneError: (state, action) => {
            state.phoneError = action.payload
            state.phoneLoading = false
        },
        setPhoneOtpSent: (state, action) => {
            state.phoneOtpSent = action.payload
        },
        setPhoneOtpVerifying: (state, action) => {
            state.phoneOtpVerifying = action.payload
        },
        clearPhoneError: (state) => {
            state.phoneError = null
        },

        // Print settings actions
        setPrintSettingsLoading: (state, action) => {
            state.printSettingsLoading = action.payload
            if (action.payload) {
                state.printSettingsError = null
            }
        },
        setPrintSettingsError: (state, action) => {
            state.printSettingsError = action.payload
            state.printSettingsLoading = false
        },
        clearPrintSettingsError: (state) => {
            state.printSettingsError = null
        },

        // Payment settings actions
        setPaymentSettingsLoading: (state, action) => {
            state.paymentSettingsLoading = action.payload
            if (action.payload) {
                state.paymentSettingsError = null
            }
        },
        setPaymentSettingsError: (state, action) => {
            state.paymentSettingsError = action.payload
            state.paymentSettingsLoading = false
        },
        clearPaymentSettingsError: (state) => {
            state.paymentSettingsError = null
        },

        // OTP modal actions
        setOtpModalOpen: (state, action) => {
            state.otpModalOpen = action.payload.open
            state.otpModalType = action.payload.type || null
            if (!action.payload.open) {
                state.otpLoading = false
                state.otpError = null
            }
        },
        setOtpLoading: (state, action) => {
            state.otpLoading = action.payload
            if (action.payload) {
                state.otpError = null
            }
        },
        setOtpError: (state, action) => {
            state.otpError = action.payload
            state.otpLoading = false
        },
        clearOtpError: (state) => {
            state.otpError = null
        },

        // Reset all errors
        clearAllErrors: (state) => {
            state.profileError = null
            state.phoneError = null
            state.printSettingsError = null
            state.paymentSettingsError = null
            state.otpError = null
        },

        // Cafe data actions
        setCafeData: (state, action) => {
            state.cafeData = action.payload
            state.cafeError = null
        },
        setCafeLoading: (state, action) => {
            state.cafeLoading = action.payload
            if (action.payload) {
                state.cafeError = null
            }
        },
        setCafeError: (state, action) => {
            state.cafeError = action.payload
            state.cafeLoading = false
        },
        clearCafeError: (state) => {
            state.cafeError = null
        },

        // Reset all states
        resetSettingsState: (state) => {
            return initialState
        },
    },
})

export const {
    setProfileEditMode,
    setProfileLoading,
    setProfileError,
    clearProfileError,
    setPhoneEditMode,
    setPhoneLoading,
    setPhoneError,
    setPhoneOtpSent,
    setPhoneOtpVerifying,
    clearPhoneError,
    setPrintSettingsLoading,
    setPrintSettingsError,
    clearPrintSettingsError,
    setPaymentSettingsLoading,
    setPaymentSettingsError,
    clearPaymentSettingsError,
    setOtpModalOpen,
    setOtpLoading,
    setOtpError,
    clearOtpError,
    setCafeData,
    setCafeLoading,
    setCafeError,
    clearCafeError,
    clearAllErrors,
    resetSettingsState,
} = settingsSlice.actions

// Selectors
export const selectCafeData = (state) => state.settings.cafeData
export const selectCafeLoading = (state) => state.settings.cafeLoading
export const selectCafeError = (state) => state.settings.cafeError
export const selectTaxRate = (state) => state.settings.cafeData?.paymentSettings?.tax || 0
export const selectServiceChargeRate = (state) => state.settings.cafeData?.paymentSettings?.serviceCharge || 0

export default settingsSlice.reducer
