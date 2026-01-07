"use client"
import { useState } from 'react'
import { useSelector } from 'react-redux'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { IndianRupeeIcon, ClockIcon } from 'lucide-react'
import { selectItemVariationsByMainShortCode } from '@/lib/store/slices/menuSlice'

export default function VariationModal({
    isOpen,
    onClose,
    mainShortCode,
    onSelectVariation
}) {
    const [selectedVariation, setSelectedVariation] = useState(null)
    const variations = useSelector(selectItemVariationsByMainShortCode(mainShortCode))

    const handleSelectVariation = (variation) => {
        setSelectedVariation(variation)
    }

    const handleAddToOrder = () => {
        if (selectedVariation) {
            onSelectVariation(selectedVariation)
            setSelectedVariation(null)
            onClose()
        }
    }

    const handleClose = () => {
        setSelectedVariation(null)
        onClose()
    }

    if (!variations.length) return null

    const parentItem = variations[0]?.parentItem

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        {parentItem?.name}
                        <Badge variant="outline">{mainShortCode}</Badge>
                    </DialogTitle>
                    <DialogDescription>
                        {parentItem?.description}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    <h4 className="font-medium">Select Variation:</h4>

                    <div className="grid grid-cols-1 gap-3">
                        {variations.map((variation) => (
                            <Card
                                key={variation.id}
                                className={`cursor-pointer transition-all ${selectedVariation?.id === variation.id
                                        ? 'ring-2 ring-primary border-primary'
                                        : 'hover:shadow-md'
                                    }`}
                                onClick={() => handleSelectVariation(variation)}
                            >
                                <CardContent className="p-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h5 className="font-medium">{variation.variationName}</h5>
                                                <Badge variant="secondary" className="text-xs">
                                                    {variation.shortCode}
                                                </Badge>
                                                {variation.isDefault && (
                                                    <Badge variant="default" className="text-xs">
                                                        Default
                                                    </Badge>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                                <div className="flex items-center gap-1">
                                                    <IndianRupeeIcon className="h-3 w-3" />
                                                    <span className="line-through text-muted-foreground">
                                                        ₹{variation.price}
                                                    </span>
                                                    <span className="font-medium text-green-600">
                                                        ₹{variation.discountedPrice}
                                                    </span>
                                                </div>

                                                <div className="flex items-center gap-1">
                                                    <ClockIcon className="h-3 w-3" />
                                                    <span>{parentItem?.preparationTime || 0} min</span>
                                                </div>

                                                <Badge variant="outline" className="text-xs">
                                                    {variation.type}
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    <div className="flex justify-end gap-2 pt-4">
                        <Button variant="outline" onClick={handleClose}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleAddToOrder}
                            disabled={!selectedVariation}
                        >
                            Add to Order
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
