"use client"
import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useLoading } from '@/lib/hooks/useLoading'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { ArrowLeft } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { useVerifyOtpMutation, useSendOtpMutation } from '@/lib/store/api/authApi'
import { clearError } from '@/lib/store/slices/authSlice'

export default function OtpVerification({ onBack, onVerified }) {
  const [otp, setOtp] = useState('')
  const [resendTimer, setResendTimer] = useState(30)
  const [canResend, setCanResend] = useState(false)

  const dispatch = useDispatch()
  const { phoneNumber, error } = useSelector((state) => state.auth)
  const { isLoading } = useLoading('auth')
  const [verifyOtp] = useVerifyOtpMutation()
  const [sendOtp] = useSendOtpMutation()

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000)
      return () => clearTimeout(timer)
    } else {
      setCanResend(true)
    }
  }, [resendTimer])

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (otp.length !== 4) {
      return
    }

    try {
      const result = await verifyOtp({
        phone: phoneNumber,
        otp
      }).unwrap()

      if (result.success) {
        onVerified()
      }
    } catch (err) {
      console.error('Verify OTP error:', err)
    }
  }

  const handleResend = async () => {
    if (!canResend) return

    try {
      await sendOtp(phoneNumber).unwrap()
      setResendTimer(30)
      setCanResend(false)
      setOtp('')
    } catch (err) {
      console.error('Resend OTP error:', err)
    }
  }

  const handleOtpChange = (value) => {
    setOtp(value)
    if (error) {
      dispatch(clearError())
    }
  }

  const maskedPhone = phoneNumber
    ? phoneNumber.replace(/(\+\d{2})(\d{6})(\d{4})/, '$1******$3')
    : ''

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="space-y-1">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="p-0 h-8 w-8"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <CardTitle className="text-2xl font-bold">Verify OTP</CardTitle>
        </div>
        <CardDescription>
          Enter the 4-digit code sent to {maskedPhone}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="otp">Verification Code</Label>
            <div className="flex justify-center">
              <InputOTP
                maxLength={4}
                value={otp}
                onChange={handleOtpChange}
                disabled={isLoading}
              >
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                </InputOTPGroup>
              </InputOTP>
            </div>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={isLoading || otp.length !== 4}
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-4 rounded-full" />
                Verifying...
              </div>
            ) : (
              'Verify OTP'
            )}
          </Button>

          <div className="text-center">
            <Button
              type="button"
              variant="link"
              onClick={handleResend}
              disabled={!canResend || isLoading}
              className="text-sm"
            >
              {canResend ? 'Resend OTP' : `Resend in ${resendTimer}s`}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
