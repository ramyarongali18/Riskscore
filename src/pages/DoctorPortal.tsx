import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Stethoscope, Users, FileText, Plus, ClipboardList, Loader2, ArrowLeft, LayoutDashboard } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { patients } from '@/data/dashboardData';
import type { RiskLevel } from '@/data/dashboardData';
import { RiskBadge, TriageBadge } from '@/components/common/Badges';
import AppointmentsPanel from '@/components/portal/AppointmentsPanel';
import MessagesPanel from '@/components/portal/MessagesPanel';
import DocumentsPanel from '@/components/portal/DocumentsPanel';
import MedicationsPanel from '@/components/portal/MedicationsPanel';
import type { Translation } from '@/translations/en';

interface Review {
  id: string;
  patient_code: string;
  notes: string;
  suggested_action: string;
  risk_level: RiskLevel;
  created_at: string;
  profiles: { full_name: string } | null;
}

const riskLevels: RiskLevel[] = ['low', 'moderate', 'high', 'critical'];

export default function DoctorPortal() {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string>(patients[0].id);
  const [notes, setNotes] = useState('');
  const [action, setAction] = useState('');
  const [risk, setRisk] = useState<RiskLevel>('moderate');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  const selected = useMemo(
    () => patients.find((p) => p.id === selectedId) ?? patients[0],
    [selectedId]
  );

  const load = async () => {
    const { data, error: err } = await supabase
      .from('patient_reviews')
      .select('id, patient_code, notes, suggested_action, risk_level, created_at, profiles(full_name)')
      .order('created_at', { ascending: false });
    if (!err && data) setReviews(data as unknown as Review[]);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim() || !action.trim() || !profile) {
      setError(t.pages.errFields ?? 'Please fill in all fields.');
      return;
    }
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.from('patient_reviews').insert({
      patient_code: selected.id,
      doctor_id: profile.id,
      notes: notes.trim(),
      suggested_action: action.trim(),
      risk_level: risk,
    });
    setBusy(false);
    if (err) {
      setError(err.message);
      return;
    }
    setNotes('');
    setAction('');
    setOk(true);
    setTimeout(() => setOk(false), 2500);
    load();
  };

  const reviewCount = (code: string) => reviews.filter((r) => r.patient_code === code).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
            <Stethoscope className="h-6 w-6 text-teal-600" />
            {t.nav.patientAnalytics} — {t.pages.roleDoctor.replace(/s$/, '')}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{t.pages.triageSub}</p>
        </div>
        <div className="flex gap-2">
          <Link to="/" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-navy-700 transition-colors hover:bg-slate-50">
            <LayoutDashboard className="h-3.5 w-3.5" />
            {t.nav.overview}
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <AppointmentsPanel patientCode={selected.id} />
        <MedicationsPanel patientCode={selected.id} />
        <MessagesPanel patientCode={selected.id} />
        <DocumentsPanel patientCode={selected.id} />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        <div className="space-y-4 xl:col-span-3">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
            <h3 className="flex items-center gap-2 text-base font-semibold text-navy-900">
              <Users className="h-4 w-4 text-navy-400" />
              {t.table.title}
            </h3>
            <div className="mt-4 max-h-[420px] space-y-2 overflow-y-auto pr-1">
              {patients.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelectedId(p.id)}
                  className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                    p.id === selectedId ? 'border-teal-300 bg-teal-50/60' : 'border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-navy-900">{p.id}</p>
                    <p className="text-xs text-slate-500">
                      {t.table.age} {p.age} · {t.table.riskScore} {p.riskScore}
                    </p>
                  </div>
                  <span className="hidden sm:inline">
                    <TriageBadge level={p.triage} />
                  </span>
                  <RiskBadge level={p.riskCategory} />
                  <span className="inline-flex items-center gap-1 rounded-full bg-navy-50 px-2 py-0.5 text-[11px] font-medium text-navy-700">
                    <FileText className="h-3 w-3" />
                    {reviewCount(p.id)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
            <h3 className="flex items-center gap-2 text-base font-semibold text-navy-900">
              <ClipboardList className="h-4 w-4 text-teal-600" />
              {t.pages.carePlan} — {selected.id}
            </h3>
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-5 w-5 animate-spin text-slate-300" />
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {reviews.filter((r) => r.patient_code === selected.id).length === 0 ? (
                  <p className="rounded-xl bg-slate-50 px-4 py-6 text-center text-xs text-slate-400">
                    {t.table.noResults}
                  </p>
                ) : (
                  reviews
                    .filter((r) => r.patient_code === selected.id)
                    .map((r) => (
                      <div key={r.id} className="rounded-xl border border-slate-100 p-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <RiskBadge level={r.risk_level as RiskLevel} />
                          <span className="text-xs text-slate-400">
                            {new Date(r.created_at).toLocaleDateString()} · {r.profiles?.full_name ?? ''}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-navy-900">{r.notes}</p>
                        <p className="mt-2 rounded-lg bg-teal-50 px-3 py-2 text-xs font-medium text-teal-800">
                          {r.suggested_action}
                        </p>
                      </div>
                    ))
                )}
              </div>
            )}
          </div>
        </div>

        <div className="xl:col-span-2">
          <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
            <h3 className="flex items-center gap-2 text-base font-semibold text-navy-900">
              <Plus className="h-4 w-4 text-teal-600" />
              {t.pages.markReviewed} — {selected.id}
            </h3>
            <div>
              <label className="mb-1 block text-sm font-medium text-navy-800">{t.table.riskCategory}</label>
              <select
                value={risk}
                onChange={(e) => setRisk(e.target.value as RiskLevel)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-navy-900 transition-colors focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-100"
              >
                {riskLevels.map((lvl) => (
                  <option key={lvl} value={lvl}>{t.risk[lvl as keyof Translation['risk']]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-navy-800">{t.pages.factorConditions}</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 transition-colors focus:border-teal-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
                placeholder="Patient presentation, vitals, concerns..."
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-navy-800">{t.pages.carePlan}</label>
              <textarea
                value={action}
                onChange={(e) => setAction(e.target.value)}
                rows={3}
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 transition-colors focus:border-teal-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
                placeholder="Suggested next step for this patient..."
              />
            </div>
            {error && <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-600">{error}</p>}
            {ok && (
              <p className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
                {t.pages.completed}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800 disabled:opacity-60"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {t.pages.markReviewed}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
