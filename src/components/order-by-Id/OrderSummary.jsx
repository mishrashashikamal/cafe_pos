"use client"
import React, { useState, useEffect } from 'react'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { XIcon, PlusIcon, MinusIcon } from 'lucide-react'
import { useSelector } from 'react-redux'
import { calculateOrderBreakdown, formatCurrency } from '@/lib/utils/orderCalculations'

const OrderSummary = ({ orderItems, onUpdateQuantity, onRemoveItem, onClearOrder, originalOrder, discount, onDiscountChange }) => {
    const user = useSelector((state) => state.auth.user)
    const [breakdown, setBreakdown] = useState({
        subtotal: 0,
        discountAmount: 0,
        serviceCharge: 0,
        tax: 0,
        total: 0
    })

    useEffect(() => {
        if (user?.paymentSettings && orderItems.length > 0) {
            const taxRate = user.paymentSettings.tax || 0
            const serviceChargeRate = user.paymentSettings.serviceCharge || 0
            const currentDiscount = discount || 0

            const calculatedBreakdown = calculateOrderBreakdown(orderItems, taxRate, serviceChargeRate, currentDiscount)
            setBreakdown(calculatedBreakdown)
        } else {
            setBreakdown({
                subtotal: 0,
                discountAmount: 0,
                serviceCharge: 0,
                tax: 0,
                total: 0
            })
        }
    }, [orderItems, user, discount])

    return (
        <div className="w-full h-full flex flex-col">
            <div className="w-full p-0 flex flex-col h-full">
                {orderItems.length === 0 ? (
                    <div className="flex h-full items-center justify-center text-muted-foreground">
                        No items in order
                    </div>
                ) : (
                    <div className="flex flex-col h-full">
                        {/* Fixed Header */}
                        <div className="flex-shrink-0 border-b border-border">
                            <div className="grid grid-cols-12 gap-4 py-[14px] px-4 text-sm font-medium text-muted-foreground">
                                <div className="col-span-1"></div>
                                <div className="col-span-7">ITEMS</div>
                                {/* <div className="col-span-2">CHECK ITEMS</div> */}
                                <div className="col-span-2 text-center">QTY.</div>
                                <div className="col-span-2 text-right">PRICE</div>
                            </div>
                        </div>

                        {/* Scrollable Body */}
                        <div className="overflow-y-auto h-[calc(100vh-310px)]  min-h-0">
                            <div className="space-y-0">
                                {orderItems.length === 0 ? (
                                    <div className="flex items-center justify-center h-32 text-muted-foreground">No items in order</div>
                                ) : orderItems.map((item) => (
                                    <div key={item.id} className="grid grid-cols-12 gap-4 py-3 px-4 border-b border-border hover:bg-muted/50">
                                        <div className="col-span-1 flex items-center">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                                                onClick={() => onRemoveItem(item.id)}
                                            >
                                                <XIcon className="w-4 h-4" />
                                                <span className="sr-only">Remove</span>
                                            </Button>
                                        </div>
                                        <div className="col-span-5 flex items-center">
                                            <a href="#" className="underline text-sm hover:no-underline">
                                                {item.name}
                                            </a>
                                        </div>
                                        <div className="col-span-2 flex items-center">
                                            {/* Empty for check items */}
                                        </div>
                                        <div className="col-span-2 flex items-center justify-center">
                                            <div className="flex items-center gap-1">
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    className="h-7 w-7 px-0"
                                                    onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                                                    disabled={item.quantity <= 1}
                                                >
                                                    <MinusIcon className="w-3 h-3" />
                                                </Button>
                                                <Input
                                                    className="w-8 h-7 text-center px-0 py-0"
                                                    value={item.quantity}
                                                    readOnly
                                                />
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    className="h-7 w-7 px-0"
                                                    onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                                                >
                                                    <PlusIcon className="w-3 h-3" />
                                                </Button>
                                            </div>
                                        </div>
                                        <div className="col-span-2 flex flex-col items-end justify-center">
                                            <div>
                                                <span className="font-medium">{formatCurrency(item.price * item.quantity)}</span>
                                            </div>
                                            <div className="text-xs text-muted-foreground">{formatCurrency(item.price * item.quantity)}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>


                    </div>
                )}
            </div>
        </div>
    )
}

export default OrderSummary
