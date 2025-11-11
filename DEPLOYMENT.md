# 离线部署指南

## 功能说明

本系统支持两种模式：

### 1. 在线模式（完整功能）
- 文档上传和管理
- AI智能问答（基于OpenAI API）
- 对话历史管理
- 数据持久化（localStorage）

### 2. 离线模式（受限功能）
- ✅ 文档上传和管理
- ✅ 查看已有对话和文档
- ✅ 数据持久化（localStorage）
- ❌ AI问答功能（需要网络连接）

## 部署方式

### 方式一：在线部署（Vercel）

1. 在v0.app中点击"Publish"按钮
2. 代码自动推送到GitHub并部署到Vercel
3. 访问Vercel提供的URL即可使用
4. 支持PWA安装，可添加到主屏幕

### 方式二：本地离线部署

#### 前置要求
- Node.js 18+
- npm 或 yarn

#### 部署步骤

1. 克隆或下载代码仓库
\`\`\`bash
git clone <your-repo-url>
cd v0-document-q-and-a
\`\`\`

2. 安装依赖
\`\`\`bash
npm install
\`\`\`

3. 构建生产版本
\`\`\`bash
npm run build
\`\`\`

4. 启动本地服务器
\`\`\`bash
npm start
\`\`\`

5. 访问 http://localhost:3000

#### 离线使用说明

1. 首次访问需要联网，以便加载和缓存应用资源
2. 缓存完成后，可以断网使用
3. 断网状态下：
   - 可以上传和管理文档
   - 可以查看历史对话
   - 无法使用AI问答（需要调用OpenAI API）
4. 恢复网络后，AI问答功能自动恢复

#### PWA 安装（推荐）

在浏览器中访问应用后，可以"安装到主屏幕"：

- **Chrome/Edge**: 地址栏右侧会出现安装图标
- **Safari**: 分享菜单 → 添加到主屏幕
- **Firefox**: 菜单 → 安装

安装后可以像原生应用一样使用，支持离线访问。

## 数据存储

所有数据存储在浏览器的 localStorage 中：
- 对话列表：`doc-qa-conversations`
- 消息记录：`doc-qa-messages`
- 文档内容：`doc-qa-documents`

**注意事项**：
- 数据仅存储在当前浏览器中
- 清除浏览器数据会导致数据丢失
- 建议定期导出重要对话内容
- localStorage限制约5-10MB，注意文档大小

## 配置大模型API（可选）

如需在离线环境使用本地大模型，可修改 `app/api/chat/route.ts`：

\`\`\`typescript
// 将 OpenAI API 替换为本地大模型API
const { text } = await generateText({
  model: "your-local-model", // 修改为本地模型
  prompt: "...",
})
\`\`\`

支持的本地大模型方案：
- Ollama
- LocalAI
- LM Studio
- 其他兼容OpenAI API格式的本地服务

## 故障排查

### Service Worker 未注册
- 检查浏览器控制台是否有错误
- 确保使用HTTPS或localhost访问
- 清除浏览器缓存后重试

### 离线模式下无法加载页面
- 首次访问必须联网加载资源
- 检查Service Worker是否已激活
- 尝试刷新页面

### AI问答失败
- 检查网络连接状态
- 确认API密钥配置正确
- 查看浏览器控制台错误信息
