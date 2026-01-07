"use client"
import React, { useState, useEffect, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useGetCampaignsQuery } from '@/lib/store/api/campaignApi'
import { setFilters, clearFilters, setSorting } from '@/lib/store/slices/campaignSlice'
import { selectFilters, selectSorting, selectPagination, selectIsLoadingCampaigns } from '@/lib/store/slices/campaignSlice'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Search, Plus } from 'lucide-react'
import CampaignTable from '@/components/campaigns/CampaignTable'
import PageSkeleton from '@/components/skeleton-loaders/common/PageSkeleton'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

const CampaignsPage = () => {
  const dispatch = useDispatch()
  const router = useRouter()
  const filters = useSelector(selectFilters)
  const sorting = useSelector(selectSorting)
  const pagination = useSelector(selectPagination)
  const isLoading = useSelector(selectIsLoadingCampaigns)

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

  const { data, error, refetch } = useGetCampaignsQuery({
    page: currentPage,
    limit: 10,
    search: debouncedSearchTerm || undefined,
    status: filters.status !== 'all' ? filters.status : undefined,
    foodPreference: filters.foodPreference !== 'all' ? filters.foodPreference : undefined,
    localPreference: filters.localPreference !== 'all' ? filters.localPreference : undefined,
    startDate: filters.startDate || undefined,
    endDate: filters.endDate || undefined,
    sortBy: sorting.sortBy,
    sortOrder: sorting.sortOrder,
  })

  useEffect(() => {
    if (error) {
      toast.error('Failed to load campaigns')
    }
  }, [error])

  const handleStatusFilter = (status) => {
    dispatch(setFilters({ status: status === 'all' ? 'all' : status }))
    setCurrentPage(1)
  }

  const handleFoodPreferenceFilter = (foodPreference) => {
    dispatch(setFilters({ foodPreference: foodPreference === 'all' ? 'all' : foodPreference }))
    setCurrentPage(1)
  }

  const handleLocalPreferenceFilter = (localPreference) => {
    dispatch(setFilters({ localPreference: localPreference === 'all' ? 'all' : localPreference }))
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
    toast.success('Campaigns refreshed')
  }

  const handleCreateCampaign = () => {
    router.push('/campaign/new-campaign')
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

  const campaigns = data?.campaigns || []
  const paginationData = data?.pagination || pagination

  return (
    <div className="p-4 space-y-4">
      {/* Compact Filters */}
      <Card className="border-0 p-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            {/* Status Filter */}
            <Select value={filters.status || 'all'} onValueChange={handleStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
              </SelectContent>
            </Select>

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

            {/* Local Preference Filter */}
            <Select value={filters.localPreference || 'all'} onValueChange={handleLocalPreferenceFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="All Local" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Local</SelectItem>
                <SelectItem value="true">Local</SelectItem>
                <SelectItem value="false">Non-Local</SelectItem>
              </SelectContent>
            </Select>

            {/* Search */}
            <form onSubmit={handleSearch} className="flex gap-2">
              <div className="relative">
                <Input
                  placeholder="Search campaigns..."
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
              <Button type="submit" variant="outline">
                <Search className="w-4 h-4" />
              </Button>
            </form>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 ml-auto">
              <Button variant="outline" onClick={handleClearFilters}>
                Clear
              </Button>
              <Button onClick={handleCreateCampaign} className="bg-primary hover:bg-primary/90">
                <Plus className="w-4 h-4 mr-2" />
                Create Campaign
              </Button>
            </div>
          </div>

          {/* Active Filters */}
          {(filters.status !== 'all' || filters.foodPreference !== 'all' || filters.localPreference !== 'all' || searchTerm) && (
            <div className="flex items-center gap-2 mt-3 pt-3 border-t">
              <span className="text-xs text-muted-foreground">Active:</span>
              {filters.status !== 'all' && (
                <Badge variant="secondary" className="text-xs">
                  Status: {filters.status.charAt(0).toUpperCase() + filters.status.slice(1)}
                </Badge>
              )}
              {filters.foodPreference !== 'all' && (
                <Badge variant="secondary" className="text-xs">
                  {filters.foodPreference === 'veg' ? 'Vegetarian' :
                    filters.foodPreference === 'non-veg' ? 'Non-Vegetarian' :
                      filters.foodPreference.charAt(0).toUpperCase() + filters.foodPreference.slice(1)}
                </Badge>
              )}
              {filters.localPreference !== 'all' && (
                <Badge variant="secondary" className="text-xs">
                  {filters.localPreference === 'true' ? 'Local' : 'Non-Local'}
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

      {/* Campaigns Table */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      ) : campaigns.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="text-muted-foreground text-center">
              <h3 className="text-lg font-semibold mb-2">No Campaigns Found</h3>
              <p className="text-sm">Try adjusting your filters or search terms.</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">
                Campaign List
                {paginationData.totalCount > 0 && (
                  <span className="text-sm font-normal text-muted-foreground ml-2">
                    ({paginationData.totalCount} campaigns)
                  </span>
                )}
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onClick={() => handleSortChange('date')}
                  className={sorting.sortBy === 'date' ? 'bg-muted' : ''}
                >
                  Sort by Date
                  {sorting.sortBy === 'date' && (
                    <span className="ml-1">
                      {sorting.sortOrder === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleSortChange('offer')}
                  className={sorting.sortBy === 'offer' ? 'bg-muted' : ''}
                >
                  Sort by Offer
                  {sorting.sortBy === 'offer' && (
                    <span className="ml-1">
                      {sorting.sortOrder === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <CampaignTable campaigns={campaigns} isLoading={isLoading} />
          </CardContent>
        </Card>
      )}

      {/* Pagination */}
      {paginationData.totalPages > 1 && (
        <Card className="border-0 shadow-sm">
          <CardContent className="flex items-center justify-between py-3">
            <div className="text-sm text-muted-foreground font-medium">
              Showing {campaigns.length} of {paginationData.totalCount} Campaigns
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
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

export default CampaignsPage
