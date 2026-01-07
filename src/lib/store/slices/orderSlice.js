import { createSlice } from '@reduxjs/toolkit'
import { orderApi } from '../api/orderApi'

const initialState = {
    currentOrder: null,
    orderHistory: [],
    orders: [],
    selectedOrder: null,
    pagination: {
        currentPage: 1,
        totalPages: 1,
        totalOrders: 0,
        hasNextPage: false,
        hasPrevPage: false,
    },
    filters: {
        status: 'all',
        orderType: 'all',
        tableNumber: '',
    },
    error: null,
    isCreating: false,
    isLoading: false,
}

const orderSlice = createSlice({
    name: 'order',
    initialState,
    reducers: {
        clearCurrentOrder: (state) => {
            state.currentOrder = null
        },
        clearError: (state) => {
            state.error = null
        },
        setCurrentOrder: (state, action) => {
            state.currentOrder = action.payload
        },
        setSelectedOrder: (state, action) => {
            state.selectedOrder = action.payload
        },
        setFilters: (state, action) => {
            state.filters = { ...state.filters, ...action.payload }
        },
        clearFilters: (state) => {
            state.filters = {
                status: 'all',
                orderType: 'all',
                tableNumber: '',
            }
        },
    },
    extraReducers: (builder) => {
        builder
            // Create Order
            .addMatcher(orderApi.endpoints.createOrder.matchPending, (state) => {
                state.isCreating = true
                state.error = null
            })
            .addMatcher(orderApi.endpoints.createOrder.matchFulfilled, (state, action) => {
                state.isCreating = false
                if (action.payload.success) {
                    state.currentOrder = action.payload.data
                    state.orderHistory.unshift(action.payload.data)
                } else {
                    state.error = action.payload.message || 'Failed to create order'
                }
            })
            .addMatcher(orderApi.endpoints.createOrder.matchRejected, (state, action) => {
                state.isCreating = false
                state.error = action.error?.data?.message || 'Failed to create order'
            })
            // Get Orders
            .addMatcher(orderApi.endpoints.getOrders.matchPending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addMatcher(orderApi.endpoints.getOrders.matchFulfilled, (state, action) => {
                state.isLoading = false
                if (action.payload.success) {
                    state.orders = action.payload.data.orders
                    state.pagination = action.payload.data.pagination
                } else {
                    state.error = action.payload.message || 'Failed to fetch orders'
                }
            })
            .addMatcher(orderApi.endpoints.getOrders.matchRejected, (state, action) => {
                state.isLoading = false
                state.error = action.error?.data?.message || 'Failed to fetch orders'
            })
            // Get Order By ID
            .addMatcher(orderApi.endpoints.getOrderById.matchPending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addMatcher(orderApi.endpoints.getOrderById.matchFulfilled, (state, action) => {
                state.isLoading = false
                if (action.payload.success) {
                    state.selectedOrder = action.payload.data
                } else {
                    state.error = action.payload.message || 'Failed to fetch order'
                }
            })
            .addMatcher(orderApi.endpoints.getOrderById.matchRejected, (state, action) => {
                state.isLoading = false
                state.error = action.error?.data?.message || 'Failed to fetch order'
            })
            // Update Order
            .addMatcher(orderApi.endpoints.updateOrder.matchPending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addMatcher(orderApi.endpoints.updateOrder.matchFulfilled, (state, action) => {
                state.isLoading = false
                if (action.payload.success) {
                    state.selectedOrder = action.payload.data
                    // Update the order in orders list if it exists
                    const orderIndex = state.orders.findIndex(order => order._id === action.payload.data._id)
                    if (orderIndex !== -1) {
                        state.orders[orderIndex] = action.payload.data
                    }
                } else {
                    state.error = action.payload.message || 'Failed to update order'
                }
            })
            .addMatcher(orderApi.endpoints.updateOrder.matchRejected, (state, action) => {
                state.isLoading = false
                state.error = action.error?.data?.message || 'Failed to update order'
            })
    },
})

export const {
    clearCurrentOrder,
    clearError,
    setCurrentOrder,
    setSelectedOrder,
    setFilters,
    clearFilters
} = orderSlice.actions

export const selectOrder = (state) => state.order
export const selectCurrentOrder = (state) => state.order.currentOrder
export const selectOrderHistory = (state) => state.order.orderHistory
export const selectOrders = (state) => state.order.orders
export const selectSelectedOrder = (state) => state.order.selectedOrder
export const selectPagination = (state) => state.order.pagination
export const selectFilters = (state) => state.order.filters
export const selectIsCreatingOrder = (state) => state.order.isCreating
export const selectIsLoadingOrders = (state) => state.order.isLoading

export default orderSlice.reducer
