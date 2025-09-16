
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { id } = await req.json(); 
  if (!id) {
    return NextResponse.json({ error: "Missing userId" }, { status: 400 });
  }

  const res = NextResponse.json({ success: true });
  res.cookies.set("userId", id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24, 
  });

  return res;
}
