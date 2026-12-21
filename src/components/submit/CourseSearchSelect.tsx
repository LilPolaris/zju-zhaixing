'use client';

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from 'react';
import { IconCheck, IconChevronDown, IconSearch, IconX } from '@tabler/icons-react';
import type { CourseSearchItem } from '@/types/domain';

export interface CourseOption {
  code: string;
  name: string;
  departmentName?: string;
  credits?: number;
  formerCodes?: string[];
  teachers?: string[];
  reviewCount?: number;
  resourceCount?: number;
  matchReason?: string | null;
}

interface CourseSearchSelectProps {
  courses: CourseOption[];
  value: string;
  onChange: (code: string) => void;
  placeholder?: string;
}

const LOCAL_LIMIT = 40;
const REMOTE_LIMIT = 8;
const DEBOUNCE_MS = 260;

/** 单字母拼音与纯数字片段不发请求，避免无意义联想与接口限流；中文单字保留（如「数」） */
function shouldSearchRemotely(raw: string): boolean {
  const q = raw.trim();
  if (!q || q.length > 60) return false;
  if (/^[a-z0-9\s-]+$/i.test(q) && q.length < 2) return false;
  return true;
}

function mapRemoteItem(item: CourseSearchItem): CourseOption {
  return {
    code: item.code,
    name: item.name,
    departmentName: item.departmentName,
    credits: item.credits,
    formerCodes: item.formerCodes,
    reviewCount: item.reviewCount,
    resourceCount: item.resourceCount,
    matchReason: item.matchReason,
  };
}

/**
 * 核心开发专属目录：src/components/submit/
 * 投稿页课程选择框：本地课程目录即时兜底 + 防抖调用 GET /api/courses/search?limit=8 模糊联想。
 * 输入法组词期间不请求；单字母拼音不请求；清空后回到本地完整目录。
 */
export function CourseSearchSelect({
  courses,
  value,
  onChange,
  placeholder = '输入课程号、课程名称、拼音首字母或俗称搜索...',
}: CourseSearchSelectProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Array<HTMLLIElement | null>>([]);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const requestSeqRef = useRef(0);
  const listboxId = useId();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [composing, setComposing] = useState(false);
  const [remoteItems, setRemoteItems] = useState<CourseOption[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [remoteFailed, setRemoteFailed] = useState(false);
  const [activeCode, setActiveCode] = useState<string | null>(null);
  const trimmedQuery = query.trim();

  const selectedCourse = useMemo(
    () => courses.find((c) => c.code === value) ?? null,
    [courses, value],
  );

  const localItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return courses.slice(0, LOCAL_LIMIT);
    return courses
      .filter((c) => {
        return (
          c.code.toLowerCase().includes(q) ||
          c.name.toLowerCase().includes(q) ||
          (c.departmentName?.toLowerCase().includes(q) ?? false) ||
          (c.formerCodes?.some((fc) => fc.toLowerCase().includes(q)) ?? false)
        );
      })
      .slice(0, LOCAL_LIMIT);
  }, [courses, query]);

  const visibleItems = remoteItems ?? localItems;
  const activeIndex = useMemo(
    () => (activeCode ? visibleItems.findIndex((item) => item.code === activeCode) : -1),
    [visibleItems, activeCode],
  );

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setActiveCode(null);
  }, [query, open]);

  // 联想结果稳定后，如当前高亮课号仍存在则保持，否则仅在列表非空且非加载中时默认高亮首项
  useEffect(() => {
    if (!open || searching) return;
    if (activeCode && visibleItems.some((item) => item.code === activeCode)) return;
    setActiveCode(visibleItems[0]?.code ?? null);
  }, [open, searching, visibleItems, activeCode]);

  // 键盘上下移动时自动将当前高亮选项滚入可视区
  useEffect(() => {
    if (!open || activeIndex < 0) return;
    optionRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex]);

  // 防抖实时联想：清空/单字母/组词中均不请求，失败时自动回退本地目录
  useEffect(() => {
    // 每次 effect 运行都推进序号，任何早于本轮的响应（含已 resolved 的回调）都会被丢弃
    const seq = requestSeqRef.current + 1;
    requestSeqRef.current = seq;

    if (!open) {
      setSearching(false);
      return;
    }

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    abortRef.current?.abort();

    const q = trimmedQuery;
    setRemoteItems(null);
    setRemoteFailed(false);

    // 输入法组词期间不发请求，同时清掉上一轮联想结果，避免组词中展示过期建议
    if (composing || !shouldSearchRemotely(q)) {
      setSearching(false);
      return;
    }

    setSearching(true);

    debounceRef.current = setTimeout(() => {
      const controller = new AbortController();
      abortRef.current = controller;

      fetch(
        `/api/courses/search?q=${encodeURIComponent(q)}&limit=${REMOTE_LIMIT}`,
        { signal: controller.signal, headers: { Accept: 'application/json' } },
      )
        .then(async (res) => {
          if (!res.ok) throw new Error('search failed');
          const json = (await res.json()) as { ok?: boolean; items?: CourseSearchItem[] };
          if (!json?.ok || !Array.isArray(json.items)) throw new Error('search failed');
          if (seq !== requestSeqRef.current) return;
          setRemoteItems(json.items.map(mapRemoteItem));
          setRemoteFailed(false);
        })
        .catch(() => {
          if (controller.signal.aborted || seq !== requestSeqRef.current) return;
          setRemoteFailed(true);
          setRemoteItems(null);
        })
        .finally(() => {
          if (seq === requestSeqRef.current) setSearching(false);
        });
    }, DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }
      // 关闭面板 / 卸载 / 切换查询时取消已发出的联想请求，避免过期结果回写
      abortRef.current?.abort();
    };
  }, [trimmedQuery, open, composing]);

  useEffect(
    () => () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      abortRef.current?.abort();
    },
    [],
  );

  const selectCourse = (code: string) => {
    onChange(code);
    setOpen(false);
    setQuery('');
    setRemoteItems(null);
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing || composing) {
      // 输入法确认组词的回车不触发外层投稿表单提交
      if (e.key === 'Enter') e.preventDefault();
      return;
    }

    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setOpen(true);
      return;
    }
    if (!open) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (visibleItems.length === 0) return;
      const nextIdx = activeIndex >= 0 ? (activeIndex + 1) % visibleItems.length : 0;
      setActiveCode(visibleItems[nextIdx].code);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (visibleItems.length === 0) return;
      const nextIdx =
        activeIndex >= 0
          ? (activeIndex - 1 + visibleItems.length) % visibleItems.length
          : visibleItems.length - 1;
      setActiveCode(visibleItems[nextIdx].code);
    } else if (e.key === 'Enter' && activeIndex >= 0 && visibleItems[activeIndex]) {
      e.preventDefault();
      selectCourse(visibleItems[activeIndex].code);
    } else if (e.key === 'Enter') {
      // 联想面板展开或远程结果尚未稳定时回车不误选也不提交外层投稿表单
      e.preventDefault();
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const statusText = searching
    ? '正在实时联想…'
    : remoteFailed
      ? '实时联想暂不可用，已回退本地课程目录'
      : remoteItems
        ? `实时联想结果 ${remoteItems.length} 条`
        : '本地课程目录';

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          setTimeout(() => inputRef.current?.focus(), 20);
        }}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="flex min-h-[40px] w-full items-center justify-between gap-2 rounded-lg border border-[#D5DCE4] bg-white px-3 py-1.5 text-left text-[13px] transition-colors hover:border-[#0B5CAD] focus:border-[#0B5CAD] focus:outline-none"
      >
        {selectedCourse ? (
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="shrink-0 rounded bg-[#EEF5FD] px-1.5 py-0.5 font-mono text-[11.5px] font-semibold text-[#003F88]">
              {selectedCourse.code}
            </span>
            <span className="truncate font-medium text-[#16202C]">{selectedCourse.name}</span>
            {selectedCourse.departmentName && (
              <span className="hidden text-[11.5px] text-[#647080] sm:inline">
                · {selectedCourse.departmentName}
              </span>
            )}
          </div>
        ) : (
          <span className="text-[#8C96A4]">请选择关联课程...</span>
        )}
        <IconChevronDown size={16} className="shrink-0 text-[#647080]" />
      </button>

      {open && (
        <div className="absolute right-0 left-0 z-30 mt-1.5 overflow-hidden rounded-xl border border-[#D5DCE4] bg-white shadow-lg">
          <div className="relative border-b border-[#F0F2F5] bg-[#F7F9FB] p-2">
            <IconSearch
              size={14}
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#647080]"
            />
            <input
              ref={inputRef}
              type="text"
              value={query}
              role="combobox"
              aria-expanded={open}
              aria-controls={listboxId}
              aria-autocomplete="list"
              aria-activedescendant={
                visibleItems[activeIndex]
                  ? `${listboxId}-option-${activeIndex}`
                  : undefined
              }
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onCompositionStart={() => setComposing(true)}
              onCompositionEnd={(e) => {
                setComposing(false);
                setQuery(e.currentTarget.value);
              }}
              placeholder={placeholder}
              className="h-[34px] w-full rounded-lg border border-[#D5DCE4] bg-white py-1 pr-7 pl-8 text-[12.5px] text-[#16202C] outline-none focus:border-[#0B5CAD]"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setRemoteItems(null);
                  inputRef.current?.focus();
                }}
                aria-label="清空搜索"
                className="absolute top-1/2 right-4 -translate-y-1/2 text-[#8C96A4] hover:text-[#16202C]"
              >
                <IconX size={13} />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 border-b border-[#F0F2F5] px-3.5 py-1 text-[11px] text-[#8C96A4]">
            <span>{statusText}</span>
            <span>支持 gs / 高数 / 模电 等简称</span>
          </div>

          <ul
            role="listbox"
            id={listboxId}
            className="max-h-64 divide-y divide-[#F0F2F5] overflow-y-auto py-1"
          >
            {visibleItems.length === 0 ? (
              <li className="px-3.5 py-4 text-center text-[12.5px] text-[#8C96A4]">
                {searching
                  ? '正在检索课程…'
                  : remoteFailed
                    ? '实时联想暂不可用，也未匹配到本地课程；可继续输入完整课程号或课程名'
                    : '未匹配到相关课程，请换个课程号、课程名、简称或拼音再试'}
              </li>
            ) : (
              visibleItems.map((course, idx) => {
                const isSelected = course.code === value;
                const isHighlighted = idx === activeIndex;
                return (
                  <li
                    key={course.code}
                    ref={(el) => {
                      optionRefs.current[idx] = el;
                    }}
                    id={`${listboxId}-option-${idx}`}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveCode(course.code)}
                    onClick={() => selectCourse(course.code)}
                    className={[
                      'flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2 text-left text-[12.5px] transition-colors',
                      isHighlighted ? 'bg-[#EEF5FD]/70' : 'bg-white',
                    ].join(' ')}
                  >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[11.5px] font-semibold text-[#003F88]">
                            {course.code}
                          </span>
                          <span className="font-medium text-[#16202C]">{course.name}</span>
                          {course.matchReason && (
                            <span className="rounded border border-[#D6E6F8] bg-[#EEF5FD] px-1.5 py-0.5 text-[10.5px] font-medium text-[#003F88]">
                              {course.matchReason}
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#647080]">
                          {course.departmentName}
                          {typeof course.credits === 'number'
                            ? ` · ${course.credits.toFixed(1)} 学分`
                            : ''}
                          {(() => {
                            const matchedFormer = course.matchReason?.startsWith('曾用代码：')
                              ? course.matchReason.slice('曾用代码：'.length)
                              : null;
                            const extraFormer = (course.formerCodes ?? []).filter(
                              (code) => code !== matchedFormer,
                            );
                            return extraFormer.length > 0
                              ? ` · 曾用 ${extraFormer.join('/')}`
                              : '';
                          })()}
                          {typeof course.reviewCount === 'number'
                            ? ` · ${course.reviewCount} 条评价`
                            : ''}
                        </div>
                      </div>
                      {isSelected && <IconCheck size={15} className="shrink-0 text-[#003F88]" />}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
