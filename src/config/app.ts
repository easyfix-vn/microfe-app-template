import appJson from './app.json'
import type { AppConfig, Locale } from '@/types'

export const appConfig: AppConfig = appJson as AppConfig

export function getAppDisplayName(locale: string): string {
  return appConfig.display_name_i18n[locale as Locale] ?? appConfig.display_name
}
