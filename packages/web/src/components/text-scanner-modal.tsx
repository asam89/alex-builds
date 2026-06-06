"use client";

import { useState } from "react";
import type { Finding } from "@/lib/types";

interface TextScannerModalProps {
  open: boolean;
  onClose: () => void;
  onResults: (findings: Finding[]) => void;
}

export function TextScannerModal({ open, onClose, onResults }: TextScannerModalProps) {
  const [text, setText] = useState("");
  const [enablePii, setEnablePii] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleScan() {
    if (!text.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/scan/text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, enablePii }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Scan failed");
        return;
      }

      onResults(data.findings);
      onClose();
      setText("");
    } catch {
      setError("Network error — could not reach the server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.7)" }}
    >
      <div
        className="w-full max-w-xl rounded-xl border p-6"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold" style={{ color: "var(--color-text)" }}>
            Text / Paste Scanner
          </h3>
          <button
            onClick={onClose}
            className="text-sm px-2 py-1 rounded"
            style={{ color: "var(--color-text-muted)" }}
          >
            Close
          </button>
        </div>

        <p className="text-sm mb-4" style={{ color: "var(--color-text-muted)" }}>
          Paste any text, code snippet, config file, or chat message to scan for
          secrets, API keys, tokens, and credentials.
        </p>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste text here to scan for secrets..."
          rows={8}
          className="w-full rounded-lg border p-3 text-sm font-mono resize-y mb-3"
          style={{
            backgroundColor: "var(--color-bg)",
            borderColor: "var(--color-border)",
            color: "var(--color-text)",
          }}
        />

        <label className="flex items-center gap-2 mb-4 text-sm cursor-pointer" style={{ color: "var(--color-text-muted)" }}>
          <input
            type="checkbox"
            checked={enablePii}
            onChange={(e) => setEnablePii(e.target.checked)}
            className="rounded"
          />
          Also scan for PII (SSN, credit cards, phone numbers)
        </label>

        {error && (
          <p className="text-sm mb-3" style={{ color: "var(--color-critical)" }}>
            {error}
          </p>
        )}

        <button
          onClick={handleScan}
          disabled={loading || !text.trim()}
          className="w-full rounded-lg py-2.5 text-sm font-medium text-white transition-colors disabled:opacity-50"
          style={{ backgroundColor: "var(--color-accent)" }}
        >
          {loading ? "Scanning..." : "Scan for Secrets"}
        </button>
      </div>
    </div>
  );
}
