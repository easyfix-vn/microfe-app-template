import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import i18n from '@/i18n'
import { clearAuthState } from '@/lib/auth'

type ApiResponse<T = unknown> = {
  code: number
  message: string
  data: T
  reason?: string
  metadata?: Record<string, unknown>
  request_id?: string
}

export class ApiError extends Error {
  code: number
  reason?: string
  metadata?: Record<string, unknown>
  requestId?: string

  constructor(resp: Pick<ApiResponse, 'code' | 'message' | 'reason' | 'metadata' | 'request_id'>) {
    super(resp.message || i18n.t('errors.request'))
    this.code = resp.code
    this.reason = resp.reason
    this.metadata = resp.metadata
    this.requestId = resp.request_id
  }
}

export const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  timeout: 10000,
})

request.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem('access_token')

  config.headers.set('Accept-Language', i18n.language)

  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }

  return config
})

request.interceptors.response.use(
  (response) => {
    const data = response.data as ApiResponse

    if (data.code !== 0) {
      throw new ApiError({
        code: data.code,
        message: data.message || i18n.t('errors.request'),
        reason: data.reason,
        metadata: data.metadata,
        request_id: data.request_id,
      })
    }

    response.data = data.data
    return response
  },
  (error: AxiosError<ApiResponse>) => {
    if (!error.response) {
      return Promise.reject(new Error(i18n.t('errors.network')))
    }

    if (error.response.status === 401) {
      clearAuthState()
      window.location.hash = '#/login'
      return Promise.reject(new ApiError({ code: 40101, message: i18n.t('errors.unauthorized') }))
    }

    const data = error.response.data
    return Promise.reject(
      new ApiError({
        code: data?.code ?? error.response.status,
        message: data?.message || i18n.t('errors.request'),
        reason: data?.reason,
        metadata: data?.metadata,
        request_id: data?.request_id,
      }),
    )
  },
)

export async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await request.get<T>(url, { signal })

  return response.data
}
