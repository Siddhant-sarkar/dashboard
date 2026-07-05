"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Today" },
  { href: "/habits", label: "Habits" },
  { href: "/goals", label: "Goals" },
  { href: "/achievements", label: "Wins" },
  { href: "/health", label: "Health" },
  { href: "/time", label: "Time" },
] as const;

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200 bg-white/90 backdrop-blur pb-[env(safe-area-inset-bottom)] dark:border-neutral-800 dark:bg-neutral-950/90">
      <ul className="mx-auto flex max-w-lg items-stretch">
        {LINKS.map((link) => (
          <NavItem key={link.href} {...link} active={isActive(pathname, link.href)} />
        ))}
      </ul>
    </nav>
  );
}

function NavItem({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <li className="flex-1">
      <Link
        href={href}
        className={`flex flex-col items-center justify-center gap-0.5 py-2.5 text-xs font-medium transition ${
          active
            ? "text-neutral-900 dark:text-neutral-100"
            : "text-neutral-400 dark:text-neutral-500"
        }`}
      >
        {label}
      </Link>
    </li>
  );
}
