"use client"
import React from 'react'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { format } from 'date-fns'
import { Skeleton } from "@/components/ui/skeleton"

const CampaignTable = ({ campaigns, isLoading }) => {
    if (isLoading) {
        return (
            <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                ))}
            </div>
        )
    }

    const getStatusBadge = (status) => {
        const statusConfig = {
            'sent': { variant: 'default', className: 'bg-green-100 text-green-800' },
            'pending': { variant: 'secondary', className: 'bg-yellow-100 text-yellow-800' },
            'failed': { variant: 'destructive', className: 'bg-red-100 text-red-800' },
            'draft': { variant: 'outline', className: 'bg-gray-100 text-gray-800' },
        }

        const config = statusConfig[status] || statusConfig['draft']

        return (
            <Badge variant={config.variant} className={config.className}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </Badge>
        )
    }

    const getFoodPreferenceBadge = (preference) => {
        const preferenceConfig = {
            'all': { className: 'bg-blue-100 text-blue-800' },
            'veg': { className: 'bg-green-100 text-green-800' },
            'non-veg': { className: 'bg-red-100 text-red-800' },
            'both': { className: 'bg-purple-100 text-purple-800' },
        }

        const config = preferenceConfig[preference] || preferenceConfig['all']

        return (
            <Badge variant="outline" className={config.className}>
                {preference === 'all' ? 'All' :
                    preference === 'veg' ? 'Vegetarian' :
                        preference === 'non-veg' ? 'Non-Vegetarian' :
                            preference.charAt(0).toUpperCase() + preference.slice(1)}
            </Badge>
        )
    }

    const getLocalBadge = (local) => {
        return (
            <Badge
                variant="outline"
                className={
                    local === 'all'
                        ? 'bg-blue-100 text-blue-800'
                        : local === 'true'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-orange-100 text-orange-800'
                }
            >
                {local === 'all' ? 'All' : local === 'true' ? 'Local' : 'Non-Local'}
            </Badge>
        )
    }

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Offer</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Time Slot</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Food Preference</TableHead>
                    <TableHead>Local</TableHead>
                    <TableHead>Created At</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {campaigns.map((campaign) => (
                    <TableRow key={campaign._id}>
                        <TableCell className="font-medium max-w-xs">
                            <div className="truncate" title={campaign.offer}>
                                {campaign.offer}
                            </div>
                        </TableCell>
                        <TableCell>
                            {format(new Date(campaign.date), 'MMM dd, yyyy')}
                        </TableCell>
                        <TableCell>{campaign.timeSlot}</TableCell>
                        <TableCell>
                            {getStatusBadge(campaign.status)}
                        </TableCell>
                        <TableCell>
                            {getFoodPreferenceBadge(campaign.tiggerFoodPreference)}
                        </TableCell>
                        <TableCell>
                            {getLocalBadge(campaign.tiggerLocal)}
                        </TableCell>
                        <TableCell>
                            {format(new Date(campaign.createdAt), 'MMM dd, yyyy HH:mm')}
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    )
}

export default CampaignTable
