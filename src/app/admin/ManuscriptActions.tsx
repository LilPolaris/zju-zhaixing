'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

export function ManuscriptActions({ kind, manuscriptCode, revisionCount, websiteAuthorization, requiresWatermarkCheck, watermarkChecked }: {
  kind: 'REVIEW' | 'RESOURCE';
  manuscriptCode: string;
  revisionCount: number;
  websiteAuthorization: string | null;
  requiresWatermarkCheck: boolean;
  watermarkChecked: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>, action: 'PUBLISH' | 'RETURN') {
    event.preventDefault();
    if (busy || done) return;
    const form = new FormData(event.currentTarget);
    const text = (key: string) => String(form.get(key) ?? '').trim() || undefined;
    const fields = action === 'RETURN' ? { reason: text('reason') } : {
      handbookAuthorization: text('handbookAuthorization'),
      websiteAuthorization: text('websiteAuthorization'),
      watermarkChecked: form.has('watermarkChecked'),
    };
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/admin/manuscripts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, manuscriptCode, revisionCount, action, ...fields }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || '审核操作失败');
        if (result.code === 'STALE_MANUSCRIPT') router.refresh();
        return;
      }
      setDone(true);
      router.refresh();
    } catch {
      setError('审核请求失败，请刷新确认稿件状态');
    } finally {
      setBusy(false);
    }
  }

  const inputClass = 'w-full rounded border border-slate-300 px-2 py-1';
  return (
    <div className="grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
      <form onSubmit={(event) => submit(event, 'PUBLISH')} className="space-y-2">
        <label className="block">
          补记手册授权依据
          <input className={inputClass} name="handbookAuthorization" maxLength={500} />
        </label>
        <label className="block">
          补记网站发布授权依据
          <input className={inputClass} name="websiteAuthorization" maxLength={500} required={!websiteAuthorization} />
        </label>
        {requiresWatermarkCheck && (
          <label className="flex items-center gap-2">
            <input type="checkbox" name="watermarkChecked" defaultChecked={watermarkChecked} required />
            已核查附件的姓名、学号等隐私水印
          </label>
        )}
        <button disabled={busy || done} className="rounded bg-[#003F88] px-3 py-1.5 text-white disabled:opacity-50">
          通过并发布
        </button>
      </form>
      <form onSubmit={(event) => submit(event, 'RETURN')} className="space-y-2">
        <label className="block">
          退回原因
          <textarea className={inputClass} name="reason" rows={3} maxLength={2000} required />
        </label>
        <button disabled={busy || done} className="rounded border border-slate-400 px-3 py-1.5 disabled:opacity-50">
          退回修改
        </button>
      </form>
      {error && <p role="alert" className="text-red-700 sm:col-span-2">{error}</p>}
    </div>
  );
}
