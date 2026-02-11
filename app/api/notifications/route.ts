import { db } from "@/lib/db";
import { requireAuth, errorResponse, successResponse } from "@/lib/api-helpers";
import { NextRequest } from "next/server";

// GET /api/notifications
export async function GET(req: NextRequest) {
    try {
        const { userId } = await requireAuth();
        const { searchParams } = new URL(req.url);
        const unreadOnly = searchParams.get("unread") === "true";

        const where: Record<string, unknown> = { userId };
        if (unreadOnly) where.isRead = false;

        const notifications = await db.notification.findMany({
            where,
            orderBy: { createdAt: "desc" },
            take: 50,
        });

        const unreadCount = await db.notification.count({
            where: { userId, isRead: false },
        });

        return successResponse({ notifications, unreadCount });
    } catch (error) {
        return errorResponse(error);
    }
}

// PUT /api/notifications - Mark as read
export async function PUT(req: NextRequest) {
    try {
        const { userId } = await requireAuth();
        const body = await req.json();
        const { ids, markAll } = body;

        if (markAll) {
            await db.notification.updateMany({
                where: { userId, isRead: false },
                data: { isRead: true },
            });
        } else if (ids?.length) {
            await db.notification.updateMany({
                where: { id: { in: ids }, userId },
                data: { isRead: true },
            });
        }

        return successResponse({ message: "Notifications updated" });
    } catch (error) {
        return errorResponse(error, 400);
    }
}
