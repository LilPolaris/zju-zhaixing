import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto my-12 max-w-lg rounded-xl border border-[#E8ECF1] bg-white p-8 text-center">
      <div className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[#0B5CAD]">
        404 · Not Found
      </div>
      <h1 className="mt-2 font-serif text-[22px] font-bold text-[#16202C]">
        页面或课程档案不存在
      </h1>
      <p className="mt-2 text-[13px] leading-relaxed text-[#647080]">
        你访问的链接可能已调整，或对应的课程号 / 教师记录尚未建档。
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
        <Link
          href="/"
          className="inline-flex h-9 items-center rounded-lg bg-[#003F88] px-4 text-[13px] font-medium text-white hover:bg-[#00326D]"
        >
          返回首页
        </Link>
        <Link
          href="/courses"
          className="inline-flex h-9 items-center rounded-lg border border-[#D5DCE4] bg-white px-4 text-[13px] font-medium text-[#16202C] hover:bg-[#F7F9FB]"
        >
          浏览全部课程
        </Link>
      </div>
    </div>
  );
}
