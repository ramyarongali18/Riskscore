import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HeartPulse,
  LayoutDashboard,
  Plus,
  Loader2,
  Footprints,
  Moon,
  Scale,
  Gauge,
  Stethoscope,
  BellRing,
  X,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { patients } from '@/data/dashboardData';
import { RiskBadge } from '@/components/common/Badges';
import AppointmentsPanel from '@/components/portal/AppointmentsPanel';
import MessagesPanel from '@/components/portal/MessagesPanel';
import DocumentsPanel from '@/components/portal/DocumentsPanel';
import MedicationsPanel from '@/components/portal/MedicationsPanel';

interface Entry {
  id: string;
  patient_code: string;
  weight_kg: number | null;
  systolic_bp: number | null;
  steps: number | null;
  sleep_hours: number | null;
  note: string | null;
  recorded_at: string;
}

function MetricCard({
  icon: Icon,
  label,
  value,
  unit,
  color,
}: {
  icon: typeof Scale;
  label: string;
  value: string;
  unit: string;
  color: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
      <div className="flex items-center gap-3">
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
          <Icon className="h-5 w-5" />
        </span>
        <div>
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <p className="text-xl font-bold text-navy-900">
            {value} <span className="text-xs font-medium text-slate-400">{unit}</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function PatientPortal() {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const code = profile?.patient_code ?? patients[0].id;
  const demoPatient = patients.find((p) => p.id === code) ?? patients[0];

  const [entries, setEntries] = useState<Entry[]>([]);
  const [reviews, setReviews] = useState<
    { id: string; notes: string; suggested_action: string; risk_level: string; created_at: string; profiles: { full_name: string } | null }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ weight: '', systolic: '', steps: '', sleep: '', note: '' });
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [reminderHidden, setReminderHidden] = useState(false);
  const [pendingDoses, setPendingDoses] = useState(0);

  useEffect(() => {
    if (!profile || profile.role !== 'patient') return;
    const checkDoses = async () => {
      const [medsRes, logsRes] = await Promise.all([
        supabase.from('medications').select('id').eq('patient_code', code).eq('active', true),
        supabase
          .from('medication_logs')
          .select('medication_id')
          .eq('patient_code', code)
          .eq('taken_date', new Date().toISOString().slice(0, 10)),
      ]);
      const medIds = (medsRes.data ?? []) as { id: string }[];
      const takenIds = new Set(((logsRes.data ?? []) as { medication_id: string }[]).map((l) => l.medication_id));
      setPendingDoses(medIds.filter((m) => !takenIds.has(m.id)).length);
    };
    checkDoses();
    const timer = setInterval(checkDoses, 60_000);
    return () => clearInterval(timer);
  }, [code, profile]);

  const load = async () => {
    const [entriesRes, reviewsRes] = await Promise.all([
      supabase.from('progress_entries').select('*').order('recorded_at', { ascending: true }),
      supabase
        .from('patient_reviews')
        .select('id, notes, suggested_action, risk_level, created_at, profiles(full_name)')
        .eq('patient_code', code)
        .order('created_at', { ascending: false }),
    ]);
    if (!entriesRes.error && entriesRes.data) setEntries(entriesRes.data as Entry[]);
    if (!reviewsRes.error && reviewsRes.data) setReviews(reviewsRes.data as never[]);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  const latest = entries[entries.length - 1];
  const prev = entries[entries.length - 2];

  const chartData = useMemo(
    () =>
      entries.map((e) => ({
        date: e.recorded_at.slice(5),
        steps: e.steps ?? 0,
        bp: e.systolic_bp ?? 0,
      })),
    [entries]
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = (v: string) => (v.trim() === '' ? null : Number(v));
    if (form.weight.trim() === '' && form.systolic.trim() === '' && form.steps.trim() === '' && form.sleep.trim() === '') {
      setError(t.pages.errFields);
      return;
    }
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.from('progress_entries').insert({
      patient_code: code,
      patient_id: profile?.id ?? null,
      weight_kg: num(form.weight),
      systolic_bp: num(form.systolic),
      steps: num(form.steps),
      sleep_hours: num(form.sleep),
      note: form.note.trim() || null,
      recorded_at: new Date().toISOString().slice(0, 10),
    });
    setBusy(false);
    if (err) {
      setError(err.message);
      return;
    }
    setForm({ weight: '', systolic: '', steps: '', sleep: '', note: '' });
    setOk(true);
    setTimeout(() => setOk(false), 2500);
    load();
  };

  return (
    <div className="space-y-6">
      {profile?.role === 'patient' && pendingDoses > 0 && !reminderHidden && (
        <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 shadow-card">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
            <BellRing className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-amber-900">{t.portal.reminderTitle}</p>
            <p className="text-xs text-amber-800">
              {t.portal.reminderBody} ({pendingDoses})
            </p>
          </div>
          <button
            onClick={() => setReminderHidden(true)}
            aria-label="Dismiss"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-amber-600 transition-colors hover:bg-amber-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
            <HeartPulse className="h-6 w-6 text-teal-600" />
            {t.welcomeBack}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {t.table.patientId}: <span className="font-semibold text-navy-900">{code}</span>
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-navy-700 transition-colors hover:bg-slate-50"
        >
          <LayoutDashboard className="h-3.5 w-3.5" />
          {t.nav.overview}
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        <div className="space-y-5 lg:col-span-3">
          <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-card">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-sm font-bold text-navy-800">
              {demoPatient.age}
            </span>
            <div className="flex-1">
              <p className="text-sm font-semibold text-navy-900">{t.table.riskCategory}</p>
              <p className="text-xs text-slate-400">{t.table.riskScore}: {demoPatient.riskScore} · {t.table.trustScore}: {demoPatient.trustScore}</p>
            </div>
            <RiskBadge level={demoPatient.riskCategory} />
          </div>

          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <MetricCard icon={Scale} label={t.pages.bmiLabel} value={latest?.weight_kg ? String(latest.weight_kg) : '—'} unit="kg" color="bg-teal-50 text-teal-600" />
            <MetricCard icon={Gauge} label={t.pages.systolicBP} value={latest?.systolic_bp ? String(latest.systolic_bp) : '—'} unit="mmHg" color="bg-red-50 text-red-500" />
            <MetricCard icon={Footprints} label={t.pages.activityLevel} value={latest?.steps ? latest.steps.toLocaleString() : '—'} unit={t.pages.years === 'years' ? 'steps' : 'steps'} color="bg-navy-50 text-navy-600" />
            <MetricCard icon={Moon} label={t.pages.timeliness} value={latest?.sleep_hours ? String(latest.sleep_hours) : '—'} unit="h" color="bg-amber-50 text-amber-500" />
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
            <h3 className="text-base font-semibold text-navy-900">{t.charts.admissionTrends}</h3>
            {chartData.length === 0 ? (
              <p className="py-10 text-center text-xs text-slate-400">{t.table.noResults}</p>
            ) : (
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                    <defs>
                      <linearGradient id="stepsGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2c9a97" stopOpacity={0.25} />
                        <stop offset="100%" stopColor="#2c9a97" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={48} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
                    <Area type="monotone" dataKey="steps" stroke="#2c9a97" strokeWidth={2.5} fill="url(#stepsGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
            {prev && latest?.steps && prev.steps ? (
              <p className="mt-2 text-xs text-slate-500">
                {latest.steps.toLocaleString()} → {prev.steps > latest.steps ? '↓' : '↑'}{' '}
                {Math.abs(latest.steps - prev.steps).toLocaleString()} vs {t.kpi.vsLastMonth}
              </p>
            ) : null}
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
            <h3 className="flex items-center gap-2 text-base font-semibold text-navy-900">
              <Stethoscope className="h-4 w-4 text-teal-600" />
              {t.pages.carePlan}
            </h3>
            {reviews.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">{t.table.noResults}</p>
            ) : (
              <div className="mt-4 space-y-3">
                {reviews.map((r) => (
                  <div key={r.id} className="rounded-xl border border-slate-100 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <RiskBadge level={r.risk_level as never} />
                      <span className="text-xs text-slate-400">
                        {new Date(r.created_at).toLocaleDateString()} · {r.profiles?.full_name ?? ''}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-navy-900">{r.notes}</p>
                    <p className="mt-2 rounded-lg bg-teal-50 px-3 py-2 text-xs font-medium text-teal-800">
                      {r.suggested_action}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
            <h3 className="flex items-center gap-2 text-base font-semibold text-navy-900">
              <Plus className="h-4 w-4 text-teal-600" />
              {t.pages.carePlan}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-navy-800">{t.pages.bmiLabel} (kg)</label>
                <input type="number" step="0.1" value={form.weight} onChange={(e) => setForm((f) => ({ ...f, weight: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-navy-900 focus:border-teal-400 focus:bg-white focus:outline-none" placeholder="68.5" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-navy-800">{t.pages.systolicBP}</label>
                <input type="number" value={form.systolic} onChange={(e) => setForm((f) => ({ ...f, systolic: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-navy-900 focus:border-teal-400 focus:bg-white focus:outline-none" placeholder="120" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-navy-800">{t.pages.activityLevel}</label>
                <input type="number" value={form.steps} onChange={(e) => setForm((f) => ({ ...f, steps: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-navy-900 focus:border-teal-400 focus:bg-white focus:outline-none" placeholder="8500" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-navy-800">{t.pages.timeliness} (h)</label>
                <input type="number" step="0.5" value={form.sleep} onChange={(e) => setForm((f) => ({ ...f, sleep: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-navy-900 focus:border-teal-400 focus:bg-white focus:outline-none" placeholder="7.5" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-navy-800">{t.pages.factorLifestyle}</label>
              <textarea value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} rows={2} className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-navy-900 focus:border-teal-400 focus:bg-white focus:outline-none" placeholder="How are you feeling today?" />
            </div>
            {error && <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-600">{error}</p>}
            {ok && <p className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">{t.pages.completed}</p>}
            <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800 disabled:opacity-60">
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {t.pages.save}
            </button>
          </form>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <MessagesPanel patientCode={code} />
        <AppointmentsPanel patientCode={code} />
        <MedicationsPanel patientCode={code} />
        <DocumentsPanel patientCode={code} />
      </div>
    </div>
  );
}
