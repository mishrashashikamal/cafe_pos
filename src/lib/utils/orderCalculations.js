export const calculateOrderBreakdown = (orderItems, taxRate = 0, serviceChargeRate = 0, discount = 0) => {
    // Calculate subtotal from order items
    const subtotal = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)

    // Calculate discount amount (discount is in percentage)
    const discountAmount = parseFloat((subtotal * (discount || 0) / 100).toFixed(2))

    // Calculate discounted subtotal
    const discountedSubtotal = parseFloat((subtotal - discountAmount).toFixed(2))

    // Calculate service charge (applied to discounted subtotal)
    const serviceCharge = parseFloat((discountedSubtotal * serviceChargeRate / 100).toFixed(2))

    // Calculate tax (applied to discounted subtotal + service charge)
    const tax = parseFloat(((discountedSubtotal + serviceCharge) * taxRate / 100).toFixed(2))

    // Calculate total: discountedSubtotal + serviceCharge + tax
    const total = parseFloat((discountedSubtotal + serviceCharge + tax).toFixed(2))

    return {
        subtotal,
        discountAmount,
        discountedSubtotal,
        serviceCharge,
        tax,
        total,
        hasDiscount: discountAmount > 0,
        hasServiceCharge: serviceCharge > 0,
        hasTax: tax > 0
    }
}

export const formatCurrency = (amount) => {
    return `₹${amount.toFixed(2)}`
}
