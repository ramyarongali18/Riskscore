import { riskCategories } from '@/data/dashboardData';
import { useLanguage } from '@/context/LanguageContext';
import type { Translation } from '@/translations/en';

export default function RiskCategoryChart() {
  const { t } = useLanguage();
  const total = riskCategories.reduce((sum, r) => sum + r.patients, 0);
  const max = Math.max(...riskCategories.map((r) => r.patients));

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
      <h3 className="text-base font-semibold text-navy-900">{t.charts.riskCategory}</h3>
      <p className="mt-0.5 text-xs text-slate-400">{t.charts.riskCategorySub}</p>

      <div className="mt-5 space-y-4">
        {riskCategories.map((row) => {
          const pct = ((row.patients / total) * 100).toFixed(1);
          const label = t.categories[row.key as keyof Translation['categories']];
          return (
            <div key={row.key} className="group">
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="flex items-center gap-2 font-medium text-navy-800">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: row.color }} />
                  {label}
                </span>
                <span className="shrink-0 text-xs text-slate-500">
                  <span className="font-semibold text-navy-900">{row.patients.toLocaleString()}</span>
                  <span className="ml-2 rounded-full bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                    {pct}%
                  </span>
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out group-hover:opacity-80"
                  style={{ width: `${(row.patients / max) * 100}%`, backgroundColor: row.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
