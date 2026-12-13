# ClearChat Architecture & Design Decisions

This document records significant engineering, privacy, and Responsible AI design decisions made during the implementation of ClearChat (UWL Module CP70070E).

## 1. Strict Client-Side & Zero-Network Architecture
- **Decision:** Run 100% of detection, policy simulation, assistant replies, and data persistence locally in the browser with `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; connect-src 'none'" />`.
- **Rationale:** Ensures zero accidental transmission of user input during demonstrations or usability sessions, and enforces privacy-by-architecture.
- **Verification:** `src/tests/no-network.test.ts` statically fails the test suite if `fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, or `EventSource` appear in `src/` outside `src/tests/`.
- **Note on Vite Dev vs Production:** In Vite development mode (`npm run dev`), Vite's HMR client uses a WebSocket and inline script preamble, which strict CSP blocks; testing against `npm run build` + `npx vite preview` validates the exact production bundle under strict CSP with zero errors.

## 2. Deterministic Rules & Synthetic NI Prefix Support
- **Decision:** Support synthetic UK National Insurance prefixes (such as `QQ 12 34 56 C` in Scenario S3) in `NI_NUMBER` while retaining the standard `AA 12 34 56 A` structure.
- **Rationale:** HMRC production allocations exclude letters like `Q`, `D`, `F`, `I`, `U`, and `V`, whereas synthetic academic test fixtures (including S3) intentionally use `QQ 12 34 56 C` to avoid colliding with real citizen identifiers.

## 3. Overlap Resolution & Rule-Scoped Allowlist
- **Decision:** Apply allowlist filtering (`ruleId` + normalized `term`) *before* overlap resolution, and resolve overlapping spans by prioritising High severity over Medium severity, then longer span length, then deterministic rule order.
- **Rationale:** Ensures that dismissing a false positive under one rule (e.g., `SPECIAL_HEALTH` on `"Patient"` in `"Patient Portal"`) never unintentionally suppresses an unrelated rule (such as `USER_TERM`, `EMAIL`, or `CREDENTIAL`) on the same or overlapping text.

## 4. Deliberate Exclusion of Automatic Name Detection
- **Decision:** Do not attempt regex or heuristic auto-detection of personal names.
- **Rationale:** Rule-based name lists systematically underperform on non-Western, mononymic, hyphenated, and multi-part naming conventions, creating uneven privacy protection. ClearChat makes this limitation explicit and empowers users to mark names via `USER_TERM` (`"You missed something."`).

## 5. Accessible Multi-Modal Highlighting & Native SVG Visualisations
- **Decision:** Represent detection severity using colour, underlines, text labels (`High Risk` / `Medium Risk`), and inline SVG icons simultaneously, and build dashboard/fairness bars with lightweight native `<svg>` rather than an external charting library.
- **Rationale:** Meets WCAG 2.2 AA (no reliance on colour alone) while keeping the bundle small and free of unnecessary third-party runtime dependencies.

## 6. HashRouter & Query Parameter Support
- **Decision:** Use `HashRouter` for static hosting compatibility (direct refreshes work on any sub-route without server rewrite rules) and parse `?mode=baseline` / `?researcher=1` from both `window.location.search` and `HashRouter` `location.search`.
- **Rationale:** Guarantees researcher and baseline URL flags work whether placed before or after `#` on Vercel static hosting.
