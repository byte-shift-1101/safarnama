import { db } from "@/lib/db";
import { expenseSchema } from "@/lib/validators";
import {
    requireAuth,
    requireTripMember,
    errorResponse,
    successResponse,
} from "@/lib/api-helpers";
import { NextRequest } from "next/server";

// GET /api/trips/[id]/expenses
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const expenses = await db.expense.findMany({
            where: { tripId: id },
            include: {
                paidBy: { select: { id: true, name: true, image: true } },
                splits: {
                    include: {
                        user: { select: { id: true, name: true, image: true } },
                    },
                },
            },
            orderBy: { createdAt: "desc" },
        });

        // Calculate balances
        const balances: Record<string, { userId: string; name: string; balance: number }> = {};
        for (const expense of expenses) {
            const payerId = expense.paidById;
            if (!balances[payerId]) {
                balances[payerId] = {
                    userId: payerId,
                    name: expense.paidBy.name || "Unknown",
                    balance: 0,
                };
            }
            balances[payerId].balance += expense.amount;

            for (const split of expense.splits) {
                if (!balances[split.userId]) {
                    balances[split.userId] = {
                        userId: split.userId,
                        name: split.user.name || "Unknown",
                        balance: 0,
                    };
                }
                balances[split.userId].balance -= split.shareAmount;
            }
        }

        return successResponse({ expenses, balances: Object.values(balances) });
    } catch (error) {
        return errorResponse(error);
    }
}

// POST /api/trips/[id]/expenses
export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { userId } = await requireAuth();
        const { id } = await params;
        await requireTripMember(id, userId);

        const body = await req.json();
        const data = expenseSchema.parse(body);

        // Get all trip members for equal split
        const members = await db.tripMember.findMany({
            where: { tripId: id, status: "APPROVED" },
        });

        const splits =
            data.splitType === "EQUAL"
                ? members.map((m) => ({
                    userId: m.userId,
                    shareAmount: data.amount / members.length,
                }))
                : data.splits || [];

        const expense = await db.expense.create({
            data: {
                title: data.title,
                amount: data.amount,
                currency: data.currency,
                splitType: data.splitType,
                tripId: id,
                paidById: userId,
                splits: {
                    create: splits.map((s) => ({
                        userId: s.userId,
                        shareAmount: s.shareAmount,
                    })),
                },
            },
            include: {
                paidBy: { select: { id: true, name: true, image: true } },
                splits: {
                    include: {
                        user: { select: { id: true, name: true, image: true } },
                    },
                },
            },
        });

        return successResponse(expense, 201);
    } catch (error) {
        return errorResponse(error, 400);
    }
}
