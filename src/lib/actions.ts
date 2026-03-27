"use server";

import { db } from "@/db";
import { classRegistrations, classes, parents, students, subscriptions } from "@/db/schema";
import { and, count, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";

type FormState = { error: string | null; success: boolean };

export async function createParent(_: FormState, formData: FormData): Promise<FormState> {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const phone = formData.get("phone") as string;

  if (!name || !email) {
    return { error: "Name and email are required.", success: false };
  }

  try {
    await db.insert(parents).values({ name, email, phone: phone || null });
    revalidatePath("/parents");
    return { error: null, success: true };
  } catch {
    return { error: "Email already exists.", success: false };
  }
}

export async function createStudent(_: FormState, formData: FormData): Promise<FormState> {
  const name = formData.get("name") as string;
  const dob = formData.get("dob") as string;
  const gender = formData.get("gender") as string;
  const currentGrade = formData.get("currentGrade") as string;
  const parentId = formData.get("parentId") as string;

  if (!name || !dob || !gender || !currentGrade || !parentId) {
    return { error: "All fields are required.", success: false };
  }

  await db.insert(students).values({ name, dob, gender, currentGrade, parentId: Number(parentId) });
  revalidatePath("/students");
  return { error: null, success: true };
}

function parseSlotStart(slot: string): number {
  const [h, m] = slot.split("-")[0].split(":").map(Number);
  return isNaN(h) ? 0 : h * 60 + (isNaN(m) ? 0 : m);
}

function timeSlotsOverlap(a: string, b: string): boolean {
  const parse = (s: string) => {
    const [start, end] = s.split("-").map((t) => {
      const [h, m] = t.trim().split(":").map(Number);
      return h * 60 + m;
    });
    return { start, end };
  };
  const ta = parse(a);
  const tb = parse(b);
  return ta.start < tb.end && tb.start < ta.end;
}

export async function registerStudent(_: FormState, formData: FormData): Promise<FormState> {
  const studentId = Number(formData.get("studentId"));
  const classId = Number(formData.get("classId"));

  if (!studentId || !classId) {
    return { error: "Student and class are required.", success: false };
  }

  const [cls] = await db.select().from(classes).where(eq(classes.id, classId));
  if (!cls) return { error: "Class not found.", success: false };

  // Check capacity
  const [{ value: enrolled }] = await db
    .select({ value: count() })
    .from(classRegistrations)
    .where(eq(classRegistrations.classId, classId));
  if (enrolled >= cls.maxStudents) {
    return { error: "This class is full.", success: false };
  }

  // Check duplicate
  const [already] = await db
    .select()
    .from(classRegistrations)
    .where(and(eq(classRegistrations.classId, classId), eq(classRegistrations.studentId, studentId)));
  if (already) {
    return { error: "Student is already registered for this class.", success: false };
  }

  // Check schedule conflict
  const sameDay = await db
    .select({ timeSlot: classes.timeSlot })
    .from(classRegistrations)
    .innerJoin(classes, eq(classRegistrations.classId, classes.id))
    .where(and(eq(classRegistrations.studentId, studentId), eq(classes.dayOfWeek, cls.dayOfWeek)));
  if (sameDay.some(({ timeSlot }) => timeSlotsOverlap(cls.timeSlot, timeSlot))) {
    return { error: "Schedule conflict with an existing class.", success: false };
  }

  // Check active subscription
  const now = new Date().toISOString();
  const [sub] = await db
    .select()
    .from(subscriptions)
    .where(
      and(
        eq(subscriptions.studentId, studentId),
        sql`${subscriptions.startDate} <= ${now}`,
        sql`${subscriptions.endDate} >= ${now}`
      )
    );
  if (!sub) return { error: "Student has no active subscription.", success: false };
  if (sub.usedSessions >= sub.totalSessions) {
    return { error: "Student has no remaining sessions.", success: false };
  }

  await db.insert(classRegistrations).values({ classId, studentId });
  revalidatePath("/register");
  return { error: null, success: true };
}
