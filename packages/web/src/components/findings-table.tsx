"use client";

import type { Finding } from "@/lib/types";

interface FindingsTableProps {
  findings: Finding[];
  onClear: () => void;
}

const SEVERITY_COLORS: Record<string, string> = {
  critical: "var(--color-critical)",
  high: "var(--color-high)",
  medium: "var(--color-medium)",
  low: "var(--color-low)",
  info: "var(--color-info)",
};

const SEVERITY_BG: Record<string, string> = {
  critical: "rgba(239,68,68,0.15)",
  high: "rgba(249,115,22,0.15)",
  medium: "rgba(234,179,8,0.15)",
  low: "rgba(34,197,94,0.15)",
  info: "rgba(59,130,246,0.15)",
};

export function FindingsTable({ findings, onClear }: FindingsTableProps) {
  if (findings.length === 0) {
    return (
      <div
        className="rounded-xl border p-8 text-center"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
        }}
      >
        <p className="text-lg mb-2" style={{ color: "var(--color-text-muted)" }}>
          No findings yet
        </p>
        <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
          Run your first scan to see results here. Start with a text scan or
          password check.
        </p>
      </div>
    );
  }

  const criticalCount = findings.filter((f) => f.severity === "critical").length;
  const highCount = findings.filter((f) => f.severity === "high").length;
  const mediumCount = findings.filter((f) => f.severity === "medium").length;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <h3 className="text-xl font-semibold" style={{ color: "var(--color-text)" }}>
            Findings ({findings.length})
          </h3>
          <div className="flex gap-2">
            {criticalCount > 0 && (
              <span
                className="rounded-full px-2 py-0.5 text-xs font-medium"
                style={{ backgroundColor: SEVERITY_BG.critical, color: SEVERITY_COLORS.critical }}
              >
                {criticalCount} Critical
              </span>
            )}
            {highCount > 0 && (
              <span
                className="rounded-full px-2 py-0.5 text-xs font-medium"
                style={{ backgroundColor: SEVERITY_BG.high, color: SEVERITY_COLORS.high }}
              >
                {highCount} High
              </span>
            )}
            {mediumCount > 0 && (
              <span
                className="rounded-full px-2 py-0.5 text-xs font-medium"
                style={{ backgroundColor: SEVERITY_BG.medium, color: SEVERITY_COLORS.medium }}
              >
                {mediumCount} Medium
              </span>
            )}
          </div>
        </div>
        <button
          onClick={onClear}
          className="text-sm px-3 py-1.5 rounded-lg border"
          style={{
            borderColor: "var(--color-border)",
            color: "var(--color-text-muted)",
          }}
        >
          Clear
        </button>
      </div>

      <div
        className="rounded-xl border overflow-hidden"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
        }}
      >
        <table className="w-full text-sm">
          <thead>
            <tr
              style={{
                backgroundColor: "var(--color-surface-hover)",
                borderBottom: "1px solid var(--color-border)",
              }}
            >
              <th className="text-left px-4 py-3 font-medium" style={{ color: "var(--color-text-muted)" }}>
                Severity
              </th>
              <th className="text-left px-4 py-3 font-medium" style={{ color: "var(--color-text-muted)" }}>
                Type
              </th>
              <th className="text-left px-4 py-3 font-medium" style={{ color: "var(--color-text-muted)" }}>
                Detected Value
              </th>
              <th className="text-left px-4 py-3 font-medium" style={{ color: "var(--color-text-muted)" }}>
                Location
              </th>
            </tr>
          </thead>
          <tbody>
            {findings.map((finding) => (
              <tr
                key={finding.id}
                style={{ borderBottom: "1px solid var(--color-border)" }}
              >
                <td className="px-4 py-3">
                  <span
                    className="rounded-full px-2 py-0.5 text-xs font-semibold uppercase"
                    style={{
                      backgroundColor: SEVERITY_BG[finding.severity] ?? SEVERITY_BG.info,
                      color: SEVERITY_COLORS[finding.severity] ?? SEVERITY_COLORS.info,
                    }}
                  >
                    {finding.severity}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div>
                    <span className="font-medium" style={{ color: "var(--color-text)" }}>
                      {finding.title}
                    </span>
                    <p className="text-xs mt-0.5" style={{ color: "var(--color-text-muted)" }}>
                      {finding.detector}
                    </p>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <code
                    className="text-xs px-2 py-1 rounded font-mono"
                    style={{
                      backgroundColor: "var(--color-bg)",
                      color: "var(--color-text-muted)",
                    }}
                  >
                    {finding.redacted}
                  </code>
                </td>
                <td className="px-4 py-3 text-xs" style={{ color: "var(--color-text-muted)" }}>
                  {finding.line ? `Line ${finding.line}` : finding.source}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
