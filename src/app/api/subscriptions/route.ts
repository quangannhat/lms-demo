import { db } from "@/db";
import { students, subscriptions } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();
  const { studentId, packageName, startDate, endDate, totalSessions } = body;

  if (!studentId || !packageName || !startDate || !endDate || !totalSessions) {
    return NextResponse.json(
      { error: "studentId, packageName, startDate, endDate, and totalSessions are required" },
      { status: 400 }
    );
  }

  if (new Date(endDate) <= new Date(startDate)) {
    return NextResponse.json({ error: "endDate must be after startDate" }, { status: 400 });
  }

  const [student] = await db.select().from(students).where(eq(students.id, Number(studentId)));
  if (!student) {
    return NextResponse.json({ error: "Student not found" }, { status: 404 });
  }

  const [subscription] = await db
    .insert(subscriptions)
    .values({
      studentId: Number(studentId),
      packageName,
      startDate,
      endDate,
      totalSessions: Number(totalSessions),
      usedSessions: 0,
    })
    .returning();

  return NextResponse.json(subscription, { status: 201 });
}
