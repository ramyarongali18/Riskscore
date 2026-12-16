import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Language, Translation } from '@/translations/en';
import en from '@/translations/en';
import te from '@/translations/te';
import hi from '@/translations/hi';
import ta from '@/translations/ta';
import kn from '@/translations/kn';

export const languages: { code: Language; label: string; native: string }[] = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
];

const dictionaries: Record<Language, Translation> = { en, te, hi, ta, kn };

export const languageCodes: Language[] = ['en', 'te', 'hi', 'ta', 'kn'];

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translation;
  lang: string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const STORAGE_KEY = 'riskwise-language';

function readStoredLanguage(): Language {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && languageCodes.includes(stored as Language)) {
      return stored as Language;
    }
  } catch {
    // localStorage unavailable — fall back to English
  }
  return 'en';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => readStoredLanguage());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // preference simply won't persist
    }
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
  }, []);

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage, t: dictionaries[language], lang: language }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
