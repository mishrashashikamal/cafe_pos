import { createSlice } from '@reduxjs/toolkit'
import { customerApi } from '../api/customerApi'

const initialState = {
    customers: [],
    selectedCustomer: null,
    pagination: {
        currentPage: 1,
        totalPages: 1,
        totalCount: 0,
        hasNextPage: false,
        hasPrevPage: false,
    },
    filters: {
        search: '',
        foodPreference: 'all',
        local: 'all',
    },
    sortBy: 'createdAt',
    sortOrder: 'desc',
    error: null,
    isLoading: false,
}

const customerSlice = createSlice({
    name: 'customer',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null
        },
        setSelectedCustomer: (state, action) => {
            state.selectedCustomer = action.payload
        },
        setFilters: (state, action) => {
            state.filters = { ...state.filters, ...action.payload }
        },
        clearFilters: (state) => {
            state.filters = {
                search: '',
                foodPreference: 'all',
                local: 'all',
            }
        },
        setSorting: (state, action) => {
            state.sortBy = action.payload.sortBy
            state.sortOrder = action.payload.sortOrder
        },
    },
    extraReducers: (builder) => {
        builder
            // Get Customers
            .addMatcher(customerApi.endpoints.getCustomers.matchPending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addMatcher(customerApi.endpoints.getCustomers.matchFulfilled, (state, action) => {
                state.isLoading = false
                if (action.payload.success) {
                    state.customers = action.payload.users
                    state.pagination = action.payload.pagination
                } else {
                    state.error = action.payload.message || 'Failed to fetch customers'
                }
            })
            .addMatcher(customerApi.endpoints.getCustomers.matchRejected, (state, action) => {
                state.isLoading = false
                state.error = action.error?.data?.message || 'Failed to fetch customers'
            })
    },
})

export const {
    clearError,
    setSelectedCustomer,
    setFilters,
    clearFilters,
    setSorting
} = customerSlice.actions

export const selectCustomer = (state) => state.customer
export const selectCustomers = (state) => state.customer.customers
export const selectSelectedCustomer = (state) => state.customer.selectedCustomer
export const selectPagination = (state) => state.customer.pagination
export const selectFilters = (state) => state.customer.filters
export const selectSorting = (state) => ({
    sortBy: state.customer.sortBy,
    sortOrder: state.customer.sortOrder
})
export const selectIsLoadingCustomers = (state) => state.customer.isLoading

export default customerSlice.reducer
