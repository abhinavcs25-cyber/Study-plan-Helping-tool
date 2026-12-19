export default function ProgressBar({ done, total }) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <div aria-label="Plan task progress">
      <div className="mb-2 flex justify-between text-xs font-semibold">
        <span>
          {done} of {total} tasks done
        </span>
        <span className="text-pine dark:text-[#9bd2bd]">{pct}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={`${pct}% of tasks complete`}
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2.5 overflow-hidden rounded-full bg-rule dark:bg-[#45515b]"
      >
        <div className="h-full rounded-full bg-pine transition-all duration-300 motion-reduce:transition-none" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
