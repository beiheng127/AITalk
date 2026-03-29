"use client";

import React from 'react';
import {
  Lightbulb,
  Code2,
  PenLine,
  Languages,
  Calculator,
  BrainCircuit,
  BookOpen,
  Sparkles,
} from 'lucide-react';

interface QuickAction {
  id: string;
  icon: React.ReactNode;
  label: string;
  description: string;
  prompt: string;
  color: string;
}

interface QuickActionsProps {
  onActionClick?: (prompt: string) => void;
  isDark?: boolean;
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    id: 'explain',
    icon: <Lightbulb className="w-5 h-5" />,
    label: '解释概念',
    description: '深入浅出地解释任何概念',
    prompt: '请用通俗易懂的方式解释量子计算的基本原理',
    color: 'text-amber-500',
  },
  {
    id: 'code',
    icon: <Code2 className="w-5 h-5" />,
    label: '代码助手',
    description: '编写、调试、优化代码',
    prompt: '帮我用 TypeScript 写一个防抖函数，并附上详细注释',
    color: 'text-blue-500',
  },
  {
    id: 'write',
    icon: <PenLine className="w-5 h-5" />,
    label: '写作助手',
    description: '文章、邮件、报告创作',
    prompt: '帮我写一封专业的项目进度汇报邮件',
    color: 'text-emerald-500',
  },
  {
    id: 'translate',
    icon: <Languages className="w-5 h-5" />,
    label: '翻译润色',
    description: '多语言互译与文本润色',
    prompt: '将以下内容翻译成英文并润色：人工智能正在改变我们的工作方式',
    color: 'text-violet-500',
  },
  {
    id: 'analyze',
    icon: <Calculator className="w-5 h-5" />,
    label: '数据分析',
    description: '数据解读与洞察',
    prompt: '帮我分析以下数据并给出结论与建议：',
    color: 'text-rose-500',
  },
  {
    id: 'think',
    icon: <BrainCircuit className="w-5 h-5" />,
    label: '深度研究',
    description: '复杂问题深度探讨',
    prompt: '深入分析大型语言模型的局限性，以及未来可能的解决方向',
    color: 'text-cyan-500',
  },
  {
    id: 'learn',
    icon: <BookOpen className="w-5 h-5" />,
    label: '学习辅导',
    description: '知识讲解与学习规划',
    prompt: '我想学习机器学习，请帮我制定一个系统的学习路线图',
    color: 'text-orange-500',
  },
  {
    id: 'creative',
    icon: <Sparkles className="w-5 h-5" />,
    label: '创意灵感',
    description: '头脑风暴与创意激发',
    prompt: '帮我为一款面向年轻人的健康生活 App 想 10 个创意功能点',
    color: 'text-pink-500',
  },
];

export default function QuickActions({ onActionClick, isDark = false }: QuickActionsProps) {
  return (
    <div className="w-full">
      {/* 标题 */}
      <p className={`text-sm font-medium mb-4 text-center ${isDark ? 'text-[#6b6b6b]' : 'text-gray-400'}`}>
        快捷开始
      </p>

      {/* 卡片网格 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {QUICK_ACTIONS.map(action => (
          <button
            key={action.id}
            onClick={() => onActionClick?.(action.prompt)}
            className={`group relative flex flex-col items-start gap-2 p-3.5 rounded-xl border text-left transition-all duration-200 active:scale-[0.98] ${
              isDark
                ? 'bg-[#1e1e1e] border-[#2e2e2e] hover:border-[#3e3e3e] hover:bg-[#252525]'
                : 'bg-white border-gray-100 hover:border-gray-200 hover:shadow-md'
            }`}
          >
            <span className={`${action.color} transition-transform group-hover:scale-110`}>
              {action.icon}
            </span>
            <div>
              <p className={`text-sm font-medium leading-snug ${isDark ? 'text-[#d5d5d5]' : 'text-gray-700'}`}>
                {action.label}
              </p>
              <p className={`text-xs mt-0.5 leading-snug line-clamp-1 ${isDark ? 'text-[#5a5a5a]' : 'text-gray-400'}`}>
                {action.description}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
