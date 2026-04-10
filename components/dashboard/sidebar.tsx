"use client"

import { useEffect, useEffectEvent, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { ChevronLeft, ChevronRight, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  dashboardNavItems,
  hasDashboardNavChildren,
  type DashboardNavItem,
} from "@/components/dashboard/navigation"
import { ThemeToggle } from "@/components/theme-toggle"
import { useShortcuts } from "@/hooks/use-shortcuts"
import {
  formatShortcut,
  matchesShortcut,
  TOGGLE_SIDEBAR_EVENT,
} from "@/lib/command-center"

/** 仅替代导航项原 `bg-foreground` / `text-background` 等（侧栏底板仍为 theme card） */
const candy = {
  active: "bg-[#F472B6] text-white font-medium",
  groupOpen: "bg-[#8B5CF6] text-white",
  hover: "text-muted-foreground hover:bg-[#60A5FA]/15 hover:text-foreground",
  childActive: "bg-[#38BDF8] text-white font-medium",
  childHover: "text-muted-foreground hover:bg-[#F472B6]/12 hover:text-foreground",
}

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname()
  const shortcuts = useShortcuts()
  const handleToggleSidebar = useEffectEvent(() => {
    onToggle()
  })

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/"
    return pathname.startsWith(href)
  }

  const isItemActive = (item: DashboardNavItem): boolean => {
    if (item.href) {
      return isActive(item.href)
    }

    if (!hasDashboardNavChildren(item)) {
      return false
    }

    return item.children.some(isItemActive)
  }

  const getItemKey = (item: DashboardNavItem) => item.href ?? item.label
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(
      dashboardNavItems
        .filter(hasDashboardNavChildren)
        .filter((item) => item.children.some(isItemActive))
        .map((item) => [getItemKey(item), true]),
    ),
  )

  useEffect(() => {
    setOpenGroups((current) => {
      let changed = false
      const next = { ...current }

      dashboardNavItems.forEach((item) => {
        if (!hasDashboardNavChildren(item) || !item.children.some(isItemActive)) {
          return
        }

        const key = getItemKey(item)
        if (!next[key]) {
          next[key] = true
          changed = true
        }
      })

      return changed ? next : current
    })
  }, [pathname])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!matchesShortcut(event, shortcuts.toggleSidebar)) {
        return
      }

      event.preventDefault()
      handleToggleSidebar()
    }

    const handleExternalToggle = () => {
      handleToggleSidebar()
    }

    window.addEventListener("keydown", handleKeyDown)
    window.addEventListener(TOGGLE_SIDEBAR_EVENT, handleExternalToggle)

    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener(TOGGLE_SIDEBAR_EVENT, handleExternalToggle)
    }
  }, [shortcuts, handleToggleSidebar])

  const toggleGroup = (item: DashboardNavItem) => {
    const key = getItemKey(item)

    if (collapsed) {
      setOpenGroups((current) => ({ ...current, [key]: true }))
      onToggle()
      return
    }

    setOpenGroups((current) => ({ ...current, [key]: !current[key] }))
  }

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 64 : 240 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-border bg-card"
    >
      <div
        className={cn(
          "flex h-14 items-center border-b border-border",
          collapsed ? "justify-center px-0" : "justify-between px-4",
        )}
      >
        <motion.span
          initial={false}
          animate={{ opacity: collapsed ? 0 : 1, width: collapsed ? 0 : "auto" }}
          transition={{ duration: 0.15 }}
          className="text-sm font-medium tracking-tight overflow-hidden whitespace-nowrap"
        >
          Bot Console
        </motion.span>
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button variant="ghost" size="icon" onClick={onToggle} className="h-8 w-8">
            <motion.div
              initial={false}
              animate={{ rotate: collapsed ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronLeft className="h-4 w-4" />
            </motion.div>
          </Button>
        </motion.div>
      </div>


      <nav className={cn("flex-1 space-y-1", collapsed ? "px-2 py-3" : "p-3")}>
        {dashboardNavItems.map((item, index) => (
          <motion.div
            key={getItemKey(item)}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2, delay: index * 0.03 }}
          >
            {hasDashboardNavChildren(item) ? (
              <>
                <button
                  type="button"
                  onClick={() => toggleGroup(item)}
                  className={cn(
                    "flex w-full items-center rounded-lg text-sm transition-all duration-150",
                    isItemActive(item)
                      ? candy.active
                      : openGroups[getItemKey(item)]
                        ? candy.groupOpen
                        : candy.hover,
                    collapsed ? "mx-auto h-10 w-10 justify-center p-0" : "justify-between px-3 py-2"
                  )}
                >
                  <div className={cn("flex min-w-0 items-center", collapsed ? "justify-center" : "gap-3")}>
                    <motion.div whileHover={{ scale: 1.1 }} transition={{ duration: 0.15 }}>
                      <item.icon className="h-4 w-4 shrink-0" />
                    </motion.div>
                    <motion.span
                      initial={false}
                      animate={{
                        opacity: collapsed ? 0 : 1,
                        width: collapsed ? 0 : "auto",
                        marginLeft: collapsed ? 0 : undefined,
                      }}
                      transition={{ duration: 0.15 }}
                      className="overflow-hidden whitespace-nowrap"
                    >
                      {item.label}
                    </motion.span>
                  </div>

                  <motion.div
                    initial={false}
                    animate={{
                      opacity: collapsed ? 0 : 1,
                      width: collapsed ? 0 : "auto",
                      rotate: openGroups[getItemKey(item)] ? 90 : 0,
                    }}
                    transition={{ duration: 0.15 }}
                    className="overflow-hidden"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </motion.div>
                </button>

                <AnimatePresence initial={false}>
                  {!collapsed && openGroups[getItemKey(item)] ? (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className="overflow-hidden"
                    >
                      <div className="ml-5 mt-1 space-y-1 border-l border-border/80 pl-4">
                        {item.children.map((child, childIndex) => (
                          <motion.div
                            key={child.href ?? child.label}
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.16, delay: childIndex * 0.02 }}
                          >
                            <Link
                              href={child.href ?? "#"}
                              className={cn(
                                "group flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] transition-all duration-150",
                                isItemActive(child) ? candy.childActive : candy.childHover,
                              )}
                            >
                              <child.icon className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">{child.label}</span>
                            </Link>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </>
            ) : (
              <Link
                href={item.href ?? "#"}
                className={cn(
                  "flex items-center rounded-lg text-sm transition-all duration-150",
                  isItemActive(item) ? candy.active : candy.hover,
                  collapsed
                    ? "mx-auto h-10 w-10 justify-center gap-0 p-0"
                    : "gap-3 px-3 py-2",
                )}
              >
                <motion.div whileHover={{ scale: 1.1 }} transition={{ duration: 0.15 }}>
                  <item.icon className="h-4 w-4 shrink-0" />
                </motion.div>
                <motion.span
                  initial={false}
                  animate={{ 
                    opacity: collapsed ? 0 : 1, 
                    width: collapsed ? 0 : "auto",
                    marginLeft: collapsed ? 0 : undefined
                  }}
                  transition={{ duration: 0.15 }}
                  className="overflow-hidden whitespace-nowrap"
                >
                  {item.label}
                </motion.span>
              </Link>
            )}
          </motion.div>
        ))}
      </nav>

      <div className={cn("border-t border-border", collapsed ? "px-2 py-3" : "p-3")}>
        <div
          className={cn(
            "flex items-center rounded-lg",
            collapsed ? "flex-col gap-2 px-0 py-0" : "gap-2 px-3 py-2",
          )}
        >
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary"
          >
            <span className="text-xs font-medium">U</span>
          </motion.div>
          <motion.div
            initial={false}
            animate={{
              opacity: collapsed ? 0 : 1,
              width: collapsed ? 0 : "auto",
            }}
            transition={{ duration: 0.15 }}
            className="min-w-0 flex-1 overflow-hidden"
          >
            <p className="truncate text-sm font-medium">User</p>
            <p className="truncate text-xs text-muted-foreground">admin</p>
          </motion.div>
          <div className={cn("flex items-center gap-1", collapsed && "justify-center")}>
            <ThemeToggle />
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                <Link href="/settings">
                  <Settings className="h-4 w-4" />
                </Link>
              </Button>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.aside>
  )
}
