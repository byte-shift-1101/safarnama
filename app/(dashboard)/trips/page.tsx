"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/utils";
import { MapPin, Users, Search, Calendar, Compass } from "lucide-react";

interface Trip {
    id: string;
    title: string;
    description: string | null;
    destination: string | null;
    visibility: string;
    startDate: string | null;
    maxParticipants: number;
    organizer: { id: string; name: string | null; image: string | null };
    _count: { members: number };
}

export default function TripsDiscoverPage() {
    const [trips, setTrips] = useState<Trip[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    useEffect(() => {
        const fetchTrips = async () => {
            setLoading(true);
            try {
                const params = new URLSearchParams({
                    page: page.toString(),
                    limit: "12",
                    visibility: "PUBLIC",
                });
                if (search) params.set("search", search);
                const res = await fetch(`/api/trips?${params}`);
                if (res.ok) {
                    const data = await res.json();
                    setTrips(data.trips);
                    setTotalPages(data.pagination.totalPages);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        const debounce = setTimeout(fetchTrips, 300);
        return () => clearTimeout(debounce);
    }, [search, page]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                        <Compass className="h-8 w-8 text-primary" />
                        Discover Trips
                    </h1>
                    <p className="text-muted-foreground mt-1">Find and join public trips from travelers around the world.</p>
                </div>
                <Link href="/trips/new">
                    <Button className="shadow-lg shadow-primary/25">Create Trip</Button>
                </Link>
            </div>

            {/* Search */}
            <div className="relative max-w-md">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Search trips by title, destination..."
                    className="pl-10"
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                />
            </div>

            {/* Trip Grid */}
            {loading ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <Card key={i} className="overflow-hidden">
                            <Skeleton className="h-44 w-full rounded-none" />
                            <CardContent className="p-4 space-y-2">
                                <Skeleton className="h-5 w-3/4" />
                                <Skeleton className="h-4 w-1/2" />
                                <Skeleton className="h-4 w-2/3" />
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : trips.length === 0 ? (
                <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                        <Compass className="h-12 w-12 text-muted-foreground/50 mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No trips found</h3>
                        <p className="text-muted-foreground mb-4">
                            {search ? "Try a different search term." : "Be the first to create a public trip!"}
                        </p>
                        <Link href="/trips/new">
                            <Button>Create Trip</Button>
                        </Link>
                    </CardContent>
                </Card>
            ) : (
                <>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {trips.map((trip) => (
                            <Link key={trip.id} href={`/trips/${trip.id}`}>
                                <Card className="overflow-hidden group cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-1 h-full">
                                    <div className="h-44 bg-gradient-to-br from-blue-500/20 via-violet-500/15 to-emerald-500/20 flex items-center justify-center relative">
                                        <MapPin className="h-16 w-16 text-primary/30 group-hover:scale-110 transition-transform" />
                                        <Badge
                                            variant="secondary"
                                            className="absolute top-3 right-3 bg-background/80 backdrop-blur-sm"
                                        >
                                            {trip._count.members}/{trip.maxParticipants}
                                        </Badge>
                                    </div>
                                    <CardContent className="p-5">
                                        <h3 className="font-semibold text-lg group-hover:text-primary transition-colors line-clamp-1">
                                            {trip.title}
                                        </h3>
                                        {trip.destination && (
                                            <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                                                <MapPin className="h-3.5 w-3.5" />
                                                {trip.destination}
                                            </p>
                                        )}
                                        {trip.description && (
                                            <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                                                {trip.description}
                                            </p>
                                        )}
                                        <div className="flex items-center justify-between mt-4 pt-3 border-t">
                                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                                                <Users className="h-3 w-3" />
                                                by {trip.organizer.name}
                                            </span>
                                            {trip.startDate && (
                                                <span className="text-xs text-muted-foreground flex items-center gap-1">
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

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-center gap-2 pt-4">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page <= 1}
                                onClick={() => setPage((p) => p - 1)}
                            >
                                Previous
                            </Button>
                            <span className="text-sm text-muted-foreground px-4">
                                Page {page} of {totalPages}
                            </span>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page >= totalPages}
                                onClick={() => setPage((p) => p + 1)}
                            >
                                Next
                            </Button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
