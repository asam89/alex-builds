import type { DetectorRule } from "../types.js";

/**
 * Built-in secret detection patterns.
 * Patterns are sourced from common secret formats across major providers.
 * Each pattern uses a named group `secret` to capture the actual secret value.
 */
export const SECRET_PATTERNS: DetectorRule[] = [
  // --- AI / LLM Provider Keys ---
  {
    id: "openai-api-key",
    name: "OpenAI API Key",
    category: "secret",
    severity: "critical",
    pattern: /sk-(?:proj-)?[A-Za-z0-9_-]{20,}/g,
    keywords: ["openai", "sk-"],
  },
  {
    id: "anthropic-api-key",
    name: "Anthropic API Key",
    category: "secret",
    severity: "critical",
    pattern: /sk-ant-api03-[A-Za-z0-9_-]{93}/g,
    keywords: ["anthropic", "claude", "sk-ant"],
  },
  {
    id: "google-ai-api-key",
    name: "Google AI (Gemini) API Key",
    category: "secret",
    severity: "critical",
    pattern: /AIzaSy[A-Za-z0-9_-]{33}/g,
    keywords: ["google", "gemini", "AIzaSy"],
  },
  {
    id: "huggingface-token",
    name: "Hugging Face Token",
    category: "secret",
    severity: "high",
    pattern: /hf_[A-Za-z0-9]{34,}/g,
    keywords: ["huggingface", "hf_"],
  },

  // --- Cloud Provider Keys ---
  {
    id: "aws-access-key",
    name: "AWS Access Key ID",
    category: "secret",
    severity: "critical",
    pattern: /(?:AKIA|ABIA|ACCA|ASIA)[0-9A-Z]{16}/g,
    keywords: ["aws", "AKIA", "amazon"],
  },
  {
    id: "aws-secret-key",
    name: "AWS Secret Access Key",
    category: "secret",
    severity: "critical",
    pattern: /(?:aws_secret_access_key|AWS_SECRET_ACCESS_KEY)\s*[=:]\s*['"]?([A-Za-z0-9/+=]{40})['"]?/g,
    keywords: ["aws_secret", "AWS_SECRET"],
  },
  {
    id: "gcp-service-account",
    name: "GCP Service Account Key",
    category: "secret",
    severity: "critical",
    pattern: /"type"\s*:\s*"service_account"/g,
    keywords: ["service_account", "private_key_id"],
  },
  {
    id: "azure-storage-key",
    name: "Azure Storage Account Key",
    category: "secret",
    severity: "critical",
    pattern: /AccountKey=[A-Za-z0-9+/=]{88}/g,
    keywords: ["azure", "AccountKey"],
  },

  // --- Payment / Financial ---
  {
    id: "stripe-live-key",
    name: "Stripe Live Key",
    category: "secret",
    severity: "critical",
    pattern: /sk_live_[A-Za-z0-9]{24,}/g,
    keywords: ["stripe", "sk_live"],
  },
  {
    id: "stripe-publishable-key",
    name: "Stripe Publishable Key",
    category: "secret",
    severity: "medium",
    pattern: /pk_live_[A-Za-z0-9]{24,}/g,
    keywords: ["stripe", "pk_live"],
  },

  // --- Developer / SaaS ---
  {
    id: "github-token",
    name: "GitHub Personal Access Token",
    category: "secret",
    severity: "critical",
    pattern: /gh[ps]_[A-Za-z0-9]{36,}/g,
    keywords: ["github", "ghp_", "ghs_"],
  },
  {
    id: "github-fine-grained-token",
    name: "GitHub Fine-Grained Token",
    category: "secret",
    severity: "critical",
    pattern: /github_pat_[A-Za-z0-9]{22}_[A-Za-z0-9]{59}/g,
    keywords: ["github_pat_"],
  },
  {
    id: "gitlab-token",
    name: "GitLab Token",
    category: "secret",
    severity: "critical",
    pattern: /glpat-[A-Za-z0-9_-]{20,}/g,
    keywords: ["gitlab", "glpat-"],
  },
  {
    id: "slack-token",
    name: "Slack Token",
    category: "secret",
    severity: "high",
    pattern: /xox[bporas]-[A-Za-z0-9-]{10,}/g,
    keywords: ["slack", "xoxb", "xoxp"],
  },
  {
    id: "slack-webhook",
    name: "Slack Webhook URL",
    category: "secret",
    severity: "high",
    pattern: /https:\/\/hooks\.slack\.com\/services\/T[A-Z0-9]{8,}\/B[A-Z0-9]{8,}\/[A-Za-z0-9]{24}/g,
    keywords: ["hooks.slack.com"],
  },
  {
    id: "npm-token",
    name: "NPM Access Token",
    category: "secret",
    severity: "critical",
    pattern: /npm_[A-Za-z0-9]{36}/g,
    keywords: ["npm_"],
  },
  {
    id: "sendgrid-api-key",
    name: "SendGrid API Key",
    category: "secret",
    severity: "high",
    pattern: /SG\.[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43}/g,
    keywords: ["sendgrid", "SG."],
  },
  {
    id: "twilio-api-key",
    name: "Twilio API Key",
    category: "secret",
    severity: "high",
    pattern: /SK[0-9a-fA-F]{32}/g,
    keywords: ["twilio", "SK"],
  },
  {
    id: "mailgun-api-key",
    name: "Mailgun API Key",
    category: "secret",
    severity: "high",
    pattern: /key-[0-9a-zA-Z]{32}/g,
    keywords: ["mailgun", "key-"],
  },

  // --- Database ---
  {
    id: "database-url",
    name: "Database Connection String",
    category: "credential",
    severity: "critical",
    pattern: /(?:mongodb(?:\+srv)?|postgres(?:ql)?|mysql|redis|mssql):\/\/[^\s'"]+:[^\s'"]+@[^\s'"]+/g,
    keywords: ["mongodb", "postgres", "mysql", "redis"],
  },

  // --- Cryptographic ---
  {
    id: "private-key-pem",
    name: "Private Key (PEM)",
    category: "secret",
    severity: "critical",
    pattern: /-----BEGIN (?:RSA |EC |DSA )?PRIVATE KEY-----/g,
    keywords: ["PRIVATE KEY", "BEGIN"],
  },
  {
    id: "jwt-token",
    name: "JSON Web Token",
    category: "credential",
    severity: "high",
    pattern: /eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g,
    keywords: ["eyJ", "jwt"],
  },

  // --- Generic / High Entropy ---
  {
    id: "generic-secret-assignment",
    name: "Generic Secret Assignment",
    category: "secret",
    severity: "medium",
    pattern: /(?:api[_-]?key|api[_-]?secret|access[_-]?token|auth[_-]?token|secret[_-]?key|private[_-]?key|password|passwd|credentials)\s*[=:]\s*['"][A-Za-z0-9+/=_-]{16,}['"]/gi,
    keywords: ["api_key", "secret", "token", "password", "credentials"],
  },
];

/** PII detection patterns */
export const PII_PATTERNS: DetectorRule[] = [
  {
    id: "ssn-us",
    name: "US Social Security Number",
    category: "pii",
    severity: "critical",
    pattern: /\b\d{3}-\d{2}-\d{4}\b/g,
    keywords: ["ssn", "social security"],
  },
  {
    id: "credit-card",
    name: "Credit Card Number",
    category: "pii",
    severity: "critical",
    pattern: /\b(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|3[47][0-9]{13}|6(?:011|5[0-9]{2})[0-9]{12})\b/g,
    keywords: ["card", "visa", "mastercard", "amex"],
  },
  {
    id: "email-address",
    name: "Email Address",
    category: "pii",
    severity: "low",
    pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
    keywords: ["email", "@"],
  },
  {
    id: "phone-us",
    name: "US Phone Number",
    category: "pii",
    severity: "medium",
    pattern: /\b(?:\+1[-.\s]?)?\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}\b/g,
    keywords: ["phone", "tel"],
  },
  {
    id: "ip-address",
    name: "IP Address",
    category: "pii",
    severity: "low",
    pattern: /\b(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\b/g,
    keywords: ["ip", "address"],
  },
];
