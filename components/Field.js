export default function Field({ label, htmlFor, error, hint, children }) {
  return (
    <div className="space-y-1">
      <label htmlFor={htmlFor} className="block text-sm font-semibold">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-ink/60">{hint}</p>}
      {error && (
        <p role="alert" className="text-xs font-medium text-flag dark:text-[#ff9288]">
          {error}
        </p>
      )}
    </div>
  );
}

export const inputClass =
  "w-full rounded-lg border border-rule bg-white px-3 py-2.5 text-sm text-ink placeholder:text-ink/40 transition-colors focus:border-clay focus:outline-none focus:ring-2 focus:ring-clay/20 dark:border-[#45515b] dark:bg-[#202c37] dark:text-[#edf0e9] dark:placeholder:text-[#a7b0b4]";
