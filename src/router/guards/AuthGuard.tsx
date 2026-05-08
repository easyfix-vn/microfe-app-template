import { Navigate, Outlet } from 'react-router-dom'
import { clearAuthState, getToken } from '@/lib/auth'

/**
 * Route guard — protects all authenticated routes in standalone mode.
 * If no access token is found, wipes auth state and redirects to /login.
 * Used as a layout route: <Route element={<AuthGuard />}><Route ... /></Route>
 */
export function AuthGuard() {
  const token = getToken()
  if (!token) {
    clearAuthState()
    return <Navigate to="/login" replace />
  }
  return <Outlet />
}
