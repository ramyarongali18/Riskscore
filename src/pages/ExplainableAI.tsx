import { useState } from 'react';
import { BrainCircuit, Info } from 'lucide-react';
import { patients } from '@/data/dashboardData';
import { useLanguage } from '@/context/LanguageContext';

interface Factor {
  key: 'factorAge' | 'factorConditions' | 'factorVitals' | 'factorLabs' | 'factorLifestyle';
  value: number;
}

function factorsFor(riskScore: number): Factor[] {
  const base = riskScore / 100;
  return [
    { key: 'factorAge', value: Math.round(18 + base * 30) },
    { key: 'factorConditions', value: Math.round(10 + base * 28) },
    { key: 'factorVitals', value: Math.round(12 + base * 20) },
    { key: 'factorLabs', value: Math.round(8 + base * 15) },
    { key: 'factorLifestyle', value: Math.round(6 + base * 12) },
  ];
}

export default function ExplainableAI() {
  const { t } = useLanguage();
  const [selected, setSelected] = useState(patients[0].id);
  const patient = patients.find((p) => p.id === selected) ?? patients[0];
  const factors = factorsFor(patient.riskScore);
  const maxFactor = Math.max(...factors.map((f) => f.value));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">{t.pages.xaiTitle}</h1>
        <p className="mt-1 text-sm text-slate-500">{t.pages.xaiSub}</p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
          <label className="text-sm font-medium text-navy-800">{t.pages.selectPatient}</label>
          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-navy-900 transition-colors focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-100"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id} — {t.table.riskScore} {p.riskScore}
              </option>
            ))}
          </select>

          <div className="mt-5 rounded-xl bg-navy-50 p-4 text-center">
            <BrainCircuit className="mx-auto h-8 w-8 text-navy-400" />
            <p className="mt-2 text-3xl font-bold text-navy-900">{patient.riskScore}</p>
            <p className="text-xs font-medium text-slate-400">{t.table.riskScore}</p>
            <p className="mt-2 text-xs text-slate-500">
              {t.table.trustScore}: <span className="font-semibold text-teal-700">{patient.trustScore}</span>
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card lg:col-span-2">
          <h3 className="text-base font-semibold text-navy-900">{t.pages.topFactors}</h3>
          <div className="mt-4 space-y-4">
            {factors.map((f) => (
              <div key={f.key}>
                <div className="flex items-baseline justify-between text-sm">
                  <span className="font-medium text-navy-800">
                    {f.key === 'factorAge'
                      ? t.pages.factorAge
                      : f.key === 'factorConditions'
                        ? t.pages.factorConditions
                        : f.key === 'factorVitals'
                          ? t.pages.factorVitals
                          : f.key === 'factorLabs'
                            ? t.pages.factorLabs
                            : t.pages.factorLifestyle}
                  </span>
                  <span className="text-xs font-semibold text-navy-900">{f.value}%</span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-teal-400 to-navy-600 transition-all duration-700"
                    style={{ width: `${(f.value / maxFactor) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2.5">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
            <p className="text-[11px] leading-relaxed text-amber-800">{t.pages.xaiNote}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
