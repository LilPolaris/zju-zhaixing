'use client';

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { IconCheck, IconChevronDown, IconSearch, IconX } from '@tabler/icons-react';

export interface CourseOption {
  code: string;
  name: string;
  departmentName?: string;
  credits?: number;
  teachers?: string[];
}

interface CourseSearchSelectProps {
  courses: CourseOption[];
  value: string;
  onChange: (code: string) => void;
  placeholder?: string;
}

export function CourseSearchSelect({
  courses,
  value,
  onChange,
  placeholder = '输入课程号、课程名称或院系搜索...',
}: CourseSearchSelectProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const selectedCourse = useMemo(
    () => courses.find((c) => c.code === value) ?? null,
    [courses, value],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return courses.slice(0, 40);
    return courses
      .filter((c) => {
        return (
          c.code.toLowerCase().includes(q) ||
          c.name.toLowerCase().includes(q) ||
          (c.departmentName?.toLowerCase().includes(q) ?? false)
        );
      })
      .slice(0, 40);
  }, [courses, query]);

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
    setActiveIndex(0);
  }, [query, open]);

  const selectCourse = (code: string) => {
    onChange(code);
    setOpen(false);
    setQuery('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setOpen(true);
      return;
    }
    if (!open) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0,
      );
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      selectCourse(filtered[activeIndex].code);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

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
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              className="h-[34px] w-full rounded-lg border border-[#D5DCE4] bg-white py-1 pr-7 pl-8 text-[12.5px] text-[#16202C] outline-none focus:border-[#0B5CAD]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="清空搜索"
                className="absolute top-1/2 right-4 -translate-y-1/2 text-[#8C96A4] hover:text-[#16202C]"
              >
                <IconX size={13} />
              </button>
            )}
          </div>

          <ul
            role="listbox"
            className="max-h-64 divide-y divide-[#F0F2F5] overflow-y-auto py-1"
          >
            {filtered.length === 0 ? (
              <li className="px-3.5 py-4 text-center text-[12.5px] text-[#8C96A4]">
                未匹配到相关课程，请换个课程号或关键词试试
              </li>
            ) : (
              filtered.map((course, idx) => {
                const isSelected = course.code === value;
                const isHighlighted = idx === activeIndex;
                return (
                  <li key={course.code}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => selectCourse(course.code)}
                      className={[
                        'flex w-full items-center justify-between gap-2 px-3.5 py-2 text-left text-[12.5px] transition-colors',
                        isHighlighted ? 'bg-[#EEF5FD]/70' : 'bg-white',
                      ].join(' ')}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[11.5px] font-semibold text-[#003F88]">
                            {course.code}
                          </span>
                          <span className="font-medium text-[#16202C]">{course.name}</span>
                        </div>
                        {(course.departmentName || typeof course.credits === 'number') && (
                          <div className="mt-0.5 text-[11px] text-[#647080]">
                            {course.departmentName}
                            {typeof course.credits === 'number'
                              ? ` · ${course.credits.toFixed(1)} 学分`
                              : ''}
                          </div>
                        )}
                      </div>
                      {isSelected && <IconCheck size={15} className="shrink-0 text-[#003F88]" />}
                    </button>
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
