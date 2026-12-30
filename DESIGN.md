# Satark (सतर्क) — Design System Specification (`DESIGN.md`)

> **Design Identity**: **Protective Editorial Intelligence**
> Warm, tactile, archival clarity meets verifiable forensic precision.
> Grounded in `Satark_Project_Control_Pack/design-references/satark-ui-reference.png` and **Modern Web Guidance** platform standards.

---

## 1. Visual Philosophy & Anti-Slop Rules

Satark helps people under high stress ("Digital Arrest", fake police summons, urgent UPI payment threats) pause and verify whether cross-modal evidence actually agrees. The interface must feel like a **calm investigative evidence desk**, never like a dark neon cyber dashboard or a generic AI-agent landing page.

### Do
- Ground the entire product on warm archival ivory paper (`#F6F1E7`) with tactile elevated sheets (`#FBF8F2`, `#FFFFFF`) and subtle warm hairlines (`#DDD4C4`).
- Lead with oversized crisp editorial typography (`Newsreader`) paired with clean tabular UI sans (`Inter`) and precision monospace (`JetBrains Mono`) strictly for hashes, VPAs, case references, timestamps, and rule codes.
- Reserve **Signal Vermilion (`#C84B1A`)** for contradictions, highlighted divergences, and primary brand emphasis — never splash it decoratively everywhere.
- Make every evidence finding traceable to its primary source artifact with visible, working anchor links.
- Use native HTML primitives (`<dialog>` with `closedby="any"`, `scroll-padding-top`, `overscroll-behavior: contain`, `@container scroll-state`) for rock-solid scroll, focus, and dismissal behavior.

### Do Not
- Never ship a dark SaaS hero with swirling decorative paths and low-contrast buttons.
- Never repeat 4-column/5-column icon-in-box SaaS feature card grids.
- Never stack harsh `2px solid black` neo-brutalist offset shadows alongside thick red alarm borders.
- Never trap desktop side rails in narrow `210px` columns with dual horizontal+vertical inner scrollbars, or let sticky sidebars slide underneath the top navigation bar.
- Never fabricate confidence scores or leak demo copy (`₹18,500`, `Section 41A`, `ICICI`) onto live user cases.

---

## 2. Color Tokens (`apps/web/src/styles/tokens.css`)

| Role | Token | Hex | Usage |
| :--- | :--- | :--- | :--- |
| Paper Canvas | `--satark-canvas` | `#F6F1E7` | Primary page background across all routes |
| Subtle Canvas Band | `--satark-canvas-subtle` | `#EFE8DA` | Alternating editorial bands & workspace sidebar strips |
| Elevated Paper | `--satark-paper-elevated` | `#FBF8F2` | Command bars, elevated cards, secondary panels |
| Pure Sheet | `--satark-paper-pure` | `#FFFFFF` | Primary evidence sheets, form surfaces, active viewer cards |
| Muted Paper | `--satark-paper-muted` | `#F2ECE0` | Metadata wells, code blocks, table headers |
| Archival Ink | `--satark-ink` | `#171614` | Primary headings, primary buttons, active borders |
| Secondary Ink | `--satark-ink-secondary` | `#4C4942` | Body copy, descriptions, evidence transcripts |
| Muted Ink | `--satark-ink-muted` | `#767166` | Captions, metadata labels, timestamps |
| Faint Ink | `--satark-ink-faint` | `#A39D91` | Placeholders, inactive decorative dividers |
| Quiet Border | `--satark-border` | `#DDD4C4` | Standard 1px card & section dividers |
| Subtle Border | `--satark-border-subtle` | `#E9E2D5` | Inner row dividers, subtle hairlines |
| Strong Border | `--satark-border-strong` | `#BFB39F` | Interactive hover/focus borders |
| Signal Vermilion | `--satark-signal-orange` | `#C84B1A` | Brand emphasis, key contradiction connectors, UPI mismatch |
| Signal Vermilion Dark | `--satark-signal-orange-dark` | `#9A3610` | High-contrast links/labels on tinted orange backgrounds |
| Signal Vermilion Tint | `--satark-signal-orange-light` | `#FDF2EC` | Mismatch highlight surfaces |
| Signal Vermilion Border | `--satark-signal-orange-border` | `#EBB9A2` | Contradiction panel hairlines |
| Trust Cobalt | `--satark-trust-blue` | `#2E5FA8` | Privacy controls, official verification links, claimed authority |
| Trust Cobalt Tint | `--satark-trust-blue-light` | `#EEF4FB` | Privacy/provenance banners |
| Trust Cobalt Border | `--satark-trust-blue-border` | `#B5CDE9` | Privacy panel borders |
| Sage Verified | `--satark-verified-green` | `#2F6E4E` | Deterministic decode proofs, verified checksums |
| Sage Verified Tint | `--satark-verified-green-light` | `#EDF6F0` | Verification pills |
| Sage Verified Border | `--satark-verified-green-border` | `#ABD3BE` | Verification hairlines |
| Caution Amber | `--satark-caution-amber` | `#B47214` | Cautionary advisories, demo/ephemeral notices |
| Caution Amber Tint | `--satark-caution-amber-light` | `#FCF5E8` | Advisory notes |
| Caution Amber Border | `--satark-caution-amber-border` | `#E5C99A` | Advisory hairlines |
| Alert Crimson | `--satark-danger` | `#B43C32` | High-risk pause verdict & critical coercion flags |
| Alert Crimson Tint | `--satark-danger-light` | `#FBECEB` | Critical verdict soft tint |
| Alert Crimson Border | `--satark-danger-border` | `#EBB9B4` | Critical verdict border |
| Highlighter | `--satark-highlight` | `#FEE79A` | Inline extracted claim markers inside evidence sheets |

---

## 3. Typography System

All fonts are bundled locally via `@fontsource` (zero third-party font network latency or tracking):

- **Editorial Display (`--font-serif`)**: `'Newsreader', Georgia, serif`
  - Hero Headline: `clamp(2.35rem, 4.4vw, 3.85rem)`, weight `600/700`, line-height `1.08`, tracking `-0.025em`.
  - Section Headings: `clamp(1.75rem, 3vw, 2.5rem)`, line-height `1.15`.
  - Workspace Case Title: `1.25rem–1.5rem`, line-height `1.2`.
- **UI Sans (`--font-sans`)**: `'Inter', system-ui, sans-serif`
  - Body copy: `0.9375rem–1rem`, line-height `1.6`, `font-variant-numeric: tabular-nums` on counts, sizes, amounts, and timers.
- **Forensic Mono (`--font-mono`)**: `'JetBrains Mono', ui-monospace, monospace`
  - Exclusively for UPI VPAs, SHA-256 digests, case IDs, timestamps, rule codes, and byte counters.
- **Editorial Annotation (`--font-handwriting`)**: `'Caveat', cursive`
  - Used *sparingly* for 3–5 word margin callouts (never body paragraphs or dense labels).

---

## 4. Layout, Scroll & Responsive Contracts

- **Single Global Header (`--header-height: 4rem`)**: Owned exclusively by `App.tsx`. Sticky at `top: 0` with state-aware scroll border/blur (`@container scroll-state(stuck: top)` + graceful fallback).
- **Root Scroll Offset**: `html { scroll-padding-top: 5.5rem; }` guarantees hash anchors (`#how-it-works`, `#trust`) and focused elements never slip behind the sticky header.
- **Route Scroll Restoration**: Every route transition resets `window.scrollY` to `0`, or smoothly scrolls to a matching `#hash` element.
- **Mobile Navigation (`< 768px`)**: Compact single-row bar (`Satark` wordmark + compact `Demo` pill + `Menu` trigger) opening a native `<dialog>` slide-over navigation drawer with `Esc`, backdrop dismiss, and route auto-close. Zero CTA wrapping or logo collision at `390px`.
- **Evidence Desk Responsive Architecture (`/demo` & `/cases/:caseId`)**:
  - Container max-width: `1440px` (`max-w-[90rem]`).
  - `xl` (`>= 1280px`): 3-column desk — `268px` Evidence Navigator | `minmax(0, 1fr)` Evidence Sheet + Mismatch Stage | `336px` Intelligence & Actions Rail. Sticky side rails anchor at `top: calc(var(--header-height) + 1.25rem)` (`top-[5.25rem]`) so they **never** slide behind the top header.
  - `md` to `xl` (`768px–1279px`): 2-column desk (`248px` Left Navigator + Main Content), with Intelligence & Safe Actions cleanly structured below the center canvas (zero narrow `210px` crushed columns, zero dual inner scrollbars).
  - `< md` (`< 768px`): Guided 4-tab switcher (`Evidence`, `Inspect`, `Mismatch`, `Actions`) pinned cleanly below the global header.

---

## 5. Key Components & Interactive Patterns

- **Ink Underline (`InkUnderline.tsx`)**: Always includes `preserveAspectRatio="none"` so the SVG stroke fits the exact inline span width and sits cleanly below the text baseline without slicing descenders.
- **Core Mismatch Diagram (`MismatchComparison.tsx`)**: Side-by-side `[Claimed Authority] ── (✕ does not match) ──▶ [Decoded Payment Beneficiary]` centerpiece with 3-stage guided reveal, full side-by-side view, and dynamic case-driven evidence anchors.
- **Dossier Dialog (`DossierModal.tsx`)**: Native `<dialog>` opened with `showModal()`, `closedby="any"` (+ Safari pointer-bounds light-dismiss fallback), `overscroll-behavior: contain` on dialog and backdrop, live interactive redaction switches (Phone / UPI / Account / Names), JSON export, and dedicated `@media print` dossier stylesheet.
- **Multi-Modal Evidence Capture (`/check`)**: Drag-and-drop / file browse, instant clipboard screenshot paste (`Ctrl+V`), camera/image capture, inline suspicious text message composer, one-click Sample Scam Pack loader, and resilient dual-mode execution (Zero-Retention Ephemeral Gemini API, Persisted Supabase Vault when healthy, and Local Deterministic offline fallback).
