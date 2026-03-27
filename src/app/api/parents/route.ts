import { db } from "@/db";
import { parents } from "@/db/schema";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();
  const { name, email, phone } = body;

  if (!name || !email) {
    return NextResponse.json({ error: "name and email are required" }, { status: 400 });
  }

  const [parent] = await db.insert(parents).values({ name, email, phone }).returning();
  return NextResponse.json(parent, { status: 201 });
}
