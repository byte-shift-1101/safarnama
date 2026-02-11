import { db } from "@/lib/db";
import { requireAuth, errorResponse, successResponse } from "@/lib/api-helpers";

// GET /api/user/trips - Get current user's trips
export async function GET() {
    try {
        const { userId } = await requireAuth();
        const memberships = await db.tripMember.findMany({
            where: { userId, status: "APPROVED" },
            include: {
                trip: {
                    include: {
                        organizer: { select: { id: true, name: true, image: true } },
                        _count: { select: { members: true, expenses: true } },
                    },
                },
            },
            orderBy: { joinedAt: "desc" },
        });

        const trips = memberships.map((m) => m.trip);
        return successResponse(trips);
    } catch (error) {
        return errorResponse(error);
    }
}
