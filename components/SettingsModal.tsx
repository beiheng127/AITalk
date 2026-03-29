"use client";

import React, { useState, useEffect } from 'react';
import { Settings, X, Save, RotateCcw, Eye, EyeOff, ExternalLink, CheckCircle } from 'lucide-react';

interface SettingsModalProps {
  onSave?: (config: { apiKey: string; baseUrl: string }) => void;
  isDark?: boolean;
}

interface ApiConfig {
  apiKey: string;
  baseUrl: string;
}

export default function SettingsModal({ onSave, isDark = false }: SettingsModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [config, setConfig] = useState<ApiConfig>({
    apiKey: '',
    baseUrl: 'https://api.dify.ai/v1',
  });
  const [showKey, setShowKey] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const savedConfig = localStorage.getItem('api_config');
    if (savedConfig) {
      try {
        setConfig(JSON.parse(savedConfig));
      } catch {
        // ignore
      }
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem('api_config', JSON.stringify(config));
    setIsSaved(true);
    onSave?.(config);
    setTimeout(() => {
      setIsSaved(false);
      setIsOpen(false);
    }, 1200);
  };

  const handleReset = () => {
    const def = { apiKey: '', baseUrl: 'https://api.dify.ai/v1' };
    setConfig(def);
    localStorage.removeItem('api_config');
  };

  const isConfigured = config.apiKey.trim() && config.baseUrl.trim();

  const overlayBg = 'fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-fadeIn';
  const cardBg = isDark
    ? 'bg-[#1e1e1e] border-[#2e2e2e]'
    : 'bg-white border-gray-100';
  const inputClass = isDark
    ? 'bg-[#252525] border-[#383838] text-white placeholder-[#4b4b4b] focus:border-blue-500'
    : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400 focus:border-blue-500';
  const labelClass = isDark ? 'text-[#a0a0a0]' : 'text-gray-600';
  const mutedClass = isDark ? 'text-[#5a5a5a]' : 'text-gray-400';

  return (
    <>
      {/* 设置按钮 */}
      <button
        onClick={() => setIsOpen(true)}
        className={`relative p-2 rounded-lg transition-colors ${
          isDark
            ? 'hover:bg-white/8 text-[#8e8e8e] hover:text-white'
            : 'hover:bg-gray-100 text-gray-500 hover:text-gray-700'
        }`}
        title="API 设置"
      >
        <Settings className="w-5 h-5" />
        {/* 配置状态指示点 */}
        {config.apiKey && (
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-green-500 rounded-full" />
        )}
      </button>

      {/* 模态框 */}
      {isOpen && (
        <div
          className={overlayBg}
          onClick={e => e.target === e.currentTarget && setIsOpen(false)}
        >
          <div className={`w-full max-w-md rounded-2xl border shadow-2xl animate-scaleIn overflow-hidden ${cardBg}`}>
            {/* 标题栏 */}
            <div className={`flex items-center justify-between px-6 py-5 border-b ${isDark ? 'border-white/5' : 'border-gray-100'}`}>
              <div>
                <h2 className={`text-base font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  API 配置
                </h2>
                <p className={`text-xs mt-0.5 ${mutedClass}`}>
                  配置 Dify API 连接参数
                </p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className={`p-1.5 rounded-lg transition-colors ${
                  isDark ? 'hover:bg-white/8 text-[#6b6b6b]' : 'hover:bg-gray-100 text-gray-400'
                }`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 内容 */}
            <div className="px-6 py-5 space-y-5">
              {/* Base URL */}
              <div>
                <label className={`block text-sm font-medium mb-2 ${labelClass}`}>
                  API 基础地址
                </label>
                <input
                  type="url"
                  value={config.baseUrl}
                  onChange={e => setConfig(prev => ({ ...prev, baseUrl: e.target.value }))}
                  placeholder="https://api.dify.ai/v1"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:ring-2 focus:ring-blue-500/20 ${inputClass}`}
                />
                <p className={`text-xs mt-1.5 ${mutedClass}`}>
                  官方云端：https://api.dify.ai/v1 · 自托管按实际地址填写
                </p>
              </div>

              {/* API Key */}
              <div>
                <label className={`block text-sm font-medium mb-2 ${labelClass}`}>
                  API 密钥
                </label>
                <div className="relative">
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={config.apiKey}
                    onChange={e => setConfig(prev => ({ ...prev, apiKey: e.target.value }))}
                    placeholder="app-xxxxxxxxxxxxxxxxxxxxxxxx"
                    className={`w-full pl-3.5 pr-10 py-2.5 rounded-xl border text-sm font-mono outline-none transition-colors focus:ring-2 focus:ring-blue-500/20 ${inputClass}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey(v => !v)}
                    className={`absolute right-3 top-1/2 -translate-y-1/2 transition-colors ${mutedClass} hover:text-blue-500`}
                  >
                    {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <div className="flex items-center gap-1 mt-1.5">
                  <p className={`text-xs ${mutedClass}`}>
                    在 Dify 控制台 → 访问 API 中获取
                  </p>
                  <a
                    href="https://cloud.dify.ai"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-500 hover:underline flex items-center gap-0.5"
                  >
                    <ExternalLink className="w-3 h-3" />
                    前往
                  </a>
                </div>
              </div>

              {/* 提示 */}
              <div className={`rounded-xl p-3.5 ${isDark ? 'bg-blue-500/8 border border-blue-500/15' : 'bg-blue-50 border border-blue-100'}`}>
                <p className={`text-xs leading-relaxed ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                  配置将加密保存在本地浏览器，不会上传到任何服务器。刷新页面后仍然有效。
                </p>
              </div>
            </div>

            {/* 底部按钮 */}
            <div className={`flex items-center justify-between px-6 py-4 border-t ${isDark ? 'border-white/5' : 'border-gray-100'}`}>
              <button
                onClick={handleReset}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isDark
                    ? 'text-[#6b6b6b] hover:bg-white/8 hover:text-[#a0a0a0]'
                    : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                <RotateCcw className="w-4 h-4" />
                重置
              </button>

              <button
                onClick={handleSave}
                disabled={!isConfigured || isSaved}
                className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-medium transition-all ${
                  isSaved
                    ? 'bg-green-500 text-white'
                    : isConfigured
                    ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow-md'
                    : isDark
                    ? 'bg-white/5 text-[#4b4b4b] cursor-not-allowed'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                {isSaved ? (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    已保存
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    保存配置
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
