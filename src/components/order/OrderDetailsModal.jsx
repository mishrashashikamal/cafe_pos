"use client"
import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import { useLoading } from '@/lib/hooks/useLoading'

export default function OrderDetailsModal({
    isOpen,
    onClose,
    onConfirm,
    orderItems,
    paymentMethod,
    isPaid,
    originalOrder,
    discount
}) {
    const [orderType, setOrderType] = useState('dine-in')
    const [tableNumber, setTableNumber] = useState('')
    const [customerName, setCustomerName] = useState('')
    const [customerPhone, setCustomerPhone] = useState('')
    const [isLocal, setIsLocal] = useState(false)
    const [errors, setErrors] = useState({})

    // Update form fields when originalOrder changes or modal opens
    useEffect(() => {
        if (originalOrder && isOpen) {
            setOrderType(originalOrder.orderType || 'dine-in')
            setTableNumber(originalOrder.tableNumber || '')
            setCustomerName(originalOrder.customerName || '')
            setCustomerPhone(originalOrder.customerPhone || '')
            setIsLocal(originalOrder.local || false)
        }
    }, [originalOrder, isOpen])

    const { isLoading } = useLoading('orders')

    const validateForm = () => {
        const newErrors = {}

        if (!paymentMethod) {
            newErrors.paymentMethod = 'Payment method is required'
        }

        if (orderType === 'dine-in' && !tableNumber.trim()) {
            newErrors.tableNumber = 'Table number is required for dine-in orders'
        }

        // More lenient phone validation - just check if it's a reasonable length
        if (customerPhone && customerPhone.length < 7) {
            newErrors.customerPhone = 'Phone number must be at least 7 digits'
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
            ...(customerName && { customerName }),
            ...(customerPhone && { customerPhone }),
            local: isLocal,
            ...(paymentMethod && { paymentMethod }),
            paymentStatus: isPaid ? 'paid' : 'pending',
            discount: discount || 0
        }

        onConfirm(orderData)
    }

    const handleClose = () => {
        setOrderType('dine-in')
        setTableNumber('')
        setCustomerName('')
        setCustomerPhone('')
        setIsLocal(false)
        setErrors({})
        onClose()
    }

    const handlePhoneChange = (e) => {
        let value = e.target.value
        // Allow any phone number format, just clean it up
        value = value.replace(/[^\d+]/g, '') // Remove non-digit and non-plus characters
        setCustomerPhone(value)
        if (errors.customerPhone) {
            setErrors(prev => ({ ...prev, customerPhone: null }))
        }
    }


    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader className="space-y-3 pb-4">
                    <DialogTitle className="text-xl font-semibold">Order Details</DialogTitle>
                    <DialogDescription className="text-sm text-muted-foreground">
                        Complete the order information before saving and printing
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="customerName" className="text-sm font-medium">Customer Name (Optional)</Label>
                            <Input
                                id="customerName"
                                placeholder="Enter customer name"
                                value={customerName}
                                onChange={(e) => setCustomerName(e.target.value)}
                                className="w-full"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="customerPhone" className="text-sm font-medium">Customer Phone (Optional)</Label>
                            <Input
                                id="customerPhone"
                                placeholder="Enter phone number"
                                value={customerPhone}
                                onChange={handlePhoneChange}
                                className="w-full"
                            />
                            {errors.customerPhone && (
                                <Alert variant="destructive" className="mt-2">
                                    <AlertDescription className="text-sm">{errors.customerPhone}</AlertDescription>
                                </Alert>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="isLocal"
                                checked={isLocal}
                                onCheckedChange={setIsLocal}
                            />
                            <Label htmlFor="isLocal" className="text-sm font-medium">Local Customer</Label>
                        </div>

                    </div>



                    {errors.paymentMethod && (
                        <Alert variant="destructive" className="mt-4">
                            <AlertDescription className="text-sm">{errors.paymentMethod}</AlertDescription>
                        </Alert>
                    )}
                </div>

                <DialogFooter className="flex gap-2 pt-6 border-t">
                    <Button variant="outline" onClick={handleClose} disabled={isLoading} className="flex-1">
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={isLoading || !paymentMethod}
                        className="flex-1"
                    >
                        {isLoading ? (
                            <div className="flex items-center gap-2">
                                <Skeleton className="h-4 w-4 rounded-full" />
                                Creating Order...
                            </div>
                        ) : (
                            'Save & Print'
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
