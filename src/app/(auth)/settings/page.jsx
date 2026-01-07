"use client"
import OtpVerificationModal from '@/components/settings/OtpVerificationModal'
import ProtectedFieldsCard from '@/components/settings/ProtectedFieldsCard'
import PageSkeleton from '@/components/skeleton-loaders/common/PageSkeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useQz } from '@/hooks/qz-hooks'
import { useLoading } from '@/lib/hooks/useLoading'
import { useGetCafeDetailsQuery } from '@/lib/store/api/settingsApi'
import { resetSettingsState } from '@/lib/store/slices/settingsSlice'
import { Shield } from 'lucide-react'
import { Suspense, useEffect } from 'react'
import { useDispatch } from 'react-redux'

function SettingsPageContent() {
  const dispatch = useDispatch()
  const { isLoading, setLoading } = useLoading('settings')

  const {
    data: cafeDetails,
    isLoading: cafeLoading,
    error: cafeError,
    refetch
  } = useGetCafeDetailsQuery() 

  const { printers, selectedPrinter, setDefaultPrinter } = useQz()

  useEffect(() => {
    setLoading(true)

    const loadSettingsData = async () => {
      try {
        await refetch()
      } catch (error) {
        console.error('Failed to load settings data:', error)
      } finally {
        setLoading(false)
      }
    }

    loadSettingsData()
  }, [setLoading, refetch])

  useEffect(() => {
    return () => {
      dispatch(resetSettingsState())
    }
  }, [dispatch])

  if (isLoading || cafeLoading) {
    return <PageSkeleton />
  }

  if (cafeError) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <Shield className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-semibold">Failed to load settings</h3>
          <p className="mt-2 text-muted-foreground">
            {cafeError?.data?.message || cafeError?.message || 'Something went wrong'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-4 container mx-auto">

      <ProtectedFieldsCard />

      {/* Print Settings - Unprotected */}
      <div className="rounded-lg border bg-card p-4 flex flex-col gap-2 w-full">
        <span className="text-lg font-semibold mb-1">Printer Settings</span>
        <div className="flex flex-row w-full justify-between gap-2">
          <label className="text-sm font-medium mb-1" htmlFor="printer-select">
            Set Default Printer
          </label>
          <div>
            {printers.length > 0 ? (
              <Select
                onValueChange={value => setDefaultPrinter(value)}
                value={selectedPrinter}
              >
                <SelectTrigger id="printer-select" className="w-64">
                  <SelectValue placeholder="Select printer" />
                </SelectTrigger>
                <SelectContent>
                  {printers.map(printer => (
                    <SelectItem key={printer} value={printer}>
                      {printer}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <span className="text-muted-foreground text-sm">No printers found</span>
            )}
          </div>
        </div>
      </div>
     

      {/* OTP Verification Modal */}
      <OtpVerificationModal />
    </div>
  )
}

const page = () => {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SettingsPageContent />
    </Suspense>
  )
}

export default page
