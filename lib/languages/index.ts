import { interfaceRows } from "./interface";
import { lessonRows } from "./lessons";

export const languages = {
  en: "English",
  id: "Bahasa Indonesia",
  fil: "Filipino (Tagalog)",
} as const;
export type Language = keyof typeof languages;

const translations = new Map(
  [interfaceRows, lessonRows].flatMap((rows) =>
    rows
      .trim()
      .split("\n")
      .filter(Boolean)
      .map((row) => {
        const [english, indonesian, filipino] = row
          .split("|")
          .map((part) => part.trim());
        return [english, { id: indonesian, fil: filipino }] as const;
      }),
  ),
);

export function isLanguage(value: string | null): value is Language {
  return value !== null && Object.hasOwn(languages, value);
}

export function translate(language: Language, text: string): string {
  if (language === "en" || !text) return text;
  const entry = translations.get(text) ?? translations.get(text.toLowerCase());
  if (entry?.[language]) return entry[language];
  if (text.includes(" · "))
    return text
      .split(" · ")
      .map((part) => translate(language, part))
      .join(" · ");
  if (text.endsWith(" (fictional)"))
    return text.replace(
      " (fictional)",
      ` (${translate(language, "fictional")})`,
    );
  return text;
}

export const lessonTitle = (lesson: { id: string; title: string }) =>
  lesson.id === "workshop-2026-11-13" ? "Self-introduction" : lesson.title;
