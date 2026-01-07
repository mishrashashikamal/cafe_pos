"use client"
import React, { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useParams, useRouter } from 'next/navigation'
import { useLoading } from '@/lib/hooks/useLoading'
import CategorySidebar from '@/components/order-by-Id/CategorySidebar'
import MenuItemsGrid from '@/components/order-by-Id/MenuItemsGrid'
import OrderSummary from '@/components/order-by-Id/OrderSummary'
import PaymentSection from '@/components/order-by-Id/PaymentSection'
import SearchAndShortCode from '@/components/menu/SearchAndShortCode'
import { toast } from 'sonner'
import NewOrderSkeleton from '@/components/skeleton-loaders/orders/NewOrderSkeleton'
import { selectIsMenuLoaded, selectCategories } from '@/lib/store/slices/menuSlice'
import { useGetOrderByIdQuery, useUpdateOrderMutation } from '@/lib/store/api/orderApi'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Save } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { useOrderContext } from '@/contexts/OrderContext'

const page = () => {
    const params = useParams()
    const router = useRouter()
    const orderId = params.slug
    const { setOrderNumber, setShowBackButton } = useOrderContext()

    const { isLoading: menuLoading } = useLoading('menu')
    const isMenuLoaded = useSelector(selectIsMenuLoaded)
    const categories = useSelector(selectCategories)


    const { data: orderData, isLoading: orderLoading, error: orderError } = useGetOrderByIdQuery(orderId)
    const [updateOrder, { isLoading: isUpdating }] = useUpdateOrderMutation()

    const [selectedCategory, setSelectedCategory] = useState(null)
    const [selectedSubCategory, setSelectedSubCategory] = useState(null)
    const [orderItems, setOrderItems] = useState([])
    const [originalOrder, setOriginalOrder] = useState(null)
    const [discount, setDiscount] = useState(0)
    const [discountChanged, setDiscountChanged] = useState(false)
    const user = useSelector((state) => state.auth.user)

    console.log(user)

    useEffect(() => {
        if (isMenuLoaded && categories.length > 0 && !selectedCategory) {
            setSelectedCategory(categories[0])
        }
    }, [isMenuLoaded, categories, selectedCategory])

    useEffect(() => {
        setShowBackButton(true)

        return () => {
            setOrderNumber(null)
            setShowBackButton(false)
        }
    }, [setOrderNumber, setShowBackButton])

    useEffect(() => {
        if (orderData?.success && orderData.data) {
            const order = orderData.data
            setOriginalOrder(order)
            setOrderNumber(order.orderNumber)

            // Initialize discount percentage from original order
            // Backend stores discount amount, we need to calculate percentage from subtotal
            const originalDiscountAmount = order.discount || 0
            const originalSubtotal = order.subtotal || 0
            const discountPercentage = originalSubtotal > 0 ? (originalDiscountAmount / originalSubtotal) * 100 : 0
            setDiscount(discountPercentage)
            setDiscountChanged(false) // Reset discount changed flag

            // Convert API order items to local order items format
            const convertedItems = order.items.map(item => ({
                id: item.menuId, // Use menuId as the main ID for consistency
                name: item.name,
                price: item.price,
                originalPrice: item.price,
                quantity: item.quantity,
                specialInstructions: item.specialInstructions || '',
                hasVariations: !!item.variation,
                parentItemId: item.variation ? item.menuId : null,
                variationId: item.variation ? item.variation.variationId : null,
                menuId: item.menuId,
                orderItemId: item._id, // Store the order item ID separately
            }))

            setOrderItems(convertedItems)
        }
    }, [orderData])

    useEffect(() => {
        if (orderError) {
            toast.error('Failed to load order')
            router.push('/orders')
        }
    }, [orderError, router])

    const handleAddToOrder = (item) => {
        const itemToAdd = {
            id: item.hasVariations ? item.parentItemId : item.id, // Use parentItemId for variations, item.id for regular items
            name: item.name || item.variationName,
            price: item.discountedPrice || item.price || 0,
            originalPrice: item.price || 0,
            shortCode: item.shortCode,
            preparationTime: item.preparationTime || item.parentItem?.preparationTime || 0,
            category: item.category,
            subCategory: item.subCategory,
            description: item.description,
            image: item.image,
            type: item.type || 'veg',
            hasVariations: item.hasVariations || false,
            parentItemId: item.parentItemId || null,
            variationId: item.variationId || null,
            parentItem: item.parentItem || null,
            menuId: item.hasVariations ? item.parentItemId : item.id, // Add menuId for consistency
        }

        const existingItem = orderItems.find(orderItem => orderItem.id === itemToAdd.id)

        if (existingItem) {
            setOrderItems(orderItems.map(orderItem =>
                orderItem.id === itemToAdd.id
                    ? { ...orderItem, quantity: orderItem.quantity + 1 }
                    : orderItem
            ))
        } else {
            setOrderItems([...orderItems, { ...itemToAdd, quantity: 1 }])
        }

        toast.success(`${itemToAdd.name} added to order`)
    }

    const handleUpdateQuantity = (itemId, newQuantity) => {
        if (newQuantity <= 0) {
            handleRemoveItem(itemId)
            return
        }

        setOrderItems(orderItems.map(item =>
            item.id === itemId
                ? { ...item, quantity: newQuantity }
                : item
        ))
    }

    const handleRemoveItem = (itemId) => {
        const item = orderItems.find(item => item.id === itemId)
        setOrderItems(orderItems.filter(item => item.id !== itemId))
        if (item) {
            toast.success(`${item.name} removed from order`)
        }
    }

    const handleClearOrder = () => {
        setOrderItems([])
        toast.success('Order cleared')
    }

    const handleDiscountChange = (newDiscount) => {
        setDiscount(newDiscount)
        setDiscountChanged(true) // Mark that discount was manually changed
    }

    const handleSaveOrderChanges = async () => {
        if (!originalOrder) return

        try {
            // Convert orderItems back to API format
            const updatedItems = orderItems.map(item => ({
                menuId: item.hasVariations ? item.parentItemId : item.menuId || item.id,
                quantity: item.quantity,
                ...(item.hasVariations && item.variationId ? {
                    variationId: item.variationId
                } : {}),
                specialInstructions: item.specialInstructions || ""
            }))

            // Backend expects discount as percentage, not amount
            // Only send discount if it actually changed
            let discountToSend = 0
            if (discountChanged && discount !== 0) {
                discountToSend = discount
            }

            const result = await updateOrder({
                orderId: orderId,
                orderData: {
                    items: updatedItems,
                    discount: discountToSend
                }
            }).unwrap()

            if (result.success) {
                toast.success('Order updated successfully')
                // Refresh the order data
                setOriginalOrder(result.data)
            } else {
                toast.error(result.message || 'Failed to update order')
            }
        } catch (error) {
            console.error('Update order error:', error)
            toast.error('Failed to update order')
        }
    }


    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
            case 'confirmed': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
            case 'preparing': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300'
            case 'ready': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
            case 'served': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
            case 'completed': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300'
            case 'cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
        }
    }

    if (menuLoading || !isMenuLoaded || orderLoading) {
        return <NewOrderSkeleton />
    }



    return (
        <div className='h-[calc(100vh-64px)] overflow-hidden flex flex-col'>
            {/* Order Content */}
            <div className='flex-1 grid grid-cols-12 overflow-hidden h-full'>
                <div className='col-span-2 h-full overflow-hidden overflow-y-auto '>
                    <CategorySidebar
                        selectedCategory={selectedCategory}
                        setSelectedCategory={setSelectedCategory}
                        selectedSubCategory={selectedSubCategory}
                        setSelectedSubCategory={setSelectedSubCategory}
                    />
                </div>

                <div className='col-span-5 h-full flex flex-col items-start justify-start border-l border-border overflow-hidden'>
                    <SearchAndShortCode onAddToOrder={handleAddToOrder} />
                    <MenuItemsGrid
                        selectedCategory={selectedCategory}
                        selectedSubCategory={selectedSubCategory}
                        onAddToOrder={handleAddToOrder}
                    />
                </div>

                <div className='col-span-5 border-l border-border h-full flex flex-col items-start justify-start overflow-hidden  relative'>
                    <OrderSummary
                        orderItems={orderItems}
                        onUpdateQuantity={handleUpdateQuantity}
                        onRemoveItem={handleRemoveItem}
                        onClearOrder={handleClearOrder}
                        originalOrder={originalOrder}
                        discount={discount}
                        onDiscountChange={handleDiscountChange}
                    />
                    <PaymentSection
                        orderItems={orderItems}
                        onSaveOrder={handleSaveOrderChanges}
                        onSaveAndPrint={handleSaveOrderChanges}
                        isSaving={isUpdating}
                        originalOrder={originalOrder}
                        discount={discount}
                        onDiscountChange={handleDiscountChange}
                    />
                </div>
            </div>
        </div>
    )
}

export default page
