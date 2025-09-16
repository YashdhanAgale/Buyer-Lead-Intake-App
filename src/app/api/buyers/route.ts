import { NextResponse } from "next/server";
import { db } from "../../../../db";
import { buyers } from "../../../../db/schema";
import { buyerSchema } from "@/lib/validation"; 
import { desc, eq, ilike, or, and, SQL } from "drizzle-orm";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not logged in" }, { status: 401 });
    }

    const parsed = buyerSchema.parse(body);

    await db.insert(buyers).values({
      ...parsed,
      ownerId: user.id,
      updatedAt: new Date(),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues }, { status: 400 });
    }
    console.error("POST /api/buyers error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const page = Number(searchParams.get("page") || 1);
    const pageSize = 10;

    const city = searchParams.get("city");
    const propertyType = searchParams.get("propertyType");
    const status = searchParams.get("status");
    const timeline = searchParams.get("timeline");
    const search = searchParams.get("q");

    const where: SQL[] = [];

    if (city) where.push(eq(buyers.city, city));
    if (propertyType) where.push(eq(buyers.propertyType, propertyType));
    if (status) where.push(eq(buyers.status, status));
    if (timeline) where.push(eq(buyers.timeline, timeline));

    if (search) {
      where.push(
        or(
          ilike(buyers.fullName, `%${search}%`),
          ilike(buyers.phone, `%${search}%`),
          ilike(buyers.email, `%${search}%`)
        )!
      );
    }

    const condition: SQL | undefined =
      where.length > 0 ? and(...where) : undefined;

    const rows = await db
      .select()
      .from(buyers)
      .where(condition) 
      .orderBy(desc(buyers.updatedAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize);

    return NextResponse.json({ data: rows });
  } catch (err) {
    console.error("GET /api/buyers error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
