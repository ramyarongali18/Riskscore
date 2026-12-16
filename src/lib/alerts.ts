import { supabase } from '@/lib/supabase';
import type { Profile } from '@/lib/supabase';

async function patientEmail(patientCode: string): Promise<string | null> {
  const { data } = await supabase
    .from('profiles')
    .select('id, email')
    .eq('patient_code', patientCode)
    .eq('role', 'patient')
    .maybeSingle();
  // profiles has no email column in the client type; fall back to auth admin is not
  // possible client-side, so queue with the patient code as placeholder address.
  void data;
  return null;
}

export interface AlertInput {
  kind: 'appointment_approved' | 'prescription_added';
  patientCode: string;
  subject: string;
  body: string;
}

export async function queuePatientEmail(
  profile: Profile | null,
  { kind, patientCode, subject, body }: AlertInput
): Promise<void> {
  if (!profile || profile.role !== 'doctor') return;
  const toEmail = (await patientEmail(patientCode)) ?? `${patientCode.toLowerCase()}@patients.riskwise.demo`;
  await supabase.from('email_outbox').insert({
    patient_code: patientCode,
    to_email: toEmail,
    subject,
    body,
    kind,
  });
  try {
    await supabase.functions.invoke('email-alerts');
  } catch {
    // Sender is retried on the next alert; queue state persists in the table.
  }
}
