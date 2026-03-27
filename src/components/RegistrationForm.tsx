"use client";

import { useActionState } from "react";
import { registerStudent } from "@/lib/actions";
import type { Student, Class } from "@/db/schema";

type FormState = { error: string | null; success: boolean };
const initialState: FormState = { error: null, success: false };

const inputClass =
  "w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition bg-white";

export default function RegistrationForm({
  students,
  classes,
}: {
  students: Student[];
  classes: Class[];
}) {
  const [state, action, pending] = useActionState(registerStudent, initialState);

  return (
    <form action={action} className="space-y-4">
      {state.error && (
        <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="text-xs text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
          Student registered successfully.
        </p>
      )}

      <div className="space-y-1">
        <label className="block text-xs font-medium text-slate-700">Student *</label>
        <select name="studentId" required className={inputClass}>
          <option value="">Select student</option>
          {students.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} — Grade {s.currentGrade}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-medium text-slate-700">Class *</label>
        <select name="classId" required className={inputClass}>
          <option value="">Select class</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} — {c.dayOfWeek} {c.timeSlot} ({c.teacherName})
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full bg-indigo-600 text-white text-sm font-medium py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
      >
        {pending ? "Registering…" : "Register"}
      </button>
    </form>
  );
}
