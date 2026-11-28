import { Link, useLocation } from "react-router-dom"
import { APP_NAME, APP_TAGLINE } from "@cortex/shared"
import { LogoMark } from "@/components/common/logo-mark"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import { isNavActive, MAIN_NAV, SETTINGS_NAV, type NavItem } from "./nav-items"
import { useNavCounts, type NavCount } from "./use-nav-counts"

interface NavEntryProps {
  item: NavItem
  active: boolean
  count?: NavCount
}

function NavEntry({ item, active, count }: NavEntryProps) {
  const Icon = item.icon
  const pending = count !== undefined && count.value > 0 ? count : undefined
  return (
    <SidebarMenuItem>
      {active && (
        <span
          aria-hidden
          className="bg-primary absolute top-1.5 bottom-1.5 -left-2 w-[3px] rounded-r-full motion-safe:animate-in motion-safe:fade-in-0"
        />
      )}
      <SidebarMenuButton
        isActive={active}
        tooltip={{
          children: (
            <>
              {item.label}
              {pending && <span className="opacity-70">· {pending.text}</span>}
              <ShortcutKbd id={item.shortcutId} />
            </>
          ),
        }}
        render={<Link to={item.to} aria-current={active ? "page" : undefined} />}
        className="text-sidebar-foreground/75 transition-colors duration-150 data-active:text-sidebar-foreground [&_svg]:size-[18px]"
      >
        <Icon className={active ? "text-primary" : "text-muted-foreground"} />
        <span>{item.label}</span>
        {pending && <span className="sr-only">, {pending.text}</span>}
      </SidebarMenuButton>
      {pending && (
        <>
          {/* Expanded: a pill that says what it counts. Collapsed to icons: a notification-style number on the icon (text in the tooltip). */}
          <SidebarMenuBadge
            aria-hidden
            className="rounded-full bg-primary/10 px-2 text-[11px] font-medium text-primary peer-hover/menu-button:text-primary peer-data-active/menu-button:text-primary"
          >
            {pending.text}
          </SidebarMenuBadge>
          <span
            aria-hidden
            className="pointer-events-none absolute -top-1 -right-1 hidden h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-none font-semibold text-primary-foreground tabular-nums ring-2 ring-sidebar group-data-[collapsible=icon]:flex"
          >
            {pending.value > 99 ? "99+" : pending.value}
          </span>
        </>
      )}
    </SidebarMenuItem>
  )
}

export function AppSidebar() {
  const { pathname } = useLocation()
  const counts = useNavCounts()

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-14 justify-center">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-md px-1 outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
        >
          <LogoMark />
          <span className="min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
            <span className="block text-[15px] font-semibold tracking-tight">{APP_NAME}</span>
            <span className="block truncate text-[11px] text-muted-foreground">{APP_TAGLINE}</span>
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {MAIN_NAV.map((item) => (
                <NavEntry
                  key={item.to}
                  item={item}
                  active={isNavActive(item, pathname)}
                  count={counts[item.to]}
                />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <NavEntry item={SETTINGS_NAV} active={isNavActive(SETTINGS_NAV, pathname)} />
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
