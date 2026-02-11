import { db } from "@/lib/db";
import { requireAdmin, errorResponse, successResponse } from "@/lib/api-helpers";
import { NextRequest } from "next/server";

// GET /api/admin/users
export async function GET(req: NextRequest) {
    try {
        await requireAdmin();
        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "20");
        const search = searchParams.get("search") || "";

        const where: Record<string, unknown> = {};
        if (search) {
            where.OR = [
                { name: { contains: search } },
                { email: { contains: search } },
            ];
        }

        const [users, total] = await Promise.all([
            db.user.findMany({
                where,
                select: {
                    id: true, name: true, email: true, image: true,
                    role: true, isSuspended: true, createdAt: true,
                    _count: { select: { organizedTrips: true, blogs: true } },
                },
                orderBy: { createdAt: "desc" },
                skip: (page - 1) * limit,
                take: limit,
            }),
            db.user.count({ where }),
        ]);

        return successResponse({
            users,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
        });
    } catch (error) {
        return errorResponse(error);
    }
}

// PUT /api/admin/users - Suspend/unsuspend user
export async function PUT(req: NextRequest) {
    try {
        await requireAdmin();
        const body = await req.json();
        const { userId, isSuspended } = body;

        const user = await db.user.update({
            where: { id: userId },
            data: { isSuspended },
            select: { id: true, name: true, email: true, isSuspended: true },
        });

        return successResponse(user);
    } catch (error) {
        return errorResponse(error, 400);
    }
}
