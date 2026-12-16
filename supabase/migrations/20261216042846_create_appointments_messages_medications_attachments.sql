/*
# Appointments, secure messaging, prescriptions, and lab document attachments

1. Purpose
Extends the RISKWISE AI portals with four connected-care features:
- Patients request follow-up appointments; doctors see a schedule view and approve/decline.
- Secure in-app messaging between doctor and patient about care plans and reviews.
- Doctors attach lab result files and test documents to a patient's review record.
- Doctors prescribe medications; patients view them and log daily doses.

2. New Tables
- `appointments`
  - `id` (uuid, primary key), `patient_code` (text), `patient_id` (uuid -> profiles)
  - `doctor_id` (uuid -> profiles, nullable until a doctor responds)
  - `requested_date` (date), `reason` (text), `status` ('pending' | 'approved' | 'declined', default 'pending')
  - `created_at` (timestamp)
- `messages`
  - `id` (uuid), `patient_code` (text), `sender_id` (uuid -> profiles), `body` (text), `created_at`
  - Thread identity = patient_code; both doctor and patient read/write the same thread.
- `medications`
  - `id`, `patient_code`, `name`, `dosage`, `frequency`, `instructions`, `active` (boolean, default true)
  - `created_by` (uuid -> profiles, the prescribing doctor), `created_at`
- `medication_logs`
  - `id`, `medication_id` (uuid -> medications, cascade), `patient_code`, `taken_date` (date, default today), `taken` (boolean)
  - UNIQUE (medication_id, taken_date) — one log per medication per day.
- `review_attachments`
  - `id`, `patient_code`, `review_id` (uuid -> patient_reviews, nullable), `doctor_id` (uuid -> profiles)
  - `file_name`, `file_path` (storage path in the private 'lab-documents' bucket), `file_size`, `created_at`

3. Storage
- Private bucket `lab-documents` (created idempotently).
- Doctors (role check via profiles) may upload into any patient folder; doctors read all;
  patients may only read objects whose first folder matches their own patient_code.

4. Security (RLS)
- RLS enabled on all new tables; policies scoped TO authenticated only.
- Appointments: patients insert for their own patient_code; doctors + owning patient read;
  only doctors update (approve/decline).
- Messages: doctors + owning patient read; senders may only insert rows as themselves.
- Medications: only doctors insert/prescribe and update; doctors + owning patient read.
- Medication logs: owning patient inserts (one per day enforced by unique constraint);
  doctors + owning patient read.
- Review attachments: only doctors insert; doctors + owning patient read.
- Grants: least-privilege for `authenticated`; `service_role` full for server-side jobs.

5. Notes
- All policy creations are idempotent (DROP IF EXISTS first).
- No destructive changes to existing tables.
*/
CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_code text NOT NULL,
  patient_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  doctor_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  requested_date date NOT NULL,
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'declined')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_code text NOT NULL,
  sender_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS medications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_code text NOT NULL,
  name text NOT NULL,
  dosage text NOT NULL,
  frequency text NOT NULL,
  instructions text,
  active boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS medication_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  medication_id uuid NOT NULL REFERENCES medications(id) ON DELETE CASCADE,
  patient_code text NOT NULL,
  taken_date date NOT NULL DEFAULT CURRENT_DATE,
  taken boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (medication_id, taken_date)
);

CREATE TABLE IF NOT EXISTS review_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_code text NOT NULL,
  review_id uuid REFERENCES patient_reviews(id) ON DELETE SET NULL,
  doctor_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  file_name text NOT NULL,
  file_path text NOT NULL,
  file_size integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_appointments_patient_code ON appointments(patient_code);
CREATE INDEX IF NOT EXISTS idx_messages_patient_code ON messages(patient_code);
CREATE INDEX IF NOT EXISTS idx_medications_patient_code ON medications(patient_code);
CREATE INDEX IF NOT EXISTS idx_med_logs_med ON medication_logs(medication_id);
CREATE INDEX IF NOT EXISTS idx_attachments_patient_code ON review_attachments(patient_code);

ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE medication_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_attachments ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON appointments TO authenticated;
GRANT SELECT, INSERT ON messages TO authenticated;
GRANT SELECT, INSERT, UPDATE ON medications TO authenticated;
GRANT SELECT, INSERT ON medication_logs TO authenticated;
GRANT SELECT, INSERT ON review_attachments TO authenticated;
GRANT ALL ON appointments TO service_role;
GRANT ALL ON messages TO service_role;
GRANT ALL ON medications TO service_role;
GRANT ALL ON medication_logs TO service_role;
GRANT ALL ON review_attachments TO service_role;

DROP POLICY IF EXISTS "appts read" ON appointments;
CREATE POLICY "appts read" ON appointments
FOR SELECT TO authenticated
USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'doctor')
  OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.patient_code = appointments.patient_code)
);

DROP POLICY IF EXISTS "appts insert own" ON appointments;
CREATE POLICY "appts insert own" ON appointments
FOR INSERT TO authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.patient_code = appointments.patient_code)
);

DROP POLICY IF EXISTS "appts doctors update" ON appointments;
CREATE POLICY "appts doctors update" ON appointments
FOR UPDATE TO authenticated
USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'doctor'))
WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'doctor'));

DROP POLICY IF EXISTS "msgs read" ON messages;
CREATE POLICY "msgs read" ON messages
FOR SELECT TO authenticated
USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'doctor')
  OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.patient_code = messages.patient_code)
);

DROP POLICY IF EXISTS "msgs insert self" ON messages;
CREATE POLICY "msgs insert self" ON messages
FOR INSERT TO authenticated WITH CHECK (
  sender_id = auth.uid()
  AND (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'doctor')
    OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.patient_code = messages.patient_code)
  )
);

DROP POLICY IF EXISTS "meds read" ON medications;
CREATE POLICY "meds read" ON medications
FOR SELECT TO authenticated
USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'doctor')
  OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.patient_code = medications.patient_code)
);

DROP POLICY IF EXISTS "meds doctors insert" ON medications;
CREATE POLICY "meds doctors insert" ON medications
FOR INSERT TO authenticated WITH CHECK (
  created_by = auth.uid()
  AND EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'doctor')
);

DROP POLICY IF EXISTS "meds doctors update" ON medications;
CREATE POLICY "meds doctors update" ON medications
FOR UPDATE TO authenticated
USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'doctor'))
WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'doctor'));

DROP POLICY IF EXISTS "med logs read" ON medication_logs;
CREATE POLICY "med logs read" ON medication_logs
FOR SELECT TO authenticated
USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'doctor')
  OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.patient_code = medication_logs.patient_code)
);

DROP POLICY IF EXISTS "med logs insert own" ON medication_logs;
CREATE POLICY "med logs insert own" ON medication_logs
FOR INSERT TO authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.patient_code = medication_logs.patient_code)
);

DROP POLICY IF EXISTS "attachments read" ON review_attachments;
CREATE POLICY "attachments read" ON review_attachments
FOR SELECT TO authenticated
USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'doctor')
  OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.patient_code = review_attachments.patient_code)
);

DROP POLICY IF EXISTS "attachments doctors insert" ON review_attachments;
CREATE POLICY "attachments doctors insert" ON review_attachments
FOR INSERT TO authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'doctor')
);

INSERT INTO storage.buckets (id, name, public)
VALUES ('lab-documents', 'lab-documents', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "lab docs doctors upload" ON storage.objects;
CREATE POLICY "lab docs doctors upload" ON storage.objects
FOR INSERT TO authenticated WITH CHECK (
  bucket_id = 'lab-documents'
  AND EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'doctor')
);

DROP POLICY IF EXISTS "lab docs read" ON storage.objects;
CREATE POLICY "lab docs read" ON storage.objects
FOR SELECT TO authenticated USING (
  bucket_id = 'lab-documents'
  AND (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'doctor')
    OR EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.patient_code = (storage.foldername(name))[1]
    )
  )
);
