"use client";

import { useCallback, useEffect, useState } from "react";

// Public REST API (no key needed) used to show a daily motivation line.
export default function QuoteBar() {
  const [quote, setQuote] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready | error

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const res = await fetch("https://dummyjson.com/quotes/random");
      if (!res.ok) throw new Error("Bad response");
      setQuote(await res.json());
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <aside className="rounded-2xl border border-rule bg-[#f1ead8] px-5 py-5 text-sm dark:bg-[#26323d]" aria-live="polite">
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-clay dark:text-[#f0a989]">A thought for today</p>
      {status === "loading" && (
        <div role="status" className="space-y-2">
          <span className="sr-only">Loading a quote…</span>
          <div className="h-3 w-full animate-pulse rounded bg-ink/10 dark:bg-white/10" />
          <div className="h-3 w-2/3 animate-pulse rounded bg-ink/10 dark:bg-white/10" />
        </div>
      )}
      {status === "error" && (
        <p className="text-ink/75 dark:text-[#d0d5d3]">
          Could not load a quote.{" "}
          <button type="button" onClick={load} className="font-semibold underline underline-offset-2">
            Try again
          </button>
        </p>
      )}
      {status === "ready" && quote && (
        <p className="space-y-3">
          <span className="block font-display text-lg font-semibold leading-relaxed">&ldquo;{quote.quote}&rdquo;</span>
          <span className="block text-ink/60 dark:text-[#a7b0b4]">— {quote.author}</span>
          <button type="button" onClick={load} className="mt-2 font-semibold text-clay underline underline-offset-2 dark:text-[#f0a989]">
            New quote
          </button>
        </p>
      )}
    </aside>
  );
}
