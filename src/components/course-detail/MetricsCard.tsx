'use client';

import Link from 'next/link';
import { useState } from 'react';
import { IconChevronDown, IconChevronUp, IconPlus } from '@tabler/icons-react';
import type { DimensionKey, DimensionStat } from '@/types/domain';

interface MetricsCardProps {
  dimensions: DimensionStat[];
  reviewCount: number;
  courseCode: string;
  hasCreditChange?: boolean;
}

function getPressureMeta(key: DimensionKey, average: number): {
  color: string;
  softBg: string;
  tag: string;
} {
  const isWorkload = key === 'workload';
  if (average < 2.6) {
    return {
      color: '#168A5C',
      softBg: '#E8F6EF',
      tag: isWorkload ? '较轻松' : '较简单',
    };
  }
  if (average < 3.8) {
    return {
      color: '#D96B16',
      softBg: '#FDF1E6',
      tag: '适中',
    };
  }
  return {
    color: '#D13D38',
    softBg: '#FCECEB',
    tag: isWorkload ? '工作量大' : '较硬核',
  };
}

export function MetricsCard({
  dimensions,
  reviewCount,
  courseCode,
  hasCreditChange = false,
}: MetricsCardProps) {
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});

  const valueDims = dimensions.filter((d) => d.kind === 'value');
  const pressureDims = dimensions.filter((d) => d.kind === 'pressure');

  const toggleExpand = (key: DimensionKey) => {
    setExpandedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const renderDimensionRow = (dim: DimensionStat) => {
    const isExpanded = Boolean(expandedKeys[dim.key]);
    const isValue = dim.kind === 'value';
    const avg = dim.average ?? 0;
    const pressureMeta = !isValue && !dim.hidden ? getPressureMeta(dim.key, avg) : null;
    const barColor = isValue ? '#F2A20C' : (pressureMeta?.color ?? '#168A5C');

    return (
      <div
        key={dim.key}
        className="rounded-lg px-2 py-1.5 transition-colors hover:bg-[#F7F9FB]/80"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="font-medium text-[#16202C]">{dim.label}</span>
            {isValue ? (
              <span className="rounded bg-[#FEF6E6] px-1.5 py-0.5 text-[10.5px] font-medium text-[#C97A00]">
                正向价值
              </span>
            ) : pressureMeta ? (
              <span
                className="rounded px-1.5 py-0.5 text-[10.5px] font-medium"
                style={{ backgroundColor: pressureMeta.softBg, color: pressureMeta.color }}
              >
                {pressureMeta.tag}
              </span>
            ) : null}
          </div>

          {dim.hidden ? (
            <span className="text-right text-[11.5px] text-[#8C96A4]">
              有效打分不足 4 份（当前 {dim.validCount} 份），暂不显示均值
            </span>
          ) : (
            <button
              type="button"
              onClick={() => toggleExpand(dim.key)}
              aria-expanded={isExpanded}
              className="inline-flex items-center gap-1 rounded px-1 py-0.5 font-mono text-[12.5px] font-semibold text-[#16202C] transition-colors hover:bg-[#EEF5FD] hover:text-[#003F88]"
              title="点击查看 1–5 分投票分布"
            >
              <span>{avg.toFixed(1)}</span>
              <span className="text-[11px] font-normal text-[#8C96A4]">
                / 5.0 · {dim.validCount}份
              </span>
              {isExpanded ? (
                <IconChevronUp size={13} className="text-[#647080]" />
              ) : (
                <IconChevronDown size={13} className="text-[#647080]" />
              )}
            </button>
          )}
        </div>

        {/* 横向柱状图 */}
        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F0F2F5]">
          {!dim.hidden && dim.average !== null && (
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${Math.min(100, Math.max(0, (dim.average / 5) * 100))}%`,
                backgroundColor: barColor,
              }}
            />
          )}
        </div>

        {/* 1~5 分人数分布（可点击展开/收起） */}
        {!dim.hidden && dim.distribution && (
          <div className="mt-1.5">
            {!isExpanded ? (
              <button
                type="button"
                onClick={() => toggleExpand(dim.key)}
                className="flex w-full items-center justify-between text-left font-mono text-[11px] text-[#8C96A4] hover:text-[#424D5C]"
              >
                <span>
                  {[1, 2, 3, 4, 5]
                    .map((star, idx) => `${star}★:${dim.distribution![idx]}`)
                    .join(' · ')}
                </span>
                <span className="shrink-0 pl-2 text-[#0B5CAD]">分布</span>
              </button>
            ) : (
              <div className="mt-2 space-y-1 rounded-lg border border-[#E8ECF1] bg-white p-2.5">
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = dim.distribution![star - 1];
                  const ratio = dim.validCount > 0 ? Math.round((count / dim.validCount) * 100) : 0;
                  return (
                    <div
                      key={star}
                      className="flex items-center gap-2 font-mono text-[11px] text-[#424D5C]"
                    >
                      <span className="w-7 shrink-0 text-right">{star} 分</span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#F0F2F5]">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${ratio}%`,
                            backgroundColor: barColor,
                            opacity: 0.85,
                          }}
                        />
                      </div>
                      <span className="w-16 shrink-0 text-right text-[#647080]">
                        {count}人 ({ratio}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <section className="flex h-full flex-col justify-between rounded-xl border border-[#E8ECF1] bg-white p-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="font-serif text-[16px] font-bold text-[#16202C]">
              五维量化评价
            </h2>
            <span className="rounded-full border border-[#D6E6F8] bg-[#EEF5FD] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#003F88]">
              已发布评价 {reviewCount} 篇
            </span>
          </div>
          <Link
            href={`/submit?mode=review&course=${encodeURIComponent(courseCode)}`}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium text-[#0B5CAD] hover:bg-[#EEF5FD]"
          >
            <IconPlus size={13} />
            <span>写评价</span>
          </Link>
        </div>

        <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#647080]">
          各维度排除「不评价」后独立统计；单个维度有效打分少于 4 份时仅隐藏该项均值与分布。
        </p>

        {hasCreditChange && (
          <p className="mt-2 rounded-lg border border-[#F5DFB0] bg-[#FEF6E6]/80 px-2.5 py-1.5 text-[11.5px] leading-relaxed text-[#9A5B00]">
            历年学分有调整，参考难度与任务量时请留意评价中的修读学期。
          </p>
        )}

        <div className="mt-3.5 space-y-1.5">
          {valueDims.map(renderDimensionRow)}
          <div className="my-2 border-t border-dashed border-[#E8ECF1]" />
          {pressureDims.map(renderDimensionRow)}
        </div>
      </div>
    </section>
  );
}
