import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  TrendingUp,
  Split,
  ShieldCheck,
  BellRing,
  HeartHandshake,
  BrainCircuit,
  Settings,
  Activity,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
}

const navItems = [
  { to: '/', key: 'overview', icon: LayoutDashboard, end: true },
  { to: '/analytics', key: 'patientAnalytics', icon: Users, end: false },
  { to: '/prediction', key: 'riskPrediction', icon: TrendingUp, end: false },
  { to: '/triage', key: 'triage', icon: Split, end: false },
  { to: '/trust', key: 'trust', icon: ShieldCheck, end: false },
  { to: '/alerts', key: 'shadowAlerts', icon: BellRing, end: false },
  { to: '/carebridge', key: 'carebridge', icon: HeartHandshake, end: false },
  { to: '/xai', key: 'explainableAI', icon: BrainCircuit, end: false },
  { to: '/settings', key: 'settings', icon: Settings, end: false },
] as const;

export default function Sidebar({ collapsed, mobileOpen, onToggleCollapse, onCloseMobile }: SidebarProps) {
  const { t } = useLanguage();

  const navLabels: Record<(typeof navItems)[number]['key'], string> = {
    overview: t.nav.overview,
    patientAnalytics: t.nav.patientAnalytics,
    riskPrediction: t.nav.riskPrediction,
    triage: t.nav.triage,
    trust: t.nav.trust,
    shadowAlerts: t.nav.shadowAlerts,
    carebridge: t.nav.carebridge,
    explainableAI: t.nav.explainableAI,
    settings: t.nav.settings,
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-navy-950/50 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={[
          'fixed inset-y-0 left-0 z-50 flex flex-col bg-navy-950 text-white transition-all duration-300 ease-in-out',
          collapsed ? 'w-[76px]' : 'w-64',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
          'lg:translate-x-0',
        ].join(' ')}
      >
        <div className="flex h-16 items-center justify-between px-4">
          <div className={`flex items-center gap-3 overflow-hidden ${collapsed ? 'justify-center' : ''}`}>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 shadow-lg shadow-teal-900/40">
              <Activity className="h-5 w-5 text-white" strokeWidth={2.5} />
            </div>
            {!collapsed && (
              <div className="animate-fade-in whitespace-nowrap">
                <p className="text-sm font-bold tracking-wide">{t.appName}</p>
                <p className="text-[11px] text-navy-300">{t.appTagline}</p>
              </div>
            )}
          </div>
          <button
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-navy-300 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-2 flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {navItems.map(({ to, key, icon: Icon, end }) => (
            <NavLink
              key={key}
              to={to}
              end={end}
              onClick={onCloseMobile}
              title={collapsed ? navLabels[key] : undefined}
              className={({ isActive }) =>
                [
                  'group flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-200',
                  collapsed ? 'justify-center' : 'gap-3',
                  isActive
                    ? 'bg-white/10 text-white shadow-inner'
                    : 'text-navy-200 hover:bg-white/5 hover:text-white',
                ].join(' ')
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={[
                      'flex h-5 w-[3px] shrink-0 rounded-full transition-opacity',
                      isActive ? 'bg-teal-400 opacity-100' : 'opacity-0',
                      collapsed ? 'absolute left-0' : '',
                    ].join(' ')}
                  />
                  <Icon
                    className={[
                      'h-[18px] w-[18px] shrink-0 transition-colors',
                      isActive ? 'text-teal-300' : 'text-navy-300 group-hover:text-teal-300',
                    ].join(' ')}
                  />
                  {!collapsed && <span className="whitespace-nowrap">{navLabels[key]}</span>}
                  {isActive && !collapsed && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-teal-400" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 p-3">
          {!collapsed ? (
            <div className="rounded-xl bg-white/5 px-3 py-2.5">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                <p className="text-xs font-medium text-navy-100">{t.systemStatus}</p>
              </div>
              <p className="mt-1 text-[10px] uppercase tracking-wider text-teal-300">{t.demoMode}</p>
            </div>
          ) : (
            <div className="flex justify-center">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
            </div>
          )}
          <button
            onClick={onToggleCollapse}
            className={[
              'mt-3 flex w-full items-center rounded-xl px-3 py-2 text-xs font-medium text-navy-300 transition-colors hover:bg-white/5 hover:text-white',
              collapsed ? 'justify-center' : 'gap-2',
            ].join(' ')}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
