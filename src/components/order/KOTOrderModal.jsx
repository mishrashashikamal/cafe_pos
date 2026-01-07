"use client"
import { useState, useEffect } from 'react'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import { useLoading } from '@/lib/hooks/useLoading'
import { useSelector } from 'react-redux'

export default function KOTOrderModal({
    isOpen,
    onClose,
    onConfirm,
    orderItems,
    originalOrder,
    action = 'kot',
    discount
}) {
    const [orderType, setOrderType] = useState('dine-in')
    const [tableNumber, setTableNumber] = useState('')
    const [errors, setErrors] = useState({})

    useEffect(() => {
        if (originalOrder && isOpen) {
            setOrderType(originalOrder.orderType || 'dine-in')
            setTableNumber(originalOrder.tableNumber || '')
        }
    }, [originalOrder, isOpen])

    const { isLoading } = useLoading('orders')

    const validateForm = () => {
        const newErrors = {}

        if (orderType === 'dine-in' && !tableNumber.trim()) {
            newErrors.tableNumber = 'Table number is required for dine-in orders'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = () => {
        if (!validateForm()) return

        // Backend expects discount as percentage, not amount
        const orderData = {
            items: orderItems.map(item => ({
                menuId: item.hasVariations ? item.parentItemId : item.id,
                quantity: item.quantity,
                ...(item.hasVariations && item.variationId ? {
                    variationId: item.variationId
                } : {}),
                specialInstructions: item.specialInstructions || ""
            })),
            orderType,
            ...(orderType === 'dine-in' && { tableNumber }),
            local: false,
            paymentStatus: 'pending',
            discount: discount || 0
        }

        onConfirm(orderData)
    }

    const handleClose = () => {
        setOrderType('dine-in')
        setTableNumber('')
        setErrors({})
        onClose()
    }


    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-md">
                <DialogHeader className="space-y-3">
                    <DialogTitle className="text-xl font-semibold">
                        {action === 'kot-print' ? 'Save & KOT & Print' : 'Save & KOT'}
                    </DialogTitle>
                    <DialogDescription className="text-sm text-muted-foreground">
                        Create order and generate Kitchen Order Ticket{action === 'kot-print' ? ' with print' : ''}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="orderType" className="text-sm font-medium">Order Type *</Label>
                        <Select value={orderType} onValueChange={setOrderType}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select order type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="dine-in">Dine In</SelectItem>
                                <SelectItem value="takeaway">Takeaway</SelectItem>
                                <SelectItem value="delivery">Delivery</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {orderType === 'dine-in' && (
                        <div className="space-y-2">
                            <Label htmlFor="tableNumber" className="text-sm font-medium">Table Number *</Label>
                            <Input
                                id="tableNumber"
                                placeholder="Enter table number"
                                value={tableNumber}
                                onChange={(e) => {
                                    setTableNumber(e.target.value)
                                    if (errors.tableNumber) {
                                        setErrors(prev => ({ ...prev, tableNumber: null }))
                                    }
                                }}
                                className="w-full"
                            />
                            {errors.tableNumber && (
                                <Alert variant="destructive" className="mt-2">
                                    <AlertDescription className="text-sm">{errors.tableNumber}</AlertDescription>
                                </Alert>
                            )}
                        </div>
                    )}

                    <div className="border-t pt-4 mt-6">
                        <div className="space-y-2">
                            <div className="flex justify-between items-center text-sm">
                                <span className="font-medium">Subtotal:</span>
                                <span>Calculating...</span>
                            </div>

                            <div className="flex justify-between items-center text-sm">
                                <span className="font-medium">Service Charge:</span>
                                <span>Calculating...</span>
                            </div>

                            <div className="flex justify-between items-center text-sm">
                                <span className="font-medium">Tax:</span>
                                <span>Calculating...</span>
                            </div>

                            <div className="flex justify-between items-center font-semibold text-base border-t pt-2">
                                <span>Total:</span>
                                <span>Calculating...</span>
                            </div>
                        </div>
                    </div>
                </div>

                <DialogFooter className="flex gap-2 pt-4">
                    <Button variant="outline" onClick={handleClose} disabled={isLoading} className="flex-1">
                        Cancel
                    </Button>
                    <Button onClick={handleSubmit} disabled={isLoading} className="flex-1">
                        {isLoading ? (
                            <div className="flex items-center gap-2">
                                <Skeleton className="h-4 w-4 rounded-full" />
                                Saving...
                            </div>
                        ) : (
                            action === 'kot-print' ? 'Save & KOT & Print' : 'Save & KOT'
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
