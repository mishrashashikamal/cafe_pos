import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'

export default function OtpSkeleton() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
            <Card className="w-full max-w-md mx-auto">
                <CardHeader className="space-y-1">
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" className="p-0 h-8 w-8" disabled>
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                        <CardTitle className="text-2xl font-bold">
                            <Skeleton className="h-8 w-32" />
                        </CardTitle>
                    </div>
                    <CardDescription>
                        <Skeleton className="h-4 w-48" />
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-32" />
                            <div className="flex justify-center">
                                <div className="flex gap-2">
                                    {[...Array(4)].map((_, i) => (
                                        <Skeleton key={i} className="h-12 w-12 rounded-md" />
                                    ))}
                                </div>
                            </div>
                        </div>
                        <Skeleton className="h-10 w-full" />
                        <div className="text-center">
                            <Skeleton className="h-4 w-24 mx-auto" />
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
