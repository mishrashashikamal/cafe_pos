"use client"
import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useGetMeQuery } from '@/lib/store/api/authApi'
import { useRouter } from 'next/navigation'
import { useLoading } from '@/lib/hooks/useLoading'
import AppLoadingSkeleton from '@/components/skeleton-loaders/common/AppLoadingSkeleton'

export default function AuthGuard({ children }) {
  const router = useRouter()
  const { isAuthenticated } = useSelector((state) => state.auth)
  const { isLoading: appLoading } = useLoading('app')
  const { isLoading: queryLoading, error } = useGetMeQuery(undefined, {
    skip: false,
  })

  const isLoading = appLoading || queryLoading

  useEffect(() => {
    if (!isLoading && !isAuthenticated && error) {
      router.push('/login')
    }
  }, [isLoading, isAuthenticated, error, router])

  if (isLoading) {
    return <AppLoadingSkeleton />
  }

  if (!isAuthenticated) {
    return null
  }

  return children
}
