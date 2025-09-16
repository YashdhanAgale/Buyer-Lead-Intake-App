import { describe, it, expect } from "vitest";
import { buyerSchema } from "@/lib/validation";

describe("buyerSchema budget validation", () => {
  it("accepts when budgetMax >= budgetMin", () => {
    const result = buyerSchema.safeParse({
      fullName: "Test User",
      phone: "9876543210",
      city: "Mohali",
      propertyType: "Apartment",
      bhk: "2",
      purpose: "Buy",
      budgetMin: 100,
      budgetMax: 200,
      timeline: "0-3m",
      source: "Website",
      status: "New",
    });

    expect(result.success).toBe(true);
  });

  it("rejects when budgetMax < budgetMin", () => {
    const result = buyerSchema.safeParse({
      fullName: "Test User",
      phone: "9876543210",
      city: "Mohali",
      propertyType: "Apartment",
      bhk: "2",
      purpose: "Buy",
      budgetMin: 200,
      budgetMax: 100, 
      timeline: "0-3m",
      source: "Website",
      status: "New",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      const messages = result.error.issues.map((e) => e.message);
      expect(messages.some((m) => m.includes("budgetMax must be >="))).toBe(true);
    }
  });
});
