# Satark (सतर्क) — Multimodal Fraud Evidence Intelligence OS

[![CI](https://github.com/Jeevang1-epic/Satark/actions/workflows/ci.yml/badge.svg)](https://github.com/Jeevang1-epic/Satark/actions/workflows/ci.yml)
[![Node Version](https://img.shields.io/badge/node-24_LTS-green.svg)](https://nodejs.org)
[![Theme](https://img.shields.io/badge/Theme-AI_Security%2C_Privacy_%26_Trust-orange.svg)](#)
[![Team](https://img.shields.io/badge/Team-P--Well-blue.svg)](#)

> **“Fraud arrives as a convincing story. Satark checks whether the evidence agrees.”**

---

## 🛡️ Overview

**Satark** is a privacy-first multimodal fraud evidence intelligence platform built for **Hackathon Theme #12: AI Security, Privacy & Trust**.

Instead of producing opaque fraud probability numbers, Satark serves as an evidence intelligence operating system. It ingests messy cross-modal evidence (call recordings, SMS transcripts, payment slips, chat screenshots, and email headers), verifies temporal and factual consistency across artifacts, synthesizes structured contradiction findings, and generates explainable, cryptographically-verifiable audit dossiers.

---

## 🏛️ Monorepo Architecture

The workspace is organized as a clean npm-native TypeScript monorepo:

```text
Satark/
├── .github/workflows/ci.yml       # GitHub Actions quality pipeline (Node 24)
├── apps/
│   ├── api/                       # Express + Pino REST API & health services
│   └── web/                       # React 19 + Vite + Tailwind CSS 4 Web App
├── packages/
│   └── contracts/                 # Shared Zod schemas, domain models & envelopes
├── docs/
│   └── architecture/              # Architecture Decision Records (ADRs)
├── .env.example                   # Environment configuration template
├── eslint.config.js               # Modern ESLint flat configuration
├── tsconfig.base.json             # Root TypeScript strict base config
└── package.json                   # Root workspace orchestration
```

---

## 🔒 Security, Privacy & Trust Boundaries

Satark is built around strict security and privacy guarantees:

1. **No Sensitive Data Logging:** Request bodies, raw evidence, AI prompts, tokens, phone numbers, and UPI identifiers are strictly excluded and redacted in logger outputs (`apps/api/src/middleware/redactLogger.ts`).
2. **Deterministic Schemas:** All network payloads, entities, and error responses strictly conform to runtime-validated Zod schemas (`@satark/contracts`).
3. **Local Exclusion:** Project control packs, internal notes, and environment secrets are excluded from Git version control.
4. **Transparent Verification:** Evidence findings map directly to timestamped, verifiable source observations.

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: `24.x` (LTS)
- **npm**: `10.x` or newer

### Installation

```bash
# Clone the repository
git clone https://github.com/Jeevang1-epic/Satark.git
cd Satark

# Install all workspace dependencies
npm install

# Copy environment variables
cp .env.example .env
```

### Development

```bash
# Run both Web and API concurrently
npm run dev

# Run API only (default: http://localhost:4000)
npm run dev:api

# Run Web only (default: http://localhost:5173)
npm run dev:web
```

### Quality Assurance & Testing

```bash
# Run test suites across workspaces
npm test

# Typecheck all TypeScript projects
npm run typecheck

# Check code formatting
npm run format:check

# Run linter
npm run lint

# Build all packages and applications
npm run build
```

---

## 📄 License

Proprietary — Developed for Hackathon Submission by **Team P-Well**.
