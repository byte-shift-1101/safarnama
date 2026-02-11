import { db } from "@/lib/db";
import {
    requireAuth,
    requireTripOrganizer,
    errorResponse,
    successResponse,
} from "@/lib/api-helpers";
import { NextRequest } from "next/server";

// GET /api/trips/[id]/members
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const members = await db.tripMember.findMany({
            where: { tripId: id },
            include: {
                user: {
                    select: { id: true, name: true, image: true, email: true },
                },
            },
            orderBy: { joinedAt: "asc" },
        });
        return successResponse(members);
    } catch (error) {
        return errorResponse(error);
    }
}

// POST /api/trips/[id]/members - Join trip
export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { userId } = await requireAuth();
        const { id } = await params;

        const trip = await db.trip.findUnique({
            where: { id },
            include: { _count: { select: { members: true } } },
        });

        if (!trip) return errorResponse(new Error("Trip not found"), 404);

        if (trip._count.members >= trip.maxParticipants) {
            return errorResponse(new Error("Trip is full"), 400);
        }

        const existing = await db.tripMember.findUnique({
            where: { tripId_userId: { tripId: id, userId } },
        });

        if (existing) {
            return errorResponse(new Error("Already a member or pending"), 400);
        }

        const member = await db.tripMember.create({
            data: {
                tripId: id,
                userId,
                status: trip.visibility === "PUBLIC" ? "APPROVED" : "PENDING",
            },
            include: {
                user: {
                    select: { id: true, name: true, image: true },
                },
            },
        });

        return successResponse(member, 201);
    } catch (error) {
        return errorResponse(error, 400);
    }
}

// PUT /api/trips/[id]/members - Approve/Reject member
export async function PUT(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { userId } = await requireAuth();
        const { id } = await params;
        await requireTripOrganizer(id, userId);

        const body = await req.json();
        const { userId: targetUserId, status } = body;

        if (!["APPROVED", "REJECTED"].includes(status)) {
            return errorResponse(new Error("Invalid status"), 400);
        }

        if (status === "REJECTED") {
            await db.tripMember.delete({
                where: { tripId_userId: { tripId: id, userId: targetUserId } },
            });
            return successResponse({ message: "Member removed" });
        }

        const member = await db.tripMember.update({
            where: { tripId_userId: { tripId: id, userId: targetUserId } },
            data: { status },
        });

        return successResponse(member);
    } catch (error) {
        return errorResponse(error, 400);
    }
}

// DELETE /api/trips/[id]/members - Leave trip
export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { userId } = await requireAuth();
        const { id } = await params;

        await db.tripMember.delete({
            where: {
                tripId_userId: { tripId: id, userId },
            },
        });

        return successResponse({ message: "Left trip" });
    } catch (error) {
        return errorResponse(error, 400);
    }
}
