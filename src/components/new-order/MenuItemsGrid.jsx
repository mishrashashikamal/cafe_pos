"use client"
import React, { useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Badge } from '../ui/badge'
import {
    selectItemsForCategoryAndSubCategory,
    selectFavoriteItems,
    selectSearchResults,
    selectMenu,
    setSearchTerm,
    setShortCodeInput,
} from '@/lib/store/slices/menuSlice'
import { useShortCode } from '@/lib/hooks/useShortCode'

const MenuItemsGrid = ({ selectedCategory, selectedSubCategory, onAddToOrder }) => {
    const dispatch = useDispatch()
    const { searchTerm } = useSelector(selectMenu)
    const searchResults = useSelector(selectSearchResults)
    const favoriteItems = useSelector(selectFavoriteItems)
    const categoryItems = useSelector(selectItemsForCategoryAndSubCategory(selectedCategory, selectedSubCategory))

    const [shortCode, setShortCode] = useState('')
    const { processShortCode } = useShortCode()

    const menuItems = useMemo(() => {
        if (searchTerm.trim()) {
            return searchResults
        }

        if (selectedSubCategory === "favorite") {
            return favoriteItems
        }

        return categoryItems
    }, [selectedCategory, selectedSubCategory, searchTerm, searchResults, favoriteItems, categoryItems])

    const getTypeColor = (type) => {
        switch (type) {
            case 'veg': return 'border-green-500 dark:border-green-500'
            case 'non-veg': return 'border-red-500 dark:border-red-500'
            case 'egg': return 'border-yellow-500 dark:border-yellow-500'
            default: return 'border-gray-300 dark:border-gray-600'
        }
    }

    const getTypeBadge = (type) => {
        switch (type) {
            case 'veg': return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300 text-xs">VEG</Badge>
            case 'non-veg': return <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300 text-xs">NON-VEG</Badge>
            case 'egg': return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300 text-xs">EGG</Badge>
            default: return null
        }
    }

    const handleAddToOrder = (item) => {
        onAddToOrder(item)
    }

    const handleShortCodeSubmit = (e) => {
        e.preventDefault()
        if (!shortCode.trim()) return
        dispatch(setShortCodeInput(shortCode.toUpperCase()))
        processShortCode(shortCode, onAddToOrder)
        setShortCode('')
    }

    return (



        <div className='flex flex-row w-full overflow-x-hidden flex-wrap items-start content-start gap-y-4 gap-x-4 h-[calc(100vh-135px)] overflow-y-auto p-4'>
            {menuItems.length === 0 ? (
                <div className="flex items-center justify-center w-full h-32 text-muted-foreground">
                    {searchTerm ? 'No items found matching your search.' : 'Select a category to view menu items.'}
                </div>
            ) : (
                <div className='flex flex-row flex-wrap items-start content-start gap-y-4 gap-x-4 justify-start'>
                    {menuItems.map((item) => (
                        <Button
                            key={item.id}
                            variant="outline"
                            className={`self-start cursor-pointer hover:shadow-lg p-6  text-md font-bold border-t-0 border-b-0 border-r-0 rounded-r-md shadow-md h-auto border-l-4 border-solid ${getTypeColor(item.type)} flex flex-row items-start justify-start`}
                            onClick={() => handleAddToOrder(item)}
                        >
                            <div className='flex flex-col items-start justify-start'>
                                <p className="text-md font-bold">{item.name || item.variationName}</p>
                            </div>
                        </Button>
                    ))}
                </div>
            )}
        </div>




    )
}

export default MenuItemsGrid
