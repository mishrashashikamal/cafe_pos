"use client"
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSelector } from 'react-redux'
import { useGetMeQuery } from '@/lib/store/api/authApi'
import { useLoading } from '@/lib/hooks/useLoading'
import AppLoadingSkeleton from '@/components/skeleton-loaders/common/AppLoadingSkeleton'

export default function Home() {
  const router = useRouter()
  const { isAuthenticated } = useSelector((state) => state.auth)
  const { isLoading: appLoading } = useLoading('app')
  const { isLoading: queryLoading } = useGetMeQuery()

  const isLoading = appLoading || queryLoading

  useEffect(() => {
    if (!isLoading) {
      if (isAuthenticated) {
        router.push('/dashboard')
      } else {
        router.push('/login')
      }
    }
  }, [isLoading, isAuthenticated, router])

  if (isLoading) {
    return <AppLoadingSkeleton />
  }

  return null
}
