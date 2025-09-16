import { NextResponse } from "next/server";
import { db } from "../../../../../db";
import { buyers } from "../../../../../db/schema";
import { and, desc, eq, ilike, or, SQL } from "drizzle-orm";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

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

    let rows;
    if (where.length > 0) {
      rows = await db
        .select()
        .from(buyers)
        .where(and(...where))
        .orderBy(desc(buyers.updatedAt));
    } else {
      rows = await db
        .select()
        .from(buyers)
        .orderBy(desc(buyers.updatedAt));
    }

    // Build CSV
    const header = [
      "fullName",
      "email",
      "phone",
      "city",
      "propertyType",
      "bhk",
      "purpose",
      "budgetMin",
      "budgetMax",
      "timeline",
      "source",
      "notes",
      "tags",
      "status",
    ];

    const csvRows = [
      header.join(","),
      ...rows.map((row) =>
        header
          .map((h) => {
            const val = (row as Record<string, unknown>)[h];
            if (Array.isArray(val)) return `"${val.join("|")}"`;
            if (typeof val === "string") return `"${val.replace(/"/g, '""')}"`;
            return val ?? "";
          })
          .join(",")
      ),
    ];

    const csv = csvRows.join("\n");

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": 'attachment; filename="buyers.csv"',
      },
    });
  } catch (err) {
    console.error("Export error:", err);
    return NextResponse.json({ error: "Export failed" }, { status: 500 });
  }
}
