'use client';

import { useState } from 'react';

interface MappingItem {
  id: string;
  entryYear: number;
  track: string;
  moduleName: string;
  category: string;
  recommendedTerm: string | null;
  changeBadge: string | null;
}

export function CurriculumMappingsList({ mappings }: { mappings: MappingItem[] }) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? mappings : mappings.slice(0, 4);

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="font-medium text-[#16202C]">
          各年级培养方案安排（共 {mappings.length} 条）：
        </span>
        {mappings.length > 4 && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="text-[12px] font-medium text-[#0B5CAD] hover:underline"
          >
            {expanded ? '收起' : `查看全部 ${mappings.length} 条`}
          </button>
        )}
      </div>
      {shown.map((m) => (
        <div key={m.id}>
          {m.entryYear}级{m.track} · {m.moduleName} {m.category} · {m.recommendedTerm ?? '见方案'}
          {m.changeBadge ? `（${m.changeBadge}）` : ''}
        </div>
      ))}
    </div>
  );
}
