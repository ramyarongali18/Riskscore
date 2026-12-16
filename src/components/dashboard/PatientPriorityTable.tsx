import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Search, ShieldAlert, X, Eye } from 'lucide-react';
import { patients } from '@/data/dashboardData';
import type { RiskLevel, TriageLevel } from '@/data/dashboardData';
import { useLanguage } from '@/context/LanguageContext';
import type { Translation } from '@/translations/en';
import { RiskBadge, TriageBadge } from '@/components/common/Badges';

const PAGE_SIZE = 8;

function riskSortValue(level: RiskLevel): number {
  return { critical: 3, high: 2, moderate: 1, low: 0 }[level];
}

function triageSortValue(level: TriageLevel): number {
  return { high: 2, medium: 1, low: 0 }[level];
}

export default function PatientPriorityTable() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(() => searchParams.get('q') ?? '');
  const [categoryFilter, setCategoryFilter] = useState<'all' | RiskLevel>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TriageLevel>('all');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const rows = patients.filter((p) => {
      if (q && !p.id.toLowerCase().includes(q) && !String(p.age).includes(q)) return false;
      if (categoryFilter !== 'all' && p.riskCategory !== categoryFilter) return false;
      if (priorityFilter !== 'all' && p.triage !== priorityFilter) return false;
      return true;
    });
    return rows.sort(
      (a, b) =>
        riskSortValue(b.riskCategory) - riskSortValue(a.riskCategory) ||
        b.riskScore - a.riskScore ||
        triageSortValue(b.triage) - triageSortValue(a.triage)
    );
  }, [search, categoryFilter, priorityFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const hasFilters = search !== '' || categoryFilter !== 'all' || priorityFilter !== 'all';

  const clearFilters = () => {
    setSearch('');
    setCategoryFilter('all');
    setPriorityFilter('all');
    setPage(1);
  };

  const start = filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const end = Math.min(safePage * PAGE_SIZE, filtered.length);

  return (
    <div className="rounded-2xl border border-slate-100 bg-white shadow-card">
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-semibold text-navy-900">{t.table.title}</h3>
          <p className="mt-0.5 text-xs text-slate-400">{t.table.subtitle}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={t.table.searchPlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-navy-900 placeholder:text-slate-400 transition-colors focus:border-teal-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100 sm:w-48"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value as 'all' | RiskLevel);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-navy-900 transition-colors focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-100"
          >
            <option value="all">{t.table.allCategories}</option>
            <option value="low">{t.risk.low}</option>
            <option value="moderate">{t.risk.moderate}</option>
            <option value="high">{t.risk.high}</option>
            <option value="critical">{t.risk.critical}</option>
          </select>
          <select
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value as 'all' | TriageLevel);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-navy-900 transition-colors focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-100"
          >
            <option value="all">{t.table.allPriorities}</option>
            <option value="high">{t.triage.high}</option>
            <option value="medium">{t.triage.medium}</option>
            <option value="low">{t.triage.low}</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[880px] border-collapse text-sm">
          <thead>
            <tr className="border-y border-slate-100 bg-slate-50/70 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-5 py-3">{t.table.patientId}</th>
              <th className="px-5 py-3">{t.table.age}</th>
              <th className="px-5 py-3">{t.table.riskScore}</th>
              <th className="px-5 py-3">{t.table.trustScore}</th>
              <th className="px-5 py-3">{t.table.riskCategory}</th>
              <th className="px-5 py-3">{t.table.activeAlerts}</th>
              <th className="px-5 py-3">{t.table.triagePriority}</th>
              <th className="px-5 py-3 text-right">{t.table.action}</th>
            </tr>
          </thead>
          <tbody>
            {pageRows.map((p) => (
              <tr key={p.id} className="border-b border-slate-50 transition-colors hover:bg-slate-50/60">
                <td className="px-5 py-3.5 font-semibold text-navy-900">{p.id}</td>
                <td className="px-5 py-3.5 text-slate-600">{p.age}</td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-semibold ${
                        p.riskScore >= 80
                          ? 'text-red-600'
                          : p.riskScore >= 60
                            ? 'text-orange-600'
                            : p.riskScore >= 35
                              ? 'text-amber-600'
                              : 'text-emerald-600'
                      }`}
                    >
                      {p.riskScore}
                    </span>
                    <div className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${
                          p.riskScore >= 80
                            ? 'bg-red-500'
                            : p.riskScore >= 60
                              ? 'bg-orange-500'
                              : p.riskScore >= 35
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                        }`}
                        style={{ width: `${p.riskScore}%` }}
                      />
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-teal-700">{p.trustScore}</span>
                    <div className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-teal-500" style={{ width: `${p.trustScore}%` }} />
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <RiskBadge level={p.riskCategory} />
                </td>
                <td className="px-5 py-3.5">
                  {p.alerts > 0 ? (
                    <span className="inline-flex items-center gap-1.5 font-medium text-navy-800">
                      <ShieldAlert className={`h-4 w-4 ${p.alerts >= 5 ? 'text-red-500' : 'text-amber-500'}`} />
                      {p.alerts}
                    </span>
                  ) : (
                    <span className="text-slate-300">—</span>
                  )}
                </td>
                <td className="px-5 py-3.5">
                  <TriageBadge level={p.triage} />
                </td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    onClick={() => navigate(`/xai?id=${p.id}`)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-navy-700 transition-colors hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
                    title={t.table.viewDetails}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    {t.table.viewDetails}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50">
              <Search className="h-6 w-6 text-slate-300" />
            </div>
            <p className="mt-4 text-sm font-semibold text-navy-900">{t.table.noResults}</p>
            <p className="mt-1 max-w-xs text-xs text-slate-400">{t.table.noResultsSub}</p>
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-navy-700 transition-colors hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
              >
                <X className="h-3.5 w-3.5" />
                {t.table.clearSearch}
              </button>
            )}
          </div>
        )}
      </div>

      {filtered.length > 0 && (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5 sm:flex-row">
          <p className="text-xs text-slate-500">
            {t.table.showing} {start}–{end} {t.table.of} {filtered.length}
          </p>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-navy-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              {t.table.prev}
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={`h-7 w-7 rounded-lg text-xs font-medium transition-colors ${
                  n === safePage
                    ? 'bg-navy-900 text-white'
                    : 'border border-slate-200 text-navy-700 hover:bg-slate-50'
                }`}
              >
                {n}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-navy-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {t.table.next}
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
