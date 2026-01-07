"use client"
import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { MessageCircle } from 'lucide-react'

const WhatsAppPreview = ({ offer, date, timeSlot, foodPreference, localPreference }) => {
    const formatDate = (dateString) => {
        if (!dateString) return '{{date}}'
        const date = new Date(dateString)
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        })
    }

    const getPreferenceText = (preference) => {
        switch (preference) {
            case 'veg': return 'Vegetarian'
            case 'non-veg': return 'Non-Vegetarian'
            case 'both': return 'Vegetarian & Non-Vegetarian'
            default: return 'All'
        }
    }

    const getLocalText = (local) => {
        switch (local) {
            case 'true': return 'Local customers only'
            case 'false': return 'Non-local customers only'
            default: return 'All customers'
        }
    }

    return (
        <Card className="border-0 p-0 shadow-sm">
            <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                    <MessageCircle className="w-5 h-5 text-green-600" />
                    WhatsApp Preview
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* WhatsApp Message Preview */}
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 font-mono text-sm">
                    <div className="text-green-800">
                        Hey 👋, <span className="font-semibold">Cafe 21</span> has something special for you! 🍴✨
                    </div>
                    <div className="mt-2 text-green-800">
                        👉 Enjoy <span className="font-semibold">{offer || '{{offer}}'}</span>
                    </div>
                    <div className="mt-1 text-green-800">
                        📅 Valid on: <span className="font-semibold">{formatDate(date)}</span>
                    </div>
                    <div className="mt-1 text-green-800">
                        🕔 Timing: <span className="font-semibold">{timeSlot || '{{timeslot}}'}</span>
                    </div>
                    <div className="mt-3 text-green-800">
                        Don't miss out — show this message at the counter to claim it
                    </div>
                </div>

                {/* Campaign Details */}
                <div className="space-y-2">
                    <div className="text-sm font-medium text-muted-foreground">Campaign Details:</div>
                    <div className="flex flex-wrap gap-2">
                        <Badge variant="outline" className="text-xs">
                            {getPreferenceText(foodPreference)}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                            {getLocalText(localPreference)}
                        </Badge>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

export default WhatsAppPreview
