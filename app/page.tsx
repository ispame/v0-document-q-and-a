"use client"

import { useState, useEffect } from "react"
import { ConversationList } from "@/components/conversation-list"
import { ChatInterface } from "@/components/chat-interface"
import { DocumentUpload } from "@/components/document-upload"
import { DocumentList } from "@/components/document-list"
import { storage } from "@/lib/storage"
import type { Conversation } from "@/lib/types"
import { FileText, MessageSquare, Files } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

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

  return (
    <div className="flex h-screen bg-background">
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
          loading={loading}
        />
      </aside>

      {/* 主内容区域 */}
      <main className="flex-1 flex flex-col">
        {currentConversation ? (
          <>
            <div className="border-b border-border bg-card p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-medium text-foreground flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  {currentConversation.title}
                </h2>
                <div className="flex items-center gap-2">
                  <Sheet>
                    <SheetTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Files className="w-4 h-4 mr-2" />
                        查看文档
                      </Button>
                    </SheetTrigger>
                    <SheetContent>
                      <SheetHeader>
                        <SheetTitle>已上传文档</SheetTitle>
                        <SheetDescription>管理当前对话的文档列表</SheetDescription>
                      </SheetHeader>
                      <div className="mt-6">
                        <DocumentList conversationId={currentConversation.id} />
                      </div>
                    </SheetContent>
                  </Sheet>
                  <DocumentUpload conversationId={currentConversation.id} onUploadComplete={loadConversations} />
                </div>
              </div>
            </div>
            <ChatInterface conversation={currentConversation} onUpdateTitle={loadConversations} />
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
