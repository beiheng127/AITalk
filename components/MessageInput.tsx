"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Paperclip,
  Mic,
  ArrowUp,
  Square,
  Zap,
  Globe,
} from 'lucide-react';

interface MessageInputProps {
  onSendMessage: (message: string) => void;
  onStopGeneration?: () => void;
  placeholder?: string;
  disabled?: boolean;
  isGenerating?: boolean;
  isDark?: boolean;
}

export default function MessageInput({
  onSendMessage,
  onStopGeneration,
  placeholder = '问我任何问题…',
  disabled = false,
  isGenerating = false,
  isDark = false,
}: MessageInputProps) {
  const [inputValue, setInputValue] = useState('');
  const [isWebSearch, setIsWebSearch] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 自动调整高度
  const adjustHeight = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const maxH = 180;
    el.style.height = Math.min(el.scrollHeight, maxH) + 'px';
    el.style.overflowY = el.scrollHeight > maxH ? 'auto' : 'hidden';
  }, []);

  useEffect(() => {
    adjustHeight();
  }, [inputValue, adjustHeight]);

  const handleSend = useCallback(() => {
    const msg = inputValue.trim();
    if (!msg || disabled || isGenerating) return;
    onSendMessage(msg);
    setInputValue('');
    // 重置高度
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }, [inputValue, disabled, isGenerating, onSendMessage]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const charCount = inputValue.length;
  const charLimit = 4000;
  const isOverLimit = charCount > charLimit;

  const inputBg = isDark ? 'bg-[#2a2a2a] border-[#383838]' : 'bg-white border-gray-200';
  const inputText = isDark ? 'text-white placeholder-[#5a5a5a]' : 'text-gray-900 placeholder-gray-400';
  const focusRing = isFocused
    ? isDark
      ? 'border-[#4a4a4a] shadow-[0_0_0_3px_rgba(59,130,246,0.12)]'
      : 'border-gray-300 shadow-[0_0_0_3px_rgba(59,130,246,0.08)]'
    : '';

  return (
    <div className="w-full">
      <div
        className={`relative rounded-2xl border transition-all duration-200 ${inputBg} ${focusRing} ${
          isOverLimit ? 'border-red-400' : ''
        }`}
      >
        {/* 文本输入区 */}
        <div className="px-4 pt-3.5 pb-1">
          <textarea
            ref={textareaRef}
            className={`w-full resize-none outline-none text-[0.9375rem] leading-relaxed bg-transparent auto-textarea ${inputText}`}
            placeholder={isGenerating ? 'AI 正在回复中…' : placeholder}
            value={inputValue}
            onChange={e => {
              setInputValue(e.target.value);
            }}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            disabled={isGenerating}
            rows={1}
            style={{ minHeight: '28px' }}
          />
        </div>

        {/* 底部工具栏 */}
        <div className="flex items-center justify-between px-3 pb-3">
          {/* 左侧工具 */}
          <div className="flex items-center gap-1">
            {/* 附件 */}
            <button
              title="添加附件"
              className={`p-1.5 rounded-lg transition-colors ${
                isDark
                  ? 'text-[#6b6b6b] hover:text-[#c5c5c5] hover:bg-white/8'
                  : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Paperclip className="w-4.5 h-4.5" strokeWidth={1.8} />
            </button>

            {/* 联网搜索 */}
            <button
              onClick={() => setIsWebSearch(v => !v)}
              title={isWebSearch ? '关闭联网搜索' : '开启联网搜索'}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                isWebSearch
                  ? 'bg-blue-500/15 text-blue-500 dark:text-blue-400'
                  : isDark
                  ? 'text-[#6b6b6b] hover:text-[#c5c5c5] hover:bg-white/8'
                  : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Globe className="w-4 h-4" strokeWidth={1.8} />
              <span>联网</span>
              {isWebSearch && (
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
              )}
            </button>

            {/* 深度思考 */}
            <button
              title="深度思考模式"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                isDark
                  ? 'text-[#6b6b6b] hover:text-[#c5c5c5] hover:bg-white/8'
                  : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Zap className="w-4 h-4" strokeWidth={1.8} />
              <span>深度思考</span>
            </button>
          </div>

          {/* 右侧：字数 + 麦克风 + 发送/停止 */}
          <div className="flex items-center gap-2">
            {/* 字数统计 */}
            {inputValue.length > 0 && (
              <span
                className={`text-[11px] tabular-nums ${
                  isOverLimit
                    ? 'text-red-400'
                    : isDark
                    ? 'text-[#4b4b4b]'
                    : 'text-gray-300'
                }`}
              >
                {charCount}/{charLimit}
              </span>
            )}

            {/* 语音 */}
            <button
              title="语音输入"
              className={`p-1.5 rounded-lg transition-colors ${
                isDark
                  ? 'text-[#6b6b6b] hover:text-[#c5c5c5] hover:bg-white/8'
                  : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Mic className="w-4.5 h-4.5" strokeWidth={1.8} />
            </button>

            {/* 发送 / 停止 */}
            {isGenerating ? (
              <button
                onClick={onStopGeneration}
                title="停止生成"
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-700 hover:bg-gray-600 dark:bg-white/10 dark:hover:bg-white/20 transition-all text-white"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
              </button>
            ) : (
              <button
                onClick={handleSend}
                disabled={!inputValue.trim() || isOverLimit}
                title="发送消息（Enter）"
                className={`w-8 h-8 flex items-center justify-center rounded-full transition-all ${
                  inputValue.trim() && !isOverLimit
                    ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg active:scale-95'
                    : isDark
                    ? 'bg-white/8 text-[#4b4b4b] cursor-not-allowed'
                    : 'bg-gray-100 text-gray-300 cursor-not-allowed'
                }`}
              >
                <ArrowUp className="w-4 h-4" strokeWidth={2.5} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 快捷键提示 */}
      <p className={`text-center text-[11px] mt-2 ${isDark ? 'text-[#3a3a3a]' : 'text-gray-300'}`}>
        Enter 发送 · Shift+Enter 换行
      </p>
    </div>
  );
}
