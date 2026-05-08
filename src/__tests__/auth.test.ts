import { describe, it, expect, beforeEach } from 'vitest'
import { getToken, clearAuthState } from '@/lib/auth'

describe('lib/auth', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('getToken returns null when no token set', () => {
    expect(getToken()).toBeNull()
  })

  it('getToken returns stored token', () => {
    localStorage.setItem('access_token', 'test-token-123')
    expect(getToken()).toBe('test-token-123')
  })

  it('clearAuthState removes token and user_info', () => {
    localStorage.setItem('access_token', 'abc')
    localStorage.setItem('user_info', '{}')
    clearAuthState()
    expect(localStorage.getItem('access_token')).toBeNull()
    expect(localStorage.getItem('user_info')).toBeNull()
  })
})
