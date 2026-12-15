import { z } from "zod";

const email = z.string().email().max(254).transform((value) => value.toLowerCase().trim());
const safeText = (max) => z.string().trim().max(max);

export const registerSchema = z.object({
  name: safeText(60).min(2),
  email,
  password: z.string().min(8).max(72),
  role: z.enum(["student", "freelancer"]).default("student"),
  collegeName: safeText(100).optional().default("")
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1).max(72)
});

export const profileSchema = z.object({
  name: safeText(60).min(2).optional(),
  role: z.enum(["student", "freelancer"]).optional(),
  collegeName: safeText(100).optional(),
  bio: safeText(500).optional(),
  skills: z.array(safeText(40).min(1)).max(20).optional(),
  portfolioLinks: z.array(z.string().url().max(300)).max(10).optional()
});

export const gigSchema = z.object({
  title: safeText(100).min(5),
  description: safeText(3000).min(20),
  category: safeText(40).min(2),
  tags: z.array(safeText(30).min(1)).max(10).default([]),
  transactionMode: z.enum(["paid", "swap", "both"]),
  pricePaise: z.number().int().min(100).max(100000000).nullable().optional(),
  swapDescription: safeText(500).optional().default(""),
  deliveryDays: z.number().int().min(1).max(60),
  status: z.enum(["active", "paused", "archived"]).optional()
}).superRefine((gig, context) => {
  if (["paid", "both"].includes(gig.transactionMode) && !gig.pricePaise) {
    context.addIssue({ code: "custom", path: ["pricePaise"], message: "Add a price for paid gigs" });
  }
  if (["swap", "both"].includes(gig.transactionMode) && !gig.swapDescription) {
    context.addIssue({ code: "custom", path: ["swapDescription"], message: "Describe the skill you want in exchange" });
  }
});

export const orderSchema = z.object({
  transactionMode: z.enum(["paid", "swap"]),
  requirements: safeText(2000).optional().default(""),
  swapDescription: safeText(500).optional().default("")
});

export const deliverySchema = z.object({
  delivery: safeText(3000).min(5)
});

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: safeText(1000).optional().default("")
});
