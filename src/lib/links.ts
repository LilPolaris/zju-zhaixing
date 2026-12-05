export function httpUrl(value: string | null | undefined): string | null {
  const input = value?.trim();
  if (!input || !/^https?:\/\/[^/]/i.test(input) || /[\s\\\u0000-\u001f\u007f]/u.test(input)) return null;
  try {
    const url = new URL(input);
    return url.hostname && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

export function citationText(value: string | null | undefined): string | null {
  const input = value?.trim();
  if (!input || /^(?:(?:https?|javascript|data|vbscript|file|blob|mailto|tel)\s*:|[a-z][a-z\d+.-]*:\s*\/\/|[/\\]{2})/i.test(input)) {
    return httpUrl(input);
  }
  return input;
}

export function mockStorageKey(value: string | null | undefined): string | null {
  const path = value?.replace(/^\/mock-storage\//, '');
  return path && /^mock\/\d{4}\/[\p{L}\p{N}_-][\p{L}\p{N}_.-]*$/u.test(path) ? path : null;
}

export function attachmentUrl(value: string | null | undefined): string | null {
  const key = mockStorageKey(value);
  if (key) return `/mock-storage/${key}`;
  if (value && /^\/mock-storage\/[\p{L}\p{N}_-][\p{L}\p{N}_.-]*$/u.test(value)) return value;
  return httpUrl(value);
}
