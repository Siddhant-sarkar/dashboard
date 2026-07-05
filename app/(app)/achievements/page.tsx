import { AchievementManager } from "@/components/AchievementManager";
import { listAchievements } from "@/lib/queries/achievements";

export const dynamic = "force-dynamic";

export default async function AchievementsPage() {
  const achievements = await listAchievements();

  return (
    <div className="space-y-4 pt-2">
      <h1 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
        Achievements
      </h1>
      <AchievementManager achievements={achievements} />
    </div>
  );
}
