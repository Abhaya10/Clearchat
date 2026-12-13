# ClearChat Evidence & Screenshot Capture Guide

This guide identifies the screens and steps needed to capture genuine evidence screenshots for the University of West London CP70070E report and presentation.

## Captured Browser QA Screenshot
During browser QA of the production preview (`http://127.0.0.1:4173/`), a verified screenshot of **Chat Page — Scenario S1 Loaded & Highlighted** was captured at:
`docs/screenshots/chat-s1-highlighted.png`

## Recommended Evidence Set for Assessment Report

1. **Screen 1 — Chat Page with S1 Live Highlighting (`#/`)**
   - Click **Demo Scenarios (S1–S3)** -> **S1 — Health and contact information**.
   - Capture the composer showing Red high-risk highlights (`date of birth 14/03/1992`, `diagnosed`, `migraines`, `medication`), Amber medium-risk highlight (`07700 900123`), `"5 possible sensitive items. Review before sending."`, and `"No flags does not mean safe."`.

2. **Screen 2 — Pre-Send Review Drawer (`ReviewPanel`)**
   - Click **Review & Send (5)**.
   - Capture the drawer showing per-flag explanations, policy consequence under `Profile A — Gemini Consumer`, `Keep / Redact / Replace / Dismiss` actions, `"Redact all high-risk"`, `"These items are marked high risk. You can still send."`, and `"Send unchanged"`.

3. **Screen 3 — Sent Message with Placeholder Chips, Simulated Reply & Data Journey Card**
   - Click **Redact all high-risk** -> **Send** -> **View data journey**.
   - Capture `[REDACTED]` chips, `"Simulated reply"`, and expanded `DataJourneyCard`.

4. **Screen 4 — Feedback & Learning Log (`S2` False Positive + Missed Term)**
   - Load S2, dismiss `Patient` via **This flag is wrong.**, add `Project Aurora` via **You missed something.**, and capture the **Learning Log** with active **Undo** buttons.

5. **Screen 5 — Privacy Activity Dashboard (`#/dashboard`)**
   - Capture metric cards, SVG category bars, Redacted vs Retained bar, `"localStorage is not encrypted."` warning, **Export my data (JSON)**, and **Delete all local data**.

6. **Screen 6 — Privacy & Detection Controls (`#/controls`)**
   - Capture Policy Selector, Demo-only toggles, Custom Terms, and Allowlist entries.

7. **Screen 7 — Fairness Testing (`#/fairness`)**
   - Capture Before (`0 / 5`) vs After (`5 / 5`) personal name detection and grouped synthetic fixture table.

8. **Screen 8 — Researcher Mode & Baseline Comparison (`#/researcher` & `?mode=baseline`)**
   - Capture T1–T6 timing controls, raw-text-free Event Log table, and Baseline Chat view showing `"Baseline Mode Active"`.

9. **Screen 9 — Browser DevTools Network & Console Verification**
   - Open DevTools -> Network tab on `#/` -> confirm zero external requests and zero console/CSP errors.
