import { useCallback } from 'react';
import { type AppLanguage, useAppStore } from '../store/appStore';
import en from './locales/en.json';
import ml from './locales/ml.json';

type LocaleDict = typeof en;

type NestedKeyOf<T> = {
  [K in keyof T & string]: T[K] extends Record<string, unknown>
    ? `${K}.${NestedKeyOf<T[K]>}`
    : K;
}[keyof T & string];

export type TranslationKey = NestedKeyOf<LocaleDict>;

const LOCALES: Record<AppLanguage, LocaleDict> = {
  en,
  ml,
};

function resolvePath(dict: LocaleDict, key: string): string | undefined {
  const parts = key.split('.');
  let current: unknown = dict;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return typeof current === 'string' ? current : undefined;
}

export function translate(language: AppLanguage, key: TranslationKey): string {
  const localized = resolvePath(LOCALES[language], key);
  if (localized !== undefined) return localized;
  return resolvePath(LOCALES.en, key) ?? key;
}

export function useTranslation() {
  const language = useAppStore((state) => state.language);
  const setLanguage = useAppStore((state) => state.setLanguage);

  const t = useCallback(
    (key: TranslationKey): string => translate(language, key),
    [language],
  );

  return {
    language,
    setLanguage,
    t,
  };
}
