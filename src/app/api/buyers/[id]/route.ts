import { NextResponse } from "next/server";
import { db } from "../../../../../db";
import { buyers, buyerHistory } from "../../../../../db/schema";
import { buyerSchema } from "@/lib/validation";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const buyer = await db.query.buyers.findFirst({
      where: eq(buyers.id, id),
    });

    if (!buyer) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const history = await db
      .select()
      .from(buyerHistory)
      .where(eq(buyerHistory.buyerId, id))
      .orderBy(desc(buyerHistory.changedAt))
      .limit(5);

    return NextResponse.json({ buyer, history });
  } catch (err) {
    console.error("GET buyer error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { updatedAt: clientUpdatedAt, id: _id, ownerId: _ownerId, ...rawData } = body;

    // Validate
    const parsed = buyerSchema.parse(rawData);

    // Fetch current buyer
    const existing = await db.query.buyers.findFirst({
      where: eq(buyers.id, id),
    });
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    if (existing.ownerId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Concurrency check
    if (new Date(existing.updatedAt).toISOString() !== clientUpdatedAt) {
      return NextResponse.json(
        { error: "Record changed, please refresh" },
        { status: 409 }
      );
    }

    const diff: Record<string, { old: unknown; new: unknown }> = {};
    for (const key of Object.keys(parsed)) {
      if (parsed[key as keyof typeof parsed] !== existing[key as keyof typeof existing]) {
        diff[key] = {
          old: existing[key as keyof typeof existing],
          new: parsed[key as keyof typeof parsed],
        };
      }
    }

    // Update buyer
    const [updated] = await db
      .update(buyers)
      .set({ ...parsed, updatedAt: new Date() })
      .where(eq(buyers.id, id))
      .returning();

    // Save history
    if (Object.keys(diff).length > 0) {
      await db.insert(buyerHistory).values({
        buyerId: id,
        changedBy: user.id,
        diff: JSON.stringify(diff),
        changedAt: new Date(),
      });
    }

    return NextResponse.json({ success: true, buyer: updated });
  } catch (err) {
    if (err instanceof z.ZodError) {
      console.error("Zod error:", err.issues);
      return NextResponse.json({ error: err.issues }, { status: 400 });
    }
    console.error("PUT buyer error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
