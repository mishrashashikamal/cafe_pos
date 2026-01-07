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
    api.dispatch(setLoading({ key: 'orders', isLoading: true }))

    try {
        const result = await baseQueryWithLoading(args, api, extraOptions)
        return result
    } finally {
        api.dispatch(setLoading({ key: 'orders', isLoading: false }))
    }
}

export const orderApi = createApi({
    reducerPath: 'orderApi',
    baseQuery: baseQueryWithLoadingInterceptor,
    tagTypes: ['Order'],
    endpoints: (builder) => ({
        createOrder: builder.mutation({
            query: (orderData) => ({
                url: '/create-order',
                method: 'POST',
                body: orderData,
            }),
            invalidatesTags: ['Order'],
        }),
        getOrders: builder.query({
            query: ({ page = 1, limit = 10, status, orderType, tableNumber } = {}) => {
                const params = new URLSearchParams({
                    page: page.toString(),
                    limit: limit.toString(),
                })

                if (status) params.append('status', status)
                if (orderType) params.append('orderType', orderType)
                if (tableNumber) params.append('tableNumber', tableNumber)

                return `/get-orders?${params.toString()}`
            },
            providesTags: ['Order'],
        }),
        getOrderById: builder.query({
            query: (orderId) => `/get-order/${orderId}`,
            providesTags: (result, error, orderId) => [{ type: 'Order', id: orderId }],
        }),
        updateOrder: builder.mutation({
            query: ({ orderId, orderData }) => ({
                url: `/update-order/${orderId}`,
                method: 'PUT',
                body: orderData,
            }),
            invalidatesTags: (result, error, { orderId }) => [
                'Order',
                { type: 'Order', id: orderId }
            ],
        }),
        updateOrderStatus: builder.mutation({
            query: ({ orderId, status }) => ({
                url: `/update-order-status/${orderId}`,
                method: 'PUT',
                body: { status },
            }),
            invalidatesTags: (result, error, { orderId }) => [
                'Order',
                { type: 'Order', id: orderId }
            ],
        }),
        getPendingOrders: builder.query({
            query: () => '/get-pending-orders',
            providesTags: ['Order'],
        }),
        acceptOrder: builder.mutation({
            query: (orderId) => ({
                url: `/accept-order/${orderId}`,
                method: 'PUT',
            }),
            invalidatesTags: ['Order'],
        }),
        rejectOrder: builder.mutation({
            query: (orderId) => ({
                url: `/reject-order/${orderId}`,
                method: 'PUT',
            }),
            invalidatesTags: ['Order'],
        }),
    }),
})

export const {
    useCreateOrderMutation,
    useGetOrdersQuery,
    useGetOrderByIdQuery,
    useUpdateOrderMutation,
    useUpdateOrderStatusMutation,
    useGetPendingOrdersQuery,
    useAcceptOrderMutation,
    useRejectOrderMutation,
} = orderApi
