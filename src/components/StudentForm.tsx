"use client";

import { useActionState } from "react";
import { createStudent } from "@/lib/actions";
import type { Parent } from "@/db/schema";

type FormState = { error: string | null; success: boolean };
const initialState: FormState = { error: null, success: false };

const inputClass = "w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition bg-white";

export default function StudentForm({ parents }: { parents: Parent[] }) {
  const [state, action, pending] = useActionState(createStudent, initialState);

  return (
    <form action={action} className="space-y-4">
      {state.error && (
        <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="text-xs text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
          Student created successfully.
        </p>
      )}

      <div className="space-y-1">
        <label className="block text-xs font-medium text-slate-700">Name *</label>
        <input name="name" type="text" required placeholder="Emma Johnson" className={inputClass} />
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-medium text-slate-700">Date of Birth *</label>
        <input name="dob" type="date" required className={inputClass} />
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-medium text-slate-700">Gender *</label>
        <select name="gender" required className={inputClass}>
          <option value="">Select gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
        </select>
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-medium text-slate-700">Current Grade *</label>
        <input name="currentGrade" type="text" required placeholder="e.g. 3rd" className={inputClass} />
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-medium text-slate-700">Parent *</label>
        <select name="parentId" required className={inputClass}>
          <option value="">Select parent</option>
          {parents.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full bg-indigo-600 text-white text-sm font-medium py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
      >
        {pending ? "Creating…" : "Create Student"}
      </button>
    </form>
  );
}
