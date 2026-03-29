import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Check } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
  isStreaming?: boolean;
}

// 代码块组件
function CodeBlock({ inline, className, children, ...props }: any) {
  const [copied, setCopied] = React.useState(false);

  const match = /language-(\w+)/.exec(className || '');
  const code = String(children).replace(/\n$/, '');
  const language = match ? match[1] : 'text';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  if (inline || !match) {
    return (
      <code
        className="text-sm px-1.5 py-0.5 rounded bg-gray-100 dark:bg-white/10 text-[#c0392b] dark:text-[#ff8a8a] font-mono"
        {...props}
      >
        {children}
      </code>
    );
  }

  return (
    <div className="relative group/code my-4 rounded-xl overflow-hidden border border-gray-200 dark:border-white/10">
      {/* 顶部栏 */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#1e1e1e] border-b border-white/5">
        <span className="text-xs text-[#6b6b6b] font-mono select-none">{language}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-[#6b6b6b] hover:text-white transition-colors px-2 py-1 rounded-md hover:bg-white/10"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-green-400" />
              <span className="text-green-400">已复制</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>复制</span>
            </>
          )}
        </button>
      </div>

      <SyntaxHighlighter
        style={oneDark}
        language={language}
        PreTag="div"
        customStyle={{
          margin: 0,
          borderRadius: 0,
          background: '#1a1a1a',
          fontSize: '0.8125rem',
          lineHeight: '1.65',
          padding: '1rem 1.25rem',
        }}
        codeTagProps={{ style: { fontFamily: 'var(--font-geist-mono, ui-monospace, monospace)' } }}
        {...props}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}

export default function MarkdownRenderer({ content, isStreaming = false }: MarkdownRendererProps) {
  return (
    <div className={`markdown-body ${isStreaming ? 'streaming-cursor' : ''}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code: CodeBlock as any,
          table: ({ ...props }) => (
            <div className="overflow-x-auto my-4 rounded-xl border border-gray-200 dark:border-white/10">
              <table className="min-w-full text-sm" {...props} />
            </div>
          ),
          thead: ({ ...props }) => (
            <thead className="bg-gray-50 dark:bg-white/5" {...props} />
          ),
          th: ({ ...props }) => (
            <th className="px-4 py-2.5 text-left font-semibold text-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-white/10 whitespace-nowrap" {...props} />
          ),
          td: ({ ...props }) => (
            <td className="px-4 py-2.5 border-b border-gray-100 dark:border-white/5 text-gray-600 dark:text-gray-300" {...props} />
          ),
          blockquote: ({ ...props }) => (
            <blockquote
              className="border-l-3 border-blue-400 pl-4 py-1 my-3 text-gray-600 dark:text-gray-400 bg-blue-50/50 dark:bg-blue-500/5 rounded-r-lg"
              {...props}
            />
          ),
          ul: ({ ...props }) => (
            <ul className="list-none space-y-1.5 my-3 pl-0" {...props} />
          ),
          ol: ({ ...props }) => (
            <ol className="list-decimal pl-5 space-y-1.5 my-3 text-gray-700 dark:text-gray-300" {...props} />
          ),
          li: ({ children, ...props }) => (
            <li className="flex gap-2 items-start text-gray-700 dark:text-gray-300" {...props}>
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-gray-400 flex-shrink-0" />
              <span>{children}</span>
            </li>
          ),
          a: ({ ...props }) => (
            <a
              className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
              target="_blank"
              rel="noopener noreferrer"
              {...props}
            />
          ),
          h1: ({ ...props }) => (
            <h1 className="text-2xl font-bold mt-6 mb-3 text-gray-900 dark:text-white tracking-tight" {...props} />
          ),
          h2: ({ ...props }) => (
            <h2 className="text-xl font-semibold mt-5 mb-2.5 text-gray-900 dark:text-white tracking-tight border-b border-gray-100 dark:border-white/5 pb-2" {...props} />
          ),
          h3: ({ ...props }) => (
            <h3 className="text-lg font-semibold mt-4 mb-2 text-gray-800 dark:text-gray-100" {...props} />
          ),
          h4: ({ ...props }) => (
            <h4 className="text-base font-semibold mt-3 mb-1.5 text-gray-800 dark:text-gray-200" {...props} />
          ),
          hr: ({ ...props }) => (
            <hr className="my-5 border-gray-200 dark:border-white/10" {...props} />
          ),
          strong: ({ ...props }) => (
            <strong className="font-semibold text-gray-900 dark:text-white" {...props} />
          ),
          em: ({ ...props }) => (
            <em className="italic text-gray-700 dark:text-gray-300" {...props} />
          ),
          p: ({ ...props }) => (
            <p className="leading-7 text-gray-700 dark:text-gray-300" {...props} />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
