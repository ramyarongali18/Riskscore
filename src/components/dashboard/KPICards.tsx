import { Info, TrendingDown, TrendingUp, Users, AlertTriangle, Gauge, Database } from 'lucide-react';
import { kpiData } from '@/data/dashboardData';
import { useLanguage } from '@/context/LanguageContext';

function CircularGauge({ value, color, label }: { value: number; color: string; label: string }) {
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  return (
    <div className="relative h-[72px] w-[72px] shrink-0" role="img" aria-label={label}>
      <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90">
        <circle cx="32" cy="32" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="6" />
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-navy-900">
        {value}
      </span>
    </div>
  );
}

function TealProgressBar({ value }: { value: number }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
      <div
        className="h-full rounded-full bg-gradient-to-r from-teal-400 to-teal-600 transition-all duration-700"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

export default function KPICards() {
  const { t } = useLanguage();
  const highRiskPct = (kpiData.highRiskPercent).toFixed(1);

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <div className="group rounded-2xl border border-slate-100 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card-hover">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">{t.kpi.totalPatients}</p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-navy-900">
              {kpiData.totalPatients.toLocaleString()}
            </p>
          </div>
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy-600 transition-colors group-hover:bg-navy-100">
            <Users className="h-5 w-5" />
          </span>
        </div>
        <p className="mt-4 flex items-center gap-1.5 text-xs">
          <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-600">
            <TrendingUp className="h-3 w-3" />
            +{kpiData.totalPatientsDelta}%
          </span>
          <span className="text-slate-400">{t.kpi.vsLastMonth}</span>
        </p>
        <p className="mt-2 text-[11px] text-slate-400">{t.kpi.totalPatientsSub}</p>
      </div>

      <div className="group rounded-2xl border border-slate-100 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card-hover">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">{t.kpi.highRisk}</p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-red-600">
              {kpiData.highRiskPatients.toLocaleString()}
            </p>
          </div>
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-500 transition-colors group-hover:bg-red-100">
            <AlertTriangle className="h-5 w-5" />
          </span>
        </div>
        <p className="mt-4 flex items-center gap-1.5 text-xs">
          <span className="rounded-full bg-red-50 px-2 py-0.5 font-semibold text-red-600">{highRiskPct}%</span>
          <span className="text-slate-400">{t.kpi.ofPopulation}</span>
        </p>
        <p className="mt-2 text-[11px] text-slate-400">{t.kpi.highRiskSub}</p>
      </div>

      <div className="group rounded-2xl border border-slate-100 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card-hover">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">{t.kpi.avgRiskScore}</p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-navy-900">{kpiData.avgRiskScore}</p>
          </div>
          <CircularGauge
            value={kpiData.avgRiskScore}
            color="#f59e0b"
            label={`${t.kpi.avgRiskScore}: ${kpiData.avgRiskScore}`}
          />
        </div>
        <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-400">
          <Gauge className="h-3.5 w-3.5 text-amber-500" />
          {t.kpi.scoreScale}
        </p>
        <p className="mt-2 text-[11px] text-slate-400">{t.kpi.avgRiskSub}</p>
      </div>

      <div className="group rounded-2xl border border-slate-100 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card-hover">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">{t.kpi.dataReliability}</p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-teal-700">{kpiData.dataReliability}%</p>
          </div>
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600 transition-colors group-hover:bg-teal-100">
            <Database className="h-5 w-5" />
          </span>
        </div>
        <div className="mt-4">
          <TealProgressBar value={kpiData.dataReliability} />
        </div>
        <p className="mt-2 flex items-start gap-1 text-[11px] text-slate-400">
          <Info className="mt-0.5 h-3 w-3 shrink-0" />
          {t.kpi.reliabilityNote}
        </p>
      </div>
    </div>
  );
}
