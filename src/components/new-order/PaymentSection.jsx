"use client"
import React, { useState, useEffect } from 'react'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { RadioGroup, RadioGroupItem } from '../ui/radio-group'
import { Checkbox } from '../ui/checkbox'
import { Card, CardContent } from '../ui/card'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip'
import { useCreateOrderMutation } from '@/lib/store/api/orderApi'
import { toast } from 'sonner'
import SimpleOrderModal from '../order/SimpleOrderModal'
import OrderDetailsModal from '../order/OrderDetailsModal'
import KOTOrderModal from '../order/KOTOrderModal'
import KOTOrderDetailsModal from '../order/KOTOrderDetailsModal'
import { useQz } from '@/hooks/qz-hooks'
import { useSelector } from 'react-redux'
import { calculateOrderBreakdown, formatCurrency } from '@/lib/utils/orderCalculations'
import { Info } from 'lucide-react'

const PaymentSection = ({ orderItems, onSave, onSaveAndPrint, onKOT, onKOTAndPrint, discount, onDiscountChange }) => {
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

    const [createOrder] = useCreateOrderMutation()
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

    const resetPaymentSection = () => {
        setPaymentMethod('')
        setIsPaid(false)
    }

    const handleSimpleSave = () => {
        if (orderItems.length === 0) {
            toast.error('Please add items to the order')
            return
        }
        setShowSimpleModal(true)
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
        setShowDetailsModal(true)
    }

    const handleSaveAndKOT = () => {
        if (orderItems.length === 0) {
            toast.error('Please add items to the order')
            return
        }
        setShowKOTModal(true)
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
        setShowKOTDetailsModal(true)
    }

    const handleCreateOrder = async (orderData) => {
        try {
            const result = await createOrder(orderData).unwrap()
            if (result.success) {
                toast.success(`Order ${result.data.orderNumber} created successfully`)
                onSave(result.data)
                resetPaymentSection()
                setShowSimpleModal(false)
            } else {
                toast.error(result.message || 'Failed to create order')
            }
        } catch (error) {
            console.error('Order creation error:', error)
            toast.error('Failed to create order')
        }
    }

    const handleCreateOrderAndPrint = async (orderData) => {
        try {
            const result = await createOrder(orderData).unwrap()
            if (result.success) {
                toast.success(`Order ${result.data.orderNumber} created and ready to print`)
                onSaveAndPrint(result.data)
                resetPaymentSection()
                setShowDetailsModal(false)
                const res = await doPrint(result.data.orderId)
                if (res.ok) {
                    toast.success('Order printed successfully')
                } else {
                    toast.error('Failed to print order')
                }
            } else {
                toast.error(result.message || 'Failed to create order')
            }
        } catch (error) {
            console.error('Order creation error:', error)
            toast.error('Failed to create order')
        }
    }

    const handleCreateOrderAndKOT = async (orderData) => {
        try {
            const result = await createOrder(orderData).unwrap()
            if (result.success) {
                toast.success(`Order ${result.data.orderNumber} created and KOT generated`)
                onKOT(result.data)
                resetPaymentSection()
                setShowKOTModal(false)
                const res = await doPrint(result.data.orderId, `${process.env.NEXT_PUBLIC_API_URL}/api/v1/cafe-admin/qz-tray/kot-format/${result.data.orderId}`)
                if (res.ok) {
                    toast.success('KOT printed successfully')
                } else {
                    toast.error('Failed to print KOT')
                }
            } else {
                toast.error(result.message || 'Failed to create order')
            }
        } catch (error) {
            console.error('Order creation error:', error)
            toast.error('Failed to create order')
        }
    }

    const handleCreateOrderAndKOTAndPrint = async (orderData) => {
        try {
            const result = await createOrder(orderData).unwrap()
            if (result.success) {
                toast.success(`Order ${result.data.orderNumber} created and KOT ready to print`)
                onKOTAndPrint(result.data)
                resetPaymentSection()
                setShowKOTDetailsModal(false)
                const res = await doPrint(result.data.orderId, `${process.env.NEXT_PUBLIC_API_URL}/api/v1/cafe-admin/qz-tray/kot-and-bill-format/${result.data.orderId}`)
                if (res.ok) {
                    toast.success('KOT printed successfully')
                } else {
                    toast.error('Failed to print KOT')
                }
            } else {
                toast.error(result.message || 'Failed to create order')
            }
        } catch (error) {
            console.error('Order creation error:', error)
            toast.error('Failed to create order')
        }
    }

    const paymentMethods = [
        { value: 'cash', label: 'Cash' },
        { value: 'card', label: 'Card' },
        { value: 'upi', label: 'UPI' },
        { value: 'other', label: 'Other' },
        { value: 'part', label: 'Part' }
    ]

    return (
        <Card className="rounded-t-none p-2 pb-6 w-full">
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
                                    <RadioGroupItem value={method.value} id={method.value} />
                                    <Label htmlFor={method.value} className="text-xs cursor-pointer">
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

                <div className="flex items-center gap-4 mb-6">
                    <div className="flex items-center gap-1 text-xs">
                        <Checkbox
                            id="is-paid"
                            checked={isPaid}
                            onCheckedChange={setIsPaid}
                        />
                        <Label htmlFor="is-paid" className="cursor-pointer">It's Paid</Label>
                    </div>

                    <div className="flex items-center gap-2 text-xs">
                        <Label htmlFor="discount" className="text-muted-foreground">Discount %:</Label>
                        <Input
                            id="discount"
                            type="number"
                            min="0"
                            max="100"
                            step="0.1"
                            value={discount || 0}
                            onChange={(e) => {
                                const value = e.target.value
                                if (value === '' || value === '0') {
                                    onDiscountChange(0)
                                } else {
                                    onDiscountChange(parseFloat(value) || 0)
                                }
                            }}
                            className="w-16 h-6 text-xs"
                            placeholder="0"
                        />
                    </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                    <Button
                        variant="destructive"
                        size="sm"
                        onClick={handleSimpleSave}
                        disabled={orderItems.length === 0}
                    >
                        Save
                    </Button>
                    <Button
                        variant="destructive"
                        size="sm"
                        onClick={handleSaveAndPrint}
                        disabled={orderItems.length === 0}
                    >
                        Save & Print
                    </Button>
                    <Button
                        variant="secondary"
                        className="rounded px-4 py-2 h-9 text-sm font-semibold bg-[#444] text-white hover:bg-[#555]"
                        onClick={handleSaveAndKOT}
                        disabled={orderItems.length === 0}
                    >
                        Save & KOT
                    </Button>
                    <Button
                        variant="secondary"
                        className="rounded px-4 py-2 h-9 text-sm font-semibold bg-[#444] text-white hover:bg-[#555]"
                        onClick={handleSaveAndKOTAndPrint}
                        disabled={orderItems.length === 0 }
                    >
                        Save & KOT & Print
                    </Button>
                </div>
            </CardContent>

            <SimpleOrderModal
                isOpen={showSimpleModal}
                onClose={() => setShowSimpleModal(false)}
                onConfirm={handleCreateOrder}
                orderItems={orderItems}
                discount={discount}
            />

            <OrderDetailsModal
                isOpen={showDetailsModal}
                onClose={() => setShowDetailsModal(false)}
                onConfirm={handleCreateOrderAndPrint}
                orderItems={orderItems}
                paymentMethod={paymentMethod}
                isPaid={isPaid}
                discount={discount}
            />

            <KOTOrderModal
                isOpen={showKOTModal}
                onClose={() => setShowKOTModal(false)}
                onConfirm={handleCreateOrderAndKOT}
                orderItems={orderItems}
                discount={discount}
            />

            <KOTOrderDetailsModal
                isOpen={showKOTDetailsModal}
                onClose={() => setShowKOTDetailsModal(false)}
                onConfirm={handleCreateOrderAndKOTAndPrint}
                orderItems={orderItems}
                paymentMethod={paymentMethod}
                isPaid={isPaid}
                discount={discount}
            />
        </Card>
    )
}

export default PaymentSection