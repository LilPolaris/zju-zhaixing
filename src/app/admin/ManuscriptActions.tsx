import { submitModeration } from './actions';

export function ManuscriptActions({ kind, manuscriptCode, revisionCount, websiteAuthorization, requiresWatermarkCheck, watermarkChecked }: {
  kind: 'REVIEW' | 'RESOURCE';
  manuscriptCode: string;
  revisionCount: number;
  websiteAuthorization: string | null;
  requiresWatermarkCheck: boolean;
  watermarkChecked: boolean;
}) {
  const publish = submitModeration.bind(null, kind, manuscriptCode, revisionCount, 'PUBLISH');
  const returnForRevision = submitModeration.bind(null, kind, manuscriptCode, revisionCount, 'RETURN');
  const inputClass = 'w-full rounded border border-slate-300 px-2 py-1';

  return (
    <div className="grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
      <form action={publish} className="space-y-2">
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
        <button className="rounded bg-[#003F88] px-3 py-1.5 text-white">通过并发布</button>
      </form>
      <form action={returnForRevision} className="space-y-2">
        <label className="block">
          退回原因
          <textarea className={inputClass} name="reason" rows={3} maxLength={2000} required />
        </label>
        <button className="rounded border border-slate-400 px-3 py-1.5">退回修改</button>
      </form>
    </div>
  );
}
