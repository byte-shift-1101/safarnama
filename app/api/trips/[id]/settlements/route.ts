import { db } from "@/lib/db";
import {
    requireAuth,
    requireTripMember,
    errorResponse,
    successResponse,
} from "@/lib/api-helpers";
import { NextRequest } from "next/server";

// GET /api/trips/[id]/settlements
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const settlements = await db.settlement.findMany({
            where: { tripId: id },
            include: {
                fromUser: { select: { id: true, name: true, image: true } },
                toUser: { select: { id: true, name: true, image: true } },
            },
            orderBy: { createdAt: "desc" },
        });
        return successResponse(settlements);
    } catch (error) {
        return errorResponse(error);
    }
}

// POST /api/trips/[id]/settlements - Settle a debt
export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { userId } = await requireAuth();
        const { id } = await params;
        await requireTripMember(id, userId);

        const body = await req.json();
        const { toUserId, amount } = body;

        const settlement = await db.settlement.create({
            data: {
                tripId: id,
                fromUserId: userId,
                toUserId,
                amount,
                isSettled: true,
            },
            include: {
                fromUser: { select: { id: true, name: true, image: true } },
                toUser: { select: { id: true, name: true, image: true } },
            },
        });

        return successResponse(settlement, 201);
    } catch (error) {
        return errorResponse(error, 400);
    }
}
