// API 路由代理 - 保护 API 密钥，提供服务端请求代理，解析 RAG 引用来源
// 路径：/api/chat

import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { apiUrl, apiKey, ...chatData } = body;

    // 验证必要参数
    if (!apiUrl || !apiKey) {
      return NextResponse.json(
        { error: '缺少 API URL 或 API 密钥' },
        { status: 400 }
      );
    }

    // 构建请求头
    const headers: HeadersInit = {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    };

    // 如果是工作流模式，添加额外头部
    if (chatData.inputs !== undefined) {
      headers['x-app-code'] = process.env.NEXT_PUBLIC_APP_CODE || '';
      headers['x-app-passport'] = process.env.NEXT_PUBLIC_APP_PASSPORT || '';
    }

    // 转发请求到 Dify API
    const response = await fetch(`${apiUrl}/chat-messages`, {
      method: 'POST',
      headers,
      body: JSON.stringify(chatData),
    });

    // 处理错误响应
    if (!response.ok) {
      let errorMessage = `请求失败：${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = `${errorMessage} - ${errorData.code || ''}: ${errorData.message || JSON.stringify(errorData)}`;
      } catch {
        const errorText = await response.text();
        errorMessage = `${errorMessage} - ${errorText}`;
      }

      return NextResponse.json(
        { error: errorMessage },
        { status: response.status }
      );
    }

    // 创建流式响应 —— 逐块转发，同时注入额外的自定义事件
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const reader = response.body?.getReader();
          if (!reader) {
            controller.close();
            return;
          }

          const decoder = new TextDecoder('utf-8');
          let buffer = '';

          while (true) {
            const { done, value } = await reader.read();

            if (done) {
              controller.close();
              break;
            }

            // 解析 SSE 流，提取并增强 message_end 事件（附加 RAG 来源信息）
            buffer += decoder.decode(value, { stream: true });
            const events = buffer.split('\n\n');
            buffer = events.pop() || '';

            for (const event of events) {
              if (!event.trim()) continue;

              const dataLine = event.split('\n').find(l => l.startsWith('data: '))?.slice(6).trim();
              if (!dataLine) {
                // 非数据行，原样转发
                controller.enqueue(encoder.encode(event + '\n\n'));
                continue;
              }

              try {
                const parsed = JSON.parse(dataLine);

                if (parsed.event === 'message_end') {
                  // 提取 retriever_resources（RAG 来源）
                  const sources = (parsed.metadata?.retriever_resources || []).map(
                    (r: Record<string, unknown>, idx: number) => ({
                      id: `src_${idx}`,
                      datasetName: r.dataset_name || '知识库',
                      documentName: r.document_name || '未知文档',
                      content: r.content || '',
                      score: typeof r.score === 'number' ? r.score : 0,
                      position: idx + 1,
                    })
                  );

                  // 提取 Token 使用情况
                  const usage = parsed.metadata?.usage || {};
                  const traceInfo = {
                    totalTokens: (usage.prompt_tokens || 0) + (usage.completion_tokens || 0),
                    promptTokens: usage.prompt_tokens || 0,
                    completionTokens: usage.completion_tokens || 0,
                    latencyMs: usage.latency ? Math.round(usage.latency * 1000) : undefined,
                    retrievalCount: sources.length,
                  };

                  // 注入增强后的 message_end
                  const enhanced = {
                    ...parsed,
                    _rag_sources: sources,
                    _trace_info: traceInfo,
                  };
                  controller.enqueue(encoder.encode(`data: ${JSON.stringify(enhanced)}\n\n`));
                } else {
                  // 其他事件原样转发
                  controller.enqueue(encoder.encode(event + '\n\n'));
                }
              } catch {
                // JSON 解析失败，原样转发
                controller.enqueue(encoder.encode(event + '\n\n'));
              }
            }
          }

          // 刷新剩余 buffer
          if (buffer.trim()) {
            controller.enqueue(encoder.encode(buffer));
          }
        } catch (error) {
          controller.error(error);
        }
      },
    });

    // 返回流式响应
    return new NextResponse(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('API 代理错误:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '服务器内部错误' },
      { status: 500 }
    );
  }
}
