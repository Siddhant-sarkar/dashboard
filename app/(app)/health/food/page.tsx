import Link from "next/link";
import { FoodLogManager } from "@/components/health/FoodLogManager";
import { FoodCatalogManager } from "@/components/health/FoodCatalogManager";
import { listFoods } from "@/lib/queries/foods";
import { getFoodLogsForDate } from "@/lib/queries/foodLogs";
import { todayISO } from "@/lib/dates";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ date?: string; tab?: string }>;
};

export default async function FoodPage({ searchParams }: Props) {
  const params = await searchParams;
  const tab = params.tab === "catalog" ? "catalog" : "log";
  const date = params.date ?? todayISO();

  const foods = await listFoods();
  const logs = tab === "log" ? await getFoodLogsForDate(date) : [];

  return (
    <div className="space-y-4 pt-2">
      <h1 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">Food</h1>

      <div className="flex gap-1 rounded-lg bg-neutral-100 p-1 text-sm dark:bg-neutral-800">
        <Link
          href={`/health/food?tab=log&date=${date}`}
          className={`flex-1 rounded-md py-1.5 text-center ${
            tab === "log" ? "bg-white shadow-sm dark:bg-neutral-700" : "text-neutral-500"
          }`}
        >
          Log
        </Link>
        <Link
          href="/health/food?tab=catalog"
          className={`flex-1 rounded-md py-1.5 text-center ${
            tab === "catalog" ? "bg-white shadow-sm dark:bg-neutral-700" : "text-neutral-500"
          }`}
        >
          Catalog
        </Link>
      </div>

      {tab === "log" ? (
        <FoodLogManager date={date} logs={logs} foods={foods} />
      ) : (
        <FoodCatalogManager foods={foods} />
      )}
    </div>
  );
}
