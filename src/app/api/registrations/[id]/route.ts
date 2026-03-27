import { db } from "@/db";
import { classRegistrations, classes, subscriptions } from "@/db/schema";
import { and, eq, sql } from "drizzle-orm";
import { type NextRequest, NextResponse } from "next/server";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Returns the next occurrence of a given weekday + start time as a Date
function nextClassTime(dayOfWeek: string, timeSlot: string): Date | null {
  const dayIndex = DAY_NAMES.indexOf(dayOfWeek);
  if (dayIndex === -1) return null;

  const startTime = timeSlot.split("-")[0]; // "09:00"
  const [hours, minutes] = startTime.split(":").map(Number);
  if (isNaN(hours) || isNaN(minutes)) return null;

  const now = new Date();
  const next = new Date(now);
  next.setHours(hours, minutes, 0, 0);

  const daysUntil = (dayIndex - now.getDay() + 7) % 7;
  // If today is the day but the time has already passed, move to next week
  if (daysUntil === 0 && next <= now) {
    next.setDate(next.getDate() + 7);
  } else {
    next.setDate(next.getDate() + daysUntil);
  }

  return next;
}

// {id} is the classId; studentId is required as a query param
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const classId = Number(id);
  const studentIdParam = request.nextUrl.searchParams.get("studentId");

  if (!studentIdParam) {
    return NextResponse.json({ error: "studentId query param is required" }, { status: 400 });
  }
  const studentId = Number(studentIdParam);

  // Verify registration exists
  const [registration] = await db
    .select()
    .from(classRegistrations)
    .where(
      and(
        eq(classRegistrations.classId, classId),
        eq(classRegistrations.studentId, studentId)
      )
    );

  if (!registration) {
    return NextResponse.json({ error: "Registration not found" }, { status: 404 });
  }

  // Get class to determine next session time
  const [cls] = await db.select().from(classes).where(eq(classes.id, classId));
  if (!cls) {
    return NextResponse.json({ error: "Class not found" }, { status: 404 });
  }

  const nextSession = nextClassTime(cls.dayOfWeek, cls.timeSlot);
  const hoursUntilClass = nextSession
    ? (nextSession.getTime() - Date.now()) / (1000 * 60 * 60)
    : 0;
  const cancelledEarly = hoursUntilClass > 24;

  // Delete the registration
  await db
    .delete(classRegistrations)
    .where(
      and(
        eq(classRegistrations.classId, classId),
        eq(classRegistrations.studentId, studentId)
      )
    );

  // Refund session if cancelled more than 24h in advance
  if (cancelledEarly) {
    const now = new Date().toISOString();
    const [activeSubscription] = await db
      .select()
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.studentId, studentId),
          sql`${subscriptions.startDate} <= ${now}`,
          sql`${subscriptions.endDate} >= ${now}`
        )
      );

    if (activeSubscription && activeSubscription.usedSessions > 0) {
      await db
        .update(subscriptions)
        .set({ usedSessions: activeSubscription.usedSessions - 1 })
        .where(eq(subscriptions.id, activeSubscription.id));
    }
  }

  return NextResponse.json({
    message: cancelledEarly
      ? "Registration cancelled and session refunded"
      : "Registration cancelled without refund (less than 24h before class)",
  });
}
