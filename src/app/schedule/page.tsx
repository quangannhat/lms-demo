import { db } from "@/db";
import { classes } from "@/db/schema";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function parseSlotStart(timeSlot: string): number {
  const start = timeSlot.split("-")[0]?.trim() ?? "";
  const [h, m] = start.split(":").map(Number);
  return isNaN(h) ? 0 : h * 60 + (isNaN(m) ? 0 : m);
}

export default async function SchedulePage() {
  const allClasses = await db.select().from(classes);

  // Collect and sort unique time slots
  const timeSlots = [...new Set(allClasses.map((c) => c.timeSlot))].sort(
    (a, b) => parseSlotStart(a) - parseSlotStart(b)
  );

  // Index: dayOfWeek -> timeSlot -> classes[]
  const grid: Record<string, Record<string, typeof allClasses>> = {};
  for (const day of DAYS) {
    grid[day] = {};
    for (const slot of timeSlots) {
      grid[day][slot] = [];
    }
  }
  for (const cls of allClasses) {
    if (grid[cls.dayOfWeek]?.[cls.timeSlot]) {
      grid[cls.dayOfWeek][cls.timeSlot].push(cls);
    } else if (grid[cls.dayOfWeek]) {
      grid[cls.dayOfWeek][cls.timeSlot] = [cls];
    }
  }

  return (
    <div className="p-8 max-w-full mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Weekly Schedule</h1>
        <p className="text-sm text-slate-500 mt-1">{allClasses.length} classes across the week</p>
      </div>

      {timeSlots.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-400 text-sm">
          No classes scheduled yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white">
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide w-32 border-r border-slate-700">
                  Time
                </th>
                {DAYS.map((day) => (
                  <th
                    key={day}
                    className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wide border-r border-slate-700 last:border-r-0"
                  >
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {timeSlots.map((slot, i) => (
                <tr
                  key={slot}
                  className={i % 2 === 0 ? "bg-white" : "bg-slate-50"}
                >
                  <td className="px-4 py-4 border-r border-slate-200 align-top">
                    <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">
                      {slot}
                    </span>
                  </td>
                  {DAYS.map((day) => {
                    const dayClasses = grid[day]?.[slot] ?? [];
                    return (
                      <td
                        key={day}
                        className="px-3 py-3 border-r border-slate-200 last:border-r-0 align-top"
                      >
                        {dayClasses.length === 0 ? (
                          <span className="block text-center text-slate-200">—</span>
                        ) : (
                          <div className="space-y-2">
                            {dayClasses.map((cls) => (
                              <div
                                key={cls.id}
                                className="rounded-lg bg-indigo-50 border border-indigo-100 px-3 py-2 space-y-1"
                              >
                                <p className="font-semibold text-indigo-900 text-xs leading-snug">
                                  {cls.name}
                                </p>
                                <p className="text-xs text-indigo-600">{cls.subject}</p>
                                <div className="flex items-center gap-1 pt-0.5">
                                  <span className="text-xs text-slate-500 truncate">
                                    {cls.teacherName}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
