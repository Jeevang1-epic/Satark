# Satark System Architecture

## 1. System Overview

Satark (सतर्क) is structured as a modular monorepo that separates contract definitions, API backend services, and interactive user interfaces.

```
                    ┌────────────────────────────┐
                    │      @satark/contracts     │
                    │  (Zod Schemas & Contracts) │
                    └──────────────┬─────────────┘
                                   │
                  ┌────────────────┴────────────────┐
                  ▼                                 ▼
       ┌─────────────────────┐           ┌─────────────────────┐
       │     @satark/api     │           │     @satark/web     │
       │   (Express + Pino)  │◄──────────┤ (React 19 + Vite 6) │
       └─────────────────────┘   /api    └─────────────────────┘
```

---

## 2. Core Components

### 2.1 `@satark/contracts`

- **Location:** `packages/contracts/`
- **Responsibility:** Authoritative data types and validation schemas for all domain entities (`Case`, `Evidence`, `Finding`, `Contradiction`, `Assessment`, `Report`, `HealthData`), envelope formats (`ApiResponseEnvelope`, `ApiErrorEnvelope`), and environment schemas (`ApiEnvSchema`).
- **Design Principle:** Single source of truth. Both API and Web import directly from `@satark/contracts`.

### 2.2 `@satark/api`

- **Location:** `apps/api/`
- **Responsibility:** Backend REST service handling evidence ingestion, orchestrating AI security analysis, and serving health metrics.
- **Key Modules:**
  - `requestId`: Generates and propagates correlation identifiers (`req_<uuid>`).
  - `redactLogger`: Privacy-preserving Pino logger with automated exclusion of PII and raw evidence.
  - `errorHandler`: Converts all exceptions and Zod validation errors into standard `ApiErrorEnvelope` structures.
  - `healthRouter`: Exposes system status and uptime telemetry at `/api/v1/health`.

### 2.3 `@satark/web`

- **Location:** `apps/web/`
- **Responsibility:** User interface providing fraud evidence investigation workflows.
- **Tech Stack:** React 19, React Router 7 (declarative), Vite 6, Tailwind CSS 4 (`@tailwindcss/vite`), Lucide icons.
- **Design Language:** Warm paper background (`#F8F6F0`), high-contrast typography, trust badges, and tactile state indicators.

---

## 3. Privacy & Trust Guarantees

1. **Zero Raw Evidence Logging:** Raw files, base64 data, AI prompts, and full response payloads are strictly excluded from logs.
2. **Deterministic Envelopes:** All network requests and responses use strict envelopes (`data` / `error` + `meta`).
3. **Reproducible Tracing:** Every log message and response includes correlation IDs for auditability.
