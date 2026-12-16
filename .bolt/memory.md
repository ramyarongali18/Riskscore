# Project memory

## Product intent & audience

- Riskwise AI Healthcare Dashboard: React + Tailwind CSS frontend for multi-source health risk prediction.
- Target users: healthcare professionals viewing patient risk analytics; audience implies a clinical, data-dense but approachable UI.
- Core features: interactive charts, multilingual interface (language switcher in top nav), AI healthcare assistant chatbot.
- Sidebar modules, each mapped to a real working page: Patient Analytics, Risk Prediction, TRIAGE, TRUST, SHADOW Alerts, CAREBRIDGE, Explainable AI, Settings.
- Patient search is functional; "View details" buttons across modules are wired to real content.

## Brand personality & voice

- Professional, clinical, trustworthy; polished production quality rather than template-like (per `.bolt/prompt` styling ethos, not restated here).
- AI assistant implies a helpful, guided tone.

## Visual design & UX direction

- Dashboard shell: top navigation bar (language, notification, and profile dropdowns — all must close on outside click) plus a left sidebar navigation.
- Lucide React for all icons, including the logo.
- Interactive data visualizations are central; prefer rich, working chart interactions over static mockups.
- A disclaimer banner was intentionally removed from the dashboard — do not reintroduce it.

## Decisions, constraints & rationale

- Stack: Vite + React (JSX), Tailwind CSS, lucide-react; avoid adding other UI/icon packages unless necessary.
- Use `@/` path alias (maps to `src/`) for module imports instead of deep relative paths.
- All sidebar entries must render fully functional pages with interactive content, not placeholders.
- Past bug lesson: a removed `useRef` import in the top navigation file crashed the whole app (blank preview). Keep imports consistent when refactoring shared components; verify type checking and build after edits.

## Open questions & assumptions

- No backend contract defined yet; data sources for risk prediction appear mocked/inferred — confirm real APIs or data models when adding features.
- Multilingual support: full set of target languages and translation workflow not yet specified.
- Authentication/secure storage requirements may apply later; no credentials are stored in project memory (keep it that way, including demo values).
- Chatbot capabilities (scope, backend, guardrails) are undefined beyond "AI healthcare assistant."