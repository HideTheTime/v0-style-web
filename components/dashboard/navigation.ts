import type { LucideIcon } from 'lucide-react'
import {
  BookMarked,
  BookOpen,
  Bot,
  ClipboardList,
  Cpu,
  CandlestickChart,
  Clock,
  FileText,
  KeyRound,
  Layers3,
  LayoutDashboard,
  ListOrdered,
  Settings,
  Terminal,
  TrendingUp,
  Wallet,
  Webhook,
  Workflow,
  Component,
  Plus,
  Bell,
  MessageCircle,
  Wand2,
  FileCode,
  Palette,
} from 'lucide-react'

export type DashboardNavItem = {
  icon: LucideIcon
  label: string
  description: string
  keywords: string
  href?: string
  children?: DashboardNavItem[]
}

export const dashboardNavItems: DashboardNavItem[] = [
  {
    icon: LayoutDashboard,
    label: '控制台',
    href: '/',
    description: '快速查看系统总览与核心指标',
    keywords: '控制台 总览 dashboard home',
  },
  {
    icon: Cpu,
    label: 'AI',
    href: '/ai',
    description: '智控中心：风控体检、技能工坊与 MCP 工具管理',
    keywords: 'AI Chat 监控 风控 chat bot audit skill mcp',
    children: [
      {
        icon: MessageCircle,
        label: '聊天室',
        href: '/ai/chat',
        description: '与 AI 智能体进行实时问答',
        keywords: 'ai chat 聊天',
      },
      {
        icon: Wand2,
        label: '技能工坊',
        href: '/ai/skill',
        description: '管理 AI 智能体技能',
        keywords: 'skill 技能',
      },
      {
        icon: Terminal,
        label: 'MCP 工具',
        href: '/ai/mcp',
        description: '可视化 MCP 管理',
        keywords: 'mcp tool 工具',
      },
      {
        icon: Bot,
        label: 'ClawAI 团队',
        href: '/ai/clawai',
        description: '多模型并发讨论与思考交流',
        keywords: 'clawai multi-agent 并发 多模型 讨论',
      },
      {
        icon: Workflow,
        label: 'MCP 工作流',
        href: '/ai/mcp/workflow',
        description: '配置 MCP Server 与 Tool 工作流',
        keywords: 'mcp workflow 配置 工作流 server tool',
      },
    ],
  },
  {
    icon: Workflow,
    label: '工作流',
    href: '/workflow',
    description: '可视化编排 AI 多智能体协作流程',
    keywords: '工作流 workflow flow 编排 pipeline agent',
  },
  {
    icon: CandlestickChart,
    label: '交易',
    description: '集中查看机器人、行情、订单与资金视图',
    keywords: '交易 trade market orders funds bot',
    children: [
      {
        icon: Bot,
        label: '机器人',
        href: '/bots',
        description: '管理交易机器人与运行状态',
        keywords: '机器人 bot strategy 策略',
      },
      {
        icon: TrendingUp,
        label: '走势图',
        href: '/markets',
        description: '查看实时行情与价格走势',
        keywords: '行情 市场 chart market 走势图',
      },
      {
        icon: ListOrdered,
        label: '挂单管理',
        href: '/orders',
        description: '查看活动订单和历史成交',
        keywords: '挂单 订单 orders trade history',
      },
      {
        icon: Wallet,
        label: '资金管理',
        href: '/funds',
        description: '监控账户余额与资产分布',
        keywords: '资金 资产 funds balance wallet',
      },
      {
        icon: KeyRound,
        label: '钱包工坊',
        href: '/wallets',
        description: '本地生成 EVM 钱包地址、私钥与助记词',
        keywords: '钱包 wallet evm private key mnemonic address',
      },
    ],
  },
  {
    icon: Terminal,
    label: '终端',
    description: 'tmux 工作流与终端命令指南',
    keywords: '终端 terminal tmux command 命令 workflow',
    children: [
      {
        icon: Clock,
        label: '终端工作流',
        href: '/terminal',
        description: '查看 tmux 工作流、启动命令与开发指引',
        keywords: '终端 tmux 工作流 terminal workflow',
      },
      {
        icon: Terminal,
        label: 'Shell 终端',
        href: '/terminal/shell',
        description: '在前端直接交互本地 PTY Shell',
        keywords: 'terminal shell pty websocket 终端 交互',
      },
    ],
  },
  {
    icon: Clock,
    label: '定时任务',
    href: '/tasks',
    description: '配置计划任务和自动化作业',
    keywords: '任务 schedule cron automation 定时',
  },
  {
    icon: ListOrdered,
    label: 'TODO 任务栏',
    href: '/todo',
    description: '管理项目路线图与待办事项',
    keywords: '待办 todo list tasks 任务栏',
  },
  {
    icon: BookMarked,
    label: '单词',
    description: '背诵练习与管理词库',
    keywords: '单词 vocabulary words 词库 管理 背诵',
    children: [
      {
        icon: BookOpen,
        label: '背单词',
        href: '/words/practice',
        description: '键盘输入练习拼写',
        keywords: '背单词 拼写 practice 背诵',
      },
      {
        icon: ClipboardList,
        label: '管理',
        href: '/words/manage',
        description: '增删词条与释义',
        keywords: '单词管理 词库 manage list',
      },
      {
        icon: Layers3,
        label: '卡片',
        href: '/words/cards',
        description: '极简浏览单词卡片',
        keywords: '单词卡片 cards flashcard 浏览 记忆',
      },
    ],
  },
  {
    icon: Webhook,
    label: 'Webhook 回调',
    href: '/webhooks',
    description: '管理事件通知与第三方回调',
    keywords: 'webhook 回调 通知 hooks event',
  },
  {
    icon: FileText,
    label: '日志',
    href: '/logs',
    description: '审计系统与机器人运行日志',
    keywords: '日志 log output system',
  },
  {
    icon: BookOpen,
    label: '文档',
    description: '查看系统文档、API 规范与量化机器人示例',
    keywords: '文档 docs document manual quant',
    children: [
      {
        icon: LayoutDashboard,
        label: '概览',
        href: '/docs',
        description: '文档中心概览',
        keywords: '文档 概览 docs overview',
      },
      {
        icon: Bot,
        label: '量化机器人示例',
        href: '/docs/quant-bot-example',
        description: '查看量化交易机器人的示例文档',
        keywords: '量化 机器人 示例 quant bot example',
      },
      {
        icon: FileCode,
        label: 'Python SDK',
        href: '/docs/python-sdk',
        description: 'Python 后端 SDK 调用指南',
        keywords: 'python sdk api backend',
      },
      {
        icon: Component,
        label: '组件规范',
        href: '/docs/components',
        description: '组件归档、原子化拆分与引用规则',
        keywords: 'components rules design system atomic 组件规范',
      },
    ],
  },
  {
    icon: Settings,
    label: '设置',
    href: '/settings',
    description: '调整偏好、API 与快捷键',
    keywords: '设置 preferences config api 快捷键',
  },
  {
    icon: Component,
    label: '组件库',
    description: '查看系统所有原子组件与视觉规范',
    keywords: '组件 ui design system components 规范',
    children: [
      {
        icon: LayoutDashboard,
        label: '概览',
        href: '/components',
        description: '设计系统概览与原则',
        keywords: '组件 概览 overview',
      },
      {
        icon: Palette,
        label: '糖果色调色盘',
        href: '/components/candy',
        description: '展示系统核心糖果色与应用逻辑',
        keywords: '颜色 candy color palette 糖果色',
      },
      {
        icon: Plus,
        label: '基础按钮',
        href: '/components/buttons',
        description: 'Button, ButtonGroup, Toggle',
        keywords: '按钮 button toggle',
      },
      {
        icon: FileText,
        label: '表单输入',
        href: '/components/forms',
        description: 'Input, Select, Switch, Slider',
        keywords: '输入 form input select',
      },
      {
        icon: BookMarked,
        label: '数据展示',
        href: '/components/display',
        description: 'Card, Badge, Avatar, Table',
        keywords: '展示 card badge display',
      },
      {
        icon: Bell,
        label: '反馈交互',
        href: '/components/feedback',
        description: 'Dialog, Alert, Toast, Skeleton',
        keywords: '反馈 feedback dialog alert',
      },
      {
        icon: Bot,
        label: 'AI 组件',
        href: '/components/ai',
        description: 'AI chat bubbles and thinking states',
        keywords: 'ai components chat bubble thinking',
      },
      {
        icon: BookMarked,
        label: '单词组件',
        href: '/components/words',
        description: 'Vocabulary system specific components',
        keywords: '单词 words vocabulary design system',
      },
      {
        icon: Terminal,
        label: '终端组件',
        href: '/components/terminal',
        description: 'Terminal console and local PTY interface',
        keywords: '终端 terminal console pty',
        children: [
          {
            icon: Terminal,
            label: '概览',
            href: '/components/terminal',
            description: '终端原子组件族概览',
            keywords: '终端 概览 terminal',
          },
          {
            icon: Terminal,
            label: 'Command Input',
            href: '/components/terminal/candy-terminal-command-input',
            description: '命令输入组件',
            keywords: 'terminal input command',
          }
        ]
      },
      {
        icon: FileCode,
        label: '代码组件',
        href: '/components/code',
        description: '代码类原子组件与 Markdown 编辑器实时预览',
        keywords: 'editor monaco code markdown 编辑器 代码组件 atomic',
      },
    ]
  },
]

export type DashboardCommandItem = {
  icon: LucideIcon
  label: string
  href: string
  description: string
  keywords: string
  parentLabel?: string
}

export function hasDashboardNavChildren(item: DashboardNavItem): item is DashboardNavItem & {
  children: DashboardNavItem[]
} {
  return Array.isArray(item.children) && item.children.length > 0
}

export function getDashboardCommandItems(
  items: DashboardNavItem[] = dashboardNavItems,
  parentLabel?: string,
): DashboardCommandItem[] {
  return items.flatMap((item) => {
    if (hasDashboardNavChildren(item)) {
      return getDashboardCommandItems(item.children, item.label)
    }

    if (!item.href) {
      return []
    }

    return [
      {
        icon: item.icon,
        label: item.label,
        href: item.href,
        description: item.description,
        keywords: item.keywords,
        parentLabel,
      },
    ]
  })
}
