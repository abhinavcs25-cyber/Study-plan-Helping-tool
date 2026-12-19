"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { usePlanner } from "@/context/PlannerContext";

const links = [
  { href: "/", label: "New plan" },
  { href: "/plans", label: "My plans" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { plans } = usePlanner();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("syllabussprint:theme");
    const useDark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    setDark(useDark);
    document.documentElement.classList.toggle("dark", useDark);
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("syllabussprint:theme", next ? "dark" : "light");
  };

  return (
    <header className="sticky top-0 z-10 border-b border-rule/80 bg-sheet/90 backdrop-blur dark:bg-[#17212b]/90">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="font-display text-xl font-bold">
          <span className="text-pine dark:text-[#9bd2bd]">Syllabus</span>Sprint
        </Link>
        <div className="flex items-center gap-2 sm:gap-4">
          <ul className="flex gap-1">
            {links.map((l) => {
              const active = pathname === l.href;
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                      active
                        ? "bg-ink text-white dark:bg-[#e8ede7] dark:text-ink"
                        : "hover:bg-white/70 dark:hover:bg-[#26323d]"
                    }`}
                  >
                    {l.label}
                    {l.href === "/plans" && plans.length > 0 && (
                      <span className="ml-2 rounded bg-accent px-1.5 text-xs text-ink">{plans.length}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${dark ? "light" : "dark"} mode`}
            aria-pressed={dark}
            className="rounded-lg border border-rule px-3 py-2 text-sm font-semibold transition-colors hover:bg-white dark:border-[#45515b] dark:hover:bg-[#26323d]"
          >
            <span aria-hidden="true">{dark ? "☼" : "☾"}</span>
            <span className="sr-only"> {dark ? "Light" : "Dark"} mode</span>
          </button>
        </div>
      </nav>
    </header>
  );
}
