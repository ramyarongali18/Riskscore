# Project memory

## Product intent & audience

- Riskwise AI Healthcare Dashboard: React + Tailwind CSS frontend for multi-source health risk prediction.
- Target users: healthcare professionals and patients; clinical, data-dense but approachable UI.
- Core features: interactive charts, multilingual interface (5 languages, switcher in top nav), AI healthcare assistant chatbot, role-based doctor/patient portals.
- Sidebar modules, each mapped to a real working page: Patient Analytics, Risk Prediction, TRIAGE, TRUST, SHADOW Alerts, CAREBRIDGE, Explainable AI, Settings.
- Connected-care feature set (recently added, database-backed, both portals):
  - **Appointments**: patients request follow-ups (date + reason); doctors approve/decline; status pending/approved/declined; schedule view in doctor workspace.
  - **Secure messaging**: live-synced doctor↔patient chat thread for care plans/reviews.
  - **Lab documents**: doctors attach lab/test files (max 10 MB) to a patient's record; private storage, downloadable by doctor and that patient only.
  - **Prescription & medication tracker**: doctors prescribe (dosage, frequency, instructions), can stop/restart; patients log daily doses with "Taken today" confirmation that resets daily.
- Users should be reminded these portals are linked: sign in as doctor in one tab, patient (linked by ID) in another to see live cross-portal updates.

## Brand personality & voice

- Professional, clinical, trustworthy; polished production quality rather than template-like (per `.bolt/prompt` styling ethos).
- AI assistant and auth flows use a helpful, guided tone.

## Visual design & UX direction

- Dashboard shell: top navigation bar (language, notification, profile dropdowns — all close on outside click) plus left sidebar navigation.
- Lucide React for all icons, including the logo; RISKWISE AI branding carried into the sign-in screen.
- Navy/teal palette is the established design language — new panels (appointments, messaging, documents, medications) match it.
- Interactive data visualizations central; prefer rich, working chart interactions over static mockups.
- Summary cards pattern for key metrics; risk/triage badges in patient lists.
- A disclaimer banner was intentionally removed from the dashboard — do not reintroduce it.

## Decisions, constraints & rationale

- Stack: Vite + React (JSX), Tailwind CSS, lucide-react; avoid adding other UI/icon packages unless necessary.
- Use `@/` path alias (maps to `src/`) for module imports.
- All sidebar entries must render fully functional pages, not placeholders.
- Preserve existing UI/design/completed functionality; only implement newly requested features (user directive).
- Auth & roles: `/signin` supports Doctor/Patient registration and sign-in; patients link to records via patient ID (e.g., RW-10241 format); role-based landing (`/doctor`, `/patient`).
- Doctor portal: patient list with risk/triage badges; permanent, attributed reviews (author + timestamp); appointment approvals; file uploads; prescribing.
- Patient portal: risk summary, daily progress logging (weight, BP, steps, sleep, note), step trend chart, doctor review visibility, appointment requests, messaging, document downloads, medication dose logging.
- Database-backed persistence with row-level security: users access only their own appointments, messages, documents, prescriptions; doctor identity verified server-side for privileged actions (approvals, uploads, prescribing). Store no credentials/tokens in memory, including demo values.
- Shared portal components pattern: the four connected-care panels are shared components mounted in both portals (doctor side scoped to selected patient).
- Local TypeScript types for database tables must include all columns (past bug: panel type missing a `taken` field caused type error); verify type check and build after schema-related edits.
- Past bug lesson: a removed `useRef` import in the top navigation crashed the app (blank preview). Keep imports consistent when refactoring shared components; verify build after edits.
- New schema work is done via migrations; interface text for new features is translated in all five languages.

## Open questions & assumptions

- No backend contract fully defined; risk-prediction data sources still appear mocked/inferred — confirm real APIs or data models when adding features.
- Multilingual support: translation workflow not specified; new feature strings are hand-translated per language.
- Patient-account-to-record linking relies on correct patient ID entry; whether doctors issue/verify these IDs is undefined.
- Chatbot capabilities (scope, backend, guardrails) are undefined beyond "AI healthcare assistant."
- Appointment workflow is simple approve/decline — no rescheduling, reminders, or calendar integration yet.
- Messaging is in-portal only (no email/SMS notifications); live sync assumed adequate for notifications.
- File attachments capped at 10 MB; no image preview or document categorization beyond lab/test files.