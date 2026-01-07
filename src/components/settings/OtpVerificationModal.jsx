import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Shield, X } from 'lucide-react'
import {
    setOtpModalOpen,
    setOtpLoading,
    setOtpError,
    clearOtpError,
    setProfileEditMode
} from '@/lib/store/slices/settingsSlice'
import {
    useVerifyProfileUpdateOtpMutation,
    useVerifyPhoneUpdateOtpMutation
} from '@/lib/store/api/settingsApi'

const OtpVerificationModal = () => {
    const dispatch = useDispatch()
    const { otpModalOpen, otpModalType, otpLoading, otpError } = useSelector(
        (state) => state.settings
    )

    const [otp, setOtp] = useState('')
    const [phone, setPhone] = useState('')

    const [verifyProfileOtp] = useVerifyProfileUpdateOtpMutation()
    const [verifyPhoneOtp] = useVerifyPhoneUpdateOtpMutation()

    const handleClose = () => {
        dispatch(setOtpModalOpen({ open: false }))
        setOtp('')
        setPhone('')
        dispatch(clearOtpError())
    }

    const handleVerifyOtp = async (e) => {
        e.preventDefault()

        if (!otp.trim()) {
            dispatch(setOtpError('Please enter OTP'))
            return
        }

        if (otp.length !== 4) {
            dispatch(setOtpError('OTP must be 4 digits'))
            return
        }

        dispatch(setOtpLoading(true))
        dispatch(clearOtpError())

        try {
            if (otpModalType === 'profile') {
                await verifyProfileOtp(otp).unwrap()
                dispatch(setProfileEditMode(true)) // Enable edit mode for profile and payment settings
                dispatch(setOtpModalOpen({ open: false }))
                setOtp('')
                // Profile and payment settings fields will become editable after successful verification
            } else if (otpModalType === 'phone') {
                await verifyPhoneOtp({ phone, otp }).unwrap()
                dispatch(setOtpModalOpen({ open: false }))
                setOtp('')
                setPhone('')
                // Phone will be updated after successful verification
            }
        } catch (error) {
            dispatch(setOtpError(
                error?.data?.message ||
                error?.message ||
                'Failed to verify OTP. Please try again.'
            ))
        } finally {
            dispatch(setOtpLoading(false))
        }
    }

    const handleOtpChange = (e) => {
        const value = e.target.value.replace(/\D/g, '').slice(0, 6)
        setOtp(value)
        dispatch(clearOtpError())
    }

    const getModalTitle = () => {
        switch (otpModalType) {
            case 'profile':
                return 'Verify Profile Update'
            case 'phone':
                return 'Verify Phone Number'
            default:
                return 'Verify OTP'
        }
    }

    const getModalDescription = () => {
        switch (otpModalType) {
            case 'profile':
                return 'We have sent a verification code to your WhatsApp number. Enter the code to enable profile editing.'
            case 'phone':
                return 'We have sent a verification code to your new phone number. Enter the code to update your phone number.'
            default:
                return 'Enter the verification code to continue.'
        }
    }

    return (
        <Dialog open={otpModalOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Shield className="h-5 w-5 text-blue-600" />
                        {getModalTitle()}
                    </DialogTitle>
                    <DialogDescription>
                        {getModalDescription()}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleVerifyOtp} className="space-y-4">
                    {otpModalType === 'phone' && (
                        <div className="space-y-2">
                            <Label htmlFor="phone">Phone Number</Label>
                            <Input
                                id="phone"
                                type="tel"
                                placeholder="Enter new phone number"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                disabled={otpLoading}
                                required
                            />
                        </div>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="otp">Verification Code</Label>
                        <Input
                            id="otp"
                            type="text"
                            placeholder="Enter 4-digit code"
                            value={otp}
                            onChange={handleOtpChange}
                            disabled={otpLoading}
                            className="text-center text-lg tracking-widest"
                            maxLength={4}
                            required
                        />
                    </div>

                    {otpError && (
                        <Alert variant="destructive">
                            <X className="h-4 w-4" />
                            <AlertDescription>{otpError}</AlertDescription>
                        </Alert>
                    )}

                    <div className="flex gap-3 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={otpLoading}
                            className="flex-1"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={otpLoading || otp.length !== 4}
                            className="flex-1"
                        >
                            {otpLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Verifying...
                                </>
                            ) : (
                                'Verify'
                            )}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}

export default OtpVerificationModal
