"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatDate, getInitials } from "@/lib/utils";
import { BookOpen, Search, PenLine, MapPin } from "lucide-react";

interface Blog {
    id: string;
    title: string;
    content: string;
    tags: string | null;
    createdAt: string;
    author: { id: string; name: string | null; image: string | null };
    trip: { id: string; title: string; destination: string | null } | null;
}

export default function BlogsPage() {
    const [blogs, setBlogs] = useState<Blog[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    useEffect(() => {
        const fetchBlogs = async () => {
            setLoading(true);
            try {
                const params = new URLSearchParams({ limit: "12" });
                if (search) params.set("search", search);
                const res = await fetch(`/api/blogs?${params}`);
                if (res.ok) {
                    const data = await res.json();
                    setBlogs(data.blogs);
                }
            } finally {
                setLoading(false);
            }
        };
        const debounce = setTimeout(fetchBlogs, 300);
        return () => clearTimeout(debounce);
    }, [search]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                        <BookOpen className="h-8 w-8 text-primary" />
                        Travel Blogs
                    </h1>
                    <p className="text-muted-foreground mt-1">Stories, tips, and experiences from fellow travelers.</p>
                </div>
                <Link href="/blogs/new">
                    <Button className="shadow-lg shadow-primary/25">
                        <PenLine className="h-4 w-4 mr-2" /> Write a Blog
                    </Button>
                </Link>
            </div>

            <div className="relative max-w-md">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Search blogs..."
                    className="pl-10"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {loading ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <Card key={i}>
                            <CardContent className="p-5 space-y-3">
                                <Skeleton className="h-5 w-3/4" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-2/3" />
                                <Skeleton className="h-8 w-32" />
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : blogs.length === 0 ? (
                <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                        <BookOpen className="h-12 w-12 text-muted-foreground/50 mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No blogs yet</h3>
                        <p className="text-muted-foreground mb-4">Be the first to share your travel story!</p>
                        <Link href="/blogs/new"><Button>Write a Blog</Button></Link>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {blogs.map((blog) => (
                        <Link key={blog.id} href={`/blogs/${blog.id}`}>
                            <Card className="h-full group cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                                <CardContent className="p-5 flex flex-col h-full">
                                    <h3 className="font-semibold text-lg group-hover:text-primary transition-colors line-clamp-2 mb-2">
                                        {blog.title}
                                    </h3>
                                    <p className="text-sm text-muted-foreground line-clamp-3 mb-4 flex-1">
                                        {blog.content.slice(0, 150)}...
                                    </p>
                                    {blog.trip && (
                                        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-3">
                                            <MapPin className="h-3 w-3" />
                                            {blog.trip.title}
                                        </div>
                                    )}
                                    {blog.tags && (
                                        <div className="flex flex-wrap gap-1 mb-3">
                                            {blog.tags.split(",").slice(0, 3).map((tag) => (
                                                <Badge key={tag} variant="secondary" className="text-xs">{tag.trim()}</Badge>
                                            ))}
                                        </div>
                                    )}
                                    <div className="flex items-center gap-2 pt-3 border-t mt-auto">
                                        <Avatar className="h-6 w-6">
                                            <AvatarFallback className="text-[10px]">
                                                {getInitials(blog.author.name || "U")}
                                            </AvatarFallback>
                                        </Avatar>
                                        <span className="text-xs text-muted-foreground">{blog.author.name}</span>
                                        <span className="text-xs text-muted-foreground ml-auto">{formatDate(blog.createdAt)}</span>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
