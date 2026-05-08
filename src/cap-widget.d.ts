import type { CapWidget } from 'cap-widget'
import type { DetailedHTMLProps, HTMLAttributes } from 'react'

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'cap-widget': DetailedHTMLProps<HTMLAttributes<CapWidget>, CapWidget> & {
        'data-cap-api-endpoint': string
        'data-cap-worker-count'?: string | number
        'data-cap-hidden-field-name'?: string
        'data-cap-troubleshooting-url'?: string
        'data-cap-disable-haptics'?: boolean | string
        'data-cap-i18n-initial-state'?: string
        'data-cap-i18n-verifying-label'?: string
        'data-cap-i18n-solved-label'?: string
        'data-cap-i18n-error-label'?: string
        'data-cap-i18n-required-label'?: string
        'data-cap-i18n-troubleshooting-label'?: string
        'data-cap-i18n-wasm-disabled'?: string
        'data-cap-i18n-verify-aria-label'?: string
        'data-cap-i18n-verifying-aria-label'?: string
        'data-cap-i18n-verified-aria-label'?: string
        'data-cap-i18n-error-aria-label'?: string
        onsolve?: (event: CustomEvent<{ token: string }>) => void
        onprogress?: (event: CustomEvent<{ progress: number }>) => void
        onerror?: (event: CustomEvent<{ message: string }>) => void
        onreset?: (event: CustomEvent) => void
      }
    }
  }
}
