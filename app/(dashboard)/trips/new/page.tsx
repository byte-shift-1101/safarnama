"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { MapPin, Loader2, Globe, Lock, CalendarDays } from "lucide-react";

export default function CreateTripPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        title: "",
        description: "",
        destination: "",
        visibility: "PUBLIC",
        maxParticipants: 10,
        startDate: "",
        endDate: "",
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch("/api/trips", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            if (!res.ok) {
                const data = await res.json();
                toast.error(data.error || "Failed to create trip");
                return;
            }
            const trip = await res.json();
            toast.success("Trip created! 🎉");
            router.push(`/trips/${trip.id}`);
        } catch {
            toast.error("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            <div className="mb-6">
                <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                    <MapPin className="h-8 w-8 text-primary" />
                    Create a Trip
                </h1>
                <p className="text-muted-foreground mt-1">Plan your next adventure and invite fellow travelers.</p>
            </div>

            <Card>
                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-6 pt-6">
                        <div className="space-y-2">
                            <Label htmlFor="title">Trip Title *</Label>
                            <Input
                                id="title"
                                placeholder="e.g., Weekend in Shimla"
                                value={form.title}
                                onChange={(e) => setForm({ ...form, title: e.target.value })}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="destination">Destination</Label>
                            <div className="relative">
                                <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                <Input
                                    id="destination"
                                    placeholder="e.g., Shimla, Himachal Pradesh"
                                    className="pl-10"
                                    value={form.destination}
                                    onChange={(e) => setForm({ ...form, destination: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                placeholder="Tell travelers what this trip is about..."
                                value={form.description}
                                onChange={(e) => setForm({ ...form, description: e.target.value })}
                                className="min-h-[120px]"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="startDate">
                                    <CalendarDays className="h-3.5 w-3.5 inline mr-1" />
                                    Start Date
                                </Label>
                                <Input
                                    id="startDate"
                                    type="date"
                                    value={form.startDate}
                                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="endDate">
                                    <CalendarDays className="h-3.5 w-3.5 inline mr-1" />
                                    End Date
                                </Label>
                                <Input
                                    id="endDate"
                                    type="date"
                                    value={form.endDate}
                                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Visibility</Label>
                                <div className="flex gap-2">
                                    <Button
                                        type="button"
                                        variant={form.visibility === "PUBLIC" ? "default" : "outline"}
                                        size="sm"
                                        className="flex-1 gap-1"
                                        onClick={() => setForm({ ...form, visibility: "PUBLIC" })}
                                    >
                                        <Globe className="h-3.5 w-3.5" /> Public
                                    </Button>
                                    <Button
                                        type="button"
                                        variant={form.visibility === "PRIVATE" ? "default" : "outline"}
                                        size="sm"
                                        className="flex-1 gap-1"
                                        onClick={() => setForm({ ...form, visibility: "PRIVATE" })}
                                    >
                                        <Lock className="h-3.5 w-3.5" /> Private
                                    </Button>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="maxParticipants">Max Participants</Label>
                                <Input
                                    id="maxParticipants"
                                    type="number"
                                    min={2}
                                    max={100}
                                    value={form.maxParticipants}
                                    onChange={(e) => setForm({ ...form, maxParticipants: parseInt(e.target.value) })}
                                />
                            </div>
                        </div>
                    </CardContent>

                    <div className="p-6 pt-0">
                        <Button type="submit" className="w-full shadow-lg shadow-primary/25" disabled={loading}>
                            {loading ? (
                                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                            ) : (
                                <MapPin className="h-4 w-4 mr-2" />
                            )}
                            Create Trip
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
}
