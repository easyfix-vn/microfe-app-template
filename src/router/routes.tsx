import { createElement, lazy } from 'react'
import { Navigate } from 'react-router-dom'
import type { RouteObject } from 'react-router-dom'
import type { RouteMeta } from '@/types'
import * as RouteComponents from '@/frames/route-components'
import { manifestRoutes } from '@/frames/route-manifest'
import type { ManifestRoute } from '@/frames/route-manifest'

const ChangelogPage = lazy(() =>
  import('@/pages/changelog/ChangelogPage').then((m) => ({ default: m.ChangelogPage })),
)

type LazyComponent = React.LazyExoticComponent<React.ComponentType>

const componentMap: Record<string, LazyComponent> = RouteComponents as unknown as Record<string, LazyComponent>

// ── Extended RouteObject with meta ─────────────────────────────────
export type AppRouteObject = Omit<RouteObject, 'children'> & {
  meta?: RouteMeta & {
    titleKey?: string
    breadcrumbKeys?: string[]
  }
  children?: AppRouteObject[]
}

// ── Build routes from manifest ─────────────────────────────────────

function buildRoutes(items: ManifestRoute[]): AppRouteObject[] {
  const routes: AppRouteObject[] = []

  for (const item of items) {
    const route: AppRouteObject = {}

    if (item.path) {
      route.path = item.path
    }

    if (item.component) {
      const Comp = componentMap[item.component.export]
      if (Comp) {
        route.element = createElement(Comp)
      }
    }

    if (item.titleKey || item.breadcrumbKeys) {
      route.meta = {
        requiresAuth: true,
        ...(item.titleKey && { titleKey: item.titleKey }),
        ...(item.breadcrumbKeys && { breadcrumbKeys: item.breadcrumbKeys }),
      }
    }

    // Recursively build children that have routes (component or isLayout)
    const routeChildren = item.children?.filter(
      (c: ManifestRoute) => c.component || c.isLayout,
    )
    if (routeChildren && routeChildren.length > 0) {
      route.children = buildRoutes(routeChildren)
    }

    routes.push(route)
  }

  return routes
}

// ── Protected routes (require auth) ───────────────────────────────
export const protectedRoutes: AppRouteObject[] = [
  {
    index: true,
    element: <Navigate to="/dashboard" replace />,
  },
  ...buildRoutes(manifestRoutes),
  {
    path: 'changelog',
    element: createElement(ChangelogPage),
    meta: { requiresAuth: true, titleKey: 'version.changelog', breadcrumbKeys: ['breadcrumbs.home', 'version.changelog'] },
  },
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />,
  },
]

// ── Flatten routes for meta lookup ─────────────────────────────────
type RouteMataEntry = {
  path: string
  titleKey: string
  breadcrumbKeys: string[]
}

function flattenRoutes(
  routes: AppRouteObject[],
  parentPath = '',
): RouteMataEntry[] {
  const result: RouteMataEntry[] = []
  for (const route of routes) {
    const fullPath = route.path
      ? `${parentPath}/${route.path}`.replace(/\/+/g, '/')
      : parentPath
    if (route.meta?.titleKey) {
      result.push({
        path: fullPath,
        titleKey: route.meta.titleKey,
        breadcrumbKeys: route.meta.breadcrumbKeys ?? [],
      })
    }
    if (route.children) {
      result.push(...flattenRoutes(route.children, fullPath))
    }
  }
  return result
}

export const routeMetaMap: Record<string, RouteMataEntry> = Object.fromEntries(
  flattenRoutes(protectedRoutes).map((entry) => [entry.path, entry]),
)

export const defaultRouteMeta: RouteMataEntry = {
  path: '/dashboard',
  titleKey: 'pages.dashboard.title',
  breadcrumbKeys: ['breadcrumbs.home', 'pages.dashboard.title'],
}

// ── Route lookup helpers (migrated from config/routes.ts) ──────────

export type RouteItem = {
  key: string
  path: string
  titleKey: string
  breadcrumbKeys: string[]
}

function toRouteItem(entry: RouteMataEntry): RouteItem {
  const key = entry.path.replace(/^\//, '').replace(/\//g, '-') || 'home'
  return {
    key,
    path: entry.path,
    titleKey: entry.titleKey,
    breadcrumbKeys: entry.breadcrumbKeys,
  }
}

export const routeList: RouteItem[] = Object.values(routeMetaMap).map(toRouteItem)

export const defaultRoute: RouteItem = toRouteItem(defaultRouteMeta)

export function getRouteByPath(pathname: string): RouteItem {
  const entry = routeMetaMap[pathname]
  if (entry) return toRouteItem(entry)

  // Try prefix match for wildcard routes (e.g. /users/xxx → /users/*)
  for (const [path, meta] of Object.entries(routeMetaMap)) {
    const baseWithoutWild = path.replace(/\/\*$/, '')
    if (baseWithoutWild && pathname.startsWith(baseWithoutWild)) {
      return toRouteItem(meta)
    }
  }

  return defaultRoute
}
