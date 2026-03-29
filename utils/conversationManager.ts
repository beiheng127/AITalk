// 会话管理工具函数

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
  pinned?: boolean;
}

export interface RagSource {
  id: string;
  datasetName: string;
  documentName: string;
  content: string;
  score: number;
  position: number;
}

export interface TraceInfo {
  totalTokens?: number;
  promptTokens?: number;
  completionTokens?: number;
  latencyMs?: number;
  retrievalCount?: number;
  rewroteQuery?: string;
  intentCategory?: string;
}

export interface ChatMessage {
  id: number;
  content: string;
  sender: 'user' | 'ai';
  message_id?: string;
  conversation_id?: string;
  created_at?: number;
  tokens?: number;
  isError?: boolean;
  isStreaming?: boolean;
  /** RAG 检索引用来源 */
  ragSources?: RagSource[];
  /** 链路追踪信息 */
  traceInfo?: TraceInfo;
  /** 问题改写后的内容 */
  rewroteQuery?: string;
}

const STORAGE_KEY = 'nexitalk_conversations';
const THEME_KEY = 'nexitalk_theme';

// ─── 主题 ────────────────────────────────────────────────────────────────────

export function getTheme(): 'light' | 'dark' {
  try {
    return (localStorage.getItem(THEME_KEY) as 'light' | 'dark') || 'light';
  } catch {
    return 'light';
  }
}

export function setTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}

// ─── 会话 ────────────────────────────────────────────────────────────────────

/** 生成唯一 ID */
function generateId(): string {
  return `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/** 获取所有会话（按 updatedAt 降序） */
export function getConversations(): Conversation[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    const convs: Conversation[] = data ? JSON.parse(data) : [];
    // 置顶排前，其余按时间降序
    return convs.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return b.updatedAt - a.updatedAt;
    });
  } catch {
    return [];
  }
}

/** 保存所有会话（完整覆盖） */
function saveConversations(conversations: Conversation[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
}

/** 创建新会话 */
export function createConversation(title: string = '新对话', messages: ChatMessage[] = []): Conversation {
  const now = Date.now();
  const conversation: Conversation = {
    id: generateId(),
    title,
    messages,
    createdAt: now,
    updatedAt: now,
  };
  const all = getConversations();
  all.unshift(conversation);
  saveConversations(all);
  return conversation;
}

/** 获取单个会话 */
export function getConversation(id: string): Conversation | null {
  try {
    const all = getConversations();
    return all.find(c => c.id === id) || null;
  } catch {
    return null;
  }
}

/** 更新会话 */
export function updateConversation(id: string, updates: Partial<Conversation>): Conversation | null {
  try {
    const all = getConversations();
    const index = all.findIndex(c => c.id === id);
    if (index === -1) return null;

    all[index] = {
      ...all[index],
      ...updates,
      updatedAt: Date.now(),
    };

    saveConversations(all);
    return all[index];
  } catch {
    return null;
  }
}

/** 重命名会话 */
export function renameConversation(id: string, newTitle: string): boolean {
  const result = updateConversation(id, { title: newTitle.trim() || '新对话' });
  return result !== null;
}

/** 置顶 / 取消置顶 */
export function togglePinConversation(id: string): boolean {
  const conv = getConversation(id);
  if (!conv) return false;
  const result = updateConversation(id, { pinned: !conv.pinned });
  return result !== null;
}

/** 删除会话 */
export function deleteConversation(id: string): boolean {
  try {
    const all = getConversations();
    const filtered = all.filter(c => c.id !== id);
    if (filtered.length === all.length) return false;
    saveConversations(filtered);
    return true;
  } catch {
    return false;
  }
}

/** 清空所有会话 */
export function clearAllConversations(): void {
  localStorage.removeItem(STORAGE_KEY);
}

/** 从第一条用户消息自动生成标题 */
export function generateTitleFromMessage(message: string): string {
  const title = message.replace(/\n/g, ' ').trim().slice(0, 28);
  return title.length >= 28 ? title + '…' : title;
}

/** 获取会话总消息数 */
export function getConversationStats(): { total: number; messages: number } {
  const all = getConversations();
  return {
    total: all.length,
    messages: all.reduce((sum, c) => sum + c.messages.length, 0),
  };
}
