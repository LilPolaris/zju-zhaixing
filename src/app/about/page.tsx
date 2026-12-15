
/**
 * 前端包 B 专属目录：src/app/about/
 */

type FeedbackItem = {
  title: string;
  description: string;
  href?: string;
  receivingNote: string;
};

const feedbackItems: FeedbackItem[] = [
  {
    title: '课程勘误',
    description:
      '如果发现课程名称、课程号、学分、培养方案、建议修读学期等信息有误，欢迎提交反馈。审核人员核实后将修正相关信息。',
    receivingNote: '统一反馈问卷或联系渠道待宣传组提供。',
  },
  {
    title: '版权与侵权投诉',
    description:
      '如果发现平台资料涉及未经授权的传播、侵犯著作权或其他合法权益，请提供相关课程、资料链接及权利证明或情况说明。核实后将根据情况处理，包括下架相关资料。',
    receivingNote: '版权投诉专用入口待宣传组提供。',
  },
  {
    title: '隐私删除申请',
    description:
      '如果发现平台展示了不应公开的个人信息，或希望申请删除本人投稿及相关个人信息，可以提出删除申请。审核人员核实申请后，将根据实际情况处理。',
    receivingNote: '隐私删除申请渠道待宣传组提供。',
  },
  {
    title: '外链失效与资料问题',
    description:
      '如果遇到资料外链失效、提取码错误、资料内容不符等问题，欢迎提交反馈，帮助我们及时更新资料。',
    receivingNote: '统一反馈问卷或联系渠道待宣传组提供。',
  },
  {
    title: '功能建议',
    description:
      '欢迎反馈平台使用体验，并提出希望增加或改进的功能。',
    receivingNote: '统一反馈问卷或联系渠道待宣传组提供。',
  },
];

export default function AboutPage() {
  return (
    <div className="max-w-3xl space-y-6">
      <div className="border-b border-[#E8ECF1] pb-4">
        <h1 className="font-serif text-[22px] font-bold text-[#16202C]">
          关于摘星课程导航与勘误反馈
        </h1>
      </div>

      <section className="space-y-3 rounded-xl border border-[#E8ECF1] bg-white p-5 text-[13.5px] leading-relaxed text-[#424D5C]">
        <h2 className="text-[15px] font-semibold text-[#16202C]">
          项目说明
        </h2>
        <p>
          ZJU 摘星课程导航是一款低门槛、实用化的课程评价与学习资料导航平台，一期覆盖 2021–2026 级培养方案课程，致力于为同学们提供课程信息查询、课程评价与学习资料导航服务。
        </p>
        <ul className="list-disc space-y-1 pl-5 text-[13px]">
          <li>点开即用，前台免登录浏览与投稿，仅后台保留审核鉴权；</li>
          <li>以课程为唯一主体，不设教师个人评分或评论区；</li>
          <li>前台署名可控，实行先发后审（常规评价与学习资料外链默认直发上线，仅触发风控词或短时高频投稿时转入人工复核），采用纯外链与提取码进行资料分发；</li>
          <li>公共课程池与「学院-年份-班型」培养方案树采用解耦架构。</li>
        </ul>
      </section>

      <section className="space-y-4 rounded-xl border border-[#E8ECF1] bg-[#F7F9FB] p-5">
        <div>
          <h2 className="text-[15px] font-semibold text-[#16202C]">
            勘误、投诉与反馈
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-[#647080]">
            请根据反馈事项选择对应入口。提交的信息将由项目审核人员核实，并根据问题类型进行处理。
          </p>
        </div>

        <div className="grid gap-3">
          {feedbackItems.map((item, index) => (
            <div
              key={item.title}
              className="rounded-lg border border-[#E8ECF1] bg-white p-4"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EEF5FD] font-mono text-[12px] font-semibold text-[#0B5CAD]">
                  {index + 1}
                </span>
                <h3 className="text-[14px] font-semibold text-[#16202C]">
                  {item.title}
                </h3>
              </div>

              <p className="mt-2 text-[13px] leading-relaxed text-[#647080]">
                {item.description}
              </p>

              {item.href ? (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex rounded-lg bg-[#003F88] px-3 py-2 text-[12px] font-medium text-white transition-colors hover:bg-[#0B5CAD]"
                >
                  前往反馈入口
                </a>
              ) : (
                <p className="mt-3 rounded-md bg-[#F7F9FB] px-3 py-2 text-[11px] text-[#8A94A3]">
                  {item.receivingNote}
                </p>
              )}
            </div>
          ))}
        </div>

        <p className="text-[12px] leading-relaxed text-[#8A94A3]">
          处理说明：收到反馈后，审核人员将核实相关材料，并根据事项性质进行处理。涉及资料下架、信息更正或隐私删除的申请，将在核实后采取相应措施。具体处理进度与结果以实际联系回复为准。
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
