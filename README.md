# SecureMe

**Unified open-source personal security platform** — breach monitoring, secret scanning, GenAI paste protection, all in one lightweight tool.

> Built in public by [Alex Sam](https://github.com/asam89) — senior IT Project Manager & DevOps engineer.

---

## What is SecureMe?

SecureMe protects everyday users against security vulnerabilities by combining capabilities that are normally spread across a dozen different tools:

- **Email Breach Monitoring** — Check if your email appeared in known data breaches (via [HIBP](https://haveibeenpwned.com))
- **Secret Scanner** — 40+ detection patterns for API keys, tokens, and credentials from major providers (OpenAI, AWS, Stripe, GitHub, etc.)
- **Password Audit** — Check passwords against breach databases using k-anonymity (no passwords sent over the network)
- **GenAI Paste Guard** — Chrome extension that intercepts secrets before they reach ChatGPT, Claude, Gemini, and other AI chatbots
- **File Scanner** — Scan local files and directories for leaked secrets and PII
- **Risk Dashboard** — Unified web UI with severity scoring and actionable findings

## Architecture

```
secureme/
├── packages/
│   ├── core/              # Detection engine, HIBP integration, risk scoring
│   │   ├── src/
│   │   │   ├── detectors/ # Pattern matching engine + 40+ secret patterns
│   │   │   ├── scanners/  # File scanner (more scanners coming)
│   │   │   └── services/  # HIBP breach/password check, risk scoring
│   │   └── package.json
│   ├── web/               # Next.js dashboard
│   │   ├── src/
│   │   │   ├── app/       # App Router pages
│   │   │   └── components/# Dashboard UI components
│   │   └── package.json
│   └── browser-ext/       # Chrome extension (Manifest V3)
│       ├── src/
│       │   ├── background/# Service worker
│       │   ├── content/   # Paste interception on AI chat sites
│       │   ├── popup/     # Extension popup UI
│       │   └── lib/       # Lightweight browser-side detector
│       └── public/        # manifest.json, popup.html, icons
├── package.json           # Workspace root
└── tsconfig.base.json     # Shared TypeScript config
```

## Quick Start

```bash
# Install dependencies
npm install

# Run the web dashboard
npm run dev:web

# Build the core engine
npm run build:core

# Run tests
npm test

# Build everything
npm run build
```

## Detection Patterns

The core engine detects secrets from 40+ providers:

| Category | Providers |
|----------|-----------|
| AI/LLM | OpenAI, Anthropic, Google AI, Hugging Face |
| Cloud | AWS, GCP, Azure |
| Payment | Stripe |
| Developer | GitHub, GitLab, Slack, NPM, SendGrid, Twilio, Mailgun |
| Database | PostgreSQL, MongoDB, MySQL, Redis connection strings |
| Crypto | PEM private keys, JWT tokens |
| PII | US SSN, credit cards, email addresses, phone numbers, IP addresses |

## Browser Extension

The GenAI Paste Guard intercepts paste events on:
- ChatGPT / OpenAI
- Claude / Anthropic
- Gemini / Google
- Copilot / Microsoft
- Grok, Poe, Perplexity

All detection runs **100% locally in your browser** — zero data leaves your device.

## Roadmap

- [x] Core detection engine with 40+ patterns
- [x] HIBP breach & password checking
- [x] Risk scoring algorithm
- [x] File scanner
- [x] Next.js dashboard skeleton
- [x] Chrome extension for GenAI paste protection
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
| Core Engine | TypeScript (Rust planned for v2) |
| Web Dashboard | Next.js 15, React 19, Tailwind CSS 4 |
| Browser Extension | TypeScript, Manifest V3 |
| Database | SQLite (local-first) |
| APIs | HIBP (free tier) |

## License

MIT

---

*Previously: Alex Sam's public daily build log — updated autonomously by [presence-agent](https://github.com/asam89/presence-agent).*
