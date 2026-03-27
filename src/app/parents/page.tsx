import { db } from "@/db";
import { parents } from "@/db/schema";
import ParentForm from "@/components/ParentForm";

export default async function ParentsPage() {
  const allParents = await db.select().from(parents);

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Parents</h1>
        <p className="text-sm text-slate-500 mt-1">Manage parent accounts and contact info</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900 mb-5">Add Parent</h2>
            <ParentForm />
          </div>
        </div>

        {/* Table */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">All Parents</h2>
              <span className="text-xs text-slate-400">{allParents.length} total</span>
            </div>
            {allParents.length === 0 ? (
              <p className="px-6 py-10 text-sm text-slate-400 text-center">No parents yet. Add one using the form.</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">
                    <th className="px-6 py-3">Name</th>
                    <th className="px-6 py-3">Email</th>
                    <th className="px-6 py-3">Phone</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allParents.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-3.5 font-medium text-slate-900">{p.name}</td>
                      <td className="px-6 py-3.5 text-slate-500">{p.email}</td>
                      <td className="px-6 py-3.5 text-slate-500">{p.phone ?? "—"}</td>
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
