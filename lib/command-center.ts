export type ShortcutId = 'toggleSidebar' | 'toggleCommand'

export type Shortcut = {
  key: string
  meta: boolean
  ctrl: boolean
  alt: boolean
}

export type ShortcutMap = Record<ShortcutId, Shortcut>

export const SHORTCUTS_STORAGE_KEY = 'user_shortcuts_v2'
export const SHORTCUTS_UPDATED_EVENT = 'shortcuts-updated'
export const OPEN_COMMAND_PALETTE_EVENT = 'v0-binance:open-command-palette'
export const TOGGLE_SIDEBAR_EVENT = 'v0-binance:toggle-sidebar'

function isMacPlatform() {
  if (typeof navigator === 'undefined') {
    return false
  }

  return /Mac|iPhone|iPad|iPod/.test(navigator.platform)
}

export function getDefaultShortcuts(): ShortcutMap {
  const isMac = isMacPlatform()

  return {
    toggleSidebar: { key: 'F1', meta: false, ctrl: false, alt: false },
    toggleCommand: { key: 'k', meta: isMac, ctrl: !isMac, alt: false },
  }
}

export function loadShortcuts(): ShortcutMap {
  const defaults = getDefaultShortcuts()

  if (typeof window === 'undefined') {
    return defaults
  }

  try {
    const saved = window.localStorage.getItem(SHORTCUTS_STORAGE_KEY)
    if (!saved) {
      return defaults
    }

    const parsed = JSON.parse(saved) as Partial<ShortcutMap>

    return {
      toggleSidebar: {
        ...defaults.toggleSidebar,
        ...parsed.toggleSidebar,
      },
      toggleCommand: {
        ...defaults.toggleCommand,
        ...parsed.toggleCommand,
      },
    }
  } catch {
    return defaults
  }
}

export function saveShortcuts(shortcuts: ShortcutMap) {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(SHORTCUTS_STORAGE_KEY, JSON.stringify(shortcuts))
  window.dispatchEvent(
    new CustomEvent(SHORTCUTS_UPDATED_EVENT, {
      detail: shortcuts,
    }),
  )
}

export function formatShortcut(shortcut: Shortcut) {
  const parts: string[] = []

  if (shortcut.meta) {
    parts.push('⌘')
  }

  if (shortcut.ctrl) {
    parts.push('Ctrl')
  }

  if (shortcut.alt) {
    parts.push('Alt')
  }

  parts.push(shortcut.key.toUpperCase())

  return parts.join('+')
}

export function matchesShortcut(
  event: Pick<KeyboardEvent, 'key' | 'metaKey' | 'ctrlKey' | 'altKey'>,
  shortcut: Shortcut,
) {
  return (
    event.key.toLowerCase() === shortcut.key.toLowerCase() &&
    event.metaKey === shortcut.meta &&
    event.ctrlKey === shortcut.ctrl &&
    event.altKey === shortcut.alt
  )
}

export function isModifierKey(key: string) {
  return ['Control', 'Shift', 'Alt', 'Meta'].includes(key)
}

export function openCommandPalette() {
  if (typeof window === 'undefined') {
    return
  }

  window.dispatchEvent(new Event(OPEN_COMMAND_PALETTE_EVENT))
}

export function toggleSidebarByCommand() {
  if (typeof window === 'undefined') {
    return
  }

  window.dispatchEvent(new Event(TOGGLE_SIDEBAR_EVENT))
}
