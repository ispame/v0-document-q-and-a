"use client"

import { useState, useEffect } from "react"
import { storage } from "@/lib/storage"
import type { Document } from "@/lib/types"
import { FileText, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"

interface DocumentListProps {
  conversationId: string
}

export function DocumentList({ conversationId }: DocumentListProps) {
  const [documents, setDocuments] = useState<Document[]>([])

  useEffect(() => {
    loadDocuments()
  }, [conversationId])

  function loadDocuments() {
    const docs = storage.getDocuments(conversationId)
    setDocuments(docs)
  }

  function handleDelete(docId: string) {
    if (confirm("确定要删除这个文档吗？")) {
      const allDocs = storage.getDocuments(conversationId)
      const filtered = allDocs.filter((d) => d.id !== docId)
      // Update localStorage by re-saving all documents except the deleted one
      localStorage.setItem(
        "doc-qa-documents",
        JSON.stringify(
          JSON.parse(localStorage.getItem("doc-qa-documents") || "[]").filter((d: Document) => d.id !== docId),
        ),
      )
      loadDocuments()
    }
  }

  function formatFileSize(bytes: number | null): string {
    if (!bytes) return "未知"
    if (bytes < 1024) return bytes + " B"
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB"
    return (bytes / (1024 * 1024)).toFixed(1) + " MB"
  }

  if (documents.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <FileText className="w-12 h-12 mx-auto opacity-50 mb-3" />
        <p className="text-sm">暂无上传文档</p>
      </div>
    )
  }

  return (
    <ScrollArea className="h-[300px]">
      <div className="space-y-2 p-4">
        {documents.map((doc) => (
          <div
            key={doc.id}
            className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
          >
            <FileText className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{doc.file_name}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {formatFileSize(doc.file_size)} · {new Date(doc.created_at).toLocaleDateString("zh-CN")}
              </p>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleDelete(doc.id)}
              className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}
      </div>
    </ScrollArea>
  )
}
