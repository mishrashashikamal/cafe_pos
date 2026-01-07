"use client"
import React, { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useLoading } from '@/lib/hooks/useLoading'
import CategorySidebar from '@/components/new-order/CategorySidebar'
import MenuItemsGrid from '@/components/new-order/MenuItemsGrid'
import OrderSummary from '@/components/new-order/OrderSummary'
import PaymentSection from '@/components/new-order/PaymentSection'
import SearchAndShortCode from '@/components/menu/SearchAndShortCode'
import { toast } from 'sonner'
import NewOrderSkeleton from '@/components/skeleton-loaders/orders/NewOrderSkeleton'
import { selectIsMenuLoaded, selectCategories } from '@/lib/store/slices/menuSlice'

const page = () => {
    const { isLoading: menuLoading } = useLoading('menu')
    const isMenuLoaded = useSelector(selectIsMenuLoaded)
    const categories = useSelector(selectCategories)
    const [selectedCategory, setSelectedCategory] = useState(null)
    const [selectedSubCategory, setSelectedSubCategory] = useState(null)
    const [orderItems, setOrderItems] = useState([])
    const [discount, setDiscount] = useState(0)

    useEffect(() => {
        if (isMenuLoaded && categories.length > 0 && !selectedCategory) {
            setSelectedCategory(categories[0])
        }
    }, [isMenuLoaded, categories, selectedCategory])

    const handleAddToOrder = (item) => {
        const itemToAdd = {
            id: item.id,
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

        }
    }

    const handleClearOrder = () => {
        setOrderItems([])
        setDiscount(0)
        // toast.success('Order cleared')
    }

    const handleDiscountChange = (newDiscount) => {
        setDiscount(newDiscount)
    }

    const handleSave = (orderData) => {
        console.log('Order saved:', orderData)
        setOrderItems([])
    }

    const handleSaveAndPrint = (orderData) => {
        console.log('Order saved and ready to print:', orderData)
        setOrderItems([])
    }

    const handleSaveAndEBill = (items, paymentMethod, isPaid) => {
        console.log('Saving and sending eBill:', { items, paymentMethod, isPaid })
        toast.success('Order saved and eBill sent')
    }

    const handleKOT = (orderData) => {
        console.log('KOT generated:', orderData)
        setOrderItems([])
    }

    const handleKOTAndPrint = (orderData) => {
        console.log('KOT generated and printed:', orderData)
        setOrderItems([])
    }

    const handleHold = (items) => {
        console.log('Holding order:', items)
        toast.success('Order held')
    }

    if (menuLoading || !isMenuLoaded) {
        return <NewOrderSkeleton />
    }

    return (
        <div className='h-full grid grid-cols-12 overflow-hidden'>
            <div className='col-span-2 h-full overflow-hidden'>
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

            <div className='col-span-5 border-l border-border h-full flex flex-col items-start justify-between relative overflow-hidden'>
                <OrderSummary
                    orderItems={orderItems}
                    onUpdateQuantity={handleUpdateQuantity}
                    onRemoveItem={handleRemoveItem}
                    onClearOrder={handleClearOrder}
                    discount={discount}
                    onDiscountChange={handleDiscountChange}
                />

                <PaymentSection
                    orderItems={orderItems}
                    onSave={handleSave}
                    onSaveAndPrint={handleSaveAndPrint}
                    onSaveAndEBill={handleSaveAndEBill}
                    onKOT={handleKOT}
                    onKOTAndPrint={handleKOTAndPrint}
                    onHold={handleHold}
                    discount={discount}
                    onDiscountChange={handleDiscountChange}
                />

            </div>
        </div>
    )
}

export default page
