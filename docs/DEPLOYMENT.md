# ClearChat Deployment & Hosting Guide (Vercel)

## 1. Hosting Architecture
ClearChat is a **100% static client-side frontend** built with Vite, React 18, TypeScript, and Tailwind CSS. There are no serverless functions, no backend APIs, no databases, and no runtime network requests.

## 2. Vercel Configuration
`vercel.json` is configured in `clearchat/` with the following build settings:

| Setting | Value |
|---|---|
| Framework Preset | `Vite` |
| Install Command | `npm install` |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Root Directory | `clearchat` (if repository root contains `clearchat/`), or `.` (if `clearchat/` is the repository root) |

### Environment Variables
None required. ClearChat has no API keys, secrets, or external service bindings.

## 3. Routing & CSP Compatibility
- Routing uses `React Router` with `HashRouter` (`#/`, `#/dashboard`, `#/controls`, `#/fairness`, `#/about`, `#/researcher`), so direct navigation and browser page refreshes on all routes succeed on static hosting without custom rewrite rules.
- `index.html` includes `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; connect-src 'none'" />`. All CSS and JS assets are bundled locally into `dist/assets/`.

## 4. Deployment Procedure
1. Ensure all checks pass locally:
   ```bash
   npm run lint
   npm run typecheck
   npm test
   npm run build
   ```
2. Confirm `.gitignore` excludes `node_modules/`, `dist/`, `.env*`, and participant data files.
3. Obtain explicit approval before pushing to GitHub or publishing to Vercel.
4. Push repository to GitHub (prefer private repository initially unless public visibility is approved).
5. Import the GitHub repository in Vercel, verify the Root Directory (`clearchat` or `.`), and deploy.

## 5. Post-Deployment Verification (Verified on `https://clearchat-lake.vercel.app`)
Verified against the live Vercel production deployment (`https://clearchat-lake.vercel.app`) in a real browser session:
- [x] Homepage (`#/`) loads with `"SIMULATED ASSISTANT: No AI model is called."`
- [x] All 6 routes (`#/`, `#/dashboard`, `#/controls`, `#/fairness`, `#/about`, `#/researcher`) load and direct refresh on `#/fairness` succeeds.
- [x] Query parameters (`?researcher=1`, `?mode=baseline`) and condition toggling work.
- [x] S1 detection, redaction (`Redact all high-risk`), simulated replies, and `DataJourneyCard` work.
- [x] Dashboard export (`Export my data (JSON)`) and delete-all (`clearAll()`) work.
- [x] Controls persist across page reload.
- [x] Fairness testing Before/After toggle works (`0/5` -> `5/5`).
- [x] Network tab showed **0 external requests** and **0 failed requests**; Console showed **0 errors** and **0 CSP errors**.
- [x] Responsive layout verified at 375px mobile and 1280px desktop widths with zero horizontal overflow.

## 6. Privacy Warning for Publicly Hosted Prototype
- All data is stored locally in the user's browser (`localStorage`).
- **`localStorage` is not encrypted.**
- Browser data may remain on the device until cleared and is not synchronised across devices.
- Clearing local browser data does not delete information already shared with any external service.
- **Synthetic data only:** A public Vercel URL does not make this research prototype suitable for collecting or storing real personal or sensitive participant data.

## 7. Future Updates
1. Make and test changes locally (`npm run lint && npm run typecheck && npm test && npm run build`).
2. Commit to GitHub; Vercel automatically rebuilds and publishes updated static assets to `dist/`.
