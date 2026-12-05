import Link from 'next/link';
import { getAdminSession } from '@/lib/auth';
import { AdminLoginForm } from './AdminLoginForm';

export const dynamic = 'force-dynamic';

/**
 * 组长专属目录：src/app/login/
 * 后台管理员独立登录页（前台浏览与投稿全面免登录，仅 /admin 需管理员口令）
 */
export default async function LoginPage() {
  const admin = await getAdminSession().catch(() => null);
  const isMock = Boolean(admin?.isMock);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F9FB] px-4 py-12">
      <div className="w-full max-w-[420px] rounded-xl border border-[#E8ECF1] bg-white p-8 shadow-sm">
        <div className="border-b border-[#F0F2F5] pb-5">
          <div className="font-serif text-[22px] font-bold text-[#16202C]">
            ZJU 摘星课程导航
          </div>
          <p className="mt-1 text-[13px] text-[#647080]">
            审核管理端入口 · 前台浏览与投稿免登录
          </p>
        </div>

        <div className="mt-6 space-y-4">
          {isMock && admin && (
            <div className="rounded-lg border border-[#D6E6F8] bg-[#EEF5FD] p-3.5 text-[13px] text-[#003F88]">
              <div className="font-semibold">本地后台开发直通已开启（DEV_AUTH_MOCK=true）</div>
              <p className="mt-1 text-[12.5px] text-[#424D5C]">
                当前直接以 {admin.name}（{admin.role}）访问后台；线上生产环境请关闭此开关并配置 ADMIN_PASSWORD。
              </p>
              <Link
                href="/admin"
                className="mt-3 inline-flex h-9 w-full items-center justify-center rounded-lg bg-[#003F88] text-[13.5px] font-medium text-white hover:bg-[#00326D]"
              >
                直接进入审核管理端
              </Link>
            </div>
          )}

          <AdminLoginForm isLoggedIn={Boolean(admin)} isMock={isMock} />

          <div className="pt-2 text-center">
            <Link href="/" className="text-[12.5px] text-[#647080] hover:text-[#003F88] hover:underline">
              ← 返回首页继续浏览课程
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
