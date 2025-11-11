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
  onDragStateChange?: (isDragging: boolean) => void
}

export function DocumentUpload({ conversationId, onUploadComplete, onDragStateChange }: DocumentUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const [isDragging, setIsDragging] = useState(false)

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(e.target.files || [])
    setFiles((prev) => [...prev, ...selectedFiles])
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
    onDragStateChange?.(true)
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    onDragStateChange?.(false)
  }

  async function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    onDragStateChange?.(false)

    const droppedFiles = Array.from(e.dataTransfer.files).filter((file) => {
      const allowedTypes = [".txt", ".md", ".pdf", ".doc", ".docx"]
      return allowedTypes.some((type) => file.name.toLowerCase().endsWith(type))
    })

    if (droppedFiles.length > 0) {
      setFiles((prev) => [...prev, ...droppedFiles])
    }
  }

  async function uploadDocuments() {
    await uploadFiles(files)
  }

  async function uploadFiles(files: File[]) {
    if (files.length === 0) return

    setUploading(true)
    try {
      for (const file of files) {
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
    <div
      className={`border-2 border-dashed rounded-lg p-4 transition-colors ${
        isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="flex flex-col items-center gap-4">
        <div className="text-center">
          <Upload className={`w-8 h-8 mx-auto mb-2 ${isDragging ? "text-primary" : "text-muted-foreground"}`} />
          <p className="text-sm text-muted-foreground">
            {isDragging ? "松开鼠标上传文件" : "拖拽文件到此处或点击选择文件"}
          </p>
          <p className="text-xs text-muted-foreground mt-1">支持 .txt, .md, .pdf, .doc, .docx</p>
        </div>

        {files.length > 0 && (
          <div className="w-full space-y-2">
            {files.map((file, index) => (
              <div key={index} className="flex items-center gap-2 bg-muted px-3 py-2 rounded-lg">
                <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <span className="text-sm text-foreground flex-1 truncate">{file.name}</span>
                <span className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setFiles((prev) => prev.filter((_, i) => i !== index))}
                  className="h-6 w-6 p-0"
                >
                  <X className="w-3 h-3" />
                </Button>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2">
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
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                上传中...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                上传文档
              </>
            )}
          </Button>

          {files.length > 0 && (
            <Button size="sm" onClick={uploadDocuments} disabled={uploading}>
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  上传中...
                </>
              ) : (
                `上传 ${files.length} 个文件`
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
