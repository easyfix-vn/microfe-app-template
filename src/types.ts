import type { LucideIcon } from 'lucide-react'

export type Locale = 'zh-CN' | 'en-US' | 'vi'

export type ThemeMode = 'light' | 'dark'

export type UserInfo = {
  id: number
  uuid: string
  member_code: string
  display_name: string
  avatar_url: string
  status: number
  permissions?: string[]
  roles?: string[]
}

export type GlobalState = {
  locale: Locale
  theme: ThemeMode
  primaryColor: string
  user?: UserInfo
}

export type QiankunProps = Partial<GlobalState> & {
  container?: HTMLElement
  onGlobalStateChange?: (
    callback: (state: GlobalState, prev: GlobalState) => void,
    fireImmediately?: boolean,
  ) => void
}

export type RouteItem = {
  key: string
  path: string
  titleKey: string
  breadcrumbKeys: string[]
}

export type TabItem = {
  key: string
  path: string
  titleKey: string
  breadcrumbKeys: string[]
}

export type MenuItem = {
  key: string
  labelKey: string
  icon?: LucideIcon
  path?: string
  children?: MenuItem[]
}

export type RouteMeta = {
  requiresAuth?: boolean
  permissions?: string[]
  actions?: string[]
}

export type AppConfig = {
  app_id: string
  copyright_short: string
  copyright_full: string
  display_name: string
  display_name_i18n: Partial<Record<Locale, string>>
  icon: { light: string; dark: string }
  supportedLocales: Locale[]
}

export type ManifestInfo = {
  app_id: string
  display_name: string
  display_name_i18n: Partial<Record<Locale, string>>
  icon: { light: string; dark: string }
  supportedLocales: Locale[]
  activeRule: string
  defaultPath: string
  version: string
  versionId: string
  buildTime: string
  buildTimestamp: string
  mode: string
  commitHash: string
}

export type ChangelogEntry = {
  type: 'feature' | 'fix' | 'improvement' | 'breaking' | 'deprecation'
  content: string
}

export type ChangelogVersion = {
  version: string
  date: string
  changes: Partial<Record<Locale, ChangelogEntry[]>>
}

export type ChangelogIndex = {
  latest: string
  versions: string[]
}
