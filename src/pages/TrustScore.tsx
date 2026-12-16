import { ShieldCheck, FileCheck, RefreshCw, Clock } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

const metrics = [
  { key: 'completeness', value: 94, color: 'bg-teal-500', icon: FileCheck },
  { key: 'consistency', value: 91, color: 'bg-navy-500', icon: ShieldCheck },
  { key: 'timeliness', value: 88, color: 'bg-amber-500', icon: Clock },
] as const;

const sources = [
  { pct: 96 },
  { pct: 92 },
  { pct: 89 },
  { pct: 85 },
  { pct: 97 },
];

export default function TrustScore() {
  const { t } = useLanguage();
  const overall = Math.round(sources.reduce((s, x) => s + x.pct, 0) / sources.length);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">{t.pages.trustTitle}</h1>
        <p className="mt-1 text-sm text-slate-500">{t.pages.trustSub}</p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white p-8 shadow-card">
          <div className="relative h-40 w-40">
            <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
              <circle cx="60" cy="60" r="52" fill="none" stroke="#e2e8f0" strokeWidth="10" />
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="#2c9a97"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 52}
                strokeDashoffset={2 * Math.PI * 52 * (1 - overall / 100)}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold text-navy-900">{overall}%</span>
              <span className="text-xs font-medium text-slate-400">{t.kpi.dataReliabilitySub}</span>
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-card lg:col-span-2">
          {metrics.map(({ key, value, color, icon: Icon }) => (
            <div key={key}>
              <div className="flex items-center gap-2 text-sm">
                <Icon className="h-4 w-4 text-slate-400" />
                <span className="font-medium text-navy-800">
                  {key === 'completeness' ? t.pages.completeness : key === 'consistency' ? t.pages.consistency : t.pages.timeliness}
                </span>
                <span className="ml-auto font-semibold text-navy-900">{value}%</span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
        <h3 className="text-base font-semibold text-navy-900">{t.charts.dataSource}</h3>
        <div className="mt-4 space-y-3">
          {(['ehr', 'claims', 'sdoh', 'behavioral', 'clinicalLabs'] as const).map((key, i) => (
            <div key={key} className="flex items-center gap-3">
              <span className="w-48 shrink-0 truncate text-sm font-medium text-navy-800">
                {t.sources[key]}
              </span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-teal-500" style={{ width: `${sources[i].pct}%` }} />
              </div>
              <span className="w-12 shrink-0 text-right text-sm font-semibold text-navy-900">{sources[i].pct}%</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2.5">
          <RefreshCw className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
          <p className="text-[11px] leading-relaxed text-amber-800">{t.charts.dataSourceNote}</p>
        </div>
      </div>
    </div>
  );
}
