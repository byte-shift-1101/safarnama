import { db } from "@/lib/db";
import { requireAdmin, errorResponse, successResponse } from "@/lib/api-helpers";

// GET /api/admin/stats
export async function GET() {
    try {
        await requireAdmin();
        const [users, trips, blogs, expenses] = await Promise.all([
            db.user.count(),
            db.trip.count(),
            db.blog.count(),
            db.expense.count(),
        ]);

        const flaggedBlogs = await db.blog.count({ where: { isFlagged: true } });
        const suspendedUsers = await db.user.count({ where: { isSuspended: true } });
        const recentUsers = await db.user.findMany({
            take: 5,
            orderBy: { createdAt: "desc" },
            select: { id: true, name: true, email: true, createdAt: true },
        });

        return successResponse({
            users, trips, blogs, expenses,
            flaggedBlogs, suspendedUsers, recentUsers,
        });
    } catch (error) {
        return errorResponse(error);
    }
}
