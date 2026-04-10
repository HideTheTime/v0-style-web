'use client'

import { useEffect, useState } from 'react'

import {
  loadShortcuts,
  SHORTCUTS_UPDATED_EVENT,
  type ShortcutMap,
} from '@/lib/command-center'

export function useShortcuts() {
  const [shortcuts, setShortcuts] = useState<ShortcutMap>(() => loadShortcuts())

  useEffect(() => {
    const syncShortcuts = () => {
      setShortcuts(loadShortcuts())
    }

    syncShortcuts()
    window.addEventListener(SHORTCUTS_UPDATED_EVENT, syncShortcuts)

    return () => {
      window.removeEventListener(SHORTCUTS_UPDATED_EVENT, syncShortcuts)
    }
  }, [])

  return shortcuts
}
