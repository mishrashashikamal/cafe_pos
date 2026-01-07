"use client"
import React, { useState, useEffect } from 'react'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { RadioGroup, RadioGroupItem } from '../ui/radio-group'
import { Checkbox } from '../ui/checkbox'
import { Card, CardContent } from '../ui/card'
import { Badge } from '../ui/badge'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip'
import { useUpdateOrderMutation } from '@/lib/store/api/orderApi'
import { toast } from 'sonner'
import SimpleOrderModal from '../order/SimpleOrderModal'
import OrderDetailsModal from '../order/OrderDetailsModal'
import KOTOrderModal from '../order/KOTOrderModal'
import KOTOrderDetailsModal from '../order/KOTOrderDetailsModal'
import { useRouter } from 'next/navigation'
import { useQz } from '@/hooks/qz-hooks'
import { useSelector } from 'react-redux'
import { calculateOrderBreakdown, formatCurrency } from '@/lib/utils/orderCalculations'
import { Info } from 'lucide-react'

const PaymentSection = ({ orderItems, onSaveOrder, onSaveAndPrint, isSaving, originalOrder, discount, onDiscountChange }) => {
    const [paymentMethod, setPaymentMethod] = useState('')
    const [isPaid, setIsPaid] = useState(false)
    const [showSimpleModal, setShowSimpleModal] = useState(false)
    const [showDetailsModal, setShowDetailsModal] = useState(false)
    const [showKOTModal, setShowKOTModal] = useState(false)
    const [showKOTDetailsModal, setShowKOTDetailsModal] = useState(false)

    const user = useSelector((state) => state.auth.user)
    const [breakdown, setBreakdown] = useState({
        subtotal: 0,
        discountAmount: 0,
        serviceCharge: 0,
        tax: 0,
        total: 0
    })
    const [discountChanged, setDiscountChanged] = useState(false)

    const [updateOrder] = useUpdateOrderMutation()
    const router = useRouter()
    // Pre-populate payment details from original order
    useEffect(() => {
        if (originalOrder) {
            setPaymentMethod(originalOrder.paymentMethod || '')
            setIsPaid(originalOrder.paymentStatus === 'paid')
        }
    }, [originalOrder])

    const { doPrint } = useQz()

    // Calculate breakdown when orderItems or discount changes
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

    const handleSimpleSave = () => {
        if (orderItems.length === 0) {
            toast.error('Please add items to the order')
            return
        }

        // Check if order already has orderType and tableNumber (if dine-in)
        const hasRequiredData = originalOrder?.orderType &&
            (originalOrder?.orderType !== 'dine-in' || originalOrder?.tableNumber)

        if (hasRequiredData) {
            // Directly save without modal
            const orderData = {
                orderType: originalOrder.orderType,
                tableNumber: originalOrder.tableNumber,
                local: originalOrder.local || false,
                paymentStatus: isPaid ? 'paid' : 'pending',
                ...(paymentMethod && { paymentMethod }),
                discount: discount
            }
            handleUpdateOrder(orderData)
        } else {
            // Show modal for missing data
            setShowSimpleModal(true)
        }
    }

    const handleSaveAndPrint = () => {
        if (orderItems.length === 0) {
            toast.error('Please add items to the order')
            return
        }

        if (!paymentMethod) {
            toast.error('Please select a payment method')
            return
        }

        // Check if order has all required data for save & print
        const hasAllData = originalOrder?.tableNumber &&
            originalOrder?.orderType &&
            paymentMethod &&
            isPaid &&
            originalOrder?.customerName &&
            originalOrder?.customerPhone &&
            originalOrder?.discount &&
            originalOrder?.local

        if (hasAllData) {
            // Directly save and print without modal
            const orderData = {
                orderType: originalOrder.orderType,
                tableNumber: originalOrder.tableNumber,
                customerName: originalOrder.customerName || '',
                customerPhone: originalOrder.customerPhone || '',
                local: originalOrder.local || false,
                paymentMethod: paymentMethod,
                paymentStatus: isPaid ? 'paid' : 'pending',
                discount: discount,
                status: isPaid ? 'served' : 'pending',
                orderId: originalOrder._id,
            }
            handleUpdateOrderAndPrint(orderData)
        } else {
            // Show modal for missing data
            setShowDetailsModal(true)
        }
    }

    const handleUpdateOrder = async (orderData) => {
        try {
            // Backend expects discount as percentage, not amount
            const result = await updateOrder({
                orderId: originalOrder._id,
                orderData: {
                    ...orderData,
                    discount: discount,
                    items: orderItems.map(item => ({
                        menuId: item.hasVariations ? item.parentItemId : item.menuId || item.id,
                        quantity: item.quantity,
                        ...(item.hasVariations && item.variationId ? {
                            variationId: item.variationId
                        } : {}),
                        specialInstructions: item.specialInstructions || ""
                    }))
                }
            }).unwrap()

            if (result.success) {
                onSaveOrder(result.data)
                setShowSimpleModal(false)
                setShowDetailsModal(false)

            } else {
                toast.error(result.message || 'Failed to update order')
            }
        } catch (error) {
            console.error('Order update error:', error)
            toast.error('Failed to update order')
        }
    }

    const handleUpdateOrderAndPrint = async (orderData) => {
        try {
            // Backend expects discount as percentage, not amount
            const result = await updateOrder({
                orderId: originalOrder._id,
                orderData: {
                    ...orderData,
                    discount: discount,
                    items: orderItems.map(item => ({
                        menuId: item.hasVariations ? item.parentItemId : item.menuId || item.id,
                        quantity: item.quantity,
                        ...(item.hasVariations && item.variationId ? {
                            variationId: item.variationId
                        } : {}),
                        specialInstructions: item.specialInstructions || ""
                    }))
                }
            }).unwrap()

            if (result.success) {
                onSaveAndPrint(result.data)
                setShowSimpleModal(false)
                setShowDetailsModal(false)
                const res = await doPrint(originalOrder._id)
                if (res.ok) {
                    toast.success('Order printed successfully')
                    router.push(`/orders`)
                } else {
                    toast.error('Failed to print order')
                }

            } else {
                toast.error(result.message || 'Failed to update order')
            }
        } catch (error) {
            console.error('Order update error:', error)
            toast.error('Failed to update order')
        }
    }

    const handleSaveAndKOT = () => {
        if (orderItems.length === 0) {
            toast.error('Please add items to the order')
            return
        }

        // Check if order already has orderType and tableNumber (if dine-in) (same logic as Save button)
        const hasRequiredData = originalOrder?.orderType &&
            (originalOrder?.orderType !== 'dine-in' || originalOrder?.tableNumber)

        if (hasRequiredData) {
            // Directly save and print KOT without modal
            const orderData = {
                orderType: originalOrder.orderType,
                tableNumber: originalOrder.tableNumber,
                local: originalOrder.local || false,
                paymentStatus: isPaid ? 'paid' : 'pending',
                ...(paymentMethod && { paymentMethod }),
                discount: discount
            }
            handleUpdateOrderAndKOT(orderData)
        } else {
            // Show modal for missing data
            setShowKOTModal(true)
        }
    }

    const handleSaveAndKOTAndPrint = () => {
        if (orderItems.length === 0) {
            toast.error('Please add items to the order')
            return
        }

        if (!paymentMethod) {
            toast.error('Please select a payment method')
            return
        }

        // Check if order has all required data for save & print (same logic as Save & Print button)
        const hasAllData = originalOrder?.orderType &&
            (originalOrder?.orderType !== 'dine-in' || originalOrder?.tableNumber) &&
            paymentMethod &&
            isPaid &&
            originalOrder?.customerName &&
            originalOrder?.customerPhone &&
            originalOrder?.discount !== undefined &&
            originalOrder?.local !== undefined

        if (hasAllData) {
            // Directly save and print KOT & Bill without modal
            const orderData = {
                orderType: originalOrder.orderType,
                tableNumber: originalOrder.tableNumber,
                customerName: originalOrder.customerName || '',
                customerPhone: originalOrder.customerPhone || '',
                local: originalOrder.local || false,
                paymentMethod: paymentMethod,
                paymentStatus: isPaid ? 'paid' : 'pending',
                discount: discount,
                status: isPaid ? 'served' : 'pending',
                orderId: originalOrder._id,
            }
            handleUpdateOrderAndKOTAndPrint(orderData)
        } else {
            // Show modal for missing data
            setShowKOTDetailsModal(true)
        }
    }

    const handleUpdateOrderAndKOT = async (orderData) => {
        try {
            // Backend expects discount as percentage, not amount
            const result = await updateOrder({
                orderId: originalOrder._id,
                orderData: {
                    ...orderData,
                    discount: discount,
                    items: orderItems.map(item => ({
                        menuId: item.hasVariations ? item.parentItemId : item.menuId || item.id,
                        quantity: item.quantity,
                        ...(item.hasVariations && item.variationId ? {
                            variationId: item.variationId
                        } : {}),
                        specialInstructions: item.specialInstructions || ""
                    }))
                }
            }).unwrap()

            if (result.success) {
                toast.success('Order updated and KOT generated')
                setShowKOTModal(false)
                const res = await doPrint(originalOrder._id, `${process.env.NEXT_PUBLIC_API_URL}/api/v1/cafe-admin/qz-tray/kot-format/${originalOrder._id}`)
                if (res.ok) {
                    toast.success('KOT printed successfully')
                    router.push(`/orders`)
                } else {
                    toast.error('Failed to print KOT')
                }
            } else {
                toast.error(result.message || 'Failed to update order')
            }
        } catch (error) {
            console.error('Order update error:', error)
            toast.error('Failed to update order')
        }
    }

    const handleUpdateOrderAndKOTAndPrint = async (orderData) => {
        try {
            // Backend expects discount as percentage, not amount
            const result = await updateOrder({
                orderId: originalOrder._id,
                orderData: {
                    ...orderData,
                    discount: discount,
                    items: orderItems.map(item => ({
                        menuId: item.hasVariations ? item.parentItemId : item.menuId || item.id,
                        quantity: item.quantity,
                        ...(item.hasVariations && item.variationId ? {
                            variationId: item.variationId
                        } : {}),
                        specialInstructions: item.specialInstructions || ""
                    }))
                }
            }).unwrap()

            if (result.success) {
                toast.success('Order updated and KOT ready to print')
                setShowKOTDetailsModal(false)
                const res = await doPrint(originalOrder._id, `${process.env.NEXT_PUBLIC_API_URL}/api/v1/cafe-admin/qz-tray/kot-and-bill-format/${originalOrder._id}`)
                if (res.ok) {
                    toast.success('KOT printed successfully') 
                    router.push(`/orders`)
                } else {
                    toast.error('Failed to print KOT')
                }
            } else {
                toast.error(result.message || 'Failed to update order')
            }
        } catch (error) {
            console.error('Order update error:', error)
            toast.error('Failed to update order')
        }
    }

    const paymentMethods = [
        { value: 'cash', label: 'Cash' },
        { value: 'card', label: 'Card' },
        { value: 'upi', label: 'UPI' },
        // { value: 'other', label: 'Other' }
    ]

    return (
        <Card className="rounded-t-none absolute bottom-0 left-0 right-0 p-2 pb-6 w-full">

            <CardContent>
                <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center justify-between rounded px-2 py-2 mb-2 w-full">
                        <RadioGroup
                            value={paymentMethod}
                            onValueChange={setPaymentMethod}
                            className="flex items-center justify-between gap-4 w-full"
                        >
                            {paymentMethods.map((method) => (
                                <div key={method.value} className="flex items-center w-full gap-1">
                                    <RadioGroupItem 
                                        value={method.value}
                                        id={method.value}
                                    />
                                    <Label htmlFor={method.value} className="text-md font-semibold cursor-pointer">
                                        {method.label}
                                    </Label>
                                </div>
                            ))}
                        </RadioGroup>
                    </div>
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <div className="flex items-center gap-1 bg-card border rounded px-2 py-1 cursor-help">
                                    <span className="text-muted-foreground text-xs">Total</span>
                                    <span className="text-primary font-bold text-lg">{formatCurrency(breakdown.total)}</span>
                                    <Info className="w-3 h-3 text-muted-foreground ml-1" />
                                </div>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="bg-background border p-3 max-w-xs">
                                <div className="space-y-1 text-xs">
                                    <div className="flex justify-between">
                                        <span className="text-foreground">Subtotal:</span>
                                        <span className="text-foreground font-medium">{formatCurrency(breakdown.subtotal)}</span>
                                    </div>
                                    {breakdown.hasDiscount && (
                                        <div className="flex justify-between text-green-600 dark:text-green-400">
                                            <span>Discount ({discount || 0}%):</span>
                                            <span className="font-medium">-{formatCurrency(breakdown.discountAmount)}</span>
                                        </div>
                                    )}
                                    {breakdown.hasServiceCharge && (
                                        <div className="flex justify-between">
                                            <span className="text-foreground">Service Charge ({user?.paymentSettings?.serviceCharge || 0}%):</span>
                                            <span className="text-foreground font-medium">{formatCurrency(breakdown.serviceCharge)}</span>
                                        </div>
                                    )}
                                    {breakdown.hasTax && (
                                        <div className="flex justify-between">
                                            <span className="text-foreground">Tax ({user?.paymentSettings?.tax || 0}%):</span>
                                            <span className="text-foreground font-medium">{formatCurrency(breakdown.tax)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between font-semibold border-t border-border pt-1">
                                        <span className="text-foreground">Total:</span>
                                        <span className="text-foreground">{formatCurrency(breakdown.total)}</span>
                                    </div>
                                </div>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </div>

                <div className="flex items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-1 text-xs">
                        <Checkbox
                            id="is-paid"
                            checked={isPaid}
                            onCheckedChange={setIsPaid}
                        />
                        <Label htmlFor="is-paid" className="cursor-pointer text-normal font-medium">It's Paid</Label>
                    </div>

                    <div className="flex items-center gap-2 text-xs">
                        <Label htmlFor="discount" className="text-muted-foreground text-normal font-medium">Discount %:</Label>
                        <Input
                            id="discount"
                            type="number"
                            min="0"
                            max="100"
                            step="0.1"
                            value={discount}
                            onChange={(e) => {
                                const value = e.target.value
                                if (value === '' || value === '0') {
                                    onDiscountChange('')
                                } else {
                                    onDiscountChange(parseFloat(value) || '')
                                }
                            }}
                            className="w-16 h-6 text-xs"
                            placeholder="0"
                        />
                    </div> 
                    <div></div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                    <Button
                        variant="destructive"
                        size="sm"
                        onClick={handleSimpleSave}
                        disabled={orderItems.length === 0 || isSaving}
                    >
                        {isSaving ? 'Saving...' :
                            (originalOrder?.orderType && (originalOrder?.orderType !== 'dine-in' || originalOrder?.tableNumber)) ? 'Save' : 'Save...'}
                    </Button>
                    <Button
                        variant="destructive"
                        size="sm"
                        onClick={handleSaveAndPrint}
                        disabled={orderItems.length === 0  || isSaving}
                    >
                        {isSaving ? 'Saving...' :
                            (originalOrder?.orderType && (originalOrder?.orderType !== 'dine-in' || originalOrder?.tableNumber) && paymentMethod && isPaid) ? 'Save & Print' : 'Save & Print...'}
                    </Button>
                    <Button
                        variant="secondary"
                        className="rounded px-4 py-2 h-9 text-sm font-semibold bg-[#444] text-white hover:bg-[#555]"
                        onClick={handleSaveAndKOT}
                        disabled={orderItems.length === 0 || isSaving}
                    >
                        {(originalOrder?.orderType && (originalOrder?.orderType !== 'dine-in' || originalOrder?.tableNumber)) ? 'Save & KOT' : 'Save & KOT...'}
                    </Button>
                    <Button
                        variant="secondary"
                        className="rounded px-4 py-2 h-9 text-sm font-semibold bg-[#444] text-white hover:bg-[#555]"
                        onClick={handleSaveAndKOTAndPrint}
                        disabled={orderItems.length === 0 || isSaving}
                    >
                        {(originalOrder?.orderType && (originalOrder?.orderType !== 'dine-in' || originalOrder?.tableNumber) && paymentMethod && isPaid) ? 'Save & KOT & Print' : 'Save & KOT & Print...'}
                    </Button>

                </div>
            </CardContent>

            <SimpleOrderModal
                isOpen={showSimpleModal}
                onClose={() => setShowSimpleModal(false)}
                onConfirm={handleUpdateOrder}
                orderItems={orderItems}
                originalOrder={originalOrder}
                discount={discount}
            />

            <OrderDetailsModal
                isOpen={showDetailsModal}
                onClose={() => setShowDetailsModal(false)}
                onConfirm={handleUpdateOrderAndPrint}
                orderItems={orderItems}
                paymentMethod={paymentMethod}
                isPaid={isPaid}
                originalOrder={originalOrder}
                discount={discount}
            />

            <KOTOrderModal
                isOpen={showKOTModal}
                onClose={() => setShowKOTModal(false)}
                onConfirm={handleUpdateOrderAndKOT}
                orderItems={orderItems}
                originalOrder={originalOrder}
                discount={discount}
            />

            <KOTOrderDetailsModal
                isOpen={showKOTDetailsModal}
                onClose={() => setShowKOTDetailsModal(false)}
                onConfirm={handleUpdateOrderAndKOTAndPrint}
                orderItems={orderItems}
                paymentMethod={paymentMethod}
                isPaid={isPaid}
                originalOrder={originalOrder}
                discount={discount}
            />
        </Card>
    )
}

export default PaymentSection
