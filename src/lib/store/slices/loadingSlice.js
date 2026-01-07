import { createSlice } from '@reduxjs/toolkit'

const initialState = {
    app: false,
    dashboard: false,
    auth: false,
    orders: false,
    campaign: false,
    settings: false,
    newOrder: false,
    menu: false,
    global: false,
}

const loadingSlice = createSlice({
    name: 'loading',
    initialState,
    reducers: {
        setLoading: (state, action) => {
            const { key, isLoading } = action.payload
            if (key in state) {
                state[key] = isLoading
            }
        },
        setGlobalLoading: (state, action) => {
            state.global = action.payload
        },
        resetLoading: (state) => {
            Object.keys(state).forEach(key => {
                state[key] = false
            })
        },
        setMultipleLoading: (state, action) => {
            const loadingStates = action.payload
            Object.keys(loadingStates).forEach(key => {
                if (key in state) {
                    state[key] = loadingStates[key]
                }
            })
        }
    },
})

export const {
    setLoading,
    setGlobalLoading,
    resetLoading,
    setMultipleLoading
} = loadingSlice.actions

export const selectLoading = (state) => state.loading
export const selectIsLoading = (key) => (state) => state.loading[key]
export const selectGlobalLoading = (state) => state.loading.global

export default loadingSlice.reducer
