import { useCallback, useEffect, useRef, useState } from 'react'
import { qiankunWindow } from '@tiny-codes/vite-plugin-qiankun'

const STORAGE_KEY = 'app_last_seen_version'

export type VersionInfo = {
  version: string
  versionId: string
  buildTime: string
}

function _getSeenVersion(): string | null {
  try { return localStorage.getItem(STORAGE_KEY) } catch { return null }
}

function _setSeenVersion(id: string) {
  try { localStorage.setItem(STORAGE_KEY, id) } catch { /* noop */ }
}

function _currentBuildInfo(): VersionInfo {
  return {
    version: __APP_VERSION__,
    versionId: __APP_VERSION_ID__,
    buildTime: __BUILD_TIME__,
  }
}

export function useVersionCheck(interval = 5 * 60 * 1000) {
  const [newVersion, setNewVersion] = useState<VersionInfo | null>(null)
  const currentVersionId = useRef(__APP_VERSION_ID__)

  useEffect(() => {
    if (qiankunWindow.__POWERED_BY_QIANKUN__) return

    const seenVersion = _getSeenVersion()

    if (seenVersion !== null && seenVersion !== currentVersionId.current) {
      setNewVersion(_currentBuildInfo())
      return
    }

    if (seenVersion === null) {
      _setSeenVersion(currentVersionId.current)
    }

    const check = async () => {
      try {
        const base = import.meta.env.BASE_URL ?? '/'
        const res = await fetch(`${base}manifest.json?t=${Date.now()}`)
        if (!res.ok) return
        const remote = await res.json() as { versionId?: string; version?: string; buildTime?: string }
        if (remote.versionId && remote.versionId !== currentVersionId.current) {
          setNewVersion({
            version: remote.version ?? remote.versionId,
            versionId: remote.versionId,
            buildTime: remote.buildTime ?? '',
          })
        }
      } catch { /* ignore */ }
    }

    const timer = setInterval(check, interval)
    return () => clearInterval(timer)
  }, [interval])

  const dismiss = useCallback(() => {
    _setSeenVersion(currentVersionId.current)
    setNewVersion(null)
  }, [])

  const refresh = useCallback(() => {
    _setSeenVersion(currentVersionId.current)
    window.location.reload()
  }, [])

  return { newVersion, dismiss, refresh }
}
