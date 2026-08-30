/**
 * Load shedding stage rendered as signal bars, 1-8. Bars grow in sequence so a
 * stage change reads as a physical rise rather than a number swap.
 */
export default function StageBars({ stage, animate = true }: { stage: number | null; animate?: boolean }) {
  return (
    <span className="stage-bars" role="img" aria-label={stage ? `Stage ${stage} of 8` : "Stage unknown"}>
      {Array.from({ length: 8 }).map((_, i) => (
        <span
          key={i}
          className={`stage-bar ${stage && i < stage ? "filled" : ""} ${animate ? "animate-bar-rise" : ""}`}
          style={{ height: `${8 + i * 2}px`, animationDelay: animate ? `${i * 45}ms` : undefined }}
        />
      ))}
    </span>
  );
}
