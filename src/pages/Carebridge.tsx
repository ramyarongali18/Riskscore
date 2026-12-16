import { useState } from 'react';
import { HeartHandshake, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface Plan {
  id: number;
  patientId: string;
  action: string;
  priority: 'high' | 'medium' | 'low';
}

const plans: Plan[] = [
  { id: 1, patientId: 'RW-10248', action: 'Schedule urgent cardiology review', priority: 'high' },
  { id: 2, patientId: 'RW-10242', action: 'Repeat laboratory panel within 48h', priority: 'high' },
  { id: 3, patientId: 'RW-10241', action: 'Medication adherence follow-up call', priority: 'high' },
  { id: 4, patientId: 'RW-10259', action: 'Home vitals monitoring enrollment', priority: 'medium' },
  { id: 5, patientId: 'RW-10252', action: 'Nutrition and lifestyle consultation', priority: 'medium' },
  { id: 6, patientId: 'RW-10263', action: 'Routine 3-month check-up', priority: 'low' },
];

const priorityStyles = {
  high: 'bg-red-50 text-red-700 ring-red-200',
  medium: 'bg-amber-50 text-amber-700 ring-amber-200',
  low: 'bg-sky-50 text-sky-700 ring-sky-200',
};

export default function Carebridge() {
  const { t } = useLanguage();
  const [completed, setCompleted] = useState<Set<number>>(new Set());

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">{t.pages.carebridgeTitle}</h1>
        <p className="mt-1 text-sm text-slate-500">{t.pages.carebridgeSub}</p>
      </div>

      <div className="space-y-3">
        {plans.map((plan) => {
          const done = completed.has(plan.id);
          return (
            <div
              key={plan.id}
              className={`flex flex-col gap-3 rounded-2xl border bg-white p-4 shadow-card transition-all sm:flex-row sm:items-center ${done ? 'border-emerald-200 opacity-60' : 'border-slate-100'}`}
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${done ? 'bg-emerald-100 text-emerald-600' : 'bg-teal-50 text-teal-600'}`}>
                {done ? <CheckCircle2 className="h-5 w-5" /> : <HeartHandshake className="h-5 w-5" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-navy-900">
                  {plan.patientId}
                  <span className={`ml-2 inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium ring-1 ring-inset ${priorityStyles[plan.priority]}`}>
                    {plan.priority === 'high' ? t.triage.high : plan.priority === 'medium' ? t.triage.medium : t.triage.low}
                  </span>
                </p>
                <p className="mt-0.5 text-sm text-slate-600">
                  {t.pages.carePlan}: {plan.action}
                </p>
              </div>
              <button
                onClick={() => setCompleted((prev) => new Set(prev).add(plan.id))}
                disabled={done}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-navy-700 transition-colors hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 disabled:cursor-default disabled:border-emerald-200 disabled:bg-emerald-50 disabled:text-emerald-700"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {done ? t.pages.completed : t.pages.markComplete}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
