'use client';

import { useState } from 'react';
import { IconEye, IconPencil, IconTemplate } from '@tabler/icons-react';
import { REVIEW_TEMPLATE_MARKDOWN } from '@/types/domain';
import { ReviewMarkdown } from '@/components/course-detail/ReviewMarkdown';

interface MarkdownEditorWithPreviewProps {
  value: string;
  onChange: (next: string) => void;
}

export function MarkdownEditorWithPreview({
  value,
  onChange,
}: MarkdownEditorWithPreviewProps) {
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');
  const [confirmOverwrite, setConfirmOverwrite] = useState(false);

  const handleInsertTemplate = () => {
    if (!value.trim()) {
      onChange(REVIEW_TEMPLATE_MARKDOWN);
      setMode('edit');
      return;
    }
    setConfirmOverwrite(true);
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-[#E8ECF1] bg-[#F7F9FB] p-0.5 text-[12px]">
          <button
            type="button"
            onClick={() => setMode('edit')}
            className={[
              'inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-colors',
              mode === 'edit'
                ? 'bg-white text-[#003F88] shadow-sm'
                : 'text-[#647080] hover:text-[#16202C]',
            ].join(' ')}
          >
            <IconPencil size={13} />
            <span>编辑正文</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('preview')}
            className={[
              'inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-colors',
              mode === 'preview'
                ? 'bg-white text-[#003F88] shadow-sm'
                : 'text-[#647080] hover:text-[#16202C]',
            ].join(' ')}
          >
            <IconEye size={13} />
            <span>实时预览</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleInsertTemplate}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6E6F8] bg-[#EEF5FD] px-3 py-1 text-[12px] font-medium text-[#003F88] transition-colors hover:bg-[#D6E6F8]"
        >
          <IconTemplate size={14} />
          <span>一键填入 8 段参考模板</span>
        </button>
      </div>

      {confirmOverwrite && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#F5DFB0] bg-[#FEF6E6] px-3 py-2 text-[12px] text-[#424D5C]">
          <span>编辑框中已有内容，请选择如何填入 8 段引导模板：</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onChange(`${value.trimEnd()}\n\n${REVIEW_TEMPLATE_MARKDOWN}`);
                setConfirmOverwrite(false);
                setMode('edit');
              }}
              className="rounded border border-[#D5DCE4] bg-white px-2.5 py-1 font-medium text-[#16202C] hover:border-[#0B5CAD]"
            >
              追加到末尾
            </button>
            <button
              type="button"
              onClick={() => {
                onChange(REVIEW_TEMPLATE_MARKDOWN);
                setConfirmOverwrite(false);
                setMode('edit');
              }}
              className="rounded bg-[#003F88] px-2.5 py-1 font-medium text-white hover:bg-[#00326D]"
            >
              覆盖替换
            </button>
            <button
              type="button"
              onClick={() => setConfirmOverwrite(false)}
              className="px-2 py-1 text-[#647080] hover:text-[#16202C]"
            >
              取消
            </button>
          </div>
        </div>
      )}

      {mode === 'edit' ? (
        <textarea
          rows={9}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="写一两句真实修读体验就能发（也支持 Markdown 语法，或点击右上角「一键填入 8 段参考模板」展开完整指南）..."
          className="w-full rounded-xl border border-[#D5DCE4] bg-white p-3.5 text-[13px] leading-relaxed text-[#16202C] outline-none transition-colors focus:border-[#0B5CAD]"
        />
      ) : (
        <div className="min-h-[210px] rounded-xl border border-[#E8ECF1] bg-[#F7F9FB]/70 p-4">
          {value.trim() ? (
            <ReviewMarkdown content={value} />
          ) : (
            <p className="text-[13px] text-[#8C96A4]">暂无正文内容，切回「编辑正文」开始填写。</p>
          )}
        </div>
      )}

      <div className="flex items-center justify-between text-[11.5px] text-[#8C96A4]">
        <span>支持 Markdown 标题、列表、表格与外链；请勿在正文中暴露个人学号或隐私水印。</span>
        <span className="font-mono">{value.length} 字</span>
      </div>
    </div>
  );
}
