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
    api.dispatch(setLoading({ key: 'customers', isLoading: true }))

    try {
        const result = await baseQueryWithLoading(args, api, extraOptions)
        return result
    } finally {
        api.dispatch(setLoading({ key: 'customers', isLoading: false }))
    }
}

export const customerApi = createApi({
    reducerPath: 'customerApi',
    baseQuery: baseQueryWithLoadingInterceptor,
    tagTypes: ['Customer'],
    endpoints: (builder) => ({
        getCustomers: builder.query({
            query: ({
                page = 1,
                limit = 10,
                search,
                foodPreference,
                local,
                sortBy = 'createdAt',
                sortOrder = 'desc'
            } = {}) => {
                const params = new URLSearchParams({
                    page: page.toString(),
                    limit: limit.toString(),
                    sortBy,
                    sortOrder,
                })

                if (search) params.append('search', search)
                if (foodPreference) params.append('foodPreference', foodPreference)
                if (local !== undefined && local !== null) params.append('local', local.toString())

                return `/get-all-user?${params.toString()}`
            },
            providesTags: ['Customer'],
        }),
    }),
})

export const {
    useGetCustomersQuery,
} = customerApi
