"use client";

import { useActionState } from "react";
import { createParent } from "@/lib/actions";

type FormState = { error: string | null; success: boolean };
const initialState: FormState = { error: null, success: false };

export default function ParentForm() {
  const [state, action, pending] = useActionState(createParent, initialState);

  return (
    <form action={action} className="space-y-4">
      {state.error && (
        <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="text-xs text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
          Parent created successfully.
        </p>
      )}

      <div className="space-y-1">
        <label className="block text-xs font-medium text-slate-700">Name *</label>
        <input
          name="name"
          type="text"
          required
          placeholder="Alice Johnson"
          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
        />
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-medium text-slate-700">Email *</label>
        <input
          name="email"
          type="email"
          required
          placeholder="alice@example.com"
          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
        />
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-medium text-slate-700">Phone</label>
        <input
          name="phone"
          type="tel"
          placeholder="555-1234"
          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full bg-indigo-600 text-white text-sm font-medium py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
      >
        {pending ? "Creating…" : "Create Parent"}
      </button>
    </form>
  );
}
