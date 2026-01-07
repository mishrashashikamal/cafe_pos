"use client"
import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCreateCampaignMutation } from '@/lib/store/api/campaignApi'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ArrowLeft, Send, CalendarIcon, MessageCircle } from 'lucide-react'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'

const NewCampaignPage = () => {
    const router = useRouter()
    const [createCampaign, { isLoading }] = useCreateCampaignMutation()

    const [formData, setFormData] = useState({
        offer: '',
        date: undefined,
        timeSlot: '',
        tiggerFoodPreference: 'all',
        tiggerLocal: 'all'
    })
    const [isCalendarOpen, setIsCalendarOpen] = useState(false)

    const handleInputChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        // Validation
        if (!formData.offer.trim()) {
            toast.error('Please enter an offer')
            return
        }
        if (!formData.date) {
            toast.error('Please select a date')
            return
        }
        if (!formData.timeSlot.trim()) {
            toast.error('Please enter a time slot')
            return
        }

        try {
            const campaignData = {
                ...formData,
                date: formData.date ? format(formData.date, 'yyyy-MM-dd') : ''
            }
            const result = await createCampaign(campaignData).unwrap()
            if (result.success) {
                toast.success('Campaign created successfully!')
                router.push('/campaign')
            }
        } catch (error) {
            toast.error(error.data?.message || 'Failed to create campaign')
        }
    }

    const timeSlotOptions = [
        '12:00 PM - 3:00 PM',
        '3:00 PM - 6:00 PM',
        '6:00 PM - 9:00 PM',
        '9:00 PM - 12:00 AM',
        '12:00 AM - 3:00 AM',
        '3:00 AM - 6:00 AM',
        '6:00 AM - 9:00 AM',
        '9:00 AM - 12:00 PM',
        'All Day'
    ]

    return (
        <div className="p-4 max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => router.back()}
                    className="p-2"
                >
                    <ArrowLeft className="w-4 h-4" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold">Create New Campaign</h1>
                    <p className="text-muted-foreground text-sm">Create a WhatsApp campaign for your customers</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 max-w-4xl mx-auto gap-6">
                {/* Form */}
                <Card className="border-0 px-0  shadow-sm">
                    <CardHeader >
                        <CardTitle className="text-lg">Campaign Details</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Offer */}
                            <div className="space-y-2">
                                <Label htmlFor="offer">Offer *</Label>
                                <Input
                                    id="offer"
                                    placeholder="e.g., 20% off on all items"
                                    value={formData.offer}
                                    onChange={(e) => handleInputChange('offer', e.target.value)}
                                    className="h-9"
                                />
                            </div>

                            <div className="space-y-2 flex flex-row gap-x-6 w-full ">
                                {/* Date */}
                                <div className="space-y-2 w-full">
                                    <Label>Date *</Label>
                                    <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="outline"
                                                className={cn(
                                                    "h-9 w-full justify-start text-left font-normal",
                                                    !formData.date && "text-muted-foreground"
                                                )}
                                            >
                                                <CalendarIcon className="h-4 w-4" />
                                                {formData.date ? format(formData.date, "MMM dd, yyyy") : "Pick a date"}
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                            <Calendar
                                                mode="single"
                                                selected={formData.date}
                                                onSelect={(date) => {
                                                    handleInputChange('date', date)
                                                    setIsCalendarOpen(false)
                                                }}
                                                disabled={(date) => date < new Date()}
                                                initialFocus
                                            />
                                        </PopoverContent>
                                    </Popover>
                                </div>
                                <div className="space-y-2 w-full">
                                    <Label htmlFor="timeSlot">Time Slot *</Label>
                                    <Select
                                        value={formData.timeSlot}
                                        onValueChange={(value) => handleInputChange('timeSlot', value)}
                                    >
                                        <SelectTrigger className="h-9 w-full">
                                            <SelectValue placeholder="Select time slot" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {timeSlotOptions.map((slot) => (
                                                <SelectItem key={slot} value={slot}>
                                                    {slot}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-2 flex flex-row gap-x-4 w-full ">
                                {/* Time Slot */}

                                {/* Food Preference */}
                                <div className="space-y-2 w-full">
                                    <Label htmlFor="foodPreference">Food Preference</Label>
                                    <Select
                                        className="w-full"
                                        value={formData.tiggerFoodPreference}
                                        onValueChange={(value) => handleInputChange('tiggerFoodPreference', value)}
                                    >
                                        <SelectTrigger className="h-9 w-full">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All</SelectItem>
                                            <SelectItem value="veg">Vegetarian</SelectItem>
                                            <SelectItem value="non-veg">Non-Vegetarian</SelectItem>
                                            <SelectItem value="both">Both</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Local Preference */}
                                <div className="space-y-2 w-full">
                                    <Label htmlFor="localPreference">Local Preference</Label>
                                    <Select
                                        value={formData.tiggerLocal}
                                        onValueChange={(value) => handleInputChange('tiggerLocal', value)}
                                    >
                                        <SelectTrigger className="h-9 w-full">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All</SelectItem>
                                            <SelectItem value="true">Local Only</SelectItem>
                                            <SelectItem value="false">Non-Local Only</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            {/* Submit Button */}
                            <Button
                                type="submit"
                                className="w-full h-9"
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                                ) : (
                                    <Send className="w-4 h-4 mr-2" />
                                )}
                                Create Campaign
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Message Preview */}
                <Card className="border-0  shadow-sm">
                    <CardHeader className="">
                        <CardTitle className="text-lg flex items-center gap-2">
                            <div className="flex items-center gap-3  bg-muted/50 rounded-lg self-start">
                                <Avatar className="h-8 w-8">
                                    <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                                        C
                                    </AvatarFallback>
                                </Avatar>
                                <div>
                                    <div className="font-medium self-start text-sm">Cissaro</div>
                                </div>
                            </div>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4 ">

                            {/* Chat Header */}


                            {/* Chat Messages */}
                            <div className="space-y-3 max-h-[500px] overflow-y-auto">
                                {/* Customer Message */}
                                <div className="flex justify-end">
                                    <div className="max-w-[80%] bg-primary text-primary-foreground rounded-lg px-3 py-2 text-sm">
                                        Hey, my account's acting up today.                                      </div>
                                </div>

                                {/* Cafe Message */}
                                <div className="flex justify-start">
                                    <div className="max-w-[80%] bg-accent rounded-lg px-3 py-2 text-sm">
                                        Oh no! Let’s cheer you up 😍 Here’s a treat for you 🍴✨
                                    </div>
                                </div>

                                {/* Campaign Message */}
                                <div className="flex justify-start">
                                    <div className="max-w-[80%] bg-accent rounded-lg px-3 py-2 text-sm">
                                        <div className="space-y-1">
                                            <div>Hey 👋, <strong>Cafe 21</strong> has something special for you! ✨</div>
                                            <div>👉 Enjoy <strong>{formData.offer || '{{offer}}'}</strong></div>
                                            <div>📅 Valid on: <strong>{formData.date ? format(formData.date, 'MMM dd, yyyy') : '{{date}}'}</strong></div>
                                            <div>🕔 Timing: <strong>{formData.timeSlot || '{{timeslot}}'}</strong></div>
                                            <div className="pt-1  opacity-80">
                                                Don't miss out — show this message at the counter to claim it
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>



                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

export default NewCampaignPage
