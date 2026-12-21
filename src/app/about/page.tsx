
import { FeedbackFormClient } from '@/components/about/FeedbackFormClient';
import { getModerationMode } from '@/lib/moderation';

export const dynamic = 'force-dynamic';

/**
 * 前端包 B 专属目录：src/app/about/
 */

export default function AboutPage() {
  const moderationMode = getModerationMode();

  return (
    <div className="max-w-3xl space-y-6">
      <div className="border-b border-[#E8ECF1] pb-4">
        <h1 className="font-serif text-[22px] font-bold text-[#16202C]">
          关于摘星课程导航与勘误反馈
        </h1>
      </div>

      <section className="space-y-3 rounded-xl border border-[#E8ECF1] bg-white p-5 text-[13.5px] leading-relaxed text-[#424D5C]">
        <h2 className="text-[15px] font-semibold text-[#16202C]">
          站点说明
        </h2>
        <p>
          摘星课程导航用来查课程信息、看往届评价和找学习资料，目前收录 2021–2026 级培养方案课程。
        </p>
        <ul className="list-disc space-y-1 pl-5 text-[13px]">
          <li>浏览和投稿都无需登录；</li>
          <li>只评课程本身，不设教师个人评分或评论区；</li>
          <li>
            {moderationMode === 'manual'
              ? '评价与学习资料链接经管理员审核后展示。'
              : '评价与学习资料通过链接和提取码分享，常规内容直接发布，异常内容转人工复核。'}
          </li>
        </ul>
      </section>

      <section className="space-y-4 rounded-xl border border-[#E8ECF1] bg-[#F7F9FB] p-5">
        <div>
          <h2 className="text-[15px] font-semibold text-[#16202C]">
            勘误、投诉与反馈
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-[#647080]">
            选好分类直接提交，管理员会在后台查看处理。
          </p>
        </div>

        <FeedbackFormClient />

        <p className="text-[12px] leading-relaxed text-[#8A94A3]">
          涉及课程信息勘误、链接失效、版权下架或隐私删除的反馈，核实后会尽快处理；如留有联系方式，会视情况回复结果。
        </p>
      </section>

      <section className="space-y-3 rounded-xl border border-[#E8ECF1] bg-white p-5">
        <h2 className="text-[15px] font-semibold text-[#16202C]">
          投稿署名与奖励说明
        </h2>

        <div className="space-y-3 text-[13px] leading-relaxed text-[#647080]">
          <div>
            <h3 className="font-semibold text-[#16202C]">
              匿名投稿
            </h3>
            <p className="mt-1">
              可以选择匿名投稿。匿名投稿不会向平台前台或其他用户泄露投稿者身份信息，但匿名投稿不参与投稿奖励评选。
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-[#16202C]">
              实名或昵称投稿
            </h3>
            <p className="mt-1">
              投稿者可以选择展示真实姓名、昵称或其他允许的署名方式。内部姓名、学号及联系方式均为选填信息，仅供后台审核人员查看，不会对外展示。
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-[#16202C]">
              个人信息保护
            </h3>
            <p className="mt-1">
              请勿在投稿正文或公开资料中填写不必要的个人敏感信息。投稿署名与内部审核信息分开处理，公开展示以投稿者选择的署名方式为准。
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-[#16202C]">
              投稿奖励
            </h3>
            <p className="mt-1">
              匿名投稿不参与发奖。实名或昵称投稿的奖励资格及具体规则，以项目后续公布的活动说明为准。
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-[#E8ECF1] bg-white p-5">
        <h2 className="text-[15px] font-semibold text-[#16202C]">
          鸣谢
        </h2>
        <p className="mt-2 text-[13px] leading-relaxed text-[#647080]">
          感谢所有参与课程信息整理、资料分享、平台建设与反馈建议的同学。项目归属信息及完整鸣谢名单将在确认后补充。
        </p>
      </section>
    </div>
  );
}
