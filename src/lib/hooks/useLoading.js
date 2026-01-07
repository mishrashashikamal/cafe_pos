import { useSelector, useDispatch } from 'react-redux'
import { useCallback } from 'react'
import {
    setLoading,
    setGlobalLoading,
    resetLoading,
    setMultipleLoading,
    selectIsLoading,
    selectGlobalLoading
} from '../store/slices/loadingSlice'

export const useLoading = (key) => {
    const dispatch = useDispatch()
    const isLoading = useSelector(selectIsLoading(key))
    const globalLoading = useSelector(selectGlobalLoading)

    const setLoadingState = useCallback((loading) => {
        dispatch(setLoading({ key, isLoading: loading }))
    }, [dispatch, key])

    const setGlobalLoadingState = useCallback((loading) => {
        dispatch(setGlobalLoading(loading))
    }, [dispatch])

    const resetAllLoading = useCallback(() => {
        dispatch(resetLoading())
    }, [dispatch])

    const setMultipleLoadingStates = useCallback((loadingStates) => {
        dispatch(setMultipleLoading(loadingStates))
    }, [dispatch])

    return {
        isLoading,
        globalLoading,
        setLoading: setLoadingState,
        setGlobalLoading: setGlobalLoadingState,
        resetLoading: resetAllLoading,
        setMultipleLoading: setMultipleLoadingStates,
    }
}

export const useGlobalLoading = () => {
    const dispatch = useDispatch()
    const globalLoading = useSelector(selectGlobalLoading)

    const setGlobalLoadingState = useCallback((loading) => {
        dispatch(setGlobalLoading(loading))
    }, [dispatch])

    return {
        globalLoading,
        setGlobalLoading: setGlobalLoadingState,
    }
}
