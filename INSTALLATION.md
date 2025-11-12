# 本地安装指南

## 安装步骤

### 方法一：使用 pnpm（推荐）

\`\`\`bash
# 安装 pnpm
npm install -g pnpm

# 使用 pnpm 安装依赖
pnpm install
\`\`\`

### 方法二：使用 npm 并跳过有问题的脚本

\`\`\`bash
# 清理缓存
npm cache clean --force

# 删除已有的 node_modules 和 lock 文件
rm -rf node_modules package-lock.json

# 使用 --ignore-scripts 跳过 postinstall 脚本
npm install --ignore-scripts

# 如果仍然失败，尝试使用 legacy peer deps
npm install --legacy-peer-deps --ignore-scripts
\`\`\`

### 方法三：使用 yarn

\`\`\`bash
# 安装 yarn
npm install -g yarn

# 使用 yarn 安装
yarn install
\`\`\`

## 常见问题

### napi-postinstall 错误

如果遇到 `napi-postinstall: command not found` 错误：

1. **临时解决方案**：使用 `--ignore-scripts` 标志
   \`\`\`bash
   npm install --ignore-scripts
   \`\`\`

2. **永久解决方案**：项目已添加 `.npmrc` 配置文件来处理这个问题

### 在无网络环境下安装

1. 在有网络的环境下先安装依赖：
   \`\`\`bash
   npm install
   \`\`\`

2. 将整个项目文件夹（包括 node_modules）复制到离线环境

3. 或者使用 npm pack 创建离线包：
   \`\`\`bash
   # 在有网络的机器上
   npm pack
   
   # 复制 .tgz 文件到离线机器
   npm install ./my-v0-project-0.1.0.tgz
   \`\`\`

## 运行项目

安装完成后，运行以下命令启动开发服务器：

\`\`\`bash
npm run dev
\`\`\`

访问 http://localhost:3000 查看应用。

## 构建生产版本

\`\`\`bash
# 构建
npm run build

# 启动生产服务器
npm run start
\`\`\`

## Docker 部署（离线环境推荐）

如果需要在离线环境部署，可以使用 Docker：

\`\`\`dockerfile
# 创建 Dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --legacy-peer-deps --ignore-scripts

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
\`\`\`

构建和运行：
\`\`\`bash
docker build -t doc-qa-app .
docker run -p 3000:3000 doc-qa-app
