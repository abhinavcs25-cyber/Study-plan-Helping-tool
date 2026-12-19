"use client";

import Link from "next/link";
import { useState } from "react";
import { usePlanner } from "@/context/PlannerContext";
import { daysUntil } from "@/lib/dates";
import ProgressBar from "@/components/ProgressBar";
import Button from "@/components/Button";

export default function PlansPage() {
  const { plans, ready, deletePlan } = usePlanner();
  const [notice, setNotice] = useState("");

  if (!ready) {
    return (
      <div role="status" className="space-y-3">
        <div className="h-8 w-40 animate-pulse rounded bg-rule dark:bg-[#45515b]" />
        <div className="h-36 animate-pulse rounded-2xl bg-rule/70 dark:bg-[#26323d]" />
      </div>
    );
  }

  if (plans.length === 0) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-dashed border-rule bg-white/70 p-8 text-center dark:bg-[#202c37] sm:p-12">
        {notice && <p role="status" className="mb-4 rounded-lg bg-pine/5 px-3 py-2 text-sm font-medium text-pine dark:text-[#9bd2bd]">{notice}</p>}
        <div aria-hidden="true" className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-2xl">✎</div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-clay dark:text-[#f0a989]">A fresh page</p>
        <h1 className="mt-2 font-display text-3xl font-bold">No plans yet</h1>
        <p className="mx-auto mt-2 max-w-sm text-ink/70 dark:text-[#b6c0c3]">
          Your study plans will live here. Start with a syllabus and well help break it into daily steps.
        </p>
        <Link href="/" className="mt-6 inline-flex rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-ink transition hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay">
          Create your first plan
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-clay dark:text-[#f0a989]">Your study desk</p>
          <h1 className="mt-1 font-display text-4xl font-bold">My plans</h1>
        </div>
        <Link href="/" className="rounded-lg border border-rule bg-white px-4 py-2.5 text-sm font-semibold transition hover:bg-sheet dark:bg-[#202c37] dark:hover:bg-[#2b3945]">
          + New plan
        </Link>
      </header>
      {notice && <p role="status" className="rounded-lg border border-pine/25 bg-pine/5 px-4 py-3 text-sm font-medium text-pine dark:bg-pine/15 dark:text-[#9bd2bd]">{notice}</p>}
      <ul className="grid gap-4 md:grid-cols-2">
        {plans.map((plan) => {
          const left = daysUntil(plan.examDate);
          const done = plan.tasks.filter((t) => t.done).length;
          return (
            <li key={plan.id} className="flex flex-col justify-between gap-5 rounded-2xl border border-rule bg-white p-5 shadow-sm transition duration-150 hover:-translate-y-0.5 hover:shadow-md dark:bg-[#202c37] sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-clay dark:text-[#f0a989]">Study plan</p>
                  <h2 className="mt-1 font-display text-2xl font-bold">{plan.subject}</h2>
                </div>
                <span className="shrink-0 rounded-full bg-sheet px-3 py-1 text-xs font-semibold text-ink/70 dark:bg-[#17212b] dark:text-[#c0c8c9]">
                  {left > 0 ? `${left} days left` : left === 0 ? "Exam today" : "Exam passed"}
                </span>
              </div>
              <ProgressBar done={done} total={plan.tasks.length} />
              <div className="flex flex-wrap gap-2 border-t border-rule pt-4 dark:border-[#45515b]">
                <Link
                  href={`/plans/${plan.id}`}
                  className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink/85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay dark:bg-[#e8ede7] dark:text-ink dark:hover:bg-white"
                >
                  Continue studying
                </Link>
                <Button
                  variant="danger"
                  onClick={() => {
                    if (window.confirm(`Delete the "${plan.subject}" plan?`)) {
                      deletePlan(plan.id);
                      setNotice(`“${plan.subject}” plan deleted.`);
                    }
                  }}
                >
                  Delete
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
