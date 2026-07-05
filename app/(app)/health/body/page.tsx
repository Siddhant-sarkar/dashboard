import { BodyMeasurementManager } from "@/components/health/BodyMeasurementManager";
import { listBodyMeasurements } from "@/lib/queries/bodyMeasurements";

export const dynamic = "force-dynamic";

export default async function BodyPage() {
  const measurements = await listBodyMeasurements();

  return (
    <div className="space-y-4 pt-2">
      <h1 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">Body</h1>
      <BodyMeasurementManager measurements={measurements} />
    </div>
  );
}
