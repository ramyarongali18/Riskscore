/*
# Auth-backed profiles, doctor reviews, and patient progress

1. Purpose
RISKWISE AI gains two portal experiences on top of the existing dashboard:
- Doctors: review patient records and write review notes with suggested actions.
- Patients: track their own progress entries over time.

2. New Tables
- `profiles`
  - `id` (uuid, primary key, references auth.users — one row per signed-up user)
  - `role` (text: 'doctor' | 'patient', not null)
  - `full_name` (text, not null)
  - `patient_code` (text, nullable — links a patient account to a demo patient record, e.g. 'RW-10241')
  - `created_at` (timestamp)
- `patient_reviews`
  - `id` (uuid, primary key)
  - `patient_code` (text, not null — the demo patient identifier, e.g. 'RW-10241')
  - `doctor_id` (uuid, references profiles, not null — the doctor who wrote the review)
  - `notes` (text, not null — clinical observations)
  - `suggested_action` (text, not null — recommended next step)
  - `risk_level` (text: 'low' | 'moderate' | 'high' | 'critical')
  - `created_at` (timestamp)
- `progress_entries`
  - `id` (uuid, primary key)
  - `patient_code` (text, not null)
  - `patient_id` (uuid, references profiles — set when a patient writes their own entry)
  - `weight_kg` (numeric, nullable)
  - `systolic_bp` (integer, nullable)
  - `steps` (integer, nullable)
  - `sleep_hours` (numeric, nullable)
  - `note` (text, nullable)
  - `recorded_at` (date, not null)
  - `created_at` (timestamp)

3. Security
- RLS enabled on all three tables; no public access.
- `profiles`: users read/update their own row; anyone authenticated can read basic profile rows (needed so doctors can identify patients and patients can see doctor names on reviews). Inserts are self-scoped.
- `patient_reviews`: doctors can read all reviews and write new ones; patients can read reviews for their own linked `patient_code` (via profiles.patient_code). Doctor identity is enforced server-side from auth.uid(), never from client input.
- `progress_entries`: patients read/write only their own entries (matched on patient_code or patient_id); doctors can read all entries for patients they may review.
- Grants: SELECT/INSERT/UPDATE as appropriate for `authenticated` only. `service_role` gets full grants for potential server-side jobs.

4. Notes
- All policies are idempotent (DROP IF EXISTS before CREATE).
- patient_code is a demo linkage to the synthetic patient table used by the dashboard UI.
*/
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid() REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('doctor', 'patient')),
  full_name text NOT NULL,
  patient_code text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS patient_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_code text NOT NULL,
  doctor_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  notes text NOT NULL,
  suggested_action text NOT NULL,
  risk_level text NOT NULL CHECK (risk_level IN ('low', 'moderate', 'high', 'critical')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS progress_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_code text NOT NULL,
  patient_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  weight_kg numeric,
  systolic_bp integer,
  steps integer,
  sleep_hours numeric,
  note text,
  recorded_at date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reviews_patient_code ON patient_reviews(patient_code);
CREATE INDEX IF NOT EXISTS idx_progress_patient_code ON progress_entries(patient_code);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE progress_entries ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON profiles TO authenticated;
GRANT SELECT, INSERT ON patient_reviews TO authenticated;
GRANT SELECT, INSERT ON progress_entries TO authenticated;
GRANT ALL ON profiles TO service_role;
GRANT ALL ON patient_reviews TO service_role;
GRANT ALL ON progress_entries TO service_role;

DROP POLICY IF EXISTS "read own profile" ON profiles;
CREATE POLICY "read own profile" ON profiles
FOR SELECT TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "read all profiles basic" ON profiles;
CREATE POLICY "read all profiles basic" ON profiles
FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "insert own profile" ON profiles;
CREATE POLICY "insert own profile" ON profiles
FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update own profile" ON profiles;
CREATE POLICY "update own profile" ON profiles
FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "doctors read reviews" ON patient_reviews;
CREATE POLICY "doctors read reviews" ON patient_reviews
FOR SELECT TO authenticated
USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'doctor')
  OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.patient_code = patient_reviews.patient_code)
);

DROP POLICY IF EXISTS "doctors insert reviews" ON patient_reviews;
CREATE POLICY "doctors insert reviews" ON patient_reviews
FOR INSERT TO authenticated WITH CHECK (
  doctor_id = auth.uid()
  AND EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'doctor')
);

DROP POLICY IF EXISTS "patients read own progress" ON progress_entries;
CREATE POLICY "patients read own progress" ON progress_entries
FOR SELECT TO authenticated
USING (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.patient_code = progress_entries.patient_code)
  OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'doctor')
);

DROP POLICY IF EXISTS "patients insert own progress" ON progress_entries;
CREATE POLICY "patients insert own progress" ON progress_entries
FOR INSERT TO authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.patient_code = progress_entries.patient_code)
);
