"use client"
import React, { useState, useEffect, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useGetCustomersQuery } from '@/lib/store/api/customerApi'
import { setFilters, clearFilters, setSorting } from '@/lib/store/slices/customerSlice'
import { selectFilters, selectSorting, selectPagination, selectIsLoadingCustomers } from '@/lib/store/slices/customerSlice'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { RefreshCw, Search } from 'lucide-react'
import CustomerTable from '@/components/customers/CustomerTable'
import PageSkeleton from '@/components/skeleton-loaders/common/PageSkeleton'
import { toast } from 'sonner'

const CustomersPage = () => {
    const dispatch = useDispatch()
    const filters = useSelector(selectFilters)
    const sorting = useSelector(selectSorting)
    const pagination = useSelector(selectPagination)
    const isLoading = useSelector(selectIsLoadingCustomers)

    const [currentPage, setCurrentPage] = useState(1)
    const [searchTerm, setSearchTerm] = useState('')
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('')
    const [isSearching, setIsSearching] = useState(false)

    // Debounce search term
    useEffect(() => {
        if (searchTerm !== debouncedSearchTerm) {
            setIsSearching(true)
        }

        const timer = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm)
            setIsSearching(false)
        }, 500) // 500ms delay

        return () => {
            clearTimeout(timer)
            setIsSearching(false)
        }
    }, [searchTerm, debouncedSearchTerm])

    const { data, error, refetch } = useGetCustomersQuery({
        page: currentPage,
        limit: 10,
        search: debouncedSearchTerm || undefined,
        foodPreference: filters.foodPreference !== 'all' ? filters.foodPreference : undefined,
        local: filters.local !== 'all' ? filters.local === 'true' : undefined,
        sortBy: sorting.sortBy,
        sortOrder: sorting.sortOrder,
    })

    useEffect(() => {
        if (error) {
            toast.error('Failed to load customers')
        }
    }, [error])

    const handleFoodPreferenceFilter = (foodPreference) => {
        dispatch(setFilters({ foodPreference: foodPreference === 'all' ? 'all' : foodPreference }))
        setCurrentPage(1)
    }

    const handleLocalFilter = (local) => {
        dispatch(setFilters({ local: local === 'all' ? 'all' : local }))
        setCurrentPage(1)
    }

    const handleSearch = (e) => {
        e.preventDefault()
        setCurrentPage(1)
        // Trigger immediate search on form submit
        setDebouncedSearchTerm(searchTerm)
        setIsSearching(false)
    }

    const handleClearFilters = () => {
        dispatch(clearFilters())
        setSearchTerm('')
        setDebouncedSearchTerm('')
        setIsSearching(false)
        setCurrentPage(1)
    }

    const handleRefresh = () => {
        refetch()
        toast.success('Customers refreshed')
    }

    const handlePageChange = (page) => {
        setCurrentPage(page)
    }

    const handleSortChange = (sortBy) => {
        const newSortOrder = sorting.sortBy === sortBy && sorting.sortOrder === 'asc' ? 'desc' : 'asc'
        dispatch(setSorting({ sortBy, sortOrder: newSortOrder }))
    }

    if (isLoading && !data) {
        return <PageSkeleton />
    }

    const customers = data?.users || []
    const paginationData = data?.pagination || pagination

    return (
        <div className="p-4 space-y-4">
            {/* Compact Filters */}
            <Card className="border-0 p-0 shadow-sm">
                <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                        {/* Food Preference Filter */}
                        <Select value={filters.foodPreference || 'all'} onValueChange={handleFoodPreferenceFilter}>
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="All Preferences" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Preferences</SelectItem>
                                <SelectItem value="veg">Vegetarian</SelectItem>
                                <SelectItem value="non-veg">Non-Vegetarian</SelectItem>
                                <SelectItem value="both">Both</SelectItem>
                            </SelectContent>
                        </Select>

                        {/* Local Status Filter */}
                        <Select value={filters.local || 'all'} onValueChange={handleLocalFilter}>
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="All Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="true">Local</SelectItem>
                                <SelectItem value="false">Non-Local</SelectItem>
                            </SelectContent>
                        </Select>

                        {/* Search */}
                        <form onSubmit={handleSearch} className="flex gap-2">
                            <div className="relative">
                                <Input
                                    placeholder="Search customers..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-48 pr-8"
                                />
                                {isSearching && (
                                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                                        <div className="w-4 h-4 border-2 border-muted-foreground border-t-transparent rounded-full animate-spin" />
                                    </div>
                                )}
                            </div>
                            <Button type="submit"  variant="outline">
                                <Search className="w-4 h-4" />
                            </Button>
                        </form>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-2 ml-auto">
                            <Button variant="outline" onClick={handleClearFilters} >
                                Clear
                            </Button>
                            <Button onClick={handleRefresh} variant="destructive" >
                                <RefreshCw className="w-4 h-4 mr-2" />
                                Refresh
                            </Button>
                        </div>
                    </div>

                    {/* Active Filters */}
                    {(filters.foodPreference !== 'all' || filters.local !== 'all' || searchTerm) && (
                        <div className="flex items-center gap-2 mt-3 pt-3 border-t">
                            <span className="text-xs text-muted-foreground">Active:</span>
                            {filters.foodPreference !== 'all' && (
                                <Badge variant="secondary" className="text-xs">
                                    {filters.foodPreference === 'veg' ? 'Vegetarian' :
                                        filters.foodPreference === 'non-veg' ? 'Non-Vegetarian' :
                                            filters.foodPreference.charAt(0).toUpperCase() + filters.foodPreference.slice(1)}
                                </Badge>
                            )}
                            {filters.local !== 'all' && (
                                <Badge variant="secondary" className="text-xs">
                                    {filters.local === 'true' ? 'Local' : 'Non-Local'}
                                </Badge>
                            )}
                            {searchTerm && (
                                <Badge variant="secondary" className="text-xs">
                                    Search: {searchTerm}
                                </Badge>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Customers Table */}
            {isLoading ? (
                <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
                    ))}
                </div>
            ) : customers.length === 0 ? (
                <Card className="border-0 shadow-sm">
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <div className="text-muted-foreground text-center">
                            <h3 className="text-lg font-semibold mb-2">No Customers Found</h3>
                            <p className="text-sm">Try adjusting your filters or search terms.</p>
                        </div>
                    </CardContent>
                </Card>
            ) : (
                <Card className="border-0 shadow-sm">
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-lg">
                                Customer List
                                {paginationData.totalCount > 0 && (
                                    <span className="text-sm font-normal text-muted-foreground ml-2">
                                        ({paginationData.totalCount} customers)
                                    </span>
                                )}
                            </CardTitle>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleSortChange('createdAt')}
                                    className={sorting.sortBy === 'createdAt' ? 'bg-muted' : ''}
                                >
                                    Sort by Date
                                    {sorting.sortBy === 'createdAt' && (
                                        <span className="ml-1">
                                            {sorting.sortOrder === 'asc' ? '↑' : '↓'}
                                        </span>
                                    )}
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleSortChange('name')}
                                    className={sorting.sortBy === 'name' ? 'bg-muted' : ''}
                                >
                                    Sort by Name
                                    {sorting.sortBy === 'name' && (
                                        <span className="ml-1">
                                            {sorting.sortOrder === 'asc' ? '↑' : '↓'}
                                        </span>
                                    )}
                                </Button>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <CustomerTable customers={customers} isLoading={isLoading} />
                    </CardContent>
                </Card>
            )}

            {/* Pagination */}
            {paginationData.totalPages > 1 && (
                <Card className="border-0 shadow-sm">
                    <CardContent className="flex items-center justify-between py-3">
                        <div className="text-sm text-muted-foreground font-medium">
                            Showing {customers.length} of {paginationData.totalCount} Customers
                        </div>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={!paginationData.hasPrevPage}
                                onClick={() => handlePageChange(currentPage - 1)}
                                className="font-medium"
                            >
                                Previous
                            </Button>
                            <div className="flex items-center gap-1">
                                {[...Array(paginationData.totalPages)].map((_, i) => {
                                    const page = i + 1
                                    return (
                                        <Button
                                            key={page}
                                            variant={currentPage === page ? "default" : "outline"}
                                            size="sm"
                                            onClick={() => handlePageChange(page)}
                                            className="font-medium"
                                        >
                                            {page}
                                        </Button>
                                    )
                                })}
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={!paginationData.hasNextPage}
                                onClick={() => handlePageChange(currentPage + 1)}
                                className="font-medium"
                            >
                                Next
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}

export default CustomersPage
