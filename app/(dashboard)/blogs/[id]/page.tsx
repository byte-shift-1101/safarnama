"use client";

import { useEffect, useState, use } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, getInitials } from "@/lib/utils";
import { ArrowLeft, Calendar, MapPin, Flag } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

interface BlogDetail {
    id: string;
    title: string;
    content: string;
    tags: string | null;
    isFlagged: boolean;
    createdAt: string;
    author: { id: string; name: string | null; image: string | null; bio: string | null };
    trip: { id: string; title: string; destination: string | null } | null;
}

export default function BlogDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [blog, setBlog] = useState<BlogDetail | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchBlog() {
            try {
                const res = await fetch(`/api/blogs/${id}`);
                if (res.ok) setBlog(await res.json());
            } finally {
                setLoading(false);
            }
        }
        fetchBlog();
    }, [id]);

    if (loading) {
        return (
            <div className="max-w-3xl mx-auto space-y-4">
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-64 w-full" />
            </div>
        );
    }

    if (!blog) {
        return (
            <div className="text-center py-20">
                <h2 className="text-2xl font-bold mb-2">Blog not found</h2>
                <Link href="/blogs"><Button variant="outline">Back to Blogs</Button></Link>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto">
            <Link href="/blogs" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 mb-6">
                <ArrowLeft className="h-3.5 w-3.5" /> Back to blogs
            </Link>

            <article className="space-y-6">
                <div>
                    <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">{blog.title}</h1>

                    <div className="flex items-center gap-4 flex-wrap">
                        <div className="flex items-center gap-2">
                            <Avatar className="h-10 w-10">
                                <AvatarFallback>{getInitials(blog.author.name || "U")}</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="text-sm font-medium">{blog.author.name}</p>
                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                    <Calendar className="h-3 w-3" /> {formatDate(blog.createdAt)}
                                </p>
                            </div>
                        </div>
                        {blog.trip && (
                            <Link href={`/trips/${blog.trip.id}`}>
                                <Badge variant="secondary" className="cursor-pointer hover:bg-secondary/80">
                                    <MapPin className="h-3 w-3 mr-1" /> {blog.trip.title}
                                </Badge>
                            </Link>
                        )}
                    </div>

                    {blog.tags && (
                        <div className="flex flex-wrap gap-1.5 mt-4">
                            {blog.tags.split(",").map((tag) => (
                                <Badge key={tag} variant="outline" className="text-xs">{tag.trim()}</Badge>
                            ))}
                        </div>
                    )}
                </div>

                <Separator />

                <div className="prose prose-slate dark:prose-invert max-w-none">
                    {blog.content.split("\n").map((paragraph, i) => (
                        <p key={i} className="text-[15px] leading-relaxed text-foreground/90 mb-4">{paragraph}</p>
                    ))}
                </div>
            </article>
        </div>
    );
}
