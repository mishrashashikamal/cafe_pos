"use client"
import React from 'react'
import { AppSidebar } from '@/components/layout/Sidebar'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import Header from '@/components/layout/Header'
import { Toaster } from '@/components/ui/sonner'
import AuthGuard from '@/components/auth/AuthGuard'
import { OrderProvider, useOrderContext } from '@/contexts/OrderContext'
import QzProviderClient from '@/lib/providers/QzProviderClient'
import { SocketProvider } from '@/contexts/SocketContext'
import NewOrderModal from '@/components/orders/NewOrderModal'
import MenuProvider from '@/lib/providers/MenuProvider'

const HeaderWrapper = () => {
  const { orderNumber, showBackButton } = useOrderContext()
  return <Header orderNumber={orderNumber} showBackButton={showBackButton} />
}

const layout = ({ children }) => {
  return (
    <AuthGuard> 
      <MenuProvider>
      <SocketProvider>  
      <NewOrderModal />
      <QzProviderClient>
      <main className=''>
        <SidebarProvider>
          <AppSidebar />
          <SidebarInset className='h-screen flex flex-col'>
            <OrderProvider>
              <HeaderWrapper />
              <div className='flex-1 '>
                {children}
              </div>
            </OrderProvider> 
            <Toaster richColors position='top-center' />
          </SidebarInset>
        </SidebarProvider>
      </main>
      </QzProviderClient>
      </SocketProvider>
      </MenuProvider>
    </AuthGuard>
  )
}

export default layout
