import { Suspense, useEffect, lazy } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { qiankunWindow } from '@tiny-codes/vite-plugin-qiankun'
import { ToastProvider } from '@easyfix/console-ui'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { GlobalStateProvider, useStandaloneGlobalState } from '@/contexts/GlobalStateContext'
import { applyGlobalState } from '@/lib/theme'
import { TabLayout } from '@/layouts/TabLayout'
import { LoginPage } from '@/pages/auth/LoginPage'
import { AuthGuard } from '@/router/guards/AuthGuard'
import { PermissionGuard } from '@/router/guards/PermissionGuard'
import { protectedRoutes } from '@/router/routes'
import type { AppRouteObject } from '@/router/routes'
import type { GlobalState } from '@/types'

const StandaloneLayout = lazy(() =>
  import('@/layouts/StandaloneLayout').then((m) => ({ default: m.StandaloneLayout })),
)

type AppProps = {
  basename?: string
  globalState?: GlobalState
  onStateChange?: (patch: Partial<GlobalState>) => void
}

function PageFallback() {
  return (
    <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
      Loading...
    </div>
  )
}

function renderRoutes(routes: AppRouteObject[]) {
  return routes.map((route, idx) => {
    const key = route.path ?? (route.index ? '_index' : `_${idx}`)

    if (route.children) {
      return (
        <Route key={key} path={route.path} element={route.element}>
          {renderRoutes(route.children)}
        </Route>
      )
    }

    if (route.index) {
      return <Route key={key} index element={route.element} />
    }

    return <Route key={key} path={route.path} element={route.element} />
  })
}

function QiankunApp({ basename, globalState, onStateChange }: Required<Omit<AppProps, 'globalState'>> & { globalState: GlobalState }) {
  const { i18n } = useTranslation()

  useEffect(() => {
    applyGlobalState(globalState)
    if (globalState.locale && i18n.language !== globalState.locale) {
      void i18n.changeLanguage(globalState.locale)
    }
  }, [globalState, i18n])

  return (
    <GlobalStateProvider value={globalState} onChange={onStateChange}>
      <HashRouter basename={basename}>
        <Suspense fallback={<PageFallback />}>
          <PermissionGuard>
            <TabLayout>
              <Routes>
                {renderRoutes(protectedRoutes)}
              </Routes>
            </TabLayout>
          </PermissionGuard>
        </Suspense>
      </HashRouter>
      <ToastProvider position="top-right" />
    </GlobalStateProvider>
  )
}

function StandaloneApp({ basename }: { basename: string }) {
  const { i18n } = useTranslation()
  const { state, update } = useStandaloneGlobalState()

  useEffect(() => {
    if (state.locale && i18n.language !== state.locale) {
      void i18n.changeLanguage(state.locale)
    }
  }, [state.locale, i18n])

  return (
    <GlobalStateProvider value={state} onChange={update}>
      <HashRouter basename={basename}>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<AuthGuard />}>
              <Route element={<StandaloneLayout />}>
                {renderRoutes(protectedRoutes)}
              </Route>
            </Route>
          </Routes>
        </Suspense>
      </HashRouter>
      <ToastProvider position="top-right" />
    </GlobalStateProvider>
  )
}

function App({ basename = '/', globalState, onStateChange }: AppProps) {
  const isStandalone = !qiankunWindow.__POWERED_BY_QIANKUN__

  return (
    <ErrorBoundary>
      {isStandalone ? (
        <StandaloneApp basename={basename} />
      ) : (
        <QiankunApp
          basename={basename}
          globalState={globalState!}
          onStateChange={onStateChange ?? (() => {})}
        />
      )}
    </ErrorBoundary>
  )
}

export default App
