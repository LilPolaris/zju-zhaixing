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
import type { AuthSessionUser, CourseSearchItem } from '@/types/domain';

interface AppShellLayoutProps {
  children: ReactNode;
  admin: AuthSessionUser | null;
  totalCourses: number;
  pendingReviews: number;
  moderationMode?: 'auto' | 'manual';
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
  moderationMode = 'auto',
}: AppShellLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [suggestions, setSuggestions] = useState<CourseSearchItem[]>([]);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [suggestLoading, setSuggestLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isComposing, setIsComposing] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchBoxRef = useRef<HTMLFormElement>(null);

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

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(event.target as Node)) {
        setSuggestOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  useEffect(() => {
    if (isComposing) {
      return;
    }
    const trimmed = searchValue.trim();
    if (!trimmed || (/^[a-z0-9\s-]+$/i.test(trimmed) && trimmed.length < 2)) {
      setSuggestions([]);
      setSuggestLoading(false);
      setActiveIndex(-1);
      return;
    }

    const controller = new AbortController();
    setSuggestLoading(true);
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/courses/search?q=${encodeURIComponent(trimmed)}&limit=7`,
          { signal: controller.signal },
        );
        if (!res.ok) return;
        const json = (await res.json()) as { ok?: boolean; items?: CourseSearchItem[] };
        if (json.ok && Array.isArray(json.items)) {
          setSuggestions(json.items);
          setActiveIndex(-1);
        }
      } catch {
        // Ignore aborted or transient fetch errors during typing
      } finally {
        if (!controller.signal.aborted) {
          setSuggestLoading(false);
        }
      }
    }, 220);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [searchValue, isComposing]);

  if (isBareRoute) {
    return <>{children}</>;
  }

  const navigateToCourse = (code: string) => {
    setSuggestOpen(false);
    setActiveIndex(-1);
    router.push(`/courses/${encodeURIComponent(code)}`);
  };

  const handleGlobalSearch = (event: FormEvent) => {
    event.preventDefault();
    if (suggestOpen && activeIndex >= 0 && suggestions[activeIndex]) {
      navigateToCourse(suggestions[activeIndex].code);
      return;
    }
    setSuggestOpen(false);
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

          <form
            ref={searchBoxRef}
            onSubmit={handleGlobalSearch}
            className="relative flex-1 max-w-[520px]"
          >
            <IconSearch
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#647080]"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={searchValue}
              onFocus={() => setSuggestOpen(true)}
              onCompositionStart={() => setIsComposing(true)}
              onCompositionEnd={(e) => {
                setIsComposing(false);
                setSearchValue(e.currentTarget.value);
              }}
              onChange={(e) => {
                setSearchValue(e.target.value);
                setSuggestOpen(true);
              }}
              onKeyDown={(e) => {
                if (!suggestOpen || suggestions.length === 0) {
                  if (e.key === 'Escape') setSuggestOpen(false);
                  return;
                }
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setActiveIndex((prev) => (prev + 1) % suggestions.length);
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
                } else if (e.key === 'Escape') {
                  setSuggestOpen(false);
                }
              }}
              placeholder="搜课程号、课程名、俗称（高数/模电）或拼音首字母"
              role="combobox"
              aria-label="全局课程搜索"
              aria-autocomplete="list"
              aria-controls="global-search-listbox"
              aria-expanded={suggestOpen && searchValue.trim().length > 0}
              className="h-[38px] w-full rounded-lg border border-[#E8ECF1] bg-[#F7F9FB] pl-9 pr-12 text-[13.5px] text-[#16202C] outline-none transition-colors placeholder:text-[#8C96A4] focus:border-[#0B5CAD] focus:bg-white"
            />
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-[#D5DCE4] bg-white px-1.5 py-0.5 font-mono text-[11px] text-[#647080]">
              /
            </kbd>

            {suggestOpen && searchValue.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-[44px] z-50 overflow-hidden rounded-xl border border-[#D5DCE4] bg-white shadow-lg">
                {suggestLoading && suggestions.length === 0 ? (
                  <div className="px-3.5 py-3 text-[12.5px] text-[#8C96A4]">正在匹配课程…</div>
                ) : suggestions.length > 0 ? (
                  <ul
                    id="global-search-listbox"
                    role="listbox"
                    className="max-h-[340px] divide-y divide-[#F0F2F5] overflow-y-auto"
                  >
                    {suggestions.map((item, index) => {
                      const matchedFormer = item.matchReason?.startsWith('曾用代码：')
                        ? item.matchReason.slice('曾用代码：'.length)
                        : null;
                      const extraFormer = (item.formerCodes ?? []).filter(
                        (code) => code !== matchedFormer,
                      );
                      return (
                        <li key={item.code}>
                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              navigateToCourse(item.code);
                            }}
                            className={[
                              'flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors',
                              index === activeIndex ? 'bg-[#EEF5FD]' : 'hover:bg-[#F7F9FB]',
                            ].join(' ')}
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="truncate text-[13px] font-semibold text-[#16202C]">
                                  {item.name}
                                </span>
                                <span className="font-mono text-[11px] text-[#647080]">
                                  {item.code}
                                </span>
                                {item.matchReason && (
                                  <span className="rounded bg-[#EEF5FD] px-1.5 py-0.5 text-[10.5px] font-medium text-[#003F88]">
                                    {item.matchReason}
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 truncate text-[11.5px] text-[#8C96A4]">
                                {item.departmentName} · {item.credits.toFixed(1)} 学分
                                {extraFormer.length > 0 ? ` · 曾用 ${extraFormer.join('/')}` : ''}
                              </div>
                            </div>
                            <div className="shrink-0 whitespace-nowrap text-right font-mono text-[11.5px] text-[#647080]">
                              {item.reviewCount} 评 · {item.resourceCount} 资料
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <div className="px-3.5 py-3 text-[12.5px] text-[#8C96A4]">
                    未找到直接匹配课程，按回车查看全部检索结果
                  </div>
                )}
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setSuggestOpen(false);
                    router.push(`/courses?q=${encodeURIComponent(searchValue.trim())}`);
                  }}
                  className="flex w-full items-center justify-between border-t border-[#E8ECF1] bg-[#F7F9FB] px-3.5 py-2 text-[12px] font-medium text-[#0B5CAD] hover:bg-[#EEF5FD]"
                >
                  <span>在全部课程中搜索「{searchValue.trim()}」</span>
                  <span className="font-mono text-[11px]">Enter ↵</span>
                </button>
              </div>
            )}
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
          <footer className="mt-12 flex flex-wrap items-center justify-between gap-2 border-t border-[#E8ECF1] pt-5 text-[12px] text-[#8C96A4]">
            <span>ZJU 摘星课程导航</span>
            {moderationMode === 'manual' && <span>内容审核后展示</span>}
          </footer>
        </main>
      </div>
    </div>
  );
}
