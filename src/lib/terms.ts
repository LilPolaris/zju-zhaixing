export function normalizeTerm(value: string): string | null {
  const compact = value.normalize('NFKC').replace(/\s+/gu, '').replace(/[–—−~]/g, '-');
  const match = /^(\d{4})-(\d{4})(?:学年)?(秋冬|春夏|短)(?:学期)?$/.exec(compact);
  if (!match || Number(match[2]) !== Number(match[1]) + 1) return null;
  return match[1] + '-' + match[2] + '学年' + match[3];
}

export function normalizeCourseCode(value: string) {
  return value.normalize('NFKC').replace(/\s+/gu, '').toUpperCase();
}
