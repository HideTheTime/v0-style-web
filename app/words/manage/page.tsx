"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Plus, Trash2 } from "lucide-react"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { VocabCard } from "@/lib/vocabulary-storage"
import {
  createVocabularyCard,
  deleteVocabularyCard,
  fetchVocabularyCards,
} from "@/lib/vocabulary-api"

export default function WordsManagePage() {
  const [cards, setCards] = useState<VocabCard[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [word, setWord] = useState("")
  const [meaning, setMeaning] = useState("")
  const [example, setExample] = useState("")
  const [saving, setSaving] = useState(false)

  const reload = () => {
    setLoading(true)
    setLoadError(null)
    fetchVocabularyCards()
      .then(setCards)
      .catch((e: Error) => setLoadError(e.message ?? "加载失败"))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    reload()
  }, [])

  const add = async (e: React.FormEvent) => {
    e.preventDefault()
    const w = word.trim()
    const m = meaning.trim()
    if (!w || !m) return
    setSubmitError(null)
    setSaving(true)
    try {
      const created = await createVocabularyCard({
        word: w,
        meaning: m,
        example: example.trim() || undefined,
      })
      setCards((prev) => [created, ...prev])
      setWord("")
      setMeaning("")
      setExample("")
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "添加失败")
    } finally {
      setSaving(false)
    }
  }

  const remove = async (id: string) => {
    try {
      await deleteVocabularyCard(id)
      setCards((prev) => prev.filter((c) => c.id !== id))
    } catch {
      setLoadError("删除失败，请重试")
    }
  }

  return (
    <DashboardLayout>
      <div className="flex min-h-screen flex-col border-l border-border/30 bg-background">
        <header className="flex shrink-0 items-baseline justify-between px-6 py-6">
          <div>
            <h1 className="text-xs font-medium tracking-[0.2em] text-muted-foreground">单词 · 管理</h1>
            <p className="mt-1 text-[11px] text-muted-foreground/60">
              <Link href="/words/practice" className="underline-offset-4 hover:underline">
                去背诵
              </Link>
            </p>
          </div>
          <span className="font-mono text-[11px] tabular-nums text-muted-foreground/50">
            {cards.length} 条
          </span>
        </header>

        <div className="flex-1 px-6 pb-16">
          {loadError ? (
            <div className="mx-auto max-w-xl py-8 text-center">
              <p className="text-sm text-muted-foreground">{loadError}</p>
              <button
                type="button"
                className="mt-3 text-xs underline underline-offset-4"
                onClick={reload}
              >
                重试
              </button>
            </div>
          ) : loading ? (
            <p className="mx-auto max-w-xl py-8 text-center text-sm text-muted-foreground">加载中…</p>
          ) : cards.length === 0 ? (
            <p className="mx-auto max-w-xl py-8 text-center text-sm text-muted-foreground">暂无词条，在下方添加</p>
          ) : null}
          {submitError ? (
            <p className="mx-auto mb-4 max-w-xl text-center text-xs text-destructive">{submitError}</p>
          ) : null}
          <ul className="mx-auto max-w-xl divide-y divide-border/50">
            {!loading && !loadError
              ? cards.map((c) => (
              <li
                key={c.id}
                className="flex gap-4 py-4 first:pt-0"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-sm text-foreground">{c.word}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{c.meaning}</p>
                  {c.example ? (
                    <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground/55">
                      {c.example}
                    </p>
                  ) : null}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                  onClick={() => remove(c.id)}
                  aria-label="删除"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </li>
                ))
              : null}
          </ul>
        </div>

        <footer className="shrink-0 border-t border-border/40 px-6 py-5">
          <form
            onSubmit={add}
            className="mx-auto flex max-w-xl flex-col gap-4"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                placeholder="单词"
                value={word}
                onChange={(e) => setWord(e.target.value)}
                className="h-9 border-0 border-b border-border/60 bg-transparent px-0 font-mono text-sm shadow-none focus-visible:ring-0"
              />
              <Input
                placeholder="释义"
                value={meaning}
                onChange={(e) => setMeaning(e.target.value)}
                className="h-9 border-0 border-b border-border/60 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0"
              />
            </div>
            <Input
              placeholder="例句（可选）"
              value={example}
              onChange={(e) => setExample(e.target.value)}
              className="h-9 border-0 border-b border-border/60 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0"
            />
            <Button
              type="submit"
              size="sm"
              variant="ghost"
              disabled={!word.trim() || !meaning.trim() || saving || !!loadError}
              className="w-fit gap-1 self-start text-muted-foreground"
            >
              <Plus className="h-3.5 w-3.5" />
              添加
            </Button>
          </form>
        </footer>
      </div>
    </DashboardLayout>
  )
}
