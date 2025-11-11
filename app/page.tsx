"use client"

import { useState, useEffect } from "react"
import { ConversationList } from "@/components/conversation-list"
import { ChatInterface } from "@/components/chat-interface"
import { DocumentSidebar } from "@/components/document-sidebar"
import { NetworkStatus } from "@/components/network-status"
import { storage } from "@/lib/storage"
import type { Conversation } from "@/lib/types"
import { FileText, MessageSquare } from "lucide-react"

export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadConversations()
  }, [])

  function loadConversations() {
    setLoading(true)
    const data = storage.getConversations()
    setConversations(data)
    if (data.length > 0 && !currentConversation) {
      setCurrentConversation(data[0])
    }
    setLoading(false)
  }

  function createNewConversation() {
    const newConversation: Conversation = {
      id: storage.generateId(),
      title: "新对话",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    storage.saveConversation(newConversation)
    setConversations([newConversation, ...conversations])
    setCurrentConversation(newConversation)
  }

  function deleteConversation(id: string) {
    storage.deleteConversation(id)
    const updatedConversations = conversations.filter((c) => c.id !== id)
    setConversations(updatedConversations)

    // If deleting current conversation, switch to another or null
    if (currentConversation?.id === id) {
      setCurrentConversation(updatedConversations.length > 0 ? updatedConversations[0] : null)
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <NetworkStatus />

      {/* 左侧边栏 - 对话列表 */}
      <aside className="w-80 border-r border-border bg-card flex flex-col">
        <div className="p-4 border-b border-border">
          <h1 className="text-xl font-semibold flex items-center gap-2 text-foreground">
            <FileText className="w-5 h-5" />
            智能文档问答
          </h1>
        </div>
        <ConversationList
          conversations={conversations}
          currentConversation={currentConversation}
          onSelectConversation={setCurrentConversation}
          onNewConversation={createNewConversation}
          onRefresh={loadConversations}
          onDeleteConversation={deleteConversation}
          loading={loading}
        />
      </aside>

      {/* 主内容区域 */}
      <main className="flex-1 flex flex-col min-w-0">
        {currentConversation ? (
          <>
            <div className="border-b border-border bg-card p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-medium text-foreground flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  {currentConversation.title}
                </h2>
              </div>
            </div>
            <div className="flex-1 flex min-h-0">
              <ChatInterface conversation={currentConversation} onUpdateTitle={loadConversations} />
              <DocumentSidebar conversationId={currentConversation.id} onDocumentsChange={loadConversations} />
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            <div className="text-center space-y-4">
              <FileText className="w-16 h-16 mx-auto opacity-50" />
              <p className="text-lg">选择或创建一个对话开始使用</p>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
