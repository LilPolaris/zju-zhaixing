import { NextResponse } from 'next/server';

/**
 * POST /api/upload/mock（已下线）
 * 轻量化方案取消站内文件上传，资料统一以「外链 + 提取码」提交至 POST /api/resources
 */
export async function POST() {
  return NextResponse.json(
    {
      ok: false,
      error: '站内文件上传已取消，请改用 POST /api/resources 提交外部网盘/文档链接与提取码',
    },
    { status: 410 },
  );
}
