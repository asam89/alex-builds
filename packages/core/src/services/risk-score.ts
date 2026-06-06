import type { Finding, RiskScore } from "../types.js";

const SEVERITY_WEIGHTS = {
  critical: 25,
  high: 15,
  medium: 8,
  low: 3,
  info: 1,
};

const CATEGORY_WEIGHTS = {
  secret: 1.5,
  credential: 1.3,
  pii: 1.0,
  breach: 1.2,
  vulnerability: 1.4,
  misconfiguration: 0.8,
};

function calculateGrade(score: number): RiskScore["grade"] {
  if (score >= 90) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  if (score >= 40) return "D";
  return "F";
}

/**
 * Calculate a risk score (0-100) from scan findings and breach data.
 * 100 = perfectly clean, 0 = severely compromised.
 */
export function calculateRiskScore(
  findings: Finding[],
  breachCount: number,
  compromisedPasswordCount: number
): RiskScore {
  let secretsPenalty = 0;
  let breachesPenalty = 0;
  let passwordsPenalty = 0;
  let exposurePenalty = 0;

  for (const finding of findings) {
    const base = SEVERITY_WEIGHTS[finding.severity];
    const categoryMul = CATEGORY_WEIGHTS[finding.category];
    const verifiedMul = finding.verified ? 2 : 1;
    const penalty = base * categoryMul * verifiedMul;

    if (finding.category === "secret" || finding.category === "credential") {
      secretsPenalty += penalty;
    } else if (finding.category === "breach") {
      breachesPenalty += penalty;
    } else {
      exposurePenalty += penalty;
    }
  }

  breachesPenalty += breachCount * 5;
  passwordsPenalty += compromisedPasswordCount * 10;

  const secretsScore = Math.max(0, 100 - secretsPenalty);
  const breachesScore = Math.max(0, 100 - breachesPenalty);
  const passwordsScore = Math.max(0, 100 - passwordsPenalty);
  const exposureScore = Math.max(0, 100 - exposurePenalty);

  const overall = Math.round(
    secretsScore * 0.35 +
    breachesScore * 0.25 +
    passwordsScore * 0.25 +
    exposureScore * 0.15
  );

  return {
    overall,
    breakdown: {
      secrets: secretsScore,
      breaches: breachesScore,
      passwords: passwordsScore,
      exposure: exposureScore,
    },
    grade: calculateGrade(overall),
    lastUpdated: new Date().toISOString(),
  };
}
