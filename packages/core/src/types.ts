/** Severity level for a detected finding */
export type Severity = "critical" | "high" | "medium" | "low" | "info";

/** Category of security finding */
export type FindingCategory =
  | "secret"
  | "credential"
  | "pii"
  | "breach"
  | "vulnerability"
  | "misconfiguration";

/** Source where the finding was detected */
export type ScanSource =
  | "file"
  | "clipboard"
  | "github"
  | "email"
  | "notion"
  | "browser"
  | "manual";

/** A single detected security finding */
export interface Finding {
  id: string;
  category: FindingCategory;
  severity: Severity;
  title: string;
  description: string;
  source: ScanSource;
  location?: string;
  line?: number;
  matched: string;
  redacted: string;
  detector: string;
  verified: boolean;
  timestamp: string;
}

/** Result of a scan operation */
export interface ScanResult {
  source: ScanSource;
  target: string;
  findings: Finding[];
  scannedAt: string;
  durationMs: number;
}

/** A detector rule definition */
export interface DetectorRule {
  id: string;
  name: string;
  category: FindingCategory;
  severity: Severity;
  pattern: RegExp;
  keywords?: string[];
  verify?: (match: string) => Promise<boolean>;
}

/** Breach record from HIBP or similar */
export interface BreachRecord {
  name: string;
  domain: string;
  breachDate: string;
  addedDate: string;
  pwnCount: number;
  description: string;
  dataClasses: string[];
  isVerified: boolean;
  isSensitive: boolean;
}

/** Risk score summary for a user's security posture */
export interface RiskScore {
  overall: number;
  breakdown: {
    secrets: number;
    breaches: number;
    passwords: number;
    exposure: number;
  };
  grade: "A" | "B" | "C" | "D" | "F";
  lastUpdated: string;
}
