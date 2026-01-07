import { createSlice } from '@reduxjs/toolkit'
import { authApi } from '../api/authApi'

const initialState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  phoneNumber: null,
  otpSent: false,
  error: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setPhoneNumber: (state, action) => {
      state.phoneNumber = action.payload
    },
    clearError: (state) => {
      state.error = null
    },
    resetAuth: (state) => {
      state.user = null
      state.isAuthenticated = false
      state.phoneNumber = null
      state.otpSent = false
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addMatcher(authApi.endpoints.sendOtp.matchPending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addMatcher(authApi.endpoints.sendOtp.matchFulfilled, (state, action) => {
        state.isLoading = false
        if (action.payload.success) {
          state.otpSent = true
        } else {
          state.error = action.payload.message || 'Failed to send OTP'
        }
      })
      .addMatcher(authApi.endpoints.sendOtp.matchRejected, (state, action) => {
        state.isLoading = false
        state.error = action.error?.data?.message || 'Failed to send OTP'
      })
      
      .addMatcher(authApi.endpoints.verifyOtp.matchPending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addMatcher(authApi.endpoints.verifyOtp.matchFulfilled, (state, action) => {
        state.isLoading = false
        if (action.payload.success) {
          state.isAuthenticated = true
          state.otpSent = false
        } else {
          state.error = action.payload.message || 'Invalid OTP'
        }
      })
      .addMatcher(authApi.endpoints.verifyOtp.matchRejected, (state, action) => {
        state.isLoading = false
        state.error = action.error?.data?.message || 'Failed to verify OTP'
      })
      
      .addMatcher(authApi.endpoints.getMe.matchFulfilled, (state, action) => {
        if (action.payload.success) {
          state.user = action.payload.cafe
          state.isAuthenticated = true
        } else {
          state.user = null
          state.isAuthenticated = false
        }
      })
      .addMatcher(authApi.endpoints.getMe.matchRejected, (state) => {
        state.user = null
        state.isAuthenticated = false
      })
      
      .addMatcher(authApi.endpoints.logout.matchFulfilled, (state) => {
        state.user = null
        state.isAuthenticated = false
        state.phoneNumber = null
        state.otpSent = false
        state.error = null
      })
  },
})

export const { setPhoneNumber, clearError, resetAuth } = authSlice.actions
export default authSlice.reducer
