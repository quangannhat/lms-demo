import { db } from "@/db";
import { students, parents } from "@/db/schema";
import { eq } from "drizzle-orm";
import StudentForm from "@/components/StudentForm";

export default async function StudentsPage() {
  const [allParents, allStudents] = await Promise.all([
    db.select().from(parents),
    db
      .select({
        id: students.id,
        name: students.name,
        dob: students.dob,
        gender: students.gender,
        currentGrade: students.currentGrade,
        parentName: parents.name,
      })
      .from(students)
      .leftJoin(parents, eq(students.parentId, parents.id)),
  ]);

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Students</h1>
        <p className="text-sm text-slate-500 mt-1">Manage student profiles and enrollment</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900 mb-5">Add Student</h2>
            <StudentForm parents={allParents} />
          </div>
        </div>

        {/* Table */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">All Students</h2>
              <span className="text-xs text-slate-400">{allStudents.length} total</span>
            </div>
            {allStudents.length === 0 ? (
              <p className="px-6 py-10 text-sm text-slate-400 text-center">No students yet. Add one using the form.</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">
                    <th className="px-6 py-3">Name</th>
                    <th className="px-6 py-3">DOB</th>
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
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
