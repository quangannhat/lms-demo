import { db } from "@/db";
import { students } from "@/db/schema";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();
  const { name, dob, gender, currentGrade, parentId } = body;

  if (!name || !dob || !gender || !currentGrade || !parentId) {
    return NextResponse.json(
      { error: "name, dob, gender, currentGrade, and parentId are required" },
      { status: 400 }
    );
  }

  const [student] = await db
    .insert(students)
    .values({ name, dob: String(dob), gender, currentGrade, parentId })
    .returning();

  return NextResponse.json(student, { status: 201 });
}
