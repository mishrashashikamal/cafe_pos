"use client"
import { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { SearchIcon } from 'lucide-react'
import { toast } from 'sonner'
import {
    setSearchTerm,
    setShortCodeInput,
    selectMenu
} from '@/lib/store/slices/menuSlice'
import { useShortCode } from '@/lib/hooks/useShortCode'
import VariationModal from './VariationModal'

export default function SearchAndShortCode({ onAddToOrder }) {
    const dispatch = useDispatch()
    const { searchTerm, shortCodeInput } = useSelector(selectMenu)
    const [localShortCode, setLocalShortCode] = useState('')

    const {
        processShortCode,
        handleVariationSelect,
        closeVariationModal,
        showVariationModal,
        currentMainShortCode,
    } = useShortCode()

    const handleSearchChange = (e) => {
        const value = e.target.value
        dispatch(setSearchTerm(value))
    }

    const handleShortCodeChange = (e) => {
        const value = e.target.value.toUpperCase()
        setLocalShortCode(value)
        dispatch(setShortCodeInput(value))
    }

    const handleShortCodeSubmit = (e) => {
        e.preventDefault()

        if (!localShortCode.trim()) {
            toast.error('Please enter a short code')
            return
        }

        const result = processShortCode(localShortCode, onAddToOrder)

        if (result.success) {
            if (result.type === 'direct') {
       
                setLocalShortCode('')
            }
        } else {
            toast.error(result.message || 'Item not found')
        }
    }

    const handleVariationSelection = (variation) => {
        handleVariationSelect(variation, onAddToOrder)

        setLocalShortCode('')
    }

    return (
        <>
            <div className="flex items-center gap-2 p-[6px] border-b w-full">
                <div className="relative flex-1">
                    <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input
                        placeholder="Search menu items..."
                        value={searchTerm}
                        onChange={handleSearchChange}
                        className="pl-10"
                    />
                </div>

                <form onSubmit={handleShortCodeSubmit} className="flex items-center gap-2">
                    <Input
                        placeholder="Short code"
                        value={localShortCode}
                        onChange={handleShortCodeChange}
                        className="w-32"
                    />
                    <Button type="submit" size="sm">
                        Add
                    </Button>
                </form>
            </div>

            <VariationModal
                isOpen={showVariationModal}
                onClose={closeVariationModal}
                mainShortCode={currentMainShortCode}
                onSelectVariation={handleVariationSelection}
            />
        </>
    )
}
