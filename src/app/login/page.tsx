import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

/**
 * 组长专属目录：src/app/login/
 * 进站认证门禁页（zjuam.zju.edu.cn 跳转 + @zju.edu.cn 邮箱验证码应急通道）
 */
export default async function LoginPage() {
  const user = await getCurrentUser().catch(() => null);
  const isMock = process.env.DEV_AUTH_MOCK === 'true';

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F9FB] px-4 py-12">
      <div className="w-full max-w-[440px] rounded-xl border border-[#E8ECF1] bg-white p-8 shadow-sm">
        <div className="border-b border-[#F0F2F5] pb-5">
          <div className="font-serif text-[22px] font-bold text-[#16202C]">
            ZJU 摘星课程导航
          </div>
          <p className="mt-1 text-[13px] text-[#647080]">
            浙江大学生物医学工程与仪器科学学院学生会出品 · 仅限校内实名认证访问
          </p>
        </div>

        <div className="mt-6 space-y-4">
          {isMock && user && (
            <div className="rounded-lg border border-[#D6E6F8] bg-[#EEF5FD] p-3.5 text-[13px] text-[#003F88]">
              <div className="font-semibold">本地免登录开关已开启（DEV_AUTH_MOCK=true）</div>
              <p className="mt-1 text-[12.5px] text-[#424D5C]">
                当前模拟账号：{user.name}（<span className="font-mono">{user.zjuId}</span> ·{' '}
                {user.role}）
              </p>
              <Link
                href="/"
                className="mt-3 inline-flex h-9 w-full items-center justify-center rounded-lg bg-[#003F88] text-[13.5px] font-medium text-white hover:bg-[#00326D]"
              >
                直接进入首页总览
              </Link>
            </div>
          )}

          <button
            type="button"
            disabled
            className="h-10 w-full cursor-not-allowed rounded-lg border border-[#003F88] bg-[#003F88]/90 text-[13.5px] font-medium text-white opacity-85"
          >
            前往浙江大学统一身份认证（zjuam.zju.edu.cn）
          </button>

          <p className="text-[12px] leading-relaxed text-[#647080]">
            密码零接触承诺：正式上线后将直接跳转至学校官方认证域名，本站绝不自建校内密码框，亦不接触、不存储任何统一身份认证密码。
          </p>

          <details className="rounded-lg border border-[#E8ECF1] bg-[#F7F9FB] p-3 text-[12.5px] text-[#424D5C]">
            <summary className="cursor-pointer font-medium text-[#16202C]">
              应急通道：@zju.edu.cn 校内邮箱 6 位动态验证码
            </summary>
            <p className="mt-2 text-[#647080]">
              用于学校 OAuth 接口审批过渡期或特殊网络环境（由组长在后续迭代接入邮箱发信服务）。
            </p>
          </details>
        </div>
      </div>
    </div>
  );
}
