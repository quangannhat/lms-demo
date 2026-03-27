import { db } from "@/db";
import { classes } from "@/db/schema";
import { eq } from "drizzle-orm";
import { type NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const day = request.nextUrl.searchParams.get("day");

  const result = day
    ? await db.select().from(classes).where(eq(classes.dayOfWeek, day))
    : await db.select().from(classes);

  return NextResponse.json(result);
}
