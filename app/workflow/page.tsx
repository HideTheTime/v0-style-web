"use client"

import React, { useEffect, useState, useCallback, useRef } from "react"
import {
  ReactFlow,
  Controls,
  Background,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  Handle,
  Position,
  type Connection,
  type NodeTypes,
  type Node,
  type Edge,
  type NodeProps,
  BackgroundVariant,
  Panel,
  MarkerType,
  NodeToolbar,
  useReactFlow,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"

import { motion, AnimatePresence } from "framer-motion"
import {
  Cpu, Plus, Play, Trash2, Zap, ShieldAlert, Bot,
  ListTodo, BarChart3, ArrowDownUp, Settings2, Workflow,
  GripVertical, X
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"

// ──────────────────────────────────────────
// 糖果色色板 — 仅用于边框和图标
// ──────────────────────────────────────────
const candy = {
  pink:   "#F472B6",
  blue:   "#60A5FA",
  green:  "#4ADE80",
  orange: "#FB923C",
  purple: "#A78BFA",
  teal:   "#2DD4BF",
  edge:   "#94A3B8",
}

const OUTPUT_NODE_TYPE = "response"

function useNodeToolbarVisibility(selected: boolean) {
  const [hovered, setHovered] = useState(false)
  const hideTimerRef = useRef<number | null>(null)

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current)
      hideTimerRef.current = null
    }
  }, [])

  const showToolbar = useCallback(() => {
    clearHideTimer()
    setHovered(true)
  }, [clearHideTimer])

  const hideToolbar = useCallback(() => {
    clearHideTimer()
    hideTimerRef.current = window.setTimeout(() => {
      setHovered(false)
      hideTimerRef.current = null
    }, 120)
  }, [clearHideTimer])

  useEffect(() => {
    return () => {
      clearHideTimer()
    }
  }, [clearHideTimer])

  return {
    isVisible: selected || hovered,
    showToolbar,
    hideToolbar,
  }
}

function NodeQuickToolbar({
  nodeId,
  color,
  isVisible,
  onMouseEnter,
  onMouseLeave,
}: {
  nodeId: string
  color: string
  isVisible: boolean
  onMouseEnter: () => void
  onMouseLeave: () => void
}) {
  const { deleteElements } = useReactFlow()

  const handleDelete = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      event.preventDefault()
      event.stopPropagation()
      void deleteElements({ nodes: [{ id: nodeId }] })
    },
    [deleteElements, nodeId],
  )

  return (
    <NodeToolbar isVisible={isVisible} position={Position.Top} offset={16}>
      <div
        className="nodrag nopan flex items-center rounded-full border bg-background/95 p-1 shadow-[0_14px_28px_rgba(15,23,42,0.14)] backdrop-blur-md"
        style={{ borderColor: `${color}40` }}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        <button
          type="button"
          onMouseDown={(event) => {
            event.preventDefault()
            event.stopPropagation()
          }}
          onClick={handleDelete}
          className="nodrag nopan flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground"
          aria-label="删除节点"
          title="删除节点"
        >
          <Trash2 className="h-4 w-4" style={{ color }} />
        </button>
      </div>
    </NodeToolbar>
  )
}

// ──────────────────────────────────────────
// 自定义节点
// ──────────────────────────────────────────

function AgentNode({ id, data, selected }: NodeProps<Node>) {
  const colorMap: Record<string, string> = {
    analyst: candy.blue, risk: candy.orange, dev: candy.green, exec: candy.pink,
  }
  const iconMap: Record<string, React.ReactNode> = {
    analyst: <BarChart3 className="w-4 h-4" />,
    risk:    <ShieldAlert className="w-4 h-4" />,
    dev:     <ListTodo className="w-4 h-4" />,
    exec:    <Cpu className="w-4 h-4" />,
  }
  const agentType = (data.agentType as string) || "analyst"
  const label = (data.label as string) || "Agent"
  const description = (data.description as string) || ""
  const color = colorMap[agentType] || candy.blue
  const toolbar = useNodeToolbarVisibility(selected)

  return (
    <>
      <NodeQuickToolbar
        nodeId={id}
        color={color}
        isVisible={toolbar.isVisible}
        onMouseEnter={toolbar.showToolbar}
        onMouseLeave={toolbar.hideToolbar}
      />
      <div
        className="rounded-xl border-2 min-w-[190px] bg-card shadow-sm"
        style={{ borderColor: color }}
        onMouseEnter={toolbar.showToolbar}
        onMouseLeave={toolbar.hideToolbar}
      >
        <Handle type="target" position={Position.Top} className="!w-3 !h-3 !border-2 !border-card !-top-1.5" style={{ background: color }} />
        <div className="p-3.5">
          <div className="flex items-center gap-2.5 mb-1.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ color, background: `${color}18` }}>
              {iconMap[agentType] || iconMap.analyst}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-foreground truncate">{label}</div>
              <div className="text-[10px] text-muted-foreground truncate">{description}</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
            <span className="text-[9px] text-muted-foreground font-mono uppercase tracking-wider">Active</span>
          </div>
        </div>
        <Handle type="source" position={Position.Bottom} className="!w-3 !h-3 !border-2 !border-card !-bottom-1.5" style={{ background: color }} />
      </div>
    </>
  )
}

function ToolNode({ id, data, selected }: NodeProps<Node>) {
  const label = (data.label as string) || "Tool"
  const toolType = (data.toolType as string) || "api"
  const iconMap: Record<string, React.ReactNode> = {
    api: <ArrowDownUp className="w-3.5 h-3.5" />, mcp: <Zap className="w-3.5 h-3.5" />, db: <Settings2 className="w-3.5 h-3.5" />,
  }
  const toolbar = useNodeToolbarVisibility(selected)

  return (
    <>
      <NodeQuickToolbar
        nodeId={id}
        color={candy.purple}
        isVisible={toolbar.isVisible}
        onMouseEnter={toolbar.showToolbar}
        onMouseLeave={toolbar.hideToolbar}
      />
      <div
        className="rounded-lg border-2 min-w-[140px] bg-card shadow-sm"
        style={{ borderColor: candy.purple }}
        onMouseEnter={toolbar.showToolbar}
        onMouseLeave={toolbar.hideToolbar}
      >
        <Handle type="target" position={Position.Top} className="!w-2.5 !h-2.5 !border-2 !border-card !-top-1.5" style={{ background: candy.purple }} />
        <div className="px-3 py-2 flex items-center gap-2">
          <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ color: candy.purple, background: `${candy.purple}18` }}>
            {iconMap[toolType] || iconMap.api}
          </div>
          <div>
            <div className="text-[11px] font-bold text-foreground truncate">{label}</div>
            <div className="text-[9px] text-muted-foreground font-mono uppercase">{toolType}</div>
          </div>
        </div>
        <Handle type="source" position={Position.Bottom} className="!w-2.5 !h-2.5 !border-2 !border-card !-bottom-1.5" style={{ background: candy.purple }} />
      </div>
    </>
  )
}

function TriggerNode({ id, data, selected }: NodeProps<Node>) {
  const label = (data.label as string) || "Trigger"
  const toolbar = useNodeToolbarVisibility(selected)

  return (
    <>
      <NodeQuickToolbar
        nodeId={id}
        color={candy.pink}
        isVisible={toolbar.isVisible}
        onMouseEnter={toolbar.showToolbar}
        onMouseLeave={toolbar.hideToolbar}
      />
      <div
        className="rounded-full border-2 min-w-[130px] bg-card shadow-sm"
        style={{ borderColor: candy.pink }}
        onMouseEnter={toolbar.showToolbar}
        onMouseLeave={toolbar.hideToolbar}
      >
        <Handle type="target" position={Position.Top} className="!w-2.5 !h-2.5 !border-2 !border-card !-top-1.5" style={{ background: candy.pink }} />
        <div className="px-5 py-2.5 flex items-center justify-center gap-2">
          <Zap className="w-4 h-4" style={{ color: candy.pink }} />
          <span className="text-xs font-bold text-foreground">{label}</span>
        </div>
        <Handle type="source" position={Position.Bottom} className="!w-2.5 !h-2.5 !border-2 !border-card !-bottom-1.5" style={{ background: candy.pink }} />
      </div>
    </>
  )
}

function OutputNode({ id, data, selected }: NodeProps<Node>) {
  const label = (data.label as string) || "Output"
  const toolbar = useNodeToolbarVisibility(selected)

  return (
    <>
      <NodeQuickToolbar
        nodeId={id}
        color={candy.teal}
        isVisible={toolbar.isVisible}
        onMouseEnter={toolbar.showToolbar}
        onMouseLeave={toolbar.hideToolbar}
      />
      <div
        className="rounded-lg border-2 min-w-[160px] bg-card shadow-sm"
        style={{ borderColor: candy.teal }}
        onMouseEnter={toolbar.showToolbar}
        onMouseLeave={toolbar.hideToolbar}
      >
        <Handle type="target" position={Position.Top} className="!w-2.5 !h-2.5 !border-2 !border-card !-top-1.5" style={{ background: candy.teal }} />
        <div className="px-3 py-2 flex items-center gap-2">
          <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ color: candy.teal, background: `${candy.teal}18` }}>
            <Bot className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-foreground truncate">{label}</div>
            <div className="text-[9px] text-muted-foreground font-mono uppercase">Response</div>
          </div>
        </div>
      </div>
    </>
  )
}

// ──────────────────────────────────────────
// 节点类型注册
// ──────────────────────────────────────────
const nodeTypes: NodeTypes = {
  agent: AgentNode,
  tool: ToolNode,
  trigger: TriggerNode,
  [OUTPUT_NODE_TYPE]: OutputNode,
}

// ──────────────────────────────────────────
// 默认流程
// ──────────────────────────────────────────
const edgeStyle = { stroke: candy.edge, strokeWidth: 1.5 }
const edgeAnimated = { ...edgeStyle, strokeWidth: 2 }
const edgeMarker = { type: MarkerType.ArrowClosed as const, color: candy.edge }

const defaultNodes: Node[] = [
  { id: "trigger-user", type: "trigger", position: { x: 360, y: 20 }, data: { label: "用户指令" } },
  { id: "agent-risk", type: "agent", position: { x: 80, y: 160 }, data: { label: "风控总监", description: "资金审计 · 保证金监控", agentType: "risk" } },
  { id: "agent-dev", type: "agent", position: { x: 360, y: 160 }, data: { label: "研发大护法", description: "Todo MCP · 任务管理", agentType: "dev" } },
  { id: "agent-analyst", type: "agent", position: { x: 640, y: 160 }, data: { label: "市场分析师", description: "行情探针 · 价格追踪", agentType: "analyst" } },
  { id: "tool-balance", type: "tool", position: { x: 10, y: 340 }, data: { label: "查询余额", toolType: "api" } },
  { id: "tool-orders", type: "tool", position: { x: 190, y: 340 }, data: { label: "查询挂单", toolType: "api" } },
  { id: "tool-mcp-todo", type: "tool", position: { x: 370, y: 340 }, data: { label: "MCP Todo", toolType: "mcp" } },
  { id: "tool-price", type: "tool", position: { x: 620, y: 340 }, data: { label: "查询价格", toolType: "api" } },
  { id: "agent-exec", type: "agent", position: { x: 300, y: 500 }, data: { label: "首席执行官", description: "终端裁决 · 下单执行", agentType: "exec" } },
  { id: "tool-order", type: "tool", position: { x: 200, y: 660 }, data: { label: "下限价单", toolType: "api" } },
  { id: "tool-bot", type: "tool", position: { x: 430, y: 660 }, data: { label: "机器人控制", toolType: "api" } },
  { id: "output", type: OUTPUT_NODE_TYPE, position: { x: 320, y: 800 }, data: { label: "返回用户" } },
]

const defaultEdges: Edge[] = [
  { id: "e-t-r", source: "trigger-user", target: "agent-risk", animated: true, style: edgeAnimated, markerEnd: edgeMarker },
  { id: "e-t-d", source: "trigger-user", target: "agent-dev", animated: true, style: edgeAnimated, markerEnd: edgeMarker },
  { id: "e-t-a", source: "trigger-user", target: "agent-analyst", animated: true, style: edgeAnimated, markerEnd: edgeMarker },
  { id: "e-r-bal", source: "agent-risk", target: "tool-balance", style: edgeStyle },
  { id: "e-r-ord", source: "agent-risk", target: "tool-orders", style: edgeStyle },
  { id: "e-d-mcp", source: "agent-dev", target: "tool-mcp-todo", style: edgeStyle },
  { id: "e-a-price", source: "agent-analyst", target: "tool-price", style: edgeStyle },
  { id: "e-r-exec", source: "agent-risk", target: "agent-exec", animated: true, style: edgeAnimated, markerEnd: edgeMarker },
  { id: "e-d-exec", source: "agent-dev", target: "agent-exec", animated: true, style: edgeAnimated, markerEnd: edgeMarker },
  { id: "e-a-exec", source: "agent-analyst", target: "agent-exec", animated: true, style: edgeAnimated, markerEnd: edgeMarker },
  { id: "e-exec-o", source: "agent-exec", target: "tool-order", style: edgeStyle },
  { id: "e-exec-b", source: "agent-exec", target: "tool-bot", style: edgeStyle },
  { id: "e-exec-out", source: "agent-exec", target: "output", animated: true, style: edgeAnimated, markerEnd: edgeMarker },
]

// ──────────────────────────────────────────
// 面板配置
// ──────────────────────────────────────────
const panelItems = [
  { type: "trigger", label: "触发器", icon: <Zap className="w-4 h-4" />, color: candy.pink },
  { type: "agent", label: "智能体", icon: <Cpu className="w-4 h-4" />, color: candy.blue },
  { type: "tool", label: "工具", icon: <Settings2 className="w-4 h-4" />, color: candy.purple },
  { type: OUTPUT_NODE_TYPE, label: "输出", icon: <Bot className="w-4 h-4" />, color: candy.teal },
]

// ──────────────────────────────────────────
// 主页面
// ──────────────────────────────────────────
export default function WorkflowPage() {
  const [nodes, setNodes, onNodesChange] = useNodesState(defaultNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(defaultEdges)
  const [selectedNode, setSelectedNode] = useState<Node | null>(null)
  const [showPanel, setShowPanel] = useState(true)
  const idCounter = useRef(100)

  useEffect(() => {
    setSelectedNode((current) => {
      if (!current) {
        return null
      }

      return nodes.find((node) => node.id === current.id) ?? null
    })
  }, [nodes])

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((eds) =>
        addEdge({ ...params, animated: true, style: edgeAnimated, markerEnd: edgeMarker }, eds)
      )
    },
    [setEdges]
  )

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => setSelectedNode(node), [])
  const onPaneClick = useCallback(() => setSelectedNode(null), [])

  const addNode = useCallback(
    (type: string) => {
      const id = `node-${idCounter.current++}`
      const labels: Record<string, string> = {
        trigger: "新触发器",
        agent: "新智能体",
        tool: "新工具",
        [OUTPUT_NODE_TYPE]: "新输出",
      }
      setNodes((nds) => [...nds, {
        id, type,
        position: { x: 300 + Math.random() * 100, y: 200 + Math.random() * 100 },
        data: { label: labels[type] || "新节点", description: "双击编辑", agentType: type === "agent" ? "analyst" : undefined, toolType: type === "tool" ? "api" : undefined },
      }])
    },
    [setNodes]
  )

  const deleteSelected = useCallback(() => {
    if (!selectedNode) return
    setNodes((nds) => nds.filter((n) => n.id !== selectedNode.id))
    setEdges((eds) => eds.filter((e) => e.source !== selectedNode.id && e.target !== selectedNode.id))
    setSelectedNode(null)
  }, [selectedNode, setNodes, setEdges])

  const nodeColor = useCallback((node: Node) => {
    const c: Record<string, string> = {
      agent: candy.blue,
      tool: candy.purple,
      trigger: candy.pink,
      [OUTPUT_NODE_TYPE]: candy.teal,
    }
    return c[node.type || ""] || "#CBD5E1"
  }, [])

  return (
    <DashboardLayout>
      <div className="flex h-screen w-full flex-col bg-background relative overflow-hidden border-l border-border/30">
        {/* 顶部 */}
        <div className="flex items-center gap-3 border-b border-border/50 bg-card/30 p-4 backdrop-blur-md z-10">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border-2 bg-card" style={{ borderColor: candy.purple }}>
            <Workflow className="h-4.5 w-4.5" style={{ color: candy.purple }} />
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-wide text-foreground">工作流编排引擎</h1>
            <p className="text-xs text-muted-foreground mt-0.5">React Flow · CrewAI Pipeline 可视化</p>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <Button onClick={() => setShowPanel(!showPanel)} size="sm" variant="outline" className="h-8 text-xs font-mono">
              <GripVertical className="w-3.5 h-3.5 mr-1" />
              {showPanel ? "隐藏" : "面板"}
            </Button>
            <Button onClick={deleteSelected} disabled={!selectedNode} size="sm" variant="outline" className="h-8 text-xs font-mono disabled:opacity-30">
              <Trash2 className="w-3.5 h-3.5 mr-1" />
              删除
            </Button>
            <Button size="sm" className="h-8 text-xs font-semibold text-white" style={{ background: candy.blue }}>
              <Play className="w-3.5 h-3.5 mr-1.5 fill-white" />
              执行流程
            </Button>
          </div>
        </div>

        {/* 工作区 */}
        <div className="flex-1 flex relative z-0">
          <div className="flex-1 relative">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onNodeClick={onNodeClick}
              onPaneClick={onPaneClick}
              nodeTypes={nodeTypes}
              fitView
              fitViewOptions={{ padding: 0.3 }}
              proOptions={{ hideAttribution: true }}
              className="!bg-background"
              defaultEdgeOptions={{ animated: true, style: { strokeWidth: 1.5 } }}
            >
              <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="rgba(148,163,184,0.12)" />
              <Controls
                className="!bg-card !border-border/40 !rounded-lg !shadow-md [&>button]:!bg-card [&>button]:!border-border/30 [&>button]:!text-foreground/60 [&>button:hover]:!bg-muted"
                showInteractive={false}
              />
              <MiniMap
                nodeColor={nodeColor}
                maskColor="rgba(0,0,0,0.6)"
                className="!bg-card !border-border/30 !rounded-lg"
                pannable zoomable
              />
              <Panel position="bottom-center">
                <div className="bg-card border border-border/40 rounded-lg px-4 py-1.5 shadow-md">
                  <span className="text-[10px] text-muted-foreground font-mono">
                    节点 {nodes.length} · 连接 {edges.length}
                    {selectedNode && <> · <span className="text-foreground font-semibold">{String(selectedNode.data?.label || selectedNode.id)}</span></>}
                  </span>
                </div>
              </Panel>
            </ReactFlow>
          </div>

          {/* 右侧面板 */}
          <AnimatePresence>
            {showPanel && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 210, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="border-l border-border/40 bg-card/50 overflow-hidden"
              >
                <div className="p-4 w-[210px]">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xs font-bold text-foreground uppercase tracking-widest">组件库</h2>
                    <button onClick={() => setShowPanel(false)} className="text-muted-foreground/40 hover:text-foreground">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-2">
                    {panelItems.map((item) => (
                      <button
                        key={item.type}
                        onClick={() => addNode(item.type)}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg border-2 bg-card transition-transform duration-100 hover:scale-[1.02] active:scale-[0.98] text-left"
                        style={{ borderColor: item.color }}
                      >
                        <span style={{ color: item.color }}>{item.icon}</span>
                        <span className="text-xs font-bold text-foreground">{item.label}</span>
                        <Plus className="w-3 h-3 ml-auto text-muted-foreground" />
                      </button>
                    ))}
                  </div>

                  {/* 图例 */}
                  <div className="mt-5 space-y-1.5">
                    <div className="text-[10px] text-muted-foreground/50 font-mono uppercase tracking-widest mb-2">图例</div>
                    {[
                      { bg: candy.pink, label: "触发器" },
                      { bg: candy.blue, label: "智能体" },
                      { bg: candy.purple, label: "工具" },
                      { bg: candy.teal, label: "输出" },
                    ].map((item) => (
                      <div key={item.label} className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded" style={{ background: item.bg }} />
                        <span className="text-[10px] text-muted-foreground font-mono">{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </DashboardLayout>
  )
}
