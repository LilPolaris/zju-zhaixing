/**
 * 前端包 B 专属目录：src/app/about/
 */

const feedbackItems = [
  {
    title: '课程勘误',
    description: '发现课程信息、培养方案或课程映射存在错误？欢迎提交勘误。',
    status: '问卷链接待宣传组提供',
  },
  {
    title: '外链失效与资料下架申诉',
    description: '如遇到资料外链失效、提取码错误或需申请下架课程资料，请通过此入口反馈。',
    status: '问卷链接待宣传组提供',
  },
  {
    title: '功能建议',
    description: '欢迎反馈使用体验，并提出你希望增加或改进的功能。',
    status: '问卷链接待宣传组提供',
  },
];

export default function AboutPage() {
  return (
    <div className="max-w-3xl space-y-6">
      <div className="border-b border-[#E8ECF1] pb-4">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#0B5CAD]">
          前端包 B · src/app/about/
        </span>
        <h1 className="mt-1 font-serif text-[22px] font-bold text-[#16202C]">
          关于摘星课程导航与勘误反馈
        </h1>
      </div>

      <section className="space-y-3 rounded-xl border border-[#E8ECF1] bg-white p-5 text-[13.5px] leading-relaxed text-[#424D5C]">
        <h2 className="text-[15px] font-semibold text-[#16202C]">
          项目说明
        </h2>
        <p>
          ZJU 摘星课程导航是一款低门槛、实用化的课程评价与学习资料导航平台，一期覆盖 2021–2026 级培养方案课程，对外归属抬头与鸣谢后续统一补充。
        </p>
        <ul className="list-disc space-y-1 pl-5 text-[13px]">
          <li>点开即用，前台免登录浏览与投稿，仅后台保留审核鉴权；</li>
          <li>以课程为唯一主体，不设教师个人评分或评论区；</li>
          <li>前台署名可控、先审后发，纯外链+提取码轻量化资料分发；</li>
          <li>公共课程池与「学院-年份-班型」培养方案树解耦架构。</li>
        </ul>
      </section>

      <section className="space-y-4 rounded-xl border border-[#E8ECF1] bg-[#F7F9FB] p-5">
        <div>
          <h2 className="text-[15px] font-semibold text-[#16202C]">
            勘误与申诉反馈
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-[#647080]">
            你的反馈将帮助我们持续完善课程信息与学习资料。请选择对应事项提交。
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
              <p className="mt-3 text-[11px] text-[#9AA3AF]">
                {item.status}
              </p>
            </div>
          ))}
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
