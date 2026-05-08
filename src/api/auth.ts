import { request } from '@/lib/request'
import type { UserInfo } from '@/types'

export type LoginData = {
  access_token: string
  refresh_token: string
  expires_in: number
  member: UserInfo
}

export type OtpChallenge = {
  pre_auth_session_id: string
  pre_auth_expires_in: number
  challenge_method: string
}

export type PasswordLoginData = {
  require_otp: boolean
  member_id: number
  login: LoginData
  challenge: OtpChallenge
}

export async function passwordLogin(email: string, password: string, capToken?: string): Promise<PasswordLoginData> {
  const body: Record<string, string> = { email, password }
  if (capToken) body.cap_token = capToken
  const res = await request.post<PasswordLoginData>('/v1/auth/login/password', body)
  return res.data
}

export async function verifyOtp(preAuthSessionId: string, code: string): Promise<LoginData> {
  const res = await request.post<LoginData>('/v1/auth/login/otp/verify', {
    pre_auth_session_id: preAuthSessionId,
    code,
  })
  return res.data
}

export async function getCurrentUser(): Promise<UserInfo> {
  const res = await request.get<UserInfo>('/v1/auth/user/current')
  return res.data
}
