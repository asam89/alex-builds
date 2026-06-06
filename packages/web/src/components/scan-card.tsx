"use client";

interface ScanCardProps {
  title: string;
  description: string;
  icon: "mail" | "key" | "folder" | "code";
  action: string;
  onClick?: () => void;
}

const ICONS: Record<ScanCardProps["icon"], string> = {
  mail: "M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
  key: "M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z",
  folder:
    "M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z",
  code: "M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4",
};

export function ScanCard({ title, description, icon, action, onClick }: ScanCardProps) {
  return (
    <div
      className="rounded-xl border p-5 flex flex-col justify-between transition-colors hover:border-indigo-500/50"
      style={{
        backgroundColor: "var(--color-surface)",
        borderColor: "var(--color-border)",
      }}
    >
      <div>
        <div className="mb-3">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={ICONS[icon]} />
          </svg>
        </div>
        <h4
          className="font-semibold mb-1"
          style={{ color: "var(--color-text)" }}
        >
          {title}
        </h4>
        <p
          className="text-sm mb-4"
          style={{ color: "var(--color-text-muted)" }}
        >
          {description}
        </p>
      </div>
      <button
        onClick={onClick}
        className="w-full rounded-lg py-2 text-sm font-medium text-white transition-colors hover:opacity-90"
        style={{ backgroundColor: "var(--color-accent)" }}
      >
        {action}
      </button>
    </div>
  );
}
