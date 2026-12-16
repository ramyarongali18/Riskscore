import { useState } from 'react';
import { BellRing, CheckCircle2, ShieldAlert } from 'lucide-react';
import { patients } from '@/data/dashboardData';
import { useLanguage } from '@/context/LanguageContext';

interface Alert {
  id: number;
  patientId: string;
  message: string;
  severity: 'critical' | 'high' | 'medium';
}

const baseAlerts: Alert[] = [
  { id: 1, patientId: 'RW-10248', message: 'Systolic BP spike detected across 3 consecutive readings', severity: 'critical' },
  { id: 2, patientId: 'RW-10242', message: 'Fasting glucose trend exceeding critical threshold', severity: 'critical' },
  { id: 3, patientId: 'RW-10241', message: 'Risk score increased by 12 points in the last 7 days', severity: 'high' },
  { id: 4, patientId: 'RW-10259', message: 'Missed two consecutive medication refills', severity: 'high' },
  { id: 5, patientId: 'RW-10276', message: 'Laboratory results pending for over 14 days', severity: 'medium' },
  { id: 6, patientId: 'RW-10277', message: 'Wearable data gap detected — TRUST score declining', severity: 'medium' },
];

const severityStyles = {
  critical: 'border-red-200 bg-red-50/60',
  high: 'border-orange-200 bg-orange-50/60',
  medium: 'border-amber-200 bg-amber-50/60',
};

export default function ShadowAlerts() {
  const { t } = useLanguage();
  const [acknowledged, setAcknowledged] = useState<Set<number>>(new Set());
  const active = baseAlerts.filter((a) => !acknowledged.has(a.id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">{t.pages.alertsTitle}</h1>
        <p className="mt-1 text-sm text-slate-500">{t.pages.alertsSub}</p>
      </div>

      {active.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/60 py-16 text-center">
          <CheckCircle2 className="h-10 w-10 text-emerald-400" />
          <p className="mt-3 text-sm font-medium text-navy-900">{t.pages.noAlerts}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {active.map((alert) => (
            <div
              key={alert.id}
              className={`flex flex-col gap-3 rounded-2xl border p-4 transition-all sm:flex-row sm:items-center ${severityStyles[alert.severity]}`}
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${alert.severity === 'critical' ? 'bg-red-100 text-red-600' : alert.severity === 'high' ? 'bg-orange-100 text-orange-600' : 'bg-amber-100 text-amber-600'}`}>
                {alert.severity === 'medium' ? <BellRing className="h-5 w-5" /> : <ShieldAlert className="h-5 w-5" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-navy-900">
                  {alert.patientId}
                  <span className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${alert.severity === 'critical' ? 'bg-red-500 text-white' : alert.severity === 'high' ? 'bg-orange-500 text-white' : 'bg-amber-500 text-white'}`}>
                    {alert.severity}
                  </span>
                </p>
                <p className="mt-0.5 text-xs text-slate-600">{alert.message}</p>
              </div>
              <button
                onClick={() => setAcknowledged((prev) => new Set(prev).add(alert.id))}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-medium text-navy-700 shadow-sm transition-colors hover:bg-teal-50 hover:text-teal-700"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {t.pages.acknowledge}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
