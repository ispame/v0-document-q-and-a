"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Send, Loader2 } from "lucide-react"
import { storage } from "@/lib/storage"
import type { Conversation, Message } from "@/lib/types"
import { cn } from "@/lib/utils"

interface ChatInterfaceProps {
  conversation: Conversation
  onUpdateTitle: () => void
}

export function ChatInterface({ conversation, onUpdateTitle }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    loadMessages()
  }, [conversation.id])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  function loadMessages() {
    const data = storage.getMessages(conversation.id)
    setMessages(data)
  }

  function scrollToBottom() {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" })
    }
  }

  async function handleSendMessage() {
    if (!input.trim() || loading) return

    const userMessage = input.trim()
    setInput("")
    setLoading(true)

    try {
      const userMsg: Message = {
        id: storage.generateId(),
        conversation_id: conversation.id,
        role: "user",
        content: userMessage,
        created_at: new Date().toISOString(),
      }
      storage.saveMessage(userMsg)
      setMessages((prev) => [...prev, userMsg])

      const documents = storage.getDocuments(conversation.id)
      const history = storage.getMessages(conversation.id).slice(-10) // Last 10 messages for context

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: conversation.id,
          message: userMessage,
          documents: documents.map((d) => ({ file_name: d.file_name, content: d.content })),
          history: history.map((h) => ({ role: h.role, content: h.content })),
        }),
      })

      if (!response.ok) throw new Error("AI 响应失败")

      const { answer } = await response.json()

      const aiMsg: Message = {
        id: storage.generateId(),
        conversation_id: conversation.id,
        role: "assistant",
        content: answer,
        created_at: new Date().toISOString(),
      }
      storage.saveMessage(aiMsg)
      setMessages((prev) => [...prev, aiMsg])

      if (messages.length === 0) {
        const updatedConversation: Conversation = {
          ...conversation,
          title: userMessage.slice(0, 30) + (userMessage.length > 30 ? "..." : ""),
          updated_at: new Date().toISOString(),
        }
        storage.saveConversation(updatedConversation)
        onUpdateTitle()
      }
    } catch (error) {
      console.error("Error sending message:", error)
      alert("发送失败，请重试")
    } finally {
      setLoading(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className="flex-1 flex flex-col">
      <ScrollArea className="flex-1 p-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <p className="text-lg mb-2">开始对话</p>
              <p className="text-sm">上传文档后，您可以针对文档内容提问</p>
            </div>
          )}
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn("flex gap-3", message.role === "user" ? "justify-end" : "justify-start")}
            >
              <div
                className={cn(
                  "max-w-[80%] rounded-lg px-4 py-3",
                  message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
                )}
              >
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                <p className="text-xs mt-2 opacity-70">
                  {new Date(message.created_at).toLocaleTimeString("zh-CN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-3 justify-start">
              <div className="bg-muted rounded-lg px-4 py-3">
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
              </div>
            </div>
          )}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      <div className="border-t border-border bg-card p-4">
        <div className="max-w-3xl mx-auto flex gap-3">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入您的问题..."
            className="min-h-[60px] max-h-[200px] resize-none"
            disabled={loading}
          />
          <Button onClick={handleSendMessage} disabled={loading || !input.trim()} size="lg" className="px-6">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </Button>
        </div>
      </div>
    </div>
  )
}
