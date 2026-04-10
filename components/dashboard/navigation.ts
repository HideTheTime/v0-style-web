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
  LayoutDashboard,
  ListOrdered,
  Settings,
  Terminal,
  TrendingUp,
  Wallet,
  Webhook,
  Workflow,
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
    label: 'AI 风控室',
    href: '/ai-chat',
    description: '与 CrewAI 智能体进行账户风控体检与问答',
    keywords: 'AI Chat 监控 风控 chat bot audit',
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
    href: '/terminal',
    description: '输入命令并查看系统输出',
    keywords: '终端 terminal cmd command 命令',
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
    icon: Settings,
    label: '设置',
    href: '/settings',
    description: '调整偏好、API 与快捷键',
    keywords: '设置 preferences config api 快捷键',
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
