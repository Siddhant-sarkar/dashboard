import { TimeTracker } from "@/components/time/TimeTracker";
import {
  getRunningEntry,
  getTotalsByCategory,
  listCategories,
  listEntriesForRange,
} from "@/lib/queries/timeTracking";
import { addDays, startOfWeek, todayISO } from "@/lib/dates";

export const dynamic = "force-dynamic";

export default async function TimePage() {
  const today = todayISO();
  const weekStart = startOfWeek();
  const weekEnd = addDays(weekStart, 6);

  const [allCategories, runningEntry, todayTotals, weekTotals, recentEntries] = await Promise.all([
    listCategories({ includeArchived: true }),
    getRunningEntry(),
    getTotalsByCategory(today, today),
    getTotalsByCategory(weekStart, weekEnd),
    listEntriesForRange(weekStart, today),
  ]);

  const categories = allCategories.filter((c) => !c.archived);
  const archivedCategories = allCategories.filter((c) => c.archived);

  return (
    <div className="space-y-4 pt-2">
      <h1 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">Time</h1>
      <TimeTracker
        categories={categories}
        archivedCategories={archivedCategories}
        runningEntry={runningEntry}
        todayTotals={todayTotals}
        weekTotals={weekTotals}
        recentEntries={recentEntries}
      />
    </div>
  );
}
