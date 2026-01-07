"use client"
import React, { useState } from 'react'
import { menuCategories } from '@/data/menu-categories' 
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react'
import { Button } from '../ui/button'


const MenuCategories = () => { 

    const [selectedCategory, setSelectedCategory] = useState('Starter') 
    const [isOpen, setIsOpen] = useState(false) 
    const [selectedSubCategory, setSelectedSubCategory] = useState("favorite")
  return (
    <div className=' w-full flex-col items-start justify-start border-r h-full border-gray-900 dark:border-gray-600'>
          <Button variant={"destructive"} className={`w-full h-12 rounded-none flex flex-row items-center justify-between p-4 ${isOpen ? 'bg-green-400 hover:bg-green-400/80 ' : 'bg-red-400 hover:bg-red-400/80'}`} onClick={() => setIsOpen(!isOpen)}>{selectedCategory} { isOpen ? <ChevronUpIcon className='w-4 h-4' /> : <ChevronDownIcon className='w-4 h-4' />}</Button> 
          {isOpen && (<>
      {Object.keys(menuCategories).map((category) => (
          <Button variant={"outline"} key={category} className='w-full h-12 text-left flex flex-row items-center justify-start rounded-none   ' onClick={() => {
              setSelectedCategory(category)
              setIsOpen(false)
          }}>{category}</Button>
        ))}
      </>)}  
      <div className='w-full h-12 flex flex-row items-center justify-start rounded-none'>
        <Button variant={"outline"} className='w-full h-12 flex flex-row items-center justify-start rounded-none'>Favorite Items</Button>
      </div>
      {/* favorite items here  */} 
      
          
          {selectedCategory && !isOpen && (<>
          {Object.keys(menuCategories[selectedCategory]).map((subCategory) => (
            <Button variant={"outline"} key={subCategory} className='w-full h-12 flex flex-row items-center justify-start rounded-none' onClick={() => {
              setSelectedSubCategory(subCategory)
              setIsOpen(false)
            }}>{subCategory}</Button>
          ))}
          </>)}
  
    </div>
  )
}

export default MenuCategories
