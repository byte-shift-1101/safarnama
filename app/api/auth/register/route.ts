import { db } from "@/lib/db";
import { registerSchema } from "@/lib/validators";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const data = registerSchema.parse(body);

        const exists = await db.user.findUnique({
            where: { email: data.email },
        });

        if (exists) {
            return NextResponse.json(
                { error: "Email already registered" },
                { status: 409 }
            );
        }

        const passwordHash = await bcrypt.hash(data.password, 12);

        const user = await db.user.create({
            data: {
                name: data.name,
                email: data.email,
                passwordHash,
                isVerified: true, // auto-verify for MVP
            },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true,
            },
        });

        return NextResponse.json(user, { status: 201 });
    } catch (error) {
        if (error instanceof Error && error.name === "ZodError") {
            return NextResponse.json(
                { error: "Validation failed", details: error },
                { status: 400 }
            );
        }
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
