"use client";

import { useState, useMemo } from "react";
import { RiskScoreCard } from "@/components/risk-score-card";
import { ScanCard } from "@/components/scan-card";
import { FeatureCard } from "@/components/feature-card";
import { FindingsTable } from "@/components/findings-table";
import { TextScannerModal } from "@/components/text-scanner-modal";
import { PasswordCheckerModal } from "@/components/password-checker-modal";
import { BreachCheckerModal } from "@/components/breach-checker-modal";
import type { Finding } from "@/lib/types";

type ModalType = "text" | "password" | "breach" | null;

function calculateScore(findings: Finding[]): { score: number; grade: string } {
  if (findings.length === 0) return { score: 100, grade: "A" };

  const weights: Record<string, number> = {
    critical: 25,
    high: 15,
    medium: 8,
    low: 3,
    info: 1,
  };

  let penalty = 0;
  for (const f of findings) {
    penalty += weights[f.severity] ?? 1;
  }

  const score = Math.max(0, 100 - penalty);
  const grade =
    score >= 90 ? "A" : score >= 75 ? "B" : score >= 60 ? "C" : score >= 40 ? "D" : "F";

  return { score, grade };
}

export default function HomePage() {
  const [findings, setFindings] = useState<Finding[]>([]);
  const [activeModal, setActiveModal] = useState<ModalType>(null);

  const { score, grade } = useMemo(() => calculateScore(findings), [findings]);

  function handleTextResults(newFindings: Finding[]) {
    setFindings((prev) => [...prev, ...newFindings]);
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "var(--color-bg)" }}>
      {/* Header */}
      <header
        className="border-b px-6 py-4"
        style={{ borderColor: "var(--color-border)" }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-lg text-white font-bold text-sm"
              style={{ backgroundColor: "var(--color-accent)" }}
            >
              SM
            </div>
            <h1 className="text-xl font-semibold" style={{ color: "var(--color-text)" }}>
              SecureMe
            </h1>
            <span
              className="rounded-full px-2 py-0.5 text-xs font-medium"
              style={{
                backgroundColor: "var(--color-accent)",
                color: "white",
                opacity: 0.8,
              }}
            >
              v0.1.0-alpha
            </span>
          </div>
          <nav className="flex items-center gap-6 text-sm" style={{ color: "var(--color-text-muted)" }}>
            <a href="#" className="hover:text-white transition-colors">Dashboard</a>
            <a href="#" className="hover:text-white transition-colors">Scans</a>
            <a href="#" className="hover:text-white transition-colors">Breaches</a>
            <a href="#" className="hover:text-white transition-colors">Settings</a>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* Hero Section */}
        <section className="mb-10">
          <h2
            className="text-3xl font-bold mb-2"
            style={{ color: "var(--color-text)" }}
          >
            Your Security Posture
          </h2>
          <p style={{ color: "var(--color-text-muted)" }}>
            Monitor breaches, scan for leaked secrets, and protect your digital
            identity — all in one place.
          </p>
        </section>

        {/* Risk Score + Quick Scans */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
          <RiskScoreCard score={score} grade={grade} findingsCount={findings.length} />
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <ScanCard
              title="Email Breach Check"
              description="Check if your email has appeared in known data breaches"
              icon="mail"
              action="Check Email"
              onClick={() => setActiveModal("breach")}
            />
            <ScanCard
              title="Password Audit"
              description="Verify passwords haven't been exposed in breaches"
              icon="key"
              action="Check Password"
              onClick={() => setActiveModal("password")}
            />
            <ScanCard
              title="Text Scanner"
              description="Paste any text, code, or config to scan for leaked secrets"
              icon="folder"
              action="Scan Text"
              onClick={() => setActiveModal("text")}
            />
            <ScanCard
              title="GitHub Repos"
              description="Scan your public repositories for exposed credentials"
              icon="code"
              action="Coming Soon"
            />
          </div>
        </div>

        {/* Feature Grid */}
        <section className="mb-10">
          <h3 className="text-xl font-semibold mb-6" style={{ color: "var(--color-text)" }}>
            Protection Modules
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard
              title="GenAI Paste Guard"
              description="Chrome extension that intercepts secrets before they reach ChatGPT, Claude, or Gemini"
              status="active"
            />
            <FeatureCard
              title="Breach Monitor"
              description="Continuous monitoring of your emails and accounts for new data breaches"
              status="active"
            />
            <FeatureCard
              title="Secret Scanner"
              description="40+ detection patterns for API keys, tokens, and credentials across major providers"
              status="active"
            />
            <FeatureCard
              title="Notion Scanner"
              description="Scan your Notion workspace for accidentally shared secrets and credentials"
              status="coming-soon"
            />
            <FeatureCard
              title="Mobile Companion"
              description="Push alerts, clipboard guard, and permission auditing on your phone"
              status="coming-soon"
            />
            <FeatureCard
              title="Cloud Storage Scan"
              description="Scan S3 buckets, Google Drive, and other cloud storage for leaked secrets"
              status="coming-soon"
            />
          </div>
        </section>

        {/* Findings */}
        <section>
          <FindingsTable findings={findings} onClear={() => setFindings([])} />
        </section>
      </main>

      {/* Footer */}
      <footer
        className="border-t px-6 py-6 mt-16"
        style={{ borderColor: "var(--color-border)" }}
      >
        <div
          className="mx-auto max-w-7xl flex items-center justify-between text-sm"
          style={{ color: "var(--color-text-muted)" }}
        >
          <p>SecureMe v0.1.0 — Open Source Personal Security</p>
          <div className="flex gap-4">
            <a
              href="https://github.com/asam89/alex-builds"
              className="hover:text-white transition-colors"
            >
              GitHub
            </a>
            <a href="#" className="hover:text-white transition-colors">
              Docs
            </a>
            <a href="#" className="hover:text-white transition-colors">
              MIT License
            </a>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <TextScannerModal
        open={activeModal === "text"}
        onClose={() => setActiveModal(null)}
        onResults={handleTextResults}
      />
      <PasswordCheckerModal
        open={activeModal === "password"}
        onClose={() => setActiveModal(null)}
      />
      <BreachCheckerModal
        open={activeModal === "breach"}
        onClose={() => setActiveModal(null)}
      />
    </div>
  );
}
