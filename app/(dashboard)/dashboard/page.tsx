"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/utils";
import {
    MapPin,
    PlusCircle,
    Users,
    Receipt,
    Compass,
    Calendar,
    ArrowRight,
} from "lucide-react";

interface Trip {
    id: string;
    title: string;
    destination: string | null;
    visibility: string;
    startDate: string | null;
    endDate: string | null;
    coverImage: string | null;
    organizer: { id: string; name: string | null; image: string | null };
    _count: { members: number; expenses: number };
}

export default function DashboardPage() {
    const { data: session } = useSession();
    const [trips, setTrips] = useState<Trip[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchTrips() {
            try {
                const res = await fetch("/api/user/trips");
                if (res.ok) {
                    const data = await res.json();
                    setTrips(data);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        fetchTrips();
    }, []);

    return (
        <div className="space-y-8">
            {/* Welcome Section */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        Welcome back, {session?.user?.name?.split(" ")[0] || "Traveler"}! 👋
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Here&apos;s what&apos;s happening with your trips.
                    </p>
                </div>
                <Link href="/trips/new">
                    <Button className="shadow-lg shadow-primary/25">
                        <PlusCircle className="h-4 w-4 mr-2" />
                        New Trip
                    </Button>
                </Link>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-500/15 rounded-lg">
                                <Compass className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{trips.length}</p>
                                <p className="text-sm text-muted-foreground">My Trips</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border-emerald-500/20">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-emerald-500/15 rounded-lg">
                                <Users className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">
                                    {trips.reduce((sum, t) => sum + t._count.members, 0)}
                                </p>
                                <p className="text-sm text-muted-foreground">Travel Buddies</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-violet-500/10 to-violet-500/5 border-violet-500/20">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-violet-500/15 rounded-lg">
                                <Receipt className="h-5 w-5 text-violet-600 dark:text-violet-400" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">
                                    {trips.reduce((sum, t) => sum + t._count.expenses, 0)}
                                </p>
                                <p className="text-sm text-muted-foreground">Expenses Tracked</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* My Trips */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold">My Trips</h2>
                    <Link href="/trips">
                        <Button variant="ghost" size="sm">
                            Discover More <ArrowRight className="h-4 w-4 ml-1" />
                        </Button>
                    </Link>
                </div>

                {loading ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[1, 2, 3].map((i) => (
                            <Card key={i} className="overflow-hidden">
                                <Skeleton className="h-40 w-full rounded-none" />
                                <CardContent className="p-4 space-y-2">
                                    <Skeleton className="h-5 w-3/4" />
                                    <Skeleton className="h-4 w-1/2" />
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : trips.length === 0 ? (
                    <Card className="border-dashed">
                        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                            <div className="p-4 bg-primary/10 rounded-full mb-4">
                                <Compass className="h-8 w-8 text-primary" />
                            </div>
                            <h3 className="text-lg font-semibold mb-2">No trips yet</h3>
                            <p className="text-muted-foreground mb-4 max-w-sm">
                                Create your first trip or discover public trips from fellow travelers.
                            </p>
                            <div className="flex gap-3">
                                <Link href="/trips/new">
                                    <Button>
                                        <PlusCircle className="h-4 w-4 mr-2" />
                                        Create Trip
                                    </Button>
                                </Link>
                                <Link href="/trips">
                                    <Button variant="outline">Discover Trips</Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {trips.map((trip) => (
                            <Link key={trip.id} href={`/trips/${trip.id}`}>
                                <Card className="overflow-hidden group cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5">
                                    <div className="h-40 bg-gradient-to-br from-blue-500/20 via-violet-500/20 to-pink-500/20 flex items-center justify-center">
                                        <MapPin className="h-12 w-12 text-primary/40 group-hover:scale-110 transition-transform" />
                                    </div>
                                    <CardContent className="p-4">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <h3 className="font-semibold truncate group-hover:text-primary transition-colors">
                                                    {trip.title}
                                                </h3>
                                                {trip.destination && (
                                                    <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
                                                        <MapPin className="h-3 w-3" />
                                                        {trip.destination}
                                                    </p>
                                                )}
                                            </div>
                                            <Badge variant={trip.visibility === "PUBLIC" ? "default" : "secondary"} className="shrink-0">
                                                {trip.visibility}
                                            </Badge>
                                        </div>
                                        <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                                            <span className="flex items-center gap-1">
                                                <Users className="h-3 w-3" />
                                                {trip._count.members}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Receipt className="h-3 w-3" />
                                                {trip._count.expenses}
                                            </span>
                                            {trip.startDate && (
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="h-3 w-3" />
                                                    {formatDate(trip.startDate)}
                                                </span>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
