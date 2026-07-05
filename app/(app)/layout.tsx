import { BottomNav } from "@/components/BottomNav";
import { QuickAdd } from "@/components/QuickAdd";
import { logout } from "@/lib/actions/auth";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col">
      <header className="flex items-center justify-between px-4 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-3">
        <span className="text-sm font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
          Dashboard
        </span>
        <form action={logout}>
          <button
            type="submit"
            className="text-xs text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300"
          >
            Log out
          </button>
        </form>
      </header>

      <main className="flex-1 px-4 pb-28">{children}</main>

      <QuickAdd />
      <BottomNav />
    </div>
  );
}
