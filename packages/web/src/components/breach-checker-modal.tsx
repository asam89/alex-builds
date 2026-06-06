"use client";

import { useState } from "react";

interface BreachRecord {
  name: string;
  domain: string;
  breachDate: string;
  pwnCount: number;
  dataClasses: string[];
  isVerified: boolean;
}

interface BreachCheckerModalProps {
  open: boolean;
  onClose: () => void;
}

export function BreachCheckerModal({ open, onClose }: BreachCheckerModalProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [breaches, setBreaches] = useState<BreachRecord[] | null>(null);

  if (!open) return null;

  async function handleCheck() {
    if (!email.trim()) return;
    setLoading(true);
    setError(null);
    setBreaches(null);

    try {
      const res = await fetch("/api/scan/breach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Check failed");
        if (data.hint) setError((prev) => `${prev} — ${data.hint}`);
        return;
      }

      setBreaches(data.breaches);
    } catch {
      setError("Network error — could not reach the server");
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    setEmail("");
    setBreaches(null);
    setError(null);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.7)" }}
    >
      <div
        className="w-full max-w-lg rounded-xl border p-6"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold" style={{ color: "var(--color-text)" }}>
            Email Breach Check
          </h3>
          <button
            onClick={handleClose}
            className="text-sm px-2 py-1 rounded"
            style={{ color: "var(--color-text-muted)" }}
          >
            Close
          </button>
        </div>

        <p className="text-sm mb-4" style={{ color: "var(--color-text-muted)" }}>
          Check if your email has appeared in known data breaches via{" "}
          <a
            href="https://haveibeenpwned.com"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "var(--color-accent)" }}
          >
            Have I Been Pwned
          </a>
          . Requires an HIBP API key configured on the server.
        </p>

        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-lg border p-3 text-sm mb-4"
          style={{
            backgroundColor: "var(--color-bg)",
            borderColor: "var(--color-border)",
            color: "var(--color-text)",
          }}
          onKeyDown={(e) => e.key === "Enter" && handleCheck()}
        />

        {error && (
          <p className="text-sm mb-3" style={{ color: "var(--color-critical)" }}>
            {error}
          </p>
        )}

        {breaches !== null && (
          <div className="mb-4 max-h-64 overflow-y-auto">
            {breaches.length === 0 ? (
              <div
                className="rounded-lg border p-4"
                style={{
                  borderColor: "var(--color-low)",
                  backgroundColor: "rgba(34,197,94,0.1)",
                }}
              >
                <p className="font-semibold" style={{ color: "var(--color-low)" }}>
                  No breaches found
                </p>
                <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
                  This email was not found in any known data breaches.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-sm font-medium mb-2" style={{ color: "var(--color-critical)" }}>
                  Found in {breaches.length} breach{breaches.length !== 1 ? "es" : ""}
                </p>
                {breaches.map((b) => (
                  <div
                    key={b.name}
                    className="rounded-lg border p-3"
                    style={{
                      borderColor: "var(--color-border)",
                      backgroundColor: "rgba(239,68,68,0.05)",
                    }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-sm" style={{ color: "var(--color-text)" }}>
                        {b.name}
                      </span>
                      <span className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                        {b.breachDate}
                      </span>
                    </div>
                    <p className="text-xs mb-1" style={{ color: "var(--color-text-muted)" }}>
                      {b.pwnCount.toLocaleString()} accounts affected
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {b.dataClasses.map((dc) => (
                        <span
                          key={dc}
                          className="rounded px-1.5 py-0.5 text-xs"
                          style={{
                            backgroundColor: "var(--color-surface-hover)",
                            color: "var(--color-text-muted)",
                          }}
                        >
                          {dc}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <button
          onClick={handleCheck}
          disabled={loading || !email.trim()}
          className="w-full rounded-lg py-2.5 text-sm font-medium text-white transition-colors disabled:opacity-50"
          style={{ backgroundColor: "var(--color-accent)" }}
        >
          {loading ? "Checking..." : "Check Email"}
        </button>
      </div>
    </div>
  );
}
