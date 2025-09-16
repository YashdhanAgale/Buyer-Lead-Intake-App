import { NextResponse } from "next/server";
import { db } from "../../../../../db";
import { buyers } from "../../../../../db/schema";
import { buyerSchema } from "@/lib/validation";
import { z, ZodError } from "zod";
import { parse } from "csv-parse/sync";
import { getCurrentUser } from "@/lib/auth";

const EXPECTED_HEADERS = [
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


type CsvRow = Record<string, string | undefined>;

function normalizeRow(raw: CsvRow) {
  const row: Record<string, unknown> = {};

  for (const key of EXPECTED_HEADERS) {
    let v = raw[key];

    if (typeof v === "string") {
      v = v.trim();
      if (v === "") v = undefined;
    }

    if (key === "tags") {
      row.tags =
        typeof v === "string" && v.trim() !== ""
          ? v.split(",").map((t) => t.trim()).filter(Boolean)
          : [];
      continue;
    }

    if ((key === "budgetMin" || key === "budgetMax") && v != null) {
      const n = Number(String(v).replace(/,/g, ""));
      row[key] = Number.isFinite(n) ? n : undefined;
      continue;
    }

    if (key === "phone" && v != null) {
      const digits = String(v).replace(/\D/g, "");
      row.phone = digits || undefined;
      continue;
    }

    row[key] = v;
  }

  return row;
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    if (file.size > 1_000_000) {
      return NextResponse.json({ error: "File too large (max ~1MB)" }, { status: 400 });
    }

    const text = await file.text();

    let records: CsvRow[];
    try {
      records = parse(text, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
        bom: true,
      }) as CsvRow[];
    } catch (parseErr) {
      return NextResponse.json(
        { error: `CSV parse error: ${(parseErr as Error).message}` },
        { status: 400 }
      );
    }

    const firstRowKeys = records.length ? Object.keys(records[0]).map((k) => k.trim()) : [];
    const missing = EXPECTED_HEADERS.filter((h) => !firstRowKeys.includes(h));
    if (missing.length > 0) {
      return NextResponse.json({ error: `Missing columns: ${missing.join(", ")}` }, { status: 400 });
    }

    if (records.length > 200) {
      return NextResponse.json({ error: "Max 200 rows allowed" }, { status: 400 });
    }

    const validRows: z.infer<typeof buyerSchema>[] = [];
    const errors: { row: number; message: string; raw?: CsvRow }[] = [];

    for (let i = 0; i < records.length; i++) {
      const raw = records[i];
      const rowIndex = i + 2;
      try {
        const normalized = normalizeRow(raw);

        const result = buyerSchema.safeParse(normalized);
        if (!result.success) {
          const msg = result.error.issues
            .map((e) => `${e.path.join(".") || "(root)"}: ${e.message}`)
            .join("; ");
          errors.push({ row: rowIndex, message: msg, raw });
          continue;
        }

        validRows.push(result.data);
      } catch (err) {
        errors.push({
          row: rowIndex,
          message: err instanceof Error ? err.message : "Unknown error",
          raw,
        });
      }
    }

    if (errors.length > 0) {
      return NextResponse.json({ success: false, errors }, { status: 400 });
    }

    await db.transaction(async (tx) => {
      for (const r of validRows) {
        await tx.insert(buyers).values({
          ...r,
          ownerId: user.id,
          updatedAt: new Date(),
        });
      }
    });

    return NextResponse.json({ success: true, inserted: validRows.length });
  } catch (err) {
    console.error("CSV Import failed:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
