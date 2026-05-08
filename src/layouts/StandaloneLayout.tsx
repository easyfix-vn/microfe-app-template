import { Outlet, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ChevronRight } from 'lucide-react'
import { SidebarProvider, SidebarInset, SidebarTrigger, Separator } from '@easyfix/console-ui'
import { StandaloneSidebar } from '@/components/StandaloneSidebar'
import { VersionNotice } from '@/components/VersionNotice'
import { useVersionCheck } from '@/hooks/useVersionCheck'
import { getRouteByPath } from '@/router/routes'

function HeaderBreadcrumb() {
  const { t } = useTranslation()
  const location = useLocation()
  const route = getRouteByPath(location.pathname)

  return (
    <nav className="flex min-w-0 items-center gap-1 text-sm text-muted-foreground">
      {route.breadcrumbKeys.map((key, index) => (
        <span key={`${key}-${index}`} className="flex min-w-0 items-center gap-1">
          {index > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
          <span className={index === route.breadcrumbKeys.length - 1 ? 'truncate font-medium text-foreground' : 'truncate'}>
            {t(key)}
          </span>
        </span>
      ))}
    </nav>
  )
}

export function StandaloneLayout() {
  const { newVersion, dismiss, refresh } = useVersionCheck()

  return (
    <SidebarProvider>
      <StandaloneSidebar />
      <SidebarInset className="flex flex-col min-h-0">
        <header className="sticky top-0 z-20 shrink-0 flex h-12 items-center gap-2 border-b bg-background/95 px-3 backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:px-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-4" />
          <HeaderBreadcrumb />
        </header>
        <main className="flex-1 overflow-auto p-3 sm:p-5">
          <Outlet />
        </main>
      </SidebarInset>
      {newVersion && (
        <VersionNotice
          version={newVersion.version}
          buildTime={newVersion.buildTime}
          onRefresh={refresh}
          onDismiss={dismiss}
        />
      )}
    </SidebarProvider>
  )
}
