import type { Conversation, Message, Document } from "./types"

const STORAGE_KEYS = {
  CONVERSATIONS: "doc-qa-conversations",
  MESSAGES: "doc-qa-messages",
  DOCUMENTS: "doc-qa-documents",
}

export const storage = {
  // Conversations
  getConversations(): Conversation[] {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem(STORAGE_KEYS.CONVERSATIONS)
    return data ? JSON.parse(data) : []
  },

  saveConversation(conversation: Conversation): void {
    const conversations = this.getConversations()
    const index = conversations.findIndex((c) => c.id === conversation.id)
    if (index >= 0) {
      conversations[index] = conversation
    } else {
      conversations.unshift(conversation)
    }
    localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(conversations))
  },

  deleteConversation(id: string): void {
    const conversations = this.getConversations().filter((c) => c.id !== id)
    localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(conversations))
    // Also delete related messages and documents
    this.deleteMessagesByConversation(id)
    this.deleteDocumentsByConversation(id)
  },

  // Messages
  getMessages(conversationId: string): Message[] {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem(STORAGE_KEYS.MESSAGES)
    const allMessages: Message[] = data ? JSON.parse(data) : []
    return allMessages.filter((m) => m.conversation_id === conversationId)
  },

  saveMessage(message: Message): void {
    const data = localStorage.getItem(STORAGE_KEYS.MESSAGES)
    const messages: Message[] = data ? JSON.parse(data) : []
    messages.push(message)
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages))
  },

  deleteMessagesByConversation(conversationId: string): void {
    const data = localStorage.getItem(STORAGE_KEYS.MESSAGES)
    const messages: Message[] = data ? JSON.parse(data) : []
    const filtered = messages.filter((m) => m.conversation_id !== conversationId)
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(filtered))
  },

  // Documents
  getDocuments(conversationId: string): Document[] {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem(STORAGE_KEYS.DOCUMENTS)
    const allDocuments: Document[] = data ? JSON.parse(data) : []
    return allDocuments.filter((d) => d.conversation_id === conversationId)
  },

  saveDocument(document: Document): void {
    const data = localStorage.getItem(STORAGE_KEYS.DOCUMENTS)
    const documents: Document[] = data ? JSON.parse(data) : []
    documents.push(document)
    localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(documents))
  },

  deleteDocumentsByConversation(conversationId: string): void {
    const data = localStorage.getItem(STORAGE_KEYS.DOCUMENTS)
    const documents: Document[] = data ? JSON.parse(data) : []
    const filtered = documents.filter((d) => d.conversation_id !== conversationId)
    localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(filtered))
  },

  // Utility
  generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  },
}
