import { useEffect, useState, type FormEvent } from 'react';
import { Pill, Plus, Check, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { queuePatientEmail } from '@/lib/alerts';

interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  instructions: string | null;
  active: boolean;
}

interface Log {
  medication_id: string;
  taken_date: string;
  taken: boolean;
}

const today = () => new Date().toISOString().slice(0, 10);

export default function MedicationsPanel({ patientCode }: { patientCode: string }) {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const isDoctor = profile?.role === 'doctor';
  const [meds, setMeds] = useState<Medication[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', dosage: '', frequency: '', instructions: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const [medsRes, logsRes] = await Promise.all([
      supabase.from('medications').select('*').eq('patient_code', patientCode).order('created_at', { ascending: false }),
      supabase.from('medication_logs').select('medication_id, taken_date').eq('patient_code', patientCode),
    ]);
    if (!medsRes.error && medsRes.data) setMeds(medsRes.data as Medication[]);
    if (!logsRes.error && logsRes.data) setLogs(logsRes.data as Log[]);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patientCode]);

  const takenToday = new Set(
    logs.filter((l) => l.taken_date === today() && l.taken).map((l) => l.medication_id)
  );

  const prescribe = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.dosage.trim() || !form.frequency.trim()) {
      setError(t.pages.errFields);
      return;
    }
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.from('medications').insert({
      patient_code: patientCode,
      name: form.name.trim(),
      dosage: form.dosage.trim(),
      frequency: form.frequency.trim(),
      instructions: form.instructions.trim() || null,
      created_by: profile?.id ?? null,
    });
    setBusy(false);
    if (err) {
      setError(err.message);
      return;
    }
    setForm({ name: '', dosage: '', frequency: '', instructions: '' });
    setShowForm(false);
    await queuePatientEmail(profile, {
      kind: 'prescription_added',
      patientCode,
      subject: `New prescription: ${form.name.trim()}`,
      body: `Your doctor has added a new prescription: ${form.name.trim()} (${form.dosage.trim()}), ${form.frequency.trim()}. ${form.instructions.trim() ? `Instructions: ${form.instructions.trim()}.` : ''} Open your patient portal to view it and log your daily doses.`,
    });
    load();
  };

  const markTaken = async (medId: string) => {
    const { error: err } = await supabase.from('medication_logs').insert({
      medication_id: medId,
      patient_code: patientCode,
      taken_date: today(),
      taken: true,
    });
    if (!err) load();
  };

  const toggleActive = async (med: Medication) => {
    await supabase.from('medications').update({ active: !med.active }).eq('id', med.id);
    load();
  };

  const active = meds.filter((m) => m.active);
  const stopped = meds.filter((m) => !m.active);

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-base font-semibold text-navy-900">
            <Pill className="h-4 w-4 text-teal-600" />
            {t.portal.medications}
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">{t.portal.medicationsSub}</p>
        </div>
        {isDoctor && (
          <button
            onClick={() => setShowForm((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-800 transition-colors hover:bg-teal-100"
          >
            <Plus className="h-3.5 w-3.5" />
            {t.portal.addMedication}
          </button>
        )}
      </div>

      {isDoctor && showForm && (
        <form onSubmit={prescribe} className="mt-4 space-y-3 rounded-xl bg-slate-50 p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder={t.portal.medName} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-navy-900 focus:border-teal-400 focus:outline-none" />
            <input type="text" value={form.dosage} onChange={(e) => setForm((f) => ({ ...f, dosage: e.target.value }))} placeholder={t.portal.dosage} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-navy-900 focus:border-teal-400 focus:outline-none" />
            <input type="text" value={form.frequency} onChange={(e) => setForm((f) => ({ ...f, frequency: e.target.value }))} placeholder={t.portal.frequency} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-navy-900 focus:border-teal-400 focus:outline-none" />
          </div>
          <input type="text" value={form.instructions} onChange={(e) => setForm((f) => ({ ...f, instructions: e.target.value }))} placeholder={t.portal.instructions} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-navy-900 focus:border-teal-400 focus:outline-none" />
          {error && <p className="text-xs font-medium text-red-600">{error}</p>}
          <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-navy-800 disabled:opacity-60">
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {t.portal.prescriptionTitle}
          </button>
        </form>
      )}

      <div className="mt-4 space-y-2">
        {active.length === 0 ? (
          <p className="rounded-xl bg-slate-50 px-4 py-6 text-center text-xs text-slate-400">
            {t.portal.noMedications}
          </p>
        ) : (
          active.map((m) => {
            const taken = takenToday.has(m.id);
            return (
              <div key={m.id} className={`flex flex-wrap items-center gap-3 rounded-xl border px-4 py-3 ${taken ? 'border-emerald-200 bg-emerald-50/50' : 'border-slate-100'}`}>
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${taken ? 'bg-emerald-100 text-emerald-600' : 'bg-teal-50 text-teal-600'}`}>
                  <Pill className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-navy-900">
                    {m.name}
                    <span className="ml-2 text-xs font-medium text-slate-500">{m.dosage}</span>
                  </p>
                  <p className="text-xs text-slate-500">
                    {m.frequency}
                    {m.instructions ? ` · ${m.instructions}` : ''}
                  </p>
                </div>
                {!isDoctor && !taken && (
                  <button
                    onClick={() => markTaken(m.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 px-3 py-1.5 text-xs font-medium text-teal-700 transition-colors hover:bg-teal-50"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {t.portal.markTaken}
                  </button>
                )}
                {taken && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                    <Check className="h-3 w-3" />
                    {t.portal.takenToday}
                  </span>
                )}
                {isDoctor && (
                  <button
                    onClick={() => toggleActive(m)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"
                  >
                    {t.portal.stopMed}
                  </button>
                )}
              </div>
            );
          })
        )}
        {isDoctor &&
          stopped.map((m) => (
            <div key={m.id} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3 opacity-70">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                <Pill className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-navy-900">
                  {m.name} <span className="text-xs text-slate-400">{m.dosage}</span>
                </p>
              </div>
              <button
                onClick={() => toggleActive(m)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-navy-700 transition-colors hover:bg-white"
              >
                {t.portal.restartMed}
              </button>
            </div>
          ))}
      </div>
    </div>
  );
}
