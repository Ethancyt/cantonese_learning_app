"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  isLanguage,
  languages,
  translate,
  type Language,
} from "@/lib/languages";

const key = "cantonese-learning-language";
const LanguageContext = createContext<{
  language: Language;
  setLanguage: (language: Language) => void;
  t: (text: string) => string;
}>({ language: "en", setLanguage: () => {}, t: (text) => text });

export function LearnerLanguage({ children }: { children: ReactNode }) {
  const [language, updateLanguage] = useState<Language>("en");
  useEffect(() => {
    try {
      const saved = localStorage.getItem(key);
      if (isLanguage(saved)) updateLanguage(saved);
    } catch {
      // The selector still works for the current page if storage is blocked.
    }
  }, []);
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  const setLanguage = useCallback((next: Language) => {
    updateLanguage(next);
    try {
      localStorage.setItem(key, next);
    } catch {
      // Keep the in-session preference.
    }
  }, []);
  const t = useCallback(
    (text: string) => translate(language, text),
    [language],
  );
  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLearnerLanguage = () => useContext(LanguageContext);

export function LanguageSelect() {
  const { language, setLanguage, t } = useLearnerLanguage();
  return (
    <select
      className="learner-language"
      aria-label={t("Lesson language")}
      value={language}
      onChange={(event) => {
        if (isLanguage(event.target.value)) setLanguage(event.target.value);
      }}
    >
      {Object.entries(languages).map(([code, label]) => (
        <option key={code} value={code} lang={code}>
          {label}
        </option>
      ))}
    </select>
  );
}
