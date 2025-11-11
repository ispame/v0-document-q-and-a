"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Upload, FileText, X, Loader2 } from "lucide-react"
import { storage } from "@/lib/storage"
import type { Document } from "@/lib/types"

interface DocumentUploadProps {
  conversationId: string
  onUploadComplete: () => void
}

export function DocumentUpload({ conversationId, onUploadComplete }: DocumentUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [files, setFiles] = useState<File[]>([])

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(e.target.files || [])
    setFiles((prev) => [...prev, ...selectedFiles])
  }

  async function uploadDocuments() {
    if (files.length === 0) return

    setUploading(true)
    try {
      for (const file of files) {
        const text = await file.text()

        const document: Document = {
          id: storage.generateId(),
          conversation_id: conversationId,
          file_name: file.name,
          file_url: "", // Not needed for localStorage
          file_size: file.size,
          file_type: file.type,
          content: text,
          created_at: new Date().toISOString(),
        }

        storage.saveDocument(document)
      }

      setFiles([])
      onUploadComplete()
      alert(`成功上传 ${files.length} 个文档！`)
    } catch (error) {
      console.error("Error uploading documents:", error)
      alert("上传失败，请重试")
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="flex items-center gap-2">
      {files.length > 0 && (
        <div className="flex items-center gap-2 bg-muted px-3 py-1.5 rounded-lg">
          <FileText className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm text-foreground">{files.length} 个文件</span>
          <Button size="sm" variant="ghost" onClick={() => setFiles([])} className="h-5 w-5 p-0">
            <X className="w-3 h-3" />
          </Button>
        </div>
      )}

      <input
        type="file"
        id="file-upload"
        className="hidden"
        multiple
        accept=".txt,.md,.pdf,.doc,.docx"
        onChange={handleFileSelect}
        disabled={uploading}
      />

      <Button
        size="sm"
        variant="outline"
        onClick={() => document.getElementById("file-upload")?.click()}
        disabled={uploading}
      >
        <Upload className="w-4 h-4 mr-2" />
        选择文件
      </Button>

      {files.length > 0 && (
        <Button size="sm" onClick={uploadDocuments} disabled={uploading}>
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              上传中...
            </>
          ) : (
            "上传"
          )}
        </Button>
      )}
    </div>
  )
}
