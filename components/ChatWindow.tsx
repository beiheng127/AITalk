"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  SquarePen,
  PanelLeft,
  Copy,
  Check,
  RefreshCw,
  ThumbsUp,
  ThumbsDown,
  Zap,
  ChevronDown,
  Trash2,
  Database,
} from 'lucide-react';
import MessageInput from './MessageInput';
import QuickActions from './QuickActions';
import Sidebar from './Sidebar';
import SettingsModal from './SettingsModal';
import MarkdownRenderer from './MarkdownRenderer';
import RagSources from './RagSources';
import TraceInfoPanel from './TraceInfoPanel';
import {
  getConversations,
  createConversation,
  getConversation,
  updateConversation,
  deleteConversation as deleteConv,
  generateTitleFromMessage,
  getTheme,
  setTheme,
  type Conversation,
  type ChatMessage,
  type RagSource,
  type TraceInfo,
} from '@/utils/conversationManager';

// ─── 消息操作栏 ──────────────────────────────────────────────────────────────

interface MsgActionsProps {
  content: string;
  onRetry?: () => void;
  isDark: boolean;
}

function MessageActions({ content, onRetry, isDark }: MsgActionsProps) {
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState<'up' | 'down' | null>(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const btnClass = `p-1.5 rounded-lg transition-all ${
    isDark
      ? 'text-[#6b6b6b] hover:text-[#c5c5c5] hover:bg-white/8'
      : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
  }`;

  return (
    <div className="flex items-center gap-0.5 message-actions">
      <button onClick={handleCopy} className={btnClass} title="复制">
        {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
      </button>
      {onRetry && (
        <button onClick={onRetry} className={btnClass} title="重新生成">
          <RefreshCw className="w-4 h-4" />
        </button>
      )}
      <button
        onClick={() => setLiked(v => (v === 'up' ? null : 'up'))}
        className={`${btnClass} ${liked === 'up' ? 'text-blue-500' : ''}`}
        title="赞"
      >
        <ThumbsUp className="w-4 h-4" />
      </button>
      <button
        onClick={() => setLiked(v => (v === 'down' ? null : 'down'))}
        className={`${btnClass} ${liked === 'down' ? 'text-red-400' : ''}`}
        title="踩"
      >
        <ThumbsDown className="w-4 h-4" />
      </button>
    </div>
  );
}

// ─── 打字动效 ─────────────────────────────────────────────────────────────────

function TypingIndicator({ isDark }: { isDark: boolean }) {
  return (
    <div className={`inline-flex items-center gap-1 px-3 py-2.5 rounded-2xl rounded-tl-sm ${
      isDark ? 'bg-[#2a2a2a] border border-[#383838]' : 'bg-white border border-gray-100 shadow-sm'
    }`}>
      <span className={`w-2 h-2 rounded-full typing-dot ${isDark ? 'bg-[#6b6b6b]' : 'bg-gray-400'}`} />
      <span className={`w-2 h-2 rounded-full typing-dot ${isDark ? 'bg-[#6b6b6b]' : 'bg-gray-400'}`} />
      <span className={`w-2 h-2 rounded-full typing-dot ${isDark ? 'bg-[#6b6b6b]' : 'bg-gray-400'}`} />
    </div>
  );
}

// ─── 主组件 ──────────────────────────────────────────────────────────────────

export default function ChatWindow() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentConversationId, setCurrentConversationId] = useState<string>();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [editingMessageId, setEditingMessageId] = useState<number | null>(null);
  const [apiConfig, setApiConfig] = useState<{ apiKey: string; baseUrl: string } | null>(null);
  const [isDark, setIsDark] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [streamingMsgId, setStreamingMsgId] = useState<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // ─── 初始化 ────────────────────────────────────────────────────────────────

  useEffect(() => {
    const convs = getConversations();
    setConversations(convs);

    // 加载 API 配置
    const savedConfig = localStorage.getItem('api_config');
    if (savedConfig) {
      try { setApiConfig(JSON.parse(savedConfig)); } catch { /* ignore */ }
    }

    // 加载主题
    const savedTheme = getTheme();
    setIsDark(savedTheme === 'dark');
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    }
  }, []);

  // ─── 暗色模式 ──────────────────────────────────────────────────────────────

  const handleToggleTheme = useCallback(() => {
    setIsDark(v => {
      const next = !v;
      setTheme(next ? 'dark' : 'light');
      document.documentElement.classList.toggle('dark', next);
      return next;
    });
  }, []);

  // ─── 滚动控制 ─────────────────────────────────────────────────────────────

  const scrollToBottom = useCallback((smooth = true) => {
    messagesEndRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'instant' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages.length, scrollToBottom]);

  // 显示返回底部按钮
  useEffect(() => {
    const el = messagesContainerRef.current;
    if (!el) return;
    const handler = () => {
      const diff = el.scrollHeight - el.scrollTop - el.clientHeight;
      setShowScrollBtn(diff > 200);
    };
    el.addEventListener('scroll', handler);
    return () => el.removeEventListener('scroll', handler);
  }, []);

  // ─── 会话管理 ─────────────────────────────────────────────────────────────

  const refreshConversations = useCallback(() => {
    setConversations(getConversations());
  }, []);

  const saveCurrentConversation = useCallback((msgs: ChatMessage[]) => {
    if (!currentConversationId) return;
    const title = msgs.find(m => m.sender === 'user')?.content || '新对话';
    updateConversation(currentConversationId, {
      title: generateTitleFromMessage(title),
      messages: msgs,
    });
    refreshConversations();
  }, [currentConversationId, refreshConversations]);

  const handleNewConversation = useCallback(() => {
    abortControllerRef.current?.abort();
    setMessages([]);
    setCurrentConversationId(undefined);
    setIsGenerating(false);
    setEditingMessageId(null);
    setStreamingMsgId(null);
  }, []);

  const handleSelectConversation = useCallback((id: string) => {
    const conv = getConversation(id);
    if (conv) {
      abortControllerRef.current?.abort();
      setIsGenerating(false);
      setCurrentConversationId(id);
      setMessages(conv.messages);
      setEditingMessageId(null);
    }
  }, []);

  const handleDeleteConversation = useCallback((id: string) => {
    deleteConv(id);
    refreshConversations();
    if (currentConversationId === id) {
      handleNewConversation();
    }
  }, [currentConversationId, handleNewConversation, refreshConversations]);

  // ─── 发送消息 ─────────────────────────────────────────────────────────────

  const handleSendMessage = useCallback(async (message: string) => {
    if (!apiConfig?.apiKey || !apiConfig?.baseUrl) {
      // 提示用户配置
      const notice: ChatMessage = {
        id: Date.now(),
        content: '⚙️ 请先点击右上角的设置按钮，配置您的 API Key 和 Base URL，然后再开始对话。',
        sender: 'ai',
        isError: true,
      };
      setMessages(prev => [...prev, notice]);
      return;
    }

    const userMsg: ChatMessage = {
      id: Date.now(),
      content: message,
      sender: 'user',
    };

    setMessages(prev => [...prev, userMsg]);
    let convId = currentConversationId;

    // 新建或更新会话
    if (!convId) {
      const newConv = createConversation(generateTitleFromMessage(message), [userMsg]);
      convId = newConv.id;
      setCurrentConversationId(convId);
      setConversations(getConversations());
    }

    // AI 占位消息
    const aiMsgId = Date.now() + 1;
    const aiPlaceholder: ChatMessage = { id: aiMsgId, content: '', sender: 'ai', isStreaming: true };
    setMessages(prev => [...prev, aiPlaceholder]);
    setStreamingMsgId(aiMsgId);
    setIsGenerating(true);

    abortControllerRef.current?.abort();
    abortControllerRef.current = new AbortController();

    try {
      let accumulated = '';
      let difyConvId: string | undefined;

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiUrl: apiConfig.baseUrl,
          apiKey: apiConfig.apiKey,
          query: message,
          conversation_id: difyConvId,
          user: 'nextalk_user',
          inputs: {},
          response_mode: 'streaming',
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `请求失败 (${response.status})`);
      }

      if (!response.body) throw new Error('响应体为空');

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          setIsGenerating(false);
          setStreamingMsgId(null);

          setMessages(prev => {
            const updated = prev.map(msg =>
              msg.id === aiMsgId
                // 保留 ragSources / traceInfo，只确保 isStreaming = false
                ? { ...msg, content: accumulated || msg.content, isStreaming: false }
                : msg
            );
            // 保存会话
            if (convId) {
              const title = generateTitleFromMessage(message);
              updateConversation(convId, { title, messages: updated });
              refreshConversations();
            }
            return updated;
          });
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const event of events) {
          if (!event.trim()) continue;
          const dataLine = event.split('\n').find(l => l.startsWith('data: '))?.slice(6).trim();
          if (!dataLine) continue;

          try {
            const data = JSON.parse(dataLine);

            if (data.event === 'message') {
              accumulated += data.answer || '';
              difyConvId = data.conversation_id;

              setMessages(prev =>
                prev.map(msg =>
                  msg.id === aiMsgId
                    ? { ...msg, content: accumulated, conversation_id: difyConvId }
                    : msg
                )
              );
            } else if (data.event === 'message_end') {
              // 解析 RAG 来源和追踪信息（由后端 API 注入的 _rag_sources / _trace_info）
              const ragSources: RagSource[] | undefined =
                data._rag_sources?.length ? data._rag_sources : undefined;
              const traceInfo: TraceInfo | undefined = data._trace_info
                ? { ...data._trace_info }
                : undefined;

              setMessages(prev =>
                prev.map(msg =>
                  msg.id === aiMsgId
                    ? {
                        ...msg,
                        content: accumulated,
                        isStreaming: false,
                        ragSources,
                        traceInfo,
                      }
                    : msg
                )
              );
              setIsGenerating(false);
              setStreamingMsgId(null);
            } else if (data.event === 'error') {
              throw new Error(data.message || '流式错误');
            }
          } catch (parseErr) {
            // 忽略非 JSON 数据行
          }
        }
      }
    } catch (err: any) {
      if (err.name === 'AbortError') return; // 主动停止，不处理

      setIsGenerating(false);
      setStreamingMsgId(null);

      setMessages(prev =>
        prev.map(msg =>
          msg.id === aiMsgId
            ? {
                ...msg,
                content: `抱歉，请求遇到问题：${err.message || '未知错误'}\n\n请检查 API 配置是否正确。`,
                isStreaming: false,
                isError: true,
              }
            : msg
        )
      );
    }
  }, [apiConfig, currentConversationId, refreshConversations]);

  // ─── 停止生成 ─────────────────────────────────────────────────────────────

  const handleStopGeneration = useCallback(() => {
    abortControllerRef.current?.abort();
    setIsGenerating(false);
    setStreamingMsgId(null);
    setMessages(prev =>
      prev.map(msg =>
        msg.isStreaming ? { ...msg, isStreaming: false } : msg
      )
    );
  }, []);

  // ─── 重试消息 ─────────────────────────────────────────────────────────────

  const handleRetry = useCallback((msgIndex: number) => {
    // 找到该 AI 消息前的最后一条用户消息
    const userMsg = [...messages].slice(0, msgIndex).reverse().find(m => m.sender === 'user');
    if (!userMsg) return;

    // 删除该 AI 消息及之后
    setMessages(prev => prev.slice(0, msgIndex));
    handleSendMessage(userMsg.content);
  }, [messages, handleSendMessage]);

  // ─── 编辑用户消息 ─────────────────────────────────────────────────────────

  const handleResendMessage = useCallback(async (originalId: number, newContent: string) => {
    const idx = messages.findIndex(m => m.id === originalId);
    if (idx === -1) return;
    setMessages(messages.slice(0, idx));
    setEditingMessageId(null);
    await handleSendMessage(newContent);
  }, [messages, handleSendMessage]);

  // ─── 渲染 ─────────────────────────────────────────────────────────────────

  const bg = isDark ? 'bg-[#212121]' : 'bg-[#f7f7f8]';
  const headerBg = isDark
    ? 'bg-[#212121]/90 border-[#2e2e2e]'
    : 'bg-white/90 border-gray-100';
  const titleColor = isDark ? 'text-white' : 'text-gray-900';
  const mutedText = isDark ? 'text-[#6b6b6b]' : 'text-gray-400';

  return (
    <div className={`flex w-full h-screen overflow-hidden ${bg} text-[var(--text-primary)]`}>

      {/* ─── 侧边栏 ──────────────────────────────────────────────────── */}
      {/* 桌面端固定侧边栏 */}
      <div className={`hidden lg:flex flex-shrink-0 transition-all duration-200 ${isSidebarOpen ? 'w-64' : 'w-0 overflow-hidden'}`}>
        {isSidebarOpen && (
          <Sidebar
            conversations={conversations}
            currentConversationId={currentConversationId}
            onSelectConversation={handleSelectConversation}
            onCreateNew={handleNewConversation}
            onDeleteConversation={handleDeleteConversation}
            onConversationsChange={refreshConversations}
            isDark={isDark}
            onToggleTheme={handleToggleTheme}
          />
        )}
      </div>

      {/* 移动端覆盖式侧边栏 */}
      {isSidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setIsSidebarOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full w-64 animate-slideInLeft">
            <Sidebar
              conversations={conversations}
              currentConversationId={currentConversationId}
              onSelectConversation={handleSelectConversation}
              onCreateNew={handleNewConversation}
              onDeleteConversation={handleDeleteConversation}
              onConversationsChange={refreshConversations}
              isDark={isDark}
              onToggleTheme={handleToggleTheme}
              isMobile
              onClose={() => setIsSidebarOpen(false)}
            />
          </div>
        </div>
      )}

      {/* ─── 主聊天区 ────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">

        {/* 顶部导航栏 */}
        <header className={`flex-shrink-0 flex items-center justify-between px-4 py-3 border-b backdrop-blur-md ${headerBg}`}>
          <div className="flex items-center gap-3">
            {/* 侧边栏切换 */}
            <button
              onClick={() => setIsSidebarOpen(v => !v)}
              className={`p-2 rounded-lg transition-colors ${
                isDark ? 'hover:bg-white/8 text-[#8e8e8e] hover:text-white' : 'hover:bg-gray-100 text-gray-500'
              }`}
              title={isSidebarOpen ? '收起侧边栏' : '展开侧边栏'}
            >
              <PanelLeft className="w-5 h-5" />
            </button>

            {/* 标题 / 当前会话 */}
            <div className="flex items-center gap-2">
              {currentConversationId ? (
                <h1 className={`text-sm font-medium truncate max-w-[200px] sm:max-w-xs ${titleColor}`}>
                  {conversations.find(c => c.id === currentConversationId)?.title || '对话'}
                </h1>
              ) : (
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-blue-600 rounded-lg flex items-center justify-center">
                    <Zap className="w-3.5 h-3.5 text-white" />
                  </div>
                  <h1 className={`text-sm font-semibold ${titleColor}`}>NexTalk</h1>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1">
            {/* 知识库入口 */}
            <Link
              href="/knowledge"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg transition-all ${
                isDark
                  ? 'text-[#8e8e8e] hover:bg-white/8 hover:text-white'
                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
              }`}
              title="知识库管理"
            >
              <Database className="w-4 h-4" />
              <span className="hidden sm:inline text-xs">知识库</span>
            </Link>
            <SettingsModal
              onSave={config => setApiConfig(config)}
              isDark={isDark}
            />
            <button
              onClick={handleNewConversation}
              disabled={isGenerating}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg transition-all ${
                isGenerating
                  ? isDark ? 'text-[#4b4b4b] cursor-not-allowed' : 'text-gray-300 cursor-not-allowed'
                  : isDark
                  ? 'text-[#8e8e8e] hover:bg-white/8 hover:text-white'
                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
              }`}
              title="新对话"
            >
              <SquarePen className="w-4 h-4" />
              <span className="hidden sm:inline text-xs">新对话</span>
            </button>
          </div>
        </header>

        {/* 消息列表 */}
        <div
          ref={messagesContainerRef}
          className="flex-1 overflow-y-auto"
        >
          {messages.length === 0 ? (
            /* ── 欢迎页 ── */
            <div className="flex flex-col items-center justify-center min-h-full px-4 py-12">
              <div className="w-full max-w-2xl flex flex-col items-center">
                {/* Logo */}
                <div className="mb-6 flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/25">
                    <Zap className="w-7 h-7 text-white" />
                  </div>
                </div>

                {/* 欢迎语 */}
                <h1 className={`text-2xl sm:text-3xl font-bold text-center mb-2 tracking-tight ${titleColor}`}>
                  有什么可以帮助你的？
                </h1>
                <p className={`text-center text-sm mb-10 ${mutedText}`}>
                  基于 Dify 的 AI 助手 · 支持流式对话 · 本地会话管理
                </p>

                {/* 快捷操作 */}
                <div className="w-full">
                  <QuickActions
                    onActionClick={handleSendMessage}
                    isDark={isDark}
                  />
                </div>

                {/* 未配置提示 */}
                {!apiConfig?.apiKey && (
                  <div className={`mt-8 flex items-center gap-2 px-4 py-3 rounded-xl text-sm ${
                    isDark ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-amber-50 text-amber-600 border border-amber-100'
                  }`}>
                    <span>⚙️</span>
                    <span>请先点击右上角设置按钮配置 API Key，才能开始对话</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* ── 消息流 ── */
            <div className="max-w-3xl mx-auto px-4 py-6 space-y-1">
              {messages.map((msg, idx) => (
                <MessageBubble
                  key={msg.id}
                  msg={msg}
                  isDark={isDark}
                  isEditing={editingMessageId === msg.id}
                  isGenerating={isGenerating}
                  isStreaming={streamingMsgId === msg.id}
                  onEdit={() => setEditingMessageId(msg.id)}
                  onCancelEdit={() => setEditingMessageId(null)}
                  onResend={(newContent) => handleResendMessage(msg.id, newContent)}
                  onRetry={msg.sender === 'ai' ? () => handleRetry(idx) : undefined}
                />
              ))}

              {/* 打字中占位（仅 AI 消息为空时显示） */}
              {isGenerating && streamingMsgId !== null && messages[messages.length - 1]?.content === '' && (
                <div className="flex justify-start pl-2 pt-1">
                  <TypingIndicator isDark={isDark} />
                </div>
              )}

              <div ref={messagesEndRef} className="h-4" />
            </div>
          )}
        </div>

        {/* 返回底部按钮 */}
        {showScrollBtn && (
          <button
            onClick={() => scrollToBottom()}
            className={`absolute right-6 bottom-32 z-10 p-2 rounded-full shadow-lg transition-all animate-fadeIn ${
              isDark ? 'bg-[#2e2e2e] text-white hover:bg-[#3a3a3a] border border-[#3a3a3a]' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200 shadow-md'
            }`}
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        )}

        {/* 输入框区域 */}
        <div className={`flex-shrink-0 px-4 pb-5 pt-3 ${isDark ? '' : 'bg-gradient-to-t from-[#f7f7f8] via-[#f7f7f8] to-transparent'}`}>
          <div className="max-w-3xl mx-auto">
            <MessageInput
              onSendMessage={handleSendMessage}
              onStopGeneration={handleStopGeneration}
              disabled={isGenerating}
              isGenerating={isGenerating}
              isDark={isDark}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── 消息气泡组件 ─────────────────────────────────────────────────────────────

interface BubbleProps {
  msg: ChatMessage;
  isDark: boolean;
  isEditing: boolean;
  isGenerating: boolean;
  isStreaming: boolean;
  onEdit: () => void;
  onCancelEdit: () => void;
  onResend: (newContent: string) => void;
  onRetry?: () => void;
}

function MessageBubble({
  msg,
  isDark,
  isEditing,
  isGenerating,
  isStreaming,
  onEdit,
  onCancelEdit,
  onResend,
  onRetry,
}: BubbleProps) {
  const [editValue, setEditValue] = useState(msg.content);
  const editRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isEditing && editRef.current) {
      editRef.current.focus();
      editRef.current.select();
      // 自动撑高
      editRef.current.style.height = 'auto';
      editRef.current.style.height = editRef.current.scrollHeight + 'px';
    }
  }, [isEditing]);

  const isUser = msg.sender === 'user';

  if (isUser) {
    // ── 用户消息 ──
    return (
      <div className="flex flex-col items-end gap-1 group/msg mb-4">
        {isEditing ? (
          <div className={`w-full max-w-[85%] rounded-2xl rounded-tr-sm p-4 ${
            isDark ? 'bg-blue-600' : 'bg-blue-600'
          }`}>
            <textarea
              ref={editRef}
              value={editValue}
              onChange={e => {
                setEditValue(e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = e.target.scrollHeight + 'px';
              }}
              className="w-full bg-transparent text-white text-sm resize-none outline-none leading-relaxed"
              rows={2}
            />
            <div className="flex justify-end gap-2 mt-2">
              <button
                onClick={onCancelEdit}
                className="px-3 py-1 text-xs text-blue-200 hover:text-white rounded-lg hover:bg-blue-500/30 transition-colors"
              >
                取消
              </button>
              <button
                onClick={() => onResend(editValue)}
                className="px-3 py-1 text-xs bg-white text-blue-600 rounded-lg hover:bg-blue-50 font-medium transition-colors"
              >
                重新发送
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className={`max-w-[85%] px-4 py-3 rounded-2xl rounded-tr-sm text-sm leading-relaxed whitespace-pre-wrap break-words bg-blue-600 text-white`}>
              {msg.content}
            </div>
            {/* 用户消息操作 */}
            {!isGenerating && (
              <div className="flex items-center gap-1 message-actions pr-1">
                <button
                  onClick={onEdit}
                  className={`p-1.5 rounded-lg text-xs transition-colors ${
                    isDark ? 'text-[#4b4b4b] hover:text-[#8e8e8e] hover:bg-white/5' : 'text-gray-300 hover:text-gray-500 hover:bg-gray-100'
                  }`}
                  title="编辑消息"
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  // ── AI 消息 ──
  return (
    <div className="flex flex-col gap-1 group/msg mb-6 message-group">
      {/* AI 头像 + 内容 */}
      <div className="flex items-start gap-3">
        {/* 头像 */}
        <div className="w-7 h-7 flex-shrink-0 bg-gradient-to-br from-blue-500 to-violet-600 rounded-full flex items-center justify-center mt-0.5 shadow-sm">
          <Zap className="w-3.5 h-3.5 text-white" />
        </div>

        {/* 内容 */}
        <div className="flex-1 min-w-0">
          {msg.content ? (
            <div className={`text-sm leading-relaxed ${isDark ? 'text-[#e5e5e5]' : 'text-gray-700'}`}>
              <MarkdownRenderer
                content={msg.content}
                isStreaming={isStreaming}
              />
            </div>
          ) : isStreaming ? null : (
            <span className={`text-sm ${isDark ? 'text-[#4b4b4b]' : 'text-gray-400'}`}>…</span>
          )}

          {/* 错误状态 */}
          {msg.isError && (
            <div className={`mt-2 flex items-center gap-2 text-xs ${isDark ? 'text-red-400' : 'text-red-500'}`}>
              <span>⚠️</span>
              <span>请检查 API 配置或网络连接</span>
            </div>
          )}

          {/* RAG 引用来源 */}
          {!isStreaming && msg.ragSources && msg.ragSources.length > 0 && (
            <RagSources sources={msg.ragSources} isDark={isDark} />
          )}

          {/* 链路追踪信息 */}
          {!isStreaming && msg.traceInfo && (
            <TraceInfoPanel trace={msg.traceInfo} isDark={isDark} />
          )}
        </div>
      </div>

      {/* AI 消息操作栏 */}
      {msg.content && !isStreaming && (
        <div className="pl-10">
          <MessageActions
            content={msg.content}
            onRetry={onRetry && !isGenerating ? onRetry : undefined}
            isDark={isDark}
          />
        </div>
      )}
    </div>
  );
}
