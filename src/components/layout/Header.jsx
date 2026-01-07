
"use client"
import { useSocket } from '@/contexts/SocketContext'
import { useQz } from '@/hooks/qz-hooks'
import { CookingPotIcon, PhoneIcon, PlusIcon, Printer, Wifi, WifiOff } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ThemeToggle } from '../theme-toggle'
import { Button } from '../ui/button'
import { SidebarTrigger } from '../ui/sidebar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'

const Header = ({ orderNumber, showBackButton = false }) => {
    const router = useRouter()

    // const handleBackToOrders = () => {
    //     router.push('/orders')
    // } 
    const { isConnected } = useSocket()
    const { connected } = useQz()


    return (
        <header className='flex flex-row justify-between items-center    px-4 border-b border-gray-200 dark:border-gray-800 shadow-sm p-2  sticky top-0 left-0 right-0 z-50 bg-background'>
            <div className='flex flex-row items-center justify-center space-x-4' >
                {/* {showBackButton && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleBackToOrders}
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back
                    </Button>
                )} */}
                <SidebarTrigger />
                <div className='flex flex-col items-start justify-center' >
                    <div className="flex items-center gap-2">
                        <h1 className='text-xl font-bold leading-tight'>POS</h1>

                    </div>
                    <p className='text-xs  leading-tight text-accent-foreground'>by Table Mitra</p>
                </div>
                {orderNumber && (
                    <span className='text-xs text-muted-foreground self-end'>Order#{orderNumber}</span>
                )}
            </div>

            <div className='flex flex-row items-center justify-center space-x-4' >
                <ThemeToggle />

                <Link href={"/orders"}><Button variant='outline' className={'cursor-pointer'}>
                    <CookingPotIcon />
                    Orders
                </Button></Link>
                <Link href={"/billing/new-order"}><Button variant='default' className={'cursor-pointer'}>
                    <PlusIcon />
                    New Order
                </Button></Link>


              

                <div className={'flex flex-row items-center justify-center gap-2  p-[6px]  rounded-md  bg-accent text-accent-foreground dark:bg-accent/50'}>
                    <PhoneIcon className='size-4 ' />
                    <div className='flex flex-col items-start justify-center' >
                        <span className='text-xs font-semibold'> Call for Support </span>
                        <span className='text-xs'>+917572077736</span>

                    </div>
                </div>
                {isConnected && (
                    <Wifi className="w-4 h-4 mr-1 text-green-500" />
                )}
                {!isConnected && (
                    <WifiOff className="w-4 h-4 mr-1 text-red-500" />
                )}
                {connected && (
                    <Printer className="w-4 h-4 mr-1 text-green-500" />
                )}
                {!connected && (
                    <Printer className="w-4 h-4 mr-1 text-red-500" />
                )}
            </div>
        </header>

    )
}

export default Header 