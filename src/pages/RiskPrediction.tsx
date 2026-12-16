import { useState } from 'react';
import { Activity, Info, RotateCcw } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import type { RiskLevel } from '@/data/dashboardData';
import { RiskBadge } from '@/components/common/Badges';

interface Params {
  age: number;
  bmi: number;
  systolic: number;
  glucose: number;
  smoker: boolean;
  activity: 'low' | 'moderate' | 'high';
}

const defaults: Params = { age: 55, bmi: 26, systolic: 128, glucose: 105, smoker: false, activity: 'moderate' };

function levelFor(score: number): RiskLevel {
  if (score >= 80) return 'critical';
  if (score >= 60) return 'high';
  if (score >= 35) return 'moderate';
  return 'low';
}

function Field({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label className="text-sm font-medium text-navy-800">{label}</label>
        <span className="text-sm font-semibold text-teal-700">{value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full accent-teal-600"
      />
    </div>
  );
}

export default function RiskPrediction() {
  const { t } = useLanguage();
  const [params, setParams] = useState<Params>(defaults);
  const [result, setResult] = useState<number | null>(null);

  const set = (patch: Partial<Params>) => setParams((p) => ({ ...p, ...patch }));

  const calculate = () => {
    const ageFactor = Math.min(40, Math.max(0, (params.age - 30) * 0.9));
    const bmiFactor = Math.min(25, Math.max(0, (params.bmi - 21) * 2.2));
    const bpFactor = Math.min(25, Math.max(0, (params.systolic - 110) * 0.55));
    const glucoseFactor = Math.min(20, Math.max(0, (params.glucose - 90) * 0.35));
    const smokerFactor = params.smoker ? 12 : 0;
    const activityFactor = params.activity === 'low' ? 10 : params.activity === 'high' ? -6 : 0;
    const raw = 8 + ageFactor + bmiFactor + bpFactor + glucoseFactor + smokerFactor + activityFactor;
    setResult(Math.round(Math.min(98, Math.max(2, raw))));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">{t.pages.predictionTitle}</h1>
        <p className="mt-1 text-sm text-slate-500">{t.pages.predictionSub}</p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        <div className="space-y-5 rounded-2xl border border-slate-100 bg-white p-5 shadow-card lg:col-span-3">
          <Field label={t.pages.ageLabel} value={params.age} min={18} max={100} onChange={(v) => set({ age: v })} />
          <Field label={t.pages.bmiLabel} value={params.bmi} min={15} max={45} onChange={(v) => set({ bmi: v })} />
          <Field label={t.pages.systolicBP} value={params.systolic} min={90} max={200} onChange={(v) => set({ systolic: v })} />
          <Field label={t.pages.glucose} value={params.glucose} min={60} max={300} onChange={(v) => set({ glucose: v })} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-navy-800">{t.pages.smoker}</p>
              <div className="mt-2 flex gap-2">
                <button
                  onClick={() => set({ smoker: true })}
                  className={`flex-1 rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
                    params.smoker ? 'border-red-300 bg-red-50 text-red-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {t.pages.yes}
                </button>
                <button
                  onClick={() => set({ smoker: false })}
                  className={`flex-1 rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
                    !params.smoker ? 'border-teal-300 bg-teal-50 text-teal-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {t.pages.no}
                </button>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-navy-800">{t.pages.activityLevel}</p>
              <div className="mt-2 flex gap-2">
                {(['low', 'moderate', 'high'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => set({ activity: lvl })}
                    className={`flex-1 rounded-xl border px-2 py-2 text-xs font-medium transition-colors ${
                      params.activity === lvl
                        ? 'border-teal-300 bg-teal-50 text-teal-700'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {lvl === 'low' ? t.pages.activityLow : lvl === 'moderate' ? t.pages.activityModerate : t.pages.activityHigh}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              onClick={calculate}
              className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
            >
              <Activity className="h-4 w-4" />
              {t.pages.calculate}
            </button>
            <button
              onClick={() => {
                setParams(defaults);
                setResult(null);
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-navy-700 transition-colors hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              {t.pages.reset}
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card lg:col-span-2">
          <h3 className="text-base font-semibold text-navy-900">{t.pages.resultTitle}</h3>
          {result === null ? (
            <div className="mt-8 flex flex-col items-center justify-center rounded-xl bg-slate-50 py-12 text-center">
              <Activity className="h-8 w-8 text-slate-300" />
              <p className="mt-3 max-w-[200px] text-xs text-slate-400">{t.pages.predictionSub}</p>
            </div>
          ) : (
            <div className="mt-4 space-y-4 animate-fade-in-up">
              <div className="flex items-center justify-center gap-4">
                <span className="text-5xl font-bold text-navy-900">{result}</span>
                <RiskBadge level={levelFor(result)} />
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    levelFor(result) === 'critical'
                      ? 'bg-red-500'
                      : levelFor(result) === 'high'
                        ? 'bg-orange-500'
                        : levelFor(result) === 'moderate'
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                  }`}
                  style={{ width: `${result}%` }}
                />
              </div>
              <p className="text-sm leading-relaxed text-slate-600">
                {levelFor(result) === 'critical' || levelFor(result) === 'high'
                  ? t.pages.adviceHigh
                  : levelFor(result) === 'moderate'
                    ? t.pages.adviceModerate
                    : t.pages.adviceLow}
              </p>
            </div>
          )}
          <div className="mt-5 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2.5">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
            <p className="text-[11px] leading-relaxed text-amber-800">{t.pages.predictionNote}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
