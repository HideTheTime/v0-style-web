"use client"

import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Play, 
  Square, 
  RotateCcw, 
  Terminal,
  Upload,
  Download
} from "lucide-react"

const actions = [
  { icon: Play, label: "全部启动", variant: "default" as const },
  { icon: Square, label: "全部停止", variant: "secondary" as const },
  { icon: RotateCcw, label: "重启服务", variant: "secondary" as const },
  { icon: Terminal, label: "打开终端", variant: "secondary" as const },
  { icon: Upload, label: "部署更新", variant: "secondary" as const },
  { icon: Download, label: "备份数据", variant: "secondary" as const },
]

export function QuickActions() {
  return (
    <Card className="border-border">
      <CardHeader className="pb-4">
        <CardTitle className="text-base font-medium">快捷操作</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-2">
          {actions.map((action, index) => (
            <motion.div
              key={action.label}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2, delay: index * 0.03 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <Button
                variant={action.variant}
                className="h-9 w-full justify-start text-xs"
              >
                <action.icon className="mr-2 h-3.5 w-3.5" />
                {action.label}
              </Button>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
