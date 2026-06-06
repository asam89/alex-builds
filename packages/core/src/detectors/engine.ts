import { randomUUID } from "node:crypto";
import type { DetectorRule, Finding, ScanSource } from "../types.js";
import { SECRET_PATTERNS, PII_PATTERNS } from "./patterns.js";

export interface DetectionOptions {
  source: ScanSource;
  location?: string;
  enablePii?: boolean;
  customRules?: DetectorRule[];
}

/**
 * Redact a matched secret for safe display.
 * Shows first 4 and last 4 characters, masks the middle.
 */
function redact(value: string): string {
  if (value.length <= 12) {
    return value.slice(0, 3) + "***" + value.slice(-2);
  }
  return value.slice(0, 4) + "●".repeat(Math.min(value.length - 8, 20)) + value.slice(-4);
}

/**
 * Find the line number of a match within content.
 */
function getLineNumber(content: string, index: number): number {
  return content.slice(0, index).split("\n").length;
}

/**
 * Core detection engine. Runs all configured patterns against input text
 * and returns structured findings.
 */
export function detect(content: string, options: DetectionOptions): Finding[] {
  const findings: Finding[] = [];
  const seen = new Set<string>();

  const rules: DetectorRule[] = [
    ...SECRET_PATTERNS,
    ...(options.enablePii ? PII_PATTERNS : []),
    ...(options.customRules ?? []),
  ];

  for (const rule of rules) {
    const pattern = new RegExp(rule.pattern.source, rule.pattern.flags);
    let match: RegExpExecArray | null;

    while ((match = pattern.exec(content)) !== null) {
      const matched = match[1] ?? match[0];
      const dedupKey = `${rule.id}:${matched}`;

      if (seen.has(dedupKey)) continue;
      seen.add(dedupKey);

      findings.push({
        id: randomUUID(),
        category: rule.category,
        severity: rule.severity,
        title: rule.name,
        description: `Detected ${rule.name} in ${options.source}`,
        source: options.source,
        location: options.location,
        line: getLineNumber(content, match.index),
        matched,
        redacted: redact(matched),
        detector: rule.id,
        verified: false,
        timestamp: new Date().toISOString(),
      });
    }
  }

  return findings.sort((a, b) => {
    const order = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
    return order[a.severity] - order[b.severity];
  });
}
