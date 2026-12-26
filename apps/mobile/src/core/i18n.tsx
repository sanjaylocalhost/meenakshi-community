import React, { createContext, useContext, useMemo, useState } from 'react';
import en from '../../assets/languages/en.json';
import hi from '../../assets/languages/hi.json';
import kn from '../../assets/languages/kn.json';
import ta from '../../assets/languages/ta.json';
import te from '../../assets/languages/te.json';
import ml from '../../assets/languages/ml.json';
import mr from '../../assets/languages/mr.json';
import gu from '../../assets/languages/gu.json';
import { appStorage } from './storage';

export type LanguageCode = 'hi' | 'kn' | 'ta' | 'te' | 'ml' | 'mr' | 'gu' | 'en';

export type TranslationKeys = typeof en;

const TRANSLATIONS: Record<LanguageCode, TranslationKeys> = {
  hi,
  kn,
  ta,
  te,
  ml,
  mr,
  gu,
  en,
};

export const AVAILABLE_LANGUAGES: Array<{ code: LanguageCode; label: string }> = [
  { code: 'hi', label: 'हिन्दी' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'ml', label: 'മലയാളം' },
  { code: 'mr', label: 'मराठी' },
  { code: 'gu', label: 'ગુજરાતી' },
  { code: 'en', label: 'English' },
];

const LANG_KEY = 'meenakshi_language';

interface I18nContextValue {
  language: LanguageCode;
  setLanguage: (code: LanguageCode) => void;
  t: TranslationKeys;
  hasChosenLanguage: boolean;
  confirmLanguage: (code: LanguageCode) => void;
}

const I18nContext = createContext<I18nContextValue>({
  language: 'en',
  setLanguage: () => {},
  t: en,
  hasChosenLanguage: false,
  confirmLanguage: () => {},
});

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const saved = appStorage.getItem(LANG_KEY) as LanguageCode | null;
  const initialLang: LanguageCode = saved && TRANSLATIONS[saved] ? saved : 'en';
  const [language, setLanguageState] = useState<LanguageCode>(initialLang);
  const [hasChosenLanguage, setHasChosenLanguage] = useState<boolean>(Boolean(saved));

  const setLanguage = (code: LanguageCode) => {
    setLanguageState(code);
    appStorage.setItem(LANG_KEY, code);
  };

  const confirmLanguage = (code: LanguageCode) => {
    setLanguage(code);
    setHasChosenLanguage(true);
  };

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      t: TRANSLATIONS[language] || en,
      hasChosenLanguage,
      confirmLanguage,
    }),
    [language, hasChosenLanguage],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n() {
  return useContext(I18nContext);
}
