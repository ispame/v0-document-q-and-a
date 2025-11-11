import type { NextRequest } from "next/server"
import { generateText } from "ai"

export async function POST(request: NextRequest) {
  try {
    const { conversationId, message, documents, history } = await request.json()

    const context =
      documents && documents.length > 0
        ? `以下是用户上传的文档内容:\n\n${documents
            .map((doc: { file_name: string; content: string }) => `文件名: ${doc.file_name}\n内容:\n${doc.content}`)
            .join("\n\n---\n\n")}`
        : "用户尚未上传任何文档。"

    const conversationHistory =
      history
        ?.map((msg: { role: string; content: string }) => `${msg.role === "user" ? "用户" : "AI"}: ${msg.content}`)
        .join("\n") || ""

    // Call AI to generate response
    const { text } = await generateText({
      model: "openai/gpt-4o-mini",
      prompt: `你是一个智能文档问答助手。你的任务是根据用户上传的文档内容来回答问题。

${context}

对话历史:
${conversationHistory}

用户问题: ${message}

请基于上述文档内容回答用户的问题。如果文档中没有相关信息，请礼貌地告知用户。`,
    })

    return Response.json({ answer: text })
  } catch (error) {
    console.error("Chat API error:", error)
    return Response.json({ error: "处理请求时出错" }, { status: 500 })
  }
}
