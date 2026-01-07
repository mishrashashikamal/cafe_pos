"use client"
import React, { createContext, useContext, useEffect, useState, useRef } from 'react'
import { io } from 'socket.io-client'
import { useDispatch } from 'react-redux'
import { orderApi } from '@/lib/store/api/orderApi'
import { menuApi } from '@/lib/store/api/menuApi'

const SocketContext = createContext()

export const useSocket = () => {
    const context = useContext(SocketContext)
    if (!context) {
        throw new Error('useSocket must be used within a SocketProvider')
    }
    return context
}

export const SocketProvider = ({ children }) => {
    const [socket, setSocket] = useState(null)
    const [isConnected, setIsConnected] = useState(false)
    const [newOrders, setNewOrders] = useState([])
    const [currentOrder, setCurrentOrder] = useState(null)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [activeAudio, setActiveAudio] = useState(null)
    const [audioQueue, setAudioQueue] = useState([])
    const [isPlayingAudio, setIsPlayingAudio] = useState(false)
    const dispatch = useDispatch()

    const BASE_URL = process.env.NEXT_PUBLIC_API_URL

    useEffect(() => {
        const initializeSocket = () => {
            const newSocket = io(BASE_URL, {
                withCredentials: true,
                transports: ['websocket', 'polling'],
                timeout: 20000,
                reconnection: true,
                reconnectionAttempts: 5,
                reconnectionDelay: 1000,
                reconnectionDelayMax: 5000,
            })

            newSocket.on('connect', () => {
                setIsConnected(true)
                refreshAllData()
            })

            newSocket.on('disconnect', (reason) => {
                setIsConnected(false)
            })

            newSocket.on('error', (error) => {
                console.error('Socket error:', error)
            })

            newSocket.on('new_order', (orderData) => {
                handleNewOrder(orderData)
            })

            newSocket.on('new_order_alert', (orderData) => {
                handleNewOrderAlert(orderData)
            })

            setSocket(newSocket)
        }

        initializeSocket()

        return () => {
            if (socket) {
                socket.disconnect()
            }
            // Stop any playing audio when component unmounts
            if (activeAudio) {
                activeAudio.pause()
                activeAudio.currentTime = 0
            }
        }
    }, [])

    // Auto-process audio queue when new items are added
    useEffect(() => {
        if (audioQueue.length > 0 && !isPlayingAudio) {
            processAudioQueue()
        }
    }, [audioQueue, isPlayingAudio])

    // Additional fallback for first audio
    useEffect(() => {
        if (audioQueue.length > 0) {
            const timer = setTimeout(() => {
                processAudioQueue()
            }, 200)
            return () => clearTimeout(timer)
        }
    }, [audioQueue.length])

    const refreshAllData = () => {
        dispatch(orderApi.util.invalidateTags(['Order']))
        dispatch(menuApi.util.invalidateTags(['Menu']))
    }

    const handleNewOrder = (orderData) => {
        setNewOrders(prev => [...prev, orderData])

        if (!isModalOpen) {
            setCurrentOrder(orderData)
            setIsModalOpen(true)
        }
    }

    const handleNewOrderAlert = (orderData) => {
        setAudioQueue(prev => [...prev, { orderData, timestamp: Date.now() }])

        setTimeout(() => {
            processAudioQueue()
        }, 100)
    }

    const playNotificationSound = () => {
        if (isPlayingAudio) {
            return
        }

        try {
            setIsPlayingAudio(true)

            const audio = new Audio('/audio/ring-audio.mp3')
            audio.volume = 0.7
            setActiveAudio(audio)

            audio.play().catch((error) => {
                console.error('Error playing audio:', error)
                setIsPlayingAudio(false)
                setActiveAudio(null)
            })

            audio.onended = () => {
                setIsPlayingAudio(false)
                setActiveAudio(null)

                setTimeout(() => {
                    processAudioQueue()
                }, 1000)
            }

            audio.onerror = () => {
                setIsPlayingAudio(false)
                setActiveAudio(null)
            }
        } catch (error) {
            console.error('Error playing notification sound:', error)
            setIsPlayingAudio(false)
        }
    }

    const processAudioQueue = () => {
        if (audioQueue.length > 0 && !isPlayingAudio) {
            setAudioQueue(prev => prev.slice(1))
            playNotificationSound()
        }
    }

    const handleOrderAction = (action) => {
        if (!currentOrder) return

        const newStatus = action === 'confirm' ? 'confirmed' : 'cancelled'

        if (activeAudio) {
            activeAudio.pause()
            activeAudio.currentTime = 0
            setActiveAudio(null)
        }

        if (audioQueue.length > 0) {
            setAudioQueue([])
        }

        setIsPlayingAudio(false)

        dispatch(orderApi.endpoints.updateOrderStatus.initiate({
            orderId: currentOrder.orderId,
            status: newStatus
        }))

        setCurrentOrder(null)
        setIsModalOpen(false)

        processNextOrder()
    }

    const processNextOrder = () => {
        if (newOrders.length > 1) {
            const nextOrder = newOrders[1]
            setNewOrders(prev => prev.slice(1))
            setCurrentOrder(nextOrder)
            setIsModalOpen(true)
        } else {
            setNewOrders([])
        }
    }

    const stopAudio = () => {
        if (activeAudio) {
            activeAudio.pause()
            activeAudio.currentTime = 0
            setActiveAudio(null)
        }

        if (audioQueue.length > 0) {
            setAudioQueue([])
        }

        setIsPlayingAudio(false)
    }


    const value = {
        socket,
        isConnected,
        newOrders,
        currentOrder,
        isModalOpen,
        handleOrderAction,
        processNextOrder,
        refreshAllData,
        stopAudio,
        audioQueue
    }

    return (
        <SocketContext.Provider value={value}>
            {children}
        </SocketContext.Provider>
    )
}
