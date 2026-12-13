# ClearChat — Privacy-Aware and Responsible AI Chat Interface

**University:** University of West London  
**Module:** CP70070E — Responsible AI (Assessment Task 1)  
**Type:** Browser-Based Interactive Research Prototype  
**Stack:** React 18, TypeScript (strict), Vite, Tailwind CSS, Zustand, React Router (`HashRouter`), Vitest, React Testing Library

---

## Overview

ClearChat is a client-side research prototype demonstrating how responsible interface design can support informed decision-making before users submit potentially sensitive personal, medical, financial, or workplace information to conversational AI systems.

### Research Integrity & Key Disclaimers

- **Simulated Assistant:** No real AI model or external API is connected. Replies are generated locally by deterministic keyword templates (`src/lib/assistant/simulated.ts`) and always labelled `"Simulated reply"`.
- **Deterministic Rule-Based Detection:** Sensitive-information detection uses deterministic regular expressions, Luhn validation, and starter lexicons (`src/lib/detection/`). It does not guarantee complete detection (`"No flags does not mean safe."`).
- **Personal Names Limitation:** Personal names are deliberately **not** auto-detected; users may mark missed names or phrases via `"You missed something."` (`USER_TERM`).
- **Illustrative Policy Profiles:** Provider policy profiles (`src/lib/policy/profiles.json`) are dated, illustrative summaries—not live policy integrations and not legal advice.
- **Unencrypted Local Storage:** All state persists locally in browser `localStorage` under the `clearchat:` namespace. **`localStorage` is not encrypted.** Use synthetic data only.

---

## Features

1. **Pre-Send Detection & Live Composer Highlighting (`/`):** Highlights 13 rule categories using colour, underlines, and severity icons (`High` / `Medium`), displays live counts, and provides a `"You missed something."` workflow.
2. **Accessible Review Drawer (`ReviewPanel`):** Per-flag explanations, illustrative policy consequences, `Keep` / `Redact` / `Replace with placeholder` / `Dismiss as wrong` actions, `"Redact all high-risk"`, and an always-available `"Send unchanged"` option.
3. **Data Journey Card:** Post-send breakdown of shared vs withheld categories, selected actions, and illustrative profile implications.
4. **Feedback & Learning Log:** User-directed rule configuration (`USER_TERM` and rule+term `allowlist`) with immediate application to subsequent messages and full `Undo` support.
5. **Privacy Activity Dashboard (`/dashboard`):** Lightweight SVG visualisations, category counts, retention summaries, JSON export, and central `clearAll()` local data deletion.
6. **Controls (`/controls`):** Demonstration-only training opt-out & auto-delete toggles, custom term management, allowlist management, and settings reset.
7. **Fairness Testing (`/fairness`):** Synthetic fixture evaluation across UK, Nepali (`+977`), Indian (`+91`), and US (`+1`) phones, UK postcodes, identifiers, and diverse naming conventions (Before vs After `USER_TERM`).
8. **About & EU Trustworthy AI Mapping (`/about`):** Architecture rationale, EU Trustworthy AI framework table, limitations, and dated source links.
9. **Researcher & Baseline Modes (`/researcher`, `?researcher=1`, `?mode=baseline`):** Participant ID, ClearChat vs Baseline A/B toggle, T1–T6 task timers, S1–S3 scenario viewer, and raw-text-free CSV/JSON event logging.

---

## Local Installation & Commands

```bash
cd clearchat
npm install
npm run dev
```

### Verification Commands

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

---

## Security & Privacy Architecture

- **Zero Runtime Network Requests:** Enforced via `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; connect-src 'none'" />` in `index.html` and verified by `src/tests/no-network.test.ts` (rejects `fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, and `EventSource` in application source).
- **No Raw Message Text in Researcher Logs:** `src/lib/events.ts` strips forbidden raw-text metadata keys and logs only event types, counts, and categories.

---

## Deployment

ClearChat is deployed as a static frontend on **Vercel** (`vercel.json` / `npm run build` -> `dist/`). See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for configuration, privacy warnings, and verification details.

- **Verified Live URL:** https://clearchat-lake.vercel.app
