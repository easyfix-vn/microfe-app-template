import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { Button } from '@easyfix/console-ui'

export function ForbiddenPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  return (
    <div className="flex h-full flex-col items-center justify-center bg-background px-4">
      <div className="relative mb-8">
        <span className="text-[180px] font-bold leading-none tracking-tighter text-muted-foreground/10 select-none sm:text-[240px]">
          403
        </span>
        <div className="absolute inset-0 flex items-center justify-center">
          <svg
            className="size-24 text-muted-foreground/40 sm:size-32"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
            />
          </svg>
        </div>
      </div>
      <h1 className="mb-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        {t('pages.forbidden.title', 'Access Denied')}
      </h1>
      <p className="mb-8 max-w-md text-center text-muted-foreground">
        {t('pages.forbidden.description', "You don't have permission to access this page.")}
      </p>
      <div className="flex gap-3">
        <Button variant="outline" onClick={() => navigate(-1)}>
          {t('pages.actions.goBack', 'Go Back')}
        </Button>
        <Button onClick={() => navigate('/dashboard', { replace: true })}>
          {t('pages.actions.goHome', 'Go Home')}
        </Button>
      </div>
    </div>
  )
}
