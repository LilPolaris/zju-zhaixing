/**
 * 前端包 B 专属目录：src/app/about/
 */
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

      <section className="space-y-2 rounded-xl border border-[#E8ECF1] bg-white p-5 text-[13.5px] leading-relaxed text-[#424D5C]">
        <h2 className="text-[15px] font-semibold text-[#16202C]">项目说明</h2>
        <p>
          ZJU 摘星课程导航由浙江大学生物医学工程与仪器科学学院学生会出品，作为《生仪摘星手册【课程学业指导手册】（2026版）》官方配套课程评价与学习资料共享平台，面向浙江大学在校师生开放。
        </p>
        <ul className="list-disc space-y-1 pl-5 text-[13px]">
          <li>进站强制校内统一身份认证（密码零接触）；</li>
          <li>以课程为唯一主体，不设教师个人评分或评论区；</li>
          <li>前台署名可控、后台实名可溯源、先审后发；</li>
          <li>公共课程池与「学院-年份」培养方案树解耦架构。</li>
        </ul>
      </section>

      <section className="space-y-2 rounded-xl border border-[#E8ECF1] bg-[#F7F9FB] p-5 text-[13px] text-[#424D5C]">
        <h2 className="text-[15px] font-semibold text-[#16202C]">勘误与申诉反馈</h2>
        <p>
          前端包 B 可在此挂载宣传组长期开放的课程勘误、资料下架申诉与功能建议问卷入口，以及编委会鸣谢名单。
        </p>
      </section>
    </div>
  );
}
