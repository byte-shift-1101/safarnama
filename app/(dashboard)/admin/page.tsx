"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";
import {
    Shield, Users, MapPin, BookOpen, Receipt,
    AlertTriangle, UserX, UserCheck, Loader2,
} from "lucide-react";

interface Stats {
    users: number;
    trips: number;
    blogs: number;
    expenses: number;
    flaggedBlogs: number;
    suspendedUsers: number;
    recentUsers: Array<{ id: string; name: string | null; email: string; createdAt: string }>;
}

interface AdminUser {
    id: string;
    name: string | null;
    email: string;
    role: string;
    isSuspended: boolean;
    createdAt: string;
    _count: { organizedTrips: number; blogs: number };
}

export default function AdminPage() {
    const { data: session } = useSession();
    const [stats, setStats] = useState<Stats | null>(null);
    const [users, setUsers] = useState<AdminUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    const isAdmin = (session?.user as { role?: string })?.role === "ADMIN";

    useEffect(() => {
        if (isAdmin) {
            Promise.all([
                fetch("/api/admin/stats").then((r) => r.json()),
                fetch("/api/admin/users").then((r) => r.json()),
            ]).then(([statsData, usersData]) => {
                setStats(statsData);
                setUsers(usersData.users || []);
            }).finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, [isAdmin]);

    async function toggleSuspend(userId: string, suspend: boolean) {
        setActionLoading(userId);
        try {
            const res = await fetch("/api/admin/users", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId, isSuspended: suspend }),
            });
            if (res.ok) {
                toast.success(suspend ? "User suspended" : "User unsuspended");
                setUsers(users.map((u) => u.id === userId ? { ...u, isSuspended: suspend } : u));
            }
        } finally {
            setActionLoading(null);
        }
    }

    if (!isAdmin) {
        return (
            <div className="text-center py-20">
                <Shield className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
                <p className="text-muted-foreground">You need admin privileges to view this page.</p>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-8 w-48" />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28" />)}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                    <Shield className="h-8 w-8 text-primary" />
                    Admin Panel
                </h1>
                <p className="text-muted-foreground mt-1">Platform overview and management.</p>
            </div>

            {/* Stats Grid */}
            {stats && (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {[
                        { label: "Users", value: stats.users, icon: Users, color: "blue" },
                        { label: "Trips", value: stats.trips, icon: MapPin, color: "emerald" },
                        { label: "Blogs", value: stats.blogs, icon: BookOpen, color: "violet" },
                        { label: "Expenses", value: stats.expenses, icon: Receipt, color: "amber" },
                        { label: "Flagged", value: stats.flaggedBlogs, icon: AlertTriangle, color: "red" },
                        { label: "Suspended", value: stats.suspendedUsers, icon: UserX, color: "slate" },
                    ].map((stat) => {
                        const Icon = stat.icon;
                        return (
                            <Card key={stat.label}>
                                <CardContent className="p-4 text-center">
                                    <Icon className={`h-5 w-5 mx-auto mb-2 text-${stat.color}-500`} />
                                    <p className="text-2xl font-bold">{stat.value}</p>
                                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}

            {/* Users Table */}
            <Card>
                <CardHeader>
                    <CardTitle>User Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b">
                                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">User</th>
                                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">Role</th>
                                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">Trips</th>
                                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">Blogs</th>
                                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">Status</th>
                                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">Joined</th>
                                    <th className="text-right py-3 px-2 font-medium text-muted-foreground">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((user) => (
                                    <tr key={user.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                                        <td className="py-3 px-2">
                                            <p className="font-medium">{user.name}</p>
                                            <p className="text-xs text-muted-foreground">{user.email}</p>
                                        </td>
                                        <td className="py-3 px-2">
                                            <Badge variant={user.role === "ADMIN" ? "default" : "secondary"} className="text-xs">
                                                {user.role}
                                            </Badge>
                                        </td>
                                        <td className="py-3 px-2">{user._count.organizedTrips}</td>
                                        <td className="py-3 px-2">{user._count.blogs}</td>
                                        <td className="py-3 px-2">
                                            <Badge variant={user.isSuspended ? "destructive" : "success"} className="text-xs">
                                                {user.isSuspended ? "Suspended" : "Active"}
                                            </Badge>
                                        </td>
                                        <td className="py-3 px-2 text-muted-foreground">{formatDate(user.createdAt)}</td>
                                        <td className="py-3 px-2 text-right">
                                            <Button
                                                size="sm"
                                                variant={user.isSuspended ? "outline" : "destructive"}
                                                onClick={() => toggleSuspend(user.id, !user.isSuspended)}
                                                disabled={actionLoading === user.id}
                                            >
                                                {actionLoading === user.id ? (
                                                    <Loader2 className="h-3 w-3 animate-spin" />
                                                ) : user.isSuspended ? (
                                                    <><UserCheck className="h-3 w-3 mr-1" /> Unsuspend</>
                                                ) : (
                                                    <><UserX className="h-3 w-3 mr-1" /> Suspend</>
                                                )}
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
