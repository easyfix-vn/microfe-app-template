import { useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ChevronRight, Circle, ChevronsUpDown, Info, LogOut, Moon, Palette, Sun } from 'lucide-react'
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
  Button,
  Avatar,
  AvatarFallback,
  Popover,
  PopoverContent,
  PopoverTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  AlertDialog,
  AlertDialogPopup,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from '@easyfix/console-ui'
import { clearAuthState } from '@/lib/auth'
import { menuList } from '@/frames/menus'
import { appConfig, getAppDisplayName } from '@/config/app'
import { useGlobalState, useGlobalDispatch } from '@/contexts/GlobalStateContext'
import { cn } from '@/lib/utils'
import { LocaleSwitch } from '@/components/LocaleSwitch'
import type { MenuItem, ThemeMode } from '@/types'

const themeColors = ['#f18a38', '#2563eb', '#7c3aed', '#0891b2', '#16a34a']


function formatBuildTime(buildTime?: string): string {
  if (!buildTime) return ''
  const date = new Date(buildTime)
  if (Number.isNaN(date.getTime())) return buildTime
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

type VersionInfoProps = {
  appDisplayName: string
  iconSrc: string
  t: ReturnType<typeof useTranslation>['t']
}

function VersionInfo({ appDisplayName, iconSrc, t }: VersionInfoProps) {
  const [open, setOpen] = useState(false)
  const closeTimerRef = useRef<number | null>(null)

  function clearCloseTimer() {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }

  function openPopover() {
    clearCloseTimer()
    setOpen(true)
  }

  function scheduleClose() {
    clearCloseTimer()
    closeTimerRef.current = window.setTimeout(() => setOpen(false), 120)
  }

  const buildTime = formatBuildTime(__APP_INFO__.lastBuildTime)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div onMouseEnter={openPopover} onMouseLeave={scheduleClose}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            className="h-5 w-5 rounded-full text-muted-foreground hover:text-sidebar-foreground"
            title={t('changelog.title', 'Changelog')}
          >
            <Info className="h-3.5 w-3.5" />
            <span className="sr-only">{t('changelog.title', 'Changelog')}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent
          side="right"
          align="start"
          sideOffset={12}
          className="w-[320px] rounded-xl border border-sidebar-border bg-popover p-0 text-popover-foreground shadow-xl"
          onMouseEnter={openPopover}
          onMouseLeave={scheduleClose}
        >
          <div className="flex items-start gap-3 border-b border-border/60 p-4">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10">
              {iconSrc ? (
                <img
                  src={iconSrc}
                  alt=""
                  className="h-7 w-7 object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                  }}
                />
              ) : null}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="truncate text-sm font-semibold">{appDisplayName}</span>
                <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-primary">
                  v{__APP_VERSION__}
                </span>
              </div>
              <div className="mt-1 truncate text-[11px] text-muted-foreground">
                {appConfig.app_id}
              </div>
            </div>
          </div>

          <div className="space-y-1.5 px-4 py-3 text-[11px] text-muted-foreground">
            <div className="flex items-center justify-between gap-3">
              <span>{t('version.currentVersion')}</span>
              <span className="font-mono text-foreground">{__APP_VERSION__}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span>Build</span>
              <span
                className="font-mono text-[10px] text-foreground/80 truncate max-w-[200px]"
                title={__APP_INFO__.version}
              >
                {__APP_INFO__.version}
              </span>
            </div>
            {buildTime && (
              <div className="flex items-center justify-between gap-3">
                <span>{t('version.buildTime', 'Build Time')}</span>
                <span className="font-mono text-foreground">{buildTime}</span>
              </div>
            )}
          </div>

          <div className="border-t border-border/60 p-2">
            <Link
              to="/changelog"
              className="flex w-full items-center justify-center rounded-md px-2 py-1.5 text-xs font-medium text-primary hover:bg-primary/10"
            >
              {t('version.changelog')}
            </Link>
          </div>
        </PopoverContent>
      </div>
    </Popover>
  )
}

function isMenuActive(menu: MenuItem, pathname: string): boolean {
  if (menu.path && pathname.startsWith(menu.path)) return true
  return menu.children?.some((child) => isMenuActive(child, pathname)) ?? false
}

function getActiveAncestorKeys(menus: MenuItem[], pathname: string): Set<string> {
  const keys = new Set<string>()

  function walk(items: MenuItem[], parents: string[]) {
    items.forEach((item) => {
      const nextParents = [...parents, item.key]
      if (item.path && pathname.startsWith(item.path)) {
        parents.forEach((k) => keys.add(k))
      }
      if (item.children) walk(item.children, nextParents)
    })
  }

  walk(menus, [])
  return keys
}

function collectAllKeys(items: MenuItem[]): string[] {
  const keys: string[] = []
  function walk(list: MenuItem[]) {
    list.forEach((item) => {
      if (item.children?.length) {
        keys.push(item.key)
        walk(item.children)
      }
    })
  }
  walk(items)
  return keys
}

export function StandaloneSidebar() {
  const { t, i18n } = useTranslation()
  const { state, isMobile, setOpenMobile } = useSidebar()
  const collapsed = state === 'collapsed'
  const location = useLocation()
  const navigate = useNavigate()
  const globalState = useGlobalState()
  const dispatch = useGlobalDispatch()
  const pathname = location.pathname

  const [userOpenKeys, setUserOpenKeys] = useState<Set<string>>(new Set())
  const [userForcedClosedKeys, setUserForcedClosedKeys] = useState<Set<string>>(new Set())
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false)
  const theme = globalState.theme

  const activeAncestorKeys = useMemo(
    () => getActiveAncestorKeys(menuList, pathname),
    [pathname],
  )

  const defaultOpenKeys = useMemo(
    () => (isMobile ? collectAllKeys(menuList) : []),
    [isMobile],
  )

  const openKeys = useMemo(() => {
    const keys = new Set([...defaultOpenKeys, ...activeAncestorKeys, ...userOpenKeys])
    userForcedClosedKeys.forEach((k) => keys.delete(k))
    return keys
  }, [defaultOpenKeys, activeAncestorKeys, userOpenKeys, userForcedClosedKeys])

  function toggleOpen(key: string) {
    const isOpen = openKeys.has(key)
    if (isOpen) {
      setUserForcedClosedKeys((prev) => new Set([...prev, key]))
      setUserOpenKeys((prev) => {
        const n = new Set(prev)
        n.delete(key)
        return n
      })
    } else {
      setUserForcedClosedKeys((prev) => {
        const n = new Set(prev)
        n.delete(key)
        return n
      })
      setUserOpenKeys((prev) => new Set([...prev, key]))
    }
  }

  function handleNavigate(path: string) {
    navigate(path)
    if (isMobile) {
      setOpenMobile(false)
    }
  }

  function toggleTheme() {
    dispatch({ theme: theme === 'dark' ? 'light' : 'dark' })
  }

  function handleLogout() {
    clearAuthState()
    navigate('/login')
  }

  const appDisplayName = getAppDisplayName(i18n.language)
  const iconSrc = theme === 'dark' ? appConfig.icon.dark : appConfig.icon.light
  const user = globalState.user
  const displayName = user?.display_name ?? 'Admin'
  const memberCode = user?.member_code ?? ''
  const avatarFallback = displayName.charAt(0).toUpperCase()

  function renderDropdownItems(items: MenuItem[], depth = 0): ReactNode {
    const nodes: ReactNode[] = []
    items.forEach((item) => {
      const Icon = item.icon ?? Circle
      const hasChildItems = Boolean(item.children?.length)
      const selected = Boolean(item.path) && pathname === item.path && !hasChildItems
      const active = !selected && isMenuActive(item, pathname)
      const indentStyle = depth > 0 ? { paddingLeft: `${0.5 + depth * 0.75}rem` } : undefined

      if (hasChildItems) {
        nodes.push(
          <DropdownMenuLabel
            key={`${item.key}-label`}
            className={cn(
              'flex items-center gap-2 text-[11px] font-medium text-muted-foreground',
              active && 'text-primary/80',
            )}
            style={indentStyle}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{t(item.labelKey)}</span>
          </DropdownMenuLabel>,
        )
        if (item.path) {
          nodes.push(
            <DropdownMenuItem
              key={item.key}
              className={cn('gap-2', selected && 'bg-primary/15 text-primary font-medium')}
              style={indentStyle}
              onClick={() => item.path && handleNavigate(item.path)}
            >
              <Icon className="h-3.5 w-3.5 shrink-0 opacity-0" />
              <span>{t(item.labelKey)}</span>
            </DropdownMenuItem>,
          )
        }
        nodes.push(...(renderDropdownItems(item.children ?? [], depth + 1) as ReactNode[]))
        return
      }

      nodes.push(
        <DropdownMenuItem
          key={item.key}
          className={cn(
            'gap-2',
            selected && 'bg-primary/15 text-primary font-medium',
            active && !selected && 'text-primary/80',
          )}
          style={indentStyle}
          onClick={() => item.path && handleNavigate(item.path)}
        >
          <Icon className="h-3.5 w-3.5 shrink-0" />
          <span>{t(item.labelKey)}</span>
        </DropdownMenuItem>,
      )
    })
    return nodes
  }

  function renderSubItems(items: MenuItem[]): ReactNode {
    return items.map((item) => {
      const Icon = item.icon ?? Circle
      const hasChildren = Boolean(item.children?.length)
      const selected = Boolean(item.path) && pathname === item.path && !hasChildren
      const active = !selected && isMenuActive(item, pathname)

      if (hasChildren) {
        return (
          <Collapsible
            key={item.key}
            open={openKeys.has(item.key)}
            onOpenChange={() => toggleOpen(item.key)}
            className="group/collapsible-sub"
          >
            <SidebarMenuSubItem>
              <CollapsibleTrigger asChild>
                <SidebarMenuSubButton
                  isActive={active}
                  asChild
                  className={cn(active && 'text-primary/80')}
                >
                  <button type="button" title={t(item.labelKey)}>
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{t(item.labelKey)}</span>
                    <ChevronRight className="ml-auto h-3 w-3 shrink-0 transition-transform duration-200 group-data-[state=open]/collapsible-sub:rotate-90" />
                  </button>
                </SidebarMenuSubButton>
              </CollapsibleTrigger>
              <CollapsibleContent className="collapsible-content">
                <SidebarMenuSub>{renderSubItems(item.children ?? [])}</SidebarMenuSub>
              </CollapsibleContent>
            </SidebarMenuSubItem>
          </Collapsible>
        )
      }

      return (
        <SidebarMenuSubItem key={item.key}>
          <SidebarMenuSubButton
            isActive={selected}
            asChild
            className={cn(selected && 'text-primary', active && 'text-primary/80')}
          >
            <button type="button" title={t(item.labelKey)} onClick={() => item.path && handleNavigate(item.path)}>
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{t(item.labelKey)}</span>
            </button>
          </SidebarMenuSubButton>
        </SidebarMenuSubItem>
      )
    })
  }

  function renderTopItems(items: MenuItem[]): ReactNode {
    return items.map((menu) => {
      const Icon = menu.icon ?? Circle
      const hasChildren = Boolean(menu.children?.length)
      const selected = Boolean(menu.path) && pathname === menu.path && !hasChildren
      const active = !selected && isMenuActive(menu, pathname)

      const activeClass = cn(
        selected && 'text-primary',
        active && !selected && 'bg-primary/10 text-primary/80',
      )

      const label = t(menu.labelKey)

      if (!isMobile && collapsed && hasChildren) {
        return (
          <SidebarMenuItem key={menu.key}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton isActive={active} className={activeClass} title={label}>
                  <Icon />
                  <span className="group-data-[collapsible=icon]:hidden">{label}</span>
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="right" align="start" className="z-[200] min-w-52 rounded-xl">
                <DropdownMenuLabel className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{label}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {renderDropdownItems(menu.children ?? [])}
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        )
      }

      if (!isMobile && collapsed) {
        return (
          <SidebarMenuItem key={menu.key}>
            <SidebarMenuButton
              isActive={selected}
              tooltip={label}
              className={activeClass}
              onClick={() => menu.path && handleNavigate(menu.path)}
            >
              <Icon />
              <span className="group-data-[collapsible=icon]:hidden">{label}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        )
      }

      if (hasChildren) {
        return (
          <Collapsible
            key={menu.key}
            open={openKeys.has(menu.key)}
            onOpenChange={() => toggleOpen(menu.key)}
            className="group/collapsible"
          >
            <SidebarMenuItem>
              <CollapsibleTrigger asChild>
                <SidebarMenuButton isActive={active} className={activeClass} title={label}>
                  <Icon />
                  <span className="group-data-[collapsible=icon]:hidden">{label}</span>
                  <ChevronRight className="ml-auto h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                </SidebarMenuButton>
              </CollapsibleTrigger>
              <CollapsibleContent className="collapsible-content">
                <SidebarMenuSub>{renderSubItems(menu.children ?? [])}</SidebarMenuSub>
              </CollapsibleContent>
            </SidebarMenuItem>
          </Collapsible>
        )
      }

      return (
        <SidebarMenuItem key={menu.key}>
          <SidebarMenuButton
            isActive={selected}
            tooltip={label}
            className={activeClass}
            title={label}
            onClick={() => menu.path && handleNavigate(menu.path)}
          >
            <Icon />
            <span className="group-data-[collapsible=icon]:hidden">{label}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      )
    })
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border p-2">
        <div
          className={cn(
            'flex w-full items-center rounded-lg',
            collapsed ? 'justify-center p-1.5' : 'gap-2.5 px-1.5 py-1.5',
          )}
        >
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10">
            <img
              src={iconSrc}
              className="h-full w-full object-contain"
              alt=""
              onError={(e) => {
                e.currentTarget.style.display = 'none'
              }}
            />
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1 text-left">
              <div className="flex items-center gap-1.5">
                <div className="truncate text-sm font-semibold leading-tight text-sidebar-foreground">
                  {appDisplayName}
                </div>
                <VersionInfo appDisplayName={appDisplayName} iconSrc={iconSrc} t={t} />
              </div>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="py-1">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>{renderTopItems(menuList)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarSeparator />

      <SidebarFooter className="gap-0 p-0">
        <div className="p-2">
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton
                    size="lg"
                    className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                  >
                    <Avatar className="h-8 w-8 rounded-lg">
                      <AvatarFallback className="rounded-lg bg-primary text-primary-foreground">
                        {avatarFallback}
                      </AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                      <span className="truncate font-semibold">{displayName}</span>
                      <span className="truncate text-xs text-muted-foreground">{memberCode}</span>
                    </div>
                    <ChevronsUpDown className="ml-auto size-4 shrink-0 group-data-[collapsible=icon]:hidden" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className="w-72 rounded-xl"
                  side={isMobile ? 'bottom' : 'right'}
                  align="end"
                  sideOffset={4}
                >
                  <DropdownMenuLabel className="p-0 font-normal">
                    <div className="flex items-center gap-3 px-3 py-3">
                      <Avatar className="h-9 w-9 rounded-lg">
                        <AvatarFallback className="rounded-lg bg-primary text-primary-foreground">
                          {avatarFallback}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{displayName}</p>
                        <p className="truncate text-xs text-muted-foreground">{memberCode}</p>
                      </div>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />

                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="text-[11px] text-muted-foreground">
                      {t('controls.language')}
                    </DropdownMenuLabel>
                    <div className="px-2 pb-1.5">
                      <LocaleSwitch variant="pill" showLabel />
                    </div>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />

                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="text-[11px] text-muted-foreground">
                      {t('controls.theme')}
                    </DropdownMenuLabel>
                    <div className="grid grid-cols-2 gap-1 px-2 pb-1.5">
                      <Button
                        type="button"
                        variant={theme === 'light' ? 'default' : 'outline'}
                        size="sm"
                        className="h-6 px-2 !text-[11px]"
                        onClick={toggleTheme}
                      >
                        <Sun className="h-3 w-3" />
                        {t('controls.themeLight')}
                      </Button>
                      <Button
                        type="button"
                        variant={theme === 'dark' ? 'default' : 'outline'}
                        size="sm"
                        className="h-6 px-2 !text-[11px]"
                        onClick={toggleTheme}
                      >
                        <Moon className="h-3 w-3" />
                        {t('controls.themeDark')}
                      </Button>
                    </div>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />

                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <Palette className="h-3 w-3" />
                      {t('controls.primaryColor')}
                    </DropdownMenuLabel>
                    <div className="flex gap-1.5 px-2 pb-1.5">
                      {themeColors.map((color) => (
                        <button
                          key={color}
                          type="button"
                          className="h-5 w-5 rounded-full border border-border transition-transform hover:scale-110"
                          style={{
                            backgroundColor: color,
                            outline: globalState.primaryColor === color ? `2px solid ${color}` : 'none',
                            outlineOffset: '2px',
                          }}
                          aria-label={`${t('controls.primaryColor')} ${color}`}
                          onClick={() => dispatch({ primaryColor: color })}
                        />
                      ))}
                    </div>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />

                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      className="gap-2 py-2 text-destructive focus:text-destructive"
                      onClick={() => setLogoutDialogOpen(true)}
                    >
                      <LogOut className="h-4 w-4" />
                      {t('controls.logout')}
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
      </SidebarFooter>

      <SidebarRail />

      <AlertDialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
        <AlertDialogPopup>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('logout.confirmTitle', 'Confirm Logout')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('logout.confirmMessage', 'Are you sure you want to log out?')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('controls.cancel', 'Cancel')}</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleLogout}>
              {t('controls.logout')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogPopup>
      </AlertDialog>
    </Sidebar>
  )
}
