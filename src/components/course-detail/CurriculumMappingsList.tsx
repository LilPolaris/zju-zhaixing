'use client';

import { useMemo, useState } from 'react';
import { IconChevronDown, IconChevronUp } from '@tabler/icons-react';
import { isMinorModuleName, type CurriculumScope } from '@/lib/curriculum-scope';

export interface CurriculumMappingItem {
  id: string;
  entryYear: number;
  track: string;
  moduleName: string;
  category: string;
  collegeCode?: string;
  collegeName?: string;
  courseCode?: string | null;
  planCredits?: string | null;
  recommendedTerm: string | null;
  changeBadge: string | null;
}

interface CurriculumMappingsListProps {
  mappings: CurriculumMappingItem[];
  title?: string;
  previewCount?: number;
  defaultExpanded?: boolean;
}

export function CurriculumMappingsList({
  mappings,
  title,
  previewCount = 4,
  defaultExpanded = false,
}: CurriculumMappingsListProps) {
  const { majorMappings, minorMappings } = useMemo(() => {
    const major: CurriculumMappingItem[] = [];
    const minor: CurriculumMappingItem[] = [];
    for (const m of mappings) {
      if (isMinorModuleName(m.moduleName)) {
        minor.push(m);
      } else {
        major.push(m);
      }
    }
    return { majorMappings: major, minorMappings: minor };
  }, [mappings]);

  const hasBothScopes = majorMappings.length > 0 && minorMappings.length > 0;
  const [scope, setScope] = useState<CurriculumScope>(
    majorMappings.length > 0 ? 'major' : 'minor',
  );
  const [expanded, setExpanded] = useState(defaultExpanded);

  const activeMappings = hasBothScopes
    ? scope === 'minor'
      ? minorMappings
      : majorMappings
    : mappings;
  const hasMore = activeMappings.length > previewCount;
  const shown = expanded ? activeMappings : activeMappings.slice(0, previewCount);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12.5px] font-semibold text-[#16202C]">
            {title ?? `各年级培养方案安排（共 ${activeMappings.length} 条）`}
          </span>
          {hasBothScopes && (
            <div
              role="tablist"
              aria-label="主修与微辅修安排切换"
              className="inline-flex rounded-md border border-[#D5DCE4] bg-white p-0.5 text-[11px]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={scope === 'major'}
                onClick={() => {
                  setScope('major');
                  setExpanded(defaultExpanded);
                }}
                className={[
                  'rounded px-2 py-0.5 font-medium transition-colors',
                  scope === 'major'
                    ? 'bg-[#003F88] text-white'
                    : 'text-[#647080] hover:text-[#16202C]',
                ].join(' ')}
              >
                主修 {majorMappings.length}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={scope === 'minor'}
                onClick={() => {
                  setScope('minor');
                  setExpanded(defaultExpanded);
                }}
                className={[
                  'rounded px-2 py-0.5 font-medium transition-colors',
                  scope === 'minor'
                    ? 'bg-[#003F88] text-white'
                    : 'text-[#647080] hover:text-[#16202C]',
                ].join(' ')}
              >
                微辅修 / 辅修 {minorMappings.length}
              </button>
            </div>
          )}
        </div>
        {hasMore && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[12px] font-medium text-[#0B5CAD] hover:bg-white"
          >
            <span>{expanded ? '收起' : `查看全部 ${activeMappings.length} 条`}</span>
            {expanded ? <IconChevronUp size={13} /> : <IconChevronDown size={13} />}
          </button>
        )}
      </div>

      <div className="space-y-1.5">
        {shown.map((m) => (
          <div
            key={m.id}
            className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-md bg-white/80 px-2.5 py-1.5 text-[12px] text-[#424D5C] ring-1 ring-[#E8ECF1]/80"
          >
            <span className="rounded bg-[#EEF5FD] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#003F88]">
              {m.entryYear}级{m.track || ''}
            </span>
            {m.courseCode && (
              <span className="font-mono text-[11px] text-[#647080]">{m.courseCode}</span>
            )}
            <span className="font-medium text-[#16202C]">{m.moduleName}</span>
            {m.category && (
              <span className="rounded bg-[#F7F9FB] px-1.5 py-0.5 text-[11px] text-[#647080]">
                {m.category}
              </span>
            )}
            {m.planCredits && (
              <span className="font-mono text-[11px] text-[#424D5C]">
                {/^\d+(?:\.\d+)?$/.test(m.planCredits.trim())
                  ? `${Number(m.planCredits.trim()).toFixed(1)}学分`
                  : m.planCredits.includes('学分')
                    ? m.planCredits
                    : `${m.planCredits}学分`}
              </span>
            )}
            <span className="text-[#647080]">
              建议 {m.recommendedTerm ?? '见方案'}
            </span>
            {m.changeBadge && (
              <span className="rounded border border-[#F5DFB0] bg-[#FEF6E6] px-1.5 py-0.5 text-[11px] font-medium text-[#C97A00]">
                {m.changeBadge}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
