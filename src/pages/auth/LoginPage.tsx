import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import 'cap-widget'
import type { CapErrorEvent, CapSolveEvent, CapWidget } from 'cap-widget'
import { Info } from 'lucide-react'
import { EasyPasswordInput, Popover, PopoverContent, PopoverTrigger } from '@easyfix/console-ui'
import { passwordLogin, verifyOtp } from '@/api/auth'
import type { UserInfo } from '@/types'
import { LocaleSwitch } from '@/components/LocaleSwitch'
import { appConfig, getAppDisplayName } from '@/config/app'
import { useGlobalState } from '@/contexts/GlobalStateContext'

const CAP_ENDPOINT = import.meta.env.VITE_CAP_API_ENDPOINT as string | undefined

function formatBuildTime(buildTime?: string): string {
  if (!buildTime) return ''
  const date = new Date(buildTime)
  if (Number.isNaN(date.getTime())) return buildTime
  return date.toLocaleString()
}

function AnimatedBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div
        className="absolute -top-1/2 -left-1/4 h-[140%] w-[80%] animate-[drift_18s_ease-in-out_infinite] rounded-full opacity-[0.07]"
        style={{ background: 'radial-gradient(ellipse at center, var(--primary), transparent 70%)' }}
      />
      <div
        className="absolute -bottom-1/3 -right-1/4 h-[120%] w-[70%] animate-[drift_22s_ease-in-out_infinite_reverse] rounded-full opacity-[0.05]"
        style={{ background: 'radial-gradient(ellipse at center, var(--primary), transparent 70%)' }}
      />
      <div
        className="absolute top-1/4 right-1/6 h-[60%] w-[40%] animate-[drift_15s_ease-in-out_infinite_2s] rounded-full opacity-[0.04]"
        style={{ background: 'radial-gradient(circle at center, var(--primary), transparent 60%)' }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,_color-mix(in_srgb,var(--primary)_4%,transparent),_transparent_60%)]" />
    </div>
  )
}

type LoginHeaderProps = { title: string }

function LoginHeader({ title }: LoginHeaderProps) {
  const { i18n, t } = useTranslation()
  const globalState = useGlobalState()
  const [open, setOpen] = useState(false)
  const appDisplayName = getAppDisplayName(i18n.language)
  const iconSrc = globalState.theme === 'dark' ? appConfig.icon.dark : appConfig.icon.light
  const buildTime = formatBuildTime(__APP_INFO__.lastBuildTime)

  return (
    <div className="flex items-center gap-3">
      {iconSrc && (
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-primary/10 shadow-sm">
          <img
            src={iconSrc}
            alt=""
            className="h-11 w-11 object-contain"
            onError={(event) => { event.currentTarget.style.display = 'none' }}
          />
        </span>
      )}
      <div className="min-w-0 space-y-1">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <span className="truncate">{appDisplayName}</span>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
              onMouseEnter={() => setOpen(true)}
              onMouseLeave={() => setOpen(false)}
              className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
              aria-label={t('version.currentVersion')}
            >
              <Info className="h-3.5 w-3.5" />
            </PopoverTrigger>
            <PopoverContent
              side="top"
              align="start"
              sideOffset={8}
              className="w-72 rounded-xl p-0 text-xs"
              onMouseEnter={() => setOpen(true)}
              onMouseLeave={() => setOpen(false)}
            >
              <div className="space-y-2 p-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">App ID</span>
                  <span className="font-mono text-foreground">{appConfig.app_id}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">{t('version.currentVersion')}</span>
                  <span className="font-mono text-foreground">v{__APP_VERSION__}</span>
                </div>
                {buildTime && (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">{t('version.buildTime', 'Build Time')}</span>
                    <span className="font-mono text-foreground">{buildTime}</span>
                  </div>
                )}
              </div>
            </PopoverContent>
          </Popover>
        </div>
        <h2 className="text-2xl font-semibold leading-tight">{title}</h2>
      </div>
    </div>
  )
}

const inputClassName = [
  'w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm',
  'outline-none transition-all duration-200',
  'focus:border-primary focus:ring-2 focus:ring-primary/20',
  'placeholder:text-muted-foreground/60',
].join(' ')

export function LoginPage() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const capRef = useRef<CapWidget | null>(null)
  const [account, setAccount] = useState('')
  const [password, setPassword] = useState('')
  const [capToken, setCapToken] = useState('')
  const [capError, setCapError] = useState('')
  const [otpStep, setOtpStep] = useState(false)
  const [preAuthSessionId, setPreAuthSessionId] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const widget = capRef.current
    if (!widget) return

    const handleSolve = (event: CapSolveEvent) => {
      setCapToken(event.detail.token)
      setCapError('')
    }
    const handleError = (event: CapErrorEvent) => {
      setCapToken('')
      setCapError(event.detail.message || t('login.captcha.error'))
    }
    const handleReset = () => {
      setCapToken('')
      setCapError('')
    }

    widget.addEventListener('solve', handleSolve)
    widget.addEventListener('error', handleError)
    widget.addEventListener('reset', handleReset)

    return () => {
      widget.removeEventListener('solve', handleSolve)
      widget.removeEventListener('error', handleError)
      widget.removeEventListener('reset', handleReset)
    }
  }, [t])

  function saveAndRedirect(token: string, user: UserInfo) {
    localStorage.setItem('access_token', token)
    localStorage.setItem('user_info', JSON.stringify(user))
    navigate('/', { replace: true })
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')

    if (!account.trim() || !password) {
      setError(t('login.validation.required'))
      return
    }

    if (CAP_ENDPOINT && !capToken) {
      setError(t('login.captcha.required'))
      return
    }

    setSubmitting(true)
    passwordLogin(account, password, capToken || undefined)
      .then((data) => {
        if (data.require_otp) {
          setPreAuthSessionId(data.challenge.pre_auth_session_id)
          setOtpStep(true)
        } else {
          saveAndRedirect(data.login.access_token, data.login.member)
        }
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : t('errors.request'))
        capRef.current?.reset?.()
        setCapToken('')
      })
      .finally(() => setSubmitting(false))
  }

  function handleOtpSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    if (!otpCode.trim()) {
      setError(t('login.otp.required'))
      return
    }
    setSubmitting(true)
    verifyOtp(preAuthSessionId, otpCode)
      .then((data) => {
        saveAndRedirect(data.access_token, data.member)
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : t('errors.request'))
        setOtpCode('')
      })
      .finally(() => setSubmitting(false))
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background p-4">
      <AnimatedBackground />

      <div className="relative w-full max-w-sm animate-[fadeInUp_0.5s_ease-out] rounded-2xl border border-border/60 bg-card/80 p-7 shadow-xl backdrop-blur-sm">
        <div className="mb-5 flex justify-end">
          <LocaleSwitch variant="pill" showLabel={false} />
        </div>
        {otpStep ? (
          <form onSubmit={handleOtpSubmit} className="space-y-5">
            <div>
              <LoginHeader title={t('login.otp.title')} />
              <p className="mt-2 text-sm text-muted-foreground">
                {t('login.otp.description')}
              </p>
            </div>
            <input
              className={inputClassName}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              placeholder={t('login.otp.codePlaceholder')}
              inputMode="numeric"
              maxLength={6}
              autoFocus
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {t('login.otp.submit')}
            </button>
            <button
              type="button"
              className="w-full text-center text-sm text-muted-foreground transition-colors hover:text-foreground"
              onClick={() => { setOtpStep(false); setError('') }}
            >
              {t('login.otp.back')}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <LoginHeader title={t('login.form.title')} />
            <input
              className={inputClassName}
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              placeholder={t('login.form.accountPlaceholder')}
              autoComplete="username"
              autoFocus
            />
            <EasyPasswordInput
              height="comfortable"
              className="w-full rounded-lg text-sm [&_input]:border-input [&_input]:transition-all [&_input]:duration-200 [&_input:focus]:border-primary [&_input:focus]:ring-2 [&_input:focus]:ring-primary/20"
              value={password}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
              placeholder={t('login.form.passwordPlaceholder')}
              autoComplete="current-password"
            />
            {CAP_ENDPOINT && (
              <div className="space-y-1">
                <cap-widget
                  ref={capRef}
                  data-cap-api-endpoint={CAP_ENDPOINT}
                  data-cap-i18n-initial-state={t('login.captcha.initial')}
                  data-cap-i18n-verifying-label={t('login.captcha.verifying')}
                  data-cap-i18n-solved-label={t('login.captcha.solved')}
                  data-cap-i18n-error-label={t('login.captcha.error')}
                  data-cap-i18n-required-label={t('login.captcha.required')}
                />
                {capError && <p className="text-xs text-destructive">{capError}</p>}
              </div>
            )}
            {error && <p className="text-sm text-destructive">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {t('login.form.submit')}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
