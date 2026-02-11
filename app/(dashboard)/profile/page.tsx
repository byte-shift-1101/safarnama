"use client";

import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { getInitials, formatDate } from "@/lib/utils";
import { User, Mail, Calendar, Shield } from "lucide-react";

export default function ProfilePage() {
    const { data: session } = useSession();

    if (!session?.user) {
        return (
            <div className="text-center py-20 text-muted-foreground">
                Please log in to view your profile.
            </div>
        );
    }

    const user = session.user;
    const role = (user as { role?: string }).role || "USER";

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                <User className="h-8 w-8 text-primary" />
                My Profile
            </h1>

            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-col sm:flex-row items-center gap-6">
                        <Avatar className="h-24 w-24">
                            <AvatarFallback className="text-2xl bg-gradient-to-br from-primary/20 to-primary/10">
                                {getInitials(user.name || "User")}
                            </AvatarFallback>
                        </Avatar>
                        <div className="text-center sm:text-left">
                            <h2 className="text-2xl font-bold">{user.name}</h2>
                            <p className="text-muted-foreground flex items-center gap-1 justify-center sm:justify-start mt-1">
                                <Mail className="h-4 w-4" /> {user.email}
                            </p>
                            <div className="flex items-center gap-2 mt-3 justify-center sm:justify-start">
                                <Badge variant={role === "ADMIN" ? "default" : "secondary"}>
                                    <Shield className="h-3 w-3 mr-1" /> {role}
                                </Badge>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Account Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between py-2">
                        <span className="text-sm text-muted-foreground">Name</span>
                        <span className="text-sm font-medium">{user.name}</span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between py-2">
                        <span className="text-sm text-muted-foreground">Email</span>
                        <span className="text-sm font-medium">{user.email}</span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between py-2">
                        <span className="text-sm text-muted-foreground">Role</span>
                        <Badge variant="outline">{role}</Badge>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
