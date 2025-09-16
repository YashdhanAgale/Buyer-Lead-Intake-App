import { z } from "zod";

export const buyerSchema = z
  .object({
    id: z.string().uuid().optional(), 
    fullName: z.string().min(2).max(80),
    email: z.string().email().nullable().optional(), 
    phone: z.string().regex(/^\d{10,15}$/, "Phone must be 10–15 digits"),
    city: z.enum(["Chandigarh", "Mohali", "Zirakpur", "Panchkula", "Other"]),
    propertyType: z.enum(["Apartment", "Villa", "Plot", "Office", "Retail"]),
    bhk: z.enum(["1", "2", "3", "4", "Studio"]).nullable().optional(),
    purpose: z.enum(["Buy", "Rent"]),
    budgetMin: z.preprocess(
      (v) => (v === "" || v == null ? undefined : Number(v)),
      z.number().optional()
    ),
    budgetMax: z.preprocess(
      (v) => (v === "" || v == null ? undefined : Number(v)),
      z.number().optional()
    ),
    timeline: z.enum(["0-3m", "3-6m", ">6m", "Exploring"]),
    source: z.enum(["Website", "Referral", "Walk-in", "Call", "Other"]),
    notes: z.string().max(1000).nullable().optional(),
    tags: z.array(z.string()).optional().nullable(),
    status: z.enum([
      "New",
      "Qualified",
      "Contacted",
      "Visited",
      "Negotiation",
      "Converted",
      "Dropped",
    ]).default("New"),
    ownerId: z.string().uuid().optional(),
    updatedAt: z.string().optional(), 
  })
  .refine(
    (data) =>
      !data.budgetMin ||
      !data.budgetMax ||
      data.budgetMax >= data.budgetMin,
    {
      message: "budgetMax must be >= budgetMin",
      path: ["budgetMax"],
    }
  )
  .refine(
    (data) =>
      !(data.propertyType === "Apartment" || data.propertyType === "Villa") ||
      data.bhk,
    {
      message: "BHK is required for Apartment/Villa",
      path: ["bhk"],
    }
  );
