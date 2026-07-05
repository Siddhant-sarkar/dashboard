import Link from "next/link";
import { listWorkouts, getWorkoutsForRange } from "@/lib/queries/workouts";
import { getCalorieIntakeByDate } from "@/lib/queries/foodLogs";
import { getLatestBodyMeasurement } from "@/lib/queries/bodyMeasurements";
import { todayISO, formatShortDate } from "@/lib/dates";

export const dynamic = "force-dynamic";

export default async function HealthPage() {
  const today = todayISO();

  const [intakeByDate, todaysWorkouts, recentWorkouts, latestMeasurement] = await Promise.all([
    getCalorieIntakeByDate(today, today),
    getWorkoutsForRange(today, today),
    listWorkouts({ limit: 3 }),
    getLatestBodyMeasurement(),
  ]);

  const intake = intakeByDate[today] ?? 0;
  const burned = todaysWorkouts.reduce((sum, w) => sum + (w.caloriesBurned ?? 0), 0);
  const net = intake - burned;

  return (
    <div className="space-y-8 pt-2">
      <section>
        <h2 className="mb-3 text-sm font-semibold text-neutral-500 dark:text-neutral-400">Today</h2>
        <div className="grid grid-cols-3 gap-2">
          <StatTile label="Intake" value={intake} />
          <StatTile label="Burned" value={burned} />
          <StatTile label="Net" value={net} />
        </div>
      </section>

      <section className="grid grid-cols-3 gap-2">
        <Link
          href="/health/workouts"
          className="rounded-xl border border-neutral-200 p-3 text-center text-sm font-medium text-neutral-800 dark:border-neutral-800 dark:text-neutral-200"
        >
          Workouts
        </Link>
        <Link
          href="/health/food"
          className="rounded-xl border border-neutral-200 p-3 text-center text-sm font-medium text-neutral-800 dark:border-neutral-800 dark:text-neutral-200"
        >
          Food
        </Link>
        <Link
          href="/health/body"
          className="rounded-xl border border-neutral-200 p-3 text-center text-sm font-medium text-neutral-800 dark:border-neutral-800 dark:text-neutral-200"
        >
          Body
        </Link>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-neutral-500 dark:text-neutral-400">
            Recent workouts
          </h2>
          <Link href="/health/workouts" className="text-xs text-neutral-400 underline">
            See all
          </Link>
        </div>

        {recentWorkouts.length === 0 ? (
          <p className="rounded-xl border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
            No workouts logged yet.
          </p>
        ) : (
          <ul className="space-y-2">
            {recentWorkouts.map((w) => (
              <li
                key={w.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-neutral-200 p-3 dark:border-neutral-800"
              >
                <span className="text-sm text-neutral-900 dark:text-neutral-100">
                  {w.name || "Workout"}
                </span>
                <span className="text-xs text-neutral-400">{formatShortDate(w.date)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-neutral-500 dark:text-neutral-400">Body</h2>
          <Link href="/health/body" className="text-xs text-neutral-400 underline">
            See all
          </Link>
        </div>
        {latestMeasurement ? (
          <div className="rounded-xl border border-neutral-200 p-3 text-sm dark:border-neutral-800">
            <span className="text-neutral-900 dark:text-neutral-100">
              {latestMeasurement.weight !== null &&
                `${latestMeasurement.weight} ${latestMeasurement.weightUnit}`}
              {latestMeasurement.bodyFatPct !== null && ` · ${latestMeasurement.bodyFatPct}% BF`}
            </span>
            <span className="ml-2 text-xs text-neutral-400">
              {formatShortDate(latestMeasurement.date)}
            </span>
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
            No measurements logged yet.
          </p>
        )}
      </section>
    </div>
  );
}

function StatTile({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-neutral-200 p-3 text-center dark:border-neutral-800">
      <p className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">{value}</p>
      <p className="text-xs text-neutral-400">{label}</p>
    </div>
  );
}
