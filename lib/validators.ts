import { z } from "zod";

export const registerSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
});

export const loginSchema = z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
});

export const tripSchema = z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string().optional(),
    destination: z.string().optional(),
    visibility: z.enum(["PUBLIC", "PRIVATE"]).default("PUBLIC"),
    maxParticipants: z.number().int().min(2).max(100).default(10),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    coverImage: z.string().optional(),
});

export const expenseSchema = z.object({
    title: z.string().min(1, "Title is required"),
    amount: z.number().positive("Amount must be positive"),
    currency: z.string().default("INR"),
    splitType: z.enum(["EQUAL", "CUSTOM"]).default("EQUAL"),
    splits: z
        .array(
            z.object({
                userId: z.string(),
                shareAmount: z.number(),
            })
        )
        .optional(),
});

export const blogSchema = z.object({
    title: z.string().min(1, "Title is required"),
    content: z.string().min(10, "Content must be at least 10 characters"),
    tags: z.string().optional(),
    tripId: z.string().optional(),
});

export const messageSchema = z.object({
    content: z.string().min(1, "Message cannot be empty"),
    type: z.enum(["TEXT", "IMAGE"]).default("TEXT"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type TripInput = z.infer<typeof tripSchema>;
export type ExpenseInput = z.infer<typeof expenseSchema>;
export type BlogInput = z.infer<typeof blogSchema>;
export type MessageInput = z.infer<typeof messageSchema>;
