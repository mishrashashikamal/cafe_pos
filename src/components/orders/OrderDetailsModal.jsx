"use client"
import React from 'react'
import {
    Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { MapPin, Phone, User, CreditCard, Clock, Receipt } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { useSelector } from 'react-redux'
import { useQz } from '@/hooks/qz-hooks'
import { toast } from 'sonner'

const OrderDetailsModal = ({ isOpen, onClose, order }) => {
    if (!order) return null


    const formatTime = (dateString) => {
        try {
            return formatDistanceToNow(new Date(dateString), { addSuffix: true })
        } catch (error) {
            return 'Unknown time'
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

    const getPaymentStatusColor = (paymentStatus) => {
        switch (paymentStatus) {
            case 'paid': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
            case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
            case 'failed': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
            case 'refunded': return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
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

    const getOrderTypeIcon = (orderType) => {
        switch (orderType) {
            case 'dine-in': return <MapPin className="w-4 h-4" />
            case 'takeaway': return <Receipt className="w-4 h-4" />
            case 'delivery': return <Clock className="w-4 h-4" />
            default: return <Receipt className="w-4 h-4" />
        }
    }

    const getTotalItems = () => {
        return order.items.reduce((total, item) => total + item.quantity, 0)
    }

    const { doPrint } = useQz()
    
    const handlePrintReceipt =  async () => {
        // console.log('Printing receipt')
        const res = await doPrint(order._id) 
        if (res.ok) {
            toast.success('Receipt printed successfully') 
            onClose()
        } else {
            toast.error('Failed to print receipt')
        }
        onClose()
    }

    // Calculate bill breakdown

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0">
                <DialogHeader className="p-6 pb-4">
                    <DialogTitle className="text-lg font-semibold">
                        Order Details
                    </DialogTitle>
                    <DialogDescription className="text-sm">
                        Complete order information - Read Only
                    </DialogDescription>
                </DialogHeader>

                <div className="px-6 pb-6 space-y-4">
                    {/* Order Header */}
                    <Card className="border-0 shadow-sm">
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between mb-3">
                                <div>
                                    <h3 className="text-base font-semibold">Order #{order.orderNumber}</h3>
                                    <p className="text-xs text-muted-foreground">{formatTime(order.createdAt)}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Badge className={getStatusColor(order.status)}>
                                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                    </Badge>
                                    <Badge className={getPaymentStatusColor(order.paymentStatus)}>
                                        {order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
                                    </Badge>
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    {getOrderTypeIcon(order.orderType)}
                                    <span className="text-sm font-medium">{formatOrderType(order.orderType)}</span>
                                    {order.tableNumber && (
                                        <Badge variant="secondary" className="text-xs">Table {order.tableNumber}</Badge>
                                    )}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                    {getTotalItems()} Items
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Customer Information */}
                    {(order.customerName || order.customerPhone) && (
                        <Card className="border-0 shadow-sm">
                            <CardContent className="p-3">
                                <h4 className="text-sm font-medium mb-2">Customer Information</h4>
                                <div className="space-y-1">
                                    {order.customerName && (
                                        <div className="flex items-center gap-2">
                                            <User className="w-3 h-3 text-muted-foreground" />
                                            <span className="text-sm">{order.customerName}</span>
                                            {order.local && (
                                                <Badge variant="secondary" className="text-xs">Local</Badge>
                                            )}
                                        </div>
                                    )}
                                    {order.customerPhone && (
                                        <div className="flex items-center gap-2">
                                            <Phone className="w-3 h-3 text-muted-foreground" />
                                            <span className="text-sm">{order.customerPhone}</span>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Order Items */}
                    <Card className="border-0 shadow-sm">
                        <CardContent className="p-3">
                            <h4 className="text-sm font-medium mb-2">Order Items</h4>
                            <div className="space-y-1">
                                <div className="grid grid-cols-12 gap-2 text-xs font-medium text-muted-foreground pb-1 border-b">
                                    <div className="col-span-6">Item</div>
                                    <div className="col-span-2 text-center">Qty</div>
                                    <div className="col-span-2 text-right">Price</div>
                                    <div className="col-span-2 text-right">Total</div>
                                </div>
                                {order.items.map((item, index) => (
                                    <div key={index} className="grid grid-cols-12 gap-2 text-xs py-1.5">
                                        <div className="col-span-6">
                                            <div className="font-medium">{item.name}</div>
                                            {item.specialInstructions && (
                                                <div className="text-xs text-muted-foreground mt-0.5">
                                                    Note: {item.specialInstructions}
                                                </div>
                                            )}
                                        </div>
                                        <div className="col-span-2 text-center">{item.quantity}</div>
                                        <div className="col-span-2 text-right">₹{item.price}</div>
                                        <div className="col-span-2 text-right font-medium">
                                            ₹{item.totalAmount}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Payment Information */}
                    <Card className="border-0 shadow-sm">
                        <CardContent className="p-3">
                            <h4 className="text-sm font-medium mb-2">Payment Information</h4>
                            <div className="space-y-2">
                                {order.paymentMethod && (
                                    <div className="flex items-center gap-2">
                                        <CreditCard className="w-3 h-3 text-muted-foreground" />
                                        <span className="text-xs">Payment Method: </span>
                                        <span className="text-xs font-medium">
                                            {order.paymentMethod.charAt(0).toUpperCase() + order.paymentMethod.slice(1)}
                                        </span>
                                    </div>
                                )}

                                <Separator className="my-2" />

                                <div className="space-y-1">
                                    <div className="flex justify-between text-xs">
                                        <span className="text-foreground">Subtotal:</span>
                                        <span className="text-foreground font-medium">₹{order.subtotal}</span>
                                    </div>

                                    {order.discount > 0 && (
                                        <div className="flex justify-between text-xs text-green-600 dark:text-green-400">
                                            <span>Discount:</span>
                                            <span className="font-medium">-₹{order.discount}</span>
                                        </div>
                                    )}

                                    {order.serviceCharge > 0 && (
                                        <div className="flex justify-between text-xs">
                                            <span className="text-foreground">Service Charge:</span>
                                            <span className="text-foreground font-medium">₹{order.serviceCharge}</span>
                                        </div>
                                    )}

                                    {order.tax > 0 && (
                                        <div className="flex justify-between text-xs">
                                            <span className="text-foreground">Tax:</span>
                                            <span className="text-foreground font-medium">₹{order.tax}</span>
                                        </div>
                                    )}

                                    <Separator className="my-1" />
                                    <div className="flex justify-between font-semibold text-sm">
                                        <span className="text-foreground">Total:</span>
                                        <span className="text-foreground">₹{order.total}</span>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Notes */}
                    {order.notes && (
                        <Card className="border-0 shadow-sm">
                            <CardContent className="p-3">
                                <h4 className="text-sm font-medium mb-1">Order Notes</h4>
                                <p className="text-xs text-muted-foreground">{order.notes}</p>
                            </CardContent>
                        </Card>
                    )}
                </div>

                <DialogFooter className="p-4 pt-2 border-t">
                    <Button onClick={handlePrintReceipt} variant="destructive" size="sm">
                        Print Receipt
                    </Button>
                    <Button onClick={onClose} variant="outline" size="sm">
                        Close
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

export default OrderDetailsModal
