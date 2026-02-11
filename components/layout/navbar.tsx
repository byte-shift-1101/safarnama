"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import {
    Compass,
    LogOut,
    Moon,
    Sun,
    Menu,
    X,
    LayoutDashboard,
} from "lucide-react";
import { useState } from "react";

export function Navbar() {
    const { data: session } = useSession();
    const { theme, setTheme } = useTheme();
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-white font-bold text-lg shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-shadow">
                        S
                    </div>
                    <span className="text-xl font-bold tracking-tight hidden sm:inline">
                        Safar<span className="text-primary">nama</span>
                    </span>
                </Link>

                {/* Desktop nav */}
                <nav className="hidden md:flex items-center gap-1">
                    <Link href="/trips">
                        <Button variant="ghost" size="sm" className="gap-2">
                            <Compass className="h-4 w-4" />
                            Discover
                        </Button>
                    </Link>
                    <Link href="/blogs">
                        <Button variant="ghost" size="sm">
                            Blogs
                        </Button>
                    </Link>

                    {session ? (
                        <>
                            <Link href="/dashboard">
                                <Button variant="ghost" size="sm" className="gap-2">
                                    <LayoutDashboard className="h-4 w-4" />
                                    Dashboard
                                </Button>
                            </Link>
                            <div className="ml-2 flex items-center gap-2">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                                >
                                    <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                                    <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                                </Button>
                                <Link href="/profile">
                                    <Avatar className="h-8 w-8 cursor-pointer ring-2 ring-primary/20 hover:ring-primary/50 transition-all">
                                        <AvatarFallback className="text-xs">
                                            {getInitials(session.user?.name || "U")}
                                        </AvatarFallback>
                                    </Avatar>
                                </Link>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => signOut({ callbackUrl: "/" })}
                                >
                                    <LogOut className="h-4 w-4" />
                                </Button>
                            </div>
                        </>
                    ) : (
                        <div className="ml-2 flex items-center gap-2">
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                            >
                                <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                                <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                            </Button>
                            <Link href="/login">
                                <Button variant="ghost" size="sm">Log in</Button>
                            </Link>
                            <Link href="/register">
                                <Button size="sm" className="shadow-lg shadow-primary/25">Get Started</Button>
                            </Link>
                        </div>
                    )}
                </nav>

                {/* Mobile hamburger */}
                <Button
                    variant="ghost"
                    size="icon"
                    className="md:hidden"
                    onClick={() => setMobileOpen(!mobileOpen)}
                >
                    {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </Button>
            </div>

            {/* Mobile nav */}
            {mobileOpen && (
                <div className="md:hidden border-t bg-background/95 backdrop-blur-md p-4 space-y-2 animate-fade-in">
                    <Link href="/trips" onClick={() => setMobileOpen(false)}>
                        <Button variant="ghost" className="w-full justify-start gap-2">
                            <Compass className="h-4 w-4" /> Discover Trips
                        </Button>
                    </Link>
                    <Link href="/blogs" onClick={() => setMobileOpen(false)}>
                        <Button variant="ghost" className="w-full justify-start">Blogs</Button>
                    </Link>
                    {session ? (
                        <>
                            <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                                <Button variant="ghost" className="w-full justify-start gap-2">
                                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                                </Button>
                            </Link>
                            <Button
                                variant="ghost"
                                className="w-full justify-start gap-2"
                                onClick={() => { signOut({ callbackUrl: "/" }); setMobileOpen(false); }}
                            >
                                <LogOut className="h-4 w-4" /> Sign Out
                            </Button>
                        </>
                    ) : (
                        <>
                            <Link href="/login" onClick={() => setMobileOpen(false)}>
                                <Button variant="ghost" className="w-full justify-start">Log in</Button>
                            </Link>
                            <Link href="/register" onClick={() => setMobileOpen(false)}>
                                <Button className="w-full">Get Started</Button>
                            </Link>
                        </>
                    )}
                </div>
            )}
        </header>
    );
}
