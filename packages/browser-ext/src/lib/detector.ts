/**
 * Lightweight secret detection for the browser extension.
 * Runs entirely in the browser — no data leaves the device.
 */

export interface Detection {
  type: string;
  matched: string;
  redacted: string;
  severity: "critical" | "high" | "medium";
}

interface Pattern {
  id: string;
  name: string;
  severity: Detection["severity"];
  regex: RegExp;
}

const PATTERNS: Pattern[] = [
  // AI keys
  { id: "openai", name: "OpenAI API Key", severity: "critical", regex: /sk-(?:proj-)?[A-Za-z0-9_-]{20,}/g },
  { id: "anthropic", name: "Anthropic API Key", severity: "critical", regex: /sk-ant-api03-[A-Za-z0-9_-]{80,}/g },
  { id: "google-ai", name: "Google AI Key", severity: "critical", regex: /AIzaSy[A-Za-z0-9_-]{33}/g },

  // Cloud
  { id: "aws-key", name: "AWS Access Key", severity: "critical", regex: /(?:AKIA|ABIA|ACCA|ASIA)[0-9A-Z]{16}/g },
  { id: "gcp-sa", name: "GCP Service Account", severity: "critical", regex: /"type"\s*:\s*"service_account"/g },

  // Payment
  { id: "stripe", name: "Stripe Live Key", severity: "critical", regex: /sk_live_[A-Za-z0-9]{24,}/g },

  // Developer
  { id: "github", name: "GitHub Token", severity: "critical", regex: /gh[ps]_[A-Za-z0-9]{36,}/g },
  { id: "slack", name: "Slack Token", severity: "high", regex: /xox[bporas]-[A-Za-z0-9-]{10,}/g },
  { id: "npm", name: "NPM Token", severity: "critical", regex: /npm_[A-Za-z0-9]{36}/g },

  // Crypto
  { id: "private-key", name: "Private Key", severity: "critical", regex: /-----BEGIN (?:RSA |EC |DSA )?PRIVATE KEY-----/g },
  { id: "jwt", name: "JWT Token", severity: "high", regex: /eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g },

  // Database
  { id: "db-url", name: "Database URL", severity: "critical", regex: /(?:mongodb(?:\+srv)?|postgres(?:ql)?|mysql|redis):\/\/[^\s'"]+:[^\s'"]+@[^\s'"]+/g },

  // PII
  { id: "ssn", name: "US SSN", severity: "critical", regex: /\b\d{3}-\d{2}-\d{4}\b/g },
  { id: "credit-card", name: "Credit Card", severity: "critical", regex: /\b(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|3[47][0-9]{13})\b/g },

  // Generic secrets
  { id: "generic", name: "Secret Assignment", severity: "medium", regex: /(?:api[_-]?key|api[_-]?secret|access[_-]?token|auth[_-]?token|secret[_-]?key|password)\s*[=:]\s*['"][A-Za-z0-9+/=_-]{16,}['"]/gi },
];

function redact(value: string): string {
  if (value.length <= 12) return value.slice(0, 3) + "***" + value.slice(-2);
  return value.slice(0, 4) + "*".repeat(Math.min(value.length - 8, 16)) + value.slice(-4);
}

/**
 * Scan text for secrets and PII. Returns detections sorted by severity.
 */
export function scan(text: string): Detection[] {
  const detections: Detection[] = [];
  const seen = new Set<string>();

  for (const pattern of PATTERNS) {
    const regex = new RegExp(pattern.regex.source, pattern.regex.flags);
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
      const value = match[0];
      const key = `${pattern.id}:${value}`;
      if (seen.has(key)) continue;
      seen.add(key);

      detections.push({
        type: pattern.name,
        matched: value,
        redacted: redact(value),
        severity: pattern.severity,
      });
    }
  }

  const order = { critical: 0, high: 1, medium: 2 };
  return detections.sort((a, b) => order[a.severity] - order[b.severity]);
}
