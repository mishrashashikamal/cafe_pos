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
    api.dispatch(setLoading({ key: 'campaigns', isLoading: true }))
    try {
        const result = await baseQueryWithLoading(args, api, extraOptions)
        return result
    } finally {
        api.dispatch(setLoading({ key: 'campaigns', isLoading: false }))
    }
}

export const campaignApi = createApi({
    reducerPath: 'campaignApi',
    baseQuery: baseQueryWithLoadingInterceptor,
    tagTypes: ['Campaign'],
    endpoints: (builder) => ({
        getCampaigns: builder.query({
            query: ({ page = 1, limit = 10, search, status, foodPreference, localPreference, startDate, endDate, sortBy, sortOrder } = {}) => {
                const params = new URLSearchParams({
                    page: page.toString(),
                    limit: limit.toString(),
                })

                if (search) params.append('search', search)
                if (status) params.append('status', status)
                if (foodPreference) params.append('foodPreference', foodPreference)
                if (localPreference) params.append('localPreference', localPreference)
                if (startDate) params.append('startDate', startDate)
                if (endDate) params.append('endDate', endDate)
                if (sortBy) params.append('sortBy', sortBy)
                if (sortOrder) params.append('sortOrder', sortOrder)

                return `/get-all-campaign?${params.toString()}`
            },
            providesTags: ['Campaign'],
        }),
        createCampaign: builder.mutation({
            query: (campaignData) => ({
                url: '/create-campaign',
                method: 'POST',
                body: campaignData,
            }),
            invalidatesTags: ['Campaign'],
        }),
    }),
})

export const { useGetCampaignsQuery, useCreateCampaignMutation } = campaignApi
