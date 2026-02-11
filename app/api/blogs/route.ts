import { db } from "@/lib/db";
import { blogSchema } from "@/lib/validators";
import {
    requireAuth,
    errorResponse,
    successResponse,
} from "@/lib/api-helpers";
import { NextRequest } from "next/server";

// GET /api/blogs - List all public blogs
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "12");
        const search = searchParams.get("search") || "";

        const where: Record<string, unknown> = {
            isPublished: true,
            isFlagged: false,
        };

        if (search) {
            where.OR = [
                { title: { contains: search } },
                { content: { contains: search } },
                { tags: { contains: search } },
            ];
        }

        const [blogs, total] = await Promise.all([
            db.blog.findMany({
                where,
                include: {
                    author: { select: { id: true, name: true, image: true } },
                    trip: { select: { id: true, title: true, destination: true } },
                },
                orderBy: { createdAt: "desc" },
                skip: (page - 1) * limit,
                take: limit,
            }),
            db.blog.count({ where }),
        ]);

        return successResponse({
            blogs,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
        });
    } catch (error) {
        return errorResponse(error);
    }
}

// POST /api/blogs - Create blog
export async function POST(req: NextRequest) {
    try {
        const { userId } = await requireAuth();
        const body = await req.json();
        const data = blogSchema.parse(body);

        const blog = await db.blog.create({
            data: {
                title: data.title,
                content: data.content,
                tags: data.tags,
                tripId: data.tripId || null,
                authorId: userId,
            },
            include: {
                author: { select: { id: true, name: true, image: true } },
                trip: { select: { id: true, title: true } },
            },
        });

        return successResponse(blog, 201);
    } catch (error) {
        return errorResponse(error, 400);
    }
}
