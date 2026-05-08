const TOKEN_KEY = 'access_token'
const AUTH_COOKIES = ['easyfix_prefs']

function clearCookie(name: string) {
  document.cookie = `${name}=;path=/;max-age=0;SameSite=Lax`
}

/**
 * Wipes all authentication state: access token, user info from localStorage,
 * and auth-related cookies. Call before redirecting to login.
 */
export function clearAuthState() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem('user_info')
  AUTH_COOKIES.forEach(clearCookie)
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}
