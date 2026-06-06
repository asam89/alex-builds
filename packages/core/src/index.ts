// Types
export type {
  Severity,
  FindingCategory,
  ScanSource,
  Finding,
  ScanResult,
  DetectorRule,
  BreachRecord,
  RiskScore,
} from "./types.js";

// Detection engine
export { detect } from "./detectors/engine.js";
export type { DetectionOptions } from "./detectors/engine.js";
export { SECRET_PATTERNS, PII_PATTERNS } from "./detectors/patterns.js";

// Scanners
export { scanFiles } from "./scanners/file-scanner.js";
export type { FileScanOptions } from "./scanners/file-scanner.js";

// Services
export { checkBreaches, checkPassword } from "./services/hibp.js";
export { calculateRiskScore } from "./services/risk-score.js";
