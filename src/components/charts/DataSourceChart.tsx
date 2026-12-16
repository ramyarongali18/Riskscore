import { Info } from 'lucide-react';
import { dataSources } from '@/data/dashboardData';
import { useLanguage } from '@/context/LanguageContext';
import type { Translation } from '@/translations/en';

export default function DataSourceChart() {
  const { t } = useLanguage();
  const max = Math.max(...dataSources.map((d) => d.value));

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
      <h3 className="text-base font-semibold text-navy-900">{t.charts.dataSource}</h3>
      <p className="mt-0.5 text-xs text-slate-400">{t.charts.dataSourceSub}</p>

      <div className="mt-5 space-y-4">
        {dataSources.map((row) => {
          const label = t.sources[row.key as keyof Translation['sources']];
          return (
            <div key={row.key} className="group">
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="font-medium text-navy-800">{label}</span>
                <span className="shrink-0 text-xs font-semibold text-navy-900">{row.value}%</span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out group-hover:opacity-80"
                  style={{ width: `${(row.value / max) * 100}%`, backgroundColor: row.color }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2.5">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
        <p className="text-[11px] leading-relaxed text-amber-800">{t.charts.dataSourceNote}</p>
      </div>
    </div>
  );
}
