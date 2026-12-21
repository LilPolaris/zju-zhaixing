export type CurriculumScope = 'major' | 'minor';

/**
 * 判断培养方案模块是否属于微辅修 / 辅修体系。
 */
export function isMinorModuleName(moduleName: string | null | undefined): boolean {
  if (!moduleName) return false;
  return /微辅修|辅修/.test(moduleName);
}

export function parseCurriculumScope(
  raw: string | string[] | undefined,
): CurriculumScope {
  return raw === 'minor' ? 'minor' : 'major';
}
