"use client"

import React, { useState, useRef, useEffect, memo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Send, Zap, Loader2, MessageCircle, Bot, AlertTriangle, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { AiMarkdown } from "@/components/ai/ai-chat-bubble"

interface Message {
  id: string
  role: "user" | "system" | "aggregator"
  content: string
  timestamp: number
  models?: Record<string, ModelResponse>
}

interface ModelResponse {
  status: "thinking" | "done" | "error"
  content: string
}

const MODEL_COLORS: Record<string, string> = {
  "minimax2.5": "border-blue-500/50 bg-blue-500/10 text-blue-500",
  "glm5.0": "border-purple-500/50 bg-purple-500/10 text-purple-500",
  "gemini-3-flash": "border-amber-500/50 bg-amber-500/10 text-amber-500",
  "gemini-3.1-flash-lite": "border-emerald-500/50 bg-emerald-500/10 text-emerald-500",
}

function MultiAgentBubble({ message }: { message: Message }) {
  if (message.role === "user") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex w-full justify-end mb-4"
      >
        <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-pink-500/10 border-2 border-pink-500/30 p-4">
          <AiMarkdown content={message.content} />
        </div>
      </motion.div>
    )
  }

  if (message.role === "system") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex w-full justify-center mb-4"
      >
        <div className="px-4 py-1.5 rounded-full bg-muted/50 border border-border text-xs font-mono text-muted-foreground flex items-center gap-2">
          <Zap className="w-3 h-3" />
          {message.content}
        </div>
      </motion.div>
    )
  }

  // Aggregator / Multi-Model view
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex w-full justify-start mb-6"
    >
      <div className="w-full max-w-[95%] space-y-4">
        {/* Model Parallel Responses */}
        {message.models && Object.keys(message.models).length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(message.models).map(([modelId, data]) => (
              <div
                key={modelId}
                className={`rounded-xl border-2 p-3 ${MODEL_COLORS[modelId] || "border-gray-500/50 bg-gray-500/10 text-gray-500"}`}
              >
                <div className="flex items-center justify-between mb-2 pb-2 border-b border-current/20">
                  <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <Bot className="w-3.5 h-3.5" />
                    {modelId}
                  </span>
                  {data.status === "thinking" && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {data.status === "done" && <CheckCircle2 className="w-3.5 h-3.5" />}
                  {data.status === "error" && <AlertTriangle className="w-3.5 h-3.5" />}
                </div>
                <div className="text-sm text-foreground prose-sm max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
                  {data.content ? <AiMarkdown content={data.content} /> : <span className="opacity-50 italic">Waiting for response...</span>}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Aggregated Final Conclusion */}
        {message.content && (
          <div className="rounded-xl border-2 border-pink-500/30 bg-background/50 p-4 shadow-lg">
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-border">
              <Zap className="w-4 h-4 text-pink-500" />
              <h3 className="font-bold text-sm tracking-wide text-foreground">聚合共识结论</h3>
            </div>
            <div className="text-sm">
              <AiMarkdown content={message.content} />
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default function ClawAIPage() {
  const [mounted, setMounted] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "system",
      content: "ClawAI 多模型并发讨论组已就绪 (8317 网关)",
      timestamp: 0,
    }
  ])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const ws = useRef<WebSocket | null>(null)

  useEffect(() => {
    setMounted(true)
    inputRef.current?.focus()

    const connectWS = () => {
      const socket = new WebSocket("ws://127.0.0.1:8000/api/clawai/ws")

      socket.onmessage = (event) => {
        try {
          const resp = JSON.parse(event.data)

          setMessages(prev => {
            const updated = [...prev]
            let lastMsg = updated[updated.length - 1]

            // If we get an event but last message is a user message or system message, create a new aggregator message
            if (!lastMsg || lastMsg.role === "user" || lastMsg.role === "system") {
              lastMsg = {
                id: Date.now().toString(),
                role: "aggregator",
                content: "",
                timestamp: Date.now(),
                models: {}
              }
              updated.push(lastMsg)
            }

            if (!lastMsg.models) lastMsg.models = {}

            switch (resp.type) {
              case "system":
                updated.push({
                  id: Date.now().toString() + Math.random(),
                  role: "system",
                  content: resp.data.message || "System event",
                  timestamp: Date.now()
                })
                break
              case "model_start":
                lastMsg.models[resp.data.model] = { status: "thinking", content: "" }
                break
              case "model_chunk":
                if (!lastMsg.models[resp.data.model]) {
                  lastMsg.models[resp.data.model] = { status: "thinking", content: "" }
                }
                lastMsg.models[resp.data.model].content += resp.data.chunk
                break
              case "model_done":
                if (lastMsg.models[resp.data.model]) {
                  lastMsg.models[resp.data.model].status = "done"
                }
                break
              case "model_error":
                if (lastMsg.models[resp.data.model]) {
                  lastMsg.models[resp.data.model].status = "error"
                  lastMsg.models[resp.data.model].content += `\n\n**Error**: ${resp.data.error}`
                }
                break
              case "aggregator_start":
                setIsLoading(true) // Still loading final summary
                break
              case "aggregator_chunk":
                lastMsg.content += resp.data.chunk
                break
              case "aggregator_done":
                setIsLoading(false)
                break
              case "error":
                updated.push({
                  id: Date.now().toString() + Math.random(),
                  role: "system",
                  content: `Error: ${resp.data.message}`,
                  timestamp: Date.now()
                })
                setIsLoading(false)
                break
            }
            return updated
          })
        } catch (e) {
          console.error("Failed to parse WS message", e)
        }
      }

      socket.onopen = () => console.log("ClawAI WS Connected")
      socket.onclose = () => {
        console.warn("ClawAI WS Disconnected")
        setIsLoading(false)
      }
      ws.current = socket
    }

    connectWS()
    return () => {
      if (ws.current?.readyState === WebSocket.OPEN) ws.current.close()
    }
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSend = () => {
    if (!input.trim() || isLoading) return
    if (!ws.current || ws.current.readyState !== WebSocket.OPEN) {
       setMessages(prev => [...prev, {
          id: Date.now().toString(),
          role: "system",
          content: "WebSocket connection lost. Please refresh.",
          timestamp: Date.now()
       }])
       return
    }

    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: Date.now()
    }])

    setIsLoading(true)
    ws.current.send(JSON.stringify({ prompt: input }))
    setInput("")

    if (inputRef.current) {
      inputRef.current.style.height = '44px'
    }
  }

  return (
    <DashboardLayout>
      <div className="flex h-screen w-full flex-col bg-background relative overflow-hidden border-l border-border/30">
        <div className="flex items-center gap-3 border-b border-border/50 bg-card/30 p-4 backdrop-blur-md z-10 w-full relative">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-pink-500/10 border-2 border-pink-500/30">
            <Bot className="h-5 w-5 text-pink-400" />
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-wide text-foreground flex items-center gap-2">
              ClawAI 团队讨论
              {isLoading && <span className="flex h-2 w-2 rounded-full bg-pink-400 animate-pulse" />}
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">多模型并发讨论 (Minimax, GLM, Gemini) · 8317 网关</p>
          </div>
        </div>

        <div className="flex-1 w-full relative z-0 overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(236,72,153,0.03)_1px,transparent_1px)] bg-[size:100%_4px] pointer-events-none" />
          <ScrollArea className="h-full w-full p-4 lg:p-8">
            <div className="max-w-5xl mx-auto flex flex-col gap-6 pb-20">
              <AnimatePresence initial={false}>
                {messages.map((m, i) => (
                  <MultiAgentBubble key={m.id || i} message={m} />
                ))}
              </AnimatePresence>
              <div ref={bottomRef} className="h-4" />
            </div>
          </ScrollArea>
        </div>

        <div className="w-full border-t border-border/50 bg-card/60 backdrop-blur-xl p-4 flex justify-center pb-8 lg:pb-6 z-10 relative">
          <div className="flex w-full max-w-4xl relative shadow-lg items-end gap-2">
            <textarea
              ref={inputRef}
              className="flex min-h-[44px] max-h-[200px] w-full rounded-xl border-2 border-border bg-background px-4 py-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500/30 focus-visible:border-pink-500 resize-none font-mono transition-all"
              placeholder="向 ClawAI 团队提问，他们将进行多轮讨论..."
              rows={1}
              value={input}
              onChange={(e) => {
                setInput(e.target.value)
                e.target.style.height = 'auto'
                e.target.style.height = e.target.scrollHeight + 'px'
              }}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing || e.keyCode === 229) return
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSend()
                }
              }}
              disabled={isLoading}
            />
            <Button disabled={isLoading || !input.trim()} onClick={handleSend} size="icon" className="h-11 w-11 shrink-0 rounded-xl bg-pink-600 hover:bg-pink-500 text-white">
              {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5 ml-1" />}
            </Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
