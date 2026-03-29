"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Plus,
  Trash2,
  Upload,
  FileText,
  RefreshCw,
  X,
  Check,
  AlertCircle,
  ChevronRight,
  Database,
  File,
  Loader2,
  Search,
} from 'lucide-react';

// ─── 类型 ────────────────────────────────────────────────────────────────────

interface Dataset {
  id: string;
  name: string;
  description?: string;
  document_count: number;
  word_count: number;
  created_at: number;
  updated_at: number;
  indexing_technique: string;
  permission: string;
  embedding_model?: string;
}

interface Document {
  id: string;
  name: string;
  word_count?: number;
  tokens?: number;
  indexing_status: 'waiting' | 'indexing' | 'completed' | 'error' | 'paused';
  created_at: number;
  error?: string;
  data_source_type: string;
  segment_count?: number;
}

type ApiConfig = { apiKey: string; baseUrl: string };

// ─── 辅助 Hook ───────────────────────────────────────────────────────────────

function useApiConfig(): ApiConfig | null {
  const [cfg, setCfg] = useState<ApiConfig | null>(null);
  useEffect(() => {
    try {
      const raw = localStorage.getItem('api_config');
      if (raw) setCfg(JSON.parse(raw));
    } catch { /* ignore */ }
  }, []);
  return cfg;
}

// ─── 子组件 ──────────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: Document['indexing_status'] }) {
  const map: Record<Document['indexing_status'], { label: string; cls: string }> = {
    completed: { label: '已完成', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400' },
    indexing: { label: '索引中', cls: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400' },
    waiting: { label: '等待中', cls: 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400' },
    error: { label: '错误', cls: 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400' },
    paused: { label: '已暂停', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400' },
  };
  const { label, cls } = map[status] || map.waiting;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${cls}`}>
      {status === 'indexing' && <Loader2 className="w-2.5 h-2.5 animate-spin" />}
      {label}
    </span>
  );
}

// ─── 主页面 ──────────────────────────────────────────────────────────────────

export default function KnowledgePage() {
  const apiConfig = useApiConfig();

  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [selectedDataset, setSelectedDataset] = useState<Dataset | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(false);
  const [docsLoading, setDocsLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchQ, setSearchQ] = useState('');

  // 创建知识库弹窗
  const [showCreate, setShowCreate] = useState(false);
  const [createName, setCreateName] = useState('');
  const [createDesc, setCreateDesc] = useState('');
  const [creating, setCreating] = useState(false);

  // 上传文档
  const [showUpload, setShowUpload] = useState(false);
  const [uploadMode, setUploadMode] = useState<'text' | 'file'>('text');
  const [uploadText, setUploadText] = useState('');
  const [uploadDocName, setUploadDocName] = useState('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const apiHeaders: Record<string, string> = apiConfig
    ? { 'x-api-key': apiConfig.apiKey, 'x-base-url': apiConfig.baseUrl }
    : {};

  // ── 加载知识库列表 ────────────────────────────────────────────────────────

  const fetchDatasets = useCallback(async () => {
    if (!apiConfig?.apiKey) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/datasets', { headers: apiHeaders });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '加载失败');
      setDatasets(data.data || []);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : '加载知识库列表失败');
    } finally {
      setLoading(false);
    }
  }, [apiConfig]);

  useEffect(() => { fetchDatasets(); }, [fetchDatasets]);

  // ── 加载文档列表 ──────────────────────────────────────────────────────────

  const fetchDocuments = useCallback(async (ds: Dataset) => {
    setDocsLoading(true);
    try {
      const res = await fetch(`/api/datasets/${ds.id}/documents`, { headers: apiHeaders });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '加载失败');
      setDocuments(data.data || []);
    } catch {
      setDocuments([]);
    } finally {
      setDocsLoading(false);
    }
  }, [apiConfig]);

  const handleSelectDataset = (ds: Dataset) => {
    setSelectedDataset(ds);
    fetchDocuments(ds);
    setShowUpload(false);
  };

  // ── 创建知识库 ────────────────────────────────────────────────────────────

  const handleCreateDataset = async () => {
    if (!createName.trim() || !apiConfig) return;
    setCreating(true);
    try {
      const res = await fetch('/api/datasets', {
        method: 'POST',
        headers: { ...apiHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: createName.trim(),
          description: createDesc.trim(),
          indexing_technique: 'high_quality',
          permission: 'only_me',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '创建失败');
      setCreateName('');
      setCreateDesc('');
      setShowCreate(false);
      await fetchDatasets();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : '创建失败');
    } finally {
      setCreating(false);
    }
  };

  // ── 删除知识库 ────────────────────────────────────────────────────────────

  const handleDeleteDataset = async (ds: Dataset) => {
    if (!confirm(`确定删除知识库「${ds.name}」？此操作不可恢复。`)) return;
    try {
      const res = await fetch(`/api/datasets/${ds.id}/documents`, {
        method: 'DELETE',
        headers: apiHeaders,
      });
      if (!res.ok && res.status !== 204) {
        const d = await res.json();
        throw new Error(d.error || '删除失败');
      }
      if (selectedDataset?.id === ds.id) {
        setSelectedDataset(null);
        setDocuments([]);
      }
      await fetchDatasets();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : '删除失败');
    }
  };

  // ── 上传文档 ──────────────────────────────────────────────────────────────

  const handleUploadDoc = async () => {
    if (!selectedDataset || !apiConfig) return;
    setUploading(true);
    setUploadSuccess(false);
    try {
      if (uploadMode === 'text') {
        if (!uploadText.trim() || !uploadDocName.trim()) throw new Error('请填写文档名称和内容');
        const res = await fetch(`/api/datasets/${selectedDataset.id}/documents`, {
          method: 'POST',
          headers: { ...apiHeaders, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: uploadDocName.trim(),
            text: uploadText,
            indexing_technique: 'high_quality',
            process_rule: { mode: 'automatic' },
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || '上传失败');
      } else {
        if (!uploadFile) throw new Error('请选择文件');
        const fd = new FormData();
        fd.append('file', uploadFile);
        fd.append('data', JSON.stringify({
          indexing_technique: 'high_quality',
          process_rule: { mode: 'automatic' },
        }));
        const res = await fetch(`/api/datasets/${selectedDataset.id}/documents`, {
          method: 'POST',
          headers: apiHeaders,
          body: fd,
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || '上传失败');
      }

      setUploadSuccess(true);
      setUploadText('');
      setUploadDocName('');
      setUploadFile(null);
      setTimeout(() => {
        setShowUpload(false);
        setUploadSuccess(false);
        fetchDocuments(selectedDataset);
      }, 1500);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : '上传失败');
    } finally {
      setUploading(false);
    }
  };

  // ── 过滤搜索 ──────────────────────────────────────────────────────────────

  const filteredDatasets = datasets.filter(
    d => d.name.toLowerCase().includes(searchQ.toLowerCase())
  );

  // ─────────────────────────────────────────────────────────────────────────

  if (!apiConfig?.apiKey) {
    return (
      <div className="min-h-screen bg-[#f7f7f8] dark:bg-[#212121] flex flex-col items-center justify-center gap-4 px-4">
        <AlertCircle className="w-12 h-12 text-amber-500" />
        <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200">未配置 API Key</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
          请先返回主页，点击右上角⚙️设置按钮配置 Dify API Key
        </p>
        <Link href="/" className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors">
          <ArrowLeft className="w-4 h-4" /> 返回主页
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f7f8] dark:bg-[#212121] flex flex-col">
      {/* 顶栏 */}
      <header className="flex-shrink-0 flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-[#2e2e2e] bg-white dark:bg-[#1a1a1a]">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/8 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Database className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-semibold text-gray-900 dark:text-white">知识库管理</h1>
              <p className="text-[10px] text-gray-400 dark:text-[#6b6b6b]">管理 RAG 检索知识库</p>
            </div>
          </div>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          新建知识库
        </button>
      </header>

      {/* 错误提示 */}
      {error && (
        <div className="mx-6 mt-4 flex items-center gap-2 px-4 py-3 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 rounded-xl border border-red-100 dark:border-red-500/20 text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span className="flex-1">{error}</span>
          <button onClick={() => setError('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* 主体：左侧知识库列表 + 右侧文档列表 */}
      <div className="flex flex-1 overflow-hidden mt-4 mx-6 mb-6 gap-4">

        {/* ── 左侧：知识库列表 ── */}
        <div className="w-72 flex-shrink-0 flex flex-col bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#2e2e2e] overflow-hidden">
          <div className="p-3 border-b border-gray-100 dark:border-[#2a2a2a]">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 dark:text-[#5b5b5b]" />
              <input
                value={searchQ}
                onChange={e => setSearchQ(e.target.value)}
                placeholder="搜索知识库…"
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-gray-50 dark:bg-[#252525] border border-gray-100 dark:border-[#333] text-gray-700 dark:text-gray-300 placeholder-gray-400 dark:placeholder-[#4b4b4b] focus:outline-none focus:border-blue-400"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12 gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
                <span className="text-xs text-gray-400 dark:text-[#5b5b5b]">加载中…</span>
              </div>
            ) : filteredDatasets.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 gap-2 px-4 text-center">
                <BookOpen className="w-8 h-8 text-gray-200 dark:text-[#3a3a3a]" />
                <p className="text-xs text-gray-400 dark:text-[#5b5b5b]">
                  {searchQ ? '没有找到匹配的知识库' : '暂无知识库，点击右上角新建'}
                </p>
              </div>
            ) : (
              filteredDatasets.map(ds => (
                <button
                  key={ds.id}
                  onClick={() => handleSelectDataset(ds)}
                  className={`w-full flex items-start gap-3 px-3 py-3 text-left transition-colors hover:bg-gray-50 dark:hover:bg-white/5 group border-b border-gray-50 dark:border-[#222] ${
                    selectedDataset?.id === ds.id
                      ? 'bg-blue-50 dark:bg-blue-500/10 border-l-2 border-l-blue-500'
                      : ''
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    selectedDataset?.id === ds.id
                      ? 'bg-blue-100 dark:bg-blue-500/20'
                      : 'bg-gray-100 dark:bg-[#2a2a2a]'
                  }`}>
                    <BookOpen className={`w-4 h-4 ${selectedDataset?.id === ds.id ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400 dark:text-[#6b6b6b]'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-medium truncate ${selectedDataset?.id === ds.id ? 'text-blue-700 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'}`}>
                      {ds.name}
                    </p>
                    <p className="text-[10px] text-gray-400 dark:text-[#5b5b5b] mt-0.5">
                      {ds.document_count} 个文档 · {(ds.word_count / 1000).toFixed(1)}K 字
                    </p>
                  </div>
                  <div className="flex-shrink-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={e => { e.stopPropagation(); handleDeleteDataset(ds); }}
                      className="p-1 rounded-md text-gray-300 hover:text-red-400 dark:text-[#4b4b4b] dark:hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <ChevronRight className="w-3.5 h-3.5 text-gray-300 dark:text-[#4b4b4b]" />
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="p-3 border-t border-gray-100 dark:border-[#2a2a2a]">
            <button
              onClick={fetchDatasets}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 text-[11px] text-gray-400 dark:text-[#5b5b5b] hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
              刷新列表
            </button>
          </div>
        </div>

        {/* ── 右侧：文档列表 ── */}
        <div className="flex-1 flex flex-col bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-[#2e2e2e] overflow-hidden">
          {!selectedDataset ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center px-8">
              <div className="w-16 h-16 rounded-2xl bg-gray-50 dark:bg-[#252525] flex items-center justify-center">
                <BookOpen className="w-8 h-8 text-gray-200 dark:text-[#3a3a3a]" />
              </div>
              <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">选择一个知识库</h3>
              <p className="text-xs text-gray-400 dark:text-[#5b5b5b]">点击左侧知识库查看其文档</p>
            </div>
          ) : (
            <>
              {/* 文档区顶栏 */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-[#2a2a2a]">
                <div>
                  <h2 className="text-sm font-semibold text-gray-800 dark:text-white">{selectedDataset.name}</h2>
                  {selectedDataset.description && (
                    <p className="text-xs text-gray-400 dark:text-[#5b5b5b] mt-0.5">{selectedDataset.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => fetchDocuments(selectedDataset)}
                    className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => { setShowUpload(true); setUploadSuccess(false); }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    上传文档
                  </button>
                </div>
              </div>

              {/* 上传面板 */}
              {showUpload && (
                <div className="mx-4 mt-4 border border-gray-100 dark:border-[#2e2e2e] rounded-xl bg-gray-50 dark:bg-[#1e1e1e] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">上传新文档</span>
                    <button onClick={() => setShowUpload(false)}>
                      <X className="w-4 h-4 text-gray-400" />
                    </button>
                  </div>

                  {/* 模式切换 */}
                  <div className="flex rounded-lg overflow-hidden border border-gray-200 dark:border-[#333] text-xs">
                    {(['text', 'file'] as const).map(m => (
                      <button
                        key={m}
                        onClick={() => setUploadMode(m)}
                        className={`flex-1 py-1.5 transition-colors ${
                          uploadMode === m
                            ? 'bg-blue-600 text-white'
                            : 'bg-white dark:bg-[#252525] text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#2a2a2a]'
                        }`}
                      >
                        {m === 'text' ? '📝 文本内容' : '📁 文件上传'}
                      </button>
                    ))}
                  </div>

                  {uploadMode === 'text' ? (
                    <>
                      <input
                        value={uploadDocName}
                        onChange={e => setUploadDocName(e.target.value)}
                        placeholder="文档名称（必填）"
                        className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 dark:border-[#333] bg-white dark:bg-[#252525] text-gray-700 dark:text-gray-300 placeholder-gray-400 dark:placeholder-[#4b4b4b] focus:outline-none focus:border-blue-400"
                      />
                      <textarea
                        value={uploadText}
                        onChange={e => setUploadText(e.target.value)}
                        placeholder="粘贴文档内容到这里…支持 Markdown、纯文本"
                        rows={6}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 dark:border-[#333] bg-white dark:bg-[#252525] text-gray-700 dark:text-gray-300 placeholder-gray-400 dark:placeholder-[#4b4b4b] focus:outline-none focus:border-blue-400 resize-none"
                      />
                    </>
                  ) : (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-gray-200 dark:border-[#333] rounded-xl p-6 text-center cursor-pointer hover:border-blue-400 transition-colors"
                    >
                      <File className="w-8 h-8 text-gray-200 dark:text-[#3a3a3a] mx-auto mb-2" />
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {uploadFile ? (
                          <span className="text-blue-600 dark:text-blue-400">{uploadFile.name}</span>
                        ) : (
                          <>点击选择文件 <span className="text-gray-400 dark:text-[#5b5b5b]">（TXT / MD / PDF / DOCX）</span></>
                        )}
                      </p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".txt,.md,.pdf,.docx,.csv"
                        className="hidden"
                        onChange={e => setUploadFile(e.target.files?.[0] || null)}
                      />
                    </div>
                  )}

                  <button
                    onClick={handleUploadDoc}
                    disabled={uploading || uploadSuccess}
                    className={`w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
                      uploadSuccess
                        ? 'bg-emerald-500 text-white'
                        : 'bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-60'
                    }`}
                  >
                    {uploading ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> 上传中…</>
                    ) : uploadSuccess ? (
                      <><Check className="w-4 h-4" /> 上传成功！</>
                    ) : (
                      <><Upload className="w-4 h-4" /> 开始上传</>
                    )}
                  </button>
                </div>
              )}

              {/* 文档列表 */}
              <div className="flex-1 overflow-y-auto">
                {docsLoading ? (
                  <div className="flex items-center justify-center py-12 gap-2">
                    <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
                    <span className="text-xs text-gray-400">加载文档…</span>
                  </div>
                ) : documents.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 gap-2">
                    <FileText className="w-10 h-10 text-gray-200 dark:text-[#3a3a3a]" />
                    <p className="text-sm text-gray-400 dark:text-[#5b5b5b]">暂无文档</p>
                    <p className="text-xs text-gray-300 dark:text-[#4b4b4b]">点击「上传文档」添加知识</p>
                  </div>
                ) : (
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-gray-50 dark:border-[#222]">
                        <th className="text-left px-5 py-2.5 text-gray-400 dark:text-[#5b5b5b] font-medium">文档名称</th>
                        <th className="text-left px-3 py-2.5 text-gray-400 dark:text-[#5b5b5b] font-medium w-24">状态</th>
                        <th className="text-left px-3 py-2.5 text-gray-400 dark:text-[#5b5b5b] font-medium w-20">分段数</th>
                        <th className="text-left px-3 py-2.5 text-gray-400 dark:text-[#5b5b5b] font-medium w-20">字数</th>
                        <th className="text-left px-3 py-2.5 text-gray-400 dark:text-[#5b5b5b] font-medium w-28">上传时间</th>
                      </tr>
                    </thead>
                    <tbody>
                      {documents.map(doc => (
                        <tr
                          key={doc.id}
                          className="border-b border-gray-50 dark:border-[#1e1e1e] hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                        >
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-2">
                              <FileText className="w-3.5 h-3.5 text-gray-300 dark:text-[#4b4b4b] flex-shrink-0" />
                              <span className="text-gray-700 dark:text-gray-300 truncate max-w-[240px]">{doc.name}</span>
                            </div>
                            {doc.error && (
                              <p className="text-[10px] text-red-400 ml-5.5 mt-0.5">{doc.error}</p>
                            )}
                          </td>
                          <td className="px-3 py-3">
                            <StatusBadge status={doc.indexing_status} />
                          </td>
                          <td className="px-3 py-3 text-gray-500 dark:text-[#6b6b6b]">
                            {doc.segment_count ?? '—'}
                          </td>
                          <td className="px-3 py-3 text-gray-500 dark:text-[#6b6b6b]">
                            {doc.word_count ? `${(doc.word_count / 1000).toFixed(1)}K` : '—'}
                          </td>
                          <td className="px-3 py-3 text-gray-400 dark:text-[#5b5b5b]">
                            {new Date(doc.created_at * 1000).toLocaleDateString('zh-CN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* 创建知识库弹窗 */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-sm bg-white dark:bg-[#1e1e1e] rounded-2xl border border-gray-100 dark:border-[#2e2e2e] shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-[#2a2a2a]">
              <h3 className="text-sm font-semibold text-gray-800 dark:text-white">新建知识库</h3>
              <button onClick={() => setShowCreate(false)}>
                <X className="w-4 h-4 text-gray-400" />
              </button>
            </div>
            <div className="px-5 py-4 space-y-3">
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">知识库名称 <span className="text-red-400">*</span></label>
                <input
                  autoFocus
                  value={createName}
                  onChange={e => setCreateName(e.target.value)}
                  placeholder="例如：产品文档、FAQ、规章制度…"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-[#333] bg-gray-50 dark:bg-[#252525] text-gray-700 dark:text-gray-300 placeholder-gray-400 dark:placeholder-[#4b4b4b] focus:outline-none focus:border-blue-400"
                  onKeyDown={e => e.key === 'Enter' && handleCreateDataset()}
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">描述（可选）</label>
                <textarea
                  value={createDesc}
                  onChange={e => setCreateDesc(e.target.value)}
                  placeholder="简要描述这个知识库的内容…"
                  rows={2}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-[#333] bg-gray-50 dark:bg-[#252525] text-gray-700 dark:text-gray-300 placeholder-gray-400 dark:placeholder-[#4b4b4b] focus:outline-none focus:border-blue-400 resize-none"
                />
              </div>
            </div>
            <div className="flex gap-2 px-5 pb-4">
              <button
                onClick={() => setShowCreate(false)}
                className="flex-1 py-2 text-sm rounded-lg border border-gray-200 dark:border-[#333] text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleCreateDataset}
                disabled={creating || !createName.trim()}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-60"
              >
                {creating ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> 创建中…</> : '创建'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
