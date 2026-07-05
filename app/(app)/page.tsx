import Link from "next/link";
import { HabitWeekGrid } from "@/components/HabitWeekGrid";
import { ProgressBar } from "@/components/ProgressBar";
import { WeekNotes } from "@/components/WeekNotes";
import { listHabits, getLogsForRange } from "@/lib/queries/habits";
import { listGoals } from "@/lib/queries/goals";
import { listAchievements } from "@/lib/queries/achievements";
import { getWeeklyNote } from "@/lib/queries/notes";
import { startOfWeek, getWeekDates, formatWeekLabel, formatShortDate } from "@/lib/dates";

// This reads live per-request data (today's date, latest logs) — never prerender statically.
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const weekStart = startOfWeek();
  const weekDates = getWeekDates(weekStart);

  const [habits, logs, goals, achievements, note] = await Promise.all([
    listHabits(),
    getLogsForRange(weekDates[0], weekDates[6]),
    listGoals(),
    listAchievements({ limit: 5 }),
    getWeeklyNote(weekStart),
  ]);

  const activeGoals = goals.filter((g) => g.status !== "done").slice(0, 4);

  return (
    <div className="space-y-8 pt-2">
      <section>
        <h2 className="mb-3 text-sm font-semibold text-neutral-500 dark:text-neutral-400">
          {formatWeekLabel(weekStart)}
        </h2>
        <HabitWeekGrid habits={habits} weekDates={weekDates} initialLogs={logs} />
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-neutral-500 dark:text-neutral-400">
          Notes
        </h2>
        <WeekNotes weekStart={weekStart} initialContent={note?.content ?? ""} />
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-neutral-500 dark:text-neutral-400">
            Active goals
          </h2>
          <Link href="/goals" className="text-xs text-neutral-400 underline">
            See all
          </Link>
        </div>

        {activeGoals.length === 0 ? (
          <p className="rounded-xl border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
            No active goals. Add one with the + button.
          </p>
        ) : (
          <ul className="space-y-2">
            {activeGoals.map((goal) => (
              <li
                key={goal.id}
                className="rounded-xl border border-neutral-200 p-3 dark:border-neutral-800"
              >
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
                    {goal.title}
                  </span>
                  {goal.targetDate && (
                    <span className="shrink-0 text-xs text-neutral-400">
                      {formatShortDate(goal.targetDate)}
                    </span>
                  )}
                </div>
                <ProgressBar value={goal.progress ?? (goal.status === "in_progress" ? 10 : 0)} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-neutral-500 dark:text-neutral-400">
            Recent wins
          </h2>
          <Link href="/achievements" className="text-xs text-neutral-400 underline">
            See all
          </Link>
        </div>

        {achievements.length === 0 ? (
          <p className="rounded-xl border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
            No achievements logged yet.
          </p>
        ) : (
          <ul className="space-y-2">
            {achievements.map((a) => (
              <li
                key={a.id}
                className="flex items-baseline justify-between gap-2 rounded-xl border border-neutral-200 p-3 dark:border-neutral-800"
              >
                <span className="truncate text-sm text-neutral-900 dark:text-neutral-100">
                  {a.title}
                </span>
                <span className="shrink-0 text-xs text-neutral-400">
                  {formatShortDate(a.dateAchieved)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
