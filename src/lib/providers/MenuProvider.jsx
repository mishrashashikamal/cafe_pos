"use client"
import { useGetMenuQuery } from '../store/api/menuApi'

export default function MenuProvider({ children }) {
    useGetMenuQuery(undefined, {
        refetchOnMountOrArgChange: false,
        refetchOnFocus: false,
        refetchOnReconnect: true,
    })

    return children
}
