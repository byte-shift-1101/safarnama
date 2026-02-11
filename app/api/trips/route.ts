import { db } from "@/lib/db";
import { tripSchema } from "@/lib/validators";
import {
    requireAuth,
    errorResponse,
    successResponse,
} from "@/lib/api-helpers";
import { NextRequest } from "next/server";

// GET /api/trips - List/discover trips
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "12");
        const search = searchParams.get("search") || "";
        const visibility = searchParams.get("visibility") || "PUBLIC";

        const where: Record<string, unknown> = {};

        // Only show public trips for discovery, unless user is authenticated
        let authed = false;
        try {
            await requireAuth();
            authed = true;
        } catch {
            // unauthenticated users can only see public trips
        }

        if (visibility === "PUBLIC" || !authed) {
            where.visibility = "PUBLIC";
        }

        if (search) {
            where.OR = [
                { title: { contains: search } },
                { destination: { contains: search } },
                { description: { contains: search } },
            ];
        }

        const [trips, total] = await Promise.all([
            db.trip.findMany({
                where,
                include: {
                    organizer: {
                        select: { id: true, name: true, image: true },
                    },
                    _count: {
                        select: { members: true },
                    },
                },
                orderBy: { createdAt: "desc" },
                skip: (page - 1) * limit,
                take: limit,
            }),
            db.trip.count({ where }),
        ]);

        return successResponse({
            trips,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        return errorResponse(error);
    }
}

// POST /api/trips - Create trip
export async function POST(req: NextRequest) {
    try {
        const { userId } = await requireAuth();
        const body = await req.json();
        const data = tripSchema.parse(body);

        const trip = await db.trip.create({
            data: {
                title: data.title,
                description: data.description,
                destination: data.destination,
                visibility: data.visibility,
                maxParticipants: data.maxParticipants,
                startDate: data.startDate ? new Date(data.startDate) : null,
                endDate: data.endDate ? new Date(data.endDate) : null,
                coverImage: data.coverImage,
                organizerId: userId,
                members: {
                    create: {
                        userId: userId,
                        status: "APPROVED",
                    },
                },
            },
            include: {
                organizer: {
                    select: { id: true, name: true, image: true },
                },
                _count: {
                    select: { members: true },
                },
            },
        });

        return successResponse(trip, 201);
    } catch (error) {
        return errorResponse(error, 400);
    }
}
