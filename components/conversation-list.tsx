"use client"

import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { Conversation } from "@/lib/types"
import { Plus, MessageSquare, RefreshCw } from "lucide-react"
import { cn } from "@/lib/utils"

interface ConversationListProps {
  conversations: Conversation[]
  currentConversation: Conversation | null
  onSelectConversation: (conversation: Conversation) => void
  onNewConversation: () => void
  onRefresh: () => void
  loading: boolean
}

export function ConversationList({
  conversations,
  currentConversation,
  onSelectConversation,
  onNewConversation,
  onRefresh,
  loading,
}: ConversationListProps) {
  return (
    <div className="flex-1 flex flex-col">
      <div className="p-3 space-y-2">
        <Button onClick={onNewConversation} className="w-full justify-start gap-2" variant="default">
          <Plus className="w-4 h-4" />
          新建对话
        </Button>
        <Button
          onClick={onRefresh}
          variant="outline"
          size="sm"
          className="w-full justify-start gap-2 bg-transparent"
          disabled={loading}
        >
          <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
          刷新列表
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 space-y-2">
          {conversations.map((conversation) => (
            <button
              key={conversation.id}
              onClick={() => onSelectConversation(conversation)}
              className={cn(
                "w-full text-left p-3 rounded-lg transition-colors",
                "hover:bg-muted/50 flex items-start gap-3",
                currentConversation?.id === conversation.id ? "bg-primary/10 border border-primary/20" : "bg-muted/30",
              )}
            >
              <MessageSquare className="w-4 h-4 mt-1 flex-shrink-0 text-muted-foreground" />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate text-foreground">{conversation.title}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {new Date(conversation.updated_at).toLocaleDateString("zh-CN", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </button>
          ))}
          {conversations.length === 0 && !loading && (
            <p className="text-sm text-muted-foreground text-center py-8">暂无对话记录</p>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
