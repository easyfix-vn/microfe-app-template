import type { UserInfo } from '@/types'

/**
 * Checks if a user has all required permissions.
 * Returns true if no permissions are required, or if the user has all of them.
 * When backend permission system is not yet active, defaults to pass-through.
 */
export function checkPermissions(
  user: UserInfo | undefined,
  required?: string[],
): boolean {
  if (!required || required.length === 0) return true
  if (!user?.permissions) return true // pass-through until backend is ready
  return required.every((p) => user.permissions!.includes(p))
}

/**
 * Checks if a user has any of the required roles.
 */
export function checkRoles(
  user: UserInfo | undefined,
  required?: string[],
): boolean {
  if (!required || required.length === 0) return true
  if (!user?.roles) return true // pass-through until backend is ready
  return required.some((r) => user.roles!.includes(r))
}
