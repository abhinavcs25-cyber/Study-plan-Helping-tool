"use client";

import { useState } from "react";
import Button from "./Button";

export default function ImportantQuestions({ plan, onSave }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const storedItems = Array.isArray(plan.importantQuestions) ? plan.importantQuestions : [];
  const items = storedItems.map((item) =>
    typeof item === "string"
      ? {
          topic: "Previous question set",
          question: item,
          answer: "This saved question predates topic-by-topic answers. Generate a new set to include answers.",
        }
      : item
  );

  const generateQuestions = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/generate-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: plan.subject,
          syllabus: plan.syllabus || "",
          tasks: plan.tasks.map(({ topic }) => ({ topic })),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not generate questions.");
      onSave(data.items);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not generate questions.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-4 rounded-2xl border border-rule bg-white p-5 shadow-sm dark:bg-[#202c37] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-clay dark:text-[#f0a989]">AI practice set</p>
          <h2 className="mt-1 font-display text-2xl font-bold">Important questions &amp; answers</h2>
          <p className="mt-1 text-sm text-ink/65 dark:text-[#b6c0c3]">
            One key practice question with an answer for each topic in your plan. These are not guaranteed exam questions.
          </p>
        </div>
        <Button type="button" variant="accent" onClick={generateQuestions} disabled={loading}>
          {loading ? "Creating topic answers…" : items.length ? "Generate a new set" : "Generate questions & answers"}
        </Button>
      </div>

      {loading && (
        <p role="status" className="text-sm text-ink/65 dark:text-[#b6c0c3]">
          Preparing a question and answer for every topic…
        </p>
      )}
      {error && <p role="alert" className="text-sm text-flag dark:text-[#ff9288]">{error}</p>}
      {items.length > 0 && (
        <ol className="grid gap-3 border-t border-rule pt-4 dark:border-[#45515b]">
          {items.map((item, index) => (
            <li key={`${index}-${item.topic}-${item.question}`} className="rounded-xl bg-sheet p-4 dark:bg-[#17212b]">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-pine dark:text-[#9bd2bd]">
                Topic {String(index + 1).padStart(2, "0")} · {item.topic}
              </p>
              <h3 className="mt-2 font-semibold leading-relaxed">{item.question}</h3>
              <p className="mt-3 border-t border-rule pt-3 text-sm leading-relaxed text-ink/75 dark:border-[#45515b] dark:text-[#c0c8c9]">
                <span className="mr-1 font-semibold text-ink dark:text-[#edf0e9]">Answer:</span>
                {item.answer}
              </p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
