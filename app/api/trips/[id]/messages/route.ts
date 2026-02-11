import { db } from "@/lib/db";
import { messageSchema } from "@/lib/validators";
import {
    requireAuth,
    requireTripMember,
    errorResponse,
    successResponse,
} from "@/lib/api-helpers";
import { NextRequest } from "next/server";

// GET /api/trips/[id]/messages
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { userId } = await requireAuth();
        const { id } = await params;
        await requireTripMember(id, userId);

        const { searchParams } = new URL(req.url);
        const cursor = searchParams.get("cursor");
        const limit = parseInt(searchParams.get("limit") || "50");

        const messages = await db.message.findMany({
            where: { tripId: id },
            include: {
                sender: { select: { id: true, name: true, image: true } },
            },
            orderBy: { createdAt: "desc" },
            take: limit,
            ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
        });

        return successResponse({
            messages: messages.reverse(),
            nextCursor: messages.length === limit ? messages[0]?.id : null,
        });
    } catch (error) {
        return errorResponse(error);
    }
}

// POST /api/trips/[id]/messages
export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { userId } = await requireAuth();
        const { id } = await params;
        await requireTripMember(id, userId);

        const body = await req.json();
        const data = messageSchema.parse(body);

        const message = await db.message.create({
            data: {
                content: data.content,
                type: data.type,
                tripId: id,
                senderId: userId,
            },
            include: {
                sender: { select: { id: true, name: true, image: true } },
            },
        });

        return successResponse(message, 201);
    } catch (error) {
        return errorResponse(error, 400);
    }
}
