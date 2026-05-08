import { useTranslation } from 'react-i18next'
import { EasyPageContainer as PageContainer } from '@easyfix/console-ui'

export function DashboardPage() {
  const { t } = useTranslation()

  return (
    <PageContainer>
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <h1 className="text-2xl font-bold">{t('pages.dashboard.title')}</h1>
        <p className="text-muted-foreground">{t('pages.dashboard.description')}</p>
      </div>
    </PageContainer>
  )
}
