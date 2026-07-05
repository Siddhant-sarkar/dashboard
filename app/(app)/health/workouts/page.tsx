import { WorkoutManager } from "@/components/health/WorkoutManager";
import { listWorkouts } from "@/lib/queries/workouts";

export const dynamic = "force-dynamic";

export default async function WorkoutsPage() {
  const workouts = await listWorkouts();

  return (
    <div className="space-y-4 pt-2">
      <h1 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">Workouts</h1>
      <WorkoutManager workouts={workouts} />
    </div>
  );
}
