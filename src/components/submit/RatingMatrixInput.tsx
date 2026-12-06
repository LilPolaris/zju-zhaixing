'use client';

export type RatingFieldKey =
  | 'ratingRecommend'
  | 'ratingDifficulty'
  | 'ratingWorkload'
  | 'ratingExam'
  | 'ratingGain';

export type RatingChoiceValue = number | 'skip' | undefined;

export type RatingsState = Record<RatingFieldKey, RatingChoiceValue>;

export const RATING_QUESTIONS: Array<{
  field: RatingFieldKey;
  label: string;
  kind: 'value' | 'pressure';
  levels: readonly [string, string, string, string, string];
}> = [
  {
    field: 'ratingRecommend',
    label: '推荐程度',
    kind: 'value',
    levels: ['非常不推荐', '不太推荐', '一般', '比较推荐', '非常推荐'],
  },
  {
    field: 'ratingGain',
    label: '课程收获',
    kind: 'value',
    levels: ['非常少', '较少', '一般', '较丰富', '非常丰富'],
  },
  {
    field: 'ratingDifficulty',
    label: '内容难度',
    kind: 'pressure',
    levels: ['非常简单', '较简单', '适中', '较困难', '非常困难'],
  },
  {
    field: 'ratingWorkload',
    label: '工作量',
    kind: 'pressure',
    levels: ['非常少', '较少', '适中', '较大', '非常大'],
  },
  {
    field: 'ratingExam',
    label: '考核难度',
    kind: 'pressure',
    levels: ['非常简单', '较简单', '适中', '较困难', '非常困难'],
  },
];

interface RatingMatrixInputProps {
  values: RatingsState;
  onChange: (field: RatingFieldKey, val: RatingChoiceValue) => void;
  onSkipRemaining: () => void;
  showValidationError?: boolean;
}

function getSelectedButtonClass(kind: 'value' | 'pressure', score: number): string {
  if (kind === 'value') {
    return 'border-[#F2A20C] bg-[#FEF6E6] font-semibold text-[#A66300] ring-1 ring-[#F2A20C]/30';
  }
  if (score <= 2) {
    return 'border-[#168A5C] bg-[#E8F6EF] font-semibold text-[#168A5C] ring-1 ring-[#168A5C]/30';
  }
  if (score === 3) {
    return 'border-[#D96B16] bg-[#FDF1E6] font-semibold text-[#D96B16] ring-1 ring-[#D96B16]/30';
  }
  return 'border-[#D13D38] bg-[#FCECEB] font-semibold text-[#D13D38] ring-1 ring-[#D13D38]/30';
}

export function RatingMatrixInput({
  values,
  onChange,
  onSkipRemaining,
  showValidationError = false,
}: RatingMatrixInputProps) {
  const hasUnselected = RATING_QUESTIONS.some((q) => values[q.field] === undefined);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[12px] text-[#647080]">
          每项均支持 1–5 分点选或「不评价」；后台按各维度有效打分独立统计（少于 4 份仅隐藏该项）。
        </p>
        {hasUnselected && (
          <button
            type="button"
            onClick={onSkipRemaining}
            className="rounded-md border border-[#D5DCE4] bg-[#F7F9FB] px-2.5 py-1 text-[11.5px] font-medium text-[#424D5C] hover:border-[#0B5CAD] hover:text-[#003F88]"
          >
            未选项设为「不评价」
          </button>
        )}
      </div>

      <div className="divide-y divide-[#F0F2F5] rounded-xl border border-[#E8ECF1] bg-white">
        {RATING_QUESTIONS.map(({ field, label, kind, levels }) => {
          const current = values[field];
          const missing = showValidationError && current === undefined;
          const activeLabel =
            typeof current === 'number'
              ? `${current} 分 · ${levels[current - 1]}`
              : current === 'skip'
                ? '不评价'
                : '待选择';

          return (
            <div
              key={field}
              className={[
                'space-y-2 p-3.5 transition-colors',
                missing ? 'bg-[#FCECEB]/40' : '',
              ].join(' ')}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-semibold text-[#16202C]">
                    {label} *
                  </span>
                  {missing && (
                    <span className="text-[11.5px] font-medium text-[#D13D38]">
                      请选择评分或“不评价”
                    </span>
                  )}
                </div>
                <span
                  className={[
                    'font-mono text-[11.5px]',
                    current === undefined
                      ? 'text-[#8C96A4]'
                      : current === 'skip'
                        ? 'text-[#647080]'
                        : 'font-semibold text-[#003F88]',
                  ].join(' ')}
                >
                  {activeLabel}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {levels.map((levelText, idx) => {
                  const score = idx + 1;
                  const active = current === score;
                  return (
                    <button
                      key={score}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onChange(field, score)}
                      className={[
                        'inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 py-1 text-[12px] transition-colors',
                        active
                          ? getSelectedButtonClass(kind, score)
                          : 'border-[#E8ECF1] bg-[#F7F9FB] text-[#424D5C] hover:border-[#D5DCE4] hover:bg-white hover:text-[#16202C]',
                      ].join(' ')}
                    >
                      <span className="font-mono font-semibold">{score}</span>
                      <span>{levelText}</span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  aria-pressed={current === 'skip'}
                  onClick={() => onChange(field, 'skip')}
                  className={[
                    'inline-flex min-h-[34px] items-center rounded-lg border px-3 py-1 text-[12px] transition-colors',
                    current === 'skip'
                      ? 'border-[#003F88] bg-[#EEF5FD] font-semibold text-[#003F88]'
                      : 'border-[#E8ECF1] bg-white text-[#647080] hover:border-[#D5DCE4] hover:text-[#16202C]',
                  ].join(' ')}
                >
                  不评价
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
