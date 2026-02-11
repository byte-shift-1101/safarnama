import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function getSession() {
    return await auth();
}

export async function requireAuth() {
    const session = await getSession();
    if (!session?.user?.id) {
        throw new Error("Unauthorized");
    }
    return { session, userId: session.user.id as string };
}

export async function requireAdmin() {
    const { session, userId } = await requireAuth();
    if ((session.user as { role?: string }).role !== "ADMIN") {
        throw new Error("Forbidden");
    }
    return { session, userId };
}

export async function requireTripMember(tripId: string, userId: string) {
    const member = await db.tripMember.findUnique({
        where: {
            tripId_userId: { tripId, userId },
        },
    });
    if (!member || member.status !== "APPROVED") {
        throw new Error("Not a trip member");
    }
    return member;
}

export async function requireTripOrganizer(tripId: string, userId: string) {
    const trip = await db.trip.findUnique({
        where: { id: tripId },
    });
    if (!trip || trip.organizerId !== userId) {
        throw new Error("Not the trip organizer");
    }
    return trip;
}

export function errorResponse(error: unknown, status: number = 500) {
    const message =
        error instanceof Error ? error.message : "An error occurred";
    return NextResponse.json({ error: message }, { status });
}

export function successResponse(data: unknown, status: number = 200) {
    return NextResponse.json(data, { status });
}
