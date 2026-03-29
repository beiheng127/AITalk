# 🚀 NexTalk - AI 智能对话平台

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-16.1.1-black?logo=next.js)
![React](https://img.shields.io/badge/React-19.2.3-blue?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwind-css)
![Dify](https://img.shields.io/badge/Dify-API-10b981?logo=api)
![License](https://img.shields.io/badge/License-MIT-green)

**基于 Next.js + React 构建的现代化 AI 对话界面，对接 Dify 作为 AI 后端服务**

[功能特性](#-功能特性) • [技术栈](#-技术栈) • [快速开始](#-快速开始) • [项目结构](#-项目结构) • [核心功能](#-核心功能详解) • [部署指南](#-部署指南)

</div>

---

## 📖 项目简介

NexTalk 是一个**企业级 AI 对话平台**，使用最新的 Next.js 14 App Router 架构和 React 19 构建。它提供了一个美观、高性能的聊天界面，可以无缝对接 Dify AI 平台，让你快速拥有自己的 AI 助手。

###  为什么选择 NexTalk？

- ✅ **开箱即用**：配置简单，5 分钟即可部署
- ✅ **企业级架构**：代码规范，易于维护和扩展
- ✅ **流式响应**：支持打字机效果，实时显示 AI 思考过程
- ✅ **全平台适配**：完美支持桌面端和移动端
- ✅ **会话管理**：自动保存历史对话，支持多会话切换
- ✅ **Markdown 渲染**：完美展示代码、表格、公式等富文本内容

---

## ✨ 功能特性

### 💬 核心对话功能

- **流式对话**：像 ChatGPT 一样逐字显示 AI 回复，无需等待完整响应
- **多轮对话**：自动携带上下文，实现真正的智能对话
- **编辑消息**：可以编辑已发送的消息并重新获取回复
- **打断/重发**：支持中断 AI 回复并重新生成
- **代码高亮**：自动识别并高亮显示代码块
- **Markdown 支持**：完整支持 Markdown 语法，包括表格、公式、列表等

### 📋 会话管理

- **历史对话**：自动保存所有对话记录到本地存储
- **会话切换**：在多个对话之间快速切换
- **重命名会话**：自定义会话名称，方便管理
- **删除会话**：一键清理不需要的对话记录
- **搜索功能**：快速查找历史对话

### 🎨 界面特性

- **响应式设计**：自适应桌面端、平板、手机等各种屏幕尺寸
- **快捷操作**：预设常用功能快捷入口（写作、翻译、编程等）
- **深色模式**：支持深色/浅色主题切换（待实现）
- **动画效果**：流畅的过渡动画和加载动画
- **移动端优化**：针对触摸操作优化，支持侧边栏手势操作

### 🔒 安全特性

- **API 密钥保护**：通过 Next.js API Route 代理，避免密钥暴露
- **本地存储**：所有配置保存在用户浏览器，不会上传到服务器
- **权限控制**：可扩展的权限系统架构

---

## 🛠️ 技术栈详解

### 前端框架

| 技术 | 版本 | 用途 |
|------|------|------|
| **Next.js** | 16.1.1 | React 全栈框架，提供 App Router、API Routes 等能力 |
| **React** | 19.2.3 | 前端 UI 库，使用最新的并发特性 |
| **TypeScript** | 5.x | 类型安全的 JavaScript 超集 |

### 样式方案

| 技术 | 版本 | 用途 |
|------|------|------|
| **Tailwind CSS** | 4.x | 实用优先的 CSS 框架，快速构建响应式界面 |
| **Tailwind Merge** | 3.4.0 | 合并 Tailwind 类名，避免冲突 |
| **Clsx** | 2.1.1 | 条件类名工具 |

### 核心依赖

| 依赖 | 用途 |
|------|------|
| **Lucide React** | 精美的图标库，提供 1000+ 个图标 |
| **React Markdown** | 将 Markdown 内容渲染为 React 组件 |
| **React Syntax Highlighter** | 代码语法高亮显示 |
| **Remark GFM** | GitHub 风格的 Markdown 支持 |
| **@chatui/core** | 聊天 UI 组件库（可选） |

### 开发工具

| 工具 | 用途 |
|------|------|
| **ESLint** | 代码质量检查和规范 |
| **TypeScript** | 静态类型检查，提升开发体验 |

---

## 📦 项目结构

```
ai-chat-platform/
│
├── 📁 app/                          # Next.js App Router 页面目录
│   ├── layout.tsx                   # 根布局组件（全局样式、元数据）
│   ├── page.tsx                     # 首页（动态加载 ChatWindow）
│   └── api/                         # API 路由目录
│       └── chat/
│           └── route.ts             # 聊天 API 代理（保护 API 密钥）
│
├── 📁 components/                   # 可复用 UI 组件
│   ├── ChatWindow.tsx               # 聊天主窗口（核心组件）
│   ├── MessageInput.tsx             # 消息输入框（支持快捷命令）
│   ├── QuickActions.tsx             # 快捷操作按钮（预设功能）
│   ├── Sidebar.tsx                  # 侧边栏（历史对话列表）
│   ├── SettingsModal.tsx            # 设置弹窗（API 配置）
│   └── MarkdownRenderer.tsx         # Markdown 渲染器（代码高亮）
│
├── 📁 utils/                        # 工具函数
│   └── conversationManager.ts       # 会话管理器（LocalStorage 操作）
│
├── 📁 api/                          # API 服务层（前端调用）
│   └── chat.ts                      # Dify API 封装（已废弃，使用 API Route）
│
├──  public/                       # 静态资源
│   └── image/                       # 界面截图
│       ├── Page0A.png               # 首页设计
│       └── Page0B.png               # 对话界面
│
├──  .env.local.example            # 环境变量示例
├── 📄 next.config.ts                # Next.js 配置文件
├──  package.json                  # 项目依赖配置
├── 📄 tailwind.config.ts            # Tailwind CSS 配置
└──  tsconfig.json                 # TypeScript 配置
```

---

## 🚀 快速开始

### 前置要求

- **Node.js**: 18.17 或更高版本
- **包管理器**: npm / yarn / pnpm / bun（任选其一）
- **Dify 账号**: 需要 Dify 平台的 API Key

### 步骤 1：克隆项目

```bash
git clone https://github.com/your-username/nexTalk.git
cd NexTalk-dev
```

### 步骤 2：安装依赖

```bash
# 使用 npm
npm install

# 使用 yarn
yarn install

# 使用 pnpm
pnpm install

# 使用 bun
bun install
```

### 步骤 3：配置环境变量

```bash
# 复制环境变量示例文件
cp .env.local.example .env.local
```

编辑 `.env.local` 文件：

```env
# Dify API 配置（可选，也可在界面设置）
NEXT_PUBLIC_API_BASE_URL=https://api.dify.ai/v1
NEXT_PUBLIC_API_KEY=your-api-key-here
```

### 步骤 4：启动开发服务器

```bash
# 启动开发服务器
npm run dev

# 或者使用其他包管理器
yarn dev
pnpm dev
bun dev
```

打开浏览器访问 [http://localhost:3000](http://localhost:3000)

### 步骤 5：配置 API

1. 点击右上角的 **⚙️ 设置** 按钮
2. 输入你的 Dify API Base URL 和 API Key
3. 点击 **保存配置**

现在你可以开始和 AI 对话了！🎉

---

## 📚 核心功能详解

### 1️⃣ 流式对话系统

NexTalk 使用 **Server-Sent Events (SSE)** 技术实现流式对话：

```typescript
// 核心流程：
1. 用户发送消息
2. 前端调用 /api/chat 接口
3. API Route 转发请求到 Dify（携带 API Key）
4. Dify 返回流式响应（SSE 格式）
5. 前端逐字解析并显示内容
6. 实时更新 UI，无需等待完整响应
```

**技术亮点：**
- ✅ 使用 `ReadableStream` 处理流式数据
- ✅ 支持打字机效果，提升用户体验
- ✅ 自动处理错误和中断
- ✅ 支持 Markdown 实时渲染

### 2️⃣ 会话管理系统

使用 **LocalStorage** 实现本地会话存储：

```typescript
// 会话数据结构
interface Conversation {
  id: string;              // 唯一标识
  title: string;           // 会话标题
  messages: ChatMessage[]; // 消息列表
  createdAt: number;       // 创建时间
  updatedAt: number;       // 更新时间
}

// 核心操作
- getConversations()      // 获取所有会话
- createConversation()    // 创建新会话
- updateConversation()    // 更新会话
- deleteConversation()    // 删除会话
```

**技术亮点：**
- ✅ 自动保存，无需手动操作
- ✅ 智能生成会话标题
- ✅ 支持会话搜索和筛选
- ✅ 数据持久化，刷新不丢失

### 3️⃣ Markdown 渲染引擎

使用 `react-markdown` + `remark-gfm` + `react-syntax-highlighter` 实现完整的 Markdown 支持：

```typescript
// 支持的功能
- ✅ 标题、段落、列表
- ✅ 代码块（带语法高亮）
- ✅ 表格
- ✅ 链接、图片
- ✅ 引用、分割线
- ✅ 行内代码、粗体、斜体
- ✅ GitHub 风格 Markdown
```

### 4️⃣ API 安全代理

通过 Next.js API Route 保护 API 密钥：

```typescript
// 前端 → Next.js API Route → Dify API
// 优点：
// 1. API Key 不暴露给前端
// 2. 可以添加鉴权、限流等中间件
// 3. 统一错误处理和日志记录
```

**技术亮点：**
- ✅ 密钥保存在服务端环境变量
- ✅ 支持自定义鉴权逻辑
- ✅ 统一的错误处理
- ✅ 可扩展的中间件系统

### 5️⃣ 响应式布局

使用 Tailwind CSS 实现完美的响应式设计：

```tsx
// 移动端优先的设计思路
<div className="
  flex flex-col           // 垂直布局
  h-screen                // 占满全屏
  overflow-hidden         // 防止溢出
">
  {/* 导航栏：固定在顶部 */}
  <header className="flex-shrink-0 sticky top-0" />
  
  {/* 消息区域：自动填充剩余空间 */}
  <div className="flex-1 overflow-y-auto scroll-smooth" />
  
  {/* 输入框：固定在底部 */}
  <div className="flex-shrink-0 sticky bottom-0" />
</div>
```

**断点说明：**
- `sm`: 640px（平板及以上）
- `md`: 768px
- `lg`: 1024px（桌面端）
- `xl`: 1280px

---

## 🔌 Dify 配置指南

### 什么是 Dify？

[Dify](https://dify.ai) 是一个开源的 LLM 应用开发平台，提供：
- 🤖 多种 AI 模型支持（GPT、Claude、通义千问等）
- 🎯 可视化工作流编排
- 📊 数据标注和优化
- 🔌 丰富的 API 接口

### 获取 API Key

1. 访问 [Dify 官网](https://dify.ai)
2. 注册/登录账号
3. 创建或选择一个应用
4. 进入 **设置 → API** 页面
5. 复制 API Key 和 Base URL

### API 配置说明

| 配置项 | 说明 | 示例 |
|--------|------|------|
| **API Base URL** | Dify API 地址 | `https://api.dify.ai/v1` |
| **API Key** | 你的应用密钥 | `app-xxxxxxxxxxxxx` |

---

##  可用脚本

```bash
# 开发环境
npm run dev          # 启动开发服务器（热重载）

# 生产环境
npm run build        # 构建生产版本
npm run start        # 启动生产服务器

# 代码质量
npm run lint         # ESLint 代码检查
```

---

## 🌐 部署指南

### 方式 1：Vercel 部署（推荐）

[Vercel](https://vercel.com) 是 Next.js 官方部署平台，一键部署：

1. 将代码推送到 GitHub
2. 访问 [vercel.com](https://vercel.com)
3. 导入你的 GitHub 仓库
4. 配置环境变量
5. 点击 **Deploy**

**优点：**
- ✅ 全球 CDN 加速
- ✅ 自动 HTTPS
- ✅ 零配置部署
- ✅ 免费额度充足

### 方式 2：Docker 部署

```bash
# 构建镜像
docker build -t nexTalk .

# 运行容器
docker run -p 3000:3000 nexTalk
```

### 方式 3：传统服务器部署

```bash
# 1. 安装依赖
npm install

# 2. 构建项目
npm run build

# 3. 启动服务
npm run start

# 4. 使用 PM2 管理进程
npm install -g pm2
pm2 start npm --name "nexTalk" -- run start
```

---

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

### 开发流程

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

### 代码规范

- 使用 ESLint 检查代码
- 遵循 TypeScript 严格模式
- 使用有意义的变量名
- 添加必要的注释

---

## 📝 更新日志

### v0.1.0 (2026-03-27)

**新增功能：**
- ✅ 完整的流式对话系统
- ✅ 会话管理（创建、编辑、删除）
- ✅ Markdown 渲染和代码高亮
- ✅ 移动端响应式布局
- ✅ API 配置界面
- ✅ 快捷操作按钮

**优化改进：**
- ✅ 修复 ChatWindow 语法错误
- ✅ 优化弹窗居中显示
- ✅ 改进侧边栏移动端体验
- ✅ 添加平滑滚动效果
- ✅ 优化布局结构，防止溢出

---

## 📄 开源协议

MIT License - 详见 [LICENSE](LICENSE) 文件

---

## 🙏 致谢

- [Next.js](https://nextjs.org) - 强大的 React 框架
- [Dify](https://dify.ai) - 优秀的 AI 平台
- [Tailwind CSS](https://tailwindcss.com) - 实用的 CSS 框架
- [Lucide Icons](https://lucide.dev) - 精美的图标库

---

## 📮 联系方式

- **项目地址**: https://github.com/your-username/NexTalk-dev
- **问题反馈**: 请提交 Issue
- **邮箱**: your-email@example.com

---

<div align="center">

**如果这个项目对你有帮助，请给一个 ⭐️ Star 支持一下！**

Made with ❤️ by NexTalk Team

</div>
