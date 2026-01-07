import { configureStore } from '@reduxjs/toolkit'
import { authApi } from './api/authApi'
import { menuApi } from './api/menuApi'
import { orderApi } from './api/orderApi'
import { customerApi } from './api/customerApi'
import { campaignApi } from './api/campaignApi'
import { settingsApi } from './api/settingsApi'
import authReducer from './slices/authSlice'
import loadingReducer from './slices/loadingSlice'
import menuReducer from './slices/menuSlice'
import orderReducer from './slices/orderSlice'
import customerReducer from './slices/customerSlice'
import campaignReducer from './slices/campaignSlice'
import settingsReducer from './slices/settingsSlice'

export const store = configureStore({
    reducer: {
        auth: authReducer,
        loading: loadingReducer,
        menu: menuReducer,
        order: orderReducer,
        customer: customerReducer,
        campaign: campaignReducer,
        settings: settingsReducer,
        [authApi.reducerPath]: authApi.reducer,
        [menuApi.reducerPath]: menuApi.reducer,
        [orderApi.reducerPath]: orderApi.reducer,
        [customerApi.reducerPath]: customerApi.reducer,
        [campaignApi.reducerPath]: campaignApi.reducer,
        [settingsApi.reducerPath]: settingsApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: [
                    // RTK Query actions
                    'authApi/executeQuery/pending',
                    'authApi/executeQuery/fulfilled',
                    'authApi/executeQuery/rejected',
                    'menuApi/executeQuery/pending',
                    'menuApi/executeQuery/fulfilled',
                    'menuApi/executeQuery/rejected',
                    'orderApi/executeQuery/pending',
                    'orderApi/executeQuery/fulfilled',
                    'orderApi/executeQuery/rejected',
                    'customerApi/executeQuery/pending',
                    'customerApi/executeQuery/fulfilled',
                    'customerApi/executeQuery/rejected',
                    'campaignApi/executeQuery/pending',
                    'campaignApi/executeQuery/fulfilled',
                    'campaignApi/executeQuery/rejected',
                    'settingsApi/executeQuery/pending',
                    'settingsApi/executeQuery/fulfilled',
                    'settingsApi/executeQuery/rejected',
                ],
                ignoredActionPaths: [
                    'meta.arg',
                    'payload.timestamp',
                    'meta.baseQueryMeta.request',
                    'meta.baseQueryMeta.response',
                ],
                ignoredPaths: [
                    'authApi.queries',
                    'menuApi.queries',
                    'orderApi.queries',
                    'customerApi.queries',
                    'campaignApi.queries',
                    'settingsApi.queries',
                ],
            },
        }).concat(authApi.middleware, menuApi.middleware, orderApi.middleware, customerApi.middleware, campaignApi.middleware, settingsApi.middleware),
    devTools: process.env.NODE_ENV !== 'production',
})
