"use client"
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
    useCheckPhoneAvailabilityMutation,
    useSendPhoneUpdateOtpMutation,
    useSendProfileUpdateOtpMutation,
    useUpdatePaymentSettingsMutation,
    useUpdateProfileMutation
} from '@/lib/store/api/settingsApi'
import {
    clearPaymentSettingsError,
    setOtpModalOpen,
    setPaymentSettingsError,
    setPaymentSettingsLoading,
    setPhoneEditMode,
    setPhoneError,
    setPhoneLoading,
    setPhoneOtpSent,
    setProfileEditMode,
    setProfileError,
    setProfileLoading
} from '@/lib/store/slices/settingsSlice'
import {
    AlertCircle,
    CreditCard,
    Edit,
    Loader2,
    Phone,
    Save,
    Send,
    Shield,
    Tag,
    Upload,
    User,
    X
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'sonner'

const ProtectedFieldsCard = () => {
    const dispatch = useDispatch()
    const {
        profileEditMode,
        profileLoading,
        profileError,
        phoneEditMode,
        phoneLoading,
        phoneError,
        phoneOtpSent,
        paymentSettingsLoading,
        paymentSettingsError
    } = useSelector((state) => state.settings)

    const { data: cafeDetails } = useSelector(
        (state) => state.settingsApi.queries['getCafeDetails(undefined)']
    )

    // Profile + Offer state
    const [profileData, setProfileData] = useState({
        name: '',
        street: '',
        city: '',
        state: '',
        pincode: '',
        country: '',
        offer: '',
        offerDescription: ''
    })

    // Payment state
    const [paymentSettings, setPaymentSettings] = useState({
        tax: 0,
        serviceCharge: 0
    })

    // Phone update state
    const [newPhone, setNewPhone] = useState('')
    const [phoneCheckSuccess, setPhoneCheckSuccess] = useState(false)

    const [updateProfile] = useUpdateProfileMutation()
    const [sendProfileOtp] = useSendProfileUpdateOtpMutation()
    const [checkPhoneAvailability] = useCheckPhoneAvailabilityMutation()
    const [sendPhoneOtp] = useSendPhoneUpdateOtpMutation()
    const [updatePaymentSettings] = useUpdatePaymentSettingsMutation()

    // Load initial data
    useEffect(() => {
        if (cafeDetails?.cafe) {
            const cafe = cafeDetails.cafe
            setProfileData({
                name: cafe.name || '',
                street: cafe.street || '',
                city: cafe.city || '',
                state: cafe.state || '',
                pincode: cafe.pincode || '',
                country: cafe.country || '',
                offer: cafe.offer || '',
                offerDescription: cafe.offerDescription || ''
            })
            setPaymentSettings(cafe.paymentSettings || { tax: 0, serviceCharge: 0 })
        }
    }, [cafeDetails])

    // Enable edit mode for protected fields
    const handleEnableEditMode = async () => {
        dispatch(setProfileLoading(true))
        try {
            await sendProfileOtp().unwrap()
            dispatch(setOtpModalOpen({ open: true, type: 'profile' }))
        } catch (error) {
            dispatch(setProfileError(
                error?.data?.message ||
                error?.message ||
                'Failed to send OTP. Please try again.'
            ))
        } finally {
            dispatch(setProfileLoading(false))
        }
    }

    // Save Profile + Offer
    const handleSaveProfileOffer = async (e) => {
        e.preventDefault()

        dispatch(setProfileLoading(true))
        dispatch(setProfileError(null))

        try {
            const formData = new FormData()

            // Add profile fields
            Object.entries(profileData).forEach(([key, value]) => {
                if (value !== undefined && value !== null) {
                    formData.append(key, value)
                }
            })

            // Handle file uploads (cafeLogo and offerImage)
            // Note: File handling will be implemented when we add file upload components

            await updateProfile(formData).unwrap()
            toast.success('Profile and offer updated successfully!')
            dispatch(setProfileEditMode(false))
        } catch (error) {
            dispatch(setProfileError(
                error?.data?.message ||
                error?.message ||
                'Failed to update profile and offer. Please try again.'
            ))
        } finally {
            dispatch(setProfileLoading(false))
        }
    }

    // Save Payment Settings
    const handleSavePayment = async (e) => {
        e.preventDefault()

        if (paymentSettings.tax < 0 || paymentSettings.tax > 100) {
            dispatch(setPaymentSettingsError('Tax percentage must be between 0 and 100'))
            return
        }

        if (paymentSettings.serviceCharge < 0) {
            dispatch(setPaymentSettingsError('Service charge cannot be negative'))
            return
        }

        dispatch(setPaymentSettingsLoading(true))
        dispatch(clearPaymentSettingsError())

        try {
            await updatePaymentSettings(paymentSettings).unwrap()
            toast.success('Payment settings updated successfully!')
        } catch (error) {
            dispatch(setPaymentSettingsError(
                error?.data?.message ||
                error?.message ||
                'Failed to update payment settings. Please try again.'
            ))
        } finally {
            dispatch(setPaymentSettingsLoading(false))
        }
    }

    // Phone availability check
    const handleCheckPhoneAvailability = async () => {
        if (!newPhone.trim()) {
            dispatch(setPhoneError('Please enter a phone number'))
            setPhoneCheckSuccess(false)
            return
        }

        dispatch(setPhoneLoading(true))
        setPhoneCheckSuccess(false)
        try {
            await checkPhoneAvailability({ phone: newPhone }).unwrap()
            dispatch(setPhoneError(null))
            setPhoneCheckSuccess(true)
            toast.success('Phone number is available!')
        } catch (error) {
            dispatch(setPhoneError(
                error?.data?.message ||
                error?.message ||
                'Phone number is not available'
            ))
            setPhoneCheckSuccess(false)
        } finally {
            dispatch(setPhoneLoading(false))
        }
    }

    // Send phone OTP
    const handleSendPhoneOtp = async () => {
        if (!newPhone.trim()) {
            dispatch(setPhoneError('Please enter a phone number'))
            return
        }

        dispatch(setPhoneLoading(true))
        try {
            await sendPhoneOtp({ phone: newPhone }).unwrap()
            dispatch(setPhoneOtpSent(true))
            dispatch(setOtpModalOpen({ open: true, type: 'phone' }))
            dispatch(setPhoneEditMode(false)) // Close the phone edit mode
        } catch (error) {
            dispatch(setPhoneError(
                error?.data?.message ||
                error?.message ||
                'Failed to send OTP. Please try again.'
            ))
        } finally {
            dispatch(setPhoneLoading(false))
        }
    }

    // Cancel edit mode
    const handleCancelEdit = () => {
        dispatch(setProfileEditMode(false))
        dispatch(setProfileError(null))

        // Reset to original values
        if (cafeDetails?.cafe) {
            const cafe = cafeDetails.cafe
            setProfileData({
                name: cafe.name || '',
                street: cafe.street || '',
                city: cafe.city || '',
                state: cafe.state || '',
                pincode: cafe.pincode || '',
                country: cafe.country || '',
                offer: cafe.offer || '',
                offerDescription: cafe.offerDescription || ''
            })
            setPaymentSettings(cafe.paymentSettings || { tax: 0, serviceCharge: 0 })
        }
    }

    return (
        <Card className="border-0  shadow-sm">
            <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2"> 
                    <div className="flex items-center gap-2 justify-between w-full"> 
                     <div className="flex items-center gap-2">

                    <Shield className="h-5 w-5 text-orange-600" />
                    Protected Fields
                    <span className="text-sm font-normal text-muted-foreground">
                        (OTP verification required)
                     </span>
                    </div>
                        {/* Edit Mode Toggle */}
                        {!profileEditMode ? (
                            <div className="text-center flex justify-end py-4">


                                <Button
                                    onClick={handleEnableEditMode}
                                    disabled={profileLoading}
                                >
                                    {profileLoading ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Sending OTP...
                                        </>
                                    ) : (
                                        <>
                                            <Edit className="mr-2 h-4 w-4" />
                                            Enable Edit Mode
                                        </>
                                    )}
                                </Button>
                            </div>
                        ) : (
                            <div className="text-center py-2">
                                <Alert className="mb-4">
                                    <Shield className="h-4 w-4" />
                                    <AlertDescription>
                                        Edit mode enabled! You have 10 minutes to make changes.
                                    </AlertDescription>
                                </Alert>
                            </div>
                        )}
                    </div>
                </CardTitle>
            </CardHeader>

            <CardContent className=" space-y-4">
                

                {/* Profile + Offer Section */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2 pb-2 border-b">
                        <User className="h-4 w-4" />
                        <h3 className="font-semibold">Profile & Offer Settings</h3>
                    </div>

                    {profileError && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>{profileError}</AlertDescription>
                        </Alert>
                    )}

                    <form onSubmit={handleSaveProfileOffer} className="space-y-4">
                        {/* Basic Info Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Cafe Name</Label>
                                <Input
                                    id="name"
                                    value={profileData.name}
                                    onChange={(e) => setProfileData(prev => ({ ...prev, name: e.target.value }))}
                                    disabled={!profileEditMode}
                                    className={!profileEditMode ? 'bg-gray-50' : ''}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="city">City</Label>
                                <Input
                                    id="city"
                                    value={profileData.city}
                                    onChange={(e) => setProfileData(prev => ({ ...prev, city: e.target.value }))}
                                    disabled={!profileEditMode}
                                    className={!profileEditMode ? 'bg-gray-50' : ''}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="state">State</Label>
                                <Input
                                    id="state"
                                    value={profileData.state}
                                    onChange={(e) => setProfileData(prev => ({ ...prev, state: e.target.value }))}
                                    disabled={!profileEditMode}
                                    className={!profileEditMode ? 'bg-gray-50' : ''}
                                />
                            </div>
                        </div>

                        {/* Address Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="street">Street Address</Label>
                                <Input
                                    id="street"
                                    value={profileData.street}
                                    onChange={(e) => setProfileData(prev => ({ ...prev, street: e.target.value }))}
                                    disabled={!profileEditMode}
                                    className={!profileEditMode ? 'bg-gray-50' : ''}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="pincode">Pincode</Label>
                                <Input
                                    id="pincode"
                                    value={profileData.pincode}
                                    onChange={(e) => setProfileData(prev => ({ ...prev, pincode: e.target.value }))}
                                    disabled={!profileEditMode}
                                    className={!profileEditMode ? 'bg-gray-50' : ''}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="country">Country</Label>
                                <Input
                                    id="country"
                                    value={profileData.country}
                                    onChange={(e) => setProfileData(prev => ({ ...prev, country: e.target.value }))}
                                    disabled={!profileEditMode}
                                    className={!profileEditMode ? 'bg-gray-50' : ''}
                                />
                            </div>
                        </div>

                        {/* Phone Update Section */}
                        <div className="space-y-2">
                            <Label>Phone Number</Label>
                            <div className="flex items-center gap-2">
                                <Input
                                    value={cafeDetails?.cafe?.phone || ''}
                                    disabled
                                    className="bg-gray-50"
                                />
                                {profileEditMode && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => dispatch(setPhoneEditMode(true))}
                                    >
                                        <Phone className="h-4 w-4 mr-1" />
                                        Update
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Phone Update Flow */}
                        {phoneEditMode && (
                            <div className="p-4 border rounded-lg bg-muted/50 space-y-3">
                                <div className="flex items-center gap-2">
                                    <Phone className="h-4 w-4" />
                                    <span className="font-medium">Update Phone Number</span>
                                </div>

                                <div className="flex gap-2">
                                    <Input
                                        placeholder="Enter new phone number"
                                        value={newPhone}
                                        onChange={(e) => {
                                            setNewPhone(e.target.value)
                                            setPhoneCheckSuccess(false)
                                            dispatch(setPhoneError(null))
                                        }}
                                        className={`flex-1 ${phoneCheckSuccess ? 'border-green-500 bg-green-50' : ''}`}
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={handleCheckPhoneAvailability}
                                        disabled={phoneLoading}
                                    >
                                        {phoneLoading ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            'Check'
                                        )}
                                    </Button>
                                    <Button
                                        type="button"
                                        onClick={handleSendPhoneOtp}
                                        disabled={phoneLoading || phoneOtpSent || !phoneCheckSuccess}
                                    >
                                        {phoneLoading ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <>
                                                <Send className="h-4 w-4 mr-1" />
                                                Send OTP
                                            </>
                                        )}
                                    </Button>
                                </div>

                                {phoneCheckSuccess && (
                                    <Alert className="border-green-200 bg-green-50">
                                        <AlertCircle className="h-4 w-4 text-green-600" />
                                        <AlertDescription className="text-green-700">
                                            ✓ Phone number is available and ready to use!
                                        </AlertDescription>
                                    </Alert>
                                )}

                                {phoneError && (
                                    <Alert variant="destructive">
                                        <AlertCircle className="h-4 w-4" />
                                        <AlertDescription>{phoneError}</AlertDescription>
                                    </Alert>
                                )}
                            </div>
                        )}

                        {/* Cafe Logo */}
                        <div className="space-y-2">
                            <Label>Cafe Logo</Label>
                            <div className="flex items-center gap-4">
                                <Avatar className="h-16 w-16">
                                    <AvatarImage src={cafeDetails?.cafe?.cafeLogo?.url} />
                                    <AvatarFallback>CL</AvatarFallback>
                                </Avatar>
                                {profileEditMode && (
                                    <Button type="button" variant="outline" size="sm">
                                        <Upload className="h-4 w-4 mr-1" />
                                        Change Logo
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Offer Settings */}
                        <div className="flex items-center gap-2 pb-2 border-b">
                            <Tag className="h-4 w-4" />
                            <h4 className="font-medium">Offer Settings</h4>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="offer">Offer Text</Label>
                                <Input
                                    id="offer"
                                    value={profileData.offer}
                                    onChange={(e) => setProfileData(prev => ({ ...prev, offer: e.target.value }))}
                                    disabled={!profileEditMode}
                                    className={!profileEditMode ? 'bg-gray-50' : ''}
                                    placeholder="e.g., 25% OFF"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="offerDescription">Offer Description</Label>
                                <Textarea
                                    id="offerDescription"
                                    value={profileData.offerDescription}
                                    onChange={(e) => setProfileData(prev => ({ ...prev, offerDescription: e.target.value }))}
                                    disabled={!profileEditMode}
                                    className={!profileEditMode ? 'bg-gray-50' : ''}
                                    placeholder="Detailed offer description..."
                                    rows={3}
                                />
                            </div>
                        </div>

                        {/* Offer Image */}
                        <div className="space-y-2">
                            <Label>Offer Image</Label>
                            <div className="flex items-center gap-4">
                                {cafeDetails?.cafe?.offerImage?.url ? (
                                    <img
                                        src={cafeDetails.cafe.offerImage.url}
                                        alt="Offer"
                                        className="h-16 w-16 object-cover rounded-lg border"
                                    />
                                ) : (
                                    <div className="h-16 w-16 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                                        <Tag className="h-6 w-6 text-gray-400" />
                                    </div>
                                )}
                                {profileEditMode && (
                                    <Button type="button" variant="outline" size="sm">
                                        <Upload className="h-4 w-4 mr-1" />
                                        Change Image
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Save Profile & Offer Button */}
                        {profileEditMode && (
                            <div className="flex gap-2 pt-4">
                                <Button
                                    type="submit"
                                    className="flex-1"
                                    disabled={profileLoading}
                                >
                                    {profileLoading ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="mr-2 h-4 w-4" />
                                            Save Profile & Offer
                                        </>
                                    )}
                                </Button>

                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleCancelEdit}
                                    disabled={profileLoading}
                                >
                                    <X className="mr-2 h-4 w-4" />
                                    Cancel
                                </Button>
                            </div>
                        )}
                    </form>
                </div>

                {/* Payment Settings Section */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2 pb-2 border-b">
                        <CreditCard className="h-4 w-4" />
                        <h3 className="font-semibold">Payment Settings</h3>
                    </div>

                    {paymentSettingsError && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>{paymentSettingsError}</AlertDescription>
                        </Alert>
                    )}

                    <form onSubmit={handleSavePayment} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="tax">Tax Percentage (%)</Label>
                                <Input
                                    id="tax"
                                    type="number"
                                    min="0"
                                    max="100"
                                    step="0.01"
                                    value={paymentSettings.tax}
                                    onChange={(e) => setPaymentSettings(prev => ({ ...prev, tax: parseFloat(e.target.value) || 0 }))}
                                    disabled={!profileEditMode}
                                    className={!profileEditMode ? 'bg-gray-50' : ''}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="serviceCharge">Service Charge (%) </Label>
                                <Input
                                    id="serviceCharge"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={paymentSettings.serviceCharge}
                                    onChange={(e) => setPaymentSettings(prev => ({ ...prev, serviceCharge: parseFloat(e.target.value) || 0 }))}
                                    disabled={!profileEditMode}
                                    className={!profileEditMode ? 'bg-gray-50' : ''}
                                />
                            </div>
                        </div>

                  

                        {/* Save Payment Settings Button */}
                        {profileEditMode && (
                            <Button
                                type="submit"
                                className="w-full"
                                disabled={paymentSettingsLoading}
                            >
                                {paymentSettingsLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <Save className="mr-2 h-4 w-4" />
                                        Save Payment Settings
                                    </>
                                )}
                            </Button>
                        )}
                    </form>
                </div>
            </CardContent>
        </Card>
    )
}

export default ProtectedFieldsCard
