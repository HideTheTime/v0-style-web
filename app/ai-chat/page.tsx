"use client"

import React, { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"

import { Bot, Cpu, Send, Zap, Loader2, ShieldAlert, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"

interface Message {
  id: string
  role: "user" | "ai"
  content: string
  timestamp: number
}

export default function AiChatPage() {
  const [mounted, setMounted] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "ai",
      content: "您好！我是您的 USDC 架构合约交易助手。\n我可以为您查询余额、启动或停止网格机器人的运行，也可以直接执行下单操作。有指令随时下达！",
      timestamp: 0,
    }
  ])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  // 自动滚动到底部
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isLoading])

  const ws = useRef<WebSocket | null>(null)

  useEffect(() => {
    setMounted(true)
    let reconnectTimer: NodeJS.Timeout
    
    const connectWS = () => {
      // 页面加载或重连时建立 WS 连接
      const socket = new WebSocket("ws://127.0.0.1:8000/api/ai/ws-chat")
      
      socket.onmessage = (event) => {
        const resp = JSON.parse(event.data)
        setIsLoading(false) // 只要拿到任何存活信号就撤掉大Loader
        
        if (resp.type === "system") {
          setMessages(prev => [...prev, {
            id: Date.now().toString(),
            role: "ai",
            content: `_${resp.text}_`,
            timestamp: Date.now()
          }])
        } else if (resp.type === "thought") {
          // 将中间的思考过程作为特殊气泡追加入数组
          setMessages(prev => [...prev, {
            id: Date.now().toString() + Math.random(),
            role: "ai",
            content: `**[核心智库推演中...]**\n\n> ${resp.text}`,
            timestamp: Date.now()
          }])
        } else if (resp.type === "finish") {
          setMessages(prev => [...prev, {
            id: Date.now().toString(),
            role: "ai",
            content: resp.text,
            timestamp: Date.now()
          }])
        } else if (resp.type === "error") {
          setMessages(prev => [...prev, {
            id: Date.now().toString(),
            role: "ai",
            content: `**[核心断开]** 内部出错：${resp.text}`,
            timestamp: Date.now()
          }])
        }
      }

      socket.onopen = () => {
        console.log("WebSocket 信道建立成功")
      }

      socket.onclose = () => {
        console.warn("WS 断开，将在 3 秒后自动重连...")
        reconnectTimer = setTimeout(() => {
          connectWS()
        }, 3000)
      }

      ws.current = socket
    }

    connectWS()

    return () => {
      clearTimeout(reconnectTimer)
      if (ws.current) {
        ws.current.onclose = null // 防止因为组件卸载而触发无线重连死循环
        if (ws.current.readyState === WebSocket.OPEN) {
          ws.current.close()
        }
      }
    }
  }, [])

  const clearMemory = async () => {
    try {
      await fetch("http://127.0.0.1:8000/api/ai/memory/clear", { method: "DELETE" })
      setMessages([{
        id: "welcome",
        role: "ai",
        content: "记忆已清除！我是全新的状态。有什么可以帮您的？",
        timestamp: Date.now()
      }])
    } catch {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: "ai",
        content: "**[错误]** 清除记忆失败，后端可能未响应。",
        timestamp: Date.now()
      }])
    }
  }

  const handleSend = (customPrompt?: string) => {
    const textToSend = customPrompt ?? input
    if (!textToSend.trim() && !customPrompt) return
    if (!ws.current || ws.current.readyState !== WebSocket.OPEN) {
       setMessages(prev => [...prev, {
          id: Date.now().toString(),
          role: "ai",
          content: `**[严重错误]** 本地 WebSocket 信道已断开断连。请刷新网页。`,
          timestamp: Date.now()
       }])
       return
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: textToSend,
      timestamp: Date.now()
    }

    setMessages(prev => [...prev, userMessage])
    if (!customPrompt) setInput("")
    setIsLoading(true)
    
    // 通过信道发射给后端
    ws.current.send(textToSend)
  }

  // Markdown 渲染组件
  const MarkdownRenderer = ({ content }: { content: string }) => (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        h1: ({ children }) => <h1 className="text-lg font-bold text-foreground mt-3 mb-2">{children}</h1>,
        h2: ({ children }) => <h2 className="text-base font-bold text-foreground mt-3 mb-1.5">{children}</h2>,
        h3: ({ children }) => <h3 className="text-sm font-bold text-foreground mt-2 mb-1">{children}</h3>,
        p: ({ children }) => <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>,
        strong: ({ children }) => <strong className="text-foreground dark:text-white font-bold tracking-wide drop-shadow-sm">{children}</strong>,
        em: ({ children }) => <em className="text-muted-foreground/90 italic">{children}</em>,
        ul: ({ children }) => <ul className="list-disc list-inside mb-2 space-y-0.5">{children}</ul>,
        ol: ({ children }) => <ol className="list-decimal list-inside mb-2 space-y-0.5">{children}</ol>,
        li: ({ children }) => <li className="leading-relaxed">{children}</li>,
        blockquote: ({ children }) => <blockquote className="border-l-[3px] border-amber-500/50 bg-amber-500/5 dark:bg-amber-500/10 px-4 py-2 rounded-r-md my-3 text-foreground/80 dark:text-foreground/90 font-mono text-xs">{children}</blockquote>,
        code: ({ children, className }) => {
          const isBlock = className?.includes("language-")
          return isBlock
            ? <pre className="bg-background/80 dark:bg-black/40 rounded-lg p-3 my-2 overflow-x-auto border border-border/50"><code className="text-xs font-mono text-amber-300">{children}</code></pre>
            : <code className="bg-muted/60 px-1.5 py-0.5 rounded text-xs font-mono text-amber-600 dark:text-amber-300">{children}</code>
        },
        table: ({ children }) => <div className="overflow-x-auto my-2"><table className="w-full text-xs border-collapse border border-border/40">{children}</table></div>,
        th: ({ children }) => <th className="border border-border/40 bg-muted/40 px-2 py-1 text-left font-semibold">{children}</th>,
        td: ({ children }) => <td className="border border-border/40 px-2 py-1">{children}</td>,
        hr: () => <hr className="border-border/30 my-3" />,
        a: ({ href, children }) => <a href={href} className="text-cyan-500 underline underline-offset-2 hover:text-cyan-400" target="_blank" rel="noreferrer">{children}</a>,
      }}
    >
      {content}
    </ReactMarkdown>
  )

  return (
    <DashboardLayout>
      <div className="flex h-screen w-full flex-col bg-background relative overflow-hidden border-l border-border/30">
      {/* 顶部标题 */}
      <div className="flex items-center gap-3 border-b border-border/50 bg-card/30 p-4 backdrop-blur-md z-10 w-full relative">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/10 border border-cyan-500/30">
          <Cpu className="h-5 w-5 text-cyan-400" />
        </div>
        <div>
          <h1 className="text-sm font-semibold tracking-wide text-foreground flex items-center gap-2">
            AI 风控控制台 
            <span className="flex h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">Nvidia NIM · CrewAI Mutli-Agent 实时介入</p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <Button 
            onClick={clearMemory}
            disabled={isLoading}
            size="sm"
            variant="outline" 
            className="border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-300 h-8 text-xs font-mono"
          >
            <Trash2 className="w-3.5 h-3.5 mr-1.5" />
            清除记忆
          </Button>
          <Button 
            onClick={() => handleSend("马上对目前的整个账户余额和网格部署做一次深度全面体检！重点排查穿仓风险！")}
            disabled={isLoading}
            size="sm" 
            className="bg-amber-500 hover:bg-amber-600 text-black font-semibold h-8 text-xs relative overflow-hidden group"
          >
            <ShieldAlert className="w-3.5 h-3.5 mr-1.5" />
            一键全面体检
            <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-[150%] skew-x-[30deg] group-hover:animate-[shimmer_1.5s_infinite]" />
          </Button>
        </div>
      </div>

      {/* 聊天区域 */}
      <div className="flex-1 w-full relative z-0 overflow-hidden">
        {/* 背景扫描线 */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.03)_1px,transparent_1px)] bg-[size:100%_4px] pointer-events-none" />
        
        <ScrollArea className="h-full w-full p-4 lg:p-8">
          <div className="max-w-4xl mx-auto flex flex-col gap-6 pb-20">
            <AnimatePresence initial={false}>
              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`flex flex-col w-full ${m.role === "user" ? "items-end" : "items-start"} group`}
                >
                  <div className={`p-4 max-w-[85%] rounded-2xl shadow-lg border relative ${
                    m.role === "user" 
                      ? "bg-gradient-to-tr from-cyan-600/20 to-cyan-400/10 border-cyan-500/30 text-cyan-950 dark:text-cyan-50 rounded-br-sm backdrop-blur-md shadow-[0_0_20px_rgba(6,182,212,0.15)]" 
                      : "bg-gradient-to-br from-card/90 to-muted/40 border-border/40 dark:border-white/10 text-foreground/90 rounded-tl-sm backdrop-blur-xl shadow-2xl dark:shadow-black/60"
                  }`}>
                    {/* Bot Icon Overlay */}
                    {m.role === "ai" && (
                      <div className="absolute -left-3 -top-3 w-8 h-8 rounded-full border border-border bg-background flex items-center justify-center">
                        <Bot className="w-4 h-4 text-amber-500" />
                      </div>
                    )}
                    
                    <div className="text-[13px] leading-relaxed tracking-wide font-mono prose-sm break-words overflow-x-hidden max-w-full">
                      <MarkdownRenderer content={m.content} />
                    </div>
                  </div>
                  
                  <span className={`text-[10px] text-muted-foreground/40 mt-1.5 font-mono px-1`}>
                    {mounted ? (m.timestamp === 0 ? new Date().toLocaleTimeString() : new Date(m.timestamp).toLocaleTimeString()) : null}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* 加载动画 */}
            {isLoading && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start max-w-[85%]"
              >
                <div className="bg-card/50 border border-border/40 rounded-2xl rounded-tl-sm p-4 relative backdrop-blur-sm">
                  <div className="absolute -left-3 -top-3 w-8 h-8 rounded-full border border-border bg-background flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.3)]">
                    <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    <span className="text-cyan-400 text-xs font-mono font-semibold truncate animate-pulse flex items-center gap-1">
                      <Zap className="w-3 h-3 fill-cyan-400" />
                      CrewAI Agents Orchestrating...
                    </span>
                    <div className="flex gap-1.5 mt-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-500/40 animate-bounce [animation-delay:-0.3s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-500/60 animate-bounce [animation-delay:-0.15s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-500/80 animate-bounce" />
                    </div>
                  </div>
                  
                </div>
              </motion.div>
            )}
            <div ref={bottomRef} className="h-4" />
          </div>
        </ScrollArea>
      </div>

      {/* 底部输入框 */}
      <div className="w-full border-t border-border/50 bg-card/60 backdrop-blur-xl p-4 flex justify-center pb-8 lg:pb-6 z-10 relative">
        <div className="flex w-full max-w-4xl relative shadow-[0_4px_30px_rgba(0,0,0,0.05)] dark:shadow-2xl items-end gap-2">
          <textarea
            className="flex min-h-[44px] max-h-[200px] w-full rounded-xl border border-border bg-background px-4 py-3 text-sm ring-offset-background placeholder:text-muted-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/30 focus-visible:border-cyan-500 disabled:cursor-not-allowed disabled:opacity-50 resize-none font-mono tracking-tight transition-all duration-300 shadow-sm"
            placeholder="指派新任务或提问 (例：测算如果大饼跌到 5万 爆仓的概率)..."
            rows={1}
            value={input}
            onChange={(e) => {
              setInput(e.target.value)
              e.target.style.height = 'auto'
              e.target.style.height = e.target.scrollHeight + 'px'
            }}
            onKeyDown={(e) => {
              // 防御中文输入法(IME)敲击 Enter 选择词条时的冲突
              if (e.nativeEvent.isComposing || e.keyCode === 229) return

              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSend()
              }
            }}
            disabled={isLoading}
          />
          <Button 
            disabled={isLoading || !input.trim()}
            onClick={() => handleSend()}
            size="icon"
            className="h-11 w-11 shrink-0 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white flex items-center justify-center transition-all duration-300 disabled:opacity-40 disabled:bg-cyan-600 shadow-sm"
          >
            {isLoading ? <Loader2 className="h-5 w-5 animate-spin text-white" /> : <Send className="h-5 w-5 ml-1 text-white" />}
          </Button>
        </div>
      </div>
      </div>
    </DashboardLayout>
  )
}
