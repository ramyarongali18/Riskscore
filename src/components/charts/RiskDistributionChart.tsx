import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { riskDistribution } from '@/data/dashboardData';
import { useLanguage } from '@/context/LanguageContext';
import type { RiskLevel } from '@/data/dashboardData';

export default function RiskDistributionChart() {
  const { t } = useLanguage();

  const data = riskDistribution.map((slice) => ({
    ...slice,
    name: t.risk[slice.level as RiskLevel],
  }));

  const total = riskDistribution.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
      <h3 className="text-base font-semibold text-navy-900">{t.charts.riskDistribution}</h3>
      <p className="mt-0.5 text-xs text-slate-400">{t.charts.riskDistributionSub}</p>

      <div className="relative mx-auto mt-4 h-56 w-full max-w-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="68%"
              outerRadius="100%"
              paddingAngle={2}
              strokeWidth={0}
            >
              {data.map((entry) => (
                <Cell key={entry.level} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => [`${Number(value ?? 0).toLocaleString()} ${t.charts.patients}`, String(name ?? '')]}
              contentStyle={{
                borderRadius: 12,
                border: '1px solid #e2e8f0',
                boxShadow: '0 10px 28px rgba(13,26,43,0.1)',
                fontSize: 12,
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-navy-900">{total.toLocaleString()}</span>
          <span className="text-[11px] font-medium text-slate-400">{t.charts.totalPatients}</span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {data.map((entry) => (
          <div key={entry.level} className="flex items-center gap-2 text-xs">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-slate-600">{entry.name}</span>
            <span className="ml-auto font-semibold text-navy-900">{entry.value.toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
