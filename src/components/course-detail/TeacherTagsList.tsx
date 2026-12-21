'use client';

import Link from 'next/link';
import { useState } from 'react';
import { IconChevronDown, IconChevronUp } from '@tabler/icons-react';

interface TeacherTag {
  id: string;
  name: string;
}

interface TeacherTagsListProps {
  teachers: TeacherTag[];
  previewCount?: number;
}

export function TeacherTagsList({ teachers, previewCount = 12 }: TeacherTagsListProps) {
  const [expanded, setExpanded] = useState(false);

  if (teachers.length === 0) {
    return (
      <div className="mt-2">
        <span className="rounded-full border border-dashed border-[#D5DCE4] bg-[#F7F9FB] px-3 py-1 text-[12px] text-[#8C96A4]">
          暂无记录
        </span>
      </div>
    );
  }

  const hasMore = teachers.length > previewCount;
  const shown = expanded ? teachers : teachers.slice(0, previewCount);

  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      {shown.map((t) => (
        <Link
          key={t.id}
          href={`/teachers/${t.id}`}
          className="inline-flex items-center gap-1 rounded-full border border-[#E8ECF1] bg-[#F7F9FB] px-3 py-1 text-[12.5px] font-medium text-[#16202C] transition-colors hover:border-[#0B5CAD] hover:bg-[#EEF5FD] hover:text-[#003F88]"
        >
          <span>{t.name}</span>
          <span className="text-[11px] text-[#8C96A4]">↗</span>
        </Link>
      ))}
      {hasMore && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1 rounded-full border border-dashed border-[#D5DCE4] bg-white px-3 py-1 text-[12px] font-medium text-[#0B5CAD] transition-colors hover:border-[#0B5CAD] hover:bg-[#EEF5FD]"
        >
          <span>{expanded ? '收起' : `展开全部 ${teachers.length} 位`}</span>
          {expanded ? <IconChevronUp size={13} /> : <IconChevronDown size={13} />}
        </button>
      )}
    </div>
  );
}
