"use client"

import { useMemo, useState } from "react"
import { motion } from "framer-motion"
import { HDNodeWallet, Wallet } from "ethers"
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Network,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { notifyError, notifySuccess } from "@/hooks/use-notify"
import { cn } from "@/lib/utils"

type NetworkPreset = {
  id: string
  label: string
  chainId: number
  symbol: string
  accent: string
}

type GeneratedWallet = {
  address: string
  privateKey: string
  mnemonic: string
  path: string
  networkId: string
  createdAt: string
}

const NETWORK_PRESETS: NetworkPreset[] = [
  { id: "ethereum", label: "Ethereum", chainId: 1, symbol: "ETH", accent: "#627EEA" },
  { id: "bnb", label: "BNB Chain", chainId: 56, symbol: "BNB", accent: "#F0B90B" },
  { id: "polygon", label: "Polygon", chainId: 137, symbol: "POL", accent: "#8247E5" },
  { id: "arbitrum", label: "Arbitrum", chainId: 42161, symbol: "ARB", accent: "#2D374B" },
  { id: "base", label: "Base", chainId: 8453, symbol: "ETH", accent: "#0052FF" },
]

const METRIC_ITEMS = [
  { label: "曲线", value: "secp256k1" },
  { label: "标准", value: "BIP-39 / BIP-44" },
  { label: "地址格式", value: "0x..." },
]

function maskValue(value: string, visible: boolean, keepStart = 6, keepEnd = 4) {
  if (visible || !value) {
    return value
  }

  if (value.length <= keepStart + keepEnd) {
    return "•".repeat(value.length)
  }

  return `${value.slice(0, keepStart)}${"•".repeat(Math.max(8, value.length - keepStart - keepEnd))}${value.slice(-keepEnd)}`
}

export default function WalletGeneratorPage() {
  const [selectedNetworkId, setSelectedNetworkId] = useState<string>(NETWORK_PRESETS[0].id)
  const [generatedWallet, setGeneratedWallet] = useState<GeneratedWallet | null>(null)
  const [showPrivateKey, setShowPrivateKey] = useState(false)
  const [showMnemonic, setShowMnemonic] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)

  const selectedNetwork = useMemo(
    () => NETWORK_PRESETS.find((item) => item.id === selectedNetworkId) ?? NETWORK_PRESETS[0],
    [selectedNetworkId],
  )
  const generatedNetwork = useMemo(
    () =>
      NETWORK_PRESETS.find((item) => item.id === generatedWallet?.networkId) ??
      selectedNetwork,
    [generatedWallet?.networkId, selectedNetwork],
  )

  const generateWallet = async () => {
    try {
      setIsGenerating(true)
      const wallet = Wallet.createRandom() as HDNodeWallet

      setGeneratedWallet({
        address: wallet.address,
        privateKey: wallet.privateKey,
        mnemonic: wallet.mnemonic?.phrase ?? "",
        path: wallet.path ?? "m/44'/60'/0'/0/0",
        networkId: selectedNetwork.id,
        createdAt: new Date().toLocaleString("zh-CN", {
          hour12: false,
        }),
      })
      setShowPrivateKey(false)
      setShowMnemonic(false)
      notifySuccess("钱包生成完成", `${selectedNetwork.label} 地址已创建`)
    } catch (error) {
      notifyError(
        "钱包生成失败",
        error instanceof Error ? error.message : "无法创建钱包，请稍后重试",
      )
    } finally {
      setIsGenerating(false)
    }
  }

  const copyValue = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value)
      notifySuccess(`${label} 已复制`)
    } catch (error) {
      notifyError(
        `复制 ${label} 失败`,
        error instanceof Error ? error.message : "浏览器未授予剪贴板权限",
      )
    }
  }

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-background">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-6 py-8 md:px-8">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-[28px] border border-border/60 bg-card/80 p-6 shadow-sm"
          >
            <div className="absolute inset-y-0 right-0 w-[38%] bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.16),_transparent_58%)]" />
            <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl space-y-3">
                <Badge variant="outline" className="gap-1.5 border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="size-3.5" />
                  本地生成，不经过服务端
                </Badge>
                <div className="space-y-2">
                  <h1 className="text-3xl font-semibold tracking-tight">加密货币钱包工坊</h1>
                  <p className="max-w-xl text-sm leading-6 text-muted-foreground">
                    在浏览器本地生成 EVM 钱包地址、私钥和助记词，适用于 Ethereum、BNB Chain、Polygon、Arbitrum 和 Base。
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {METRIC_ITEMS.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-full border border-border/70 bg-background/80 px-3 py-1.5 text-xs text-muted-foreground"
                    >
                      <span className="mr-1.5 text-foreground">{item.value}</span>
                      {item.label}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="rounded-2xl border border-border/70 bg-background/80 px-4 py-3 shadow-sm">
                  <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">当前模板</div>
                  <div className="mt-1 flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: selectedNetwork.accent }}
                    />
                    <span className="text-sm font-semibold">{selectedNetwork.label}</span>
                    <span className="text-xs text-muted-foreground">Chain ID {selectedNetwork.chainId}</span>
                  </div>
                </div>

                <Button onClick={generateWallet} disabled={isGenerating} size="lg" className="gap-2 px-5">
                  {isGenerating ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  {generatedWallet ? "重新生成钱包" : "生成钱包"}
                </Button>
              </div>
            </div>
          </motion.div>

          <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="space-y-6"
            >
              <Card className="overflow-hidden border-border/70">
                <CardHeader className="border-b border-border/60">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Network className="h-4 w-4 text-muted-foreground" />
                    网络模板
                  </CardTitle>
                  <CardDescription>这些网络共享同一套 EVM 地址格式，只是链环境不同。</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-3 py-6 sm:grid-cols-2 xl:grid-cols-3">
                  {NETWORK_PRESETS.map((network) => {
                    const active = network.id === selectedNetworkId

                    return (
                      <button
                        key={network.id}
                        type="button"
                        onClick={() => setSelectedNetworkId(network.id)}
                        className={cn(
                          "group rounded-2xl border px-4 py-4 text-left transition-all duration-200",
                          active
                            ? "border-foreground/20 bg-foreground text-background shadow-lg shadow-foreground/10"
                            : "border-border/70 bg-background hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md",
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <div
                            className={cn(
                              "flex h-10 w-10 items-center justify-center rounded-2xl border",
                              active ? "border-white/20 bg-white/10" : "border-border/70 bg-secondary/70",
                            )}
                          >
                            <KeyRound
                              className="h-4 w-4"
                              style={{ color: active ? "#ffffff" : network.accent }}
                            />
                          </div>
                          <Badge
                            variant={active ? "secondary" : "outline"}
                            className={cn("text-[10px]", active && "border-white/10 bg-white/10 text-white")}
                          >
                            {network.symbol}
                          </Badge>
                        </div>
                        <div className="mt-4">
                          <div className={cn("text-sm font-semibold", active ? "text-white" : "text-foreground")}>
                            {network.label}
                          </div>
                          <div className={cn("mt-1 text-xs", active ? "text-white/70" : "text-muted-foreground")}>
                            Chain ID {network.chainId}
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </CardContent>
              </Card>

              <Card className="border-border/70">
                <CardHeader className="border-b border-border/60">
                  <CardTitle className="text-lg">生成结果</CardTitle>
                  <CardDescription>
                    结果仅保存在当前页面内存中。刷新页面或离开后不会保留。
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5 py-6">
                  {generatedWallet ? (
                    <>
                      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                        <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                          <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Address</div>
                          <div className="mt-2 break-all font-mono text-sm text-foreground">{generatedWallet.address}</div>
                        </div>
                        <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                          <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Path</div>
                          <div className="mt-2 font-mono text-sm text-foreground">{generatedWallet.path}</div>
                        </div>
                        <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                          <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Profile</div>
                          <div className="mt-2 text-sm font-medium text-foreground">{generatedNetwork.label}</div>
                        </div>
                        <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                          <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Created</div>
                          <div className="mt-2 text-sm font-medium text-foreground">{generatedWallet.createdAt}</div>
                        </div>
                      </div>

                      <Separator />

                      <div className="space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-3">
                            <Label className="text-xs uppercase tracking-[0.18em] text-muted-foreground">钱包地址</Label>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-8 gap-1.5"
                              onClick={() => copyValue(generatedWallet.address, "地址")}
                            >
                              <Copy className="h-3.5 w-3.5" />
                              复制
                            </Button>
                          </div>
                          <Input readOnly value={generatedWallet.address} className="font-mono" />
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-3">
                            <Label className="text-xs uppercase tracking-[0.18em] text-muted-foreground">私钥</Label>
                            <div className="flex items-center gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-8 gap-1.5"
                                onClick={() => setShowPrivateKey((current) => !current)}
                              >
                                {showPrivateKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                {showPrivateKey ? "隐藏" : "显示"}
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-8 gap-1.5"
                                onClick={() => copyValue(generatedWallet.privateKey, "私钥")}
                              >
                                <Copy className="h-3.5 w-3.5" />
                                复制
                              </Button>
                            </div>
                          </div>
                          <Input
                            readOnly
                            value={maskValue(generatedWallet.privateKey, showPrivateKey, 8, 6)}
                            className="font-mono"
                          />
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-3">
                            <Label className="text-xs uppercase tracking-[0.18em] text-muted-foreground">助记词</Label>
                            <div className="flex items-center gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-8 gap-1.5"
                                onClick={() => setShowMnemonic((current) => !current)}
                              >
                                {showMnemonic ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                {showMnemonic ? "隐藏" : "显示"}
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-8 gap-1.5"
                                onClick={() => copyValue(generatedWallet.mnemonic, "助记词")}
                              >
                                <Copy className="h-3.5 w-3.5" />
                                复制
                              </Button>
                            </div>
                          </div>
                          <Textarea
                            readOnly
                            value={showMnemonic ? generatedWallet.mnemonic : "•••• •••• •••• •••• •••• •••• •••• •••• •••• •••• •••• ••••"}
                            className="min-h-28 font-mono leading-6"
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="flex min-h-72 flex-col items-center justify-center rounded-[24px] border border-dashed border-border/70 bg-muted/20 px-8 text-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary">
                        <KeyRound className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <div className="mt-5 text-lg font-semibold">还没有生成钱包</div>
                      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                        选一个 EVM 网络模板，然后点击右上角的“生成钱包”。页面会即时生成地址、私钥和助记词。
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="space-y-6"
            >
              <Card className="border-border/70">
                <CardHeader className="border-b border-border/60">
                  <CardTitle className="text-lg">安全提示</CardTitle>
                  <CardDescription>这个页面会生成真正的钱包凭证，不建议在不受信任设备上使用。</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 py-6">
                  <Alert className="border-amber-500/20 bg-amber-500/10 text-amber-900 dark:text-amber-100">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>私钥和助记词只能由你自己保管</AlertTitle>
                    <AlertDescription>
                      任何看到这两项内容的人，都可以完全控制该钱包内的资产。
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-3">
                    {[
                      "生成后立刻离线保存，不要截图发群或粘贴到聊天工具。",
                      "如果只是做测试，请使用空钱包，不要往新生成地址直接转大额资产。",
                      "EVM 网络地址相同，但资产和 gas 所在链不同，转账前确认链名称。",
                    ].map((item) => (
                      <div key={item} className="flex items-start gap-3 rounded-2xl border border-border/70 bg-muted/20 p-4">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-500" />
                        <p className="text-sm leading-6 text-muted-foreground">{item}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/70">
                <CardHeader className="border-b border-border/60">
                  <CardTitle className="text-lg">导入说明</CardTitle>
                  <CardDescription>大部分 EVM 钱包都支持以下两种方式导入。</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 py-6">
                  <div className="rounded-2xl border border-border/70 bg-muted/20 p-4">
                    <div className="text-sm font-semibold">方式 1：助记词导入</div>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      推荐使用助记词导入到 MetaMask、Rabby 或者其他 EVM 钱包，默认路径是
                      <span className="mx-1 font-mono text-foreground">m/44&apos;/60&apos;/0&apos;/0/0</span>。
                    </p>
                  </div>

                  <div className="rounded-2xl border border-border/70 bg-muted/20 p-4">
                    <div className="text-sm font-semibold">方式 2：私钥导入</div>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      如果你的钱包支持私钥导入，可以直接使用页面里的十六进制私钥。导入前先确认应用是官方客户端。
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/70">
                <CardHeader className="border-b border-border/60">
                  <CardTitle className="text-lg">模板摘要</CardTitle>
                  <CardDescription>当前选择的链模板只决定展示信息，不会改变生成算法。</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 py-6">
                  <div className="rounded-[24px] border border-border/70 bg-muted/20 p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Active Profile</div>
                        <div className="mt-2 text-xl font-semibold">{selectedNetwork.label}</div>
                      </div>
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-2xl"
                        style={{ backgroundColor: `${selectedNetwork.accent}18` }}
                      >
                        <Network className="h-5 w-5" style={{ color: selectedNetwork.accent }} />
                      </div>
                    </div>
                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className="rounded-2xl border border-border/70 bg-background/80 p-3">
                        <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Chain ID</div>
                        <div className="mt-2 text-base font-semibold">{selectedNetwork.chainId}</div>
                      </div>
                      <div className="rounded-2xl border border-border/70 bg-background/80 p-3">
                        <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Native Symbol</div>
                        <div className="mt-2 text-base font-semibold">{selectedNetwork.symbol}</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
