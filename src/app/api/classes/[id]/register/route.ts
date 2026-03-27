import { db } from "@/db";
import { classRegistrations, classes, students, subscriptions } from "@/db/schema";
import { and, count, eq, gt, lte } from "drizzle-orm";
import { NextResponse } from "next/server";

// Parses "HH:MM-HH:MM" into minutes from midnight
function parseTimeSlot(slot: string): { start: number; end: number } | null {
  const match = slot.match(/^(\d{1,2}):(\d{2})-(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const start = Number(match[1]) * 60 + Number(match[2]);
  const end = Number(match[3]) * 60 + Number(match[4]);
  return { start, end };
}

function timeSlotsOverlap(a: string, b: string): boolean {
  const ta = parseTimeSlot(a);
  const tb = parseTimeSlot(b);
  if (!ta || !tb) return a === b; // fallback to exact match if unparseable
  return ta.start < tb.end && tb.start < ta.end;
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const classId = Number(id);
  const { studentId } = await request.json();

  if (!studentId) {
    return NextResponse.json({ error: "studentId is required" }, { status: 400 });
  }

  const [cls] = await db.select().from(classes).where(eq(classes.id, classId));
  if (!cls) {
    return NextResponse.json({ error: "Class not found" }, { status: 404 });
  }

  const [student] = await db.select().from(students).where(eq(students.id, Number(studentId)));
  if (!student) {
    return NextResponse.json({ error: "Student not found" }, { status: 404 });
  }

  // Check 1: class capacity
  const [{ value: registrationCount }] = await db
    .select({ value: count() })
    .from(classRegistrations)
    .where(eq(classRegistrations.classId, classId));

  if (registrationCount >= cls.maxStudents) {
    return NextResponse.json({ error: "Class is full" }, { status: 409 });
  }

  // Check 2: duplicate registration
  const [alreadyRegistered] = await db
    .select()
    .from(classRegistrations)
    .where(
      and(
        eq(classRegistrations.classId, classId),
        eq(classRegistrations.studentId, Number(studentId))
      )
    );

  if (alreadyRegistered) {
    return NextResponse.json({ error: "Student is already registered for this class" }, { status: 409 });
  }

  // Check 3: schedule conflict — find all classes the student is already in on the same day
  const enrolledOnSameDay = await db
    .select({ timeSlot: classes.timeSlot })
    .from(classRegistrations)
    .innerJoin(classes, eq(classRegistrations.classId, classes.id))
    .where(
      and(
        eq(classRegistrations.studentId, Number(studentId)),
        eq(classes.dayOfWeek, cls.dayOfWeek)
      )
    );

  const hasConflict = enrolledOnSameDay.some(({ timeSlot }) =>
    timeSlotsOverlap(cls.timeSlot, timeSlot)
  );

  if (hasConflict) {
    return NextResponse.json({ error: "Schedule conflict with an existing class" }, { status: 409 });
  }

  // Check 4: valid subscription
  const now = new Date().toISOString().slice(0, 10);
  const [validSubscription] = await db
    .select()
    .from(subscriptions)
    .where(
      and(
        eq(subscriptions.studentId, Number(studentId)),
        lte(subscriptions.startDate, now),
        gt(subscriptions.endDate, now)
      )
    );

  if (!validSubscription) {
    return NextResponse.json({ error: "Student has no active subscription" }, { status: 403 });
  }

  if (validSubscription.usedSessions >= validSubscription.totalSessions) {
    return NextResponse.json({ error: "Student has no remaining sessions" }, { status: 403 });
  }

  const [registration] = await db
    .insert(classRegistrations)
    .values({ classId, studentId: Number(studentId) })
    .returning();

  return NextResponse.json(registration, { status: 201 });
}
