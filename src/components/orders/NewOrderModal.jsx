"use client"
import React from 'react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { MapPin, Clock, User, Receipt, CheckCircle, XCircle } from 'lucide-react'
import { useSocket } from '@/contexts/SocketContext'
import { useSelector } from 'react-redux'

const NewOrderModal = () => {
    const { currentOrder, isModalOpen, handleOrderAction, newOrders } = useSocket()

    console.log('NewOrderModal render:', { isModalOpen, currentOrder, newOrders: newOrders.length })

    if (!isModalOpen || !currentOrder) {
        console.log('Modal not showing:', { isModalOpen, currentOrder: !!currentOrder })
        return null
    }

    const getOrderTypeIcon = (orderType) => {
        switch (orderType) {
            case 'dine-in': return <MapPin className="w-4 h-4" />
            case 'takeaway': return <Receipt className="w-4 h-4" />
            case 'delivery': return <Clock className="w-4 h-4" />
            default: return <Receipt className="w-4 h-4" />
        }
    }

    const formatOrderType = (orderType) => {
        switch (orderType) {
            case 'dine-in': return 'Dine-In'
            case 'takeaway': return 'Takeaway'
            case 'delivery': return 'Delivery'
            default: return orderType
        }
    }

    const formatTime = (dateString) => {
        try {
            const date = new Date(dateString)
            return date.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            })
        } catch (error) {
            return 'Now'
        }
    }

    const getTotalItems = () => {
        return currentOrder.items.reduce((total, item) => total + item.quantity, 0)
    }

    // Calculate bill breakdown

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md mx-auto bg-card shadow-2xl border-2 border-primary">
                <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold">
                                !
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-primary">New Order Alert</h3>
                                <p className="text-sm text-muted-foreground">
                                    Order #{currentOrder.orderNumber} • {formatTime(currentOrder.createdAt)}
                                </p>
                            </div>
                        </div>
                        {newOrders.length > 1 && (
                            <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                                +{newOrders.length - 1} more
                            </Badge>
                        )}
                    </div>
                </CardHeader>

                <CardContent className="space-y-4">
                    {/* Customer Info */}
                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                        <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-semibold">
                            {currentOrder.customerName ? currentOrder.customerName.charAt(0).toUpperCase() : 'G'}
                        </div>
                        <div className="flex-1">
                            <div className="font-medium">
                                {currentOrder.customerName || 'Guest'}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                {getOrderTypeIcon(currentOrder.orderType)}
                                <span>{formatOrderType(currentOrder.orderType)}</span>
                                {currentOrder.tableNumber && (
                                    <>
                                        <span>•</span>
                                        <span>Table {currentOrder.tableNumber}</span>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Items List */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm font-medium text-muted-foreground">
                            <span>Items ({getTotalItems()})</span>
                            <span>Qty • Price</span>
                        </div>
                        <div className="max-h-32 overflow-y-auto space-y-1">
                            {currentOrder.items.map((item, index) => (
                                <div key={index} className="flex items-center justify-between text-sm py-1">
                                    <div className="flex-1 truncate pr-2">
                                        {item.name}
                                        {item.specialInstructions && (
                                            <div className="text-xs text-muted-foreground italic">
                                                Note: {item.specialInstructions}
                                            </div>
                                        )}
                                    </div>
                                    <div className="text-right">
                                        <div className="font-medium">
                                            {item.quantity} × ₹{item.price}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            ₹{item.totalAmount}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="space-y-2 pt-2 border-t">
                        <div className="flex justify-between text-sm">
                            <span>Subtotal</span>
                            <span>₹{currentOrder.subtotal}</span>
                        </div>
                        {currentOrder.discount > 0 && (
                        <div className="flex justify-between text-sm text-green-600">
                            <span>Discount</span>
                            <span>₹{currentOrder.discount}</span>
                        </div>
                        )}
                        {currentOrder.serviceCharge > 0 && (
                        <div className="flex justify-between text-sm">
                            <span>Service Charge</span>
                            <span>₹{currentOrder.serviceCharge}</span>
                        </div>
                        )}
                        {currentOrder.tax > 0 && (
                        <div className="flex justify-between text-sm">
                            <span>Tax</span>
                            <span>₹{currentOrder.tax}</span>
                        </div>
                        )}
                        <div className="flex justify-between text-lg font-bold">
                            <span>Total</span>
                            <span>₹{currentOrder.total}</span>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-3 pt-2">
                        <Button
                            variant="outline"
                            size="lg"
                            className="font-medium text-red-600 border-red-200 hover:bg-red-50"
                            onClick={() => handleOrderAction('cancel')}
                        >
                            <XCircle className="w-4 h-4 mr-2" />
                            Cancel
                        </Button>
                        <Button
                            size="lg"
                            className="font-medium bg-green-600 hover:bg-green-700"
                            onClick={() => handleOrderAction('confirm')}
                        >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Confirm
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export default NewOrderModal
