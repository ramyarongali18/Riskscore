import type { RiskLevel, TriageLevel } from '@/data/dashboardData';
import { useLanguage } from '@/context/LanguageContext';
import type { Translation } from '@/translations/en';

const riskStyles: Record<RiskLevel, string> = {
  low: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  moderate: 'bg-amber-50 text-amber-700 ring-amber-200',
  high: 'bg-orange-50 text-orange-700 ring-orange-200',
  critical: 'bg-red-50 text-red-700 ring-red-200',
};

const riskDot: Record<RiskLevel, string> = {
  low: 'bg-emerald-500',
  moderate: 'bg-amber-500',
  high: 'bg-orange-500',
  critical: 'bg-red-500',
};

const triageStyles: Record<TriageLevel, string> = {
  high: 'bg-red-50 text-red-700 ring-red-200',
  medium: 'bg-amber-50 text-amber-700 ring-amber-200',
  low: 'bg-sky-50 text-sky-700 ring-sky-200',
};

export function RiskBadge({ level }: { level: RiskLevel }) {
  const { t } = useLanguage();
  const label = t.risk[level as keyof Translation['risk']];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${riskStyles[level]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${riskDot[level]}`} />
      {label}
    </span>
  );
}

export function TriageBadge({ level }: { level: TriageLevel }) {
  const { t } = useLanguage();
  const label = t.triage[level as keyof Translation['triage']];
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${triageStyles[level]}`}
    >
      {label}
    </span>
  );
}
