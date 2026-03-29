// /api/datasets/[id]/documents — 文档管理代理

import { NextRequest, NextResponse } from 'next/server';

const getDifyHeaders = (apiKey: string) => ({
  Authorization: `Bearer ${apiKey}`,
  'Content-Type': 'application/json',
});

/** GET /api/datasets/[id]/documents — 获取知识库文档列表 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const apiKey = request.headers.get('x-api-key') || '';
  const baseUrl = request.headers.get('x-base-url') || 'https://api.dify.ai/v1';
  const page = searchParams.get('page') || '1';
  const limit = searchParams.get('limit') || '20';

  if (!apiKey) return NextResponse.json({ error: '缺少 API Key' }, { status: 401 });

  try {
    const res = await fetch(
      `${baseUrl}/datasets/${id}/documents?page=${page}&limit=${limit}`,
      { headers: getDifyHeaders(apiKey) }
    );
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json({ error: '请求失败', detail: String(err) }, { status: 500 });
  }
}

/** POST /api/datasets/[id]/documents — 上传文档（文本） */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const apiKey = request.headers.get('x-api-key') || '';
  const baseUrl = request.headers.get('x-base-url') || 'https://api.dify.ai/v1';

  if (!apiKey) return NextResponse.json({ error: '缺少 API Key' }, { status: 401 });

  const contentType = request.headers.get('content-type') || '';

  try {
    let res: Response;

    if (contentType.includes('multipart/form-data')) {
      // 文件上传：直接转发 multipart
      const formData = await request.formData();
      res = await fetch(`${baseUrl}/datasets/${id}/document/create-by-file`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}` },
        body: formData,
      });
    } else {
      // 文本上传
      const body = await request.json();
      res = await fetch(`${baseUrl}/datasets/${id}/document/create-by-text`, {
        method: 'POST',
        headers: getDifyHeaders(apiKey),
        body: JSON.stringify(body),
      });
    }

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json({ error: '上传失败', detail: String(err) }, { status: 500 });
  }
}

/** DELETE /api/datasets/[id]/documents — 删除知识库 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const apiKey = request.headers.get('x-api-key') || '';
  const baseUrl = request.headers.get('x-base-url') || 'https://api.dify.ai/v1';

  if (!apiKey) return NextResponse.json({ error: '缺少 API Key' }, { status: 401 });

  try {
    const res = await fetch(`${baseUrl}/datasets/${id}`, {
      method: 'DELETE',
      headers: getDifyHeaders(apiKey),
    });
    if (res.status === 204) return new NextResponse(null, { status: 204 });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json({ error: '删除失败', detail: String(err) }, { status: 500 });
  }
}
