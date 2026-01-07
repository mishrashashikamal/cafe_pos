import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { setLoading } from '../slices/loadingSlice'

const BASE_URL = process.env.NEXT_PUBLIC_API_URL 

const baseQueryWithLoading = fetchBaseQuery({
  baseUrl: `${BASE_URL}/api/v1/cafe-admin`,
  credentials: 'include',
  prepareHeaders: (headers) => {
    headers.set('accept', 'application/json')
    headers.set('Content-Type', 'application/json')
    return headers
  },
})

const baseQueryWithLoadingInterceptor = async (args, api, extraOptions) => {
  const endpoint = typeof args === 'string' ? args : args.url
  let loadingKey = 'auth'

  if (endpoint.includes('/me')) loadingKey = 'app'
  if (endpoint.includes('/send-otp')) loadingKey = 'auth'
  if (endpoint.includes('/verify-otp')) loadingKey = 'auth'
  if (endpoint.includes('/logout')) loadingKey = 'auth'

  api.dispatch(setLoading({ key: loadingKey, isLoading: true }))

  try {
    const result = await baseQueryWithLoading(args, api, extraOptions)
    return result
  } finally {
    api.dispatch(setLoading({ key: loadingKey, isLoading: false }))
  }
}

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: baseQueryWithLoadingInterceptor,
  tagTypes: ['Auth', 'User'],
  endpoints: (builder) => ({
    sendOtp: builder.mutation({
      query: (phone) => ({
        url: '/send-otp',
        method: 'POST',
        body: { phone },
      }),
    }),

    verifyOtp: builder.mutation({
      query: ({ phone, otp }) => ({
        url: '/verify-otp',
        method: 'POST',
        body: { phone, otp },
      }),
      invalidatesTags: ['Auth'],
    }),

    getMe: builder.query({
      query: () => '/me',
      providesTags: ['User'],
    }),

    logout: builder.mutation({
      query: () => ({
        url: '/logout',
        method: 'POST',
        body: {},
      }),
      invalidatesTags: ['Auth', 'User'],
    }),
  }),
})

export const {
  useSendOtpMutation,
  useVerifyOtpMutation,
  useGetMeQuery,
  useLogoutMutation,
} = authApi
