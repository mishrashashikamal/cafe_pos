"use client"
import React from 'react'
import { format } from 'date-fns'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'

const CustomerTable = ({ customers, isLoading }) => {
    const formatDate = (dateString) => {
        try {
            return format(new Date(dateString), 'MMM dd, yyyy')
        } catch (error) {
            return 'Invalid Date'
        }
    }

    const getFoodPreferenceColor = (preference) => {
        switch (preference) {
            case 'veg':
                return 'bg-green-100 text-green-800'
            case 'non-veg':
                return 'bg-red-100 text-red-800'
            case 'both':
                return 'bg-blue-100 text-blue-800'
            default:
                return 'bg-gray-100 text-gray-800'
        }
    }

    const getLocalStatusColor = (isLocal) => {
        return isLocal
            ? 'bg-green-100 text-green-800'
            : 'bg-orange-100 text-orange-800'
    }

    if (isLoading) {
        return (
            <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex space-x-4">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-4 w-16" />
                        <Skeleton className="h-4 w-24" />
                    </div>
                ))}
            </div>
        )
    }

    if (!customers || customers.length === 0) {
        return (
            <div className="text-center py-8">
                <p className="text-muted-foreground">No customers found</p>
            </div>
        )
    }

    return (
        <div className="border rounded-lg">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="font-semibold">Name</TableHead>
                        <TableHead className="font-semibold">Phone Number</TableHead>
                        <TableHead className="font-semibold">Food Preference</TableHead>
                        <TableHead className="font-semibold">Local</TableHead>
                        <TableHead className="font-semibold">Created At</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {customers.map((customer) => (
                        <TableRow key={customer._id} className="hover:bg-muted/50">
                            <TableCell className="font-medium">
                                {customer.name}
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                                {customer.number}
                            </TableCell>
                            <TableCell>
                                <Badge
                                    variant="secondary"
                                    className={getFoodPreferenceColor(customer.foodPreference)}
                                >
                                    {customer.foodPreference}
                                </Badge>
                            </TableCell>
                            <TableCell>
                                <Badge
                                    variant="secondary"
                                    className={getLocalStatusColor(customer.local)}
                                >
                                    {customer.local ? 'Local' : 'Non-Local'}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                                {formatDate(customer.createdAt)}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}

export default CustomerTable
