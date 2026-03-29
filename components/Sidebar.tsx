"use client";

import React, { useState, useRef, useEffect } from 'react';
import {
  MessageSquare,
  Plus,
  Trash2,
  Edit2,
  X,
  Check,
  Search,
  Pin,
  MoreHorizontal,
  ChevronLeft,
  Moon,
  Sun,
  Zap,
} from 'lucide-react';
import type { Conversation } from '@/utils/conversationManager';
import { renameConversation, togglePinConversation } from '@/utils/conversationManager';

interface SidebarProps {
  conversations: Conversation[];
  currentConversationId?: string;
  onSelectConversation: (id: string) => void;
  onCreateNew: () => void;
  onDeleteConversation: (id: string) => void;
  onClose?: () => void;
  onConversationsChange: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  isMobile?: boolean;
}

export default function Sidebar({
  conversations,
  currentConversationId,
  onSelectConversation,
  onCreateNew,
  onDeleteConversation,
  onClose,
  onConversationsChange,
  isDark,
  onToggleTheme,
  isMobile = false,
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const editRef = useRef<HTMLInputElement>(null);

  // 点击外部关闭菜单
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 自动聚焦编辑框
  useEffect(() => {
    if (editingId && editRef.current) {
      editRef.current.focus();
      editRef.current.select();
    }
  }, [editingId]);

  // 过滤 & 分组会话
  const filtered = conversations.filter(conv =>
    conv.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pinnedConvs = filtered.filter(c => c.pinned);
  const unpinnedConvs = filtered.filter(c => !c.pinned);

  // ─── 操作 ────────────────────────────────────────────────────────────────

  const handleStartEdit = (conv: Conversation) => {
    setEditingId(conv.id);
    setEditTitle(conv.title);
    setOpenMenuId(null);
  };

  const handleSaveEdit = (id: string) => {
    if (editTitle.trim()) {
      renameConversation(id, editTitle.trim());
      onConversationsChange();
    }
    setEditingId(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditTitle('');
  };

  const handlePin = (id: string) => {
    togglePinConversation(id);
    onConversationsChange();
    setOpenMenuId(null);
  };

  const handleDelete = (id: string) => {
    onDeleteConversation(id);
    setOpenMenuId(null);
  };

  // ─── 子组件：单个会话条目 ─────────────────────────────────────────────────

  const ConvItem = ({ conv }: { conv: Conversation }) => {
    const isActive = currentConversationId === conv.id;
    const isEditing = editingId === conv.id;
    const isMenuOpen = openMenuId === conv.id;

    return (
      <div
        className={`group relative flex items-center gap-2 px-2 py-2 rounded-lg cursor-pointer transition-all duration-150 ${
          isActive
            ? 'bg-white/10 text-white'
            : 'text-[#c5c5c5] hover:bg-white/5 hover:text-white'
        }`}
        onClick={() => !isEditing && onSelectConversation(conv.id)}
      >
        {/* 激活指示条 */}
        {isActive && (
          <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-blue-400 rounded-r-full" />
        )}

        <MessageSquare className="w-4 h-4 flex-shrink-0 opacity-60" />

        {isEditing ? (
          <div
            className="flex-1 flex items-center gap-1"
            onClick={e => e.stopPropagation()}
          >
            <input
              ref={editRef}
              type="text"
              value={editTitle}
              onChange={e => setEditTitle(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') handleSaveEdit(conv.id);
                if (e.key === 'Escape') handleCancelEdit();
              }}
              className="flex-1 bg-white/10 text-white text-sm px-2 py-0.5 rounded outline-none border border-white/20 focus:border-blue-400 min-w-0"
              maxLength={50}
            />
            <button
              onClick={() => handleSaveEdit(conv.id)}
              className="p-0.5 hover:text-green-400 transition-colors flex-shrink-0"
            >
              <Check className="w-4 h-4" />
            </button>
            <button
              onClick={handleCancelEdit}
              className="p-0.5 hover:text-red-400 transition-colors flex-shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 min-w-0">
              <p className="text-sm truncate leading-snug">{conv.title}</p>
              <p className="text-xs opacity-40 mt-0.5">
                {formatRelativeTime(conv.updatedAt)}
              </p>
            </div>

            {/* 置顶标记 */}
            {conv.pinned && (
              <Pin className="w-3 h-3 opacity-40 flex-shrink-0" />
            )}

            {/* 更多按钮 */}
            <div
              className={`flex-shrink-0 transition-opacity ${
                isMenuOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
              }`}
              onClick={e => {
                e.stopPropagation();
                setOpenMenuId(isMenuOpen ? null : conv.id);
              }}
            >
              <button className="p-1 rounded hover:bg-white/10 transition-colors">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
          </>
        )}

        {/* 上下文菜单 */}
        {isMenuOpen && (
          <div
            ref={menuRef}
            className="absolute right-1 top-full mt-1 z-50 w-36 bg-[#2a2a2a] border border-white/10 rounded-xl shadow-xl py-1 animate-scaleIn"
            onClick={e => e.stopPropagation()}
          >
            <button
              onClick={() => handleStartEdit(conv)}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-[#c5c5c5] hover:bg-white/10 hover:text-white transition-colors"
            >
              <Edit2 className="w-3.5 h-3.5" />
              重命名
            </button>
            <button
              onClick={() => handlePin(conv.id)}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-[#c5c5c5] hover:bg-white/10 hover:text-white transition-colors"
            >
              <Pin className="w-3.5 h-3.5" />
              {conv.pinned ? '取消置顶' : '置顶'}
            </button>
            <div className="h-px bg-white/10 my-1" />
            <button
              onClick={() => handleDelete(conv.id)}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              删除
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="w-64 h-full flex flex-col bg-[#171717] text-white select-none">
      {/* 顶部 Logo 区 */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-white tracking-tight">NexTalk</span>
        </div>

        {/* 移动端关闭按钮 */}
        {isMobile && onClose && (
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/10 rounded-lg transition-colors text-[#8e8e8e] hover:text-white"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* 新建对话 */}
      <div className="px-3 pt-3 pb-2">
        <button
          onClick={onCreateNew}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/8 transition-all text-sm text-[#c5c5c5] hover:text-white group"
        >
          <Plus className="w-4 h-4 text-blue-400 group-hover:text-blue-300" />
          <span>新对话</span>
        </button>
      </div>

      {/* 搜索框 */}
      <div className="px-3 pb-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#6b6b6b]" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="搜索对话…"
            className="w-full pl-8 pr-3 py-2 bg-white/5 border border-transparent rounded-lg text-sm text-[#c5c5c5] placeholder-[#4b4b4b] focus:outline-none focus:border-white/10 focus:bg-white/8 transition-all"
          />
        </div>
      </div>

      {/* 会话列表 */}
      <div className="flex-1 overflow-y-auto px-2 pb-3 sidebar-scroll">
        {pinnedConvs.length === 0 && unpinnedConvs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 py-12">
            <MessageSquare className="w-10 h-10 text-[#3a3a3a]" />
            <p className="text-sm text-[#4b4b4b] text-center">
              {searchQuery ? '没有找到匹配的对话' : '还没有对话记录'}
            </p>
            {!searchQuery && (
              <button
                onClick={onCreateNew}
                className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
              >
                开始第一个对话 →
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-0.5">
            {/* 置顶分组 */}
            {pinnedConvs.length > 0 && (
              <>
                <p className="text-[10px] font-medium text-[#4b4b4b] px-2 pt-2 pb-1 uppercase tracking-wider">
                  已置顶
                </p>
                {pinnedConvs.map(conv => (
                  <ConvItem key={conv.id} conv={conv} />
                ))}
                {unpinnedConvs.length > 0 && (
                  <div className="h-px bg-white/5 my-2" />
                )}
              </>
            )}

            {/* 普通分组 */}
            {unpinnedConvs.length > 0 && (
              <>
                {pinnedConvs.length > 0 && (
                  <p className="text-[10px] font-medium text-[#4b4b4b] px-2 pt-1 pb-1 uppercase tracking-wider">
                    最近
                  </p>
                )}
                {unpinnedConvs.map(conv => (
                  <ConvItem key={conv.id} conv={conv} />
                ))}
              </>
            )}
          </div>
        )}
      </div>

      {/* 底部工具栏 */}
      <div className="border-t border-white/5 px-3 py-3 flex items-center justify-between">
        <span className="text-[11px] text-[#4b4b4b]">
          {conversations.length} 个对话
        </span>

        <button
          onClick={onToggleTheme}
          className="p-1.5 hover:bg-white/10 rounded-lg transition-colors text-[#6b6b6b] hover:text-white"
          title={isDark ? '切换到浅色模式' : '切换到深色模式'}
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}

// ─── 工具函数 ─────────────────────────────────────────────────────────────────

function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return '刚刚';
  if (minutes < 60) return `${minutes} 分钟前`;
  if (hours < 24) return `${hours} 小时前`;
  if (days < 7) return `${days} 天前`;
  return new Date(timestamp).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
}
