import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import zhCN from './locales/zh-CN'
import enUS from './locales/en-US'
import vi from './locales/vi'

i18n.use(initReactI18next).init({
  resources: {
    'zh-CN': { common: zhCN },
    'en-US': { common: enUS },
    vi: { common: vi },
  },
  fallbackLng: 'zh-CN',
  supportedLngs: ['zh-CN', 'en-US', 'vi'],
  ns: ['common'],
  defaultNS: 'common',
  interpolation: {
    escapeValue: false,
  },
})

export default i18n
