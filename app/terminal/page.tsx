"use client"

import { useState, useRef, useEffect } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { 
  Terminal as TerminalIcon,
  Trash2,
  Download,
  Maximize2,
  Minimize2,
  Copy,
  Check
} from "lucide-react"

interface LogEntry {
  id: string
  timestamp: string
  type: "input" | "output" | "error" | "system"
  content: string
}

const initialLogs: LogEntry[] = [
  { id: "1", timestamp: "18:30:01", type: "system", content: "Bot Console Terminal v1.0.0" },
  { id: "2", timestamp: "18:30:01", type: "system", content: "Type 'help' for available commands" },
  { id: "3", timestamp: "18:30:05", type: "input", content: "$ status" },
  { id: "4", timestamp: "18:30:05", type: "output", content: "All systems operational. 3 bots running." },
  { id: "5", timestamp: "18:32:10", type: "input", content: "$ bot list" },
  { id: "6", timestamp: "18:32:10", type: "output", content: "ID          NAME              STATUS    UPTIME" },
  { id: "7", timestamp: "18:32:10", type: "output", content: "bot_1       Grid Trading      running   2d 14h" },
  { id: "8", timestamp: "18:32:10", type: "output", content: "bot_2       DCA Strategy      running   5d 3h" },
  { id: "9", timestamp: "18:32:10", type: "output", content: "bot_3       Arbitrage         stopped   -" },
  { id: "10", timestamp: "18:35:22", type: "input", content: "$ logs bot_1 --tail 5" },
  { id: "11", timestamp: "18:35:22", type: "output", content: "[INFO] 18:35:20 - Order placed: BTC/USDT BUY @ 42150.00" },
  { id: "12", timestamp: "18:35:22", type: "output", content: "[INFO] 18:35:18 - Grid level triggered: L3" },
  { id: "13", timestamp: "18:35:22", type: "output", content: "[INFO] 18:35:15 - Price update: 42148.50" },
]

const commands = [
  { cmd: "help", desc: "显示所有可用命令" },
  { cmd: "status", desc: "显示系统状态" },
  { cmd: "bot list", desc: "列出所有机器人" },
  { cmd: "bot start <id>", desc: "启动指定机器人" },
  { cmd: "bot stop <id>", desc: "停止指定机器人" },
  { cmd: "bot restart <id>", desc: "重启指定机器人" },
  { cmd: "logs <bot_id>", desc: "查看机器人日志" },
  { cmd: "config get <key>", desc: "获取配置项" },
  { cmd: "config set <key> <value>", desc: "设置配置项" },
  { cmd: "clear", desc: "清空终端" },
]

const bots = [
  { id: "all", name: "全部" },
  { id: "bot_1", name: "Grid Trading" },
  { id: "bot_2", name: "DCA Strategy" },
  { id: "bot_3", name: "Arbitrage" },
]

export default function TerminalPage() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [logs, setLogs] = useState<LogEntry[]>(initialLogs)
  const [input, setInput] = useState("")
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [selectedBot, setSelectedBot] = useState("all")
  const [copied, setCopied] = useState(false)
  const terminalRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight
    }
  }, [logs])

  const handleCommand = (cmd: string) => {
    const timestamp = new Date().toLocaleTimeString("zh-CN", { hour12: false })
    const newLogs: LogEntry[] = [
      ...logs,
      { id: Date.now().toString(), timestamp, type: "input", content: `$ ${cmd}` }
    ]

    if (cmd === "clear") {
      setLogs([])
      setInput("")
      return
    }

    if (cmd === "help") {
      commands.forEach((c, i) => {
        newLogs.push({
          id: `${Date.now()}_${i}`,
          timestamp,
          type: "output",
          content: `  ${c.cmd.padEnd(25)} ${c.desc}`
        })
      })
    } else if (cmd === "status") {
      newLogs.push({
        id: `${Date.now()}_status`,
        timestamp,
        type: "output",
        content: "System: OK | Bots: 2/3 running | CPU: 12% | Memory: 45%"
      })
    } else if (cmd.startsWith("bot ")) {
      const subCmd = cmd.slice(4)
      if (subCmd.startsWith("start ") || subCmd.startsWith("stop ") || subCmd.startsWith("restart ")) {
        const [action, botId] = subCmd.split(" ")
        newLogs.push({
          id: `${Date.now()}_bot`,
          timestamp,
          type: "output",
          content: `Bot ${botId} ${action} command sent.`
        })
      } else {
        newLogs.push({
          id: `${Date.now()}_err`,
          timestamp,
          type: "error",
          content: `Unknown bot command: ${subCmd}`
        })
      }
    } else {
      newLogs.push({
        id: `${Date.now()}_err`,
        timestamp,
        type: "error",
        content: `Command not found: ${cmd}. Type 'help' for available commands.`
      })
    }

    setLogs(newLogs)
    setInput("")
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && input.trim()) {
      handleCommand(input.trim())
    }
  }

  const copyLogs = () => {
    const text = logs.map(l => `[${l.timestamp}] ${l.content}`).join("\n")
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const downloadLogs = () => {
    const text = logs.map(l => `[${l.timestamp}] ${l.content}`).join("\n")
    const blob = new Blob([text], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `terminal-logs-${new Date().toISOString().slice(0, 10)}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      
      <main className={`flex-1 transition-all ${sidebarCollapsed ? "ml-16" : "ml-60"}`}>
        <div className={`p-8 ${isFullscreen ? "fixed inset-0 z-50 bg-background p-4" : ""}`}>
          {!isFullscreen && (
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h1 className="text-xl font-medium">终端</h1>
                <p className="text-sm text-muted-foreground">命令行界面</p>
              </div>
              <div className="flex items-center gap-2">
                <Select value={selectedBot} onValueChange={setSelectedBot}>
                  <SelectTrigger className="w-40 h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {bots.map((bot) => (
                      <SelectItem key={bot.id} value={bot.id}>{bot.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          <Card className={`border-border overflow-hidden ${isFullscreen ? "h-full" : ""}`}>
            <div className="flex items-center justify-between border-b border-border bg-secondary/30 px-4 py-2">
              <div className="flex items-center gap-2">
                <TerminalIcon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Terminal</span>
                <Badge variant="outline" className="text-[10px] h-5">
                  {selectedBot === "all" ? "All Bots" : selectedBot}
                </Badge>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={copyLogs}>
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={downloadLogs}>
                  <Download className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setLogs([])}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setIsFullscreen(!isFullscreen)}>
                  {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                </Button>
              </div>
            </div>

            <div 
              ref={terminalRef}
              className={`bg-[#0a0a0a] text-[#e0e0e0] font-mono text-sm p-4 overflow-auto ${
                isFullscreen ? "h-[calc(100%-88px)]" : "h-[500px]"
              }`}
              onClick={() => inputRef.current?.focus()}
            >
              {logs.map((log) => (
                <div key={log.id} className="leading-6">
                  <span className="text-[#666] select-none">[{log.timestamp}] </span>
                  <span className={
                    log.type === "input" ? "text-[#7ec8e3]" :
                    log.type === "error" ? "text-[#e57373]" :
                    log.type === "system" ? "text-[#81c784]" :
                    "text-[#e0e0e0]"
                  }>
                    {log.content}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 border-t border-border bg-[#0a0a0a] px-4 py-3">
              <span className="text-[#7ec8e3] font-mono text-sm">$</span>
              <Input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="输入命令..."
                className="flex-1 h-8 border-0 bg-transparent text-[#e0e0e0] font-mono text-sm placeholder:text-[#666] focus-visible:ring-0 focus-visible:ring-offset-0"
              />
            </div>
          </Card>

          {!isFullscreen && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="border-border p-4">
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">常用命令</p>
                <div className="space-y-1">
                  {commands.slice(0, 4).map((c) => (
                    <button
                      key={c.cmd}
                      onClick={() => { setInput(c.cmd); inputRef.current?.focus() }}
                      className="block w-full text-left text-sm font-mono text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {c.cmd}
                    </button>
                  ))}
                </div>
              </Card>
              <Card className="border-border p-4">
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">机器人命令</p>
                <div className="space-y-1">
                  {commands.slice(4, 8).map((c) => (
                    <button
                      key={c.cmd}
                      onClick={() => { setInput(c.cmd.split(" ")[0] + " " + c.cmd.split(" ")[1] + " "); inputRef.current?.focus() }}
                      className="block w-full text-left text-sm font-mono text-muted-foreground hover:text-foreground transition-colors truncate"
                    >
                      {c.cmd}
                    </button>
                  ))}
                </div>
              </Card>
              <Card className="border-border p-4 sm:col-span-2">
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">快捷键</p>
                <div className="flex flex-wrap gap-3 text-sm">
                  <div className="flex items-center gap-2">
                    <kbd className="px-1.5 py-0.5 bg-secondary rounded text-xs">Enter</kbd>
                    <span className="text-muted-foreground">执行</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <kbd className="px-1.5 py-0.5 bg-secondary rounded text-xs">Ctrl+L</kbd>
                    <span className="text-muted-foreground">清屏</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <kbd className="px-1.5 py-0.5 bg-secondary rounded text-xs">↑/↓</kbd>
                    <span className="text-muted-foreground">历史</span>
                  </div>
                </div>
              </Card>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
