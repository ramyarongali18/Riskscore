import { useEffect, useState } from 'react';
import { Globe, Mail, Monitor, Save, Check } from 'lucide-react';
import { useLanguage, languages } from '@/context/LanguageContext';

const PREF_KEY = 'riskwise-settings';

export default function Settings() {
  const { t, language, setLanguage } = useLanguage();
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [desktopAlerts, setDesktopAlerts] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PREF_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setEmailAlerts(Boolean(parsed.emailAlerts));
        setDesktopAlerts(Boolean(parsed.desktopAlerts));
      }
    } catch {
      // defaults are fine
    }
  }, []);

  const save = () => {
    try {
      localStorage.setItem(PREF_KEY, JSON.stringify({ emailAlerts, desktopAlerts }));
    } catch {
      // storage unavailable — still show confirmation for the demo
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const Toggle = ({ on, onToggle }: { on: boolean; onToggle: () => void }) => (
    <button
      onClick={onToggle}
      className={`relative h-6 w-11 rounded-full transition-colors ${on ? 'bg-teal-500' : 'bg-slate-300'}`}
      role="switch"
      aria-checked={on}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-[22px]' : 'translate-x-0.5'}`}
      />
    </button>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">{t.pages.settingsTitle}</h1>
        <p className="mt-1 text-sm text-slate-500">{t.pages.settingsSub}</p>
      </div>

      <div className="max-w-xl space-y-5 rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
        <h3 className="text-base font-semibold text-navy-900">{t.pages.preferences}</h3>

        <div>
          <p className="flex items-center gap-2 text-sm font-medium text-navy-800">
            <Globe className="h-4 w-4 text-slate-400" />
            {t.language}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {languages.map((l) => (
              <button
                key={l.code}
                onClick={() => setLanguage(l.code)}
                className={`rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors ${
                  language === l.code
                    ? 'border-teal-300 bg-teal-50 text-teal-700'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {l.native}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 text-sm font-medium text-navy-800">
            <Mail className="h-4 w-4 text-slate-400" />
            {t.pages.emailAlerts}
          </p>
          <Toggle on={emailAlerts} onToggle={() => setEmailAlerts((v) => !v)} />
        </div>

        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 text-sm font-medium text-navy-800">
            <Monitor className="h-4 w-4 text-slate-400" />
            {t.pages.desktopAlerts}
          </p>
          <Toggle on={desktopAlerts} onToggle={() => setDesktopAlerts((v) => !v)} />
        </div>

        <button
          onClick={save}
          className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
        >
          {saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
          {saved ? t.pages.saved : t.pages.save}
        </button>
      </div>
    </div>
  );
}
