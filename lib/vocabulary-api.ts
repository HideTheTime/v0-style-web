import { getPythonApiBaseUrl } from "@/lib/system-api"
import type { VocabCard } from "@/lib/vocabulary-storage"

function vocabularyUrl(path = "") {
  const base = getPythonApiBaseUrl()
  return `${base}/api/vocabulary${path}`
}

export async function fetchVocabularyCards(): Promise<VocabCard[]> {
  const res = await fetch(vocabularyUrl(), {
    headers: { Accept: "application/json" },
    cache: "no-store",
  })
  if (!res.ok) {
    throw new Error(`单词列表请求失败: HTTP ${res.status}`)
  }
  return res.json() as Promise<VocabCard[]>
}

export async function createVocabularyCard(input: {
  word: string
  meaning: string
  example?: string
}): Promise<VocabCard> {
  const res = await fetch(vocabularyUrl(), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      word: input.word,
      meaning: input.meaning,
      example: input.example,
    }),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || `添加失败: HTTP ${res.status}`)
  }
  return res.json() as Promise<VocabCard>
}

export async function deleteVocabularyCard(id: string): Promise<void> {
  const res = await fetch(vocabularyUrl(`/${encodeURIComponent(id)}`), {
    method: "DELETE",
    headers: { Accept: "application/json" },
  })
  if (!res.ok) {
    throw new Error(`删除失败: HTTP ${res.status}`)
  }
}
