# ADR 0001: Monorepo Foundation and Shared Contracts

## Status

Accepted

## Context

Satark requires a clean, maintainable architecture for building a privacy-first multimodal fraud evidence intelligence operating system during the hackathon. The system comprises shared data contracts, a backend REST API, and a frontend client.

## Decision

1. **Monorepo Architecture:** We adopt an npm-native workspaces monorepo structure with `@satark/contracts`, `@satark/api`, and `@satark/web`.
2. **Runtime Lock:** Target Node.js 24 LTS across development, build tooling, and GitHub Actions CI.
3. **Contracts Package:** Use Zod in `@satark/contracts` as the authoritative source of truth for all domain entities and network payloads.
4. **Privacy-Preserving Logging:** Implement redacted Pino logging in `@satark/api` to ensure no sensitive customer data or raw evidence is ever exposed to server logs.
5. **Modern Frontend:** React 19 + React Router 7 + Vite + Tailwind CSS 4 with custom warm paper aesthetics.

## Consequences

- **Positive:** Full end-to-end type safety, deterministic API contracts, zero credential/PII leaks in logs, fast developer iteration, and continuous CI verification.
- **Negative:** Requires workspace build discipline before publishing or consuming subpackages.
