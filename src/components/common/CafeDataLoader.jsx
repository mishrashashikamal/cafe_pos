"use client"
import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { useGetCafeDetailsQuery } from '@/lib/store/api/settingsApi'
import { setCafeData, setCafeLoading, setCafeError } from '@/lib/store/slices/settingsSlice'

export default function CafeDataLoader() {
    const dispatch = useDispatch()
    const { data, isLoading, error } = useGetCafeDetailsQuery()

    useEffect(() => {
        dispatch(setCafeLoading(isLoading))
    }, [dispatch, isLoading])

    useEffect(() => {
        if (data?.success && data.cafe) {
            dispatch(setCafeData(data.cafe))
        }
    }, [dispatch, data])

    useEffect(() => {
        if (error) {
            dispatch(setCafeError(error.message || 'Failed to load cafe data'))
        }
    }, [dispatch, error])

    return null // This component doesn't render anything
}
