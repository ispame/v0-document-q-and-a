"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { storage } from "@/lib/storage"
import type { Document } from "@/lib/types"
import { FileText, X, ChevronRight, ChevronLeft, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

interface DocumentSidebarProps {
  conversationId: string
  onDocumentsChange?: () => void
}

export function DocumentSidebar({ conversationId, onDocumentsChange }: DocumentSidebarProps) {
  const [documents, setDocuments] = useState<Document[]>([])
  const [isOpen, setIsOpen] = useState(true)
  const [viewingDocument, setViewingDocument] = useState<Document | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    loadDocuments()
  }, [conversationId])

  function loadDocuments() {
    const docs = storage.getDocuments(conversationId)
    setDocuments(docs)
  }

  function handleDelete(e: React.MouseEvent, docId: string) {
    e.stopPropagation()
    if (confirm("确定要删除这个文档吗？")) {
      const allDocs = JSON.parse(localStorage.getItem("doc-qa-documents") || "[]")
      const filtered = allDocs.filter((d: Document) => d.id !== docId)
      localStorage.setItem("doc-qa-documents", JSON.stringify(filtered))
      loadDocuments()
      onDocumentsChange?.()
    }
  }

  function handleDoubleClick(doc: Document) {
    // Create a blob from the document content
    const blob = new Blob([doc.content], { type: doc.file_type || "text/plain" })
    const url = URL.createObjectURL(blob)

    // Create a temporary link and trigger download
    const link = document.createElement("a")
    link.href = url
    link.download = doc.file_name
    document.body.appendChild(link)
    link.click()

    // Clean up
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  function formatFileSize(bytes: number | null): string {
    if (!bytes) return "未知"
    if (bytes < 1024) return bytes + " B"
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB"
    return (bytes / (1024 * 1024)).toFixed(1) + " MB"
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault()
    e.stopPropagation()
    // Only set isDragging to false if leaving the sidebar container
    if (e.currentTarget === e.target) {
      setIsDragging(false)
    }
  }

  async function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const droppedFiles = Array.from(e.dataTransfer.files).filter((file) => {
      const allowedTypes = [".txt", ".md", ".pdf", ".doc", ".docx"]
      return allowedTypes.some((type) => file.name.toLowerCase().endsWith(type))
    })

    if (droppedFiles.length > 0) {
      setUploading(true)
      try {
        for (const file of droppedFiles) {
          const text = await file.text()
          const document: Document = {
            id: storage.generateId(),
            conversation_id: conversationId,
            file_name: file.name,
            file_url: "",
            file_size: file.size,
            file_type: file.type,
            content: text,
            created_at: new Date().toISOString(),
          }
          storage.saveDocument(document)
        }
        loadDocuments()
        onDocumentsChange?.()
      } catch (error) {
        console.error("Error uploading documents:", error)
        alert("上传失败，请重试")
      } finally {
        setUploading(false)
      }
    }
  }

  return (
    <>
      <div
        className={`relative h-full border-l border-border bg-card transition-all duration-300 ${
          isOpen ? "w-80" : "w-12"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setIsOpen(!isOpen)}
          className="absolute -left-3 top-4 z-10 h-6 w-6 rounded-full border border-border bg-background p-0 shadow-sm"
        >
          {isOpen ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>

        {isOpen && (
          <div className="flex h-full flex-col">
            <div className={`border-b border-border p-4 transition-colors ${isDragging ? "bg-primary/10" : ""}`}>
              <h3 className="text-sm font-semibold text-foreground">已上传文档</h3>
              <p className="text-xs text-muted-foreground mt-1">
                {isDragging ? "松开上传文件" : `共 ${documents.length} 个文件`}
              </p>
            </div>

            <ScrollArea className="flex-1">
              {uploading ? (
                <div className="flex flex-col items-center justify-center py-12 px-4">
                  <Loader2 className="w-8 h-8 text-primary animate-spin mb-3" />
                  <p className="text-sm text-muted-foreground">正在上传...</p>
                </div>
              ) : documents.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                  <FileText className="w-12 h-12 text-muted-foreground/50 mb-3" />
                  <p className="text-sm text-muted-foreground">暂无文档</p>
                  <p className="text-xs text-muted-foreground mt-1">拖拽文件到此处上传</p>
                </div>
              ) : (
                <div className="space-y-1 p-2">
                  {documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="group relative flex items-start gap-2 rounded-lg p-3 hover:bg-muted/50 transition-colors cursor-pointer"
                      onDoubleClick={() => handleDoubleClick(doc)}
                      title="双击下载并打开文档"
                    >
                      <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{doc.file_name}</p>
                        <p className="text-xs text-muted-foreground">{formatFileSize(doc.file_size)}</p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => handleDelete(e, doc.id)}
                        className="h-6 w-6 p-0 flex-shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        title="删除文档"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>
        )}
      </div>

      <Dialog open={!!viewingDocument} onOpenChange={() => setViewingDocument(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>{viewingDocument?.file_name}</DialogTitle>
          </DialogHeader>
          <ScrollArea className="h-[60vh] w-full rounded-md border p-4">
            <pre className="whitespace-pre-wrap text-sm text-foreground font-mono">{viewingDocument?.content}</pre>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  )
}
