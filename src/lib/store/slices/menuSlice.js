import { createSlice } from '@reduxjs/toolkit'
import { menuApi } from '../api/menuApi'

const initialState = {
    menuData: null,
    flatMenuItems: [],
    categories: [],
    subCategories: {},
    searchResults: [],
    selectedCategory: null,
    selectedSubCategory: null,
    searchTerm: '',
    shortCodeInput: '',
    isMenuLoaded: false,
    error: null,
}

const flattenMenuData = (menuData) => {
    const flatItems = []
    const categories = []
    const subCategories = {}

    if (!menuData) return { flatItems, categories, subCategories }

    Object.keys(menuData).forEach(category => {
        categories.push(category)
        subCategories[category] = Object.keys(menuData[category])

        Object.keys(menuData[category]).forEach(subCategory => {
            menuData[category][subCategory].forEach(item => {
                if (item.variations && item.variations.length > 0) {
                    item.variations.forEach(variation => {
                        flatItems.push({
                            ...variation,
                            parentItemId: item.id,
                            parentItem: item,
                            category,
                            subCategory,
                            mainShortCode: item.shortCode,
                            hasVariations: true,
                            isPopular: item.isPopular,
                            name: variation.variationName,
                            variationId: variation.id,
                        })
                    })
                } else {
                    flatItems.push({
                        ...item,
                        category,
                        subCategory,
                        hasVariations: false,
                        parentItemId: null,
                        variationId: null,
                    })
                }
            })
        })
    })

    return { flatItems, categories, subCategories }
}

const menuSlice = createSlice({
    name: 'menu',
    initialState,
    reducers: {
        setSelectedCategory: (state, action) => {
            state.selectedCategory = action.payload
            state.selectedSubCategory = null
        },
        setSelectedSubCategory: (state, action) => {
            state.selectedSubCategory = action.payload
        },
        setSearchTerm: (state, action) => {
            state.searchTerm = action.payload
            if (action.payload.trim()) {
                state.searchResults = state.flatMenuItems.filter(item =>
                    item.name.toLowerCase().includes(action.payload.toLowerCase()) ||
                    item.description.toLowerCase().includes(action.payload.toLowerCase()) ||
                    item.shortCode.toLowerCase().includes(action.payload.toLowerCase()) ||
                    (item.mainShortCode && item.mainShortCode.toLowerCase().includes(action.payload.toLowerCase()))
                )
            } else {
                state.searchResults = []
            }
        },
        setShortCodeInput: (state, action) => {
            state.shortCodeInput = action.payload
        },
        clearSearch: (state) => {
            state.searchTerm = ''
            state.searchResults = []
            state.shortCodeInput = ''
        },
        clearError: (state) => {
            state.error = null
        },
    },
    extraReducers: (builder) => {
        builder
            .addMatcher(menuApi.endpoints.getMenu.matchPending, (state) => {
                state.error = null
            })
            .addMatcher(menuApi.endpoints.getMenu.matchFulfilled, (state, action) => {
                if (action.payload) {
                    state.menuData = action.payload
                    const { flatItems, categories, subCategories } = flattenMenuData(action.payload)
                    state.flatMenuItems = flatItems
                    state.categories = categories
                    state.subCategories = subCategories
                    state.isMenuLoaded = true
                    state.error = null
                }
            })
            .addMatcher(menuApi.endpoints.getMenu.matchRejected, (state, action) => {
                state.error = action.error?.data?.message || 'Failed to load menu'
                if (state.flatMenuItems.length === 0) {
                    state.isMenuLoaded = false
                }
            })
    },
})

export const {
    setSelectedCategory,
    setSelectedSubCategory,
    setSearchTerm,
    setShortCodeInput,
    clearSearch,
    clearError,
} = menuSlice.actions

export const selectMenu = (state) => state.menu
export const selectFlatMenuItems = (state) => state.menu.flatMenuItems
export const selectCategories = (state) => state.menu.categories
export const selectSubCategories = (state) => state.menu.subCategories
export const selectSearchResults = (state) => state.menu.searchResults
export const selectIsMenuLoaded = (state) => state.menu.isMenuLoaded
export const selectSelectedCategory = (state) => state.menu.selectedCategory
export const selectSelectedSubCategory = (state) => state.menu.selectedSubCategory

export const selectSubCategoriesForCategory = (category) => (state) => {
    return state.menu.subCategories[category] || []
}

export const selectItemsForCategoryAndSubCategory = (category, subCategory) => (state) => {
    if (!category) return []

    if (!subCategory) {
        return state.menu.flatMenuItems.filter(item =>
            item.category === category && item.isPopular
        )
    }

    return state.menu.flatMenuItems.filter(item =>
        item.category === category && item.subCategory === subCategory
    )
}

export const selectFavoriteItems = (state) => {
    return state.menu.flatMenuItems.filter(item => item.isPopular)
}

export const selectItemByShortCode = (shortCode) => (state) => {
    return state.menu.flatMenuItems.find(item =>
        item.shortCode.toLowerCase() === shortCode.toLowerCase() ||
        (item.mainShortCode && item.mainShortCode.toLowerCase() === shortCode.toLowerCase())
    )
}

export const selectItemVariationsByMainShortCode = (mainShortCode) => (state) => {
    const parentItem = state.menu.flatMenuItems.find(item =>
        item.mainShortCode && item.mainShortCode.toLowerCase() === mainShortCode.toLowerCase()
    )

    if (parentItem) {
        return state.menu.flatMenuItems.filter(item =>
            item.mainShortCode && item.mainShortCode.toLowerCase() === mainShortCode.toLowerCase()
        )
    }

    return []
}

export default menuSlice.reducer
