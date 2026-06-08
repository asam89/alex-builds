# SecureMe

**Unified open-source personal security platform** — breach monitoring, secret scanning, GenAI paste protection, all in one lightweight tool.

> Built in public by [Alex Sam](https://github.com/asam89) — senior IT Project Manager & DevOps engineer.

---

## What is SecureMe?

SecureMe protects everyday users against security vulnerabilities by combining capabilities that are normally spread across a dozen different tools:

- **Email Breach Monitoring** — Check if your email appeared in known data breaches (via [HIBP](https://haveibeenpwned.com))
- **Secret Scanner** — 40+ detection patterns for API keys, tokens, and credentials from major providers (OpenAI, AWS, Stripe, GitHub, etc.)
- **Password Audit** — Check passwords against breach databases using k-anonymity (your password is never sent over the network)
- **GenAI Paste Guard** — Chrome extension that intercepts secrets before they reach ChatGPT, Claude, Gemini, and other AI chatbots
- **File Scanner** — Scan local files and directories for leaked secrets and PII
- **Risk Dashboard** — Unified web UI with live severity scoring and actionable findings

## Getting Started

### Prerequisites

- **Node.js** >= 20.0.0
- **npm** >= 10.0.0

### Install & Run

```bash
# Clone the repository
git clone https://github.com/asam89/alex-builds.git
cd alex-builds

# Install all workspace dependencies
npm install

# Start the web dashboard (opens at http://localhost:3000)
npm run dev:web
```

Open **http://localhost:3000** in your browser. You'll see the SecureMe dashboard with your security posture score, scan cards, and protection modules.

### What You Can Do Right Now

| Feature | How to Use | Requirements |
|---------|-----------|--------------|
| **Text Scanner** | Click "Scan Text" on the dashboard, paste any text/code/config | None |
| **Password Audit** | Click "Check Password", enter any password to test | None (uses HIBP k-anonymity) |
| **Email Breach Check** | Click "Check Email", enter your email address | `HIBP_API_KEY` env variable |
| **GenAI Paste Guard** | Load the Chrome extension (see below) | Chrome browser |
| **File Scanner** | Programmatic — import `scanFiles` from `@secureme/core` | None |

### Setting Up Email Breach Checking

The email breach check requires an API key from Have I Been Pwned:

1. Get a key at **https://haveibeenpwned.com/API/Key** (starts at $3.50/month)
2. Create a `.env.local` file in `packages/web/`:
   ```
   HIBP_API_KEY=your-api-key-here
   ```
3. Restart the dev server

The password audit does **not** need an API key — it uses the k-anonymity protocol where only the first 5 characters of your password's SHA-1 hash are sent to the API.

### Installing the Chrome Extension

1. Build the extension:
   ```bash
   npm run build:ext
   ```
2. Open Chrome and go to `chrome://extensions`
3. Enable "Developer mode" (top right)
4. Click "Load unpacked" and select the `packages/browser-ext/dist` folder
5. The SecureMe Paste Guard icon will appear in your toolbar

The extension monitors paste events on ChatGPT, Claude, Gemini, Copilot, Grok, Poe, and Perplexity — **all detection runs 100% locally in your browser**, zero data leaves your device.

## Architecture

```
secureme/
├── packages/
│   ├── core/              # Detection engine, HIBP integration, risk scoring
│   │   └── src/
│   │       ├── detectors/ # Pattern matching engine + 40+ secret patterns
│   │       ├── scanners/  # File scanner (recursive, respects .git/node_modules)
│   │       ├── services/  # HIBP breach/password check, risk scoring
│   │       └── types.ts   # Shared TypeScript types (Finding, BreachRecord, etc.)
│   │
│   ├── web/               # Next.js 15 dashboard
│   │   └── src/
│   │       ├── app/
│   │       │   ├── page.tsx          # Main dashboard (client component)
│   │       │   └── api/scan/         # API route handlers
│   │       │       ├── text/route.ts   # POST /api/scan/text
│   │       │       ├── password/route.ts # POST /api/scan/password
│   │       │       └── breach/route.ts  # POST /api/scan/breach
│   │       ├── components/
│   │       │   ├── risk-score-card.tsx     # Dynamic score ring (A-F grades)
│   │       │   ├── scan-card.tsx           # Clickable scan action cards
│   │       │   ├── feature-card.tsx        # Protection module status cards
│   │       │   ├── findings-table.tsx      # Severity-badged results table
│   │       │   ├── text-scanner-modal.tsx  # Text/code paste scanner modal
│   │       │   ├── password-checker-modal.tsx # Password audit modal
│   │       │   └── breach-checker-modal.tsx   # Email breach check modal
│   │       └── lib/types.ts               # Web-layer type definitions
│   │
│   └── browser-ext/       # Chrome extension (Manifest V3)
│       ├── src/
│       │   ├── background/  # Service worker
│       │   ├── content/     # Paste interception on AI chat sites
│       │   ├── popup/       # Extension popup UI
│       │   └── lib/         # Lightweight browser-side detector
│       └── public/          # manifest.json, popup.html, icons
│
├── package.json           # Workspace root (npm workspaces)
└── tsconfig.base.json     # Shared TypeScript config
```

## API Reference

The web dashboard exposes three API endpoints. These are Next.js Route Handlers that call the core engine directly.

### `POST /api/scan/text`

Scan text for secrets, API keys, tokens, and optionally PII.

**Request:**
```json
{
  "text": "My AWS key is AKIAIOSFODNN7EXAMPLE",
  "enablePii": false
}
```

**Response:**
```json
{
  "findings": [
    {
      "id": "uuid",
      "category": "secret",
      "severity": "critical",
      "title": "AWS Access Key ID",
      "description": "Detected AWS Access Key ID in manual",
      "source": "manual",
      "line": 1,
      "matched": "AKIAIOSFODNN7EXAMPLE",
      "redacted": "AKIA●●●●●●●●●●●●MPLE",
      "detector": "aws-access-key",
      "verified": false,
      "timestamp": "2025-01-01T00:00:00.000Z"
    }
  ],
  "count": 1,
  "scannedAt": "2025-01-01T00:00:00.000Z"
}
```

- Max text length: 500,000 characters
- Set `enablePii: true` to also detect SSNs, credit cards, emails, phone numbers, IPs

### `POST /api/scan/password`

Check if a password has been exposed in data breaches (via HIBP k-anonymity — your password is never sent over the network).

**Request:**
```json
{ "password": "P@ssw0rd123" }
```

**Response:**
```json
{
  "compromised": true,
  "exposureCount": 12345,
  "checkedAt": "2025-01-01T00:00:00.000Z"
}
```

### `POST /api/scan/breach`

Check if an email address appears in known data breaches.

**Request:**
```json
{ "email": "user@example.com" }
```

**Response:**
```json
{
  "email": "user@example.com",
  "breaches": [
    {
      "name": "ExampleBreach",
      "domain": "example.com",
      "breachDate": "2023-01-01",
      "pwnCount": 1000000,
      "dataClasses": ["Email addresses", "Passwords"]
    }
  ],
  "breachCount": 1,
  "checkedAt": "2025-01-01T00:00:00.000Z"
}
```

Requires `HIBP_API_KEY` environment variable.

## Detection Patterns

The core engine detects secrets from 40+ providers:

| Category | Providers / Types |
|----------|-------------------|
| AI/LLM | OpenAI, Anthropic, Google AI (Gemini), Hugging Face |
| Cloud | AWS (Access Key, Secret Key), GCP Service Account, Azure Storage |
| Payment | Stripe (Live Key, Publishable Key) |
| Developer | GitHub (PAT, Fine-grained), GitLab, Slack (Token, Webhook), NPM |
| Email/SMS | SendGrid, Twilio, Mailgun |
| Database | PostgreSQL, MongoDB, MySQL, Redis, MSSQL connection strings |
| Crypto | PEM Private Keys (RSA, EC, DSA), JSON Web Tokens |
| Generic | Secret assignments in code (`api_key=`, `password=`, `token=`, etc.) |
| PII | US Social Security Numbers, Credit Cards (Visa/MC/Amex/Discover), Email Addresses, US Phone Numbers, IP Addresses |

## Risk Scoring

The dashboard calculates a real-time security posture score (0-100) based on your scan results:

| Grade | Score Range | Meaning |
|-------|------------|---------|
| **A** | 90-100 | Clean — no significant issues |
| **B** | 75-89 | Good — minor issues detected |
| **C** | 60-74 | Fair — moderate issues need attention |
| **D** | 40-59 | Poor — significant vulnerabilities |
| **F** | 0-39 | Critical — immediate action required |

**Severity weights:** Critical = 25 pts, High = 15 pts, Medium = 8 pts, Low = 3 pts, Info = 1 pt. Each finding deducts from a perfect 100.

The core engine also includes an advanced scoring algorithm with category weights (secrets 1.5x, credentials 1.3x, vulnerabilities 1.4x, breaches 1.2x) and a verified-finding multiplier (2x).

## Browser Extension

The GenAI Paste Guard intercepts paste events on:
- ChatGPT / OpenAI
- Claude / Anthropic
- Gemini / Google
- Copilot / Microsoft
- Grok (X.ai)
- Poe
- Perplexity

When a secret is detected in pasted content, the extension shows a block/allow overlay before the text reaches the AI chatbot. All detection runs **100% locally in your browser** — zero data leaves your device.

## Available Scripts

All commands are run from the repository root:

```bash
# Development
npm run dev:web          # Start web dashboard at http://localhost:3000
npm run dev:ext          # Start browser extension dev build

# Building
npm run build            # Build all packages
npm run build:core       # Build core engine only
npm run build:web        # Build web dashboard only
npm run build:ext        # Build browser extension only

# Testing & Quality
npm test                 # Run all tests across workspaces
npm run typecheck        # TypeScript type-check all packages
npm run lint             # Lint all packages
```

## Using the Core Engine Programmatically

The `@secureme/core` package can be used as a standalone library:

```typescript
import { detect, checkPassword, checkBreaches, scanFiles, calculateRiskScore } from "@secureme/core";

// Scan text for secrets
const findings = detect("my api_key = 'sk-proj-abc123...'", {
  source: "manual",
  enablePii: true,
});

// Check a password against HIBP (no API key needed)
const exposureCount = await checkPassword("MyPassword123");

// Check email for breaches (requires HIBP API key)
const breaches = await checkBreaches("user@example.com", process.env.HIBP_API_KEY);

// Scan local files/directories
const result = await scanFiles({
  path: "./my-project",
  recursive: true,
  enablePii: false,
  maxDepth: 10,
});

// Calculate risk score
const score = calculateRiskScore(findings, breaches.length, exposureCount > 0 ? 1 : 0);
console.log(score.grade); // "A" through "F"
```

## Roadmap

- [x] Core detection engine with 40+ patterns
- [x] HIBP breach & password checking
- [x] Risk scoring algorithm
- [x] File scanner
- [x] Next.js dashboard with live risk score
- [x] Interactive scan modals (text, password, breach)
- [x] API routes for scan operations
- [x] Findings table with severity badges
- [x] Chrome extension for GenAI paste protection
- [ ] GitHub repository scanning
- [ ] Notion workspace scanning
- [ ] Google Drive / Docs scanning
- [ ] Gmail attachment scanning
- [ ] Scheduled re-scans + alerting
- [ ] React Native mobile companion
- [ ] Cloud storage scanning (S3, GCS, Azure Blob)
- [ ] Community-contributed detection rules

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Core Engine | TypeScript, Node.js |
| Web Dashboard | Next.js 15, React 19, Tailwind CSS 4 |
| Browser Extension | TypeScript, Chrome Manifest V3 |
| Database | SQLite (planned for persistence) |
| External APIs | HIBP v3 (breach + password) |
| Testing | Vitest |
| Package Management | npm workspaces |

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Install dependencies: `npm install`
4. Make your changes and ensure tests pass: `npm test`
5. Type-check: `npm run typecheck`
6. Submit a pull request

## License

MIT

---

*SecureMe is an open-source project by [Alex Sam](https://github.com/asam89). Contributions welcome.*
