import PlanForm from "@/components/PlanForm";
import QuoteBar from "@/components/QuoteBar";

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="grid items-end gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5">
        <p className="inline-flex items-center gap-2 rounded-full border border-pine/25 bg-pine/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-pine dark:bg-pine/15 dark:text-[#9bd2bd]">
          <span className="h-2 w-2 rounded-full bg-pine" />
          A calmer way to prepare
        </p>
        <h1 className="max-w-3xl font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-6xl">
          Your syllabus, turned into a <span className="text-pine dark:text-[#9bd2bd]">plan you can finish.</span>
        </h1>
        <p className="max-w-2xl text-lg leading-relaxed text-ink/70 dark:text-[#c0c8c9]">
          Make room for focused study, steady progress, and a little less last-minute panic. Tell us what
          you need to learn and when your exam is.
        </p>
        </div>
        <aside className="rounded-2xl border border-rule bg-white/80 p-5 shadow-sm dark:bg-[#202c37] sm:p-6">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-ink/55 dark:text-[#a7b0b4]">
          Three steps to a study plan
        </p>
        <ol className="space-y-4">
          {[
            ["01", "Drop in your syllabus", "Topics, chapters, or a pasted course outline."],
            ["02", "Set your exam date", "Choose a daily study time that feels realistic."],
            ["03", "Follow your daily plan", "Check off tasks and adjust as you go."],
          ].map(([number, title, detail]) => (
            <li key={number} className="flex gap-3">
              <span className="font-display text-sm font-bold text-clay dark:text-[#f0a989]">{number}</span>
              <div>
                <h2 className="text-sm font-semibold">{title}</h2>
                <p className="mt-0.5 text-sm text-ink/65 dark:text-[#b6c0c3]">{detail}</p>
              </div>
            </li>
          ))}
        </ol>
        </aside>
      </section>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <PlanForm />
        <QuoteBar />
      </div>
    </div>
  );
}
