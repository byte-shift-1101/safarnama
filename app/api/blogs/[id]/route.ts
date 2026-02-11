import { db } from "@/lib/db";
import { blogSchema } from "@/lib/validators";
import {
    requireAuth,
    errorResponse,
    successResponse,
} from "@/lib/api-helpers";
import { NextRequest } from "next/server";

// GET /api/blogs/[id]
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const blog = await db.blog.findUnique({
            where: { id },
            include: {
                author: { select: { id: true, name: true, image: true, bio: true } },
                trip: { select: { id: true, title: true, destination: true } },
            },
        });

        if (!blog) return errorResponse(new Error("Blog not found"), 404);

        return successResponse(blog);
    } catch (error) {
        return errorResponse(error);
    }
}

// PUT /api/blogs/[id]
export async function PUT(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { userId } = await requireAuth();
        const { id } = await params;

        const existing = await db.blog.findUnique({ where: { id } });
        if (!existing) return errorResponse(new Error("Blog not found"), 404);
        if (existing.authorId !== userId) {
            return errorResponse(new Error("Forbidden"), 403);
        }

        const body = await req.json();
        const data = blogSchema.partial().parse(body);

        const blog = await db.blog.update({
            where: { id },
            data,
        });

        return successResponse(blog);
    } catch (error) {
        return errorResponse(error, 400);
    }
}

// DELETE /api/blogs/[id]
export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { userId } = await requireAuth();
        const { id } = await params;

        const existing = await db.blog.findUnique({ where: { id } });
        if (!existing) return errorResponse(new Error("Blog not found"), 404);
        if (existing.authorId !== userId) {
            return errorResponse(new Error("Forbidden"), 403);
        }

        await db.blog.delete({ where: { id } });

        return successResponse({ message: "Blog deleted" });
    } catch (error) {
        return errorResponse(error, 400);
    }
}
