"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { PenLine, Loader2, Tag } from "lucide-react";

export default function NewBlogPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({ title: "", content: "", tags: "" });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch("/api/blogs", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            if (!res.ok) {
                const data = await res.json();
                toast.error(data.error || "Failed to publish");
                return;
            }
            const blog = await res.json();
            toast.success("Blog published! 📝");
            router.push(`/blogs/${blog.id}`);
        } catch {
            toast.error("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto">
            <div className="mb-6">
                <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                    <PenLine className="h-8 w-8 text-primary" />
                    Write a Blog
                </h1>
                <p className="text-muted-foreground mt-1">Share your travel experiences, tips, and stories.</p>
            </div>

            <Card>
                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-6 pt-6">
                        <div className="space-y-2">
                            <Label htmlFor="title">Title *</Label>
                            <Input
                                id="title"
                                placeholder="e.g., My Amazing Trek to Triund"
                                value={form.title}
                                onChange={(e) => setForm({ ...form, title: e.target.value })}
                                required
                                className="text-lg"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="content">Content *</Label>
                            <Textarea
                                id="content"
                                placeholder="Write your travel story here... Share your experience, logistics, tips, recommendations..."
                                value={form.content}
                                onChange={(e) => setForm({ ...form, content: e.target.value })}
                                required
                                minLength={10}
                                className="min-h-[350px] text-[15px] leading-relaxed"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="tags">
                                <Tag className="h-3.5 w-3.5 inline mr-1" />
                                Tags (comma-separated)
                            </Label>
                            <Input
                                id="tags"
                                placeholder="e.g., hiking, budget, solo-travel"
                                value={form.tags}
                                onChange={(e) => setForm({ ...form, tags: e.target.value })}
                            />
                        </div>
                    </CardContent>

                    <div className="p-6 pt-0">
                        <Button type="submit" className="w-full shadow-lg shadow-primary/25" disabled={loading}>
                            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <PenLine className="h-4 w-4 mr-2" />}
                            Publish Blog
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
}
