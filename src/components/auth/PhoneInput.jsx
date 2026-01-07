"use client"
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useLoading } from '@/lib/hooks/useLoading'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Phone } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { useSendOtpMutation } from '@/lib/store/api/authApi'
import { setPhoneNumber, clearError } from '@/lib/store/slices/authSlice'

export default function PhoneInput({ onOtpSent }) {
  const [phone, setPhone] = useState('')
  const dispatch = useDispatch()
  const { error } = useSelector((state) => state.auth)
  const { isLoading } = useLoading('auth')
  const [sendOtp] = useSendOtpMutation()

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!phone.trim()) {
      return
    }

    const formattedPhone = phone.startsWith('+') ? phone : `+91${phone}`

    try {
      const result = await sendOtp(formattedPhone).unwrap()

      if (result.success) {
        dispatch(setPhoneNumber(formattedPhone))
        onOtpSent()
      }
    } catch (err) {
      console.error('Send OTP error:', err)
    }
  }

  const handlePhoneChange = (e) => {
    const value = e.target.value.replace(/[^0-9+]/g, '')
    setPhone(value)
    if (error) {
      dispatch(clearError())
    }
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold text-center">Welcome Back</CardTitle>
        <CardDescription className="text-center">
          Enter your phone number to sign in to your account
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                id="phone"
                type="tel"
                placeholder="Enter your phone number"
                value={phone}
                onChange={handlePhoneChange}
                className="pl-10"
                disabled={isLoading}
                required
              />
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
            disabled={isLoading || !phone.trim()}
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-4 rounded-full" />
                Sending OTP...
              </div>
            ) : (
              'Send OTP'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
