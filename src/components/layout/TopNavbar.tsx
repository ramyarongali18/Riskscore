import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, ChevronDown, Globe, LogOut, Menu, Search, Settings, User, Check, Stethoscope } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage, languages } from '@/context/LanguageContext';

interface TopNavbarProps {
  onOpenMobileSidebar?: () => void;
}

function useClickOutside<T extends HTMLElement>(onOutside: () => void) {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onOutside();
      }
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onOutside]);
  return ref;
}

function LanguageSelector() {
  const { language, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useClickOutside<HTMLDivElement>(() => setOpen(false));
  const current = languages.find((l) => l.code === language);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-navy-800 transition-colors hover:border-teal-300 hover:bg-teal-50"
        aria-label={t.language}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <Globe className="h-4 w-4 text-teal-600" />
        <span className="hidden sm:inline">{current?.native}</span>
        <ChevronDown className={`h-3.5 w-3.5 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div
          className="absolute right-0 z-30 mt-2 w-44 animate-scale-in overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-card-hover"
          role="listbox"
        >
          {languages.map((l) => (
            <button
              key={l.code}
              role="option"
              aria-selected={l.code === language}
              onClick={() => {
                setLanguage(l.code);
                setOpen(false);
              }}
              className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm transition-colors ${
                l.code === language
                  ? 'bg-teal-50 font-semibold text-teal-800'
                  : 'text-navy-800 hover:bg-slate-50'
              }`}
            >
              <span>
                {l.native}
                <span className="ml-1.5 text-xs text-slate-400">{l.label}</span>
              </span>
              {l.code === language && <Check className="h-4 w-4 text-teal-600" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function NotificationPanel() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useClickOutside<HTMLDivElement>(() => setOpen(false));

  const items = [
    { title: t.notifications, body: t.disclaimer, tone: 'bg-red-100 text-red-600' },
    { title: t.notifications, body: t.kpi.dataReliabilitySub, tone: 'bg-amber-100 text-amber-600' },
    { title: t.notifications, body: t.systemStatus, tone: 'bg-teal-100 text-teal-700' },
  ];

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative rounded-xl border border-slate-200 bg-white p-2.5 text-navy-700 transition-colors hover:border-teal-300 hover:bg-teal-50"
        aria-label={t.notifications}
        aria-expanded={open}
      >
        <Bell className="h-[18px] w-[18px]" />
        <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
          3
        </span>
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-2 w-72 animate-scale-in overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card-hover sm:w-80">
          <div className="border-b border-slate-100 px-4 py-3">
            <p className="text-sm font-semibold text-navy-900">{t.notifications}</p>
          </div>
          <div className="divide-y divide-slate-100">
            {items.map((item, i) => (
              <div key={i} className="flex gap-3 px-4 py-3 transition-colors hover:bg-slate-50">
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.tone.split(' ')[0]}`} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-navy-900">
                    {i === 0 ? `${item.title} · 12 ${t.table.activeAlerts}` : item.title}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ProfileDropdown() {
  const { t } = useLanguage();
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useClickOutside<HTMLDivElement>(() => setOpen(false));

  const initials = (profile?.full_name ?? 'HA')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSignOut = async () => {
    setOpen(false);
    await signOut();
    navigate('/');
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2.5 rounded-xl border border-transparent px-1.5 py-1.5 transition-colors hover:border-slate-200 hover:bg-white"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-navy-700 to-navy-900 text-sm font-bold text-white">
          {profile ? initials : 'HA'}
        </span>
        <span className="hidden text-left md:block">
          <span className="block text-sm font-semibold leading-tight text-navy-900">
            {profile?.full_name ?? t.profile}
          </span>
          <span className="block text-[11px] leading-tight text-slate-500">
            {profile ? (profile.role === 'doctor' ? t.pages.roleDoctor.replace(/s$/, '') : t.pages.rolePatient.replace(/s$/, '')) : t.role}
          </span>
        </span>
        <ChevronDown className={`hidden h-4 w-4 text-slate-400 transition-transform md:block ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-2 w-56 animate-scale-in overflow-hidden rounded-xl border border-slate-200 bg-white py-1.5 shadow-card-hover" role="menu">
          <div className="border-b border-slate-100 px-4 py-3">
            <p className="text-sm font-semibold text-navy-900">{profile?.full_name ?? t.role}</p>
            <p className="text-xs text-slate-500">{profile?.patient_code ?? 'admin@riskwise.demo'}</p>
          </div>
          {profile ? (
            <button
              onClick={() => {
                setOpen(false);
                navigate(profile.role === 'doctor' ? '/doctor' : '/patient');
              }}
              className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-navy-800 transition-colors hover:bg-slate-50"
              role="menuitem"
            >
              <User className="h-4 w-4 text-slate-400" />
              {profile.role === 'doctor' ? t.pages.roleDoctor.replace(/s$/, '') : t.pages.rolePatient.replace(/s$/, '')}
            </button>
          ) : (
            <button
              onClick={() => {
                setOpen(false);
                navigate('/signin');
              }}
              className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-teal-700 transition-colors hover:bg-teal-50"
              role="menuitem"
            >
              <Stethoscope className="h-4 w-4" />
              {t.nav.triage === 'TRIAGE' ? 'Doctor / Patient sign in' : 'Doctor / Patient sign in'}
            </button>
          )}
          <button className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-navy-800 transition-colors hover:bg-slate-50" role="menuitem">
            <Settings className="h-4 w-4 text-slate-400" />
            {t.accountSettings}
          </button>
          {profile && (
            <button
              onClick={handleSignOut}
              className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 transition-colors hover:bg-red-50"
              role="menuitem"
            >
              <LogOut className="h-4 w-4" />
              {t.signOut}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function TopNavbar({ onOpenMobileSidebar }: TopNavbarProps) {
  const { t, lang } = useLanguage();
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const isPatient = profile?.role === 'patient';

  const dateStr = new Date().toLocaleDateString(lang, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const submitSearch = () => {
    const q = query.trim();
    if (q) navigate(`/analytics?q=${encodeURIComponent(q)}`);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        {onOpenMobileSidebar && (
          <button
            onClick={onOpenMobileSidebar}
            className="rounded-xl border border-slate-200 bg-white p-2.5 text-navy-700 transition-colors hover:bg-slate-50 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-[18px] w-[18px]" />
          </button>
        )}

        <div className="hidden min-w-0 xl:block">
          <p className="truncate text-sm font-semibold text-navy-900">{t.welcomeBack}</p>
          <p className="truncate text-xs text-slate-500">
            {t.currentDateLabel}: {dateStr}
          </p>
        </div>

        {!isPatient && (
          <div className="relative ml-auto w-full max-w-xs sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submitSearch()}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-navy-900 placeholder:text-slate-400 transition-colors focus:border-teal-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>
        )}

        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSelector />
          <NotificationPanel />
          <ProfileDropdown />
        </div>
      </div>
    </header>
  );
}
