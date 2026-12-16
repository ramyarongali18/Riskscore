# Project memory

## Product intent & audience

- Riskwise AI Healthcare Dashboard: React + Tailwind CSS frontend for multi-source health risk prediction.
- Target users: healthcare professionals and patients; clinical, data-dense but approachable UI.
- Core features: interactive charts, multilingual interface (5 languages, switcher in top nav), AI healthcare assistant chatbot, role-based doctor/patient portals.
- Sidebar modules, each mapped to a real working page: Patient Analytics, Risk Prediction, TRIAGE, TRUST, SHADOW Alerts, CAREBRIDGE, Explainable AI, Settings.
- Connected-care feature set (database-backed, both portals):
  - **Appointments**: patients request follow-ups (date + reason); doctors approve/decline; status pending/approved/declined; schedule view in doctor workspace.
  - **Secure messaging**: live-synced doctor↔patient chat thread for care plans/reviews.
  - **Lab documents**: doctors attach lab/test files (max 10 MB); private storage, downloadable by doctor and that patient only.
  - **Prescription & medication tracker**: doctors prescribe (dosage, frequency, instructions), can stop/restart; patients log daily doses with "Taken today" confirmation that resets daily.
  - **Video consultations**: doctors paste a Meet/Zoom link onto an approved appointment; "Join meeting" button appears for both doctor and patient.
- Users should be reminded these portals are linked: doctor and patient (linked by ID) in separate tabs show live cross-portal updates.

## Brand personality & voice

- Professional, clinical, trustworthy; polished production quality rather than template-like (per `.bolt/prompt` styling ethos).
- AI assistant and auth flows use a helpful, guided tone.

## Visual design & UX direction

- Dashboard shell: top navigation bar (language, notification, profile dropdowns — all close on outside click, accepts optional sidebar toggle) plus left sidebar navigation.
- Lucide React for all icons, including the logo; RISKWISE AI branding carried into the sign-in screen.
- Navy/teal palette is the established design language — new panels (appointments, messaging, documents, medications) match it.
- Interactive data visualizations central; prefer rich, working chart interactions over static mockups.
- Summary cards pattern for key metrics; risk/triage badges in patient lists.
- Dismissible amber reminder banner pattern at top of patient portal for pending daily doses; counts down as doses are logged, reappears next day if pending.
- "Add to calendar" dropdown menu pattern on approved appointments in both portals (Google Calendar / Outlook).
- A disclaimer banner was intentionally removed from the dashboard — do not reintroduce it.

## Decisions, constraints & rationale

- Stack: Vite + React (JSX), Tailwind CSS, lucide-react; avoid adding other UI/icon packages unless necessary.
- Use `@/` path alias (maps to `src/`) for module imports.
- All sidebar entries must render fully functional pages, not placeholders.
- Preserve existing UI/design/completed functionality; only implement newly requested features (user directive).
- Auth & roles: `/signin` supports Doctor/Patient registration and sign-in; patients link to records via patient ID (e.g., RW-10241 format); role-based landing (`/doctor`, `/patient`).
- **Strict patient data scoping (explicit user request)**: patients see only their own portal data — sidebar admin modules (Overview, Analytics, Risk Prediction, TRIAGE, TRUST, SHADOW Alerts, CAREBRIDGE, Explainable AI), patient search, and admin-only navbar controls are hidden; manual URL navigation redirects back to the patient portal. Doctors keep the full dashboard.
- Doctor portal: patient list with risk/triage badges; permanent, attributed reviews (author + timestamp); appointment approvals; file uploads; prescribing with meeting links.
- Patient portal: risk summary, daily progress logging (weight, BP, steps, sleep, note), step trend chart, doctor review visibility, appointment requests, messaging, document downloads, medication dose logging, reminder banner.
- Database-backed persistence with row-level security: users access only their own appointments, messages, documents, prescriptions; doctor identity verified server-side for privileged actions. Store no credentials/tokens in memory, including demo values.
- **Email alerts**: approval of a follow-up or new prescription queues an alert into a DB outbox table; a deployed edge function (Resend) sends emails, resolving patient email server-side by patient code (browser can't read auth emails). If no email key is configured, alerts queue safely and delivery resumes once a key is added.
- **Calendar export**: helper builds Google Calendar / Outlook URLs prefilled with appointment details and meeting link; exposed in both portals.
- Shared portal components pattern: the connected-care panels are shared components mounted in both portals (doctor side scoped to selected patient).
- Local TypeScript types for database tables must include all columns (past bug: missing `taken` field caused type error); verify type check and build after schema-related edits.
- Past bug lesson: a removed `useRef` import in the top navigation crashed the app (blank preview). Keep imports consistent when refactoring shared components; verify build after edits.
- Schema work via migrations; translation keys typed from `en.ts` only — failed "interface" translation edits to other locale files are expected; new feature strings are translated in all five languages.

## Open questions & assumptions

- No backend contract fully defined; risk-prediction data sources still appear mocked/inferred — confirm real APIs or data models when adding features.
- Multilingual support: translation workflow not specified; new feature strings are hand-translated per language.
- Patient-account-to-record linking relies on correct patient ID entry; whether doctors issue/verify these IDs is undefined.
- Chatbot capabilities (scope, backend, guardrails) are undefined beyond "AI healthcare assistant."
- Appointment workflow is simple approve/decline — no rescheduling, reminders, or calendar integration beyond one-way export.
- Email delivery depends on an email provider key being configured; until then alerts queue in the outbox. No delivery/retry monitoring UI exists.
- Video consultations rely on doctors pasting external Meet/Zoom links; no native video session generation or in-app calling.
- Messaging is in-portal only (no email/SMS notifications); live sync assumed adequate for notifications.
- Medication reminders are visual (banner) only; no push notification channel yet.
- File attachments capped at 10 MB; no image preview or document categorization beyond lab/test files.