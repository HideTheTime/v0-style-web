'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useTheme } from 'next-themes'
import {
  Moon,
  PanelLeft,
  Settings,
  Sun,
} from 'lucide-react'

import { getDashboardCommandItems } from '@/components/dashboard/navigation'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command'
import {
  formatShortcut,
  matchesShortcut,
  OPEN_COMMAND_PALETTE_EVENT,
  toggleSidebarByCommand,
} from '@/lib/command-center'
import { useShortcuts } from '@/hooks/use-shortcuts'

export function DashboardCommandPalette() {
  const router = useRouter()
  const pathname = usePathname()
  const { resolvedTheme, setTheme } = useTheme()
  const shortcuts = useShortcuts()
  const [open, setOpen] = useState(false)
  const navItems = getDashboardCommandItems()

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!matchesShortcut(event, shortcuts.toggleCommand)) {
        return
      }

      event.preventDefault()
      setOpen((current) => !current)
    }

    const handleOpen = () => {
      setOpen(true)
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener(OPEN_COMMAND_PALETTE_EVENT, handleOpen)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener(OPEN_COMMAND_PALETTE_EVENT, handleOpen)
    }
  }, [shortcuts])

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  const runCommand = (command: () => void) => {
    setOpen(false)
    command()
  }

  const navigate = (href: string) => {
    runCommand(() => {
      if (pathname !== href) {
        router.push(href)
      }
    })
  }

  const toggleTheme = () => {
    runCommand(() => {
      setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
    })
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title="命令面板"
      description="搜索页面、快捷入口和常用操作。"
      showCloseButton={false}
      className="max-w-[680px] overflow-hidden border-border/60 bg-background/95 p-0 shadow-2xl backdrop-blur"
    >
      <CommandInput
        placeholder="想去哪儿？输入页面、功能或操作..."
        className="h-14 text-sm placeholder:text-muted-foreground/80"
      />
      <CommandList className="max-h-[420px] overflow-y-auto p-2">
        <CommandEmpty className="py-12 text-center text-sm text-muted-foreground">
          没搜到相关功能，换个词试试。
        </CommandEmpty>

        <CommandGroup heading="页面导航" className="px-2 py-1.5">
          {navItems.map((item) => (
            <CommandItem
              key={item.href}
              value={`${item.label} ${item.parentLabel ?? ''} ${item.keywords}`}
              onSelect={() => navigate(item.href)}
              className="group flex items-center gap-3 rounded-lg px-3 py-3"
            >
              <div className="rounded-md bg-secondary p-2 transition-colors group-data-[selected=true]:bg-foreground/10">
                <item.icon className="size-4" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold tracking-tight">
                    {item.label}
                  </span>
                  {item.parentLabel ? (
                    <span className="rounded-full border border-border/70 px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                      {item.parentLabel}
                    </span>
                  ) : null}
                </div>
                <span className="truncate text-[11px] text-muted-foreground">
                  {item.description}
                </span>
              </div>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator className="mx-2 my-2" />

        <CommandGroup heading="系统操作" className="px-2 py-1.5">
          <CommandItem
            value="切换侧边栏 sidebar panel"
            onSelect={() => runCommand(() => toggleSidebarByCommand())}
            className="group flex items-center gap-3 rounded-lg px-3 py-3"
          >
            <div className="rounded-md bg-secondary p-2 transition-colors group-data-[selected=true]:bg-foreground/10">
              <PanelLeft className="size-4" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm font-semibold tracking-tight">
                切换侧边栏
              </span>
              <span className="text-[11px] text-muted-foreground">
                展开或折叠主导航
              </span>
            </div>
            <CommandShortcut>
              {formatShortcut(shortcuts.toggleSidebar)}
            </CommandShortcut>
          </CommandItem>

          <CommandItem
            value="切换主题 theme dark light"
            onSelect={toggleTheme}
            className="group flex items-center gap-3 rounded-lg px-3 py-3"
          >
            <div className="rounded-md bg-secondary p-2 transition-colors group-data-[selected=true]:bg-foreground/10">
              {resolvedTheme === 'dark' ? (
                <Sun className="size-4" />
              ) : (
                <Moon className="size-4" />
              )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm font-semibold tracking-tight">
                切换主题
              </span>
              <span className="text-[11px] text-muted-foreground">
                在浅色和深色模式之间切换
              </span>
            </div>
          </CommandItem>

          <CommandItem
            value="快捷键设置 keyboard shortcut settings"
            onSelect={() => navigate('/settings')}
            className="group flex items-center gap-3 rounded-lg px-3 py-3"
          >
            <div className="rounded-md bg-secondary p-2 transition-colors group-data-[selected=true]:bg-foreground/10">
              <Settings className="size-4" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm font-semibold tracking-tight">
                打开快捷键设置
              </span>
              <span className="text-[11px] text-muted-foreground">
                调整命令面板和侧边栏快捷键
              </span>
            </div>
          </CommandItem>
        </CommandGroup>
      </CommandList>

      <div className="flex items-center justify-between border-t border-border/60 bg-background/80 px-4 py-2 text-[10px] text-muted-foreground">
        <div className="flex items-center gap-3">
          <span>↑↓ 移动</span>
          <span>Enter 选择</span>
        </div>
        <span>Esc 退出</span>
      </div>
    </CommandDialog>
  )
}
