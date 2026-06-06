export function RiskScoreCard() {
  // Placeholder — will be wired to the core engine
  const score = 100;
  const grade = "A";

  return (
    <div
      className="rounded-xl border p-6 flex flex-col items-center justify-center"
      style={{
        backgroundColor: "var(--color-surface)",
        borderColor: "var(--color-border)",
      }}
    >
      <p
        className="text-sm font-medium mb-4 uppercase tracking-wider"
        style={{ color: "var(--color-text-muted)" }}
      >
        Security Score
      </p>
      <div className="relative mb-4">
        <svg width="120" height="120" viewBox="0 0 120 120">
          <circle
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke="var(--color-border)"
            strokeWidth="8"
          />
          <circle
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke="var(--color-low)"
            strokeWidth="8"
            strokeDasharray={`${(score / 100) * 327} 327`}
            strokeLinecap="round"
            transform="rotate(-90 60 60)"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold" style={{ color: "var(--color-text)" }}>
            {score}
          </span>
          <span
            className="text-xs font-medium"
            style={{ color: "var(--color-text-muted)" }}
          >
            Grade {grade}
          </span>
        </div>
      </div>
      <p className="text-sm text-center" style={{ color: "var(--color-text-muted)" }}>
        No issues detected. Run a scan to get your full security assessment.
      </p>
    </div>
  );
}
