import { db } from "@/lib/db";
import { requireAdmin, errorResponse, successResponse } from "@/lib/api-helpers";
import { NextRequest } from "next/server";

// GET /api/admin/blogs - Flagged blogs
export async function GET(req: NextRequest) {
    try {
        await requireAdmin();
        const blogs = await db.blog.findMany({
            where: { isFlagged: true },
            include: {
                author: { select: { id: true, name: true, email: true } },
                trip: { select: { id: true, title: true } },
            },
            orderBy: { createdAt: "desc" },
        });
        return successResponse(blogs);
    } catch (error) {
        return errorResponse(error);
    }
}

// PUT /api/admin/blogs - Moderate blog
export async function PUT(req: NextRequest) {
    try {
        await requireAdmin();
        const body = await req.json();
        const { blogId, action } = body; // action: "approve" | "remove"

        if (action === "remove") {
            await db.blog.delete({ where: { id: blogId } });
            return successResponse({ message: "Blog removed" });
        }

        const blog = await db.blog.update({
            where: { id: blogId },
            data: { isFlagged: false },
        });

        return successResponse(blog);
    } catch (error) {
        return errorResponse(error, 400);
    }
}
