"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { daysUntil, todayISO } from "@/lib/dates";

const PlannerContext = createContext(null);
const STORAGE_KEY = "ai-study-planner:v1";

const uid = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : String(Date.now()) + Math.random().toString(16).slice(2);

export function PlannerProvider({ children }) {
  const [plans, setPlans] = useState([]);
  const [ready, setReady] = useState(false);

  // Load saved plans once on the client
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setPlans(JSON.parse(raw));
    } catch {
      // Corrupt storage: start fresh
    }
    setReady(true);
  }, []);

  // Save whenever plans change (after the first load)
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
    } catch {
      // Storage full or blocked: the app still works for this session
    }
  }, [plans, ready]);

  // ---- Plans: create, delete ----
  const addPlan = ({ subject, examDate, hoursPerDay, syllabus }, tasks) => {
    const plan = {
      id: uid(),
      subject,
      examDate,
      hoursPerDay,
      syllabus,
      startDate: todayISO(),
      totalDays: Math.max(1, Math.min(daysUntil(examDate), 30)),
      createdAt: Date.now(),
      tasks: tasks.map((t) => ({ ...t, id: uid(), done: false })),
      importantQuestions: [],
    };
    setPlans((prev) => [plan, ...prev]);
    return plan.id;
  };

  const deletePlan = (planId) =>
    setPlans((prev) => prev.filter((p) => p.id !== planId));

  // ---- Tasks: create, update, delete, toggle ----
  const updatePlan = (planId, fn) =>
    setPlans((prev) => prev.map((p) => (p.id === planId ? fn(p) : p)));

  const saveImportantQuestions = (planId, questions) =>
    updatePlan(planId, (p) => ({ ...p, importantQuestions: questions }));

  const addTask = (planId, task) =>
    updatePlan(planId, (p) => ({
      ...p,
      tasks: [...p.tasks, { ...task, id: uid(), done: false }],
    }));

  const updateTask = (planId, taskId, changes) =>
    updatePlan(planId, (p) => ({
      ...p,
      tasks: p.tasks.map((t) => (t.id === taskId ? { ...t, ...changes } : t)),
    }));

  const deleteTask = (planId, taskId) =>
    updatePlan(planId, (p) => ({
      ...p,
      tasks: p.tasks.filter((t) => t.id !== taskId),
    }));

  const toggleTask = (planId, taskId) =>
    updatePlan(planId, (p) => ({
      ...p,
      tasks: p.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
    }));

  const getPlan = (planId) => plans.find((p) => p.id === planId);

  const value = {
    plans,
    ready,
    getPlan,
    addPlan,
    deletePlan,
    saveImportantQuestions,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
  };

  return <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>;
}

export function usePlanner() {
  const ctx = useContext(PlannerContext);
  if (!ctx) throw new Error("usePlanner must be used inside <PlannerProvider>");
  return ctx;
}
