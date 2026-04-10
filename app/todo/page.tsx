"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import {
  CheckCircle2, Circle, ListTodo, Plus, Trash2,
  X, Save, MessageSquare, FileText, GripVertical, Send, Image as ImageIcon
} from "lucide-react"
import { Button } from "@/components/ui/button"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

const API = "http://127.0.0.1:8000"
const candy = {
  green: "#4ADE80", blue: "#60A5FA", purple: "#A78BFA",
  pink: "#F472B6", orange: "#FB923C", teal: "#2DD4BF",
}
const todoColors = [candy.green, candy.blue, candy.purple, candy.pink, candy.orange, candy.teal]
const pickColor = (id: string) => todoColors[Math.abs([...id].reduce((a, c) => a + c.charCodeAt(0), 0)) % todoColors.length]

interface Comment { id: string; todo_id: string; author: string; content: string; created_at: number }
interface SubTodoItem { id: string; parent_id: string; text: string; completed: boolean }
interface TodoItem { id: string; text: string; completed: boolean; markdown_note?: string; sub_todos?: SubTodoItem[]; comments?: Comment[]; created_at?: number }

// ── Markdown 渲染组件 (支持链接 + 图片) ──
function Md({ children }: { children: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-400 underline underline-offset-2 hover:text-blue-300 break-all">{children}</a>,
        img: ({ src, alt }) => <img src={src} alt={alt || ""} className="rounded-lg max-w-full max-h-48 my-1" />,
        p: ({ children }) => <p className="text-xs text-foreground/80 leading-relaxed mb-1 last:mb-0 break-words">{children}</p>,
        code: ({ children }) => <code className="text-[10px] bg-muted/40 px-1 py-0.5 rounded font-mono">{children}</code>,
      }}
    >
      {children}
    </ReactMarkdown>
  )
}

export default function TodoPage() {
  const [todos, setTodos] = useState<TodoItem[]>([])
  const [input, setInput] = useState("")
  const [selectedTodo, setSelectedTodo] = useState<TodoItem | null>(null)
  const [editingNote, setEditingNote] = useState("")
  const [commentInput, setCommentInput] = useState("")
  const [subInput, setSubInput] = useState("")
  const [noteMode, setNoteMode] = useState<"edit" | "preview">("edit")

  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [dragOverId, setDragOverId] = useState<string | null>(null)
  const [draggedSub, setDraggedSub] = useState<{id: string, parentId: string} | null>(null)

  useEffect(() => { fetchTodos() }, [])

  // 同步 selectedTodo 和 todos
  useEffect(() => {
    if (selectedTodo) {
      const updated = todos.find(t => t.id === selectedTodo.id)
      if (updated) setSelectedTodo(updated)
    }
  }, [todos])

  const fetchTodos = async () => {
    try {
      const res = await fetch(`${API}/api/todos`)
      setTodos(await res.json())
    } catch (e) { console.error("Failed to fetch todos", e) }
  }

  const addTodo = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return
    const t: TodoItem = { id: Date.now().toString(), text: input.trim(), completed: false, sub_todos: [], comments: [], markdown_note: "" }
    setTodos(prev => [...prev, t]); setInput("")
    await fetch(`${API}/api/todos`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(t) })
  }

  const toggleTodo = async (id: string, done: boolean) => {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, completed: !done } : t))
    await fetch(`${API}/api/todos/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ completed: !done }) })
  }

  const deleteTodo = async (id: string) => {
    setTodos(prev => prev.filter(t => t.id !== id))
    if (selectedTodo?.id === id) setSelectedTodo(null)
    await fetch(`${API}/api/todos/${id}`, { method: "DELETE" })
  }

  const saveNote = async (id: string) => {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, markdown_note: editingNote } : t))
    await fetch(`${API}/api/todos/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ markdown_note: editingNote }) })
  }

  const addComment = async (todoId: string) => {
    if (!commentInput.trim()) return
    const c: Comment = { id: Date.now().toString(), todo_id: todoId, author: "user", content: commentInput.trim(), created_at: Date.now() / 1000 }
    setTodos(prev => prev.map(t => t.id === todoId ? { ...t, comments: [...(t.comments || []), c] } : t))
    setCommentInput("")
    await fetch(`${API}/api/todos/comments`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(c) })
  }

  const deleteComment = async (todoId: string, commentId: string) => {
    setTodos(prev => prev.map(t => t.id === todoId ? { ...t, comments: t.comments?.filter(c => c.id !== commentId) } : t))
    await fetch(`${API}/api/todos/comments/${commentId}`, { method: "DELETE" })
  }

  const addSubTodo = async (parentId: string, e: React.FormEvent) => {
    e.preventDefault()
    if (!subInput.trim()) return
    const sub: SubTodoItem = { id: Date.now().toString(), parent_id: parentId, text: subInput.trim(), completed: false }
    setTodos(prev => prev.map(t => t.id === parentId ? { ...t, sub_todos: [...(t.sub_todos || []), sub] } : t))
    setSubInput("")
    await fetch(`${API}/api/todos/sub`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(sub) })
  }

  const toggleSubTodo = async (sub: SubTodoItem) => {
    setTodos(prev => prev.map(t => t.id === sub.parent_id ? { ...t, sub_todos: t.sub_todos?.map(s => s.id === sub.id ? { ...s, completed: !sub.completed } : s) } : t))
    await fetch(`${API}/api/todos/sub/${sub.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ completed: !sub.completed }) })
  }

  const deleteSubTodo = async (parentId: string, subId: string) => {
    setTodos(prev => prev.map(t => t.id === parentId ? { ...t, sub_todos: t.sub_todos?.filter(s => s.id !== subId) } : t))
    await fetch(`${API}/api/todos/sub/${subId}`, { method: "DELETE" })
  }

  const handleDropToSub = async (sourceId: string, targetId: string) => {
    const src = todos.find(t => t.id === sourceId)
    if (!src) return
    const sub: SubTodoItem = { id: Date.now().toString(), parent_id: targetId, text: src.text, completed: src.completed }
    setTodos(prev => prev.filter(t => t.id !== sourceId).map(t => t.id === targetId ? { ...t, sub_todos: [...(t.sub_todos || []), sub] } : t))
    await fetch(`${API}/api/todos/sub`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(sub) })
    await fetch(`${API}/api/todos/${sourceId}`, { method: "DELETE" })
  }

  const handlePromoteSub = async (parentId: string, subId: string) => {
    const parent = todos.find(t => t.id === parentId)
    const sub = parent?.sub_todos?.find(s => s.id === subId)
    if (!sub) return
    const newTodo: TodoItem = { id: Date.now().toString(), text: sub.text, completed: sub.completed, sub_todos: [], comments: [], markdown_note: "" }
    setTodos(prev => [newTodo, ...prev.map(t => t.id === parentId ? { ...t, sub_todos: t.sub_todos?.filter(s => s.id !== subId) } : t)])
    await fetch(`${API}/api/todos/sub/${subId}`, { method: "DELETE" })
    await fetch(`${API}/api/todos`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newTodo) })
  }

  const handleMoveSub = async (srcPId: string, subId: string, dstPId: string) => {
    if (srcPId === dstPId) return
    const srcP = todos.find(t => t.id === srcPId)
    const sub = srcP?.sub_todos?.find(s => s.id === subId)
    if (!sub) return
    const newSub: SubTodoItem = { id: Date.now().toString(), parent_id: dstPId, text: sub.text, completed: sub.completed }
    setTodos(prev => prev.map(t => {
      if (t.id === srcPId) return { ...t, sub_todos: t.sub_todos?.filter(s => s.id !== subId) }
      if (t.id === dstPId) return { ...t, sub_todos: [...(t.sub_todos || []), newSub] }
      return t
    }))
    await fetch(`${API}/api/todos/sub/${subId}`, { method: "DELETE" })
    await fetch(`${API}/api/todos/sub`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newSub) })
  }

  const openPanel = (todo: TodoItem) => {
    setSelectedTodo(todo)
    setEditingNote(todo.markdown_note || "")
    setCommentInput(""); setSubInput(""); setNoteMode("edit")
  }

  // 插入图片 markdown 到评论
  const insertImage = () => {
    const url = prompt("输入图片链接 URL:")
    if (url) setCommentInput(prev => `${prev}![image](${url})`)
  }

  const completedCount = todos.filter(t => t.completed).length

  return (
    <DashboardLayout>
      <div className="flex h-screen w-full bg-background relative overflow-hidden border-l border-border/30">
        {/* 左侧主列表 */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-border/50 bg-card/30 p-4 backdrop-blur-md z-10">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border-2 bg-card" style={{ borderColor: candy.green }}>
              <ListTodo className="h-4 w-4" style={{ color: candy.green }} />
            </div>
            <div>
              <h1 className="text-sm font-semibold tracking-wide text-foreground">开发计划</h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                <span style={{ color: candy.green }}>{completedCount} 已完成</span>
                <span className="mx-1.5 opacity-30">/</span>
                <span style={{ color: candy.blue }}>{todos.length - completedCount} 进行中</span>
              </p>
            </div>
            <div className="ml-auto h-1.5 w-36 bg-muted/40 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${todos.length === 0 ? 0 : (completedCount / todos.length) * 100}%` }}
                className="h-full rounded-full" style={{ background: candy.green }}
              />
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-2xl mx-auto">
              {/* Input */}
              <form onSubmit={addTodo} className="relative mb-6">
                <input
                  type="text" value={input} onChange={(e) => setInput(e.target.value)}
                  placeholder="记录新的灵感、需求或待修复的 Bug..."
                  className="w-full bg-card border-2 rounded-xl px-4 py-3 pr-24 text-sm focus:outline-none transition-colors font-mono placeholder:text-muted-foreground/40 text-foreground"
                  style={{ borderColor: input.trim() ? candy.green : `${candy.green}40` }}
                />
                <Button type="submit" disabled={!input.trim()} className="absolute right-2 top-2 bottom-2 h-auto rounded-lg px-4 text-white text-xs font-semibold disabled:opacity-30" style={{ background: candy.green }}>
                  <Plus className="w-4 h-4 mr-1" /> 新增
                </Button>
              </form>

              {/* 子任务升级投放区 */}
              {draggedSub && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                  className="w-full border-2 border-dashed p-3 rounded-xl flex items-center justify-center mb-4 text-sm font-bold cursor-copy"
                  style={{ borderColor: candy.teal, color: candy.teal, background: `${candy.teal}10` }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); handlePromoteSub(draggedSub.parentId, draggedSub.id); setDraggedSub(null) }}
                >
                  ↑ 释放升级为独立任务
                </motion.div>
              )}

              {/* Todo 列表 */}
              <div className="space-y-2.5">
                <AnimatePresence mode="popLayout">
                  {todos.map((todo) => {
                    const color = pickColor(todo.id)
                    const isSelected = selectedTodo?.id === todo.id
                    const isDragOver = dragOverId === todo.id
                    return (
                      <motion.div
                        key={todo.id} layout draggable
                        onDragStart={() => setDraggedId(todo.id)}
                        onDragEnd={() => { setDraggedId(null); setDragOverId(null) }}
                        onDragOver={(e) => { e.preventDefault(); if ((draggedId && draggedId !== todo.id) || (draggedSub && draggedSub.parentId !== todo.id)) setDragOverId(todo.id) }}
                        onDragLeave={() => { if (dragOverId === todo.id) setDragOverId(null) }}
                        onDrop={(e) => {
                          e.preventDefault()
                          if (draggedId && draggedId !== todo.id) { handleDropToSub(draggedId, todo.id); setDraggedId(null); setDragOverId(null) }
                          else if (draggedSub && draggedSub.parentId !== todo.id) { handleMoveSub(draggedSub.parentId, draggedSub.id, todo.id); setDraggedSub(null); setDragOverId(null) }
                        }}
                        initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        onClick={() => openPanel(todo)}
                        className={`group rounded-xl border-2 bg-card cursor-pointer transition-all duration-150 ${todo.completed ? "opacity-50" : ""} ${isDragOver ? "scale-[1.02] shadow-md" : "hover:shadow-sm"}`}
                        style={{ borderColor: isDragOver ? candy.teal : color }}
                      >
                        <div className="flex items-center gap-3 p-3">
                          <button
                            onClick={(e) => { e.stopPropagation(); toggleTodo(todo.id, todo.completed) }}
                            className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center"
                            style={{ color: todo.completed ? candy.green : color }}
                          >
                            {todo.completed ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                          </button>
                          <span className={`text-sm font-medium flex-1 truncate ${todo.completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
                            {todo.text}
                          </span>
                          <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            {(todo.comments?.length ?? 0) > 0 && (
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded text-muted-foreground" style={{ background: `${color}15` }}>{todo.comments?.length}</span>
                            )}
                            {(todo.sub_todos?.length ?? 0) > 0 && (
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded text-muted-foreground" style={{ background: `${color}15` }}>{todo.sub_todos?.length} sub</span>
                            )}
                            <button onClick={(e) => { e.stopPropagation(); deleteTodo(todo.id) }} className="p-1 text-muted-foreground hover:text-rose-500 rounded transition-colors">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* 内联子任务 */}
                        {(todo.sub_todos?.length ?? 0) > 0 && (
                          <div className="px-3 pb-2.5 pl-11 space-y-0.5">
                            {todo.sub_todos?.map(sub => (
                              <div
                                key={sub.id} draggable
                                onDragStart={(e) => { e.stopPropagation(); setDraggedSub({ id: sub.id, parentId: todo.id }) }}
                                onDragEnd={(e) => { e.stopPropagation(); setDraggedSub(null) }}
                                onClick={(e) => e.stopPropagation()}
                                className="flex items-center group/sub py-0.5 cursor-grab active:cursor-grabbing hover:bg-muted/20 rounded px-1 transition-colors"
                              >
                                <GripVertical className="w-3 h-3 mr-1 text-muted-foreground/15 group-hover/sub:text-muted-foreground/40" />
                                <button onClick={() => toggleSubTodo(sub)} className="mr-2" style={{ color: sub.completed ? candy.green : `${color}80` }}>
                                  {sub.completed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                                </button>
                                <span className={`text-[12px] ${sub.completed ? "line-through text-muted-foreground/40" : "text-foreground/70"}`}>{sub.text}</span>
                                <button onClick={() => deleteSubTodo(todo.id, sub.id)} className="ml-auto opacity-0 group-hover/sub:opacity-100 text-muted-foreground hover:text-rose-500 p-0.5">
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </motion.div>
                    )
                  })}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* ── 右侧详情面板 ── */}
        <AnimatePresence>
          {selectedTodo && (
            <motion.div
              key="panel"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 380, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="border-l-2 overflow-hidden flex flex-col h-full bg-card/50"
              style={{ borderColor: pickColor(selectedTodo.id) }}
            >
              <div className="w-[380px] flex flex-col h-full">
                {/* Header */}
                <div className="flex items-center gap-3 p-4 border-b border-border/30">
                  <div className="w-1.5 h-8 rounded-full" style={{ background: pickColor(selectedTodo.id) }} />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-foreground truncate">{selectedTodo.text}</h3>
                    <p className="text-[10px] text-muted-foreground font-mono mt-0.5">
                      {selectedTodo.completed ? "✅ 已完成" : "🔵 进行中"} · {selectedTodo.sub_todos?.length || 0} 子任务 · {selectedTodo.comments?.length || 0} 评论
                    </p>
                  </div>
                  <button onClick={() => setSelectedTodo(null)} className="p-1.5 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted/30 transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-4 space-y-5">
                  {/* 子任务 */}
                  <section>
                    <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2.5">子任务</h4>
                    <div className="space-y-1 mb-2">
                      {selectedTodo.sub_todos?.map(sub => (
                        <div key={sub.id} className="flex items-center gap-2 py-1 px-2 rounded-lg hover:bg-muted/20 group/sub transition-colors">
                          <button onClick={() => toggleSubTodo(sub)} style={{ color: sub.completed ? candy.green : pickColor(selectedTodo.id) }}>
                            {sub.completed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                          </button>
                          <span className={`text-xs flex-1 ${sub.completed ? "line-through text-muted-foreground/40" : "text-foreground"}`}>{sub.text}</span>
                          <button onClick={() => deleteSubTodo(selectedTodo.id, sub.id)} className="opacity-0 group-hover/sub:opacity-100 text-muted-foreground hover:text-rose-500 p-0.5">
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <form onSubmit={(e) => addSubTodo(selectedTodo.id, e)} className="flex items-center gap-2 border-2 rounded-lg px-2.5 py-1.5" style={{ borderColor: `${pickColor(selectedTodo.id)}30` }}>
                      <Plus className="w-3.5 h-3.5 shrink-0" style={{ color: `${pickColor(selectedTodo.id)}60` }} />
                      <input type="text" value={subInput} onChange={(e) => setSubInput(e.target.value)} placeholder="添加子任务..." className="bg-transparent text-xs w-full focus:outline-none font-mono placeholder:text-muted-foreground/30 text-foreground" />
                    </form>
                  </section>

                  {/* 文档记录 */}
                  <section>
                    <div className="flex items-center justify-between mb-2.5">
                      <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1.5">
                        <FileText className="w-3 h-3" /> 文档
                      </h4>
                      <div className="flex items-center gap-1">
                        <button onClick={() => setNoteMode(noteMode === "edit" ? "preview" : "edit")} className="text-[10px] font-mono px-2 py-0.5 rounded transition-colors text-muted-foreground hover:text-foreground hover:bg-muted/30">
                          {noteMode === "edit" ? "预览" : "编辑"}
                        </button>
                        <button onClick={() => saveNote(selectedTodo.id)} className="text-[10px] font-mono px-2 py-0.5 rounded flex items-center gap-1 transition-colors" style={{ color: pickColor(selectedTodo.id), background: `${pickColor(selectedTodo.id)}12` }}>
                          <Save className="w-3 h-3" /> 保存
                        </button>
                      </div>
                    </div>
                    {noteMode === "edit" ? (
                      <textarea
                        value={editingNote} onChange={(e) => setEditingNote(e.target.value)}
                        placeholder="支持 Markdown，可添加链接 [text](url) 和图片 ![alt](url)..."
                        className="w-full h-40 bg-background border-2 rounded-lg p-3 text-xs font-mono text-foreground focus:outline-none resize-y leading-relaxed placeholder:text-muted-foreground/25"
                        style={{ borderColor: `${pickColor(selectedTodo.id)}25` }}
                      />
                    ) : (
                      <div className="min-h-[100px] bg-background border-2 rounded-lg p-3" style={{ borderColor: `${pickColor(selectedTodo.id)}25` }}>
                        {editingNote.trim() ? <Md>{editingNote}</Md> : <p className="text-xs text-muted-foreground/30 italic">暂无文档记录</p>}
                      </div>
                    )}
                  </section>

                  {/* 评论 */}
                  <section>
                    <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1.5 mb-2.5">
                      <MessageSquare className="w-3 h-3" /> 评论 ({selectedTodo.comments?.length || 0})
                    </h4>
                    <div className="space-y-2 mb-3">
                      {selectedTodo.comments?.map(c => (
                        <div key={c.id} className="p-2.5 rounded-lg border-2 group/c" style={{ borderColor: `${pickColor(selectedTodo.id)}20` }}>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[10px] font-bold" style={{ color: pickColor(selectedTodo.id) }}>{c.author}</span>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[9px] text-muted-foreground/40 font-mono">
                                {new Date(c.created_at * 1000).toLocaleString("zh-CN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                              </span>
                              <button onClick={() => deleteComment(selectedTodo.id, c.id)} className="opacity-0 group-hover/c:opacity-100 text-muted-foreground hover:text-rose-500">
                                <Trash2 className="w-2.5 h-2.5" />
                              </button>
                            </div>
                          </div>
                          <Md>{c.content}</Md>
                        </div>
                      ))}
                    </div>
                    {/* 评论输入 */}
                    <div className="border-2 rounded-lg overflow-hidden" style={{ borderColor: `${pickColor(selectedTodo.id)}30` }}>
                      <input
                        type="text" value={commentInput} onChange={(e) => setCommentInput(e.target.value)}
                        placeholder="支持 Markdown、链接、![img](url) 图片..."
                        onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) { e.preventDefault(); addComment(selectedTodo.id) } }}
                        className="w-full bg-transparent text-xs px-3 py-2 focus:outline-none font-mono placeholder:text-muted-foreground/25 text-foreground"
                      />
                      <div className="flex items-center justify-between px-2 py-1 border-t" style={{ borderColor: `${pickColor(selectedTodo.id)}15` }}>
                        <button onClick={insertImage} className="p-1 text-muted-foreground/40 hover:text-muted-foreground rounded transition-colors" title="插入图片">
                          <ImageIcon className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => addComment(selectedTodo.id)} disabled={!commentInput.trim()} className="p-1 disabled:opacity-20 rounded transition-colors" style={{ color: pickColor(selectedTodo.id) }}>
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </section>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DashboardLayout>
  )
}
