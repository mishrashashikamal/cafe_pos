import { createSlice } from '@reduxjs/toolkit'
import { campaignApi } from '../api/campaignApi'

const initialState = {
    campaigns: [],
    selectedCampaign: null,
    pagination: {
        currentPage: 1,
        totalPages: 1,
        totalCount: 0,
        hasNextPage: false,
        hasPrevPage: false,
    },
    filters: {
        search: '',
        status: 'all',
        foodPreference: 'all',
        localPreference: 'all',
        startDate: '',
        endDate: '',
    },
    sorting: {
        sortBy: 'date',
        sortOrder: 'desc',
    },
    error: null,
    isLoading: false,
}

const campaignSlice = createSlice({
    name: 'campaign',
    initialState,
    reducers: {
        setSelectedCampaign: (state, action) => {
            state.selectedCampaign = action.payload
        },
        setFilters: (state, action) => {
            state.filters = { ...state.filters, ...action.payload }
        },
        clearFilters: (state) => {
            state.filters = {
                search: '',
                status: 'all',
                foodPreference: 'all',
                localPreference: 'all',
                startDate: '',
                endDate: '',
            }
        },
        setSorting: (state, action) => {
            state.sorting = { ...state.sorting, ...action.payload }
        },
    },
    extraReducers: (builder) => {
        builder
            .addMatcher(campaignApi.endpoints.getCampaigns.matchPending, (state) => {
                state.isLoading = true
                state.error = null
            })
            .addMatcher(campaignApi.endpoints.getCampaigns.matchFulfilled, (state, action) => {
                state.isLoading = false
                if (action.payload.success) {
                    state.campaigns = action.payload.campaigns
                    state.pagination = action.payload.pagination
                } else {
                    state.error = action.payload.message || 'Failed to fetch campaigns'
                }
            })
            .addMatcher(campaignApi.endpoints.getCampaigns.matchRejected, (state, action) => {
                state.isLoading = false
                state.error = action.error?.data?.message || 'Failed to fetch campaigns'
            })
    },
})

export const {
    setSelectedCampaign,
    setFilters,
    clearFilters,
    setSorting
} = campaignSlice.actions

export const selectCampaigns = (state) => state.campaign.campaigns
export const selectSelectedCampaign = (state) => state.campaign.selectedCampaign
export const selectPagination = (state) => state.campaign.pagination
export const selectFilters = (state) => state.campaign.filters
export const selectSorting = (state) => state.campaign.sorting
export const selectIsLoadingCampaigns = (state) => state.campaign.isLoading

export default campaignSlice.reducer
