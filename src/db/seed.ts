import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

const client = new Database("./local.db");
const db = drizzle(client, { schema });

async function seed() {
  console.log("Seeding database...");

  // Clear existing data in order (children first)
  db.delete(schema.subscriptions).run();
  db.delete(schema.classRegistrations).run();
  db.delete(schema.classes).run();
  db.delete(schema.students).run();
  db.delete(schema.parents).run();

  // Parents
  const insertedParents = db
    .insert(schema.parents)
    .values([
      { name: "Alice Johnson", phone: "555-1001", email: "alice@example.com" },
      { name: "Bob Smith", phone: "555-1002", email: "bob@example.com" },
      { name: "Carol White", phone: "555-1003", email: "carol@example.com" },
    ])
    .returning()
    .all();

  console.log(`Inserted ${insertedParents.length} parents`);

  // Students
  const insertedStudents = db
    .insert(schema.students)
    .values([
      { name: "Emma Johnson", dob: "2015-03-12", gender: "Female", currentGrade: "3rd", parentId: insertedParents[0].id },
      { name: "Liam Johnson", dob: "2013-07-25", gender: "Male", currentGrade: "5th", parentId: insertedParents[0].id },
      { name: "Noah Smith", dob: "2014-11-08", gender: "Male", currentGrade: "4th", parentId: insertedParents[1].id },
      { name: "Olivia White", dob: "2016-01-30", gender: "Female", currentGrade: "2nd", parentId: insertedParents[2].id },
      { name: "Sophia White", dob: "2012-09-14", gender: "Female", currentGrade: "6th", parentId: insertedParents[2].id },
    ])
    .returning()
    .all();

  console.log(`Inserted ${insertedStudents.length} students`);

  // Classes
  const insertedClasses = db
    .insert(schema.classes)
    .values([
      { name: "Math Fundamentals", subject: "Mathematics", dayOfWeek: "Monday", timeSlot: "09:00 - 10:00", teacherName: "Mr. Davis", maxStudents: 10 },
      { name: "English Writing", subject: "English", dayOfWeek: "Tuesday", timeSlot: "10:00 - 11:00", teacherName: "Ms. Lee", maxStudents: 8 },
      { name: "Science Explorers", subject: "Science", dayOfWeek: "Wednesday", timeSlot: "13:00 - 14:00", teacherName: "Dr. Patel", maxStudents: 12 },
      { name: "Art & Creativity", subject: "Art", dayOfWeek: "Friday", timeSlot: "14:00 - 15:00", teacherName: "Mrs. Garcia", maxStudents: 10 },
    ])
    .returning()
    .all();

  console.log(`Inserted ${insertedClasses.length} classes`);

  // Class Registrations
  db.insert(schema.classRegistrations)
    .values([
      { classId: insertedClasses[0].id, studentId: insertedStudents[0].id },
      { classId: insertedClasses[0].id, studentId: insertedStudents[1].id },
      { classId: insertedClasses[0].id, studentId: insertedStudents[2].id },
      { classId: insertedClasses[1].id, studentId: insertedStudents[0].id },
      { classId: insertedClasses[1].id, studentId: insertedStudents[3].id },
      { classId: insertedClasses[2].id, studentId: insertedStudents[1].id },
      { classId: insertedClasses[2].id, studentId: insertedStudents[4].id },
      { classId: insertedClasses[3].id, studentId: insertedStudents[2].id },
      { classId: insertedClasses[3].id, studentId: insertedStudents[3].id },
      { classId: insertedClasses[3].id, studentId: insertedStudents[4].id },
    ])
    .run();

  console.log("Inserted class registrations");

  // Subscriptions
  db.insert(schema.subscriptions)
    .values([
      { studentId: insertedStudents[0].id, packageName: "Monthly Basic", startDate: "2026-01-01", endDate: "2026-01-31", totalSessions: 8, usedSessions: 5 },
      { studentId: insertedStudents[1].id, packageName: "Monthly Premium", startDate: "2026-01-01", endDate: "2026-01-31", totalSessions: 16, usedSessions: 10 },
      { studentId: insertedStudents[2].id, packageName: "Monthly Basic", startDate: "2026-02-01", endDate: "2026-02-28", totalSessions: 8, usedSessions: 8 },
      { studentId: insertedStudents[3].id, packageName: "Term Package", startDate: "2026-01-01", endDate: "2026-03-31", totalSessions: 24, usedSessions: 14 },
      { studentId: insertedStudents[4].id, packageName: "Monthly Premium", startDate: "2026-03-01", endDate: "2026-03-31", totalSessions: 16, usedSessions: 3 },
    ])
    .run();

  console.log("Inserted subscriptions");
  console.log("Done!");
}

seed();
