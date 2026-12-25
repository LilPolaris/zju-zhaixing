import Link from 'next/link';
import { IconBook2, IconCompass, IconEdit } from '@tabler/icons-react';

export default function ArticlesPlaceholderPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 py-6">
      <div className="rounded-2xl border border-[#E8ECF1] bg-white p-6 sm:p-8">
        <span className="inline-flex items-center rounded-full border border-[#D6E6F8] bg-[#EEF5FD] px-2.5 py-0.5 text-[11.5px] font-medium text-[#003F88]">
          即将上线
        </span>
        <h1 className="mt-3 font-serif text-[22px] font-bold text-[#16202C]">
          专业学习与对外交流经验专栏
        </h1>
        <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#424D5C]">
          本专栏正在整理收集中，后续将陆续上线专业学习方法、语言与技能备考（雅思 / 托福 / GRE / JLPT / 水测 / 体测）以及暑研、交换与国际竞赛等对外交流经验文章。
        </p>
        <p className="mt-2 text-[13px] leading-relaxed text-[#647080]">
          目前你可以先浏览全校课程评价与学习资料库，或按生仪培养方案查看各学期修读建议。
        </p>

        <div className="mt-6 flex flex-wrap gap-2.5">
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#003F88] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#00326D]"
          >
            <IconBook2 size={15} />
            <span>浏览课程评价</span>
          </Link>
          <Link
            href="/curriculum"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5DCE4] bg-white px-4 py-2 text-[13px] font-medium text-[#16202C] hover:border-[#0B5CAD] hover:text-[#003F88]"
          >
            <IconCompass size={15} />
            <span>查看培养方案</span>
          </Link>
          <Link
            href="/submit"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5DCE4] bg-[#F7F9FB] px-4 py-2 text-[13px] font-medium text-[#424D5C] hover:border-[#0B5CAD] hover:text-[#003F88]"
          >
            <IconEdit size={15} />
            <span>参与投稿</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
