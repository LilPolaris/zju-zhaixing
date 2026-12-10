'use client';

import Link from 'next/link';
import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled page error:', error);
  }, [error]);

  return (
    <div className="mx-auto my-12 max-w-lg rounded-xl border border-[#F5DFB0] bg-white p-8 text-center">
      <div className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[#C97A00]">
        页面加载异常
      </div>
      <h1 className="mt-2 font-serif text-[20px] font-bold text-[#16202C]">
        当前页面暂时无法正常展示
      </h1>
      <p className="mt-2 text-[13px] leading-relaxed text-[#647080]">
        可能是网络连接或数据服务暂时波动，你可以尝试重新加载，或返回首页继续浏览。
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-9 items-center rounded-lg bg-[#003F88] px-4 text-[13px] font-medium text-white hover:bg-[#00326D]"
        >
          重新加载
        </button>
        <Link
          href="/"
          className="inline-flex h-9 items-center rounded-lg border border-[#D5DCE4] bg-white px-4 text-[13px] font-medium text-[#16202C] hover:bg-[#F7F9FB]"
        >
          返回首页
        </Link>
      </div>
    </div>
  );
}
