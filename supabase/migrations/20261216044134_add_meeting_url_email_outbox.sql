/*
# Video consultations, email alerts, and reminder support

1. Plain-English summary
- Doctors can attach a secure online-meeting link (for example a Google Meet or Zoom room) to an approved follow-up appointment, so both the doctor and the patient can join the video consultation directly from their portals.
- When a doctor approves an appointment or posts a new prescription, the app records an "email alert" task in a queue table. A server-side automation (edge function) picks these up and sends the actual email to the patient. The table doubles as a delivery log so failures can be retried and audited.

2. Modified tables
- `appointments`: new nullable column `meeting_url` (text) — the video consultation link for that appointment. Nullable because it is optional and only relevant once approved.

3. New tables
- `email_outbox`: queue/log of outbound patient email alerts.
  - `id` (uuid, primary key)
  - `patient_code` (text, not null) — which patient the alert is about
  - `to_email` (text, not null) — destination email address
  - `subject` (text, not null) — email subject line
  - `body` (text, not null) — plain-text email body
  - `kind` (text, not null, check: 'appointment_approved' | 'prescription_added') — what triggered the alert
  - `status` (text, not null, default 'pending', check: 'pending' | 'sent' | 'failed') — delivery state
  - `error` (text, nullable) — last delivery error, if any
  - `created_at`, `sent_at` (timestamps)

4. Security (RLS, grants, policies)
- Enable RLS on `email_outbox`. No client-facing policies on purpose: the browser app never reads or writes this table directly. The edge function uses the service role, which bypasses RLS but still needs explicit grants.
- Grant SELECT/INSERT/UPDATE on `email_outbox` to `service_role` only (for the edge function). Grant nothing to `anon`/`authenticated` so patients or doctors cannot read other people's email addresses or tamper with the queue from the browser.
- Add UPDATE policy on `appointments` letting doctors also write the new `meeting_url` column (the existing doctor UPDATE policy already covers it — column addition needs no policy change, restated here for clarity).
- Grant USAGE on sequences is not needed: no serial/identity columns are introduced.

5. Notes
- The migration is idempotent: the column and table are created with IF NOT EXISTS, and the grant/policy statements are safe to re-run.
- No data is dropped or deleted anywhere.
*/

ALTER TABLE public.appointments ADD COLUMN IF NOT EXISTS meeting_url text;

CREATE TABLE IF NOT EXISTS public.email_outbox (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_code text NOT NULL,
  to_email text NOT NULL,
  subject text NOT NULL,
  body text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('appointment_approved', 'prescription_added')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  sent_at timestamptz
);

ALTER TABLE public.email_outbox ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON public.email_outbox TO service_role;

DROP POLICY IF EXISTS "service role manages outbox" ON public.email_outbox;
CREATE POLICY "service role manages outbox"
ON public.email_outbox
TO service_role
USING (true)
WITH CHECK (true);
