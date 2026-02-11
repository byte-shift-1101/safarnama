"use client";

import { useEffect, useState, use } from "react";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { formatDate, formatCurrency, getInitials } from "@/lib/utils";
import {
    MapPin, Users, Receipt, MessageCircle, Calendar, Globe, Lock,
    UserPlus, Send, Loader2, BookOpen, ArrowLeft,
} from "lucide-react";
import Link from "next/link";

interface TripDetail {
    id: string;
    title: string;
    description: string | null;
    destination: string | null;
    visibility: string;
    maxParticipants: number;
    startDate: string | null;
    endDate: string | null;
    organizer: { id: string; name: string | null; image: string | null; email: string | null };
    members: Array<{
        id: string;
        status: string;
        user: { id: string; name: string | null; image: string | null; email: string | null };
    }>;
    _count: { members: number; expenses: number; blogs: number; messages: number };
}

interface Expense {
    id: string;
    title: string;
    amount: number;
    currency: string;
    paidBy: { id: string; name: string | null };
    splits: Array<{ userId: string; shareAmount: number; user: { name: string | null } }>;
    createdAt: string;
}

interface Message {
    id: string;
    content: string;
    createdAt: string;
    sender: { id: string; name: string | null; image: string | null };
}

export default function TripDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const { data: session } = useSession();
    const [trip, setTrip] = useState<TripDetail | null>(null);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);
    const [joining, setJoining] = useState(false);
    const [newMessage, setNewMessage] = useState("");
    const [sendingMessage, setSendingMessage] = useState(false);
    const [newExpense, setNewExpense] = useState({ title: "", amount: "" });
    const [addingExpense, setAddingExpense] = useState(false);

    const isMember = trip?.members.some(
        (m) => m.user.id === session?.user?.id && m.status === "APPROVED"
    );
    const isOrganizer = trip?.organizer.id === session?.user?.id;

    useEffect(() => {
        fetchTrip();
    }, [id]);

    useEffect(() => {
        if (isMember) {
            fetchMessages();
            fetchExpenses();
            const interval = setInterval(fetchMessages, 5000); // poll every 5s
            return () => clearInterval(interval);
        }
    }, [isMember]);

    async function fetchTrip() {
        try {
            const res = await fetch(`/api/trips/${id}`);
            if (res.ok) setTrip(await res.json());
        } finally {
            setLoading(false);
        }
    }

    async function fetchExpenses() {
        const res = await fetch(`/api/trips/${id}/expenses`);
        if (res.ok) {
            const data = await res.json();
            setExpenses(data.expenses);
        }
    }

    async function fetchMessages() {
        const res = await fetch(`/api/trips/${id}/messages`);
        if (res.ok) {
            const data = await res.json();
            setMessages(data.messages);
        }
    }

    async function handleJoin() {
        setJoining(true);
        try {
            const res = await fetch(`/api/trips/${id}/members`, { method: "POST" });
            if (res.ok) {
                toast.success("Joined trip!");
                fetchTrip();
            } else {
                const data = await res.json();
                toast.error(data.error);
            }
        } finally {
            setJoining(false);
        }
    }

    async function handleSendMessage(e: React.FormEvent) {
        e.preventDefault();
        if (!newMessage.trim()) return;
        setSendingMessage(true);
        try {
            const res = await fetch(`/api/trips/${id}/messages`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ content: newMessage }),
            });
            if (res.ok) {
                setNewMessage("");
                fetchMessages();
            }
        } finally {
            setSendingMessage(false);
        }
    }

    async function handleAddExpense(e: React.FormEvent) {
        e.preventDefault();
        if (!newExpense.title || !newExpense.amount) return;
        setAddingExpense(true);
        try {
            const res = await fetch(`/api/trips/${id}/expenses`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title: newExpense.title,
                    amount: parseFloat(newExpense.amount),
                }),
            });
            if (res.ok) {
                toast.success("Expense added!");
                setNewExpense({ title: "", amount: "" });
                fetchExpenses();
            }
        } finally {
            setAddingExpense(false);
        }
    }

    if (loading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-64 w-full rounded-xl" />
            </div>
        );
    }

    if (!trip) {
        return (
            <div className="text-center py-20">
                <h2 className="text-2xl font-bold mb-2">Trip not found</h2>
                <Link href="/trips"><Button variant="outline">Back to Trips</Button></Link>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <Link href="/trips" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 mb-3">
                    <ArrowLeft className="h-3.5 w-3.5" /> Back to trips
                </Link>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">{trip.title}</h1>
                        <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground flex-wrap">
                            {trip.destination && (
                                <span className="flex items-center gap-1">
                                    <MapPin className="h-3.5 w-3.5" /> {trip.destination}
                                </span>
                            )}
                            <Badge variant={trip.visibility === "PUBLIC" ? "default" : "secondary"}>
                                {trip.visibility === "PUBLIC" ? <Globe className="h-3 w-3 mr-1" /> : <Lock className="h-3 w-3 mr-1" />}
                                {trip.visibility}
                            </Badge>
                            {trip.startDate && (
                                <span className="flex items-center gap-1">
                                    <Calendar className="h-3.5 w-3.5" />
                                    {formatDate(trip.startDate)}
                                    {trip.endDate && ` — ${formatDate(trip.endDate)}`}
                                </span>
                            )}
                        </div>
                    </div>
                    {!isMember && session && (
                        <Button onClick={handleJoin} disabled={joining} className="shadow-lg shadow-primary/25">
                            {joining ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <UserPlus className="h-4 w-4 mr-2" />}
                            Join Trip
                        </Button>
                    )}
                </div>
                {trip.description && <p className="text-muted-foreground mt-3">{trip.description}</p>}
            </div>

            {/* Tabs */}
            <Tabs defaultValue="overview" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="expenses" className="gap-1">
                        <Receipt className="h-3.5 w-3.5" /> Expenses
                    </TabsTrigger>
                    <TabsTrigger value="chat" className="gap-1">
                        <MessageCircle className="h-3.5 w-3.5" /> Chat
                    </TabsTrigger>
                </TabsList>

                {/* Overview Tab */}
                <TabsContent value="overview">
                    <div className="grid md:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Users className="h-5 w-5" />
                                    Members ({trip._count.members}/{trip.maxParticipants})
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {trip.members.filter((m) => m.status === "APPROVED").map((member) => (
                                    <div key={member.id} className="flex items-center gap-3">
                                        <Avatar className="h-9 w-9">
                                            <AvatarFallback className="text-xs">
                                                {getInitials(member.user.name || "U")}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium truncate">{member.user.name}</p>
                                            <p className="text-xs text-muted-foreground">{member.user.email}</p>
                                        </div>
                                        {member.user.id === trip.organizer.id && (
                                            <Badge variant="secondary" className="ml-auto text-xs">Organizer</Badge>
                                        )}
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Trip Stats</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="text-center p-4 bg-blue-500/10 rounded-xl">
                                        <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{trip._count.members}</p>
                                        <p className="text-xs text-muted-foreground">Members</p>
                                    </div>
                                    <div className="text-center p-4 bg-emerald-500/10 rounded-xl">
                                        <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{trip._count.expenses}</p>
                                        <p className="text-xs text-muted-foreground">Expenses</p>
                                    </div>
                                    <div className="text-center p-4 bg-violet-500/10 rounded-xl">
                                        <p className="text-2xl font-bold text-violet-600 dark:text-violet-400">{trip._count.messages}</p>
                                        <p className="text-xs text-muted-foreground">Messages</p>
                                    </div>
                                    <div className="text-center p-4 bg-amber-500/10 rounded-xl">
                                        <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{trip._count.blogs}</p>
                                        <p className="text-xs text-muted-foreground">Blogs</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                {/* Expenses Tab */}
                <TabsContent value="expenses">
                    {!isMember ? (
                        <Card className="border-dashed">
                            <CardContent className="py-12 text-center text-muted-foreground">
                                Join this trip to view and add expenses.
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Add Expense</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <form onSubmit={handleAddExpense} className="flex gap-3">
                                        <Input
                                            placeholder="What was it for?"
                                            value={newExpense.title}
                                            onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })}
                                            className="flex-1"
                                        />
                                        <Input
                                            type="number"
                                            placeholder="Amount"
                                            value={newExpense.amount}
                                            onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                                            className="w-32"
                                            step="0.01"
                                        />
                                        <Button type="submit" disabled={addingExpense}>
                                            {addingExpense ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add"}
                                        </Button>
                                    </form>
                                </CardContent>
                            </Card>

                            {expenses.length === 0 ? (
                                <Card className="border-dashed">
                                    <CardContent className="py-12 text-center text-muted-foreground">
                                        <Receipt className="h-10 w-10 mx-auto mb-3 opacity-50" />
                                        No expenses yet. Add one above!
                                    </CardContent>
                                </Card>
                            ) : (
                                <div className="space-y-3">
                                    {expenses.map((expense) => (
                                        <Card key={expense.id}>
                                            <CardContent className="p-4 flex items-center justify-between">
                                                <div>
                                                    <p className="font-medium">{expense.title}</p>
                                                    <p className="text-sm text-muted-foreground">
                                                        Paid by {expense.paidBy.name} · {formatDate(expense.createdAt)}
                                                    </p>
                                                </div>
                                                <p className="text-lg font-bold text-primary">
                                                    {formatCurrency(expense.amount, expense.currency)}
                                                </p>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </TabsContent>

                {/* Chat Tab */}
                <TabsContent value="chat">
                    {!isMember ? (
                        <Card className="border-dashed">
                            <CardContent className="py-12 text-center text-muted-foreground">
                                Join this trip to access the group chat.
                            </CardContent>
                        </Card>
                    ) : (
                        <Card className="overflow-hidden">
                            <div className="h-[450px] flex flex-col">
                                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                    {messages.length === 0 ? (
                                        <div className="flex items-center justify-center h-full text-muted-foreground">
                                            <div className="text-center">
                                                <MessageCircle className="h-10 w-10 mx-auto mb-3 opacity-50" />
                                                <p>No messages yet. Start the conversation!</p>
                                            </div>
                                        </div>
                                    ) : (
                                        messages.map((msg) => {
                                            const isOwn = msg.sender.id === session?.user?.id;
                                            return (
                                                <div key={msg.id} className={`flex gap-2 ${isOwn ? "flex-row-reverse" : ""}`}>
                                                    <Avatar className="h-8 w-8 shrink-0">
                                                        <AvatarFallback className="text-xs">
                                                            {getInitials(msg.sender.name || "U")}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div className={`max-w-[70%] ${isOwn ? "text-right" : ""}`}>
                                                        <p className="text-xs text-muted-foreground mb-1">{msg.sender.name}</p>
                                                        <div className={`rounded-2xl px-4 py-2 text-sm ${isOwn ? "bg-primary text-primary-foreground rounded-tr-sm" : "bg-muted rounded-tl-sm"}`}>
                                                            {msg.content}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                                <Separator />
                                <form onSubmit={handleSendMessage} className="p-3 flex gap-2">
                                    <Input
                                        placeholder="Type a message..."
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        className="flex-1"
                                    />
                                    <Button type="submit" size="icon" disabled={sendingMessage || !newMessage.trim()}>
                                        {sendingMessage ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                                    </Button>
                                </form>
                            </div>
                        </Card>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}
