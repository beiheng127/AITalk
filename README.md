# 🚀 AITalk - AI 智能对话平台

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-16.1.1-black?logo=next.js)
![React](https://img.shields.io/badge/React-19.2.3-blue?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwind-css)
![License](https://img.shields.io/badge/License-MIT-green)

**基于 Next.js + React 构建的现代化 AI 对话平台，对接 Dify 作为 AI 后端服务**

[功能特性](#-功能特性) • [技术栈](#-技术栈) • [快速开始](#-快速开始) • [部署指南](#-部署指南)

</div>

---

## 📖 项目简介

AITalk 是一个**企业级 AI 对话平台**，使用最新的 Next.js 16 App Router 架构和 React 19 构建。它提供了一个美观、高性能的聊天界面，可以无缝对接 Dify AI 平台，让你快速拥有自己的 AI 助手。

### ✨ 核心优势

- ✅ **开箱即用**：配置简单，5 分钟即可部署
- ✅ **企业级架构**：代码规范，易于维护和扩展
- ✅ **流式响应**：支持打字机效果，实时显示 AI 思考过程
- ✅ **全平台适配**：完美支持桌面端和移动端
- ✅ **会话管理**：自动保存历史对话，支持多会话切换
- ✅ **Markdown 渲染**：完美展示代码、表格、公式等富文本内容
- ✅ **API 安全**：通过 API Route 代理，保护 API 密钥不暴露

---

## 🎯 功能特性

### 💬 核心对话功能

- **流式对话**：像 ChatGPT 一样逐字显示 AI 回复，无需等待完整响应
- **多轮对话**：自动携带上下文，实现真正的智能对话
- **编辑消息**：可以编辑已发送的消息并重新获取回复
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
- **动画效果**：流畅的过渡动画和加载动画
- **移动端优化**：针对触摸操作优化，支持侧边栏手势操作

### 🔒 安全特性

- **API 密钥保护**：通过 Next.js API Route 代理，避免密钥暴露
- **本地存储**：所有配置保存在用户浏览器，不会上传到服务器

---

## 🛠️ 技术栈

### 前端框架

| 技术 | 版本 | 用途 |
|------|------|------|
| **Next.js** | 16.1.1 | React 全栈框架，提供 App Router、API Routes |
| **React** | 19.2.3 | 前端 UI 库，使用最新的并发特性 |
| **TypeScript** | 5.x | 类型安全的 JavaScript 超集 |

### 样式方案

| 技术 | 版本 | 用途 |
|------|------|------|
| **Tailwind CSS** | 4.x | 实用优先的 CSS 框架 |
| **Tailwind Merge** | 3.4.0 | 合并 Tailwind 类名 |
| **Clsx** | 2.1.1 | 条件类名工具 |

### 核心依赖

| 依赖 | 用途 |
|------|------|
| **Lucide React** | 精美的图标库 |
| **React Markdown** | Markdown 渲染 |
| **React Syntax Highlighter** | 代码语法高亮 |
| **Remark GFM** | GitHub 风格 Markdown 支持 |

---

## 📦 项目结构

```
AITalk/
├── app/                    # Next.js App Router 页面
│   ├── layout.tsx         # 根布局
│   ├── page.tsx           # 首页
│   └── api/chat/route.ts  # API 代理路由
├── components/            # UI 组件
│   ├── ChatWindow.tsx     # 聊天主窗口
│   ├── MessageInput.tsx   # 消息输入框
│   ├── QuickActions.tsx   # 快捷操作
│   ├── Sidebar.tsx        # 侧边栏（历史对话）
│   ├── SettingsModal.tsx  # 设置弹窗
│   └── MarkdownRenderer.tsx # Markdown 渲染器
├── utils/                 # 工具函数
│   └── conversationManager.ts # 会话管理
├── public/                # 静态资源
└── package.json          # 项目配置
```

---

## � 快速开始

### 前置要求

- **Node.js**: 18.17 或更高版本
- **包管理器**: npm / yarn / pnpm / bun

### 1. 克隆项目

```bash
git clone https://github.com/beiheng127/AITalk.git
cd AITalk
```

### 2. 安装依赖

```bash
npm install
# 或
yarn install
# 或
pnpm install
```

### 3. 配置环境变量

```bash
# 复制环境变量示例文件
cp .env.local.example .env.local
```

编辑 `.env.local` 文件（可选，也可在界面设置）：

```env
NEXT_PUBLIC_API_BASE_URL=https://api.dify.ai/v1
NEXT_PUBLIC_API_KEY=your-api-key-here
```

### 4. 启动开发服务器

```bash
# 启动开发服务器
npm run dev

# 访问 http://localhost:3000
```

### 5. 配置 API

1. 点击右上角的 **⚙️ 设置** 按钮
2. 输入你的 Dify API Base URL 和 API Key
3. 点击 **保存配置**

现在你可以开始和 AI 对话了！🎉

---

## 🔌 Dify 配置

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

## 🌐 部署指南

### 方式 1：Vercel 部署（推荐）

[Vercel](https://vercel.com) 是 Next.js 官方部署平台：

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
docker build -t aitalk .

# 运行容器
docker run -p 3000:3000 aitalk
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
pm2 start npm --name "aitalk" -- run start
```

---

## � 可用脚本

```bash
# 开发环境
npm run dev          # 启动开发服务器

# 生产环境
npm run build        # 构建生产版本
npm run start        # 启动生产服务器

# 代码质量
npm run lint         # ESLint 代码检查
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

---

## 📄 开源协议

MIT License

---

## � 联系方式

- **项目地址**: https://github.com/beiheng127/AITalk
- **问题反馈**: 请提交 Issue
- **作者**: beiheng127

---

<div align="center">

**如果这个项目对你有帮助，请给一个 ⭐️ Star 支持一下！**

Made with ❤️ by AITalk Team

</div>
