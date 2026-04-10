"use client"

import Link from "next/link"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { motion } from "framer-motion"
import { Volume2 } from "lucide-react"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Button } from "@/components/ui/button"
import {
  CANDY,
  candyForCardId,
  matchesWord,
  type VocabCard,
} from "@/lib/vocabulary-storage"
import { fetchVocabularyCards } from "@/lib/vocabulary-api"
import { speakEnglishWord, stopSpeaking } from "@/lib/speak-english"

export default function WordsPracticePage() {
  const [cards, setCards] = useState<VocabCard[]>([])
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState("")
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetchVocabularyCards()
      .then((list) => {
        if (!cancelled) {
          setCards(list)
          setLoadError(null)
        }
      })
      .catch((e: Error) => {
        if (!cancelled) setLoadError(e.message ?? "加载失败")
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    setIndex((i) => {
      if (cards.length === 0) return 0
      return Math.min(i, cards.length - 1)
    })
  }, [cards.length])

  const total = cards.length
  const current = total > 0 ? cards[Math.min(index, total - 1)] : null

  const goNext = useCallback(() => {
    if (total <= 0) return
    setIndex((i) => (i + 1) % total)
  }, [total])

  const goPrev = useCallback(() => {
    if (total <= 0) return
    setIndex((i) => (i - 1 + total) % total)
  }, [total])

  useEffect(() => {
    setAnswer("")
    const t = requestAnimationFrame(() => inputRef.current?.focus())
    return () => cancelAnimationFrame(t)
  }, [current?.id])

  useEffect(() => {
    if (!current) return
    const word = current.word
    stopSpeaking()
    const id = window.setTimeout(() => speakEnglishWord(word), 120)
    return () => {
      clearTimeout(id)
      stopSpeaking()
    }
  }, [current?.id])

  const target = current?.word ?? ""
  const chars = useMemo(() => Array.from(target), [target])
  const wordCandy = useMemo(
    () => (current ? candyForCardId(current.id) : CANDY[0]),
    [current],
  )

  const onAnswerChange = (raw: string) => {
    if (!current) return
    const next = raw.slice(0, current.word.length)
    setAnswer(next)
    if (next.length === current.word.length && matchesWord(next, current.word)) {
      window.setTimeout(() => {
        setAnswer("")
        setIndex((i) => (i + 1) % Math.max(total, 1))
      }, 420)
    }
  }

  const replay = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (current) speakEnglishWord(current.word)
  }

  return (
    <DashboardLayout>
      <div
        className="relative flex min-h-screen flex-col border-l border-border/30 bg-background"
        onClick={() => inputRef.current?.focus()}
      >
        <header className="flex shrink-0 items-center justify-between px-6 py-6">
          <h1 className="text-xs font-medium tracking-[0.2em] text-muted-foreground">背单词</h1>
          <div className="flex items-center gap-2">
            {current ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground"
                onClick={replay}
                aria-label="再听一遍发音"
              >
                <Volume2 className="h-4 w-4" />
              </Button>
            ) : null}
            {total > 0 ? (
              <span className="font-mono text-[11px] tabular-nums text-muted-foreground/60">
                {index + 1} / {total}
              </span>
            ) : null}
          </div>
        </header>

        <div className="flex min-h-0 flex-1 flex-col px-6 pb-12 pt-2">
          {loadError ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 text-center">
              <p className="max-w-md text-sm text-muted-foreground">{loadError}</p>
              <p className="text-xs text-muted-foreground/70">
                请确认 Python 后端已启动（默认{" "}
                <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px]">
                  127.0.0.1:8000
                </code>
                ）
              </p>
              <button
                type="button"
                className="text-xs underline underline-offset-4"
                onClick={(e) => {
                  e.stopPropagation()
                  setLoading(true)
                  setLoadError(null)
                  fetchVocabularyCards()
                    .then(setCards)
                    .catch((err: Error) => setLoadError(err.message ?? "加载失败"))
                    .finally(() => setLoading(false))
                }}
              >
                重试
              </button>
            </div>
          ) : loading ? (
            <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
              加载中…
            </div>
          ) : current ? (
            <div className="flex w-full flex-1 flex-col items-center justify-center">
              <div className="flex w-full max-w-3xl flex-col items-center">
                <div className="relative w-full min-h-[4.5rem] max-w-2xl">
                  <div className="pointer-events-none flex min-h-[4.5rem] flex-wrap items-center justify-center gap-x-1 gap-y-2 sm:gap-x-1.5">
                    {chars.map((ch, i) => {
                      const typed = answer[i]
                      const ok =
                        typed !== undefined &&
                        typed.toLowerCase() === ch.toLowerCase()
                      const wrong =
                        typed !== undefined &&
                        typed.toLowerCase() !== ch.toLowerCase()
                      const displayChar = ch === " " ? "\u00a0" : ch

                      return (
                        <motion.span
                          key={`${current.id}-${i}`}
                          className="inline-flex min-w-[0.5em] select-none items-center justify-center font-mono text-3xl leading-none sm:text-4xl"
                          initial={false}
                          animate={{
                            scale: ok ? 1.14 : 1,
                          }}
                          transition={{ type: "spring", stiffness: 380, damping: 22 }}
                        >
                          <span
                            className={
                              ok
                                ? "font-semibold"
                                : wrong
                                  ? "text-destructive/75 underline decoration-destructive/50 underline-offset-4"
                                  : "text-muted-foreground/40"
                            }
                            style={ok ? { color: wordCandy } : undefined}
                          >
                            {displayChar}
                          </span>
                        </motion.span>
                      )
                    })}
                  </div>
                  <input
                    ref={inputRef}
                    type="text"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    autoComplete="off"
                    aria-label="输入单词拼写"
                    className="absolute inset-0 z-10 cursor-text opacity-0"
                    value={answer}
                    onChange={(e) => onAnswerChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        e.preventDefault()
                        setAnswer("")
                      }
                      if (e.key === "Enter" && e.altKey) {
                        e.preventDefault()
                        goNext()
                      }
                      if (e.key === "Enter" && e.shiftKey) {
                        e.preventDefault()
                        goPrev()
                      }
                    }}
                  />
                </div>

                <p className="mt-10 max-w-lg text-center text-[15px] leading-relaxed text-muted-foreground/85 sm:text-base">
                  {current.meaning}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
              <p className="text-sm text-muted-foreground">暂无单词</p>
              <Link
                href="/words/manage"
                className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
                onClick={(e) => e.stopPropagation()}
              >
                前往「单词 → 管理」添加
              </Link>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}
