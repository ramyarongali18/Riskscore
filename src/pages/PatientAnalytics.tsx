import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Users, ShieldCheck, Search } from 'lucide-react';
import { patients } from '@/data/dashboardData';
import { useLanguage } from '@/context/LanguageContext';
import type { Translation } from '@/translations/en';

const ageBuckets = [
  { key: '18-30', min: 18, max: 30 },
  { key: '31-45', min: 31, max: 45 },
  { key: '46-60', min: 46, max: 60 },
  { key: '61-75', min: 61, max: 75 },
  { key: '76+', min: 76, max: 200 },
];

export default function PatientAnalytics() {
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const q = (searchParams.get('q') ?? '').trim().toLowerCase();

  const filtered = useMemo(
    () =>
      q
        ? patients.filter((p) => p.id.toLowerCase().includes(q) || String(p.age).includes(q))
        : patients,
    [q]
  );

  const buckets = useMemo(
    () =>
      ageBuckets.map((b) => ({
        range: b.key,
        count: filtered.filter((p) => p.age >= b.min && p.age <= b.max).length,
      })),
    [filtered]
  );

  const avgAge = filtered.length
    ? Math.round(filtered.reduce((s, p) => s + p.age, 0) / filtered.length)
    : 0;
  const avgTrust = filtered.length
    ? Math.round(filtered.reduce((s, p) => s + p.trustScore, 0) / filtered.length)
    : 0;
  const malePct = 54;
  const femalePct = 46;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">{t.pages.analyticsTitle}</h1>
        <p className="mt-1 text-sm text-slate-500">{t.pages.analyticsSub}</p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-50 text-navy-600">
              <Users className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-medium text-slate-500">{t.charts.totalPatients}</p>
              <p className="text-2xl font-bold text-navy-900">{filtered.length}</p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
          <p className="text-sm font-medium text-slate-500">{t.pages.avgAge}</p>
          <p className="mt-2 text-2xl font-bold text-navy-900">
            {avgAge} <span className="text-sm font-medium text-slate-400">{t.pages.years}</span>
          </p>
        </div>
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-medium text-slate-500">{t.pages.avgTrust}</p>
              <p className="text-2xl font-bold text-teal-700">{avgTrust}</p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
          <p className="text-sm font-medium text-slate-500">{t.pages.genderSplit}</p>
          <div className="mt-3 flex items-center gap-2 text-xs">
            <span className="font-medium text-navy-700">{t.pages.male}</span>
            <span className="ml-auto font-semibold text-navy-900">{malePct}%</span>
          </div>
          <div className="mt-1 flex h-2 w-full overflow-hidden rounded-full">
            <div className="h-full bg-navy-600" style={{ width: `${malePct}%` }} />
            <div className="h-full bg-teal-400" style={{ width: `${femalePct}%` }} />
          </div>
          <div className="mt-1.5 flex items-center gap-2 text-xs">
            <span className="font-medium text-navy-700">{t.pages.female}</span>
            <span className="ml-auto font-semibold text-navy-900">{femalePct}%</span>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-navy-900">{t.pages.ageDistribution}</h3>
          {q && (
            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <Search className="h-3.5 w-3.5" />“{q}” — {filtered.length} {t.charts.patients}
            </p>
          )}
        </div>
        <div className="mt-4 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={buckets} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <XAxis dataKey="range" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={{ stroke: '#e2e8f0' }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={40} allowDecimals={false} />
              <Tooltip
                formatter={(value) => [Number(value ?? 0), t.charts.patients]}
                contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
              />
              <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                {buckets.map((_, i) => (
                  <Cell key={i} fill={['#5b93c9', '#3773b3', '#2c9a97', '#f59e0b', '#ef4444'][i]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
