import { useEffect, useState, type FormEvent } from 'react';
import { CalendarPlus, Check, X, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

interface Appointment {
  id: string;
  patient_code: string;
  requested_date: string;
  reason: string;
  status: 'pending' | 'approved' | 'declined';
  created_at: string;
}

const statusStyle: Record<Appointment['status'], string> = {
  pending: 'bg-amber-50 text-amber-700 ring-amber-200',
  approved: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  declined: 'bg-red-50 text-red-700 ring-red-200',
};

export default function AppointmentsPanel({ patientCode }: { patientCode: string }) {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const isDoctor = profile?.role === 'doctor';
  const [items, setItems] = useState<Appointment[]>([]);
  const [date, setDate] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const { data } = await supabase
      .from('appointments')
      .select('*')
      .eq('patient_code', patientCode)
      .order('requested_date', { ascending: true });
    if (data) setItems(data as Appointment[]);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patientCode]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!date || !reason.trim()) {
      setError(t.pages.errFields);
      return;
    }
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.from('appointments').insert({
      patient_code: patientCode,
      patient_id: profile?.id ?? null,
      requested_date: date,
      reason: reason.trim(),
    });
    setBusy(false);
    if (err) {
      setError(err.message);
      return;
    }
    setReason('');
    setDate('');
    load();
  };

  const decide = async (id: string, status: 'approved' | 'declined') => {
    await supabase
      .from('appointments')
      .update({ status, doctor_id: profile?.id ?? null })
      .eq('id', id);
    load();
  };

  const statusLabel = (s: Appointment['status']) =>
    s === 'pending' ? t.portal.statusPending : s === 'approved' ? t.portal.statusApproved : t.portal.statusDeclined;

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
      <h3 className="flex items-center gap-2 text-base font-semibold text-navy-900">
        <CalendarPlus className="h-4 w-4 text-teal-600" />
        {t.portal.appointments}
      </h3>

      {!isDoctor && (
        <form onSubmit={submit} className="mt-4 space-y-3 rounded-xl bg-slate-50 p-4">
          <p className="text-sm font-medium text-navy-800">{t.portal.requestTitle}</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-navy-800">{t.portal.date}</label>
              <input
                type="date"
                value={date}
                min={new Date().toISOString().slice(0, 10)}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-navy-900 focus:border-teal-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-navy-800">{t.portal.reason}</label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={t.portal.reasonPlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-navy-900 placeholder:text-slate-400 focus:border-teal-400 focus:outline-none"
              />
            </div>
          </div>
          {error && <p className="text-xs font-medium text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-navy-800 disabled:opacity-60"
          >
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {t.portal.sendRequest}
          </button>
        </form>
      )}

      <div className="mt-4 space-y-2">
        {items.length === 0 ? (
          <p className="rounded-xl bg-slate-50 px-4 py-6 text-center text-xs text-slate-400">
            {t.portal.noAppointments}
          </p>
        ) : (
          items.map((a) => (
            <div key={a.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-navy-900">
                  {new Date(a.requested_date + 'T00:00:00').toLocaleDateString(undefined, {
                    weekday: 'short',
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </p>
                <p className="truncate text-xs text-slate-500">{a.reason}</p>
              </div>
              <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${statusStyle[a.status]}`}>
                {statusLabel(a.status)}
              </span>
              {isDoctor && a.status === 'pending' && (
                <div className="flex gap-1.5">
                  <button
                    onClick={() => decide(a.id, 'approved')}
                    title={t.portal.approve}
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 transition-colors hover:bg-emerald-100"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => decide(a.id, 'declined')}
                    title={t.portal.decline}
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-50 text-red-500 transition-colors hover:bg-red-100"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
