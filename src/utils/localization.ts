import type { LocalizationConfig } from '../types/bootstrap.types';

export type AppLanguage = 'ml' | 'en';

const APP_SUPPORTED_LANGUAGES: readonly AppLanguage[] = ['ml', 'en'];

export function isAppLanguage(value: string | undefined): value is AppLanguage {
  return value === 'ml' || value === 'en';
}

export function resolveBootstrapLanguage(
  currentLanguage: AppLanguage,
  hasExplicitLanguage: boolean,
  localization: LocalizationConfig | null | undefined,
): AppLanguage {
  if (!localization) {
    return isAppLanguage(currentLanguage) ? currentLanguage : 'ml';
  }

  const supported = localization.supported.filter(isAppLanguage);
  const effectiveSupported = supported.length > 0 ? supported : APP_SUPPORTED_LANGUAGES;
  const fallback: AppLanguage = isAppLanguage(localization.fallback) ? localization.fallback : 'en';

  if (hasExplicitLanguage && effectiveSupported.includes(currentLanguage)) {
    return currentLanguage;
  }

  if (isAppLanguage(localization.default) && effectiveSupported.includes(localization.default)) {
    return localization.default;
  }

  if (effectiveSupported.includes(fallback)) {
    return fallback;
  }

  return effectiveSupported[0] ?? 'ml';
}
