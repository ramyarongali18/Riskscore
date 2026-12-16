import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { admissionTrends } from '@/data/dashboardData';
import { useLanguage } from '@/context/LanguageContext';

export default function AdmissionTrendsChart() {
  const { t, lang } = useLanguage();

  const data = admissionTrends.map((p) => ({
    ...p,
    month: t.months[p.monthIndex],
  }));

  const axisColor = '#94a3b8';

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-navy-900">{t.charts.admissionTrends}</h3>
          <p className="mt-0.5 text-xs text-slate-400">{t.charts.admissionTrendsSub}</p>
        </div>
        <div className="flex items-center gap-4 text-[11px] font-medium text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-teal-500" />
            {new Date().getFullYear() - 1}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-navy-300" />
            {new Date().getFullYear() - 2}
          </span>
        </div>
      </div>

      <div className="mt-4 h-64 w-full" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="admGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2c9a97" stopOpacity={0.28} />
                <stop offset="100%" stopColor="#2c9a97" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 11, fill: axisColor }}
              axisLine={{ stroke: '#e2e8f0' }}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fontSize: 11, fill: axisColor }}
              axisLine={false}
              tickLine={false}
              width={48}
            />
            <Tooltip
              formatter={(value, name) => [
                Number(value ?? 0).toLocaleString(),
                name === 'admissions' ? t.charts.admissions : `${t.charts.admissions} (-1y)`,
              ]}
              labelStyle={{ fontWeight: 600, color: '#16283f' }}
              contentStyle={{
                borderRadius: 12,
                border: '1px solid #e2e8f0',
                boxShadow: '0 10px 28px rgba(13,26,43,0.1)',
                fontSize: 12,
              }}
            />
            <Area
              type="monotone"
              dataKey="lastYear"
              stroke="#8fb8de"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              fill="transparent"
            />
            <Area
              type="monotone"
              dataKey="admissions"
              stroke="#2c9a97"
              strokeWidth={2.5}
              fill="url(#admGrad)"
              activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
