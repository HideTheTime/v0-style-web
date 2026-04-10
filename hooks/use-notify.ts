"use client"

import { toast } from "@/hooks/use-toast"

type NotifyType = "success" | "error" | "warning" | "info"

interface NotifyOptions {
  title: string
  description?: string
  type?: NotifyType
  sound?: boolean
  duration?: number
}

// 音效 URL - 使用简短的内嵌音效
const sounds: Record<NotifyType, string> = {
  success: "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdH2JjYuAcWBVWmRxfYiRko2CdGZbXGZzgIuTk46Dd2tjZW53hI+WlI+Ee3BrbnV/i5SVkYp/dXFwd4KMk5SOiYB3c3Z8hY2TkY2Gg3x6fYOJj5GPi4aDgIGEiIyOjoyJhoSCg4WIi42NjIqHhYSDhYeKjIyLioeGhIWGiIqLi4qIh4aFhoiJioqJiIeHhoaHiImKiYiIh4eHh4iJiYmIiIiHh4eIiImJiIiIh4eHiIiJiYiIiIeHh4iIiIiIiIiIh4iIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiA==",
  error: "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdH2JjYuAcWBVYm14g4yRkYt/cWRfZHJ/jJSTjoR3amJkbnyKlJaRin1xaWpxfouUlZCJfHFra3R+ipOUkIl9c25wd4KLkpGMhX13dHl/homPjomEfnl3en+FioyLh4N+e3t+goeLi4mFgn9+f4KFiIqJhoOBf4CCg4aIiIeEgoCAgoOFh4iHhYOBgIGChIaHhoWDgoGBgoSFhoaFhIOCgYKDhYWFhYSDgoKDhIWFhYSEg4KCg4SFhYWEhIODg4OEhIWFhISDg4ODhISEhISEg4ODg4SEhISEhIODg4OEhISDhISDg4SEhISDg4SDhISDhISDhIQ=",
  warning: "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdH6Jj4yAb11UV2FvfomTlI6BeWthXmZzgYuVlI+DdWlhYmx4hZCXlZCHe3FpaXF7hpGWlI+Ie3NtcHh/iZKVko6Gfnd0eH6FjJKRjYeDfXl4fIKIjpCNioWAe3p8gIaLjoyJhYF9e36ChomMi4iEgH5+gIOHi4qIhYKAfn+Cg4eJiIaEgYB+gIGEhoeHhYOBf4CAgYSGhoWEg4GAgIGDhIaFhISCgYGBgoSEhYWEg4KBgYKDhIWFhISDgoKCg4OEhYSEg4OCgoKDg4SFhISDg4KCg4OEhISEg4OCg4ODhISEhIODg4ODg4SEhISDg4ODg4OEhISDg4ODg4ODhISDg4ODg4ODhIQ=",
  info: "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdHyIjYuBcWFXXGZyf4qSk46CdWlhYm54hI6UlI6Ed2xkZW14hI6UlI6Ed2xkZW14hI6UlI6Ed2xjZW13hI6Uk46EdmtkZW14g46UlI6Ed2xlZW13hI6UlI6EdmtlZW14hI6UlI6EdmtlZW14hI6UlI6EdmtlZW14hI6UlI6EdmtlZW14hI6UlI6EdmtlZW14hI6UlI6EdmtlZW14hI6UlI6EdmtlZW14hI6UlI6EdmtlZW14hI6UlI6EdmtlZW14hI6UlI6EdmtlZQ=="
}

// 播放音效
function playSound(type: NotifyType) {
  if (typeof window === "undefined") return
  
  try {
    const audio = new Audio(sounds[type])
    audio.volume = 0.3
    audio.play().catch(() => {
      // 忽略自动播放限制错误
    })
  } catch {
    // 忽略音效播放错误
  }
}

// 获取 toast variant
function getVariant(type: NotifyType): "default" | "destructive" {
  return type === "error" ? "destructive" : "default"
}

export function notify({
  title,
  description,
  type = "info",
  sound = true,
  duration = 3000,
}: NotifyOptions) {
  // 播放音效
  if (sound) {
    playSound(type)
  }

  // 显示 toast
  const { dismiss } = toast({
    title,
    description,
    variant: getVariant(type),
  })

  // 自动关闭
  if (duration > 0) {
    setTimeout(() => {
      dismiss()
    }, duration)
  }

  return { dismiss }
}

// 快捷方法
export const notifySuccess = (title: string, description?: string) =>
  notify({ title, description, type: "success" })

export const notifyError = (title: string, description?: string) =>
  notify({ title, description, type: "error" })

export const notifyWarning = (title: string, description?: string) =>
  notify({ title, description, type: "warning" })

export const notifyInfo = (title: string, description?: string) =>
  notify({ title, description, type: "info" })
