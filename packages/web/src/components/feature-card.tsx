interface FeatureCardProps {
  title: string;
  description: string;
  status: "active" | "coming-soon";
}

export function FeatureCard({ title, description, status }: FeatureCardProps) {
  return (
    <div
      className="rounded-xl border p-5 transition-colors hover:border-indigo-500/50"
      style={{
        backgroundColor: "var(--color-surface)",
        borderColor: "var(--color-border)",
        opacity: status === "coming-soon" ? 0.6 : 1,
      }}
    >
      <div className="flex items-center justify-between mb-3">
        <h4
          className="font-semibold"
          style={{ color: "var(--color-text)" }}
        >
          {title}
        </h4>
        <span
          className="rounded-full px-2.5 py-0.5 text-xs font-medium"
          style={{
            backgroundColor:
              status === "active"
                ? "rgba(34, 197, 94, 0.15)"
                : "rgba(234, 179, 8, 0.15)",
            color: status === "active" ? "var(--color-low)" : "var(--color-medium)",
          }}
        >
          {status === "active" ? "Active" : "Coming Soon"}
        </span>
      </div>
      <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
        {description}
      </p>
    </div>
  );
}
