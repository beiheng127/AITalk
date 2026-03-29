"use client";

import React, { useState } from 'react';
import { Activity, ChevronDown, ChevronUp, Zap, Clock, Hash, Database } from 'lucide-react';
import type { TraceInfo } from '@/utils/conversationManager';

interface TraceInfoPanelProps {
  trace: TraceInfo;
  isDark?: boolean;
}

export default function TraceInfoPanel({ trace, isDark = false }: TraceInfoPanelProps) {
  const [open, setOpen] = useState(false);

  // 没有任何信息就不渲染
  if (!trace.totalTokens && !trace.latencyMs && !trace.retrievalCount) return null;

  const textMuted = isDark ? 'text-[#5b5b5b]' : 'text-gray-400';
  const textSec = isDark ? 'text-[#8e8e8e]' : 'text-gray-500';
  const borderCol = isDark ? 'border-[#2e2e2e]' : 'border-gray-100';
  const bgCard = isDark ? 'bg-[#1e1e1e] border-[#2a2a2a]' : 'bg-gray-50 border-gray-100';

  const stats: { icon: React.ReactNode; label: string; value: string | number | undefined }[] = [
    trace.totalTokens !== undefined && {
      icon: <Hash className="w-3 h-3" />,
      label: 'Token 消耗',
      value: trace.totalTokens.toLocaleString(),
    },
    trace.latencyMs !== undefined && {
      icon: <Clock className="w-3 h-3" />,
      label: '响应耗时',
      value: trace.latencyMs >= 1000 ? `${(trace.latencyMs / 1000).toFixed(1)}s` : `${trace.latencyMs}ms`,
    },
    trace.retrievalCount !== undefined && {
      icon: <Database className="w-3 h-3" />,
      label: '检索片段',
      value: `${trace.retrievalCount} 条`,
    },
    trace.rewroteQuery && {
      icon: <Activity className="w-3 h-3" />,
      label: '改写问题',
      value: trace.rewroteQuery.slice(0, 40) + (trace.rewroteQuery.length > 40 ? '…' : ''),
    },
  ].filter(Boolean) as { icon: React.ReactNode; label: string; value: string | number | undefined }[];

  return (
    <div className="mt-2">
      <button
        onClick={() => setOpen(v => !v)}
        className={`flex items-center gap-1.5 text-[10px] transition-colors ${textMuted} hover:${isDark ? 'text-[#8e8e8e]' : 'text-gray-500'}`}
      >
        <Activity className="w-3 h-3" />
        <span>链路详情</span>
        {open ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
      </button>

      {open && (
        <div className={`mt-1.5 rounded-xl border p-3 grid grid-cols-2 gap-2 ${bgCard}`}>
          {stats.map((s, i) => (
            <div key={i} className="flex items-start gap-1.5">
              <span className={`mt-0.5 flex-shrink-0 ${textMuted}`}>{s.icon}</span>
              <div>
                <p className={`text-[9px] uppercase tracking-wide ${textMuted}`}>{s.label}</p>
                <p className={`text-xs font-medium mt-0.5 ${isDark ? 'text-[#c5c5c5]' : 'text-gray-700'}`}>
                  {s.value}
                </p>
              </div>
            </div>
          ))}

          {/* Prompt / Completion 拆分 */}
          {(trace.promptTokens !== undefined || trace.completionTokens !== undefined) && (
            <div className={`col-span-2 pt-2 mt-1 border-t ${borderCol} flex gap-4`}>
              {trace.promptTokens !== undefined && (
                <div className="flex items-center gap-1">
                  <Zap className={`w-3 h-3 ${textMuted}`} />
                  <span className={`text-[10px] ${textSec}`}>
                    Prompt: <span className={isDark ? 'text-[#c5c5c5]' : 'text-gray-700'}>{trace.promptTokens.toLocaleString()}</span>
                  </span>
                </div>
              )}
              {trace.completionTokens !== undefined && (
                <div className="flex items-center gap-1">
                  <Zap className={`w-3 h-3 ${textMuted}`} />
                  <span className={`text-[10px] ${textSec}`}>
                    Completion: <span className={isDark ? 'text-[#c5c5c5]' : 'text-gray-700'}>{trace.completionTokens.toLocaleString()}</span>
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
