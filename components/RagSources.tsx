"use client";

import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, FileText, Star } from 'lucide-react';
import type { RagSource } from '@/utils/conversationManager';

interface RagSourcesProps {
  sources: RagSource[];
  isDark?: boolean;
}

/** 将 0~1 分数转换为显示颜色 */
function scoreColor(score: number, isDark: boolean) {
  if (score >= 0.8) return isDark ? 'text-emerald-400' : 'text-emerald-600';
  if (score >= 0.5) return isDark ? 'text-amber-400' : 'text-amber-600';
  return isDark ? 'text-red-400' : 'text-red-500';
}

function scoreBg(score: number, isDark: boolean) {
  if (score >= 0.8) return isDark ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-emerald-50 border-emerald-100';
  if (score >= 0.5) return isDark ? 'bg-amber-500/10 border-amber-500/20' : 'bg-amber-50 border-amber-100';
  return isDark ? 'bg-red-500/10 border-red-500/20' : 'bg-red-50 border-red-100';
}

export default function RagSources({ sources, isDark = false }: RagSourcesProps) {
  const [expanded, setExpanded] = useState(false);
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

  if (!sources || sources.length === 0) return null;

  const card = isDark
    ? 'bg-[#252525] border border-[#333] hover:border-[#444]'
    : 'bg-white border border-gray-100 hover:border-gray-200 shadow-sm';

  const headerBg = isDark
    ? 'bg-[#1e1e1e] border-[#2e2e2e]'
    : 'bg-gray-50 border-gray-100';

  const textMuted = isDark ? 'text-[#6b6b6b]' : 'text-gray-400';
  const textPrimary = isDark ? 'text-[#c5c5c5]' : 'text-gray-700';
  const textSecondary = isDark ? 'text-[#8e8e8e]' : 'text-gray-500';

  return (
    <div className="mt-3 space-y-1.5">
      {/* 折叠控制行 */}
      <button
        onClick={() => setExpanded(v => !v)}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${headerBg} ${textSecondary} hover:${isDark ? 'text-white' : 'text-gray-700'} w-full`}
      >
        <BookOpen className="w-3.5 h-3.5 flex-shrink-0" />
        <span className="flex-1 text-left">
          引用了 <span className={isDark ? 'text-blue-400' : 'text-blue-600'}>{sources.length}</span> 个知识库片段
        </span>
        {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
      </button>

      {/* 引用列表 */}
      {expanded && (
        <div className="space-y-2 pl-1">
          {sources.map((src, idx) => (
            <div
              key={src.id}
              className={`rounded-xl border transition-all ${card}`}
            >
              {/* 头部 */}
              <button
                onClick={() => setExpandedIdx(expandedIdx === idx ? null : idx)}
                className="w-full flex items-start gap-2.5 p-3 text-left"
              >
                <div className={`flex-shrink-0 w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold ${
                  isDark ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-50 text-blue-600'
                }`}>
                  {src.position}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <FileText className={`w-3 h-3 flex-shrink-0 ${textMuted}`} />
                    <span className={`text-xs font-medium truncate ${textPrimary}`}>
                      {src.documentName}
                    </span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${scoreBg(src.score, isDark)} ${scoreColor(src.score, isDark)}`}>
                      {(src.score * 100).toFixed(0)}%
                    </span>
                  </div>
                  <p className={`text-[10px] mt-0.5 ${textMuted}`}>
                    来自：{src.datasetName}
                  </p>
                </div>
                <div className={`flex-shrink-0 mt-0.5 transition-transform ${expandedIdx === idx ? 'rotate-180' : ''}`}>
                  <ChevronDown className={`w-3.5 h-3.5 ${textMuted}`} />
                </div>
              </button>

              {/* 展开的片段内容 */}
              {expandedIdx === idx && (
                <div className={`px-3 pb-3 border-t ${isDark ? 'border-[#2e2e2e]' : 'border-gray-50'}`}>
                  <p className={`text-xs mt-2 leading-relaxed whitespace-pre-wrap line-clamp-6 ${textSecondary}`}>
                    {src.content || '（内容为空）'}
                  </p>
                  <div className="mt-2 flex items-center gap-1">
                    <Star className="w-3 h-3 text-amber-400" />
                    <span className={`text-[10px] ${textMuted}`}>
                      相关度评分：{(src.score * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
