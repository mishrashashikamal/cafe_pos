"use client"
import { Home, LogOutIcon, ReceiptText, Settings, Target, Users } from "lucide-react"
import { useSelector, useDispatch } from "react-redux"
import { useRouter } from "next/navigation"
import { useState } from "react"

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarSeparator,
    useSidebar
} from "@/components/ui/sidebar"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"
import { useLogoutMutation } from "@/lib/store/api/authApi"
import { resetAuth } from "@/lib/store/slices/authSlice"

// Menu items.
const items = [
    {
        title: "Home",
        url: "/dashboard",
        icon: Home,
    },
    {
        title: "Orders",
        url: "/orders",
        icon: ReceiptText,
    },
    {
        title: "Customers",
        url: "/customers",
        icon: Users,
    },
    {
        title: "Campaign",
        url: "/campaign",
        icon: Target,
    },
    {
        title: "Settings",
        url: "/settings",
        icon: Settings,
    },

]

export function AppSidebar() {
    const pathname = usePathname()
    const { open, setOpen } = useSidebar()
    const dispatch = useDispatch()
    const router = useRouter()
    const { user } = useSelector((state) => state.auth)
    const [logout] = useLogoutMutation()
    const [showLogoutDialog, setShowLogoutDialog] = useState(false)

    const handleLogout = async () => {
        try {
            await logout().unwrap()
            dispatch(resetAuth())
            router.push('/login')
        } catch (error) {
            console.error('Logout error:', error)
            dispatch(resetAuth())
            router.push('/login')
        } finally {
            setShowLogoutDialog(false)
        }
    }

    const userInitials = user?.name
        ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
        : 'CA'

    return (
        <>
            <Sidebar side='left' >
                <SidebarContent>
                    <SidebarGroup>
                        <div className="flex items-center gap-3 px-2 py-[6px]  text-accent-foreground rounded-md">
                            <div>
                                <Avatar>
                                    <AvatarImage src={user?.cafeLogo} alt="Cafe Avatar" />
                                    <AvatarFallback>{userInitials}</AvatarFallback>
                                </Avatar>
                            </div>
                            <div className="flex flex-col">
                                <span className="font-medium text-sm">{user?.name || 'Cafe Admin'}</span>
                                <span className="text-xs text-muted-foreground">{user?.phone || 'Loading...'}</span>
                            </div>
                        </div> <SidebarSeparator className="my-2 bg-gray-200 shadow-sm dark:bg-gray-800 " />
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {items.map((item) => (
                                    <SidebarMenuItem key={item.title} onClick={() => setOpen(false)} >
                                        <SidebarMenuButton asChild isActive={item.url === pathname} >
                                            <Link href={item.url}>
                                                <item.icon />
                                                <span>{item.title}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                </SidebarContent>
                <SidebarFooter> <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton onClick={() => setShowLogoutDialog(true)}>
                            <LogOutIcon />
                            <span>Logout</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                </SidebarFooter>
            </Sidebar>

            <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Confirm Logout</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to logout? You will need to sign in again to access your account.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleLogout}>
                            Logout
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}