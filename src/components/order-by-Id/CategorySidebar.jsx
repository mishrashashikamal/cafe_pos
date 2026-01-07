"use client"
import React, { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { ChevronDownIcon, ChevronUpIcon, StarIcon } from 'lucide-react'
import { Button } from '../ui/button'
import {
    selectCategories,
    selectSubCategoriesForCategory,
    selectItemsForCategoryAndSubCategory,
    setSelectedCategory as setReduxSelectedCategory,
    setSelectedSubCategory as setReduxSelectedSubCategory
} from '@/lib/store/slices/menuSlice'

const CategorySidebar = ({ selectedCategory, setSelectedCategory, selectedSubCategory, setSelectedSubCategory }) => {
    const [isOpen, setIsOpen] = useState(false)
    const dispatch = useDispatch()
    const categories = useSelector(selectCategories)
    const subCategories = useSelector(selectSubCategoriesForCategory(selectedCategory))

    const getCategoryCount = (category) => {
        const items = useSelector(selectItemsForCategoryAndSubCategory(category, null))
        return items.length
    }

    return (
        <div className='w-full flex-col items-start justify-start border-r h-full border-gray-900 dark:border-gray-600'> 
            <div className='w-full h-12 flex flex-row items-center justify-start rounded-none'>
                <Button
                    variant="outline"
                    className='w-full h-12 flex flex-row items-center justify-start rounded-none'
                    onClick={() => {
                        setSelectedSubCategory("favorite")
                        dispatch(setReduxSelectedSubCategory("favorite"))
                    }}
                >
                    <StarIcon className="w-4 h-4 mr-2" />
                    Favorite Items
                </Button>
            </div>
            <Button
                variant="destructive"
                className={`w-full h-12 rounded-none flex flex-row items-center justify-between p-4 ${isOpen ? 'bg-green-400 hover:bg-green-400/80' : 'bg-red-400 hover:bg-red-400/80'
                    }`}
                onClick={() => setIsOpen(!isOpen)}
            >
                {selectedCategory} {getCategoryCount(selectedCategory)}
                {isOpen ? <ChevronUpIcon className='w-4 h-4' /> : <ChevronDownIcon className='w-4 h-4' />}
            </Button>

            {isOpen && (
                <>
                    {categories.map((category) => (
                        <Button
                            variant="outline"
                            key={category}
                            className='w-full h-12 text-left flex flex-row items-center justify-start rounded-none'
                            onClick={() => {
                                setSelectedCategory(category)
                                dispatch(setReduxSelectedCategory(category))
                                setSelectedSubCategory(null)
                                dispatch(setReduxSelectedSubCategory(null))
                                setIsOpen(false)
                            }}
                        >
                            {category}
                        </Button>
                    ))}
                </>
            )}

       

            {selectedCategory && !isOpen && (
                <>
                    {subCategories.map((subCategory) => (
                        <Button
                            variant="outline"
                            key={subCategory}
                            className='w-full h-12 flex flex-row items-center justify-start rounded-none'
                            onClick={() => {
                                setSelectedSubCategory(subCategory)
                                dispatch(setReduxSelectedSubCategory(subCategory))
                            }}
                        >
                            {subCategory}
                        </Button>
                    ))}
                </>
            )}
        </div>
    )
}

export default CategorySidebar