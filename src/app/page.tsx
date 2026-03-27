import { db } from "@/db";
import { students, parents, classes, classRegistrations, subscriptions } from "@/db/schema";
import { eq } from "drizzle-orm";

async function getData() {
  const allStudents = await db
    .select({
      id: students.id,
      name: students.name,
      dob: students.dob,
      gender: students.gender,
      currentGrade: students.currentGrade,
      parentName: parents.name,
    })
    .from(students)
    .leftJoin(parents, eq(students.parentId, parents.id));

  const allClasses = await db.select().from(classes);

  const allSubscriptions = await db
    .select({
      id: subscriptions.id,
      packageName: subscriptions.packageName,
      startDate: subscriptions.startDate,
      endDate: subscriptions.endDate,
      totalSessions: subscriptions.totalSessions,
      usedSessions: subscriptions.usedSessions,
      studentName: students.name,
    })
    .from(subscriptions)
    .leftJoin(students, eq(subscriptions.studentId, students.id));

  const registrationCounts = await db
    .select({ classId: classRegistrations.classId, studentId: classRegistrations.studentId })
    .from(classRegistrations);

  return { allStudents, allClasses, allSubscriptions, registrationCounts };
}

const stats = (counts: { students: number; classes: number; subscriptions: number }) => [
  { label: "Students", value: counts.students, bg: "bg-indigo-50", text: "text-indigo-700", border: "border-indigo-100" },
  { label: "Classes", value: counts.classes, bg: "bg-violet-50", text: "text-violet-700", border: "border-violet-100" },
  { label: "Subscriptions", value: counts.subscriptions, bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-100" },
];

export default async function Home() {
  const { allStudents, allClasses, allSubscriptions, registrationCounts } = await getData();

  const enrollmentByClass = allClasses.map((c) => ({
    ...c,
    enrolled: registrationCounts.filter((r) => r.classId === c.id).length,
  }));

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Overview of your tutor center</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {stats({ students: allStudents.length, classes: allClasses.length, subscriptions: allSubscriptions.length }).map((s) => (
          <div key={s.label} className={`${s.bg} border ${s.border} rounded-xl p-6`}>
            <p className={`text-sm font-medium ${s.text}`}>{s.label}</p>
            <p className={`text-4xl font-bold mt-2 ${s.text}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Students */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Students</h2>
          <span className="text-xs text-slate-400">{allStudents.length} total</span>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">
              <th className="px-6 py-3">Name</th>
              <th className="px-6 py-3">Date of Birth</th>
              <th className="px-6 py-3">Gender</th>
              <th className="px-6 py-3">Grade</th>
              <th className="px-6 py-3">Parent</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {allStudents.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-3.5 font-medium text-slate-900">{s.name}</td>
                <td className="px-6 py-3.5 text-slate-500">{s.dob}</td>
                <td className="px-6 py-3.5">
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${s.gender === "Female" ? "bg-pink-50 text-pink-700" : "bg-sky-50 text-sky-700"}`}>
                    {s.gender}
                  </span>
                </td>
                <td className="px-6 py-3.5 text-slate-500">{s.currentGrade}</td>
                <td className="px-6 py-3.5 text-slate-500">{s.parentName ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Classes */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Classes</h2>
          <span className="text-xs text-slate-400">{allClasses.length} total</span>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">
              <th className="px-6 py-3">Name</th>
              <th className="px-6 py-3">Subject</th>
              <th className="px-6 py-3">Day</th>
              <th className="px-6 py-3">Time</th>
              <th className="px-6 py-3">Teacher</th>
              <th className="px-6 py-3">Enrolled / Max</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {enrollmentByClass.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-3.5 font-medium text-slate-900">{c.name}</td>
                <td className="px-6 py-3.5 text-slate-500">{c.subject}</td>
                <td className="px-6 py-3.5 text-slate-500">{c.dayOfWeek}</td>
                <td className="px-6 py-3.5 text-slate-500">{c.timeSlot}</td>
                <td className="px-6 py-3.5 text-slate-500">{c.teacherName}</td>
                <td className="px-6 py-3.5">
                  <span className={`font-semibold ${c.enrolled >= c.maxStudents ? "text-rose-600" : "text-emerald-600"}`}>
                    {c.enrolled}
                  </span>
                  <span className="text-slate-400"> / {c.maxStudents}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Subscriptions */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Subscriptions</h2>
          <span className="text-xs text-slate-400">{allSubscriptions.length} total</span>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">
              <th className="px-6 py-3">Student</th>
              <th className="px-6 py-3">Package</th>
              <th className="px-6 py-3">Start</th>
              <th className="px-6 py-3">End</th>
              <th className="px-6 py-3">Sessions Used</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {allSubscriptions.map((s) => {
              const pct = Math.round((s.usedSessions / s.totalSessions) * 100);
              return (
                <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-3.5 font-medium text-slate-900">{s.studentName ?? "—"}</td>
                  <td className="px-6 py-3.5">
                    <span className="inline-flex items-center rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                      {s.packageName}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-slate-500">{s.startDate}</td>
                  <td className="px-6 py-3.5 text-slate-500">{s.endDate}</td>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-24 bg-slate-100 rounded-full h-1.5">
                        <div
                          className={`h-1.5 rounded-full ${pct >= 100 ? "bg-rose-500" : pct >= 75 ? "bg-amber-500" : "bg-indigo-500"}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-xs text-slate-500">{s.usedSessions}/{s.totalSessions}</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}
