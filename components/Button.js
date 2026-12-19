const styles = {
  primary: "bg-ink text-white hover:bg-ink/85 active:scale-[0.98] disabled:bg-ink/50 dark:bg-[#e8ede7] dark:text-ink dark:hover:bg-white",
  accent: "bg-accent text-ink hover:brightness-95 active:scale-[0.98] disabled:opacity-50",
  ghost: "border border-rule bg-white text-ink hover:bg-sheet active:scale-[0.98] disabled:opacity-50 dark:bg-[#202c37] dark:text-[#edf0e9] dark:hover:bg-[#2b3945]",
  danger: "border border-flag/40 bg-white text-flag hover:bg-flag/5 active:scale-[0.98] disabled:opacity-50 dark:bg-[#202c37] dark:text-[#ff9288]",
};

export default function Button({ variant = "primary", className = "", children, ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold transition duration-150 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay dark:focus-visible:outline-[#f0a989] disabled:cursor-not-allowed ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
