import { HabitManager } from "@/components/HabitManager";
import { getLogsForHabit, listHabits } from "@/lib/queries/habits";
import { computeStreak } from "@/lib/streak";

export const dynamic = "force-dynamic";

export default async function HabitsPage() {
  const allHabits = await listHabits({ includeArchived: true });

  const statsEntries = await Promise.all(
    allHabits.map(async (habit) => {
      const logs = await getLogsForHabit(habit.id);
      const completedDates = logs.filter((l) => l.completed).map((l) => l.date);
      return [
        habit.id,
        { streak: computeStreak(completedDates), completedDates, total: completedDates.length },
      ] as const;
    }),
  );

  const stats = Object.fromEntries(statsEntries);
  const habits = allHabits.filter((h) => !h.archived);
  const archivedHabits = allHabits.filter((h) => h.archived);

  return (
    <div className="space-y-4 pt-2">
      <h1 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">Habits</h1>
      <HabitManager habits={habits} archivedHabits={archivedHabits} stats={stats} />
    </div>
  );
}
