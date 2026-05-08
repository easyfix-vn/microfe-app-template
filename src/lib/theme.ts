import type { GlobalState, Locale, ThemeMode } from '@/types'

const COOKIE_KEY = 'easyfix_prefs'

function getCookie(name: string): string | undefined {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return match ? decodeURIComponent(match[1]) : undefined
}

function isLocale(v: unknown): v is Locale {
  return v === 'zh-CN' || v === 'en-US' || v === 'vi'
}

function isTheme(v: unknown): v is ThemeMode {
  return v === 'light' || v === 'dark'
}

function loadGlobalStateFromCookie(): Partial<GlobalState> {
  const raw = getCookie(COOKIE_KEY)
  if (!raw) return {}
  try {
    const parsed = JSON.parse(raw)
    return {
      locale: isLocale(parsed.locale) ? parsed.locale : undefined,
      theme: isTheme(parsed.theme) ? parsed.theme : undefined,
      primaryColor: typeof parsed.primaryColor === 'string' ? parsed.primaryColor : undefined,
    }
  } catch {
    return {}
  }
}

export const defaultGlobalState: GlobalState = {
  locale: 'zh-CN',
  theme: 'light',
  primaryColor: '#f18a38',
  ...loadGlobalStateFromCookie(),
}

export function applyGlobalState(state: Partial<GlobalState>) {
  const root = document.getElementById('root') ?? document.documentElement

  if (state.theme) {
    document.documentElement.classList.toggle('dark', state.theme === 'dark')
    root.classList.toggle('dark', state.theme === 'dark')
  }

  if (state.primaryColor) {
    const targets = [document.documentElement, root]
    for (const el of targets) {
      el.style.setProperty('--primary', state.primaryColor)
      el.style.setProperty('--ring', state.primaryColor)
      el.style.setProperty('--sidebar-primary', state.primaryColor)
    }
  }

  if (state.locale) {
    document.documentElement.lang = state.locale
  }
}
