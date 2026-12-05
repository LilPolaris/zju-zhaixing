import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { isMockUploadEnabled, requireApiUser } from '@/lib/auth';

/**
 * POST /api/upload/mock
 * 对象存储就绪前的本地上传兜底接口，供 /submit 拖拽上传独立联调
 */
export async function POST(request: Request) {
  const access = await requireApiUser();
  if (access.response) return access.response;
  if (!isMockUploadEnabled()) {
    return NextResponse.json({ ok: false, code: 'MOCK_UPLOAD_DISABLED', error: '模拟上传仅用于本地开发' }, { status: 404 });
  }

  let fileName = 'unnamed.pdf';
  let fileSizeBytes = 0;
  let mimeType = 'application/pdf';

  const contentType = request.headers.get('content-type') || '';
  if (contentType.includes('multipart/form-data')) {
    const formData = await request.formData();
    const file = formData.get('file');
    if (file instanceof File) {
      fileName = file.name;
      fileSizeBytes = file.size;
      mimeType = file.type || mimeType;
    }
  } else {
    const json = await request.json().catch(() => ({}));
    if (typeof json.fileName === 'string' && json.fileName.trim()) {
      fileName = json.fileName.trim();
    }
    if (typeof json.fileSizeBytes === 'number') {
      fileSizeBytes = json.fileSizeBytes;
    }
    if (typeof json.mimeType === 'string') {
      mimeType = json.mimeType;
    }
  }

  const safeName = fileName.replace(/[^a-zA-Z0-9._\-\u4e00-\u9fa5]/g, '_');
  const storageKey = `mock/2026/${randomUUID()}-${safeName.slice(0, 200)}`;

  return NextResponse.json({
    ok: true,
    mock: true,
    fileName,
    fileSizeBytes,
    mimeType,
    storageKey,
    url: `/mock-storage/${storageKey}`,
    message: '本地 Mock 上传成功（生产环境将替换为 OSS/COS 预签名直传）',
  });
}
