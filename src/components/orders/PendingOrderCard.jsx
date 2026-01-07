"use client"
import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Clock, MapPin, Phone, User, Receipt, CreditCard, CheckCircle, XCircle } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import OrderDetailsModal from './OrderDetailsModal'
import { useSelector } from 'react-redux'
import { useAcceptOrderMutation, useRejectOrderMutation } from '@/lib/store/api/orderApi'
import { toast } from 'sonner'

const PendingOrderCard = ({ order }) => {
    const router = useRouter()
    const [showDetailsModal, setShowDetailsModal] = useState(false)
    const [acceptOrder, { isLoading: isAccepting }] = useAcceptOrderMutation()
    const [rejectOrder, { isLoading: isRejecting }] = useRejectOrderMutation()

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

    const formatStatus = (status) => {
        return status.charAt(0).toUpperCase() + status.slice(1)
    }

    const formatPaymentStatus = (paymentStatus) => {
        return paymentStatus.charAt(0).toUpperCase() + paymentStatus.slice(1)
    }

    const handleViewOrder = () => {
        setShowDetailsModal(true)
    }

    const formatTime = (dateString) => {
        try {
            const timeAgo = formatDistanceToNow(new Date(dateString), { addSuffix: true })
            return timeAgo
                .replace(/about\s+/, '')
                .replace(/\s+hours?\s+ago/, 'h ago')
                .replace(/\s+minutes?\s+ago/, 'm ago')
                .replace(/\s+seconds?\s+ago/, 's ago')
                .replace(/\s+days?\s+ago/, 'd ago')
                .replace(/\s+months?\s+ago/, 'mo ago')
                .replace(/\s+years?\s+ago/, 'y ago')
                .replace(/an?\s+hour\s+ago/, '1h ago')
                .replace(/an?\s+minute\s+ago/, '1m ago')
                .replace(/an?\s+day\s+ago/, '1d ago')
                .replace(/an?\s+month\s+ago/, '1mo ago')
                .replace(/an?\s+year\s+ago/, '1y ago')
        } catch (error) {
            return 'Unknown'
        }
    }

    const getTotalItems = () => {
        return order.items.reduce((total, item) => total + item.quantity, 0)
    }

    const handleAccept = async (e) => {
        e.stopPropagation()
        try {
            await acceptOrder(order._id).unwrap()
            toast.success('Order accepted successfully')
        } catch (error) {
            toast.error('Failed to accept order')
        }
    }

    const handleReject = async (e) => {
        e.stopPropagation()
        try {
            await rejectOrder(order._id).unwrap()
            toast.success('Order rejected successfully')
        } catch (error) {
            toast.error('Failed to reject order')
        }
    }

    return (
        <>
            <Card className="hover:shadow-md transition-shadow p-0 cursor-pointer bg-card border-2 border-yellow-200">
                <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-muted-foreground">
                                Order# {order.orderNumber.slice(-3)} / {formatOrderType(order.orderType)}
                            </span>
                        </div>
                        <span className="text-sm text-muted-foreground">
                            {formatTime(order.createdAt)}
                        </span>
                    </div>

                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-semibold">
                                {order.customerName ? order.customerName.charAt(0).toUpperCase() : 'G'}
                            </div>
                            <div className="flex-1">
                                <div className="font-medium text-sm">
                                    {order.customerName || 'Guest'}
                                </div>
                                {order.tableNumber && (
                                    <span className="text-xs font-medium text-muted-foreground">
                                        Table {order.tableNumber}
                                    </span>
                                )}
                            </div>
                        </div>

                        <Badge className={getStatusColor(order.status)}>
                            {formatStatus(order.status)}
                        </Badge>
                    </div>

                    <div className="mb-4">
                        <div className="grid grid-cols-12 gap-2 text-xs text-muted-foreground mb-2 px-1">
                            <div className="col-span-6">Items</div>
                            <div className="col-span-2 text-center">Qty</div>
                            <div className="col-span-4 text-right">Price</div>
                        </div>
                        <div className="h-[100px] overflow-y-auto space-y-1 pr-2">
                            {order.items.map((item, index) => (
                                <div key={index} className="grid grid-cols-12 gap-2 text-xs py-1">
                                    <div className="col-span-6 text-foreground truncate">
                                        {item.name}
                                    </div>
                                    <div className="col-span-2 text-center text-muted-foreground">
                                        {item.quantity}
                                    </div>
                                    <div className="col-span-4 text-right font-medium">
                                        ₹{item.totalAmount}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center justify-between mb-4 pt-2 border-t">
                        <span className="font-semibold text-md">Total</span>
                        <span className="font-bold text-md">₹{order.total}</span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            className="font-medium"
                            onClick={(e) => {
                                e.stopPropagation()
                                handleViewOrder()
                            }}
                        >
                            View Details
                        </Button>
                        <Button
                            variant="default"
                            size="sm"
                            className="font-medium bg-green-600 hover:bg-green-700"
                            onClick={handleAccept}
                            disabled={isAccepting}
                        >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            {isAccepting ? 'Accepting...' : 'Accept'}
                        </Button>
                        <Button
                            variant="destructive"
                            size="sm"
                            className="font-medium"
                            onClick={handleReject}
                            disabled={isRejecting}
                        >
                            <XCircle className="w-4 h-4 mr-1" />
                            {isRejecting ? 'Rejecting...' : 'Reject'}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <OrderDetailsModal
                isOpen={showDetailsModal}
                onClose={() => setShowDetailsModal(false)}
                order={order}
            />
        </>
    )
}

export default PendingOrderCard

