import { useTranslation } from 'react-i18next'
import {
  EasyLocaleSwitch,
  defaultEasyLocales,
  type EasyLocaleOption,
  type EasyLocaleSwitchProps,
} from '@easyfix/console-ui'
import { appConfig } from '@/config/app'
import { useGlobalDispatch } from '@/contexts/GlobalStateContext'
import type { Locale } from '@/types'

type LocaleSwitchProps = Omit<EasyLocaleSwitchProps, 'locales' | 'value' | 'onChange'>

export function LocaleSwitch(props: LocaleSwitchProps) {
  const { i18n } = useTranslation()
  const dispatch = useGlobalDispatch()
  const locales = appConfig.supportedLocales.map((locale) => {
    return defaultEasyLocales.find((item) => item.locale === locale) ?? {
      locale,
      label: locale,
      flag: 'un',
    }
  }) as EasyLocaleOption[]

  return (
    <EasyLocaleSwitch
      {...props}
      locales={locales}
      value={i18n.language}
      onChange={(locale) => dispatch({ locale: locale as Locale })}
    />
  )
}
