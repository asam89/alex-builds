"use client";

import { useState } from "react";

interface PasswordResult {
  compromised: boolean;
  exposureCount: number;
}

interface PasswordCheckerModalProps {
  open: boolean;
  onClose: () => void;
}

export function PasswordCheckerModal({ open, onClose }: PasswordCheckerModalProps) {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PasswordResult | null>(null);

  if (!open) return null;

  async function handleCheck() {
    if (!password) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/scan/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Check failed");
        return;
      }

      setResult(data);
    } catch {
      setError("Network error — could not reach the server");
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    setPassword("");
    setResult(null);
    setError(null);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.7)" }}
    >
      <div
        className="w-full max-w-md rounded-xl border p-6"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold" style={{ color: "var(--color-text)" }}>
            Password Audit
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
          Check if a password has appeared in known data breaches. Uses HIBP
          k-anonymity — only a partial hash is sent, your full password never
          leaves your device.
        </p>

        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter password to check"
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

        {result && (
          <div
            className="rounded-lg border p-4 mb-4"
            style={{
              borderColor: result.compromised ? "var(--color-critical)" : "var(--color-low)",
              backgroundColor: result.compromised
                ? "rgba(239,68,68,0.1)"
                : "rgba(34,197,94,0.1)",
            }}
          >
            {result.compromised ? (
              <>
                <p className="font-semibold mb-1" style={{ color: "var(--color-critical)" }}>
                  Compromised
                </p>
                <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
                  This password has been seen{" "}
                  <strong style={{ color: "var(--color-text)" }}>
                    {result.exposureCount.toLocaleString()}
                  </strong>{" "}
                  times in data breaches. You should change it immediately.
                </p>
              </>
            ) : (
              <>
                <p className="font-semibold mb-1" style={{ color: "var(--color-low)" }}>
                  Not Found in Breaches
                </p>
                <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
                  This password was not found in any known data breaches. Keep
                  using a unique password for each account.
                </p>
              </>
            )}
          </div>
        )}

        <button
          onClick={handleCheck}
          disabled={loading || !password}
          className="w-full rounded-lg py-2.5 text-sm font-medium text-white transition-colors disabled:opacity-50"
          style={{ backgroundColor: "var(--color-accent)" }}
        >
          {loading ? "Checking..." : "Check Password"}
        </button>
      </div>
    </div>
  );
}
