export interface Conversation {
  id: string
  title: string
  created_at: string
  updated_at: string
}

export interface Document {
  id: string
  conversation_id: string | null
  file_name: string
  file_url: string
  file_size: number | null
  file_type: string | null
  content: string
  created_at: string
}

export interface Message {
  id: string
  conversation_id: string
  role: "user" | "assistant"
  content: string
  created_at: string
}
