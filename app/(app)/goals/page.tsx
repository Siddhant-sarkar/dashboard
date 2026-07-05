import { GoalManager } from "@/components/GoalManager";
import { listGoals } from "@/lib/queries/goals";

export const dynamic = "force-dynamic";

export default async function GoalsPage() {
  const goals = await listGoals();

  return (
    <div className="space-y-4 pt-2">
      <h1 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">Goals</h1>
      <GoalManager goals={goals} />
    </div>
  );
}
