import { useSelector, useDispatch } from 'react-redux'
import { useCallback, useState } from 'react'
import {
    selectItemByShortCode,
    selectItemVariationsByMainShortCode,
    setShortCodeInput
} from '../store/slices/menuSlice'

export const useShortCode = () => {
    const dispatch = useDispatch()
    const [showVariationModal, setShowVariationModal] = useState(false)
    const [currentMainShortCode, setCurrentMainShortCode] = useState('')
    const flatMenuItems = useSelector(state => state.menu.flatMenuItems)

    const findItemByShortCode = useCallback((shortCode) => {
        return flatMenuItems.find(item =>
            item.shortCode.toLowerCase() === shortCode.toLowerCase() ||
            (item.mainShortCode && item.mainShortCode.toLowerCase() === shortCode.toLowerCase())
        )
    }, [flatMenuItems])

    const findVariationsByMainShortCode = useCallback((mainShortCode) => {
        return flatMenuItems.filter(item =>
            item.mainShortCode && item.mainShortCode.toLowerCase() === mainShortCode.toLowerCase()
        )
    }, [flatMenuItems])

    const processShortCode = useCallback((shortCode, onAddToOrder) => {
        if (!shortCode.trim()) return

        const upperShortCode = shortCode.toUpperCase()

        const exactMatch = findItemByShortCode(upperShortCode)

        if (exactMatch && !exactMatch.hasVariations) {
            onAddToOrder(exactMatch)
            dispatch(setShortCodeInput(''))
            return { success: true, type: 'direct' }
        }

        const variations = findVariationsByMainShortCode(upperShortCode)

        if (variations.length > 0) {
            setCurrentMainShortCode(upperShortCode)
            setShowVariationModal(true)
            return { success: true, type: 'variations' }
        }

        if (exactMatch && exactMatch.hasVariations) {
            setCurrentMainShortCode(exactMatch.mainShortCode || exactMatch.shortCode)
            setShowVariationModal(true)
            return { success: true, type: 'variations' }
        }

        return { success: false, message: 'Item not found' }
    }, [dispatch, findItemByShortCode, findVariationsByMainShortCode])

    const handleVariationSelect = useCallback((variation, onAddToOrder) => {
        onAddToOrder(variation)
        setShowVariationModal(false)
        setCurrentMainShortCode('')
        dispatch(setShortCodeInput(''))
    }, [dispatch])

    const closeVariationModal = useCallback(() => {
        setShowVariationModal(false)
        setCurrentMainShortCode('')
    }, [])

    return {
        processShortCode,
        handleVariationSelect,
        closeVariationModal,
        showVariationModal,
        currentMainShortCode,
        findItemByShortCode,
        findVariationsByMainShortCode,
    }
}
