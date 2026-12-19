"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { usePlanner } from "@/context/PlannerContext";
import { addDays, daysUntil, formatDay, todayISO } from "@/lib/dates";
import ProgressBar from "@/components/ProgressBar";
import TaskCard from "@/components/TaskCard";
import AddTaskForm from "@/components/AddTaskForm";
import ImportantQuestions from "@/components/ImportantQuestions";

export default function PlanDetailPage() {
  const { id } = useParams();
  const { getPlan, ready, addTask, updateTask, deleteTask, toggleTask, saveImportantQuestions } = usePlanner();
  const [notice, setNotice] = useState("");

  if (!ready) {
    return (
      <div role="status" className="space-y-4">
        <div className="h-8 w-32 animate-pulse rounded bg-rule dark:bg-[#45515b]" />
        <div className="h-32 animate-pulse rounded-2xl bg-rule/70 dark:bg-[#26323d]" />
      </div>
    );
  }

  const plan = getPlan(id);
  if (!plan) {
    return (
      <div className="max-w-md space-y-3">
        <h1 className="font-display text-3xl font-bold">Plan not found</h1>
        <p className="text-ink/75">It may have been deleted, or it was saved in a different browser.</p>
        <Link href="/plans" className="inline-block rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white dark:bg-[#e8ede7] dark:text-ink">
          Back to my plans
        </Link>
      </div>
    );
  }

  const lastDay = Math.max(plan.totalDays || 1, ...plan.tasks.map((t) => t.day));
  const done = plan.tasks.filter((t) => t.done).length;
  const left = daysUntil(plan.examDate);
  const completion = plan.tasks.length > 0 && done === plan.tasks.length;

  // Group tasks by day for dynamic list rendering
  const byDay = plan.tasks.reduce((acc, t) => {
    (acc[t.day] = acc[t.day] || []).push(t);
    return acc;
  }, {});
  const dayKeys = Object.keys(byDay).map(Number).sort((a, b) => a - b);

  return (
    <div className="space-y-8">
      <header className="space-y-5">
        <Link href="/plans" className="inline-flex text-sm font-semibold text-clay underline underline-offset-4 dark:text-[#f0a989]">
          All plans
        </Link>
        <div className="grid gap-6 rounded-2xl border border-rule bg-white p-5 shadow-sm dark:bg-[#202c37] sm:p-7 md:grid-cols-[1fr_18rem] md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-clay dark:text-[#f0a989]">Your exam roadmap</p>
            <h1 className="mt-1 font-display text-4xl font-bold sm:text-5xl">{plan.subject}</h1>
            <p className="mt-2 text-ink/70 dark:text-[#b6c0c3]">
              {left > 0 ? `${left} days to the exam` : left === 0 ? "Exam is today" : "Exam date has passed"},{" "}
              {plan.hoursPerDay} h per day
            </p>
          </div>
          <div className="rounded-xl bg-sheet p-4 dark:bg-[#17212b]">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink/60 dark:text-[#a7b0b4]">Overall progress</p>
            <ProgressBar done={done} total={plan.tasks.length} />
          </div>
        </div>
      </header>

      {completion && (
        <p role="status" className="rounded-xl border border-pine/25 bg-pine/5 px-4 py-3 font-semibold text-pine dark:bg-pine/15 dark:text-[#9bd2bd]">
          Wonderful work — every task is complete. You’re ready for exam day!
        </p>
      )}
      {notice && <p role="status" className="rounded-lg border border-pine/25 bg-pine/5 px-4 py-3 text-sm font-medium text-pine dark:bg-pine/15 dark:text-[#9bd2bd]">{notice}</p>}

      <ImportantQuestions
        plan={plan}
        onSave={(questions) => {
          saveImportantQuestions(plan.id, questions);
          setNotice("Your AI practice questions are saved with this plan.");
        }}
      />

      <AddTaskForm
        maxDay={lastDay}
        onAdd={(task) => {
          addTask(plan.id, task);
          setNotice("Task added to your plan.");
        }}
      />

      {dayKeys.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-rule p-8 text-center text-ink/70 dark:text-[#b6c0c3]">
          No tasks yet. Add one above to get started.
        </div>
      ) : (
        <div className="space-y-5">
          {dayKeys.map((day) => {
            const tasks = byDay[day];
            const minutes = tasks.reduce((sum, t) => sum + t.minutes, 0);
            const date = addDays(plan.startDate, day - 1);
            const isToday = date === todayISO();
            return (
              <section key={day} className={`grid gap-4 rounded-2xl border p-4 sm:p-5 md:grid-cols-[10rem_1fr] ${isToday ? "border-clay/50 bg-[#fff9ed] ring-1 ring-clay/20 dark:bg-[#302d27]" : "border-rule bg-white dark:bg-[#202c37]"}`}>
                <div className="flex items-start justify-between gap-3 md:block">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-xl font-bold">Day {day}</h2>
                      {isToday && <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink">Today</span>}
                    </div>
                    <p className="mt-1 text-sm text-ink/70 dark:text-[#b6c0c3]">{formatDay(date)}</p>
                  </div>
                  <p className="text-xs font-semibold text-ink/60 dark:text-[#a7b0b4] md:mt-2">{minutes} min planned</p>
                </div>
                <ul className="space-y-2">
                  {tasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      maxDay={lastDay}
                      onToggle={() => {
                        toggleTask(plan.id, task.id);
                        setNotice(task.done ? `“${task.topic}” marked to do.` : `“${task.topic}” checked off.`);
                      }}
                      onUpdate={(changes) => {
                        updateTask(plan.id, task.id, changes);
                        setNotice("Task changes saved.");
                      }}
                      onDelete={() => {
                        deleteTask(plan.id, task.id);
                        setNotice(`“${task.topic}” deleted.`);
                      }}
                    />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
