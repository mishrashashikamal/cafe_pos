import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { setLoading } from '../slices/loadingSlice'

const BASE_URL = process.env.NEXT_PUBLIC_API_URL
const MENU_CACHE_KEY = 'cafe_menu_data'
const MENU_CACHE_EXPIRY = 'cafe_menu_expiry'
const CACHE_DURATION = 24 * 60 * 60 * 1000 // 24 hours

const baseQueryWithLoading = fetchBaseQuery({
    baseUrl: `${BASE_URL}/api/v1/cafe-admin`,
    credentials: 'include',
    prepareHeaders: (headers) => {
        headers.set('accept', 'application/json')
        return headers
    },
})

const baseQueryWithLoadingInterceptor = async (args, api, extraOptions) => {
    api.dispatch(setLoading({ key: 'menu', isLoading: true }))

    try {
        const result = await baseQueryWithLoading(args, api, extraOptions)
        return result
    } finally {
        api.dispatch(setLoading({ key: 'menu', isLoading: false }))
    }
}

const getMenuFromCache = () => {
    try {
        const cachedMenu = localStorage.getItem(MENU_CACHE_KEY)
        const cacheExpiry = localStorage.getItem(MENU_CACHE_EXPIRY)

        if (cachedMenu && cacheExpiry) {
            const isExpired = Date.now() > parseInt(cacheExpiry)
            if (!isExpired) {
                return JSON.parse(cachedMenu)
            }
        }
    } catch (error) {
        console.error('Error reading menu from cache:', error)
    }
    return null
}

const saveMenuToCache = (menuData) => {
    try {
        localStorage.setItem(MENU_CACHE_KEY, JSON.stringify(menuData))
        localStorage.setItem(MENU_CACHE_EXPIRY, (Date.now() + CACHE_DURATION).toString())
    } catch (error) {
        console.error('Error saving menu to cache:', error)
    }
}

export const menuApi = createApi({
    reducerPath: 'menuApi',
    baseQuery: baseQueryWithLoadingInterceptor,
    tagTypes: ['Menu'],
    endpoints: (builder) => ({
        getMenu: builder.query({
            query: () => '/get-menu',
            providesTags: ['Menu'],
            transformResponse: (response) => {
                if (response.success && response.data) {
                    saveMenuToCache(response.data)
                    return response.data
                }
                return null
            },
            onQueryStarted: async (arg, { queryFulfilled, dispatch }) => {
                const cachedMenu = getMenuFromCache()
                if (cachedMenu) {
                    dispatch(menuApi.util.updateQueryData('getMenu', undefined, () => cachedMenu))
                }

                try {
                    await queryFulfilled
                } catch (error) {
                    if (cachedMenu) {
                        console.log('Using cached menu data due to API error')
                    } else {
                        console.error('Menu API error and no cache available:', error)
                    }
                }
            },
        }),
    }),
})

export const {
    useGetMenuQuery,
} = menuApi

export { getMenuFromCache, saveMenuToCache }
