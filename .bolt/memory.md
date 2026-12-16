# Project memory

## Product intent & audience

- Riskwise AI Healthcare Dashboard: React + Tailwind CSS frontend for multi-source health risk prediction.
- Target users: healthcare professionals and patients; clinical, data-dense but approachable UI.
- Core features: interactive charts, multilingual interface (language switcher in top nav), AI healthcare assistant chatbot, and role-based doctor/patient portals.
- Sidebar modules, each mapped to a real working page: Patient Analytics, Risk Prediction, TRIAGE, TRUST, SHADOW Alerts, CAREBRIDGE, Explainable AI, Settings.
- Patient search is functional; "View details" buttons across modules are wired to real content.

## Brand personality & voice

- Professional, clinical, trustworthy; polished production quality rather than template-like (per `.bolt/prompt` styling ethos).
- AI assistant and auth flows use a helpful, guided tone (e.g., friendly validation/error messages on sign-in).

## Visual design & UX direction

- Dashboard shell: top navigation bar (language, notification, and profile dropdowns — all must close on outside click) plus a left sidebar navigation.
- Lucide React for all icons, including the logo; RISKWISE AI branding carried into the sign-in screen.
- Interactive data visualizations are central; prefer rich, working chart interactions (e.g., live step-tracking chart in patient portal) over static mockups.
- Summary cards pattern used for key metrics (latest readings in patient portal; risk/triage badges in patient lists).
- A disclaimer banner was intentionally removed from the dashboard — do not reintroduce it.

## Decisions, constraints & rationale

- Stack: Vite + React (JSX), Tailwind CSS, lucide-react; avoid adding other UI/icon packages unless necessary.
- Use `@/` path alias (maps to `src/`) for module imports instead of deep relative paths.
- All sidebar entries must render fully functional pages with interactive content, not placeholders.
- Preserve existing UI/design/completed functionality; only implement newly requested features (user directive).
- Auth & roles: sign-in page at `/signin` supports registering/signing in as Doctor or Patient; patients link accounts to records via a patient ID (e.g., RW-10241 format); users land in the correct portal by role (`/doctor`, `/patient`).
- Doctor portal: patient list with risk/triage badges; doctors submit reviews with notes, risk category, and suggested action; reviews are permanent and attributed (author + timestamp).
- Patient portal: personal risk summary, daily progress logging (weight, blood pressure, steps, sleep, note), step trend chart, and visibility of doctor reviews/suggested actions — closing the loop between portals.
- Security: row-level access rules in the database; users read/write only their own data; doctor identity verified server-side on review submission. Store no credentials/tokens in project memory, including demo values.
- Past bug lesson: a removed `useRef` import in the top navigation file crashed the whole app (blank preview). Keep imports consistent when refactoring shared components; verify type checking and build after edits.

## Open questions & assumptions

- No backend contract fully defined; auth and portal data now persist via the database with row-level rules, but risk-prediction data sources still appear mocked/inferred — confirm real APIs or data models when adding features.
- Multilingual support: full set of target languages and translation workflow not yet specified.
- Patient-account-to-record linking relies on patients entering a correct patient ID; whether doctors issue/verify these IDs is undefined.
- Chatbot capabilities (scope, backend, guardrails) are undefined beyond "AI healthcare assistant."