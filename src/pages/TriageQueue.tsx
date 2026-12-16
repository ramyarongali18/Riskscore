import { useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { patients } from '@/data/dashboardData';
import { useLanguage } from '@/context/LanguageContext';
import { RiskBadge, TriageBadge } from '@/components/common/Badges';

export default function TriageQueue() {
  const { t } = useLanguage();
  const [reviewed, setReviewed] = useState<Set<string>>(new Set());

  const queue = useMemo(
    () =>
      patients
        .filter((p) => p.triage === 'high' || p.triage === 'medium')
        .sort((a, b) => b.riskScore - a.riskScore),
    []
  );

  const toggle = (id: string) =>
    setReviewed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">{t.pages.triageTitle}</h1>
        <p className="mt-1 text-sm text-slate-500">{t.pages.triageSub}</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3">{t.table.patientId}</th>
                <th className="px-5 py-3">{t.table.riskScore}</th>
                <th className="px-5 py-3">{t.table.riskCategory}</th>
                <th className="px-5 py-3">{t.table.triagePriority}</th>
                <th className="px-5 py-3 text-right">{t.table.action}</th>
              </tr>
            </thead>
            <tbody>
              {queue.map((p) => (
                <tr key={p.id} className={`border-b border-slate-50 transition-colors hover:bg-slate-50/60 ${reviewed.has(p.id) ? 'opacity-50' : ''}`}>
                  <td className="px-5 py-3.5 font-semibold text-navy-900">{p.id}</td>
                  <td className="px-5 py-3.5 font-medium text-navy-800">{p.riskScore}</td>
                  <td className="px-5 py-3.5"><RiskBadge level={p.riskCategory} /></td>
                  <td className="px-5 py-3.5"><TriageBadge level={p.triage} /></td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => toggle(p.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        reviewed.has(p.id)
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-slate-200 text-navy-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {reviewed.has(p.id) ? t.pages.reviewed : t.pages.markReviewed}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
