"use client"
import React, { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Search, Filter, RefreshCw, Clock, AlertCircle } from 'lucide-react'
import { useGetOrdersQuery, useGetPendingOrdersQuery } from '@/lib/store/api/orderApi'
import { selectFilters, selectPagination, setFilters, clearFilters } from '@/lib/store/slices/orderSlice'
import OrderCard from '@/components/orders/OrderCard'
import PendingOrderCard from '@/components/orders/PendingOrderCard'
import PageSkeleton from '@/components/skeleton-loaders/common/PageSkeleton'
import { toast } from 'sonner'

const OrdersPage = () => {
  const dispatch = useDispatch()
  const filters = useSelector(selectFilters)
  const pagination = useSelector(selectPagination)

  const [currentPage, setCurrentPage] = useState(1)
  const [searchTable, setSearchTable] = useState('')

  const { data, isLoading, error, refetch } = useGetOrdersQuery({
    page: currentPage,
    limit: 12,
    status: filters.status === 'all' ? undefined : filters.status,
    orderType: filters.orderType === 'all' ? undefined : filters.orderType,
    tableNumber: searchTable || undefined,
  })

  const { data: pendingOrdersData, isLoading: isPendingLoading, refetch: refetchPending } = useGetPendingOrdersQuery()

  useEffect(() => {
    if (error) {
      toast.error('Failed to load orders')
    }
  }, [error])

  const handleStatusFilter = (status) => {
    dispatch(setFilters({ status: status === 'all' ? '' : status }))
    setCurrentPage(1)
  }

  const handleOrderTypeFilter = (orderType) => {
    dispatch(setFilters({ orderType: orderType === 'all' ? '' : orderType }))
    setCurrentPage(1)
  }

  const handleTableSearch = (e) => {
    e.preventDefault()
    setCurrentPage(1)
  }

  const handleClearFilters = () => {
    dispatch(clearFilters())
    setSearchTable('')
    setCurrentPage(1)
  }

  const handleRefresh = () => {
    refetch()
    refetchPending()
    toast.success('Orders refreshed')
  }

  const handlePageChange = (page) => {
    setCurrentPage(page)
  }

  if (isLoading && !data) {
    return <PageSkeleton />
  }

  const orders = data?.data?.orders || []
  const paginationData = data?.data?.pagination || pagination
  const pendingOrders = pendingOrdersData?.data?.orders || []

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
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="preparing">Preparing</SelectItem>
                <SelectItem value="ready">Ready</SelectItem>
                <SelectItem value="served">Served</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>

            {/* Order Type Filter */}
            <Select value={filters.orderType || 'all'} onValueChange={handleOrderTypeFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="dine-in">Dine-In</SelectItem>
                <SelectItem value="takeaway">Takeaway</SelectItem>
                <SelectItem value="delivery">Delivery</SelectItem>
              </SelectContent>
            </Select>

            {/* Table Search */}
            <form onSubmit={handleTableSearch} className="flex gap-2">
              <Input
                placeholder="Table Number..."
                value={searchTable}
                onChange={(e) => setSearchTable(e.target.value)}
                className="w-36"
              />
              <Button type="submit" variant="outline">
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
          {(filters.status !== 'all' || filters.orderType !== 'all' || searchTable) && (
            <div className="flex items-center gap-2 mt-3 pt-3 border-t">
              <span className="text-xs text-muted-foreground">Active:</span>
              {filters.status !== 'all' && (
                <Badge variant="secondary" className="text-xs">
                  {filters.status.charAt(0).toUpperCase() + filters.status.slice(1)}
                </Badge>
              )}
              {filters.orderType !== 'all' && (
                <Badge variant="secondary" className="text-xs">
                  {filters.orderType === 'dine-in' ? 'Dine-In' :
                    filters.orderType.charAt(0).toUpperCase() + filters.orderType.slice(1)}
                </Badge>
              )}
              {searchTable && (
                <Badge variant="secondary" className="text-xs">
                  Table: {searchTable}
                </Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pending Orders Section */}
      {pendingOrders.length > 0 && (
        <Card className="border-0 shadow-sm border-l-4 border-l-yellow-500">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <AlertCircle className="w-5 h-5 text-yellow-600" />
              Pending Orders (Last 24 Hours)
              <Badge variant="secondary" className="ml-2 bg-yellow-100 text-yellow-800">
                {pendingOrders.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isPendingLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-56 bg-muted animate-pulse rounded-lg" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {pendingOrders.map((order) => (
                  <PendingOrderCard key={order._id} order={order} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* All Orders Section */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Clock className="w-5 h-5" />
            All Orders
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-56 bg-muted animate-pulse rounded-lg" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <div className="text-muted-foreground text-center">
                  <h3 className="text-lg font-semibold mb-2">No Orders Found</h3>
                  <p className="text-sm">Try adjusting your filters or create a new order.</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {orders.map((order) => (
                <OrderCard key={order._id} order={order} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {paginationData.totalPages > 1 && (
        <Card className="border-0 shadow-sm">
          <CardContent className="flex items-center justify-between py-3">
            <div className="text-sm text-muted-foreground font-medium">
              Showing {orders.length} of {paginationData.totalOrders} Orders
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

export default OrdersPage
