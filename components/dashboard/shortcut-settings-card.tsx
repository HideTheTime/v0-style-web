'use client'

import { useEffect, useRef, useState } from 'react'
import {
  Keyboard,
  MousePointerClick,
  PanelLeft,
  Search,
} from 'lucide-react'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  formatShortcut,
  getDefaultShortcuts,
  isModifierKey,
  loadShortcuts,
  saveShortcuts,
  type ShortcutId,
} from '@/lib/command-center'
import { useShortcuts } from '@/hooks/use-shortcuts'

const shortcutItems: Array<{
  id: ShortcutId
  title: string
  description: string
  icon: typeof PanelLeft
}> = [
  {
    id: 'toggleSidebar',
    title: '切换侧边栏',
    description: '展开或折叠主系统导航菜单',
    icon: PanelLeft,
  },
  {
    id: 'toggleCommand',
    title: '功能搜索 / 命令面板',
    description: '快速搜索页面入口和常用操作',
    icon: Search,
  },
]

export function ShortcutSettingsCard() {
  const shortcuts = useShortcuts()
  const [recordingKey, setRecordingKey] = useState<ShortcutId | null>(null)
  const recordingHandlerRef = useRef<((event: KeyboardEvent) => void) | null>(null)

  useEffect(() => {
    return () => {
      if (!recordingHandlerRef.current) {
        return
      }

      window.removeEventListener('keydown', recordingHandlerRef.current, true)
    }
  }, [])

  const startRecording = (id: ShortcutId) => {
    if (recordingHandlerRef.current) {
      window.removeEventListener('keydown', recordingHandlerRef.current, true)
    }

    setRecordingKey(id)

    const handleKeyDown = (event: KeyboardEvent) => {
      event.preventDefault()
      event.stopPropagation()

      if (event.key === 'Escape') {
        setRecordingKey(null)
        window.removeEventListener('keydown', handleKeyDown, true)
        recordingHandlerRef.current = null
        return
      }

      if (isModifierKey(event.key)) {
        return
      }

      saveShortcuts({
        ...loadShortcuts(),
        [id]: {
          key: event.key,
          meta: event.metaKey,
          ctrl: event.ctrlKey,
          alt: event.altKey,
        },
      })

      setRecordingKey(null)
      window.removeEventListener('keydown', handleKeyDown, true)
      recordingHandlerRef.current = null
    }

    recordingHandlerRef.current = handleKeyDown
    window.addEventListener('keydown', handleKeyDown, true)
  }

  const resetShortcuts = () => {
    saveShortcuts(getDefaultShortcuts())
  }

  return (
    <Card className="gap-0 p-0">
      <div className="flex items-center justify-between border-b px-6 py-5">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <Keyboard className="h-4 w-4 text-foreground" />
            <h2 className="font-medium">快捷键与命令面板</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            点击按键框开始录制，新配置会立即保存在当前浏览器。
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={resetShortcuts}>
          恢复默认
        </Button>
      </div>

      <div className="space-y-1 px-3 py-4">
        {shortcutItems.map((item) => {
          const isRecording = recordingKey === item.id

          return (
            <div
              key={item.id}
              className="flex items-center justify-between gap-4 rounded-xl px-3 py-3 transition-colors hover:bg-secondary/40"
            >
              <div className="flex min-w-0 items-start gap-3">
                <div className="rounded-lg bg-secondary p-2">
                  <item.icon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => startRecording(item.id)}
                className={cn(
                  'min-w-[120px] rounded-md border px-3 py-2 font-mono text-sm font-semibold transition-all',
                  isRecording
                    ? 'border-foreground bg-foreground/10 text-foreground shadow-[0_0_0_1px_rgba(255,255,255,0.06)]'
                    : 'border-border bg-background text-foreground hover:border-foreground/30 hover:bg-secondary',
                )}
              >
                {isRecording
                  ? '录制中...'
                  : formatShortcut(shortcuts[item.id])}
              </button>
            </div>
          )
        })}

        <div className="mx-3 mt-4 flex items-start gap-3 rounded-xl border bg-secondary/30 px-4 py-3">
          <MousePointerClick className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
          <p className="text-xs leading-relaxed text-muted-foreground">
            修改后会立即生效。如果录制错误，再次点击对应按键框重新录制即可；
            录制过程中按 <span className="font-medium text-foreground">Esc</span>{' '}
            可以取消本次设置。
          </p>
        </div>
      </div>
    </Card>
  )
}
