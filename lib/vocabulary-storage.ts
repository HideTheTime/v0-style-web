/** 单词卡片类型与背诵辅助（数据来自 Python API + SQLite） */

export type VocabCard = {
  id: string
  word: string
  meaning: string
  example?: string
  createdAt: number
}

export const CANDY = ["#F472B6", "#60A5FA", "#A78BFA", "#4ADE80", "#FB923C", "#38BDF8"] as const

export function candyForCardId(id: string): string {
  let h = 0
  for (let i = 0; i < id.length; i++) {
    h = (Math.imul(31, h) + id.charCodeAt(i)) >>> 0
  }
  return CANDY[h % CANDY.length]
}

export function matchesWord(typed: string, target: string) {
  if (typed.length !== target.length) return false
  for (let i = 0; i < target.length; i++) {
    if (typed[i].toLowerCase() !== target[i].toLowerCase()) return false
  }
  return true
}
