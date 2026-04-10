"use client"

import { motion, type HTMLMotionProps } from "framer-motion"
import { cn } from "@/lib/utils"
import { forwardRef } from "react"

// 卡片容器动画
export const MotionCard = forwardRef<
  HTMLDivElement,
  HTMLMotionProps<"div"> & { className?: string }
>(({ className, children, ...props }, ref) => (
  <motion.div
    ref={ref}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    whileHover={{ 
      y: -2,
      boxShadow: "0 10px 40px -10px rgba(0,0,0,0.1)",
    }}
    transition={{ 
      duration: 0.2,
      ease: "easeOut"
    }}
    className={cn(
      "bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm",
      className
    )}
    {...props}
  >
    {children}
  </motion.div>
))
MotionCard.displayName = "MotionCard"

// 列表项动画
export const MotionListItem = forwardRef<
  HTMLDivElement,
  HTMLMotionProps<"div"> & { className?: string; index?: number }
>(({ className, children, index = 0, ...props }, ref) => (
  <motion.div
    ref={ref}
    initial={{ opacity: 0, x: -10 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ 
      duration: 0.2,
      delay: index * 0.05,
      ease: "easeOut"
    }}
    whileHover={{ 
      backgroundColor: "rgba(0,0,0,0.02)",
      transition: { duration: 0.15 }
    }}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
))
MotionListItem.displayName = "MotionListItem"

// 按钮动画
export const MotionButton = forwardRef<
  HTMLButtonElement,
  HTMLMotionProps<"button"> & { className?: string }
>(({ className, children, ...props }, ref) => (
  <motion.button
    ref={ref}
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    transition={{ duration: 0.1 }}
    className={className}
    {...props}
  >
    {children}
  </motion.button>
))
MotionButton.displayName = "MotionButton"

// 淡入动画容器
export const FadeIn = forwardRef<
  HTMLDivElement,
  HTMLMotionProps<"div"> & { className?: string; delay?: number }
>(({ className, children, delay = 0, ...props }, ref) => (
  <motion.div
    ref={ref}
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ 
      duration: 0.3,
      delay,
      ease: "easeOut"
    }}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
))
FadeIn.displayName = "FadeIn"

// 交错动画容器
export const StaggerContainer = forwardRef<
  HTMLDivElement,
  HTMLMotionProps<"div"> & { className?: string; staggerDelay?: number }
>(({ className, children, staggerDelay = 0.1, ...props }, ref) => (
  <motion.div
    ref={ref}
    initial="hidden"
    animate="visible"
    variants={{
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: {
          staggerChildren: staggerDelay
        }
      }
    }}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
))
StaggerContainer.displayName = "StaggerContainer"

export const StaggerItem = forwardRef<
  HTMLDivElement,
  HTMLMotionProps<"div"> & { className?: string }
>(({ className, children, ...props }, ref) => (
  <motion.div
    ref={ref}
    variants={{
      hidden: { opacity: 0, y: 20 },
      visible: { 
        opacity: 1, 
        y: 0,
        transition: {
          duration: 0.3,
          ease: "easeOut"
        }
      }
    }}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
))
StaggerItem.displayName = "StaggerItem"

// 悬浮卡片效果
export const HoverCard = forwardRef<
  HTMLDivElement,
  HTMLMotionProps<"div"> & { className?: string }
>(({ className, children, ...props }, ref) => (
  <motion.div
    ref={ref}
    whileHover={{ 
      y: -4,
      transition: { duration: 0.2, ease: "easeOut" }
    }}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
))
HoverCard.displayName = "HoverCard"
