// 知识库管理 API 代理
// 代理 Dify Knowledge Base API，避免前端直接暴露 API Key

import { NextRequest, NextResponse } from 'next/server';

const getDifyHeaders = (apiKey: string) => ({
  Authorization: `Bearer ${apiKey}`,
  'Content-Type': 'application/json',
});

/** GET /api/datasets — 获取知识库列表 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const apiKey = request.headers.get('x-api-key') || '';
  const baseUrl = request.headers.get('x-base-url') || 'https://api.dify.ai/v1';
  const page = searchParams.get('page') || '1';
  const limit = searchParams.get('limit') || '20';

  if (!apiKey) {
    return NextResponse.json({ error: '缺少 API Key' }, { status: 401 });
  }

  try {
    const res = await fetch(
      `${baseUrl}/datasets?page=${page}&limit=${limit}`,
      { headers: getDifyHeaders(apiKey) }
    );
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json({ error: '请求失败', detail: String(err) }, { status: 500 });
  }
}

/** POST /api/datasets — 创建知识库 */
export async function POST(request: NextRequest) {
  const apiKey = request.headers.get('x-api-key') || '';
  const baseUrl = request.headers.get('x-base-url') || 'https://api.dify.ai/v1';
  const body = await request.json();

  if (!apiKey) {
    return NextResponse.json({ error: '缺少 API Key' }, { status: 401 });
  }

  try {
    const res = await fetch(`${baseUrl}/datasets`, {
      method: 'POST',
      headers: getDifyHeaders(apiKey),
      body: JSON.stringify(body),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json({ error: '创建失败', detail: String(err) }, { status: 500 });
  }
}
