import { db } from "@/lib/db";
import { tripSchema } from "@/lib/validators";
import {
    requireAuth,
    requireTripOrganizer,
    errorResponse,
    successResponse,
} from "@/lib/api-helpers";
import { NextRequest } from "next/server";

// GET /api/trips/[id]
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const trip = await db.trip.findUnique({
            where: { id },
            include: {
                organizer: {
                    select: { id: true, name: true, image: true, email: true },
                },
                members: {
                    include: {
                        user: {
                            select: { id: true, name: true, image: true, email: true },
                        },
                    },
                    orderBy: { joinedAt: "asc" },
                },
                _count: {
                    select: { members: true, expenses: true, blogs: true, messages: true },
                },
            },
        });

        if (!trip) {
            return errorResponse(new Error("Trip not found"), 404);
        }

        return successResponse(trip);
    } catch (error) {
        return errorResponse(error);
    }
}

// PUT /api/trips/[id]
export async function PUT(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { userId } = await requireAuth();
        const { id } = await params;
        await requireTripOrganizer(id, userId);

        const body = await req.json();
        const data = tripSchema.partial().parse(body);

        const trip = await db.trip.update({
            where: { id },
            data: {
                ...data,
                startDate: data.startDate ? new Date(data.startDate) : undefined,
                endDate: data.endDate ? new Date(data.endDate) : undefined,
            },
        });

        return successResponse(trip);
    } catch (error) {
        return errorResponse(error, 400);
    }
}

// DELETE /api/trips/[id]
export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { userId } = await requireAuth();
        const { id } = await params;
        await requireTripOrganizer(id, userId);

        await db.trip.delete({ where: { id } });

        return successResponse({ message: "Trip deleted" });
    } catch (error) {
        return errorResponse(error, 400);
    }
}
