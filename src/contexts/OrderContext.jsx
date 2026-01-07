"use client"
import React, { createContext, useContext, useState } from 'react'

const OrderContext = createContext()

export const useOrderContext = () => {
    const context = useContext(OrderContext)
    if (!context) {
        throw new Error('useOrderContext must be used within an OrderProvider')
    }
    return context
}

export const OrderProvider = ({ children }) => {
    const [orderNumber, setOrderNumber] = useState(null)
    const [showBackButton, setShowBackButton] = useState(false)

    return (
        <OrderContext.Provider value={{ orderNumber, setOrderNumber, showBackButton, setShowBackButton }}>
            {children}
        </OrderContext.Provider>
    )
}
