import type { ReactNode } from 'react'
import { useGlobalState } from '@/contexts/GlobalStateContext'
import { checkPermissions, checkRoles } from '@/lib/permissions'

type PermissionGuardProps = {
  permissions?: string[]
  roles?: string[]
  children: ReactNode
  fallback?: ReactNode
}

/**
 * Permission guard for qiankun child app.
 *
 * In qiankun mode, the shell (main-dashboard) handles auth;
 * this guard validates per-route permissions as a second layer.
 *
 * Currently defaults to pass-through (checkPermissions returns true
 * when user has no permission data). Once the backend delivers user
 * permissions in GlobalState, this will enforce them automatically.
 */
export function PermissionGuard({
  permissions,
  roles,
  children,
  fallback,
}: PermissionGuardProps) {
  const { user } = useGlobalState()

  const hasPermission = checkPermissions(user, permissions)
  const hasRole = checkRoles(user, roles)

  if (!hasPermission || !hasRole) {
    return fallback ?? null
  }

  return <>{children}</>
}
