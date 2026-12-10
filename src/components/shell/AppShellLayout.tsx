'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  IconBook,
  IconEdit,
  IconHome,
  IconInfoCircle,
  IconLogout,
  IconMenu2,
  IconPlus,
  IconSearch,
  IconShieldCheck,
  IconSitemap,
  IconUpload,
  IconX,
} from '@tabler/icons-react';
import type { AuthSessionUser } from '@/types/domain';

interface AppShellLayoutProps {
  children: ReactNode;
  admin: AuthSessionUser | null;
  totalCourses: number;
  pendingReviews: number;
}

function navLinkClass(active: boolean) {
  return [
    'flex items-center gap-2.5 rounded-[7px] px-2.5 py-2 text-[13.5px] transition-colors',
    active
      ? 'bg-[#EEF5FD] font-semibold text-[#003F88]'
      : 'font-medium text-[#424D5C] hover:bg-[#F7F9FB] hover:text-[#16202C]',
  ].join(' ');
}

function SubmissionNavLinks({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate: () => void;
}) {
  const searchParams = useSearchParams();
  const submitMode = searchParams.get('mode');
  return (
    <>
      <Link
        href="/submit?mode=review"
        onClick={onNavigate}
        className={navLinkClass(pathname === '/submit' && submitMode !== 'files')}
      >
        <IconEdit size={16} stroke={1.8} />
        <span>写评价</span>
      </Link>

      <Link
        href="/submit?mode=files"
        onClick={onNavigate}
        className={navLinkClass(pathname === '/submit' && submitMode === 'files')}
      >
        <IconUpload size={16} stroke={1.8} />
        <span>分享资料</span>
      </Link>
    </>
  );
}

export function AppShellLayout({
  children,
  admin,
  totalCourses,
  pendingReviews,
}: AppShellLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  // 登录门禁页不渲染左侧导航外壳
  const isBareRoute = pathname === '/login';

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (isBareRoute) {
    return <>{children}</>;
  }

  const handleGlobalSearch = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = searchValue.trim();
    router.push(trimmed ? `/courses?q=${encodeURIComponent(trimmed)}` : '/courses');
  };

  return (
    <div className="min-h-screen bg-white text-[#16202C]">
      {/* 移动端遮罩 */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="关闭导航"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-black/20 lg:hidden"
        />
      )}

      {/* 纯白 v2 左侧导航栏（无 Logo 图标，228px，1px 细分隔线） */}
      <aside
        aria-label="主导航"
        className={[
          'fixed inset-y-0 left-0 z-40 flex w-[228px] flex-col border-r border-[#E8ECF1] bg-white px-3 pb-3.5 pt-[18px] transition-transform duration-200',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        ].join(' ')}
      >
        <div className="mb-3 flex items-start justify-between border-b border-[#F0F2F5] px-2.5 pb-4 pt-1">
          <Link href="/" onClick={() => setMobileOpen(false)} className="block">
            <span className="block font-serif text-[17px] font-bold leading-snug tracking-[0.01em] text-[#16202C]">
              摘星课程导航
            </span>
            <span className="mt-0.5 block text-[11.5px] text-[#647080]">
              课程评价 · 学习资料导航
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-md p-1 text-[#647080] hover:bg-[#F7F9FB] lg:hidden"
            aria-label="收起导航"
          >
            <IconX size={16} />
          </button>
        </div>

        <nav className="flex flex-col gap-0.5">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className={navLinkClass(pathname === '/')}
          >
            <IconHome size={16} stroke={1.8} />
            <span>首页总览</span>
          </Link>

          <Link
            href="/courses"
            onClick={() => setMobileOpen(false)}
            className={navLinkClass(pathname === '/courses' || pathname.startsWith('/courses/'))}
          >
            <IconBook size={16} stroke={1.8} />
            <span>全部课程</span>
            <span className="ml-auto font-mono text-[11px] text-[#647080]">
              {totalCourses}
            </span>
          </Link>

          <Link
            href="/curriculum"
            onClick={() => setMobileOpen(false)}
            className={navLinkClass(pathname.startsWith('/curriculum'))}
          >
            <IconSitemap size={16} stroke={1.8} />
            <span>培养方案</span>
          </Link>

          <div className="px-2.5 pb-1 pt-3.5 text-[11px] font-medium tracking-[0.04em] text-[#647080]">
            投稿共建
          </div>

          <Suspense
            fallback={
              <>
                <Link
                  href="/submit?mode=review"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass(false)}
                >
                  <IconEdit size={16} stroke={1.8} />
                  <span>写评价</span>
                </Link>
                <Link
                  href="/submit?mode=files"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass(false)}
                >
                  <IconUpload size={16} stroke={1.8} />
                  <span>分享资料</span>
                </Link>
              </>
            }
          >
            <SubmissionNavLinks
              pathname={pathname}
              onNavigate={() => setMobileOpen(false)}
            />
          </Suspense>

          <div className="px-2.5 pb-1 pt-3.5 text-[11px] font-medium tracking-[0.04em] text-[#647080]">
            平台与管理
          </div>

          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className={navLinkClass(pathname.startsWith('/admin'))}
          >
            <IconShieldCheck size={16} stroke={1.8} />
            <span>审核管理端</span>
            {admin && pendingReviews > 0 && (
              <span className="ml-auto rounded-full border border-[#F5DFB0] bg-[#FEF6E6] px-1.5 font-mono text-[11px] font-semibold leading-[18px] text-[#C97A00]">
                {pendingReviews}
              </span>
            )}
          </Link>

          <Link
            href="/about"
            onClick={() => setMobileOpen(false)}
            className={navLinkClass(pathname.startsWith('/about'))}
          >
            <IconInfoCircle size={16} stroke={1.8} />
            <span>关于与勘误</span>
          </Link>
        </nav>

        {/* 前台免登录：仅在管理员已登录时显示轻量管理态 */}
        {admin && (
          <div className="mt-auto border-t border-[#E8ECF1] pt-3">
            <div className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#16202C]">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#168A5C]"
                    title={admin.isMock ? '本地后台开发直通态' : '管理员已登录'}
                  />
                  <span className="truncate">{admin.nickname || admin.name}</span>
                </div>
                <span className="mt-0.5 block truncate font-mono text-[11px] text-[#647080]">
                  {admin.isMock ? 'DEV_ADMIN_MOCK' : '后台管理员'}
                </span>
              </div>
              <Link
                href="/login"
                title="管理员登录与退出"
                className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-[#647080] hover:bg-[#F7F9FB] hover:text-[#16202C]"
              >
                <IconLogout size={15} />
              </Link>
            </div>
          </div>
        )}
      </aside>

      {/* 右侧主内容区 + 吸顶全局搜索顶栏 */}
      <div className="flex min-h-screen flex-col lg:pl-[228px]">
        <header className="sticky top-0 z-20 flex h-[58px] items-center gap-3.5 border-b border-[#E8ECF1] bg-white/92 px-5 backdrop-blur-md lg:px-9">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="展开导航"
            className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[7px] border border-[#E8ECF1] text-[#16202C] lg:hidden"
          >
            <IconMenu2 size={18} />
          </button>

          <form onSubmit={handleGlobalSearch} className="relative flex-1 max-w-[520px]">
            <IconSearch
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#647080]"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="搜索课程号（如 21120430）、课程名称、院系或任课教师"
              aria-label="全局课程搜索"
              className="h-[38px] w-full rounded-lg border border-[#E8ECF1] bg-[#F7F9FB] pl-9 pr-12 text-[13.5px] text-[#16202C] outline-none transition-colors placeholder:text-[#8C96A4] focus:border-[#0B5CAD] focus:bg-white"
            />
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-[#D5DCE4] bg-white px-1.5 py-0.5 font-mono text-[11px] text-[#647080]">
              /
            </kbd>
          </form>

          <div className="ml-auto hidden items-center gap-2 sm:flex">
            <Link
              href="/submit?mode=files"
              className="inline-flex h-[34px] items-center gap-1.5 rounded-[7px] border border-[#D5DCE4] bg-white px-3 text-[13px] font-medium text-[#16202C] transition-colors hover:bg-[#F7F9FB]"
            >
              <IconUpload size={14} />
              <span>分享资料</span>
            </Link>
            <Link
              href="/submit?mode=review"
              className="inline-flex h-[34px] items-center gap-1.5 rounded-[7px] bg-[#003F88] px-3 text-[13px] font-medium text-white transition-colors hover:bg-[#00326D]"
            >
              <IconPlus size={14} />
              <span>写评价</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-[1160px] flex-1 flex-col px-5 py-7 lg:px-9">
          <div className="flex-1">{children}</div>
          <footer className="mt-12 flex flex-wrap items-center justify-between gap-2 border-t border-[#E8ECF1] pt-5 text-[12px] text-[#647080]">
            <span>点开即用 · 免登录浏览与投稿</span>
            <span>以课程为主体 · 先审后发</span>
            <span className="font-mono">ZJU 摘星课程导航 · 2026</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
