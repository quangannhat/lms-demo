import { db } from "@/db";
import { classRegistrations, classes, students, parents } from "@/db/schema";
import { eq } from "drizzle-orm";
import RegistrationForm from "@/components/RegistrationForm";

export default async function RegisterPage() {
  const [allStudents, allClasses, allRegistrations] = await Promise.all([
    db.select().from(students),
    db.select().from(classes),
    db
      .select({
        studentName: students.name,
        className: classes.name,
        dayOfWeek: classes.dayOfWeek,
        timeSlot: classes.timeSlot,
        teacherName: classes.teacherName,
        subject: classes.subject,
      })
      .from(classRegistrations)
      .innerJoin(students, eq(classRegistrations.studentId, students.id))
      .innerJoin(classes, eq(classRegistrations.classId, classes.id)),
  ]);

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Class Registration</h1>
        <p className="text-sm text-slate-500 mt-1">Enroll a student into a class</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900 mb-5">New Registration</h2>
            <RegistrationForm students={allStudents} classes={allClasses} />
          </div>
        </div>

        {/* Current registrations */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Current Registrations</h2>
              <span className="text-xs text-slate-400">{allRegistrations.length} total</span>
            </div>
            {allRegistrations.length === 0 ? (
              <p className="px-6 py-10 text-sm text-slate-400 text-center">
                No registrations yet.
              </p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">
                    <th className="px-6 py-3">Student</th>
                    <th className="px-6 py-3">Class</th>
                    <th className="px-6 py-3">Day & Time</th>
                    <th className="px-6 py-3">Teacher</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allRegistrations.map((r, i) => (
                    <tr key={i} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-3.5 font-medium text-slate-900">{r.studentName}</td>
                      <td className="px-6 py-3.5">
                        <span className="inline-flex items-center rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                          {r.className}
                        </span>
                        <span className="ml-2 text-slate-400 text-xs">{r.subject}</span>
                      </td>
                      <td className="px-6 py-3.5 text-slate-500">
                        {r.dayOfWeek} · {r.timeSlot}
                      </td>
                      <td className="px-6 py-3.5 text-slate-500">{r.teacherName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
