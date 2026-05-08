import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { qiankunWindow } from '@tiny-codes/vite-plugin-qiankun'
import { Button, EasyPageContainer } from '@easyfix/console-ui'

type ChangeEntry = {
  type: 'feature' | 'fix' | 'improvement' | 'breaking'
  content: string
}

type VersionData = {
  version: string
  date: string
  changes: Record<string, ChangeEntry[]>
}

type IndexData = {
  latest: string
  versions: string[]
}

const TYPE_LABELS: Record<string, { label: string; color: string }> = {
  feature: { label: '✨ Feature', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' },
  fix: { label: '🐛 Fix', color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' },
  improvement: { label: '⚡ Improvement', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' },
  breaking: { label: '💥 Breaking', color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300' },
}

export function ChangelogPage() {
  const { i18n, t } = useTranslation()
  const navigate = useNavigate()
  const [versions, setVersions] = useState<VersionData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const base = qiankunWindow.__POWERED_BY_QIANKUN__
          ? new URL(import.meta.url).origin + '/'
          : (import.meta.env.BASE_URL || '/')
        const indexRes = await fetch(`${base}changelog/index.json`)
        const index: IndexData = await indexRes.json()

        const all = await Promise.all(
          index.versions.map(async (v) => {
            const res = await fetch(`${base}changelog/${v}.json`)
            return res.json() as Promise<VersionData>
          }),
        )
        setVersions(all)
      } catch {
        setVersions([])
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [])

  const locale = i18n.language

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
        {t('common.loading', 'Loading...')}
      </div>
    )
  }

  const pageHeader = (
    <div className="flex items-center gap-3">
      <Button variant="ghost" size="icon-sm" onClick={() => navigate(-1)}>
        <ArrowLeft className="h-4 w-4" />
      </Button>
      <h1 className="text-xl font-semibold">{t('version.changelog', 'Changelog')}</h1>
    </div>
  )

  return (
    <EasyPageContainer header={pageHeader}>
      {versions.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('changelog.empty', 'No changelog entries.')}</p>
      ) : (
        <div className="space-y-8">
          {versions.map((ver) => {
            const entries = ver.changes[locale] || ver.changes['en-US'] || Object.values(ver.changes)[0] || []
            return (
              <section key={ver.version} className="relative pl-6 before:absolute before:left-2 before:top-2 before:h-full before:w-px before:bg-border">
                <div className="absolute left-0 top-1.5 h-4 w-4 rounded-full border-2 border-primary bg-background" />
                <div className="mb-2 flex items-baseline gap-3">
                  <span className="text-base font-semibold">v{ver.version}</span>
                  <span className="text-xs text-muted-foreground">{ver.date}</span>
                </div>
                <ul className="space-y-1.5">
                  {entries.map((entry, i) => {
                    const typeMeta = TYPE_LABELS[entry.type] || TYPE_LABELS.feature
                    return (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <span className={`mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium ${typeMeta.color}`}>
                          {typeMeta.label}
                        </span>
                        <span className="text-foreground">{entry.content}</span>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )
          })}
        </div>
      )}
    </EasyPageContainer>
  )
}
