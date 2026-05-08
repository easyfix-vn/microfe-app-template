import { createRoot, type Root } from 'react-dom/client'
import { qiankunWindow } from '@tiny-codes/vite-plugin-qiankun'
import '@easyfix/console-ui/styles.css'
import './i18n'
import './index.css'
import App from './App.tsx'
import i18n from '@/i18n'
import { appConfig } from '@/config/app'
import { applyGlobalState, defaultGlobalState } from '@/lib/theme'
import { logSystemInfo } from '@/lib/system-info'
import type { GlobalState, QiankunProps, UserInfo } from '@/types'

let root: Root | null = null
let globalState: GlobalState = defaultGlobalState
let systemInfoLogged = false

function loadUserInfoFromStorage(): UserInfo | undefined {
  try {
    const raw = localStorage.getItem('user_info')
    return raw ? (JSON.parse(raw) as UserInfo) : undefined
  } catch {
    return undefined
  }
}

function getRootElement(props: QiankunProps = {}) {
  return props.container?.querySelector('#root') ?? document.getElementById('root')
}

function renderApp(props: QiankunProps = {}) {
  const rootElement = getRootElement(props)

  if (!rootElement) {
    throw new Error('Root element #root not found')
  }

  if (!systemInfoLogged) {
    logSystemInfo()
    systemInfoLogged = true
  }

  if (!root) {
    root = createRoot(rootElement)
  }
  root.render(
    <App
      basename={qiankunWindow.__POWERED_BY_QIANKUN__ ? `/${appConfig.app_id}` : '/'}
      globalState={globalState}
      onStateChange={handleStateChange}
    />,
  )
}

function handleStateChange(patch: Partial<GlobalState>) {
  globalState = { ...globalState, ...patch }
  applyGlobalState(globalState)
  if (patch.locale) {
    void i18n.changeLanguage(globalState.locale)
  }
  renderApp()
}

if (qiankunWindow.__POWERED_BY_QIANKUN__) {
  qiankunWindow[`qiankunLifeCycles_${appConfig.app_id}`] = {
    bootstrap() {
      return Promise.resolve()
    },
    mount(props: QiankunProps) {
      props.onGlobalStateChange?.((state) => {
        globalState = { ...globalState, ...state }
        applyGlobalState(globalState)
        void i18n.changeLanguage(globalState.locale)
        renderApp(props)
      }, true)

      const nextState: GlobalState = {
        ...defaultGlobalState,
        user: loadUserInfoFromStorage(),
        ...globalState,
        ...props,
      }
      globalState = nextState
      applyGlobalState(nextState)
      void i18n.changeLanguage(nextState.locale)
      renderApp(props)
      return Promise.resolve()
    },
    unmount() {
      root?.unmount()
      root = null
      return Promise.resolve()
    },
    update(props: QiankunProps) {
      globalState = { ...globalState, ...props }
      applyGlobalState(globalState)
      void i18n.changeLanguage(globalState.locale)
      renderApp(props)
      return Promise.resolve()
    },
  }
}

if (!qiankunWindow.__POWERED_BY_QIANKUN__) {
  const channel = new BroadcastChannel('easyfix_global_state')
  channel.onmessage = (event) => {
    const incoming = event.data as Partial<GlobalState>
    handleStateChange(incoming)
  }

  if (import.meta.hot) {
    import.meta.hot.dispose(() => channel.close())
  }

  globalState = {
    ...defaultGlobalState,
    user: loadUserInfoFromStorage(),
  }
  applyGlobalState(globalState)
  void i18n.changeLanguage(globalState.locale)
  renderApp()
}
