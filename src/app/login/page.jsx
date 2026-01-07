"use client"
import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useRouter } from 'next/navigation'
import { useGetMeQuery } from '@/lib/store/api/authApi'
import PhoneInput from '@/components/auth/PhoneInput'
import OtpVerification from '@/components/auth/OtpVerification'
import LoginSkeleton from '@/components/skeleton-loaders/auth/LoginSkeleton'
import OtpSkeleton from '@/components/skeleton-loaders/auth/OtpSkeleton'

export default function LoginPage() {
  const [step, setStep] = useState('phone')
  const router = useRouter()
  const { isAuthenticated, isLoading } = useSelector((state) => state.auth)

  const { refetch } = useGetMeQuery(undefined, {
    skip: true,
  })

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard')
    }
  }, [isAuthenticated, router])

  const handleOtpSent = () => {
    setStep('otp')
  }

  const handleBack = () => {
    setStep('phone')
  }

  const handleVerified = async () => {
    await refetch()
    router.push('/dashboard')
  }

  if (isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        {step === 'phone' ? (
          <PhoneInput onOtpSent={handleOtpSent} />
        ) : (
          <OtpVerification onBack={handleBack} onVerified={handleVerified} />
        )}
      </div>
    </div>
  )
}
