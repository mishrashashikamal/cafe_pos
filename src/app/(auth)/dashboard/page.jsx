"use client"
import DashboardSkeleton from '@/components/skeleton-loaders/dashboard/DashboardSkeleton'
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
    ChartContainer,
    ChartLegend,
    ChartLegendContent,
    ChartTooltip,
    ChartTooltipContent
} from "@/components/ui/chart"
import { Separator } from "@/components/ui/separator"
import { useLoading } from '@/lib/hooks/useLoading'
import {
    AlertCircleIcon,
    BanknoteIcon,
    CheckCircleIcon,
    ClockIcon,
    CookingPotIcon,
    CreditCardIcon,
    IndianRupeeIcon,
    SmartphoneIcon,
    TimerIcon,
    TrendingDownIcon,
    TrendingUpIcon,
    Users2Icon
} from "lucide-react"
import { useEffect } from 'react'
import { CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { useRouter } from 'next/navigation'

const page = () => {
    const { isLoading, setLoading } = useLoading('dashboard')
    const router = useRouter()

    useEffect(() => {
        setLoading(true)

        const loadDashboardData = async () => {
            try {
                await new Promise(resolve => setTimeout(resolve, 800))
            } finally {
                setLoading(false)
            }
        } 
        router.push('/orders')

        loadDashboardData()
    }, [setLoading])

    if (isLoading) {
        return <DashboardSkeleton />
    }

    const cardData = [
        {
            title: "Orders Today",
            value: 128,
            icon: CookingPotIcon,
            change: "+12%",
            trend: "up"
        },
        {
            title: "Total Sales Today",
            value: "₹45,600",
            icon: IndianRupeeIcon,
            change: "+8.5%",
            trend: "up"
        },
        {
            title: "Tables Served",
            value: 32,
            icon: Users2Icon,
            change: "+5%",
            trend: "up"
        },
        {
            title: "Pending Orders",
            value: 7,
            icon: TimerIcon,
            change: "-2",
            trend: "down"
        }
    ]

    const recentOrders = [
        { id: "#001", table: "T-05", amount: "₹850", status: "completed", time: "2 min ago" },
        { id: "#002", table: "T-12", amount: "₹1,200", status: "preparing", time: "5 min ago" },
        { id: "#003", table: "T-08", amount: "₹650", status: "pending", time: "8 min ago" },
        { id: "#004", table: "T-03", amount: "₹950", status: "completed", time: "12 min ago" },
        { id: "#005", table: "T-15", amount: "₹1,100", status: "preparing", time: "15 min ago" },
    ]

    const salesData = [
        { day: "Mon", sales: 6000, orders: 45 },
        { day: "Tue", sales: 9000, orders: 62 },
        { day: "Wed", sales: 7500, orders: 58 },
        { day: "Thu", sales: 12000, orders: 78 },
        { day: "Fri", sales: 11000, orders: 72 },
        { day: "Sat", sales: 18000, orders: 95 },
        { day: "Sun", sales: 15000, orders: 88 },
    ]

    const orderTypeData = [
        { name: "Dine-In", value: 60, color: "var(--chart-1)" },
        { name: "Takeaway", value: 25, color: "var(--chart-2)" },
        { name: "Delivery", value: 15, color: "var(--chart-3)" },
    ]

    const paymentData = [
        { method: "Cash", amount: "₹18,240", percentage: 40 },
        { method: "Card", amount: "₹15,180", percentage: 33 },
        { method: "UPI", amount: "₹12,180", percentage: 27 },
    ]

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
            case 'preparing': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
            case 'pending': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
        }
    }

    const getStatusIcon = (status) => {
        switch (status) {
            case 'completed': return <CheckCircleIcon className="w-4 h-4" />
            case 'preparing': return <ClockIcon className="w-4 h-4" />
            case 'pending': return <AlertCircleIcon className="w-4 h-4" />
            default: return <TimerIcon className="w-4 h-4" />
        }
    }

    return (
        <main className='flex flex-col flex-1 p-4 container mx-auto space-y-6'>


            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {cardData.map((card) => (
                    <Card key={card.title} className="hover:shadow-md transition-shadow">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
                            <card.icon className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{card.value}</div>
                            <div className="flex items-center text-xs text-muted-foreground mt-1">
                                {card.trend === "up" ? (
                                    <TrendingUpIcon className="w-3 h-3 text-green-500 mr-1" />
                                ) : (
                                    <TrendingDownIcon className="w-3 h-3 text-red-500 mr-1" />
                                )}
                                <span className={card.trend === "up" ? "text-green-500" : "text-red-500"}>
                                    {card.change}
                                </span>
                                <span className="ml-1">from yesterday</span>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg font-semibold">Sales Trend (Last 7 Days)</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ChartContainer config={{
                                sales: {
                                    label: "Sales (₹)",
                                    color: "var(--chart-1)",
                                },
                                orders: {
                                    label: "Orders",
                                    color: "var(--chart-2)",
                                },
                            }}>
                                <ResponsiveContainer width="100%" height={300}>
                                    <LineChart data={salesData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="day" />
                                        <YAxis yAxisId="left" />
                                        <YAxis yAxisId="right" orientation="right" />
                                        <ChartTooltip content={<ChartTooltipContent />} />
                                        <Line
                                            yAxisId="left"
                                            type="monotone"
                                            dataKey="sales"
                                            stroke="var(--chart-4)"
                                            strokeWidth={2}
                                            name="Sales (₹)"
                                        />
                                        <Line
                                            yAxisId="right"
                                            type="monotone"
                                            dataKey="orders"
                                            stroke="var(--chart-2)"
                                            strokeWidth={2}
                                            name="Orders"
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </ChartContainer>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">Order Types</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ChartContainer config={{
                            dineIn: { label: "Dine-In", color: "var(--chart-1)" },
                            takeaway: { label: "Takeaway", color: "var(--chart-2)" },
                            delivery: { label: "Delivery", color: "var(--chart-3)" },
                        }}>
                            <ResponsiveContainer width="100%" height={200}>
                                <PieChart>
                                    <Pie
                                        data={orderTypeData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={40}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {orderTypeData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <ChartTooltip content={<ChartTooltipContent />} />
                                    <ChartLegend content={<ChartLegendContent />} />
                                </PieChart>
                            </ResponsiveContainer>
                        </ChartContainer>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">Recent Orders</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="space-y-0">
                            {recentOrders.map((order, index) => (
                                <div key={order.id}>
                                    <div className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
                                        <div className="flex items-center space-x-3">
                                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10">
                                                {getStatusIcon(order.status)}
                                            </div>
                                            <div>
                                                <div className="font-medium">{order.id}</div>
                                                <div className="text-sm text-muted-foreground">Table {order.table}</div>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <div className="text-right">
                                                <div className="font-medium">{order.amount}</div>
                                                <div className="text-sm text-muted-foreground">{order.time}</div>
                                            </div>
                                            <Badge className={getStatusColor(order.status)}>
                                                {order.status}
                                            </Badge>
                                        </div>
                                    </div>
                                    {index < recentOrders.length - 1 && <Separator />}
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold">Payment Summary</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {paymentData.map((payment, index) => (
                            <div key={payment.method} className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10">
                                        {payment.method === 'Cash' && <BanknoteIcon className="w-4 h-4 text-primary" />}
                                        {payment.method === 'Card' && <CreditCardIcon className="w-4 h-4 text-primary" />}
                                        {payment.method === 'UPI' && <SmartphoneIcon className="w-4 h-4 text-primary" />}
                                    </div>
                                    <div>
                                        <div className="font-medium">{payment.method}</div>
                                        <div className="text-sm text-muted-foreground">{payment.percentage}%</div>
                                    </div>
                                </div>
                                <div className="font-medium">{payment.amount}</div>
                            </div>
                        ))}
                        <Separator />
                        <div className="flex items-center justify-between font-semibold">
                            <span>Total Today</span>
                            <span>₹45,600</span>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </main>
    )
}
export default page


